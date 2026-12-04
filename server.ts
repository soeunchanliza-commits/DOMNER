import dotenv from "dotenv";
import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "domner" });
});

app.post("/api/assistant", async (req, res) => {
  const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
  const language = req.body?.language === "KM" ? "KM" : "EN";

  if (!query || query.length > 500) {
    res.status(400).json({
      error: "Please enter a travel question or trip idea (up to 500 characters).",
    });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    res.status(503).json({
      error:
        "Live AI suggestions require a configured Gemini API key in Settings > Secrets. You can still browse our curated Cambodia routes below.",
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Traveler request: "${query}". Preferred UI language: ${language === "KM" ? "English with warm Khmer place names" : "English with Khmer place names"}.`,
      config: {
        systemInstruction:
          "You are DOMNER (ដំណើរ), a warm, knowledgeable Cambodian travel editorial curator. Recommend 3 thoughtful, realistic Cambodian travel ideas anchored across Siem Reap, Kampot, Koh Rong, or Phnom Penh. Keep descriptions grounded, warm, and concise.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A warm 1-2 sentence editorial overview answering the traveler's request.",
            },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  destinationId: {
                    type: Type.STRING,
                    description: "Must be one of: siem-reap, kampot, koh-rong, phnom-penh",
                  },
                  dayNote: {
                    type: Type.STRING,
                    description: "Short practical timing note, e.g. 'Early morning · 3.5 hrs'",
                  },
                  estimatedUsd: { type: Type.NUMBER },
                  reason: { type: Type.STRING },
                },
                required: ["title", "destinationId", "dayNote", "estimatedUsd", "reason"],
              },
            },
          },
          required: ["summary", "suggestions"],
        },
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      res.status(502).json({ error: "Received an empty response from the travel assistant." });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to reach travel assistant.";
    res.status(502).json({
      error: `Travel assistant could not complete your request right now. (${message})`,
    });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const hmrDisabled = process.env.DISABLE_HMR === "true";
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: hmrDisabled ? false : true,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`DOMNER server listening on http://localhost:${PORT}`);
  });
}

startServer();
