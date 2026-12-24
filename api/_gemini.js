// Helper bersama: semua fitur AI memakai Google Gemini (gratis dari AI Studio)
// dan satu kunci GEMINI_API_KEY. Ambil kunci gratis di https://aistudio.google.com/apikey
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export function requireKey(res) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    res.status(503).json({
      error:
        "GEMINI_API_KEY belum diatur. Ambil kunci gratis di aistudio.google.com/apikey, " +
        "lalu tambahkan di Vercel: Project > Settings > Environment Variables > GEMINI_API_KEY, kemudian redeploy.",
      needsKey: true,
    });
    return null;
  }
  return key;
}

export function readBody(req) {
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body || {};
}

// Panggil generateContent. Melempar Error dengan pesan yang bisa ditampilkan ke user.
export async function gemini(key, model, body) {
  const r = await fetch(`${BASE}/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = data?.error?.message || `HTTP ${r.status}`;
    const hint = r.status === 429
      ? " Kuota gratis Gemini habis untuk sementara — tunggu beberapa menit / coba lagi besok."
      : r.status === 400 && /api key/i.test(msg)
        ? " Kunci tidak valid — buat kunci baru di aistudio.google.com/apikey."
        : "";
    const err = new Error(`Gemini ${r.status}: ${msg.slice(0, 250)}${hint}`);
    err.status = r.status;
    throw err;
  }
  return data;
}

// Model teks gratis; bisa diganti lewat env. Cadangan bila model utama tidak
// tersedia untuk proyek baru / kuotanya habis.
export function textModels() {
  const main = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  return [...new Set([main, "gemini-2.5-flash-lite"])];
}

// Coba tiap model sampai berhasil; lempar error terakhir bila semua gagal.
export async function geminiText(key, body) {
  let lastErr;
  for (const model of textModels()) {
    try { return await gemini(key, model, body); }
    catch (e) { lastErr = e; if (e.status !== 404 && e.status !== 429 && e.status !== 400) throw e; }
  }
  throw lastErr;
}

export function partsOf(data) {
  return data?.candidates?.[0]?.content?.parts || [];
}

export function textOf(data) {
  return partsOf(data).map(p => p.text || "").join("");
}

export function parseJson(text) {
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  return JSON.parse(json);
}
