import { requireKey, openai, readBody } from "./_openai.js";

export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method tidak didukung" });
  const key = requireKey(res); if (!key) return;
  const { trend = {}, style = "anime", sceneCount = 5 } = readBody(req);
  const prompt = `Buat naskah video pendek Bahasa Indonesia berdasarkan tren viral ini:
Judul: ${trend.title || "-"} | Platform: ${trend.platform || "-"} | Kenapa viral: ${trend.whyViral || "-"} | Ide adaptasi: ${trend.adaptation || "-"}
Gaya visual: ${style}. Jumlah scene: ${sceneCount}.
Kembalikan HANYA JSON valid: {"hook":"judul hook","scenes":[{"subtitle":"teks besar maks 8 kata","narration":"narasi voice-over 1-2 kalimat","imagePrompt":"prompt gambar bahasa Inggris, gaya ${style}, tanpa teks"}],"caption":"caption siap posting","hashtags":["#..."]}`;
  try {
    const r = await openai(key, "chat/completions", {
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    });
    const data = await r.json();
    res.status(200).json(JSON.parse(data.choices[0].message.content));
  } catch (e) {
    res.status(502).json({ error: `Pembuatan naskah gagal: ${e.message}` });
  }
}
