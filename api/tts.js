import { requireKey, openai, readBody } from "./_openai.js";

export const config = { maxDuration: 60 };

// 4 pilihan suara narasi Bahasa Indonesia (voice bawaan OpenAI TTS).
const VOICES = { pria1: "onyx", pria2: "echo", wanita1: "nova", wanita2: "shimmer" };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method tidak didukung" });
  const key = requireKey(res); if (!key) return;
  const { text = "", voice = "pria1" } = readBody(req);
  try {
    const r = await openai(key, "audio/speech", {
      model: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts",
      voice: VOICES[voice] || "onyx",
      input: text,
      instructions: "Bacakan dalam Bahasa Indonesia yang natural, energik, seperti kreator video pendek.",
      response_format: "mp3",
    });
    const buf = Buffer.from(await r.arrayBuffer());
    res.status(200).json({ audio: `data:audio/mpeg;base64,${buf.toString("base64")}` });
  } catch (e) {
    res.status(502).json({ error: `Pembuatan suara gagal: ${e.message}` });
  }
}
