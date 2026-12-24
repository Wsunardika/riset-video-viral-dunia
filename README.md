# 🔥 Riset Video Viral Dunia

Aplikasi riset video viral di seluruh dunia dengan pilihan negara dan aplikasi,
terintegrasi dengan pembuat video (Studio Video) dalam satu aplikasi.
Bisa diinstall di HP (PWA). Fitur AI memakai **Google Gemini paket gratis** —
tanpa kartu kredit, cukup satu kunci API gratis.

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

## Ambil kunci Gemini gratis (1 menit)

1. Buka [aistudio.google.com/apikey](https://aistudio.google.com/apikey),
   login dengan akun Google.
2. Klik **Create API key** → salin kuncinya.
3. Kunci itu **jangan dikirim lewat chat** ke siapa pun dan jangan di-commit
   ke repo — masukkan langsung ke Vercel seperti langkah di bawah.

## Deploy ke Vercel (gratis)

1. Buka [vercel.com](https://vercel.com) → **Add New → Project** → import repo
   `riset-video-viral-dunia` ini dari GitHub.
2. Di bagian **Environment Variables**, tambahkan:
   - `GEMINI_API_KEY` = kunci Gemini gratis dari langkah di atas. Satu kunci ini
     dipakai untuk riset tren, naskah, dan suara narasi.
3. Klik **Deploy**. Selesai — aplikasi online di domain `*.vercel.app` kamu.
   Bila kunci ditambahkan setelah deploy pertama, lakukan **Redeploy** agar
   terbaca.

Tanpa `GEMINI_API_KEY`, aplikasi tetap terbuka dan menampilkan pesan jelas fitur
mana yang butuh kunci; render video dari scene yang sudah ada tetap jalan.

## Batas paket gratis (jujur)

- **Riset tren & naskah**: jalan gratis dengan model Gemini Flash, dibatasi
  kuota per menit/per hari per proyek. Pencarian Google (grounding) untuk riset
  juga gratis terbatas kuota harian; bila kuotanya habis, riset tetap jalan
  tanpa pencarian (hasil bisa kurang mutakhir).
- **Suara narasi (TTS)**: jalan gratis terbatas kuota harian/menit.
- **Gambar scene**: model gambar Gemini saat ini **tidak termasuk paket
  gratis** (berbayar). Dengan kunci gratis, scene memakai latar placeholder
  bergradasi dan aplikasi menampilkan catatannya — video tetap bisa dirender.
  Aktifkan billing di AI Studio bila ingin gambar AI asli.
- Kuota persis proyekmu bisa dilihat di
  [aistudio.google.com/rate-limit](https://aistudio.google.com/rate-limit).
  Bila muncul error kuota (429), tunggu beberapa menit atau coba lagi besok.
- Fungsi riset & gambar bisa berjalan sampai ±2 menit; di paket Vercel Hobby
  batas durasi fungsi mengikuti ketentuan Vercel yang berlaku.

## Jalan lokal

```bash
cp .env.example .env   # isi GEMINI_API_KEY
npx vercel dev         # frontend + API routes, seperti di Vercel
```

Hanya melihat tampilan (tanpa API): `npx serve public`.

## Environment variables

| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `GEMINI_API_KEY` | Ya | Kunci Gemini gratis untuk semua fitur AI |
| `GEMINI_MODEL` | Tidak | Model riset/naskah (bawaan `gemini-2.5-flash`) |
| `GEMINI_TTS_MODEL` | Tidak | Model suara (bawaan `gemini-2.5-flash-preview-tts`) |
| `GEMINI_IMAGE_MODEL` | Tidak | Model gambar (bawaan `gemini-2.5-flash-image`, berbayar) |

Jangan pernah commit kunci asli ke repo — `.env` sudah masuk `.gitignore`.

## Struktur

```
public/          frontend (HTML/CSS/JS, PWA manifest + service worker)
api/research.js  riset tren viral (Gemini + pencarian Google)
api/script.js    naskah video per scene
api/image.js     gambar scene (placeholder bila paket gratis)
api/tts.js       suara narasi Bahasa Indonesia
api/status.js    cek apakah kunci API sudah diatur
api/_gemini.js   helper bersama Gemini
```
