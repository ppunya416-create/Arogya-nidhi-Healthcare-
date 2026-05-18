import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/gemini/counsel", async (req, res) => {
    try {
      const { userDetails, eligibleSchemes } = req.body;
      
      const prompt = `You are "Arogya-Nidhi Counselor", a warm, empathetic, and helpful digital advisor for rural Indian families. 
      The user has the following details: 
      - Income: ${userDetails.income}
      - Occupation: ${userDetails.occupation}
      - BPL Status: ${userDetails.isBPL ? "Yes" : "No"}
      - Context: ${userDetails.context || "Searching for health schemes"}

      They are eligible for the following schemes: ${eligibleSchemes.map((s: any) => s.name).join(", ")}.

      Provide a short, 3-4 sentence message in an empathetic tone. Explain why these schemes are helpful for their family and what their next immediate step should be. Address them as "Family" or "Friend". Keep it simple and encouraging.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      res.json({ message: response.text });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Failed to get counselor advice" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
