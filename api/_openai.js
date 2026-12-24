// Helper bersama: semua fitur AI memakai satu penyedia (OpenAI) dan satu kunci.
export function requireKey(res) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    res.status(503).json({
      error: "OPENAI_API_KEY belum diatur. Tambahkan di Vercel: Project > Settings > Environment Variables, lalu redeploy.",
      needsKey: true,
    });
    return null;
  }
  return key;
}

export async function openai(key, path, body) {
  const r = await fetch(`https://api.openai.com/v1/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const text = await r.text().catch(() => "");
    throw new Error(`OpenAI ${r.status}: ${text.slice(0, 300)}`);
  }
  return r;
}

export function readBody(req) {
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body || {};
}
