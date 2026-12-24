import { requireKey, gemini, readBody, partsOf } from "./_gemini.js";

export const config = { maxDuration: 120 };

// Catatan jujur: model gambar Gemini saat ini TIDAK termasuk free tier
// (berbayar). Aplikasi mencoba model gambar Gemini; bila kunci gratis
// ditolak/kuota tidak ada, scene memakai gambar latar placeholder bergradasi
// supaya video tetap bisa dirender, disertai catatan `note`.
function placeholder(ratio, note) {
  const [w, h] = ratio === "16:9" ? [1280, 720] : ratio === "1:1" ? [1024, 1024] : [720, 1280];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#g)"/>` +
    `<text x="50%" y="50%" fill="#ffffff" font-family="sans-serif" font-size="${Math.round(w / 18)}" ` +
    `text-anchor="middle">Gambar AI tidak tersedia di paket gratis</text></svg>`;
  return { image: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`, note };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method tidak didukung" });
  const key = requireKey(res); if (!key) return;
  const { prompt = "", ratio = "9:16" } = readBody(req);
  const model = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
  try {
    const data = await gemini(key, model, {
      contents: [{ parts: [{ text: `${prompt}. Aspect ratio ${ratio}, no text in image.` }] }],
      generationConfig: { responseModalities: ["IMAGE"] },
    });
    const img = partsOf(data).find(p => p.inlineData?.data);
    if (!img) throw new Error("Model tidak mengembalikan gambar.");
    const mime = img.inlineData.mimeType || "image/png";
    res.status(200).json({ image: `data:${mime};base64,${img.inlineData.data}` });
  } catch (e) {
    // Fallback jujur, bukan error mentah: video tetap bisa dirender.
    res.status(200).json(placeholder(ratio,
      `Gambar AI Gemini tidak tersedia untuk kunci ini (${e.message}). ` +
      `Model gambar Gemini tidak termasuk paket gratis; scene memakai latar placeholder. ` +
      `Aktifkan billing di AI Studio bila ingin gambar AI asli.`));
  }
}
