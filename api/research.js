import { requireKey, openai, readBody } from "./_openai.js";

export const config = { maxDuration: 120 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method tidak didukung" });
  const key = requireKey(res); if (!key) return;
  const { country = "Indonesia", platform = "Semua aplikasi", period = "minggu ini", topic = "" } = readBody(req);
  const prompt = `Riset video viral ${period} di ${country} pada platform ${platform}${topic ? ` dengan topik/niche: ${topic}` : ""}.
Gunakan pencarian web untuk data terbaru. Kembalikan HANYA JSON valid (tanpa markdown) berbentuk:
{"trends":[{"title":"...","platform":"...","views":"angka views dari sumber atau '-'","hashtags":["#..."],"whyViral":"...","adaptation":"ide adaptasi untuk kreator Indonesia","sourceUrl":"https://..."}]}
Maksimal 12 tren, urut dari paling viral. sourceUrl harus URL nyata dari hasil pencarian. Jangan mengarang angka views; tulis "-" bila sumber tidak menyebutkannya. Bahasa Indonesia.`;
  try {
    const r = await openai(key, "responses", {
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      tools: [{ type: "web_search_preview" }],
      input: prompt,
    });
    const data = await r.json();
    const text = data.output_text ||
      (data.output || []).flatMap(o => o.content || []).map(c => c.text || "").join("");
    const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
    const parsed = JSON.parse(json);
    res.status(200).json({ trends: parsed.trends || [], country, platform, period, at: new Date().toISOString() });
  } catch (e) {
    res.status(502).json({ error: `Riset gagal: ${e.message}` });
  }
}
