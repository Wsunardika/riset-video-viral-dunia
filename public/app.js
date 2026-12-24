const COUNTRIES = ["Seluruh Dunia","Indonesia","Malaysia","Singapura","Thailand","Vietnam","Filipina","Jepang","Korea Selatan","China","India","Pakistan","Bangladesh","Australia","Selandia Baru","Amerika Serikat","Kanada","Meksiko","Brasil","Argentina","Kolombia","Chile","Peru","Inggris","Irlandia","Prancis","Jerman","Spanyol","Italia","Belanda","Belgia","Swiss","Austria","Swedia","Norwegia","Denmark","Finlandia","Polandia","Ukraina","Rusia","Turki","Arab Saudi","Uni Emirat Arab","Qatar","Mesir","Nigeria","Kenya","Afrika Selatan","Maroko","Aljazair","Ghana","Ethiopia","Iran","Irak","Israel","Yordania","Lebanon","Kuwait","Oman","Bahrain","Sri Lanka","Nepal","Myanmar","Kamboja","Laos","Brunei","Taiwan","Hong Kong","Mongolia","Kazakhstan","Uzbekistan","Portugal","Yunani","Ceko"];
const PLATFORMS = ["Semua aplikasi","TikTok","YouTube Shorts","YouTube","Instagram Reels","Facebook Reels","X","Threads","Snapchat","Pinterest","Reddit"];
const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
let bookmarks = store.get("bookmarks", []);
let history = store.get("history", []);
let scenes = []; // {subtitle, narration, imagePrompt, image, audio}
let currentTrend = null;

$("country").innerHTML = COUNTRIES.map(c => `<option${c === "Indonesia" ? " selected" : ""}>${c}</option>`).join("");
$("platform").innerHTML = PLATFORMS.map(p => `<option>${p}</option>`).join("");

document.querySelectorAll("nav button").forEach(b => b.onclick = () => {
  document.querySelectorAll("nav button").forEach(x => x.classList.toggle("active", x === b));
  ["riset", "bookmark", "riwayat", "studio"].forEach(t => $("tab-" + t).hidden = t !== b.dataset.tab);
});
function showTab(t) { document.querySelector(`nav button[data-tab="${t}"]`).click(); }

fetch("/api/status").then(r => r.json()).then(s => { if (!s.configured) $("keyBanner").hidden = false; }).catch(() => {});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
let installPrompt = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; $("installBtn").hidden = false; });
$("installBtn").onclick = async () => {
  if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice; }
  else alert("Di iPhone/Safari: tombol Bagikan → Tambah ke Layar Utama. Di Android/Chrome: menu ⋮ → Install aplikasi.");
};

async function api(path, body) {
  const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Permintaan gagal (${r.status})`);
  return data;
}
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function trendCard(t, i) {
  return `<div class="card"><h3>${i + 1}. ${esc(t.title)}</h3>
    <div class="meta">${esc(t.platform)} · 👁 ${esc(t.views || "-")}</div>
    <p><b>Kenapa viral:</b> ${esc(t.whyViral)}</p>
    <p><b>Ide adaptasi:</b> ${esc(t.adaptation)}</p>
    <p class="tags">${(t.hashtags || []).map(esc).join(" ")}</p>
    <div class="row">
      <button data-act="video">🎬 Buat video</button>
      <button data-act="bookmark">🔖 Bookmark</button>
      <button data-act="copytags">Salin hashtag</button>
      ${t.sourceUrl ? `<a href="${esc(t.sourceUrl)}" target="_blank" rel="noopener">Sumber ↗</a>` : ""}
    </div></div>`;
}
function wireCards(container, list) {
  container.querySelectorAll(".card").forEach((card, i) => {
    card.querySelector('[data-act="video"]').onclick = () => openStudio(list[i]);
    card.querySelector('[data-act="bookmark"]').onclick = () => {
      if (!bookmarks.some(b => b.title === list[i].title)) { bookmarks.push(list[i]); store.set("bookmarks", bookmarks); renderBookmarks(); }
      alert("Tersimpan di Bookmark.");
    };
    card.querySelector('[data-act="copytags"]').onclick = () => navigator.clipboard.writeText((list[i].hashtags || []).join(" "));
  });
}
function renderBookmarks() {
  $("bmCount").textContent = bookmarks.length;
  $("bookmarks").innerHTML = bookmarks.length ? bookmarks.map(trendCard).join("") : '<p class="muted">Belum ada bookmark.</p>';
  wireCards($("bookmarks"), bookmarks);
}
function renderHistory() {
  $("history").innerHTML = history.length
    ? history.map(h => `<div class="card"><b>${esc(h.country)} · ${esc(h.platform)} · ${esc(h.period)}</b><div class="muted">${new Date(h.at).toLocaleString("id-ID")} — ${h.trends.length} tren</div></div>`).join("")
    : '<p class="muted">Belum ada riwayat riset.</p>';
}
renderBookmarks(); renderHistory();

$("researchBtn").onclick = async () => {
  const btn = $("researchBtn"); btn.disabled = true;
  const t0 = Date.now();
  const timer = setInterval(() => $("researchStatus").textContent = `Meriset… ${Math.round((Date.now() - t0) / 1000)} detik (biasanya 30–60 detik)`, 1000);
  try {
    const data = await api("/api/research", {
      country: $("country").value, platform: $("platform").value,
      period: $("period").value, topic: $("topic").value.trim(),
    });
    $("trends").innerHTML = data.trends.map(trendCard).join("") || '<p class="muted">Tidak ada tren ditemukan, coba ubah pilihan.</p>';
    wireCards($("trends"), data.trends);
    history.unshift(data); history = history.slice(0, 20); store.set("history", history); renderHistory();
    $("researchStatus").textContent = `Selesai dalam ${Math.round((Date.now() - t0) / 1000)} detik · ${data.trends.length} tren · ${new Date(data.at).toLocaleString("id-ID")}`;
  } catch (e) {
    $("researchStatus").textContent = "❌ " + e.message;
  } finally { clearInterval(timer); btn.disabled = false; }
};

function openStudio(trend) {
  currentTrend = trend;
  $("videoTitle").value = trend.adaptation || trend.title || "";
  $("studioTrend").textContent = `Dari tren: ${trend.title} (${trend.platform})`;
  showTab("studio");
}

$("makeScriptBtn").onclick = async () => {
  const btn = $("makeScriptBtn"); btn.disabled = true;
  try {
    $("studioStatus").textContent = "Menulis naskah…";
    const trend = currentTrend || { title: $("videoTitle").value, adaptation: $("videoTitle").value };
    const script = await api("/api/script", { trend, style: $("style").value, sceneCount: +$("sceneCount").value });
    scenes = script.scenes.map(s => ({ ...s, image: null, audio: null }));
    $("captionBox").hidden = false;
    $("caption").value = script.caption + "\n\n" + (script.hashtags || []).join(" ");
    renderScenes();
    for (let i = 0; i < scenes.length; i++) {
      $("studioStatus").textContent = `Membuat gambar scene ${i + 1}/${scenes.length}…`;
      const { image } = await api("/api/image", { prompt: scenes[i].imagePrompt, ratio: $("ratio").value });
      scenes[i].image = image; renderScenes();
    }
    $("studioStatus").textContent = "Naskah + gambar selesai. Tekan Render video + suara.";
  } catch (e) { $("studioStatus").textContent = "❌ " + e.message; }
  finally { btn.disabled = false; }
};

function renderScenes() {
  $("scenes").innerHTML = scenes.map((s, i) => `<div class="card scene">
    <b>Scene ${i + 1}</b>
    ${s.image ? `<img src="${s.image}" alt="scene ${i + 1}">` : '<p class="muted">Gambar belum dibuat</p>'}
    <label>Subtitle <input data-i="${i}" data-f="subtitle" value="${esc(s.subtitle)}"></label>
    <label>Narasi <textarea data-i="${i}" data-f="narration" rows="2">${esc(s.narration)}</textarea></label>
    <div class="row"><button data-regen="${i}">Buat ulang gambar</button>
    <button data-voice="${i}">🔊 Dengar suara</button></div></div>`).join("");
  $("scenes").querySelectorAll("[data-f]").forEach(el => el.onchange = () => { scenes[+el.dataset.i][el.dataset.f] = el.value; scenes[+el.dataset.i].audio = null; });
  $("scenes").querySelectorAll("[data-regen]").forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { scenes[+b.dataset.regen].image = (await api("/api/image", { prompt: scenes[+b.dataset.regen].imagePrompt, ratio: $("ratio").value })).image; renderScenes(); }
    catch (e) { alert(e.message); b.disabled = false; }
  });
  $("scenes").querySelectorAll("[data-voice]").forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { const a = await ensureAudio(+b.dataset.voice); new Audio(a).play(); }
    catch (e) { alert(e.message); } finally { b.disabled = false; }
  });
}
async function ensureAudio(i) {
  if (!scenes[i].audio) scenes[i].audio = (await api("/api/tts", { text: scenes[i].narration, voice: $("voice").value })).audio;
  return scenes[i].audio;
}
$("copyCaption").onclick = () => navigator.clipboard.writeText($("caption").value);

// Render di browser: canvas + MediaRecorder, narasi dicampur lewat WebAudio.
$("renderBtn").onclick = async () => {
  if (!scenes.length || scenes.some(s => !s.image)) return alert("Buat naskah + gambar dulu sampai semua scene punya gambar.");
  const btn = $("renderBtn"); btn.disabled = true;
  const prog = $("renderProgress"); prog.hidden = false; prog.value = 0;
  const t0 = Date.now();
  try {
    $("renderStatus").textContent = "Menyiapkan suara narasi…";
    for (let i = 0; i < scenes.length; i++) await ensureAudio(i);
    const [w, h] = { "9:16": [720, 1280], "1:1": [960, 960], "16:9": [1280, 720] }[$("ratio").value];
    const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const ctx = canvas.getContext("2d");
    const imgs = await Promise.all(scenes.map(s => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = s.image; })));
    const audioCtx = new AudioContext();
    const dest = audioCtx.createMediaStreamDestination();
    const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const mime = ["video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find(m => MediaRecorder.isTypeSupported(m));
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
    const chunks = []; rec.ondataavailable = e => chunks.push(e.data);
    const done = new Promise(res => rec.onstop = res);
    rec.start(250);
    const baseSecs = +$("sceneSecs").value;
    for (let i = 0; i < scenes.length; i++) {
      const buf = await audioCtx.decodeAudioData(await (await fetch(scenes[i].audio)).arrayBuffer());
      const secs = Math.max(baseSecs, buf.duration + 0.3);
      const src = audioCtx.createBufferSource(); src.buffer = buf; src.connect(dest); src.start();
      const start = performance.now();
      await new Promise(res => {
        const draw = () => {
          const p = (performance.now() - start) / 1000 / secs;
          const im = imgs[i], scale = Math.max(w / im.width, h / im.height) * (1 + 0.05 * Math.min(p, 1));
          ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
          ctx.drawImage(im, (w - im.width * scale) / 2, (h - im.height * scale) / 2, im.width * scale, im.height * scale);
          ctx.font = `bold ${Math.round(w / 14)}px system-ui`; ctx.textAlign = "center";
          const words = scenes[i].subtitle.split(" "); const lines = [];
          let line = ""; for (const word of words) { if ((line + " " + word).length > 22) { lines.push(line); line = word; } else line = line ? line + " " + word : word; }
          lines.push(line);
          lines.forEach((l, j) => {
            const y = h - 90 - (lines.length - 1 - j) * (w / 12);
            ctx.lineWidth = 8; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(l, w / 2, y);
            ctx.fillStyle = "#fff"; ctx.fillText(l, w / 2, y);
          });
          prog.value = Math.round(((i + Math.min(p, 1)) / scenes.length) * 100);
          $("renderStatus").textContent = `Render scene ${i + 1}/${scenes.length} · ${prog.value}% · ${Math.round((Date.now() - t0) / 1000)} detik`;
          if (p < 1) requestAnimationFrame(draw); else res();
        };
        draw();
      });
    }
    rec.stop(); await done; await audioCtx.close();
    const ext = mime.includes("mp4") ? "mp4" : "webm";
    const url = URL.createObjectURL(new Blob(chunks, { type: mime }));
    $("renderResult").innerHTML = `<video src="${url}" controls playsinline></video>
      <p><a href="${url}" download="video-viral.${ext}"><button class="primary">Unduh video (.${ext})</button></a></p>`;
    $("renderStatus").textContent = `✅ Render selesai dalam ${Math.round((Date.now() - t0) / 1000)} detik.`;
  } catch (e) {
    $("renderStatus").textContent = "❌ Render gagal: " + e.message;
  } finally { btn.disabled = false; }
};
