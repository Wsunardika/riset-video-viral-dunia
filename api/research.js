import { requireKey, geminiText, readBody, textOf, parseJson } from "./_gemini.js";

export const config = { maxDuration: 120 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method tidak didukung" });
  const key = requireKey(res); if (!key) return;
  const { country = "Indonesia", platform = "Semua aplikasi", period = "minggu ini", topic = "" } = readBody(req);
  const prompt = `Riset video viral ${period} di ${country} pada platform ${platform}${topic ? ` dengan topik/niche: ${topic}` : ""}.
Gunakan pencarian Google untuk data terbaru. Kembalikan HANYA JSON valid (tanpa markdown) berbentuk:
{"trends":[{"title":"...","platform":"...","views":"angka views dari sumber atau '-'","hashtags":["#..."],"whyViral":"...","adaptation":"ide adaptasi untuk kreator Indonesia","sourceUrl":"https://..."}]}
Maksimal 12 tren, urut dari paling viral. sourceUrl harus URL nyata dari hasil pencarian. Jangan mengarang angka views; tulis "-" bila sumber tidak menyebutkannya. Bahasa Indonesia.`;
  const body = { contents: [{ parts: [{ text: prompt }] }] };
  try {
    let data;
    try {
      // Grounding Google Search: gratis terbatas di model Flash (kuota harian).
      data = await geminiText(key, { ...body, tools: [{ google_search: {} }] });
    } catch {
      // Bila grounding tidak tersedia/kuota habis, riset tetap jalan tanpa pencarian.
      data = await geminiText(key, body);
    }
    const parsed = parseJson(textOf(data));
    res.status(200).json({ trends: parsed.trends || [], country, platform, period, at: new Date().toISOString() });
  } catch (e) {
    res.status(502).json({ error: `Riset gagal: ${e.message}` });
  }
}
