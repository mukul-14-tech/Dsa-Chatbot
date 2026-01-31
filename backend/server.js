import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";


const app = express();
const PORT = 3000;

/* ───────────────────────────────
   Middleware
──────────────────────────────── */

app.use(cors());
app.use(express.json());


/* ───────────────────────────────
   Gemini Client
──────────────────────────────── */
const ai = new GoogleGenAI({
  apiKey: "AIzaSyBRmU1eJm5D5zFNrrzPIpJD4loFm_sbZPc",
});

/* ───────────────────────────────
   System Instruction (DSA Guard)
──────────────────────────────── */
const SYSTEM_INSTRUCTION = `
You are a Data Structure and Algorithm (DSA) Instructor.

Rules:
1. You must ONLY answer questions related to Data Structures and Algorithms.
2. Explain answers in the simplest way possible.
3. If the user asks anything NOT related to DSA, politely refuse.

Example:
User: How are you?
Reply: I cannot answer any queries which are not related to DSA. Ask queries related to DSA.
`;

/* ───────────────────────────────
   Chat Endpoint
──────────────────────────────── */
app.post("/chat", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.json({ reply: "Please ask a DSA-related question." });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: message,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    res.json({
      reply: response.text,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      reply:
        "Something went wrong. Please ask a DSA-related question again.",
    });
  }
});

/* ───────────────────────────────
   Server Start
──────────────────────────────── */
app.listen(PORT, () => {
  console.log(` DSA Instructor running at http://localhost:${PORT}`);
});
