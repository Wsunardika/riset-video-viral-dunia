import { requireKey, gemini, readBody, partsOf } from "./_gemini.js";

export const config = { maxDuration: 60 };

// 4 pilihan suara narasi (voice bawaan Gemini TTS, gratis terbatas kuota).
const VOICES = { pria1: "Charon", pria2: "Puck", wanita1: "Kore", wanita2: "Aoede" };

// Gemini TTS mengembalikan PCM mentah 16-bit mono 24kHz; bungkus jadi WAV
// supaya bisa diputar & dicampur browser (Audio / decodeAudioData).
function pcmToWav(pcm, sampleRate = 24000) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVEfmt ", 8); header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write("data", 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method tidak didukung" });
  const key = requireKey(res); if (!key) return;
  const { text = "", voice = "pria1" } = readBody(req);
  const model = process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts";
  try {
    const data = await gemini(key, model, {
      contents: [{ parts: [{ text: `Bacakan dalam Bahasa Indonesia yang natural dan energik, seperti kreator video pendek: ${text}` }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICES[voice] || "Charon" } } },
      },
    });
    const audio = partsOf(data).find(p => p.inlineData?.data);
    if (!audio) throw new Error("Model tidak mengembalikan audio.");
    const rate = Number(/rate=(\d+)/.exec(audio.inlineData.mimeType || "")?.[1]) || 24000;
    const wav = pcmToWav(Buffer.from(audio.inlineData.data, "base64"), rate);
    res.status(200).json({ audio: `data:audio/wav;base64,${wav.toString("base64")}` });
  } catch (e) {
    res.status(502).json({ error: `Pembuatan suara gagal: ${e.message}` });
  }
}
