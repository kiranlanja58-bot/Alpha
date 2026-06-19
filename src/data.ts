import { BackgroundMusicTrack, SubtitleStyle, VideoProject } from "./types";

export const STYLES_PRESETS: { name: string; style: SubtitleStyle }[] = [
  {
    name: "Alex Hormozi (Bold Neon)",
    style: {
      position: "center",
      fontSize: 42,
      textColor: "#facc15", // bright yellow
      strokeColor: "#000000",
      fontFamily: "Space Grotesk",
      animationStyle: "hormozi",
    }
  },
  {
    name: "Cyberpunk Glow",
    style: {
      position: "bottom",
      fontSize: 34,
      textColor: "#ec4899", // bright magenta pink
      strokeColor: "#050505",
      fontFamily: "Space Grotesk",
      animationStyle: "neon",
    }
  },
  {
    name: "Minimalist Modern",
    style: {
      position: "bottom",
      fontSize: 28,
      textColor: "#ffffff",
      strokeColor: "#1e293b",
      fontFamily: "Inter",
      animationStyle: "fade",
    }
  },
  {
    name: "Kinetic Punch",
    style: {
      position: "center",
      fontSize: 48,
      textColor: "#38bdf8", // bright blue scale
      strokeColor: "#000000",
      fontFamily: "Playfair Display",
      animationStyle: "pop-in",
    }
  },
  {
    name: "Monospace Code",
    style: {
      position: "top",
      fontSize: 24,
      textColor: "#4ade80", // matrix green
      strokeColor: "#090d16",
      fontFamily: "JetBrains Mono",
      animationStyle: "kinetic-slide",
    }
  }
];

export const MUSIC_TRACKS: BackgroundMusicTrack[] = [
  {
    id: "track-1",
    name: "Cyberpunk Grind",
    genre: "Synthwave / Techno",
    bpm: 124,
    isPopular: true,
    synthTone: "sawtooth",
    volume: 0.15
  },
  {
    id: "track-2",
    name: "Inspirational Sunrise",
    genre: "Acoustic / Ambient piano",
    bpm: 82,
    isPopular: true,
    synthTone: "sine",
    volume: 0.2
  },
  {
    id: "track-3",
    name: "Tech Accelerator",
    genre: "High Energy EDM",
    bpm: 128,
    isPopular: false,
    synthTone: "square",
    volume: 0.12
  },
  {
    id: "track-4",
    name: "Lofi Dreamscape",
    genre: "Chillhop / Jazzhop",
    bpm: 72,
    isPopular: true,
    synthTone: "triangle",
    volume: 0.25
  },
  {
    id: "track-5",
    name: "Cinematic Suspense",
    genre: "Dramatic Orchestral",
    bpm: 90,
    isPopular: false,
    synthTone: "sawtooth",
    volume: 0.18
  }
];

export const DEFAULT_PROJECTS: VideoProject[] = [
  {
    id: "project-demo-1",
    title: "How AI is changing short video space",
    topic: "AI in short form video creation",
    keywords: "AI, videos, speed, creation",
    audience: "Digital Creators",
    tone: "Energetic",
    musicVibe: "Synthwave Beat",
    voiceOverSpeed: 1.15,
    subtitleStyle: STYLES_PRESETS[0].style,
    activeMusicTrackId: "track-1",
    musicVolume: 0.3,
    voiceVolume: 0.8,
    createdAt: new Date().toISOString(),
    scenes: [
      {
        id: 1,
        title: "Hook - The Speed Hack",
        duration: 5.0,
        visualDescription: "A modern developer workspace with aesthetic colorful neon lighting backlighting the laptop screen.",
        voiceoverText: "AI is completely revolutionizing how we create short-form videos online. You are losing out if you are not using it right now.",
        imageSearchKeyword: "creative coder workspace",
        transitionType: "zoom-in",
        overlayStickers: ["🔥", "⚡"],
        captions: [
          { text: "AI is completely", start: 0.0, end: 1.2 },
          { text: "revolutionizing how we", start: 1.2, end: 2.5 },
          { text: "create short-form content.", start: 2.5, end: 3.8 },
          { text: "Use it right now!", start: 3.8, end: 5.0 }
        ],
        customImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop",
        appliedFilter: "cyberpunk"
      },
      {
        id: 2,
        title: "Main Explanation - The Process",
        duration: 6.0,
        visualDescription: "An illuminated close up shot of fingers typing on a mechanical keycap keyboard representing swift speed.",
        voiceoverText: "Traditional editing takes hours of drafting, timing voice clips, and formatting individual subtitles. AI cuts this process straight to seconds.",
        imageSearchKeyword: "hacking server speed",
        transitionType: "slide-left",
        overlayStickers: ["⏳", "💡"],
        captions: [
          { text: "Traditional editing", start: 0.0, end: 1.5 },
          { text: "takes literally hours,", start: 1.5, end: 3.0 },
          { text: "but AI cuts it", start: 3.0, end: 4.5 },
          { text: "down to seconds!", start: 4.5, end: 6.0 }
        ],
        customImage: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=800&auto=format&fit=crop",
        appliedFilter: "vintage"
      },
      {
        id: 3,
        title: "CTA - Hook the viewer",
        duration: 4.0,
        visualDescription: "Close-up of a screen displaying social analytics bars skyrocketing vertically.",
        voiceoverText: "Start ahead of the competition. Follow us for elite automated strategies to help you skyrocket your social media page.",
        imageSearchKeyword: "grow metrics chart",
        transitionType: "fade",
        overlayStickers: ["🚀", "📈"],
        captions: [
          { text: "Start ahead of", start: 0.0, end: 1.2 },
          { text: "the competition now.", start: 1.2, end: 2.4 },
          { text: "Click that follow button!", start: 2.4, end: 4.0 }
        ],
        customImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800&auto=format&fit=crop",
        appliedFilter: "chrome"
      }
    ]
  }
];
