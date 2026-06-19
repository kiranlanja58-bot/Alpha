export interface CaptionWord {
  text: string;
  start: number; // relative start seconds
  end: number;   // relative end seconds
}

export interface StoryboardScene {
  id: number;
  title: string;
  duration: number; // scene duration in seconds
  visualDescription: string;
  voiceoverText: string;
  imageSearchKeyword: string;
  transitionType: string; // 'zoom-in' | 'slide-left' | 'shake' | 'flash' | 'fade'
  overlayStickers: string[];
  captions: CaptionWord[];
  // User customizable overrides for each scene:
  customImage?: string; // custom image url chosen by user or uploaded
  customVideo?: string; // local blob url or uploaded video file URL
  speedMultiplier?: number; // e.g. 1.0, 1.2, 1.5, etc
  voicePitch?: number; // 0.5 to 2.0
  activeSticker?: string;
  appliedFilter?: string; // 'none' | 'vintage' | 'cyberpunk' | 'chrome' | 'mono' | 'warm'
}

export interface SubtitleStyle {
  position: 'top' | 'center' | 'bottom';
  fontSize: number; // in pixels
  textColor: string; // hex color or tailwind class
  strokeColor: string; // hex color outline
  fontFamily: 'Inter' | 'Space Grotesk' | 'JetBrains Mono' | 'Playfair Display' | 'Impact';
  animationStyle: 'hormozi' | 'fade' | 'neon' | 'pop-in' | 'kinetic-slide';
}

export interface BackgroundMusicTrack {
  id: string;
  name: string;
  genre: string;
  url?: string;
  bpm: number;
  isPopular: boolean;
  synthTone: 'triangle' | 'sine' | 'sawtooth' | 'square';
  volume: number; // 0 to 1
}

export interface VideoProject {
  id: string;
  title: string;
  topic: string;
  keywords: string;
  audience: string;
  tone: string;
  musicVibe: string;
  voiceOverSpeed: number;
  scenes: StoryboardScene[];
  subtitleStyle: SubtitleStyle;
  activeMusicTrackId: string;
  musicVolume: number; // 0 to 1
  voiceVolume: number; // 0 to 1
  createdAt: string;
}

export interface PlaybackState {
  isPlaying: boolean;
  currentTime: number; // total absolute time in seconds
  activeSceneIndex: number;
  playbackSpeed: number; // 1x, 1.25x, 1.5x
}
