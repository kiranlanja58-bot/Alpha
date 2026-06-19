import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Setup JSON parsing with generous limit for user uploads
app.use(express.json({ limit: "50mb" }));

// Initialize Gemini SDK with User-Agent telemetry headers
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("⚠️ GEMINI_API_KEY environment variable is not defined. AI features will fallback to client-simulated fallback scripts.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// ----------------------------------------------------
// AI Script & Reel generation schema
// ----------------------------------------------------
const scriptResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A catchy, viral-optimized title for the Reel/Short."
    },
    hook: {
      type: Type.STRING,
      description: "The initial hook sentence designed to retain users in the first 3 seconds."
    },
    musicVibe: {
      type: Type.STRING,
      description: "Overall music style recommendation (e.g. atmospheric, synthwave, upbeat acoustic, dramatic trap, lofi chill)."
    },
    voiceOverSpeed: {
      type: Type.NUMBER,
      description: "Suggested speaking speed rate (e.g. 1.0 is standard, 1.15 is fast and intense, 0.9 is steady)."
    },
    scenes: {
      type: Type.ARRAY,
      description: "Storyboard of scenes that make up the full short-form video (totaling 15-60 seconds).",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          title: { type: Type.STRING, description: "Name of the scene (e.g., Hook, Point 1, CTA)." },
          duration: { type: Type.NUMBER, description: "Estimated duration of this scene in seconds (usually 3 to 8 seconds)." },
          visualDescription: { type: Type.STRING, description: "A detailed visual suggestion for stock footage or image generator prompt (e.g. 'A high-speed transition into a cyberpunk futuristic digital city, neon reflections')." },
          voiceoverText: { type: Type.STRING, description: "The full spoken text or voice-over for this segment." },
          imageSearchKeyword: { type: Type.STRING, description: "Short, clean keyword for search or visual fetching (e.g. 'coding laptop', 'neon city', 'business success')." },
          transitionType: { type: Type.STRING, description: "Transition to this scene (e.g., 'zoom-in', 'slide-left', 'shake', 'flash', 'fade')." },
          overlayStickers: {
            type: Type.ARRAY,
            description: "Suggested pop-up emojis or text tags to layer on screen.",
            items: { type: Type.STRING }
          },
          captions: {
            type: Type.ARRAY,
            description: "Synchronized words or short phrases mapping within this scene's relative timeline.",
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: "Word or short phrase (e.g. 'Unlock', 'Secret')." },
                start: { type: Type.NUMBER, description: "Relative start timestamp in seconds from the beginning of this scene." },
                end: { type: Type.NUMBER, description: "Relative end timestamp in seconds from the beginning of this scene." }
              },
              required: ["text", "start", "end"]
            }
          }
        },
        required: ["id", "title", "duration", "visualDescription", "voiceoverText", "imageSearchKeyword", "transitionType", "captions"]
      }
    }
  },
  required: ["title", "hook", "musicVibe", "voiceOverSpeed", "scenes"]
};

// ----------------------------------------------------
// API Endpoints
// ----------------------------------------------------

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    apiConfigured: !!apiKey
  });
});

// Generate full video storyboard script from input
app.post("/api/generate-script", async (req, res) => {
  try {
    const { topic, keywords, audience, tone, durationLimit = 30 } = req.body;

    if (!topic) {
       return res.status(400).json({ error: "Topic is required" });
    }

    const systemText = `You are an elite viral Video Producer and copywriter for TikTok, Instagram Reels, and YouTube Shorts. 
Your goal is to write a highly engaging vertical video script designed to maximize audio retention, hooks, and views. 
Tone: ${tone || "energetic and clean"}. Audience: ${audience || "general creators"}. Target Duration: Approximately ${durationLimit} seconds.
Keywords to incorporate: ${keywords || "none specifically"}.

Ensure that:
1. Every segment has captions broken down into small words or short phrases with exact relative transition timestamps starting from 0 to the scene duration.
2. The Hook element is energetic and grabs visual attention.
3. The imageSearchKeyword is extremely specific and clean (1-3 words) to fetch high-quality visual backdrops.
4. Voiceover text matches the caption words exactly.`;

    const promptText = `Generate a complete viral script storyboard for a vertical video about: "${topic}". 
Generate highly engaging captions, sticker list, visual instructions, transitions, and beat-synced storyboard segments.`;

    // Attempt Gemini call
    if (apiKey) {
      console.log(`[AI] Generating script for topic: "${topic}" using gemini-3.5-flash...`);
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction: systemText,
          responseMimeType: "application/json",
          responseSchema: scriptResponseSchema,
          temperature: 1.0,
        }
      });

      const textOutput = response.text;
      if (!textOutput) {
        throw new Error("No response text received from Gemini API");
      }

      console.log("[AI] Successful script generation.");
      const data = JSON.parse(textOutput.trim());
      return res.json(data);
    } else {
      // Offline fallback simulator to enable smooth editing workspace even without immediate API keys
      console.warn("[API Key Missing] Generating high-fidelity mock storyboard script.");
      const fallbackData = simulateScriptStory(topic, keywords, audience, tone, durationLimit);
      return res.json(fallbackData);
    }
  } catch (error: any) {
    console.error("[ERROR] Script generation failed:", error);
    res.status(500).json({
      error: "Failed to generate AI storyboard script.",
      details: error.message || error
    });
  }
});

// Helper for high-fidelity fallback script structure
function simulateScriptStory(topic: string, keywords: string, audience: string, tone: string, limitSec: number) {
  const keywordClean = keywords ? keywords.split(",")[0].trim() : topic;
  return {
    title: `Ultimate secrets about ${topic}`,
    hook: `Stop scrolling if you want to know about ${topic}!`,
    musicVibe: tone === "Inspirational" ? "atmospheric cinematic piano" : "energetic futuristic synthwave",
    voiceOverSpeed: 1.1,
    scenes: [
      {
        id: 1,
        title: "Hook & Attention Grabber",
        duration: 5.5,
        visualDescription: `A high-contrast cinematic shot showcasing dynamic elements of ${topic} with neon glow.`,
        voiceoverText: `Stop scrolling! If you care about ${keywordClean}, this one secret is going to change everything you know.`,
        imageSearchKeyword: `${keywordClean} workspace`,
        transitionType: "zoom-in",
        overlayStickers: ["🔥", "🚨", "⚠️"],
        captions: [
          { text: "Stop scrolling!", start: 0.0, end: 1.2 },
          { text: "If you care", start: 1.2, end: 2.2 },
          { text: "about this one secret,", start: 2.2, end: 3.8 },
          { text: "it will change everything.", start: 3.8, end: 5.5 }
        ]
      },
      {
        id: 2,
        title: "The Main Revelation",
        duration: 6.8,
        visualDescription: "Macro view of active hands editing a bright futuristic digital dashboard screen.",
        voiceoverText: `Most people fail because they focus on standard hacks. But high performers leverage AI smart systems to work five times faster.`,
        imageSearchKeyword: "modern intelligence technology",
        transitionType: "slide-left",
        overlayStickers: ["💡", "⚡"],
        captions: [
          { text: "Most people fail", start: 0.0, end: 1.8 },
          { text: "focusing on hacks.", start: 1.8, end: 3.2 },
          { text: "But top creatives", start: 3.2, end: 4.8 },
          { text: "work 5x faster.", start: 4.8, end: 6.8 }
        ]
      },
      {
        id: 3,
        title: "Action Step & Implementation",
        duration: 6.2,
        visualDescription: "Crisp dynamic split screen, showcasing glowing checkmarks and quick transitions.",
        voiceoverText: `First, write raw outlines. Second, synchronize your visuals. Third, automate captions. It's really that simple.`,
        imageSearchKeyword: "productive speed progress",
        transitionType: "shake",
        overlayStickers: ["👑", "✅", "📈"],
        captions: [
          { text: "First: write outlines.", start: 0.0, end: 1.5 },
          { text: "Second: sync visuals.", start: 1.5, end: 3.0 },
          { text: "Third: automate captions.", start: 3.0, end: 4.8 },
          { text: "It's simple!", start: 4.8, end: 6.2 }
        ]
      },
      {
        id: 4,
        title: "Call To Action",
        duration: 4.5,
        visualDescription: "Bright cinematic backdrop with high visual lighting and a big follow ring.",
        voiceoverText: `Want to master short-form viral loops? Smarthit that follow button for daily AI secrets. Let's grow together!`,
        imageSearchKeyword: "growth arrow high-five",
        transitionType: "fade",
        overlayStickers: ["👉", "🚀", "📢"],
        captions: [
          { text: "Want to master this?", start: 0.0, end: 1.5 },
          { text: "Smash follow", start: 1.5, end: 2.8 },
          { text: "for daily AI secrets", start: 2.8, end: 4.5 }
        ]
      }
    ]
  };
}

// ----------------------------------------------------
// Front-End Integration: Dev vs Prod Server
// ----------------------------------------------------

async function start() {
  if (process.env.NODE_ENV !== "production") {
    // In Dev Mode: Mount Vite's middleware
    console.log("[Dev Mode] Starting Vite server...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In Prod Mode: Serve built files
    console.log("[Production Mode] Serving client from static dist folder...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 AI Reels & Shorts Maker custom server is running on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error("FATAL: Failed to initiate server", err);
});
