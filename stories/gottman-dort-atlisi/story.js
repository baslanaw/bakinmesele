// gottman-dort-atlisi — Gottman'ın "Dört Atlısı" (1990'lar Aşk Laboratuvarı — John Gottman)
// MASTER-KURALLAR.md tam uyumlu:
//   - 5 yepyeni, aydınlık ve 360° tam kapalı 3B mekan (whip pan & reverse whip-in'de sıfır siyah boşluk)
//     1) 1990'lar Aşk Laboratuvarı Gözlem Odası (x=0)   — Hook, "Bakın, mesele...", Soru & Kusursuz Loop
//     2) 1990'lar Laboratuvar Dairesi (x=200)           — "Dört Atlı" girişi & 1/4 ELEŞTİRİ
//     3) Aydınlık Sabah Mutfağı (x=400)                 — 2/4 KÜÇÜMSEME (Doruk / En Tehlikelisi!)
//     4) Güneşli Sahil Yolunda Araba İçi (x=600)        — 3/4 SAVUNMACILIK
//     5) Geniş Pencereli Akşam Salonu (x=800)           — 4/4 DUVAR ÖRME
//   - Sabit anlatıcı maskot (MASCOT_LOOK) + vokal efekt haritası ([whispers], [sarcastic], [sighs], [thoughtful], [excited]) & mikro kamera yaklaşması
//   - 9 yepyeni özgün yan karakter (Dr. Gottman + 4 farklı mekanda 4 farklı kadın/erkek çift)
//   - 0.00s açılış karesi ile DUR son karesi piksel piksel aynı (kusursuz loop)
import * as THREE from 'three';
import { woodTex } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'gottman-dort-atlisi';
export const FPS = 30;
export let DUR = 47.50;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bell = (t, a, b, r = 0.22) => clamp((t - a) / r, 0, 1) * clamp((b - t) / r, 0, 1);

// ---------------------------------------------------------------- ÖZGÜN 1990'LAR & MODERN MEKAN DOKULARI
function labObsWallTex({ upper = '#6b8eb2', panel = '#527496', dado = '#9a704a', trim = '#e6be60', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 22; x < 512; x += 128) {
    g.strokeRect(x, 34, 96, 256);
    g.fillStyle = 'rgba(255,255,255,0.06)';
    g.fillRect(x + 8, 42, 80, 240);
  }
  g.fillStyle = trim; g.fillRect(0, 316, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 330, 512, 182);
  g.strokeStyle = '#6f4c2e'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function checkerFloorTex({ c1 = '#dfe7ee', c2 = '#bcccd8', line = '#8ea4b6', rep = [7, 7] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const sq = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
      g.fillRect(x * sq, y * sq, sq, sq);
      g.strokeStyle = line; g.lineWidth = 3;
      g.strokeRect(x * sq + 1.5, y * sq + 1.5, sq - 3, sq - 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function retroAptWallTex({ upper = '#e4ede8', stripe = '#88b6ae', dado = '#6a9690', trim = '#e8c064', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  // 1990'lar sıcak-ferah geometrik duvar şeridi
  g.fillStyle = 'rgba(136, 182, 174, 0.22)';
  for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 20, 320);
  g.fillStyle = stripe; g.fillRect(0, 290, 512, 22);
  g.fillStyle = trim; g.fillRect(0, 312, 512, 12);
  g.fillStyle = dado; g.fillRect(0, 324, 512, 188);
  g.strokeStyle = '#507872'; g.lineWidth = 3;
  for (let x = 20; x < 512; x += 128) g.strokeRect(x, 344, 96, 144);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function kitchenWallTex({ upper = '#f4efe0', tile = '#7cbcd0', grout = '#eaf4f8', trim = '#e8c05c', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  // Üst çıta deseni
  g.strokeStyle = '#ddd4bc'; g.lineWidth = 3;
  for (let x = 26; x < 512; x += 128) g.strokeRect(x, 32, 88, 195);
  // Alt parlak pastel turkuaz mutfak fayansı
  g.fillStyle = trim; g.fillRect(0, 248, 512, 14);
  g.fillStyle = tile; g.fillRect(0, 262, 512, 250);
  g.strokeStyle = grout; g.lineWidth = 4;
  for (let y = 262; y <= 512; y += 42) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    const off = ((Math.round((y - 262) / 42)) % 2) * 32;
    for (let x = off; x < 512; x += 64) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 42); g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function livingWallTex({ upper = '#6d8cb2', panel = '#547296', dado = '#4a6282', trim = '#ecc262', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 24; x < 512; x += 128) {
    g.strokeRect(x, 36, 94, 260);
    g.strokeStyle = 'rgba(236, 194, 98, 0.35)'; g.lineWidth = 2;
    g.strokeRect(x + 10, 46, 74, 240);
    g.strokeStyle = panel; g.lineWidth = 4;
  }
  g.fillStyle = trim; g.fillRect(0, 320, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 334, 512, 178);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function daySkyWindowTex({ top = '#5ca8ec', mid = '#9fd4fa', bot = '#f8f2de', trees = true } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, top); gr.addColorStop(0.58, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // Yumuşak bulutlar
  g.fillStyle = 'rgba(255,255,255,0.88)';
  for (const [cx, cy, rx, ry] of [[115, 118, 76, 26], [355, 92, 92, 30], [240, 175, 64, 22]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  // Uzak şehir / yeşil ağaç silueti
  if (trees) {
    g.fillStyle = '#6ea884';
    for (let x = 20; x < 512; x += 68) {
      g.beginPath(); g.arc(x, 430, 52 + (x % 18), 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#538a68'; g.fillRect(0, 445, 512, 67);
  }
  // Pencere bölme çıtaları
  g.strokeStyle = '#f2ede0'; g.lineWidth = 14;
  g.beginPath();
  g.moveTo(256, 0); g.lineTo(256, 512);
  g.moveTo(0, 240); g.lineTo(512, 240);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function twilightCityWindowTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, '#2a4d84');
  gr.addColorStop(0.55, '#4b78b4');
  gr.addColorStop(0.84, '#d89a78');
  gr.addColorStop(1.0, '#f2c488');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // Yumuşak yıldızlar / akşam bulutları
  g.fillStyle = 'rgba(255, 244, 210, 0.85)';
  for (const [x, y, r] of [[80, 68, 3], [190, 44, 2.5], [320, 74, 3], [430, 52, 2.5], [130, 120, 2]]) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // Sıcak ışıklı şehir binaları
  const blds = [[10, 210, 66], [82, 260, 72], [160, 190, 58], [224, 285, 76], [306, 230, 68], [380, 270, 66], [450, 200, 58]];
  for (const [bx, bh, bw] of blds) {
    g.fillStyle = '#334d76';
    g.fillRect(bx, 512 - bh, bw, bh);
    g.fillStyle = '#ffd67a';
    for (let wy = 512 - bh + 18; wy < 492; wy += 28) {
      for (let wx = bx + 10; wx < bx + bw - 14; wx += 18) {
        if ((wx + wy) % 3 !== 0) g.fillRect(wx, wy, 10, 14);
      }
    }
  }
  g.strokeStyle = '#dde4ec'; g.lineWidth = 14;
  g.beginPath();
  g.moveTo(170, 0); g.lineTo(170, 512);
  g.moveTo(342, 0); g.lineTo(342, 512);
  g.moveTo(0, 270); g.lineTo(512, 270);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function coastSkyTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, '#4498e8');
  gr.addColorStop(0.52, '#8ed2fc');
  gr.addColorStop(0.68, '#d4effa');
  gr.addColorStop(0.69, '#3e92c8');  // deniz ufku
  gr.addColorStop(0.82, '#5cb2dc');
  gr.addColorStop(0.83, '#e8d49c');  // kumsal
  gr.addColorStop(1.0, '#728290');   // asfalt yol kenarı
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  // Parlak bulutlar
  g.fillStyle = 'rgba(255,255,255,0.88)';
  for (const [cx, cy, rx, ry] of [[150, 110, 96, 28], [470, 86, 118, 32], [790, 130, 88, 24]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  // Akan sahil palmiyeleri & yol direkleri
  for (let x = 70; x < 1024; x += 240) {
    g.strokeStyle = '#7e5c3e'; g.lineWidth = 14;
    g.beginPath(); g.moveTo(x, 428); g.quadraticCurveTo(x + 12, 340, x + 24, 268); g.stroke();
    g.fillStyle = '#489862';
    for (const ang of [-2.4, -1.7, -0.9, -0.2, 0.5]) {
      g.save(); g.translate(x + 24, 268); g.rotate(ang);
      g.beginPath(); g.ellipse(34, 0, 40, 11, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function rugTex({ base = '#d89a64', border = '#4e788e', accent = '#f4d88c' } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = border; g.lineWidth = 28; g.strokeRect(24, 24, 464, 464);
  g.strokeStyle = accent; g.lineWidth = 8; g.strokeRect(52, 52, 408, 408);
  g.fillStyle = border;
  for (let x = 128; x <= 384; x += 128) {
    for (let y = 128; y <= 384; y += 128) {
      g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x + 34, y); g.lineTo(x, y + 34); g.lineTo(x - 34, y); g.closePath(); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function brickTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#c46a52'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = 'rgba(255, 224, 195, 0.22)'; g.fillRect(8, 8, 240, 22);
  g.fillStyle = 'rgba(60, 26, 22, 0.22)'; g.fillRect(8, 96, 240, 24);
  g.strokeStyle = '#52302c'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function makeCardTex(lines, { bg = '#1b304c', border = '#f2c454', fg = '#ffffff', subFg = '#ffd878', w = 512, h = 220, badge = null, badgeCol = '#e65548' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 26); g.fill();
  g.strokeStyle = border; g.lineWidth = 10; g.stroke();
  if (badge) {
    g.fillStyle = badgeCol;
    g.beginPath(); g.roundRect(w / 2 - 110, 24, 220, 44, 16); g.fill();
    g.fillStyle = '#ffffff';
    g.font = '900 26px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(badge, w / 2, 47);
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const startY = badge ? 112 : (lines.length === 1 ? h / 2 : h / 2 - 26);
  lines.forEach((ln, idx) => {
    g.fillStyle = idx === 0 ? fg : subFg;
    g.font = `900 ${idx === 0 ? (lines.length === 1 ? 52 : 44) : 34}px "Segoe UI Black", "Arial Black", sans-serif`;
    g.fillText(ln, w / 2, startY + idx * 54);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function makeBadgeCircleTex(num, title, col = '#e65548') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = '#1b2b44';
  g.beginPath(); g.arc(128, 128, 114, 0, Math.PI * 2); g.fill();
  g.strokeStyle = col; g.lineWidth = 14; g.stroke();
  g.fillStyle = col;
  g.beginPath(); g.arc(128, 86, 44, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 54px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText(String(num), 128, 88);
  g.font = '900 27px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText(title, 128, 174);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- KARAKTERLER (§4.2 & §4.7 — 10 ÖZGÜN KARAKTER)
export const LOOK = {
  mascot: MASCOT_LOOK,

  // 1. Dr. John Gottman (1990'lar araştırmacı psikolog — sıcak tüvit ceket, gümüş-kahve sakal, yuvarlak gözlük, kravat)
  gottman: {
    body: 'coat', cloth: '#8b684c', clothDark: '#5e4430', sleeve: '#8b684c', shirt: '#faf6ec',
    tie: '#345878', buttons: '#d8b45c', pocket: true, hose: '#3e3834',
    hairStyle: 'short', hairColor: '#8d8882', beard: '#8d8882', beardLen: 0.44, glasses: '#262028',
    shoe: '#26201c', height: 1.68, headW: 266, headH: 248, neutralShadow: true,
  },

  // 2. Mekan 2 (Lab Dairesi) — Selin (hardal-sarı 90'lar elbise, kahverengi topuz, altın küpe, kolye)
  selin: {
    body: 'dress', cloth: '#dfa03c', clothDark: '#a6701e', bodice: '#c6882c', chemise: '#fcf8ee',
    sleeve: '#dfa03c', hem: '#3e627e',
    hairStyle: 'bun', hairColor: '#4c3022',
    lashes: true, blush: true, earring: '#f4d068', acc: ['necklace'], beadColor: '#fff6de',
    shoe: '#322420', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 3. Mekan 2 (Lab Dairesi) — Mert (mint-turkuaz 90'lar gömlek/ceket, kısa koyu saç, kısa sakal)
  mert: {
    body: 'coat', cloth: '#4a8e8a', clothDark: '#2e605e', sleeve: '#4a8e8a', shirt: '#ffffff',
    tie: '#2c4658', buttons: '#2e5050', pocket: true, hose: '#344650',
    hairStyle: 'short', hairColor: '#2c221e', beard: '#3a2c24', beardLen: 0.24,
    shoe: '#222026', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 4. Mekan 3 (Sabah Mutfağı) — Defne (sıcak mercan elbise, kumral örgülü saç, kurdele, inci kolye)
  defne: {
    body: 'dress', cloth: '#df7868', clothDark: '#a84e42', bodice: '#c66254', chemise: '#fff8f0',
    sleeve: '#df7868', hem: '#f4d47c',
    hairStyle: 'braid', hairColor: '#784c30', ribbon: '#f4ce64',
    lashes: true, blush: true, earring: '#f4d678', acc: ['necklace'], beadColor: '#fff8ea',
    shoe: '#3c2422', height: 1.59, headW: 254, headH: 240, neutralShadow: true,
  },

  // 5. Mekan 3 (Sabah Mutfağı) — Kerem (lacivert-indigo süveter/ceket, kıvırcık saç, gözlük, bıyık — küçümseme!)
  kerem: {
    body: 'coat', cloth: '#3c4e7e', clothDark: '#243254', sleeve: '#3c4e7e', shirt: '#f6f8fc',
    tie: '#b84c52', buttons: '#d4b464', pocket: true, hose: '#283248',
    hairStyle: 'curly', hairColor: '#36261e', mustache: '#30201a', glasses: '#221c26',
    shoe: '#201e24', height: 1.69, headW: 266, headH: 248, neutralShadow: true,
  },

  // 6. Mekan 4 (Araba İçi) — Elif (adaçayı-zeytin yeşili elbise, uzun koyu saç, şal, altın küpe)
  elif: {
    body: 'dress', cloth: '#548e6c', clothDark: '#366248', bodice: '#427658', chemise: '#faf8f0',
    sleeve: '#548e6c', hem: '#e8cc78',
    hairStyle: 'long', hairColor: '#2a2024',
    lashes: true, blush: true, earring: '#f2ce68', acc: ['shawl'], shawl: '#f0e8d4',
    shoe: '#2c2420', height: 1.59, headW: 254, headH: 240, neutralShadow: true,
  },

  // 7. Mekan 4 (Araba İçi) — Can (tarçın-kiremit ceket, açık kahve kısa saç, ince bıyık — savunmacılık!)
  can: {
    body: 'coat', cloth: '#b86442', clothDark: '#824228', sleeve: '#b86442', shirt: '#fcfaf2',
    tie: '#324864', buttons: '#e2be68', pocket: true, hose: '#3e3430',
    hairStyle: 'short', hairColor: '#6c4c34', mustache: '#583c28',
    shoe: '#28201c', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 8. Mekan 5 (Akşam Salonu) — Zeynep (lavanta-bordo elbise, uzun kızıl-kahve saç, şal, küpe)
  zeynep: {
    body: 'dress', cloth: '#94527e', clothDark: '#643254', bodice: '#7c4068', chemise: '#fcf4f6',
    sleeve: '#94527e', hem: '#f0ce74',
    hairStyle: 'long', hairColor: '#763c28',
    lashes: true, blush: true, earring: '#f4d270', acc: ['shawl'], shawl: '#eadcf0',
    shoe: '#30202a', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 9. Mekan 5 (Akşam Salonu) — Emre (petrol-mavi ceket, siyah kısa saç, kısa sakal — duvar örme!)
  emre: {
    body: 'coat', cloth: '#366884', clothDark: '#204256', sleeve: '#366884', shirt: '#f4f8fc',
    tie: '#506478', buttons: '#c8b26e', pocket: true, hose: '#263844',
    hairStyle: 'short', hairColor: '#221e22', beard: '#2a2428', beardLen: 0.22,
    shoe: '#1e1c22', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },
};

// ---------------------------------------------------------------- 3B YARDIMCI İNŞA
function shadows(g) {
  g.traverse(o => {
    if (o.isMesh) {
      o.receiveShadow = true;
      if (o.material && !o.material.transparent) o.castShadow = true;
    }
  });
}

function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

function cyl(rt, rb, h, seg, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  return m;
}

function hdrGlowMat(r, g, b) {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(r, g, b) });
}

// 360° Tam Kapalı Oda İskeleti (§4.1: Whip pan & reverse whip-in'de SIFIR siyah boşluk!)
function buildClosedRoom(g, {
  w = 12, h = 5.2, zBack = -4.2, zFront = 7.8,
  floorMat, ceilCol = '#dce4ec', backMat, sideMat, frontCol = '#5c7c9e',
  skipBack = false,
}) {
  const depth = zFront - zBack;
  const zMid = (zBack + zFront) / 2;
  // Zemin
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, depth), floorMat);
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, zMid); g.add(fl);
  // Tavan
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, depth), new THREE.MeshLambertMaterial({ color: ceilCol }));
  cl.rotation.x = Math.PI / 2; cl.position.set(0, h, zMid); g.add(cl);
  // Arka duvar
  if (!skipBack) {
    const bw = new THREE.Mesh(new THREE.PlaneGeometry(w, h), backMat);
    bw.position.set(0, h / 2, zBack); g.add(bw);
  }
  // Sol & Sağ duvarlar (dönen geçişlerde mekânın uyumlu tonları!)
  const lw = new THREE.Mesh(new THREE.PlaneGeometry(depth, h), sideMat);
  lw.rotation.y = Math.PI / 2; lw.position.set(-w / 2, h / 2, zMid); g.add(lw);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(depth, h), sideMat);
  rw.rotation.y = -Math.PI / 2; rw.position.set(w / 2, h / 2, zMid); g.add(rw);
  // Ön duvar (kameranın arkası)
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ color: frontCol }));
  fw.rotation.y = Math.PI; fw.position.set(0, h / 2, zFront); g.add(fw);
}

// ---------------------------------------------------------------- DURUM & SAHNELER
const sets = {};
const cast = {};
const dyn = {};
let cp;
let T = {};

// ---- SET 1 (x = 0): 1990'LAR AŞK LABORATUVARI GÖZLEM ODASI (HOOK + "Bakın, mesele..." + LOOP)
function buildGozlemOdasi(X) {
  const g = new THREE.Group(); g.position.x = X;
  const wallMat = new THREE.MeshLambertMaterial({ map: labObsWallTex({ rep: [4, 1] }) });
  const sideMat = new THREE.MeshLambertMaterial({ map: labObsWallTex({ upper: '#5f80a4', panel: '#486688', rep: [4, 1] }) });
  const floorMat = new THREE.MeshLambertMaterial({ map: checkerFloorTex({ rep: [6, 6] }) });

  // Arka duvarda tek yönlü gözlem camı için 4 parçalı çerçeveli açıklık (x: -2.0..2.0, y: 1.55..3.55)
  buildClosedRoom(g, { floorMat, ceilCol: '#dbe5ef', backMat: wallMat, sideMat, frontCol: '#567494', skipBack: true });
  const zB = -4.2;
  // Arka duvar 4 çevre parça (cam açıklığı etrafı)
  g.add(box(12, 1.55, 0.16, wallMat, 0, 0.775, zB));
  g.add(box(12, 1.65, 0.16, wallMat, 0, 4.375, zB));
  g.add(box(4.0, 2.00, 0.16, wallMat, -4.0, 2.55, zB));
  g.add(box(4.0, 2.00, 0.16, wallMat, 4.0, 2.55, zB));

  // Cam kasası (duvardan 6 cm önde — sıfır z-fighting!)
  const frameMat = new THREE.MeshLambertMaterial({ color: '#2b3c52' });
  g.add(box(4.24, 0.14, 0.22, frameMat, 0, 3.60, zB + 0.06));
  g.add(box(4.24, 0.14, 0.22, frameMat, 0, 1.50, zB + 0.06));
  g.add(box(0.14, 2.24, 0.22, frameMat, -2.06, 2.55, zB + 0.06));
  g.add(box(0.14, 2.24, 0.22, frameMat, 2.06, 2.55, zB + 0.06));

  // Gözlem camı (layer 1 + depthWrite:false: ink/depth pass'ı engellemez, Dr. Gottman camın arkasında kristal net görünür!)
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.98, 1.98),
    new THREE.MeshBasicMaterial({ color: '#a8e0f8', transparent: true, opacity: 0.11, depthWrite: false })
  );
  glass.position.set(0, 2.55, zB + 0.12);
  glass.layers.set(1);
  g.add(glass);
  // İnce diyagonal cam yansıması şeritleri (layer 1)
  for (const [rx, rw] of [[-1.15, 0.16], [-0.88, 0.07], [1.10, 0.12]]) {
    const ref = new THREE.Mesh(
      new THREE.PlaneGeometry(rw, 1.80),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false })
    );
    ref.position.set(rx, 2.55, zB + 0.13);
    ref.rotation.z = -0.26;
    ref.layers.set(1);
    g.add(ref);
  }

  // Camın arkasındaki 1990'lar "Aşk Laboratuvarı" iç bölmesi (gerçek 3B derinlik!)
  const innerWall = new THREE.MeshLambertMaterial({ color: '#ece7d6' });
  const innerSide = new THREE.MeshLambertMaterial({ color: '#d6d4c4' });
  g.add(box(5.6, 3.4, 0.14, innerWall, 0, 2.1, zB - 1.9));
  g.add(box(0.14, 3.4, 2.0, innerSide, -2.7, 2.1, zB - 0.95));
  g.add(box(0.14, 3.4, 2.0, innerSide, 2.7, 2.1, zB - 0.95));
  g.add(box(5.6, 0.14, 2.0, new THREE.MeshLambertMaterial({ color: '#c4b89c' }), 0, 1.15, zB - 0.95));
  // Cam arkasında Dr. Gottman'ın gözlem masası (coplanar yok; Dr. Gottman masanın 10 cm arkasında!)
  g.add(box(1.50, 0.08, 0.56, new THREE.MeshLambertMaterial({ color: '#8f6240' }), -0.18, 1.88, zB - 0.44));
  g.add(box(1.42, 0.72, 0.08, new THREE.MeshLambertMaterial({ color: '#6b472c' }), -0.18, 1.48, zB - 0.22));
  // Cam arkasında sıcak sarı tavan lambası (arka odayı sıcak aydınlatır)
  g.add(cyl(0.24, 0.34, 0.20, 16, new THREE.MeshLambertMaterial({ color: '#f2cc6e' }), 0, 3.45, zB - 1.0));
  const backBulb = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 12), hdrGlowMat(2.8, 2.1, 1.0));
  backBulb.position.set(0, 3.30, zB - 1.0);
  g.add(backBulb);
  const backLight = new THREE.PointLight('#ffd688', 5.5, 6, 1.2);
  backLight.position.set(0, 3.1, zB - 1.0);
  g.add(backLight);

  // Gözlem Odası Ön Konsol Masası (z = -1.75)
  const deskWood = new THREE.MeshLambertMaterial({ map: woodTex({ base: '#8e6240', dark: '#5e3c24', rep: [2, 1] }) });
  const deskLeg = new THREE.MeshLambertMaterial({ color: '#2c3d52' });
  g.add(box(3.4, 0.12, 0.96, deskWood, -0.15, 0.88, -1.75));
  g.add(box(0.12, 0.86, 0.84, deskLeg, -1.72, 0.43, -1.75));
  g.add(box(0.12, 0.86, 0.84, deskLeg, 1.42, 0.43, -1.75));

  // 1) Retro 1990'lar EKG / Nabız Osiloskop Monitörü (sol masa üstü)
  const monBody = new THREE.MeshLambertMaterial({ color: '#394c62' });
  g.add(box(0.84, 0.62, 0.48, monBody, -0.92, 1.25, -1.78));
  const ekgCanvas = document.createElement('canvas'); ekgCanvas.width = 256; ekgCanvas.height = 180;
  const ekgCtx = ekgCanvas.getContext('2d');
  const ekgTex = new THREE.CanvasTexture(ekgCanvas); ekgTex.colorSpace = THREE.NoColorSpace;
  const ekgScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.48), new THREE.MeshBasicMaterial({ map: ekgTex }));
  ekgScreen.position.set(-0.92, 1.26, -1.52);
  g.add(ekgScreen);
  dyn.ekg = { ctx: ekgCtx, tex: ekgTex, lastKey: -1 };

  // 2) Büyük Dijital Kronometre: "15:00" (orta masa üstü — 0.00s HOOK ana nesnesi!)
  const clkBody = new THREE.MeshLambertMaterial({ color: '#24354c' });
  g.add(box(0.92, 0.46, 0.34, clkBody, -0.02, 1.17, -1.74));
  const clkCanvas = document.createElement('canvas'); clkCanvas.width = 256; clkCanvas.height = 128;
  const clkCtx = clkCanvas.getContext('2d');
  const clkTex = new THREE.CanvasTexture(clkCanvas); clkTex.colorSpace = THREE.NoColorSpace;
  const clkScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.34), new THREE.MeshBasicMaterial({ map: clkTex }));
  clkScreen.position.set(-0.02, 1.17, -1.55);
  g.add(clkScreen);
  dyn.clock = { ctx: clkCtx, tex: clkTex, lastTxt: '' };

  // 3) 1990'lar Kaset Kayıt Cihazı (sağ-orta masa üstü, dönen 2 makara!)
  g.add(box(0.68, 0.24, 0.42, new THREE.MeshLambertMaterial({ color: '#4c5c70' }), 0.84, 1.06, -1.76));
  const reelMat = new THREE.MeshLambertMaterial({ color: '#f0e8d2' });
  const r1 = cyl(0.08, 0.08, 0.04, 16, reelMat, 0.70, 1.20, -1.76);
  const r2 = cyl(0.08, 0.08, 0.04, 16, reelMat, 0.98, 1.20, -1.76);
  g.add(r1, r2);
  dyn.reels = [r1, r2];

  // 4) Görünen Ana Işık: Sıcak Pirinç Masa Lambası (sol-arka köşede)
  const brass = new THREE.MeshLambertMaterial({ color: '#d8ad50' });
  g.add(cyl(0.14, 0.18, 0.06, 16, brass, -1.52, 0.97, -1.86));
  g.add(cyl(0.03, 0.03, 0.62, 12, brass, -1.52, 1.28, -1.86));
  const shade = cyl(0.12, 0.26, 0.22, 16, new THREE.MeshLambertMaterial({ color: '#2b6a58' }), -1.42, 1.62, -1.80);
  shade.rotation.z = -0.35; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), hdrGlowMat(3.4, 2.35, 0.95));
  bulb.position.set(-1.38, 1.54, -1.76); g.add(bulb);
  beam(g, [-1.38, 1.52, -1.76], [-0.95, 0.94, -1.55], { r0: 0.14, r1: 0.85, color: '#ffe09c', strength: 0.20 });

  // 5) Hook "%90 DOĞRULUK" Animasyonlu 3B Kilit Kartı (Hook'ta açılır, Loop dönüşünde kapalı!)
  const accCard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 0.68),
    new THREE.MeshBasicMaterial({ map: makeCardTex(['%90 DOĞRULUK', 'AYRILIK TAHMİNİ'], { bg: '#1e304c', border: '#f4c654', fg: '#ffd666', subFg: '#ffffff' }), transparent: true })
  );
  accCard.position.set(-0.28, 2.18, -1.30);
  accCard.scale.setScalar(0.001);
  g.add(accCard);
  dyn.accCard = accCard;

  // 6) Final "Bakın, mesele..." İki Temel Neden Kartı (Küçümseme + Duvar Örme — %100 ortalı kadraj!)
  const finalGrp = new THREE.Group();
  const c1 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.44),
    new THREE.MeshBasicMaterial({ map: makeCardTex(['KÜÇÜMSEME'], { bg: '#682434', border: '#ff7e6e', fg: '#ffffff', w: 420, h: 168 }), transparent: true })
  );
  c1.position.set(-0.56, 2.14, -1.32);
  const c2 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.44),
    new THREE.MeshBasicMaterial({ map: makeCardTex(['DUVAR ÖRME'], { bg: '#264466', border: '#7cc4f4', fg: '#ffffff', w: 420, h: 168 }), transparent: true })
  );
  c2.position.set(0.46, 2.14, -1.32);
  finalGrp.add(c1, c2);
  finalGrp.scale.setScalar(0.001);
  g.add(finalGrp);
  dyn.finalGrp = finalGrp;

  // 7) Soru Anı: Büyük 3B Altın "?" + 4 Küçük Atlı Rozeti
  const qGrp = new THREE.Group();
  const qCanvas = document.createElement('canvas'); qCanvas.width = 256; qCanvas.height = 256;
  const qCtx = qCanvas.getContext('2d');
  qCtx.fillStyle = '#1b304c'; qCtx.beginPath(); qCtx.arc(128, 128, 112, 0, Math.PI * 2); qCtx.fill();
  qCtx.strokeStyle = '#ffd058'; qCtx.lineWidth = 14; qCtx.stroke();
  qCtx.fillStyle = '#ffd866'; qCtx.font = '900 154px "Segoe UI Black", "Arial Black", sans-serif';
  qCtx.textAlign = 'center'; qCtx.textBaseline = 'middle'; qCtx.fillText('?', 128, 138);
  const qTex = new THREE.CanvasTexture(qCanvas); qTex.colorSpace = THREE.NoColorSpace;
  const qPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), new THREE.MeshBasicMaterial({ map: qTex, transparent: true }));
  qGrp.add(qPlane);
  qGrp.position.set(-0.46, 2.26, -1.28);
  qGrp.scale.setScalar(0.001);
  g.add(qGrp);
  dyn.qGrp = qGrp;

  // Işıklandırma (Aydınlık, sıcak-soğuk dengeli!)
  g.add(new THREE.HemisphereLight('#d0e8ff', '#8b7ea8', 1.38));
  const key = new THREE.PointLight('#ffcf86', 16, 16, 1.15);
  key.position.set(-1.2, 2.4, 0.2);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0015;
  g.add(key);
  const fill = new THREE.PointLight('#9ed2ff', 7.5, 16, 1.2);
  fill.position.set(2.4, 3.0, 2.2);
  g.add(fill);

  shadows(g);
  return { g, keyPos: new THREE.Vector3(X - 1.2, 2.4, 0.2) };
}

// ---- SET 2 (x = 200): 1990'LAR LABORATUVAR DAİRESİ ("DÖRT ATLI" + 1/4 ELEŞTİRİ)
function buildLabDairesi(X) {
  const g = new THREE.Group(); g.position.x = X;
  const wallMat = new THREE.MeshLambertMaterial({ map: retroAptWallTex({ rep: [4, 1] }) });
  const sideMat = new THREE.MeshLambertMaterial({ map: retroAptWallTex({ upper: '#d6e4de', rep: [4, 1] }) });
  const floorMat = new THREE.MeshLambertMaterial({ map: woodTex({ base: '#cfa472', dark: '#a67a4c', rep: [5, 5] }) });

  buildClosedRoom(g, { floorMat, ceilCol: '#f2f0e6', backMat: wallMat, sideMat, frontCol: '#96b4ae' });

  // Sıcak desenli 90'lar halısı (zeminden 1 cm yukarıda — z-fighting yok!)
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), new THREE.MeshLambertMaterial({ map: rugTex() }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(-0.2, 0.012, -1.65); g.add(rug);

  // Sol arka pencerede gün ışığı manzarası (duvardan 5 cm önde!)
  const winFrame = new THREE.MeshLambertMaterial({ color: '#ece6d8' });
  g.add(box(1.96, 1.96, 0.12, winFrame, -2.15, 2.55, -4.12));
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.74), new THREE.MeshBasicMaterial({ map: daySkyWindowTex() }));
  winPane.position.set(-2.15, 2.55, -4.04); g.add(winPane);
  beam(g, [-2.15, 2.75, -3.95], [-0.4, 0.4, -1.2], { r0: 0.65, r1: 1.65, color: '#fff0c4', strength: 0.15 });

  // Sağ üst köşede 1990'lar Gözlem Kamerası (kırmızı REC ışığı!)
  const camMat = new THREE.MeshLambertMaterial({ color: '#384658' });
  g.add(box(0.38, 0.24, 0.52, camMat, 2.10, 3.35, -3.82));
  const recLed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), hdrGlowMat(3.4, 0.45, 0.35));
  recLed.position.set(1.96, 3.38, -3.54); g.add(recLed);
  dyn.recLed = recLed;

  // Tavan sarkıt retro lamba (görünen sıcak kaynak)
  g.add(cyl(0.02, 0.02, 1.1, 8, new THREE.MeshLambertMaterial({ color: '#584c42' }), -0.2, 4.65, -1.7));
  g.add(cyl(0.24, 0.44, 0.24, 18, new THREE.MeshLambertMaterial({ color: '#f2cf78' }), -0.2, 4.04, -1.7));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), hdrGlowMat(3.2, 2.35, 1.1));
  bulb.position.set(-0.2, 3.88, -1.7); g.add(bulb);

  // İki 90'lar Laboratuvar Koltuğu (sıfır coplanar yüzey -> sıfır titreme!) + Ön Ortada Sensör Sehpası
  const sofaMat = new THREE.MeshLambertMaterial({ color: '#567a94' });
  const sofaDark = new THREE.MeshLambertMaterial({ color: '#3d5a70' });
  for (const cx of [-0.94, 0.14]) {
    // Oturma minderi: x=[cx-0.42..cx+0.42], z=[-2.54..-1.84]
    g.add(box(0.84, 0.40, 0.70, sofaMat, cx, 0.20, -2.19));
    // Sırtlık: minderden 2 cm arkada, genişlik 2 cm dar -> sıfır çakışma!
    g.add(box(0.80, 0.74, 0.20, sofaDark, cx, 0.72, -2.66));
    // Kolçaklar: minderden 2 cm dışta ve derinlikleri farklı -> sıfır z-fighting!
    g.add(box(0.14, 0.52, 0.78, sofaDark, cx - 0.51, 0.26, -2.23));
    g.add(box(0.14, 0.52, 0.78, sofaDark, cx + 0.51, 0.26, -2.23));
  }
  const tblMat = new THREE.MeshLambertMaterial({ color: '#9c6c46' });
  g.add(box(0.56, 0.06, 0.36, tblMat, -0.40, 0.40, -1.22));
  g.add(box(0.06, 0.38, 0.06, tblMat, -0.62, 0.19, -1.34));
  g.add(box(0.06, 0.38, 0.06, tblMat, -0.18, 0.19, -1.34));
  // Masa üstü fizyolojik sensör kutusu
  g.add(box(0.24, 0.10, 0.16, new THREE.MeshLambertMaterial({ color: '#304458' }), -0.40, 0.48, -1.22));
  const sensLed = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), hdrGlowMat(0.6, 2.8, 1.4));
  sensLed.position.set(-0.46, 0.50, -1.12);
  g.add(sensLed);

  // "Dört Atlı" 4 Renkli Rozet Sırası (y = 2.48, z = -1.52 — kadrajın tam içinde!)
  const horseDefs = [
    ['1', 'ELEŞTİRİ', '#e66252', -1.08],
    ['2', 'KÜÇÜMSEME', '#e84248', -0.46],
    ['3', 'SAVUNMA', '#e89844', 0.16],
    ['4', 'DUVAR', '#4e8ec8', 0.78],
  ];
  dyn.horsemen = [];
  for (const [num, lbl, col, hx] of horseDefs) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.58),
      new THREE.MeshBasicMaterial({ map: makeBadgeCircleTex(num, lbl, col), transparent: true })
    );
    m.position.set(hx, 2.42, -1.48);
    m.scale.setScalar(0.001);
    g.add(m);
    dyn.horsemen.push(m);
  }

  // 1/4 ELEŞTİRİ: Oturan Mert'in üzerinde açılan Kırmızı-Altın Hedef Halkası (karakteri vurma metaforu!)
  const tGrp = new THREE.Group();
  const rMat1 = new THREE.MeshBasicMaterial({ color: '#ff4842', side: THREE.DoubleSide });
  const rMat2 = new THREE.MeshBasicMaterial({ color: '#ffd258', side: THREE.DoubleSide });
  tGrp.add(new THREE.Mesh(new THREE.RingGeometry(0.42, 0.50, 36), rMat1));
  tGrp.add(new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 36), rMat2));
  tGrp.add(box(1.16, 0.05, 0.02, rMat1, 0, 0, 0));
  tGrp.add(box(0.05, 1.16, 0.02, rMat1, 0, 0, 0));
  tGrp.position.set(0.14, 1.16, -1.94);
  tGrp.scale.setScalar(0.001);
  g.add(tGrp);
  dyn.targetRing = tGrp;

  // "Sen zaten hep böylesin!" konuşma kartı (merkezli, kenardan rahatça içeride!)
  const critQuote = new THREE.Mesh(
    new THREE.PlaneGeometry(1.66, 0.58),
    new THREE.MeshBasicMaterial({ map: makeCardTex(['"Sen zaten hep', 'böylesin!"'], { bg: '#6e242c', border: '#ff8a66', fg: '#ffffff', subFg: '#ffe082', w: 540, h: 196 }), transparent: true })
  );
  critQuote.position.set(-0.08, 2.34, -1.35);
  critQuote.scale.setScalar(0.001);
  g.add(critQuote);
  dyn.critQuote = critQuote;

  // Işıklandırma (Parlak 90'lar gün ışığı + sıcak tavan havuzu)
  g.add(new THREE.HemisphereLight('#e4f2ff', '#a296a8', 1.48));
  const key = new THREE.PointLight('#ffe0a2', 15, 18, 1.1);
  key.position.set(-1.6, 3.2, 0.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0015;
  g.add(key);
  const fill = new THREE.PointLight('#b4e0ff', 7.0, 16, 1.2);
  fill.position.set(2.4, 2.8, 2.4);
  g.add(fill);

  shadows(g);
  return { g, keyPos: new THREE.Vector3(X - 1.6, 3.2, 0.4) };
}

// ---- SET 3 (x = 400): AYDINLIK SABAH MUTFAĞI (2/4 KÜÇÜMSEME — DORUK / EN TEHLİKELİSİ!)
function buildSabahMutfagi(X) {
  const g = new THREE.Group(); g.position.x = X;
  const wallMat = new THREE.MeshLambertMaterial({ map: kitchenWallTex({ rep: [4, 1] }) });
  const sideMat = new THREE.MeshLambertMaterial({ map: kitchenWallTex({ upper: '#ece6d4', tile: '#6caac0', rep: [4, 1] }) });
  const floorMat = new THREE.MeshLambertMaterial({ map: checkerFloorTex({ c1: '#f5efe2', c2: '#d8e4e6', line: '#aec2c8', rep: [6, 6] }) });

  buildClosedRoom(g, { floorMat, ceilCol: '#f8f4e8', backMat: wallMat, sideMat, frontCol: '#92bcc8' });

  // Arka Mutfak Tezgahı & Bal Rengi Ahşap Dolaplar
  const cabMat = new THREE.MeshLambertMaterial({ color: '#d49a56' });
  const cabDark = new THREE.MeshLambertMaterial({ color: '#a87438' });
  const topMat = new THREE.MeshLambertMaterial({ color: '#f2ede2' });
  g.add(box(5.6, 0.96, 0.78, cabMat, 0, 0.48, -3.76));
  g.add(box(5.72, 0.08, 0.86, topMat, 0, 1.00, -3.76));
  for (const dx of [-2.1, -0.7, 0.7, 2.1]) {
    g.add(box(1.16, 0.76, 0.04, cabDark, dx, 0.48, -3.35));
  }

  // Arka Pencere & Sabah Güneşi Huzmesi
  g.add(box(2.24, 1.72, 0.12, new THREE.MeshLambertMaterial({ color: '#ffffff' }), -0.35, 2.45, -4.12));
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(2.02, 1.50), new THREE.MeshBasicMaterial({ map: daySkyWindowTex({ top: '#68b6f2', mid: '#b6e2fc', bot: '#fff5d8' }) }));
  winPane.position.set(-0.35, 2.45, -4.04); g.add(winPane);
  beam(g, [-0.35, 2.65, -3.95], [0.2, 0.6, -1.2], { r0: 0.75, r1: 1.75, color: '#fff0be', strength: 0.16 });

  // Tavan Sarkıt Mutfak Lambası (görünen kaynak)
  g.add(cyl(0.02, 0.02, 1.15, 8, new THREE.MeshLambertMaterial({ color: '#384654' }), -0.25, 4.62, -1.7));
  g.add(cyl(0.18, 0.42, 0.26, 18, new THREE.MeshLambertMaterial({ color: '#e87058' }), -0.25, 3.96, -1.7));
  const kBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), hdrGlowMat(3.3, 2.45, 1.15));
  kBulb.position.set(-0.25, 3.80, -1.7);
  g.add(kBulb);

  // Kahvaltı Masası (orta, z = -1.48, d = 0.76 -> arka kenar -1.86; Defne & Kerem z = -1.96'da sıfır kesişmeyle oturur!)
  const tblWood = new THREE.MeshLambertMaterial({ map: woodTex({ base: '#c48a54', dark: '#966236', rep: [2, 1] }) });
  g.add(box(2.15, 0.10, 0.76, tblWood, -0.36, 0.80, -1.48));
  for (const [lx, lz] of [[-1.32, -1.78], [0.60, -1.78], [-1.32, -1.18], [0.60, -1.18]]) {
    g.add(box(0.09, 0.76, 0.09, new THREE.MeshLambertMaterial({ color: '#7e522c' }), lx, 0.38, lz));
  }
  // İki kahve kupası + sarı vazo
  g.add(cyl(0.075, 0.065, 0.14, 14, new THREE.MeshLambertMaterial({ color: '#e85d52' }), -0.84, 0.92, -1.42));
  g.add(cyl(0.075, 0.065, 0.14, 14, new THREE.MeshLambertMaterial({ color: '#467ea6' }), 0.08, 0.92, -1.42));
  g.add(cyl(0.08, 0.11, 0.22, 14, new THREE.MeshLambertMaterial({ color: '#f2cc62' }), -0.38, 0.96, -1.52));
  const plantTop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), new THREE.MeshLambertMaterial({ color: '#58a86a' }));
  plantTop.position.set(-0.38, 1.12, -1.52);
  g.add(plantTop);
  // Masa arkasında 2 mutfak sandalyesi sırtlığı (z = -2.24, karakterlerin arkasında — sıfır kesişme!)
  const chWood = new THREE.MeshLambertMaterial({ color: '#9e6a3c' });
  for (const sx of [-0.92, -0.02]) {
    g.add(box(0.58, 0.76, 0.08, chWood, sx, 0.84, -2.26));
    g.add(box(0.07, 0.44, 0.07, chWood, sx - 0.24, 0.22, -2.26));
    g.add(box(0.07, 0.44, 0.07, chWood, sx + 0.24, 0.22, -2.26));
  }

  // DORUK: "EN TEHLİKELİSİ · #1 HABERCİ" Kırmızı-Altın Uyarı Damgası!
  const stamp = new THREE.Mesh(
    new THREE.PlaneGeometry(1.86, 0.78),
    new THREE.MeshBasicMaterial({
      map: makeCardTex(['KÜÇÜMSEME', 'AYRILIĞIN #1 HABERCİSİ'], {
        bg: '#6a1a28', border: '#ffd058', fg: '#ffd866', subFg: '#ffffff', w: 580, h: 244,
        badge: 'EN TEHLİKELİSİ', badgeCol: '#e63c40',
      }),
      transparent: true,
    })
  );
  stamp.position.set(-0.32, 2.38, -1.30);
  stamp.scale.setScalar(0.001);
  g.add(stamp);
  dyn.contemptStamp = stamp;

  // Işıklandırma (Parlak sabah güneşi + ferah turkuaz dolgu)
  g.add(new THREE.HemisphereLight('#eaf6ff', '#b29e9a', 1.48));
  const key = new THREE.PointLight('#ffe09e', 16, 18, 1.1);
  key.position.set(-1.1, 3.1, 0.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0015;
  g.add(key);
  const fill = new THREE.PointLight('#a6dcf8', 7.5, 16, 1.2);
  fill.position.set(2.3, 2.8, 2.2);
  g.add(fill);

  shadows(g);
  return { g, keyPos: new THREE.Vector3(X - 1.1, 3.1, 0.4) };
}

// ---- SET 4 (x = 600): GÜNEŞLİ SAHİL YOLUNDA ARABA İÇİ (3/4 SAVUNMACILIK)
function buildArabaIci(X) {
  const g = new THREE.Group(); g.position.x = X;

  // 360° Parlak Dış Sahil Gökyüzü & Akan Palmiyeler (whip pan'de sıfır siyah boşluk!)
  const skyTex = coastSkyTex();
  skyTex.repeat.set(3, 1);
  const skyCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 11, 36, 1, true),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
  );
  skyCyl.position.set(0, 2.4, -0.5);
  g.add(skyCyl);
  dyn.coastTex = skyTex;

  // Gökyüzü üst kapağı & yol tabanı (tam kapalı 360°)
  const skyTop = new THREE.Mesh(new THREE.CircleGeometry(11.2, 24), new THREE.MeshBasicMaterial({ color: '#4c9ee8', side: THREE.DoubleSide }));
  skyTop.rotation.x = Math.PI / 2; skyTop.position.set(0, 7.6, -0.5); g.add(skyTop);

  // Otomobil Kabini (ferah, aydınlık iç mekan — kamera ön camdan değil arka koltuktan/içeriden bakıyor, ön cam arkada!)
  const cabinMetal = new THREE.MeshLambertMaterial({ color: '#445c76' });
  const trimCream = new THREE.MeshLambertMaterial({ color: '#e6decb' });
  const seatTan = new THREE.MeshLambertMaterial({ color: '#c89460' });
  const seatDark = new THREE.MeshLambertMaterial({ color: '#9c6e40' });

  // Araba tabanı üst yüzeyi TAM y = 0.00'da (Maskot'un ayakları asla tabanın içine girmez!)
  g.add(box(4.8, 0.16, 6.2, new THREE.MeshLambertMaterial({ color: '#384656' }), 0, -0.08, 0.2));
  g.add(box(4.4, 0.16, 5.8, trimCream, 0, 3.35, 0.2));
  // Tavan iç lambası (görünen sıcak kaynak)
  g.add(box(0.55, 0.06, 0.24, hdrGlowMat(3.0, 2.4, 1.35), -0.1, 3.24, -0.6));
  // Sol & sağ alt kapı panelleri + cam sütunları (sıfır coplanar yüzey!)
  g.add(box(0.22, 1.32, 5.6, cabinMetal, -2.26, 0.66, 0.2));
  g.add(box(0.22, 1.32, 5.6, cabinMetal, 2.26, 0.66, 0.2));
  g.add(box(0.18, 2.02, 0.22, cabinMetal, -2.18, 2.30, -2.46));
  g.add(box(0.18, 2.02, 0.22, cabinMetal, 2.18, 2.30, -2.46));
  g.add(box(0.18, 2.02, 0.22, cabinMetal, -2.18, 2.30, 0.56));
  g.add(box(0.18, 2.02, 0.22, cabinMetal, 2.18, 2.30, 0.56));
  // Pencere alt/üst çerçevesi (z = -2.62 -> koltuklardan tam ayrı!)
  g.add(box(4.36, 1.04, 0.42, cabinMetal, 0, 0.52, -2.68));
  g.add(box(4.36, 0.26, 0.20, trimCream, 0, 3.16, -2.56));
  // Dikiz aynası
  g.add(box(0.05, 0.22, 0.05, new THREE.MeshLambertMaterial({ color: '#26303c' }), -0.10, 2.98, -2.38));
  g.add(box(0.48, 0.15, 0.06, new THREE.MeshLambertMaterial({ color: '#26303c' }), -0.10, 2.84, -2.36));

  // İki Ön Koltuk (sıfır coplanar, minder z=[-2.32..-1.76], sırtlık z=[-2.50..-2.34]; Can & Elif z=-1.68'de sıfır kesişmeyle oturur!)
  for (const sx of [-0.94, 0.16]) {
    g.add(box(0.82, 0.36, 0.56, seatTan, sx, 0.18, -2.04));
    g.add(box(0.76, 0.92, 0.16, seatTan, sx, 0.84, -2.42));
    g.add(box(0.42, 0.26, 0.14, seatDark, sx, 1.44, -2.43));
  }
  dyn.wheel = null;

  // Güneş huzmesi (yan camdan içeri vuran sıcak güneş ışığı)
  beam(g, [-2.15, 2.55, -1.2], [0.5, 0.7, -1.1], { r0: 0.55, r1: 1.45, color: '#fff0b8', strength: 0.14 });

  // 3/4 SAVUNMACILIK: Parlak Turuncu-Kırmızı 3B Suçlama Oku (Can -> Elif, yüzleri kapatmadan göğüs hizasında!)
  const arrowGrp = new THREE.Group();
  const arrMat = new THREE.MeshBasicMaterial({ color: '#ff6e3a' });
  const arrRim = new THREE.MeshBasicMaterial({ color: '#ffd862' });
  arrowGrp.add(box(0.54, 0.12, 0.06, arrMat, -0.10, 0, 0));
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.30, 4), arrRim);
  head.rotation.z = -Math.PI / 2; head.position.set(0.28, 0, 0);
  arrowGrp.add(head);
  arrowGrp.position.set(-0.38, 0.92, -1.24);
  arrowGrp.scale.setScalar(0.001);
  g.add(arrowGrp);
  dyn.blameArrow = arrowGrp;

  // "Benim suçum değil, sen başlattın!" kartı
  const defQuote = new THREE.Mesh(
    new THREE.PlaneGeometry(1.72, 0.58),
    new THREE.MeshBasicMaterial({ map: makeCardTex(['"Benim suçum değil,', 'sen başlattın!"'], { bg: '#6a341c', border: '#ffb254', fg: '#ffffff', subFg: '#ffe082', w: 560, h: 190 }), transparent: true })
  );
  defQuote.position.set(-0.34, 2.22, -1.26);
  defQuote.scale.setScalar(0.001);
  g.add(defQuote);
  dyn.defQuote = defQuote;

  // Işıklandırma (Aydınlık sahil güneşi + mavi gökyüzü dolgu!)
  g.add(new THREE.HemisphereLight('#d4eeff', '#a89078', 1.52));
  const key = new THREE.PointLight('#ffe29c', 15, 16, 1.1);
  key.position.set(-1.5, 2.8, 0.2);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0015;
  g.add(key);
  const fill = new THREE.PointLight('#98d8ff', 7.5, 16, 1.2);
  fill.position.set(1.8, 2.5, 1.8);
  g.add(fill);

  shadows(g);
  return { g, keyPos: new THREE.Vector3(X - 1.5, 2.8, 0.2) };
}

// ---- SET 5 (x = 800): GENİŞ PENCERELİ AKŞAM SALONU (4/4 DUVAR ÖRME — [sighs]!)
function buildAksamSalonu(X) {
  const g = new THREE.Group(); g.position.x = X;
  const wallMat = new THREE.MeshLambertMaterial({ map: livingWallTex({ rep: [4, 1] }) });
  const sideMat = new THREE.MeshLambertMaterial({ map: livingWallTex({ upper: '#5e7ca2', rep: [4, 1] }) });
  const floorMat = new THREE.MeshLambertMaterial({ map: woodTex({ base: '#9e7450', dark: '#725036', rep: [5, 5] }) });

  buildClosedRoom(g, { floorMat, ceilCol: '#cedae8', backMat: wallMat, sideMat, frontCol: '#4e6c90' });

  // Sıcak krem salon halısı
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.9), new THREE.MeshLambertMaterial({ map: rugTex({ base: '#e2d6c0', border: '#4e6e90', accent: '#e6b85c' }) }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(-0.2, 0.012, -1.65); g.add(rug);

  // Geniş Alacakaranlık Şehir Penceresi (canlı mavi + sıcak ışıklar — asla karanlık değil!)
  g.add(box(3.36, 2.08, 0.12, new THREE.MeshLambertMaterial({ color: '#e6e8ec' }), -0.35, 2.48, -4.12));
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.86), new THREE.MeshBasicMaterial({ map: twilightCityWindowTex() }));
  winPane.position.set(-0.35, 2.48, -4.04); g.add(winPane);

  // Sol Yanda Sıcak Ayaklı Lambader (görünen ana ışık + sıcak ışık huzmesi!)
  const standMat = new THREE.MeshLambertMaterial({ color: '#c8a04c' });
  g.add(cyl(0.22, 0.26, 0.06, 16, standMat, -2.05, 0.03, -2.40));
  g.add(cyl(0.035, 0.035, 2.28, 12, standMat, -2.05, 1.18, -2.40));
  g.add(cyl(0.24, 0.38, 0.42, 18, new THREE.MeshLambertMaterial({ color: '#f8e09e' }), -2.05, 2.42, -2.40));
  const lBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), hdrGlowMat(3.4, 2.4, 1.05));
  lBulb.position.set(-2.05, 2.34, -2.40);
  g.add(lBulb);
  beam(g, [-2.05, 2.28, -2.40], [-1.35, 0.25, -1.65], { r0: 0.28, r1: 1.35, color: '#ffdf92', strength: 0.20 });

  // Arka Krem Kanepe (sıfır coplanar yüzey -> sıfır titreme!; minder z=[-2.72..-1.98], Zeynep & Emre z=-1.90'da oturur!)
  const couch = new THREE.MeshLambertMaterial({ color: '#e6dfd0' });
  const couchDk = new THREE.MeshLambertMaterial({ color: '#c4bca8' });
  g.add(box(2.74, 0.40, 0.74, couch, -0.36, 0.20, -2.35));
  g.add(box(2.70, 0.72, 0.20, couchDk, -0.36, 0.72, -2.84));
  g.add(box(0.20, 0.56, 0.84, couchDk, -1.85, 0.28, -2.39));
  g.add(box(0.20, 0.56, 0.84, couchDk, 1.13, 0.28, -2.39));

  // 4/4 DUVAR ÖRME: Oturan Zeynep ile Emre arasında blok blok yükselen kalın 3B TUĞLA DUVAR (15 tuğla!)
  const bMat = new THREE.MeshLambertMaterial({ map: brickTex() });
  dyn.bricks = [];
  const wallX = -0.50;
  const rows = 5, cols = 3;
  const bw = 0.44, bh = 0.32, bd = 0.40;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh - 0.02, bd - 0.02), bMat);
      const zOff = (c - 1) * bd + (r % 2 ? 0.06 : -0.06);
      const ty = 0.16 + r * bh;
      m.position.set(wallX + (r % 2 ? 0.02 : -0.02), ty, -1.82 + zOff);
      m.userData = { targetY: ty, idx: r * cols + c };
      m.scale.setScalar(0.001);
      g.add(m);
      dyn.bricks.push(m);
    }
  }

  // Işıklandırma (Aydınlık, ferah alacakaranlık + sıcak lambader havuzu — karanlığa gömülmez!)
  g.add(new THREE.HemisphereLight('#c4dcf8', '#7c82a8', 1.38));
  const key = new THREE.PointLight('#ffd284', 16, 18, 1.15);
  key.position.set(-1.8, 2.7, -0.8);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0015;
  g.add(key);
  const fill = new THREE.PointLight('#8ec4f8', 8.0, 16, 1.2);
  fill.position.set(2.2, 3.0, 2.0);
  g.add(fill);

  shadows(g);
  return { g, keyPos: new THREE.Vector3(X - 1.8, 2.7, -0.8) };
}

// ---------------------------------------------------------------- DİNAMİK TUVAL GÜNCELLEMELERİ
function updateClock(txt) {
  if (!dyn.clock || dyn.clock.lastTxt === txt) return;
  dyn.clock.lastTxt = txt;
  const { ctx: g, tex } = dyn.clock;
  g.fillStyle = '#111d2e'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#3e5e80'; g.lineWidth = 6; g.strokeRect(4, 4, 248, 120);
  g.fillStyle = '#ffcb52';
  g.font = '900 72px "Courier New", "Segoe UI Black", monospace';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, 128, 68);
  tex.needsUpdate = true;
}

function updateEkg(phase, spike = 0) {
  if (!dyn.ekg) return;
  const key = Math.round(phase * 30) + '_' + Math.round(spike * 10);
  if (dyn.ekg.lastKey === key) return;
  dyn.ekg.lastKey = key;
  const { ctx: g, tex } = dyn.ekg;
  g.fillStyle = '#0e2230'; g.fillRect(0, 0, 256, 180);
  // İnce osiloskop ızgarası
  g.strokeStyle = 'rgba(72, 188, 178, 0.22)'; g.lineWidth = 1.5;
  for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 180); g.stroke(); }
  for (let y = 0; y <= 180; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  // Canlı EKG kalp atışı eğrisi
  g.strokeStyle = spike > 0.5 ? '#ff7c52' : '#58f0b8';
  g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath();
  for (let x = 0; x <= 256; x += 4) {
    const u = ((x / 84) + phase * (1.2 + spike * 0.6)) % 1.0;
    let y = 96;
    if (u > 0.34 && u < 0.40) y -= 14;
    else if (u >= 0.42 && u < 0.46) y += 16;
    else if (u >= 0.46 && u < 0.51) y -= 58 * (1 + spike * 0.28);
    else if (u >= 0.51 && u < 0.56) y += 26;
    else if (u >= 0.62 && u < 0.72) y -= 16 * Math.sin(((u - 0.62) / 0.10) * Math.PI);
    x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
  }
  g.stroke();
  tex.needsUpdate = true;
}

// ---------------------------------------------------------------- SETUP
export async function setup(ctx) {
  const words = ctx.words || [];
  const norm = s => (s || '').toLocaleLowerCase('tr-TR').replace(/^["'“”‘’]+|["'“”‘’.,:;!?]+$/g, '');
  const W = (needle, nth = 1) => {
    const target = norm(needle);
    let c = 0;
    for (const w of words) {
      if (norm(w.word) === target) {
        c++;
        if (c === nth) return w.start;
      }
    }
    // Kısmi yedek arama (ör. ek almışsa)
    c = 0;
    for (const w of words) {
      if (norm(w.word).includes(target)) {
        c++;
        if (c === nth) return w.start;
      }
    }
    console.warn('W() missing:', needle, nth);
    return 0;
  };

  if (words.length) {
    DUR = Math.min(54.8, +(words[words.length - 1].end + 0.32).toFixed(2));
  }

  sets.gozlemOdasi  = buildGozlemOdasi(0);
  sets.labDairesi   = buildLabDairesi(200);
  sets.sabahMutfagi = buildSabahMutfagi(400);
  sets.arabaIci     = buildArabaIci(600);
  sets.aksamSalonu  = buildAksamSalonu(800);

  for (const st of Object.values(sets)) ctx.scene.add(st.g);
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  // Tüm sahne, mimik ve efekt eşiklerini gerçek ses kelime zamanlarına sabitle!
  T = {
    onbes:        W('15', 1),
    yuzde90:      W('%90', 1),
    doksanlar:    W("90'larda", 1),
    kalip:        W('kalıp', 1),
    dortAtli:     W('Atlı', 1),
    birincisi:    W('Birincisi', 1),
    karakteri:    W('karakteri', 1),
    senZaten:     W('Sen', 1),
    boylesin:     W('böylesin', 1),
    ikincisi:     W('İkincisi', 1),
    kucumseme:    W('küçümseme', 1),
    gozDevirmek:  W('Göz', 1),
    ayriligin:    W('Ayrılığın', 1),
    ucuncusu:     W('Üçüncüsü', 1),
    saldiri:      W('saldırı', 1),
    benimSucum:   W('Benim', 1),
    baslattin:    W('başlattın', 1),
    dorduncusu:   W('Dördüncüsü', 1),
    tamamenSusup: W('Tamamen', 1),
    bakin:        W('Bakın', 1),
    tartisirken:  W('tartışırken', 1),
    sence:        W('Sence', 1),
    iste:         W('İşte', 1),
  };

  // Kamera yolu: her 2.5-3.8 sn'de mekan veya belirgin yeni açı; 0.00s == DUR birebir aynı!
  cp = new CamPath([
    // 1. AŞK LABORATUVARI GÖZLEM ODASI — HOOK (0.00s REFERANS LOOP KADRAJI!)
    { t: 0.00,                    pos: [-0.14, 1.56, 4.95],    look: [-0.10, 1.38, -1.55],   fov: 47, creep: 0.22, drift: 0.05 },
    { t: T.onbes + 0.45,          pos: [-0.24, 1.52, 4.58],    look: [-0.10, 1.36, -1.55],   fov: 46, move: 'glide', dur: 0.85, creep: 0.20 },
    { t: T.yuzde90 - 0.14,        pos: [0.28, 1.58, 4.68],     look: [-0.14, 1.48, -1.45],   fov: 46, move: 'glide', dur: 0.80, creep: 0.20 },

    // 2. 1990'LAR LABORATUVAR DAİRESİ — "DÖRT ATLI" & 1/4 ELEŞTİRİ (her 3 sn'de yeni plan!)
    { t: T.doksanlar - 0.04,      pos: [199.58, 1.62, 5.26],   look: [199.92, 1.44, -1.62],  fov: 48, move: 'whip',  dur: 0.50, creep: 0.18, drift: 0.04 },
    { t: T.doksanlar + 2.85,      pos: [200.18, 1.52, 4.78],   look: [199.82, 1.36, -1.68],  fov: 46, move: 'glide', dur: 0.90, creep: 0.18 },
    { t: T.kalip - 0.12,          pos: [199.78, 1.68, 5.05],   look: [199.88, 1.62, -1.55],  fov: 47, move: 'glide', dur: 0.85, creep: 0.18 },
    { t: T.birincisi - 0.08,      pos: [200.06, 1.58, 5.04],   look: [199.84, 1.44, -1.68],  fov: 47, move: 'glide', dur: 0.82, creep: 0.18 },

    // 3. AYDINLIK SABAH MUTFAĞI — 2/4 KÜÇÜMSEME (DORUK: [whispers] + [sarcastic]!)
    { t: T.ikincisi - 0.04,       pos: [399.58, 1.60, 5.18],   look: [399.94, 1.44, -1.56],  fov: 48, move: 'whip',  dur: 0.50, creep: 0.18, drift: 0.04 },
    { t: T.gozDevirmek - 0.08,    pos: [400.18, 1.60, 4.86],   look: [399.86, 1.46, -1.58],  fov: 47, move: 'glide', dur: 0.82, creep: 0.18 },
    { t: T.ayriligin - 0.06,      pos: [399.92, 1.64, 4.88],   look: [399.84, 1.56, -1.45],  fov: 46, move: 'glide', dur: 0.75, creep: 0.20 },

    // 4. GÜNEŞLİ SAHİL YOLUNDA ARABA İÇİ — 3/4 SAVUNMACILIK
    { t: T.ucuncusu - 0.04,       pos: [599.64, 1.56, 4.86],   look: [599.88, 1.44, -1.55],  fov: 48, move: 'whip',  dur: 0.50, creep: 0.18, drift: 0.04 },
    { t: T.benimSucum - 0.10,     pos: [600.08, 1.56, 4.70],   look: [599.82, 1.46, -1.50],  fov: 47, move: 'glide', dur: 0.75, creep: 0.18 },

    // 5. GENİŞ PENCERELİ AKŞAM SALONU — 4/4 DUVAR ÖRME ([sighs] — "başlattın!" 31.23s biter bitmez geçer!)
    { t: T.dorduncusu - 0.30,     pos: [799.62, 1.58, 5.20],   look: [799.92, 1.42, -1.62],  fov: 48, move: 'whip',  dur: 0.48, creep: 0.14, drift: 0.04 },
    { t: T.tamamenSusup - 0.06,   pos: [800.20, 1.58, 5.38],   look: [799.84, 1.38, -1.68],  fov: 49, move: 'glide', dur: 1.00, creep: -0.14 },

    // 6. GÖZLEM ODASINA DÖNÜŞ (YENİ AÇI) — "Bakın, mesele..." + SORU
    { t: T.bakin - 0.04,          pos: [0.42, 1.62, 5.16],     look: [-0.14, 1.44, -1.50],   fov: 48, move: 'whip',  dur: 0.50, creep: 0.16, drift: 0.04 },
    { t: T.tartisirken - 0.10,    pos: [-0.08, 1.60, 4.86],    look: [-0.08, 1.50, -1.45],   fov: 47, move: 'glide', dur: 0.88, creep: 0.16 },
    { t: T.sence - 0.08,          pos: [0.12, 1.58, 4.74],     look: [-0.12, 1.48, -1.35],   fov: 46, move: 'glide', dur: 0.85, creep: 0.18 },

    // 7. KUSURSUZ LOOP DÖNÜŞÜ (0.00s KADRAJIYLA BİREBİR AYNI!)
    { t: T.iste + 0.18,           pos: [-0.14, 1.56, 4.95],    look: [-0.10, 1.38, -1.55],   fov: 47, move: 'glide', dur: 1.45, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.18, drift: 0.05 });

  // Darbe sarsıntıları (kick)
  cp.kick(0.05, 0.70);
  cp.kick(T.yuzde90 + 0.04, 0.85);       // %90 doğruluk kilidi!
  cp.kick(T.karakteri + 0.06, 0.75);     // 1/4 Eleştiri hedef kilidi
  cp.kick(T.ayriligin + 0.06, 1.10);     // 2/4 Küçümseme #1 haberci damgası (doruk!)
  cp.kick(T.benimSucum + 0.05, 0.75);    // 3/4 Savunmacılık suçlama oku
  cp.kick(T.tamamenSusup + 0.45, 0.80);  // 4/4 Duvar kapanışı

  // Olaya bağlı SFX işaretleri (audio/mix.py için)
  CUES.length = 0;
  CUES.push(
    { t: 0.04,                  type: 'clock_tick',  dur: 2.60 }, // Hook 15:00 kronometre tıkırtısı
    { t: T.yuzde90 - 0.04,      type: 'lock_90',     dur: 0.55 }, // %90 doğruluk kilidi
    { t: T.doksanlar - 0.34,    type: 'whoosh',      dur: 0.48 }, // Gözlem -> Lab Dairesi whip
    { t: T.kalip,               type: 'four_beats',  dur: 1.85 }, // Dört Atlı 4 rozet belirişi
    { t: T.karakteri - 0.04,    type: 'target_lock', dur: 0.58 }, // 1/4 Eleştiri hedef halkası
    { t: T.ikincisi - 0.34,     type: 'whoosh',      dur: 0.48 }, // Lab -> Mutfak whip
    { t: T.gozDevirmek - 0.04,  type: 'scoff',       dur: 0.75 }, // 2/4 Alaycı küçümseme vurgusu
    { t: T.ayriligin + 0.02,    type: 'danger_boom', dur: 0.75 }, // EN TEHLİKELİSİ #1 damga darbesi!
    { t: T.ucuncusu - 0.34,     type: 'whoosh',      dur: 0.48 }, // Mutfak -> Araba İçi whip
    { t: T.ucuncusu + 0.20,     type: 'car_cruise',  dur: 3.40 }, // Hafif sahil yolu esintisi
    { t: T.benimSucum - 0.04,   type: 'blame_zap',   dur: 0.55 }, // 3/4 Savunmacılık suçlama oku
    { t: T.dorduncusu - 0.72,   type: 'whoosh',      dur: 0.48 }, // Araba -> Akşam Salonu whip
    { t: T.tamamenSusup - 0.05, type: 'brick_wall',  dur: 2.15 }, // 4/4 Blok blok duvar örülmesi!
    { t: T.bakin - 0.34,        type: 'whoosh',      dur: 0.48 }, // Salon -> Gözlem Odası dönüş whip
    { t: T.tartisirken,         type: 'shimmer',     dur: 0.85 }, // "Bakın, mesele..." kavramsal vurgu
    { t: T.sence + 0.08,        type: 'curious_pop', dur: 0.52 }, // Soru işareti (?) açılış tınısı
  );
}

// ---------------------------------------------------------------- FRAME
function activeSetName(camX) {
  let best = 'gozlemOdasi', bestD = 1e9;
  for (const [name, st] of Object.entries(sets)) {
    const d = Math.abs(camX - st.g.position.x);
    if (d < bestD) { bestD = d; best = name; }
  }
  return best;
}

export function frame(t, { cam, env }) {
  const s = cp.apply(cam, t);

  // Vokal efekt haritasına bağlı MİKRO KAMERA YAKLAŞMASI (§4.6 — kesmesiz, yumuşak!)
  const hookCuriousK = bell(t, 0.08,                T.yuzde90 + 0.80,   0.25); // [curious] açılış
  const whisperK     = bell(t, T.ikincisi - 0.05,   T.gozDevirmek - 0.12, 0.22); // [whispers] 2/4 fısıltı!
  const sarcasmK     = bell(t, T.gozDevirmek - 0.08, T.ayriligin - 0.08, 0.20); // [sarcastic] göz devirmek, alay etmek!
  const sighK        = bell(t, T.dorduncusu - 0.72, T.dorduncusu + 0.25, 0.20); // [sighs] 4/4 derin iç çekme!
  const thoughtK     = bell(t, T.bakin - 0.05,      T.sence - 0.15,     0.26); // [thoughtful] Bakın, mesele...
  const questionK    = bell(t, T.sence - 0.05,      T.iste - 0.15,      0.24); // Meraklı soru
  const excitedK     = bell(t, T.iste - 0.04,       DUR - 0.55,         0.22); // [excited] loop ivmesi

  const microZoom = hookCuriousK * 1.1 + whisperK * 2.5 + sarcasmK * 1.6 + sighK * 2.4 + thoughtK * 1.2 + questionK * 1.9;
  if (microZoom > 0.01 && s.moving < 0.05) {
    cam.fov = s.fov - microZoom;
    cam.updateProjectionMatrix();
  }

  const active = activeSetName(cam.position.x);
  for (const [name, st] of Object.entries(sets)) st.g.visible = (name === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(env, t, FPS);
  const bk = blinkAt(t, 17, [
    T.yuzde90, T.doksanlar, T.birincisi, T.ikincisi, T.gozDevirmek,
    T.ayriligin, T.ucuncusu, T.dorduncusu, T.bakin, T.sence, T.iste,
  ], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: 1990'LAR AŞK LABORATUVARI GÖZLEM ODASI (x = 0) — HOOK & FİNAL & KUSURSUZ LOOP!
  if (active === 'gozlemOdasi') {
    const isFinal = t > 25;
    const isLoopEnd = t >= T.iste - 0.05;
    const settleK = isLoopEnd ? S(clamp((t - (DUR - 0.55)) / 0.45, 0, 1)) : 0;

    // Kronometre "15:00" (0.00s ve DUR'da birebir "15:00"!)
    if (!isFinal && t > 0.35 && t < T.doksanlar - 0.4) {
      const sec = Math.max(0, 15 * 60 - Math.floor((t - 0.35) * 4));
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      updateClock(`${mm}:${ss}`);
    } else {
      updateClock('15:00');
    }

    // Canlı EKG osiloskop + dönen kaset makaraları (0.00s ve DUR'da faz 0!)
    const ekgPhase = isLoopEnd ? mix((t - T.bakin) * 0.55, 0, settleK) : (isFinal ? (t - T.bakin) * 0.55 : t * 0.55);
    const ekgSpike = (!isFinal && t >= T.yuzde90 - 0.15) ? 1.0 : (isFinal && t < T.sence ? 0.65 : 0.0);
    updateEkg(ekgPhase, ekgSpike);
    const reelAng = isLoopEnd ? mix(t * 2.2, 0, settleK) : (t * 2.2);
    if (dyn.reels) { dyn.reels[0].rotation.y = reelAng; dyn.reels[1].rotation.y = reelAng; }

    // Hook "%90 DOĞRULUK" kilit kartı (sadece Hook'ta, final/loop'ta 0!)
    const accScale = (!isFinal && t >= T.yuzde90 - 0.08)
      ? backOut(clamp((t - (T.yuzde90 - 0.08)) / 0.30, 0, 1))
      : 0.001;
    dyn.accCard.scale.setScalar(accScale);

    // Final "Bakın, mesele..." kartları (Küçümseme + Duvar Örme)
    const finIn = (isFinal && t >= T.tartisirken - 0.08)
      ? backOut(clamp((t - (T.tartisirken - 0.08)) / 0.34, 0, 1)) : 0;
    const finOut = (isFinal && t >= T.sence - 0.14)
      ? 1 - S(clamp((t - (T.sence - 0.14)) / 0.24, 0, 1)) : 1;
    dyn.finalGrp.scale.setScalar(Math.max(0.001, finIn * finOut));

    // Soru "?" kartı (Sence... anında çıkar, "İşte" başında temizce kapanır!)
    const qIn = (isFinal && t >= T.sence - 0.04)
      ? backOut(clamp((t - (T.sence - 0.04)) / 0.32, 0, 1)) : 0;
    const qOut = (isFinal && t >= T.iste - 0.16)
      ? 1 - S(clamp((t - (T.iste - 0.16)) / 0.24, 0, 1)) : 1;
    dyn.qGrp.scale.setScalar(Math.max(0.001, qIn * qOut));
    dyn.qGrp.rotation.y = Math.sin(t * 2.5) * 0.22;
    dyn.qGrp.position.y = 2.26 + Math.sin(t * 3.8) * 0.05;

    // Camın arkasında Dr. John Gottman (masanın 10 cm arkasında, sıfır kesişme; 0.00s == DUR birebir!)
    const gAnim = isLoopEnd ? (1 - settleK) * Math.sin(t * 2.6) : Math.sin(t * 2.6) * clamp(t / 0.3, 0, 1);
    cast.gottman.show();
    cast.gottman.place(-0.20, 1.24, -5.02, cam, [1, 1, 1], 0.94, 0);
    cast.gottman.castFrom(keyPos);
    cast.gottman.draw({
      expr: 'focused', look: 0.10,
      armL: [-12, -92],
      armR: [18 + gAnim * 8, 52 + gAnim * 6],
      blink: isLoopEnd ? 0 : blinkAt(t, 29, [], FPS),
    });

    // Ön sağda Maskot (0.00s ve DUR'da piksel piksel aynı poz ve konum!)
    cast.mascot.show();
    const mg0 = talkGesture(0.0, 0, 7, [2, 1, 5, 3, 0]);
    const mgLive = talkGesture(isFinal ? (t - T.bakin) : t, mouth, 7, [2, 1, 5, 3, 0]);
    const mg = isLoopEnd ? {
      joint: {
        L: [mix(mgLive.joint.L[0], mg0.joint.L[0], settleK), mix(mgLive.joint.L[1], mg0.joint.L[1], settleK)],
        R: [mix(mgLive.joint.R[0], mg0.joint.R[0], settleK), mix(mgLive.joint.R[1], mg0.joint.R[1], settleK)],
      },
      legs: {
        L: [mix(mgLive.legs.L[0], mg0.legs.L[0], settleK), mix(mgLive.legs.L[1], mg0.legs.L[1], settleK)],
        R: [mix(mgLive.legs.R[0], mg0.legs.R[0], settleK), mix(mgLive.legs.R[1], mg0.legs.R[1], settleK)],
      },
      lean: mix(mgLive.lean, mg0.lean, settleK),
      tilt: mix(mgLive.tilt, mg0.tilt, settleK),
      bob:  mix(mgLive.bob,  mg0.bob,  settleK),
    } : mgLive;

    const mX = isFinal ? mix(0.42, 0.44, S(clamp((t - T.iste) / 1.2, 0, 1))) : 0.44;
    cast.mascot.place(mX, 0.0, 0.78, cam, [1, 1, 1], 0.77, 0);
    cast.mascot.castFrom(keyPos);
    const exprM = isLoopEnd
      ? (settleK > 0.65 ? 'smug' : 'grin')
      : (isFinal
        ? (questionK > 0.25 ? 'smug' : 'focused')
        : (t >= T.yuzde90 - 0.1 ? 'surprised' : 'smug'));
    cast.mascot.draw({
      expr: exprM,
      brow: isLoopEnd ? mix(0.32, 0.16, settleK) : (questionK > 0.25 ? 0.42 : 0.16),
      look: isLoopEnd ? mix(-0.10, -0.14, settleK) : (questionK > 0.25 ? -0.06 : -0.14),
      ...mg,
      mouth: isLoopEnd ? mouth * (1 - settleK) : mouth,
      blink: isLoopEnd && settleK > 0.5 ? 0 : bk,
    });
  }

  // ---- SET 2: 1990'LAR LABORATUVAR DAİRESİ (x = 200) — "DÖRT ATLI" + 1/4 ELEŞTİRİ
  if (active === 'labDairesi') {
    const isStep1 = t >= T.birincisi - 0.12;
    const quoting = t >= T.senZaten - 0.12 && t <= T.boylesin + 0.55;

    // REC ışığı yavaş nabız
    if (dyn.recLed) {
      const p = 0.65 + 0.35 * Math.sin(t * 5.0);
      dyn.recLed.scale.setScalar(0.85 + 0.25 * p);
    }

    // 4 Atlı Rozetleri: "dört kalıp" anında 1-2-3-4 sırayla zıplar, 1. adımda kapanır!
    const hBase = T.kalip - 0.08;
    const hOut = isStep1 ? 1 - S(clamp((t - (T.birincisi - 0.12)) / 0.24, 0, 1)) : 1;
    dyn.horsemen.forEach((m, idx) => {
      const scIn = t >= hBase + idx * 0.22 ? backOut(clamp((t - (hBase + idx * 0.22)) / 0.28, 0, 1)) : 0;
      m.scale.setScalar(Math.max(0.001, scIn * hOut));
      m.position.y = 2.42 + Math.sin(t * 3.2 + idx * 1.1) * 0.04;
    });

    // 1/4 ELEŞTİRİ: Hedef Halkası (karakteri vurma!) + Alıntı Kartı
    const tPop = t >= T.karakteri - 0.08 ? backOut(clamp((t - (T.karakteri - 0.08)) / 0.30, 0, 1)) : 0.001;
    dyn.targetRing.scale.setScalar(tPop);
    dyn.targetRing.rotation.z = t * 1.4;

    const qPop = t >= T.senZaten - 0.10 ? backOut(clamp((t - (T.senZaten - 0.10)) / 0.28, 0, 1)) : 0.001;
    dyn.critQuote.scale.setScalar(qPop);

    // Sol koltukta oturan Selin (koltuk ön kenarı -1.84 -> z=-1.78'de sıfır kesişme, gerçek oturma pozu!)
    cast.selin.show();
    cast.selin.place(199.06, 0.0, -1.78, cam, [1, 1, 1], 0.87, 0);
    cast.selin.castFrom(keyPos);
    cast.selin.draw({
      seated: true,
      expr: isStep1 ? 'angry' : 'worried',
      look: 0.38,
      mouth: quoting ? mouth : 0,
      armL: isStep1 ? [-10, -88] : [14, 36],
      armR: isStep1 ? [32 + Math.sin(t * 7.0) * 10, 62] : [-12, -92],
      lean: isStep1 ? 5 : 1,
      blink: blinkAt(t, 31, [T.birincisi, T.senZaten], FPS),
    });

    // Sağ koltukta oturan Mert (koltuk ön kenarı -1.84 -> z=-1.78'de sıfır kesişme, gerçek oturma pozu!)
    cast.mert.show();
    cast.mert.place(200.14, 0.0, -1.78, cam, [1, 1, 1], 0.87, 0);
    cast.mert.castFrom(keyPos);
    cast.mert.draw({
      seated: true,
      expr: t >= T.karakteri - 0.06 ? 'surprised' : 'worried',
      look: -0.34,
      armL: t >= T.karakteri ? [22, 58] : [-10, -86],
      armR: t >= T.karakteri ? [22, 58] : [-10, -86],
      sweat: t >= T.karakteri - 0.06 ? 0.85 : 0.0,
      lean: t >= T.karakteri ? -4 : 0,
      blink: blinkAt(t, 37, [T.karakteri], FPS),
    });

    // Ön sağ: Maskot anlatıcı
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 11, [1, 2, 5, 3, 0]);
    cast.mascot.place(200.46, 0.0, 0.78, cam, [1, 1, 1], 0.77, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: isStep1 ? 'focused' : 'neutral',
      brow: isStep1 ? 0.22 : 0.10,
      look: -0.18,
      ...mg,
      mouth: quoting ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 3: AYDINLIK SABAH MUTFAĞI (x = 400) — 2/4 KÜÇÜMSEME (DORUK: [whispers] + [sarcastic]!)
  if (active === 'sabahMutfagi') {
    const isSarc = t >= T.gozDevirmek - 0.10;
    const stampPop = t >= T.ayriligin - 0.06 ? backOut(clamp((t - (T.ayriligin - 0.06)) / 0.28, 0, 1)) : 0.001;
    dyn.contemptStamp.scale.setScalar(stampPop);

    // Sol sandalye: Defne (masa arka kenarı -1.86, sandalye sırtlığı -2.26 -> z=-1.98'de sıfır kesişmeyle oturur!)
    cast.defne.show();
    cast.defne.place(399.08, 0.16, -1.98, cam, [1, 1, 1], 0.90, 0);
    cast.defne.castFrom(keyPos);
    cast.defne.draw({
      seated: true,
      expr: 'worried',
      look: 0.26, lookY: isSarc ? 0.30 : 0.12,
      lid: isSarc ? 0.32 : 0.15,
      armL: [10, -54], armR: [10, -54],
      tilt: isSarc ? 5 : 2,
      blink: blinkAt(t, 41, [T.gozDevirmek], FPS),
    });

    // Sağ sandalye: Kerem (KÜÇÜMSEME: göz devirme lookY=-0.68, alaycı sırıtış, masa arkasında sıfır kesişme!)
    cast.kerem.show();
    cast.kerem.place(399.98, 0.16, -1.98, cam, [1, 1, 1], 0.91, 0);
    cast.kerem.castFrom(keyPos);
    cast.kerem.draw({
      seated: true,
      expr: isSarc ? 'smug' : 'proud',
      look: -0.26,
      lookY: isSarc ? -0.68 : -0.22,
      brow: isSarc ? 0.38 : 0.18,
      armL: [-12, -94],
      armR: isSarc ? [26 + Math.sin(t * 5.2) * 10, 64] : [-12, -94],
      laughMarks: isSarc && t < T.ayriligin ? 0.9 : 0,
      tilt: isSarc ? -6 : -2,
      blink: blinkAt(t, 43, [T.gozDevirmek, T.ayriligin], FPS),
    });

    // Ön sağ: Maskot ([whispers] eller ağzın iki yanında + [sarcastic] alaycı kaş!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 15, [0, 2, 1, 3, 5], { whisper: whisperK });
    cast.mascot.place(400.46, 0.0, 0.78, cam, [1, 1, 1], 0.77, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: whisperK > 0.22 ? 'focused' : (sarcasmK > 0.22 ? 'smug' : 'worried'),
      brow: sarcasmK > 0.22 ? 0.40 : (whisperK > 0.22 ? 0.25 : 0.12),
      look: -0.16,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 4: GÜNEŞLİ SAHİL YOLUNDA ARABA İÇİ (x = 600) — 3/4 SAVUNMACILIK
  if (active === 'arabaIci') {
    const quoting = t >= T.benimSucum - 0.10 && t <= T.baslattin + 0.55;
    const roadBob = Math.sin(t * 5.5) * 0.015;

    // Canlı akan sahil yolu & hafif dönen direksiyon!
    if (dyn.coastTex) dyn.coastTex.offset.x = (t * 0.22) % 1.0;
    if (dyn.wheel) dyn.wheel.rotation.z = Math.sin(t * 2.1) * 0.12;

    // Suçlama oku & alıntı kartı
    const aPop = t >= T.saldiri - 0.10 ? backOut(clamp((t - (T.saldiri - 0.10)) / 0.28, 0, 1)) : 0.001;
    dyn.blameArrow.scale.setScalar(aPop);
    dyn.blameArrow.position.x = -0.44 + Math.sin(t * 9.0) * 0.07;

    const qPop = t >= T.benimSucum - 0.08 ? backOut(clamp((t - (T.benimSucum - 0.08)) / 0.28, 0, 1)) : 0.001;
    dyn.defQuote.scale.setScalar(qPop);

    // Sol koltukta oturan Can (koltuk minder önü -1.76 -> z=-1.68'de sıfır kesişme, gerçek oturma pozu!)
    cast.can.show();
    cast.can.place(599.06, 0.0 + Math.max(0, roadBob), -1.68, cam, [1, 1, 1], 0.87, 0);
    cast.can.castFrom(keyPos);
    cast.can.draw({
      seated: true,
      expr: quoting ? 'angry' : 'focused',
      look: 0.36,
      mouth: quoting ? mouth : 0,
      armL: [26 + Math.sin(t * 6.5) * 10, 56],
      armR: [28 - Math.sin(t * 6.5) * 10, 58],
      lean: quoting ? 4 : 1,
      blink: blinkAt(t, 47, [T.benimSucum], FPS),
    });

    // Sağ koltukta oturan Elif (koltuk minder önü -1.76 -> z=-1.68'de sıfır kesişme, gerçek oturma pozu!)
    cast.elif.show();
    cast.elif.place(600.16, 0.0 + Math.max(0, -roadBob), -1.68, cam, [1, 1, 1], 0.87, 0);
    cast.elif.castFrom(keyPos);
    cast.elif.draw({
      seated: true,
      expr: quoting ? 'surprised' : 'worried',
      look: -0.34,
      armL: [14, -76], armR: [14, -76],
      sweat: quoting ? 0.65 : 0.0,
      blink: blinkAt(t, 53, [T.benimSucum], FPS),
    });

    // Ön sağ: Maskot anlatıcı
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 19, [3, 1, 5, 2, 0]);
    cast.mascot.place(600.34, 0.0, 0.78, cam, [1, 1, 1], 0.75, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'focused', brow: 0.16, look: -0.18,
      ...mg,
      mouth: quoting ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 5: GENİŞ PENCERELİ AKŞAM SALONU (x = 800) — 4/4 DUVAR ÖRME ([sighs]!)
  if (active === 'aksamSalonu') {
    // 15 adet 3B tuğla bloğu aşağıdan yukarıya sırayla zıplayarak duvar örer!
    const wStart = T.dorduncusu + 0.25;
    for (const b of dyn.bricks) {
      const bt = wStart + b.userData.idx * 0.12;
      const u = clamp((t - bt) / 0.26, 0, 1);
      const sc = u <= 0 ? 0.001 : backOut(u);
      b.scale.setScalar(sc);
      b.position.y = b.userData.targetY + (1 - Math.min(1, u)) * 0.55;
    }

    // Sol kanepede oturan Zeynep (kanepe ön kenarı -1.98 -> z=-1.90'da sıfır kesişme, gerçek oturma pozu!)
    cast.zeynep.show();
    cast.zeynep.place(798.78, 0.0, -1.90, cam, [1, 1, 1], 0.87, 0);
    cast.zeynep.castFrom(keyPos);
    cast.zeynep.draw({
      seated: true,
      expr: 'worried',
      look: 0.34,
      armL: [20, 46], armR: [24, 52],
      lean: 3,
      blink: blinkAt(t, 59, [T.tamamenSusup], FPS),
    });

    // Sağ kanepede oturan Emre (kanepe ön kenarı -1.98 -> z=-1.90'da sıfır kesişme, gerçek oturma pozu!)
    cast.emre.show();
    cast.emre.place(800.18, 0.0, -1.90, cam, [1, 1, 1], 0.87, 0);
    cast.emre.castFrom(keyPos);
    cast.emre.draw({
      seated: true,
      expr: 'neutral',
      look: 0.48, lookY: 0.25,
      lid: 0.58,
      armL: [-12, -96], armR: [-12, -96],
      blink: blinkAt(t, 61, [], FPS),
    });

    // Ön sağ: Maskot ([sighs] derin iç çekme -> omuzlar iner, göz kapakları kısılır!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 23, [0, 4, 1, 2], { sigh: sighK });
    cast.mascot.place(800.46, 0.0, 0.78, cam, [1, 1, 1], 0.77, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.20 ? 'worried' : 'neutral',
      lid: sighK > 0.20 ? 0.40 : 0.10,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  return {
    bloom: 0.24,
    sat: 1.08,
    contrast: 1.04,
    vignette: 0.05,
    lift: [0.055, 0.06, 0.075],
    blur: s.moving > 0.12 ? 16 : 0,
  };
}

// ---------------------------------------------------------------- EKRAN YAZILARI & @bakinmesele FİLİGRANI (§7)
function pill(g, text, x, y, W, enter, exit, { bg = 'rgba(20, 38, 58, 0.88)', fg = '#ffffff', accent = '#f2c454', size = 34 } = {}) {
  const alpha = Math.min(clamp(enter, 0, 1), clamp(exit, 0, 1));
  if (alpha <= 0.01) return;
  const sc = W / 1080;
  const pop = 0.88 + 0.12 * backOut(clamp(enter, 0, 1));
  const slideY = (1 - clamp(enter, 0, 1)) * -18 * sc;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y + slideY);
  g.scale(pop, pop);
  g.font = `800 ${Math.round(size * sc)}px "Segoe UI Black", "Arial Black", sans-serif`;
  const tw = g.measureText(text).width;
  const padX = 32 * sc, h = (size + 26) * sc, bw = tw + padX * 2;
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(-bw / 2, -h / 2, bw, h, 18 * sc); g.fill();
  g.strokeStyle = accent; g.lineWidth = 3 * sc; g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 0, 1 * sc);
  g.restore();
}

export function overlay(g, t, { W: width, H: height }) {
  const ent = (a, r = 0.26) => (t - a) / r;
  const ext = (b, r = 0.24) => (b - t) / r;

  // Üst başlık ve adım sayaçları: ekran yüksekliğinin %17.8 bandında (§7.1)
  // 0.00s ve DUR'da ekstra etiket kalmaz ki görsel loop kusursuz olsun!
  const topY = height * 0.178;
  pill(g, "GOTTMAN'IN DÖRT ATLISI", width / 2, topY, width, ent(0.14, 0.26), ext(T.doksanlar - 0.34), {
    bg: 'rgba(20, 42, 62, 0.90)', accent: '#f2c454', size: 34,
  });
  pill(g, "1990'LAR · AŞK LABORATUVARI", width / 2, topY, width, ent(T.doksanlar + 0.14), ext(T.birincisi - 0.24), {
    accent: '#f2c454', size: 31,
  });
  pill(g, '1 / 4 · ELEŞTİRİ', width / 2, topY, width, ent(T.birincisi + 0.05), ext(T.ikincisi - 0.34), {
    accent: '#ff7b62', size: 34,
  });
  pill(g, '2 / 4 · KÜÇÜMSEME', width / 2, topY, width, ent(T.ikincisi + 0.10), ext(T.ucuncusu - 0.34), {
    bg: 'rgba(92, 22, 36, 0.92)', accent: '#ffd058', size: 34,
  });
  pill(g, '3 / 4 · SAVUNMACILIK', width / 2, topY, width, ent(T.ucuncusu + 0.12), ext(T.dorduncusu - 0.62), {
    accent: '#ffaa54', size: 34,
  });
  pill(g, '4 / 4 · DUVAR ÖRME', width / 2, topY, width, ent(T.dorduncusu - 0.25), ext(T.bakin - 0.34), {
    accent: '#78bdf4', size: 34,
  });
  pill(g, 'İLİŞKİYİ BİTİREN ŞEY', width / 2, topY, width, ent(T.bakin + 0.12), ext(T.sence - 0.22), {
    accent: '#f4c658', size: 32,
  });
  pill(g, 'SENCE HANGİSİ?', width / 2, topY, width, ent(T.sence + 0.10), ext(T.iste - 0.24), {
    accent: '#ffd058', size: 33,
  });

  // Kapanış CTA metni: son 3 sn içinde hafif ve kısa; son kareye girmeden temizce sönümlenir (§3 & §7.1)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.25, 0.35), ext(DUR - 0.35, 0.28), {
    bg: 'rgba(20, 36, 56, 0.82)', accent: '#f2c454', size: 28,
  });

  // @bakinmesele filigranı: düşük opaklık (%20), yavaş süzülen kapalı Lissajous döngüsü (t=0 ve t=DUR'da aynı nokta!)
  const sc = width / 1080;
  const u = (t / DUR) * Math.PI * 2;
  const wx = width * (0.5 + Math.cos(u) * 0.33);
  const wy = height * (0.248 + Math.sin(u * 2) * 0.032);
  g.save();
  g.globalAlpha = 0.20;
  g.font = `700 ${Math.round(28 * sc)}px "Segoe UI", "Arial", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#0f121a'; g.fillText('@bakinmesele', wx + 2 * sc, wy + 2 * sc);
  g.fillStyle = '#ffffff'; g.fillText('@bakinmesele', wx, wy);
  g.restore();
}
