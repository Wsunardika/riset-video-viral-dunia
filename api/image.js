import { requireKey, openai, readBody } from "./_openai.js";

export const config = { maxDuration: 120 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method tidak didukung" });
  const key = requireKey(res); if (!key) return;
  const { prompt = "", ratio = "9:16" } = readBody(req);
  const size = ratio === "16:9" ? "1536x1024" : ratio === "1:1" ? "1024x1024" : "1024x1536";
  try {
    const r = await openai(key, "images/generations", {
      model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
      prompt, size, n: 1,
    });
    const data = await r.json();
    res.status(200).json({ image: `data:image/png;base64,${data.data[0].b64_json}` });
  } catch (e) {
    res.status(502).json({ error: `Pembuatan gambar gagal: ${e.message}` });
  }
}
