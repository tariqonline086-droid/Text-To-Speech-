import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Helper to convert raw PCM 16-bit 24kHz mono buffer to a standard WAV buffer
function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const headerSize = 44;
  const wavBuffer = Buffer.alloc(headerSize + dataSize);

  // RIFF chunk descriptor
  wavBuffer.write("RIFF", 0);
  wavBuffer.writeUInt32LE(36 + dataSize, 4);
  wavBuffer.write("WAVE", 8);

  // fmt sub-chunk
  wavBuffer.write("fmt ", 12);
  wavBuffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  wavBuffer.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
  wavBuffer.writeUInt16LE(numChannels, 22);
  wavBuffer.writeUInt32LE(sampleRate, 24);
  wavBuffer.writeUInt32LE(byteRate, 28);
  wavBuffer.writeUInt16LE(blockAlign, 32);
  wavBuffer.writeUInt16LE(bitsPerSample, 34);

  // data sub-chunk
  wavBuffer.write("data", 36);
  wavBuffer.writeUInt32LE(dataSize, 40);

  // Write PCM data
  pcmBuffer.copy(wavBuffer, 44);

  return wavBuffer;
}

// Lazy Gemini AI Client Getter
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API Route: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Route: Single Speaker TTS
app.post("/api/tts/generate", async (req, res) => {
  try {
    const { text, voice = "Kore", style = "", speed = 1 } = req.body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({ error: "Text prompt is required." });
    }

    const ai = getGeminiClient();

    // Construct prompt with emotional/delivery style instructions if specified
    let promptText = text.trim();
    if (style && style.trim().length > 0) {
      promptText = `${style.trim()}: ${promptText}`;
    }

    // Call Gemini 3.1 Flash TTS model
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: promptText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voice, // 'Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'
            },
          },
        },
      },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      return res.status(500).json({ error: "No audio response generated from AI model." });
    }

    const inlineData = candidates[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlineData?.data;

    if (!base64Audio) {
      return res.status(500).json({ error: "Audio data was empty or missing in response." });
    }

    // Decode PCM base64 buffer and wrap in WAV container
    const rawPcm = Buffer.from(base64Audio, "base64");
    const wavBuffer = pcmToWav(rawPcm, 24000, 1, 16);
    const wavBase64 = wavBuffer.toString("base64");

    // Calculate duration in seconds (24000 samples/sec, 16-bit = 2 bytes per sample)
    const durationSec = Number((rawPcm.length / (24000 * 2)).toFixed(2));

    return res.json({
      audioUrl: `data:audio/wav;base64,${wavBase64}`,
      durationSec,
      voice,
      sampleRate: 24000,
      textLength: text.length,
      mimeType: "audio/wav",
    });
  } catch (err: any) {
    console.error("Error generating TTS:", err);
    return res.status(500).json({
      error: err.message || "Failed to generate text-to-speech audio.",
    });
  }
});

// API Route: Multi-Speaker Dialogue TTS
app.post("/api/tts/multi-speaker", async (req, res) => {
  try {
    const { dialogue, speakers } = req.body;
    // dialogue: array of { speaker: string, text: string }
    // speakers: array of { name: string, voiceName: string }

    if (!Array.isArray(dialogue) || dialogue.length === 0) {
      return res.status(400).json({ error: "Dialogue lines are required." });
    }

    if (!Array.isArray(speakers) || speakers.length < 2) {
      return res.status(400).json({ error: "Multi-speaker requires at least two speaker configurations." });
    }

    const ai = getGeminiClient();

    const speaker1 = speakers[0];
    const speaker2 = speakers[1];

    // Format transcript prompt for multi-speaker
    const scriptPrompt = `TTS the following conversation between ${speaker1.name} and ${speaker2.name}:\n` +
      dialogue.map((line: any) => `${line.speaker}: ${line.text}`).join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: scriptPrompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              {
                speaker: speaker1.name,
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: speaker1.voiceName || "Kore" },
                },
              },
              {
                speaker: speaker2.name,
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: speaker2.voiceName || "Puck" },
                },
              },
            ],
          },
        },
      },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      return res.status(500).json({ error: "No multi-speaker audio generated." });
    }

    const inlineData = candidates[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlineData?.data;

    if (!base64Audio) {
      return res.status(500).json({ error: "Audio data missing in multi-speaker response." });
    }

    const rawPcm = Buffer.from(base64Audio, "base64");
    const wavBuffer = pcmToWav(rawPcm, 24000, 1, 16);
    const wavBase64 = wavBuffer.toString("base64");
    const durationSec = Number((rawPcm.length / (24000 * 2)).toFixed(2));

    return res.json({
      audioUrl: `data:audio/wav;base64,${wavBase64}`,
      durationSec,
      sampleRate: 24000,
      mimeType: "audio/wav",
    });
  } catch (err: any) {
    console.error("Error generating multi-speaker TTS:", err);
    return res.status(500).json({
      error: err.message || "Failed to generate multi-speaker text-to-speech audio.",
    });
  }
});

// Vite & Static file serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
