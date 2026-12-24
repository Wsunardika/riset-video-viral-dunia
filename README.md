# 🔥 Riset Video Viral Dunia

Aplikasi riset video viral di seluruh dunia dengan pilihan negara dan aplikasi,
terintegrasi dengan pembuat video (Studio Video) dalam satu aplikasi.
Bisa diinstall di HP (PWA).

## Fitur

- **Riset tren viral**: 70 negara + Seluruh Dunia; platform Semua aplikasi, TikTok,
  YouTube Shorts, YouTube, Instagram Reels, Facebook Reels, X, Threads, Snapchat,
  Pinterest, Reddit; periode hari/minggu/bulan ini; topik/niche opsional.
  Hasil: peringkat tren, angka views dari sumber, hashtag trending (bisa disalin),
  penjelasan kenapa viral, ide adaptasi, dan link sumber.
- **Bookmark & Riwayat** riset (tersimpan di browser).
- **Studio Video**: tombol "Buat video" dari tiap tren; gaya visual
  anime/sinematik/animasi 3D/komik/ilustrasi; rasio 9:16, 1:1, 16:9;
  naskah per scene (subtitle besar + narasi), gambar tiap scene (bisa dibuat ulang),
  caption + hashtag siap posting.
- **Suara narasi Bahasa Indonesia**: 4 pilihan suara, dicampur ke file video.
- **Render video di browser** (MP4 bila browser mendukung, selain itu WebM)
  dengan indikator progres, siap diunduh dan diupload.
- **PWA**: bisa diinstall di HP Android/iPhone dari browser.

## Deploy ke Vercel (gratis)

1. Buka [vercel.com](https://vercel.com) → **Add New → Project** → import repo
   `riset-video-viral-dunia` ini dari GitHub.
2. Di bagian **Environment Variables**, tambahkan:
   - `OPENAI_API_KEY` = kunci API OpenAI kamu (ambil di
     https://platform.openai.com/api-keys). Satu kunci ini dipakai untuk riset
     tren, naskah, gambar scene, dan suara narasi.
3. Klik **Deploy**. Selesai — aplikasi online di domain `*.vercel.app` kamu.

Tanpa `OPENAI_API_KEY`, aplikasi tetap terbuka dan menampilkan pesan jelas fitur
mana yang butuh kunci; render video dari scene yang sudah ada tetap jalan.

> Catatan biaya: riset/gambar/suara memakai kredit OpenAI sesuai pemakaian
> (bayar per pakai). Atur batas belanja di dashboard OpenAI bila perlu.
> Fungsi riset & gambar bisa berjalan sampai ±2 menit; di paket Vercel Hobby
> batas durasi fungsi mengikuti ketentuan Vercel yang berlaku.

## Jalan lokal

```bash
cp .env.example .env   # isi OPENAI_API_KEY
npx vercel dev         # frontend + API routes, seperti di Vercel
```

Hanya melihat tampilan (tanpa API): `npx serve public`.

## Environment variables

| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `OPENAI_API_KEY` | Ya | Kunci OpenAI untuk semua fitur AI |
| `OPENAI_MODEL` | Tidak | Model riset/naskah (bawaan `gpt-4o-mini`) |
| `OPENAI_IMAGE_MODEL` | Tidak | Model gambar (bawaan `gpt-image-1`) |
| `OPENAI_TTS_MODEL` | Tidak | Model suara (bawaan `gpt-4o-mini-tts`) |

Jangan pernah commit kunci asli ke repo — `.env` sudah masuk `.gitignore`.

## Struktur

```
public/          frontend (HTML/CSS/JS, PWA manifest + service worker)
api/research.js  riset tren viral (OpenAI + pencarian web)
api/script.js    naskah video per scene
api/image.js     gambar scene
api/tts.js       suara narasi Bahasa Indonesia
api/status.js    cek apakah kunci API sudah diatur
```
