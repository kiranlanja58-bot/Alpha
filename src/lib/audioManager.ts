import { BackgroundMusicTrack } from "../types";

let audioCtx: AudioContext | null = null;
let musicNodeRef: {
  osc1?: OscillatorNode;
  osc2?: OscillatorNode;
  gainNode?: GainNode;
  beatInterval?: any;
} = {};

export function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// Custom Web Audio Beat Synthesizer
// Generates actual rhythmic audio loops on the fly without needing file downloads!
export function startBackgroundMusic(track: BackgroundMusicTrack, volumeLevel: number, onBeat?: (beatCount: number) => void) {
  try {
    const ctx = initAudioContext();
    stopBackgroundMusic();

    const mainGain = ctx.createGain();
    mainGain.gain.setValueAtTime(volumeLevel * track.volume, ctx.currentTime);
    mainGain.connect(ctx.destination);

    musicNodeRef.gainNode = mainGain;

    const tempoBPM = track.bpm || 110;
    const beatDuration = 60 / tempoBPM; // time between quarter note beats
    let beatIdx = 0;

    // Schedule synthesizers on interval loop
    musicNodeRef.beatInterval = setInterval(() => {
      if (!ctx || ctx.state === "suspended") return;
      const t = ctx.currentTime;

      // 1. Kick drum pulse (simulated with standard dark pitch drop)
      if (beatIdx % 2 === 0) {
        const kickOsc = ctx.createOscillator();
        const kickGain = ctx.createGain();
        kickOsc.connect(kickGain);
        kickGain.connect(mainGain);

        kickOsc.frequency.setValueAtTime(150, t);
        kickOsc.frequency.exponentialRampToValueAtTime(0.01, t + 0.2);

        kickGain.gain.setValueAtTime(0.5, t);
        kickGain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);

        kickOsc.start(t);
        kickOsc.stop(t + 0.25);
      }

      // 2. Synth melodic chord pad/pulsing tone
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.connect(oscGain);
      oscGain.connect(mainGain);

      // Choose scale frequencies depending on track ID and beat sequence
      const baseFreqs = track.synthTone === "sine" 
        ? [261.63, 329.63, 392.00, 523.25] // Major chord
        : [130.81, 146.83, 164.81, 196.00]; // Low dark techno progression

      const chordStep = baseFreqs[beatIdx % baseFreqs.length];
      osc.type = track.synthTone;
      osc.frequency.setValueAtTime(chordStep, t);
      
      // Cyberpunk vibe gets high pass/pitch bend
      if (track.synthTone === "sawtooth") {
        osc.frequency.linearRampToValueAtTime(chordStep * 1.5, t + beatDuration * 0.8);
      }

      oscGain.gain.setValueAtTime(0.12, t);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + beatDuration * 0.9);

      osc.start(t);
      osc.stop(t + beatDuration * 0.9);

      // High Hat noise on alternate beats
      if (beatIdx % 2 === 1) {
        const hatOsc = ctx.createOscillator();
        const hatGain = ctx.createGain();
        hatOsc.type = "sawtooth";
        hatOsc.connect(hatGain);
        hatGain.connect(mainGain);

        hatOsc.frequency.setValueAtTime(8000, t);
        hatGain.gain.setValueAtTime(0.04, t);
        hatGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

        hatOsc.start(t);
        hatOsc.stop(t + 0.08);
      }

      // Trigger beat callback for client visual animations/pulsating equalizer
      if (onBeat) {
        onBeat(beatIdx);
      }

      beatIdx = (beatIdx + 1) % 16;
    }, beatDuration * 1000);

  } catch (e) {
    console.warn("Audio Context is blocked or not supported yet:", e);
  }
}

export function adjustMusicVolume(volumeLevel: number, trackMultiplier: number) {
  if (musicNodeRef.gainNode && audioCtx) {
    musicNodeRef.gainNode.gain.setValueAtTime(volumeLevel * trackMultiplier, audioCtx.currentTime);
  }
}

export function stopBackgroundMusic() {
  if (musicNodeRef.beatInterval) {
    clearInterval(musicNodeRef.beatInterval);
    musicNodeRef.beatInterval = null;
  }
  if (musicNodeRef.gainNode) {
    try {
      musicNodeRef.gainNode.disconnect();
    } catch (e) {}
    musicNodeRef.gainNode = undefined;
  }
}

// ----------------------------------------------------
// Web Speech API Voice-Over synthesis
// ----------------------------------------------------
let speechUtterance: SpeechSynthesisUtterance | null = null;

export function speakVoiceover(
  text: string,
  rate: number = 1.1,
  voiceGenderName: string = "kore",
  volume: number = 0.8,
  onStart?: () => void,
  onEnd?: () => void,
  onBoundary?: (charIndex: number) => void
) {
  try {
    // Stop any running speech synthesis first
    window.speechSynthesis.cancel();

    if (!text) {
      onEnd?.();
      return;
    }

    speechUtterance = new SpeechSynthesisUtterance(text);
    speechUtterance.rate = rate;
    speechUtterance.volume = volume;

    // Attempt to pick a suitable voice based on selection preference
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      // Find voices containing requested patterns
      let targetVoice = null;
      if (voiceGenderName.toLowerCase().includes("female") || voiceGenderName.toLowerCase() === "puck") {
        targetVoice = voices.find(v => v.name.toLowerCase().includes("google US English") || v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("zira") || v.lang.startsWith("en"));
      } else {
        targetVoice = voices.find(v => v.name.toLowerCase().includes("google UK English") || v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("david") || v.lang.startsWith("en"));
      }
      if (targetVoice) {
        speechUtterance.voice = targetVoice;
      }
    }

    speechUtterance.onstart = () => {
      // Duck music background volume slightly while voiceover is speaking!
      if (musicNodeRef.gainNode && audioCtx) {
        musicNodeRef.gainNode.gain.setValueAtTime(volume * 0.15, audioCtx.currentTime);
      }
      onStart?.();
    };

    speechUtterance.onend = () => {
      // Reset music background volume back to normal level on end
      if (musicNodeRef.gainNode && audioCtx) {
        musicNodeRef.gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
      }
      onEnd?.();
    };

    speechUtterance.onboundary = (event) => {
      if (event.name === "word") {
        onBoundary?.(event.charIndex);
      }
    };

    speechUtterance.onerror = (e) => {
      console.warn("Speech Synthesis error:", e);
      onEnd?.();
    };

    window.speechSynthesis.speak(speechUtterance);
  } catch (error) {
    console.warn("Speech Synthesis is not fully supported in this environment yet.", error);
    // Mimic callback so UI processes cleanly
    onStart?.();
    setTimeout(() => {
      onEnd?.();
    }, (text.split(" ").length * 500) / rate);
  }
}

export function pauseSpeech() {
  window.speechSynthesis.pause();
}

export function resumeSpeech() {
  window.speechSynthesis.resume();
}

export function cancelAllSpeech() {
  window.speechSynthesis.cancel();
}
