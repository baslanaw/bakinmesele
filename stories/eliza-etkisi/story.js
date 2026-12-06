// eliza-etkisi — 1966 MIT ELIZA Deneyi & ELIZA Etkisi (Yapay Empati)
// MASTER-KURALLAR.md tam uyumlu:
//   - 6 yepyeni, aydınlık ve 360° tam kapalı 3B mekan (whip pan & reverse whip-in'de sıfır siyah boşluk)
//   - Sabit anlatıcı maskot (MASCOT_LOOK) + gerçek ses vokal efekt haritasına senkron mimik/jest & mikro kamera yaklaşması
//     ([curious] hook, [chuckles] gülüş, [whispers] fısıltı, [sighs] iç çekme, [curious] soru)
//   - Döneme uygun özgün kadın/erkek karakter kadrosu (1966 MIT kullanıcısı, Prof. Weizenbaum, 1966 sekreter, günümüz genci)
//   - 3B animasyonlu proplar: dönen makara bantlı 1966 mainframe, kayan kod ekranı, cümle->soru dişli çevirici,
//     açılan ofis kapısı, soğuk ekrandan sıcak ruha dönüşen yapay empati halkaları, günümüz sohbet telefonu
//   - 0.00s açılış karesi ile DUR son karesi birebir aynı (kusursuz loop)
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'eliza-etkisi';
export const FPS = 30;
export let DUR = 47.53;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bell = (t, a, b, r = 0.22) => clamp((t - a) / r, 0, 1) * clamp((b - t) / r, 0, 1);
const V = (...a) => new THREE.Vector3(...a);

// ---------------------------------------------------------------- ÖZGÜN 3B DOKULAR (AYDINLIK, SICAK-SOĞUK DENGELİ)
function terrazzoFloorTex({ c1 = '#dfe6e4', c2 = '#c5d4d2', line = '#96adaa', rep = [6, 6] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const sq = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
      g.fillRect(x * sq, y * sq, sq, sq);
      g.strokeStyle = line; g.lineWidth = 3;
      g.strokeRect(x * sq + 1.5, y * sq + 1.5, sq - 3, sq - 3);
      // İnce terrazzo benekleri
      g.fillStyle = 'rgba(72, 98, 102, 0.14)';
      for (let k = 0; k < 5; k++) {
        const px = x * sq + ((k * 37 + x * 19 + y * 29) % 106) + 11;
        const py = y * sq + ((k * 53 + x * 31 + y * 13) % 106) + 11;
        g.fillRect(px, py, 6, 6);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function oakParquetTex({ c1 = '#d8b48a', c2 = '#c79f72', line = '#98724c', rep = [6, 6] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const ph = 64;
  for (let r = 0; r < 8; r++) {
    g.fillStyle = r % 2 === 0 ? c1 : c2;
    g.fillRect(0, r * ph, 512, ph);
    g.strokeStyle = line; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, r * ph); g.lineTo(512, r * ph); g.stroke();
    const off = (r % 2) * 128 + 64;
    for (let x = off; x < 512; x += 256) {
      g.beginPath(); g.moveTo(x, r * ph); g.lineTo(x, (r + 1) * ph); g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function mitLabWallTex({ upper = '#bddcd4', panel = '#9ac0b8', dado = '#3d6e74', trim = '#e8c05c', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  // 1966 MIT akustik delikli duvar panelleri
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 20; x < 512; x += 128) {
    g.strokeRect(x, 34, 92, 248);
    g.fillStyle = panel;
    for (let py = 58; py < 268; py += 26) {
      for (let px = x + 16; px < x + 84; px += 22) {
        g.beginPath(); g.arc(px, py, 3.2, 0, Math.PI * 2); g.fill();
      }
    }
  }
  g.fillStyle = trim; g.fillRect(0, 314, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 328, 512, 184);
  g.strokeStyle = 'rgba(20, 46, 52, 0.25)'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 48) { g.beginPath(); g.moveTo(x, 328); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function academicWallTex({ upper = '#b8d2e6', stripe = '#98b8d2', wood = '#825a3c', trim = '#e6be58', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = stripe; g.lineWidth = 4;
  for (let x = 24; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 314); g.stroke(); }
  g.fillStyle = trim; g.fillRect(0, 314, 512, 14);
  g.fillStyle = wood; g.fillRect(0, 328, 512, 184);
  g.strokeStyle = '#5c3d26'; g.lineWidth = 3;
  for (let x = 20; x < 512; x += 128) g.strokeRect(x, 344, 88, 148);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function techGridWallTex({ upper = '#d2e2f4', grid = '#aec6e2', dado = '#4a6e9a', trim = '#f0c258', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = grid; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 320); g.stroke(); }
  for (let y = 0; y < 320; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = trim; g.fillRect(0, 320, 512, 12);
  g.fillStyle = dado; g.fillRect(0, 332, 512, 180);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function office1966WallTex({ upper = '#dce4d8', panel = '#bac8b6', dado = '#4c7c86', trim = '#e8ba58', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 22; x < 512; x += 128) {
    g.strokeRect(x, 42, 86, 236);
    g.strokeRect(x + 12, 54, 62, 212);
  }
  g.fillStyle = trim; g.fillRect(0, 316, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 330, 512, 182);
  g.strokeStyle = 'rgba(20,44,50,0.22)'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function empathyHallWallTex({ upper = '#d8e0f6', arch = '#b0bee4', dado = '#4c6096', trim = '#f2c458', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = arch; g.lineWidth = 5;
  for (let x = 28; x < 512; x += 128) {
    g.beginPath();
    g.moveTo(x, 300); g.lineTo(x, 114);
    g.arc(x + 36, 114, 36, Math.PI, 0);
    g.lineTo(x + 72, 300);
    g.stroke();
  }
  g.fillStyle = trim; g.fillRect(0, 322, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 336, 512, 176);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function modernRoomWallTex({ upper = '#e6ece4', slat = '#c4d2c6', dado = '#548078', trim = '#ecc058', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.fillStyle = slat;
  for (let x = 18; x < 512; x += 64) g.fillRect(x, 28, 12, 276);
  g.fillStyle = trim; g.fillRect(0, 318, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 332, 512, 180);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function campusWindowTex({ top = '#5698de', mid = '#a4d0f4', bot = '#fce4b8', bldg = '#7b8ca4' } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, top); gr.addColorStop(0.58, mid); gr.addColorStop(1.0, bot);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(255,250,224,0.92)';
  g.beginPath(); g.arc(368, 142, 48, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.80)';
  for (const [cx, cy, rx, ry] of [[130, 120, 74, 22], [290, 96, 80, 22]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  // Kampüs / şehir silueti + yeşil ağaç tepeleri
  g.fillStyle = bldg;
  for (let i = 0; i < 6; i++) {
    const x = i * 88;
    const h = 112 + (i % 3) * 32;
    g.fillRect(x + 6, 512 - h, 76, h);
  }
  g.fillStyle = '#5c946e';
  for (const [cx, r] of [[70, 58], [220, 66], [390, 62], [480, 52]]) {
    g.beginPath(); g.arc(cx, 486, r, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = '#f2ede2'; g.lineWidth = 14;
  g.beginPath();
  g.moveTo(256, 0); g.lineTo(256, 512);
  g.moveTo(0, 184); g.lineTo(512, 184);
  g.moveTo(0, 356); g.lineTo(512, 356);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- KARAKTERLER (§4.2 & §4.7 — YEPYENİ ÖZGÜN KADRO)
export const LOOK = {
  mascot: MASCOT_LOOK,

  // 1. 1966 MIT Öğrencisi / Kullanıcısı (Kadın — sıcak hardal-amber 1960'lar elbise, örgülü kahve saç, kurdele, kirpik, allık, küpe)
  mitKullanici: {
    body: 'dress', cloth: '#d49a42', clothDark: '#9a6a22', bodice: '#b88030', chemise: '#fff8ea',
    sleeve: '#d49a42', hem: '#f6d882',
    hairStyle: 'braid', hairColor: '#4c2f22', ribbon: '#2f6a72',
    lashes: true, blush: true, earring: '#f6d468', acc: ['necklace'], beadColor: '#fff6e0',
    shoe: '#2e2220', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 2. Profesör Joseph Weizenbaum (Erkek — 1966 sıcak kahve-tüvit akademik ceket, açık mavi gömlek, bordo kravat, yuvarlak gözlük, kır-kahve kısa saç, ince bıyık)
  profesor: {
    body: 'coat', cloth: '#7c5c44', clothDark: '#523a28', sleeve: '#7c5c44', shirt: '#eaf4fc',
    tie: '#8c2c3c', buttons: '#3e2c1e', pocket: true, hose: '#363c48',
    hairStyle: 'short', hairColor: '#666062', mustache: '#585256', glasses: '#242028',
    shoe: '#221c1a', height: 1.70, headW: 268, headH: 248, neutralShadow: true,
  },

  // 3. 1966 Sekreter (Kadın — zarif petrol-turkuaz 1960'lar elbise, yüksek topuz koyu saç, kirpik, allık, altın küpe, inci kolye)
  sekreter: {
    body: 'dress', cloth: '#388492', clothDark: '#205864', bodice: '#2b6e7a', chemise: '#fcfaf4',
    sleeve: '#388492', hem: '#f2ce6c',
    hairStyle: 'bun', hairColor: '#2c2026',
    lashes: true, blush: true, earring: '#f6d468', acc: ['necklace'], beadColor: '#ffffff',
    shoe: '#262028', height: 1.61, headW: 256, headH: 242, neutralShadow: true,
  },

  // 4. Günümüz Yapay Zekâ Kullanıcısı (Erkek — sıcak kiremit-mercan modern kazak/tunik, deri kemer, kıvırcık koyu saç, modern gözlük)
  modernGenc: {
    body: 'tunic', cloth: '#c8604c', clothDark: '#8c3c2e', sleeve: '#c8604c', belt: '#463428', buckle: '#e4be5c',
    hose: '#2c3a4e', hairStyle: 'curly', hairColor: '#2c2426', glasses: '#20222a',
    shoe: '#22242a', height: 1.67, headW: 262, headH: 246, neutralShadow: true,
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

function mat(col, extra = {}) {
  return new THREE.MeshLambertMaterial({ color: col, ...extra });
}

function lampFixture(g, x, y, z, { r = 0.24, col = 0xffdf9a, intensity = 6.0, range = 16, shadeCol = '#e2b652' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.4, 8), mat('#3a3642'));
  cord.position.y = 0.7; grp.add(cord);
  const shadeM = new THREE.Mesh(new THREE.ConeGeometry(r * 1.5, r * 1.1, 14, 1, true), mat(shadeCol, { side: THREE.DoubleSide }));
  shadeM.position.y = 0.14; grp.add(shadeM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(r * 0.72, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.7, 2.05, 1.0) }));
  bulb.layers.set(1); grp.add(bulb);
  const pl = new THREE.PointLight(col, intensity, range, 1);
  pl.position.y = -0.15; grp.add(pl);
  g.add(grp);
  return grp;
}

function closedRoom(g, { w = 15, h = 6.2, d = 14, floorMat, wallMat, sideMat, ceilMat } = {}) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilMat || mat('#e8f0f6'));
  cl.rotation.x = Math.PI / 2; cl.position.y = h; g.add(cl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
  back.position.set(0, h / 2, -d / 2); g.add(back);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
  front.rotation.y = Math.PI; front.position.set(0, h / 2, d / 2); g.add(front);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(d, h), sideMat || wallMat);
  left.rotation.y = Math.PI / 2; left.position.set(-w / 2, h / 2, 0); g.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(d, h), sideMat || wallMat);
  right.rotation.y = -Math.PI / 2; right.position.set(w / 2, h / 2, 0); g.add(right);
}

function makeCanvasBoard(w, h, pw = 512, ph = 256) {
  const c = document.createElement('canvas'); c.width = pw; c.height = ph;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  mesh.layers.set(1);
  return { c, ctx, tex, mesh };
}

function addWindow(g, x, y, z, { w = 1.90, h = 2.55, rotY = 0, tex } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const outer = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.20, 0.14), mat('#efe8da'));
  grp.add(outer);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex || campusWindowTex() }));
  glass.position.z = 0.085; glass.layers.set(1); grp.add(glass);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.10, 0.24), mat('#d8cebc'));
  sill.position.set(0, -h / 2 - 0.12, 0.05); grp.add(sill);
  g.add(grp);
  return grp;
}

function makeBadgeCard(text, { w = 1.25, h = 0.38, bg = '#1e3a4c', border = '#f4c658', fg = '#ffffff', size = 32 } = {}) {
  const b = makeCanvasBoard(w, h, 420, 128);
  b.ctx.fillStyle = bg;
  b.ctx.beginPath(); b.ctx.roundRect(8, 8, 404, 112, 22); b.ctx.fill();
  b.ctx.strokeStyle = border; b.ctx.lineWidth = 8; b.ctx.stroke();
  b.ctx.fillStyle = fg; b.ctx.font = `900 ${size}px "Segoe UI Black", sans-serif`;
  b.ctx.textAlign = 'center'; b.ctx.textBaseline = 'middle';
  b.ctx.fillText(text, 210, 66);
  b.tex.needsUpdate = true;
  return b.mesh;
}

function makeSpeechBubble(line1, line2, { w = 1.56, h = 0.66, bg = '#fffdf6', border = '#2a3e54', fg = '#1e2c3e', accent = '#d85c48', size = 30 } = {}) {
  const b = makeCanvasBoard(w, h, 480, 200);
  const ctx = b.ctx;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(10, 10, 460, 152, 28); ctx.fill();
  ctx.strokeStyle = border; ctx.lineWidth = 9; ctx.stroke();
  // Konuşma kuyruğu
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(210, 158); ctx.lineTo(240, 192); ctx.lineTo(270, 158); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = border; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(210, 160); ctx.lineTo(240, 192); ctx.lineTo(270, 160); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (line2) {
    ctx.fillStyle = fg; ctx.font = `900 ${size}px "Segoe UI Black", sans-serif`;
    ctx.fillText(line1, 240, 62);
    ctx.fillStyle = accent; ctx.font = `900 ${size}px "Segoe UI Black", sans-serif`;
    ctx.fillText(line2, 240, 114);
  } else {
    ctx.fillStyle = fg; ctx.font = `900 ${size + 4}px "Segoe UI Black", sans-serif`;
    ctx.fillText(line1, 240, 88);
  }
  b.tex.needsUpdate = true;
  return b.mesh;
}

// 1966 Retro Bilgisayar Terminali + Masa (markasız, özgün)
function makeRetroTerminal({ bodyCol = '#d8d0bc', trimCol = '#486874', screenW = 0.82, screenH = 0.56, deskW = 1.32, deskD = 0.86 } = {}) {
  const grp = new THREE.Group();
  // Ahşap masa
  const top = new THREE.Mesh(new THREE.BoxGeometry(deskW, 0.10, deskD), mat('#a87a52'));
  top.position.set(0, 0.78, 0); grp.add(top);
  const lx0 = deskW * 0.43, lz0 = deskD * 0.40;
  for (const [lx, lz] of [[-lx0, -lz0], [lx0, -lz0], [-lx0, lz0], [lx0, lz0]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), mat('#6c4b30'));
    leg.position.set(lx, 0.39, lz); grp.add(leg);
  }
  // Retro CRT / Teletype monitör kasası
  const caseM = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.76, 0.66), mat(bodyCol));
  caseM.position.set(0, 1.21, -0.08); grp.add(caseM);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(screenW + 0.12, screenH + 0.10, 0.06), mat(trimCol));
  bezel.position.set(0, 1.24, 0.25); grp.add(bezel);
  // Mekanik klavye eğimli tabanı + renkli tuş sıraları
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.10, 0.36), mat('#c8bfaa'));
  kb.position.set(0, 0.87, 0.32); kb.rotation.x = 0.18; grp.add(kb);
  for (let r = 0; r < 3; r++) {
    const keys = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.04, 0.07), mat(r === 2 ? '#e2a848' : '#3a4a56'));
    keys.position.set(0, 0.93 - r * 0.015, 0.22 + r * 0.095); keys.rotation.x = 0.18; grp.add(keys);
  }
  // Canlı Canvas Ekranı (ön yüzden 4cm önde, sıfır z-fighting!)
  const scr = makeCanvasBoard(screenW, screenH, 480, 320);
  scr.mesh.position.set(0, 1.24, 0.295);
  grp.add(scr.mesh);
  return { grp, scr };
}

// 1966 İkiz Makara Bantlı Mainframe Dolabı
function makeTapeMainframe() {
  const grp = new THREE.Group();
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.14, 2.38, 0.72), mat('#4b6c7c'));
  cab.position.y = 1.19; grp.add(cab);
  const face = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.92, 0.06), mat('#e6e0d0'));
  face.position.set(0, 1.66, 0.36); grp.add(face);
  const reels = [];
  for (const [rx, col] of [[-0.26, '#d85c4a'], [0.26, '#3a88a8']]) {
    const rg = new THREE.Group();
    rg.position.set(rx, 1.72, 0.42);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 18), mat('#f4efe4'));
    disc.rotation.x = Math.PI / 2; rg.add(disc);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16), mat(col));
    band.rotation.x = Math.PI / 2; rg.add(band);
    for (let k = 0; k < 3; k++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.36, 0.07), mat('#2c3c48'));
      sp.rotation.z = k * Math.PI / 3; rg.add(sp);
    }
    grp.add(rg);
    reels.push(rg);
  }
  // Alt kontrol ışıkları (HDR parlayan minik lambalar)
  const leds = [];
  for (let i = 0; i < 6; i++) {
    const col = i % 2 === 0 ? new THREE.Color().setRGB(2.4, 1.8, 0.5) : new THREE.Color().setRGB(0.6, 2.3, 1.3);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), new THREE.MeshBasicMaterial({ color: col }));
    led.position.set(-0.32 + i * 0.128, 1.05, 0.39);
    led.layers.set(1); grp.add(led); leds.push(led);
  }
  return { grp, reels, leds };
}

// 3B Dişli Çark
function makeGear(r, teeth, col) {
  const grp = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.10, 20), mat(col));
  ring.rotation.x = Math.PI / 2; grp.add(ring);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.34, r * 0.34, 0.14, 14), mat('#2c3c52'));
  hub.rotation.x = Math.PI / 2; grp.add(hub);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const t = new THREE.Mesh(new THREE.BoxGeometry(r * 0.24, r * 0.28, 0.10), mat(col));
    t.position.set(Math.cos(a) * (r + r * 0.09), Math.sin(a) * (r + r * 0.09), 0);
    t.rotation.z = a; grp.add(t);
  }
  return grp;
}

// ---------------------------------------------------------------- SAHNELER (6 AYDINLIK, 360° TAM KAPALI 3B MEKAN)
const sets = {};
const cast = {};
const dyn = {};
let cp, C, W;

// ---- SET 1: 1966 AYDINLIK MIT BİLGİSAYAR LABORATUVARI (x = 0) — HOOK & KUSURSUZ LOOP!
function drawLabScreen(mode, step) {
  const { ctx, tex } = dyn.labTerm.scr;
  ctx.fillStyle = '#14302a'; ctx.fillRect(0, 0, 480, 320);
  // İnce tarama çizgileri
  ctx.fillStyle = 'rgba(102, 244, 180, 0.06)';
  for (let y = 0; y < 320; y += 8) ctx.fillRect(0, y, 480, 3);
  ctx.strokeStyle = '#4ad89e'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, 460, 300);

  if (mode === 'hook') {
    ctx.fillStyle = '#6cf2b4'; ctx.font = '900 28px monospace';
    ctx.fillText('> ELIZA v1966  [MIT]', 28, 54);
    ctx.fillStyle = '#ffe27a'; ctx.font = '800 26px "Segoe UI", sans-serif';
    ctx.fillText('KULLANICI: "Çok yalnızım..."', 28, 126);
    ctx.fillStyle = '#7effc4';
    ctx.fillText('ELIZA: "Neden yalnızsın?"', 28, 184);
    ctx.fillStyle = '#ffe27a';
    ctx.fillText('KULLANICI: "Sana sırrımı..."', 28, 242);
    if (step % 2 === 0) {
      ctx.fillStyle = '#7effc4'; ctx.fillRect(398, 222, 16, 26);
    }
  } else {
    // "hiçbir şey anlamayan birkaç yüz satırlık bir koda" — basit kural satırları!
    ctx.fillStyle = '#ffd668'; ctx.font = '900 24px monospace';
    ctx.fillText('/* BASİT KALIP EŞLEME */', 26, 48);
    const lines = [
      '010 IF IN == "ÜZGÜN"',
      '020   PRINT "NEDEN ÜZGÜN?"',
      '030 IF IN == "ANNE"',
      '040   PRINT "AİLENİ ANLAT"',
      '050 ELSE PRINT "DEVAM ET"',
      '060 GOTO 010  // DUYGU=0',
    ];
    ctx.font = '800 23px monospace';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillStyle = i === (step % lines.length) ? '#fff29c' : '#6cf2b4';
      ctx.fillText(lines[i], 26, 98 + i * 35);
    }
  }
  tex.needsUpdate = true;
}

function buildMitLab() {
  const g = new THREE.Group(); g.position.x = 0;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: terrazzoFloorTex({ rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: mitLabWallTex({ rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: mitLabWallTex({ upper: '#aed0c8', dado: '#346066', rep: [4, 1] }) }),
    ceilMat:  mat('#e8f2f0'),
  });

  // Sağ arka pencerede güneşli 1966 Cambridge kampüsü + ışık huzmesi
  addWindow(g, 2.35, 2.72, -6.88, { w: 2.15, h: 2.45, tex: campusWindowTex() });
  beam(g, V(2.2, 3.6, -6.4), V(-0.2, 0.2, -1.6), { r0: 0.55, r1: 2.2, color: '#fff0c4', strength: 0.16 });

  // Sol arka duvarda büyük ikiz makara bantlı 1966 mainframe
  const mf = makeTapeMainframe();
  mf.grp.position.set(-1.62, 0, -2.75);
  mf.grp.rotation.y = 0.24;
  g.add(mf.grp);
  dyn.labMainframe = mf;

  // Ortada-sağa yakın retro 1966 terminal masası (sol taraftaki karakterle sıfır kesişim!)
  const term = makeRetroTerminal({ bodyCol: '#ddd4be', trimCol: '#385c68', deskW: 1.28, deskD: 0.84 });
  term.grp.position.set(0.08, 0, -2.18);
  g.add(term.grp);
  dyn.labTerm = term;
  dyn.labScreenKey = '';
  drawLabScreen('hook', 0);

  // Terminal üstünde "SIRLARIM..." 3B sır balonu (0.00s ve DUR'da aynı başlangıç boyunda!)
  const secretCard = makeSpeechBubble('🔒 "Sana her şeyi', 'anlatabilirim..."', {
    w: 1.44, h: 0.60, bg: '#fffaf0', border: '#2a5864', fg: '#1c303a', accent: '#c8503c', size: 28,
  });
  secretCard.position.set(0.04, 2.30, -1.88);
  g.add(secretCard);
  dyn.labSecret = secretCard;

  // "BİRKAÇ YÜZ SATIR KOD" rozeti (farklı Z düzleminde; sadece 2. cümlede belirir, 0.00s ve DUR'da gizli!)
  const codeBadge = makeBadgeCard('BASİT KOD · DUYGU YOK', { w: 1.56, h: 0.35, bg: '#1e3c44', border: '#6cf2b4', fg: '#fff4c8', size: 26 });
  codeBadge.position.set(0.04, 2.26, -1.72);
  codeBadge.scale.setScalar(0.001);
  g.add(codeBadge);
  dyn.labCodeBadge = codeBadge;

  // Sağda retro dolap ve saksı
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.50, 0.56), mat('#8a684a'));
  shelf.position.set(1.66, 0.75, -2.45); g.add(shelf);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.14, 0.28, 12), mat('#c86d4a'));
  pot.position.set(1.66, 1.64, -2.45); g.add(pot);
  const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mat('#569a68'));
  bush.position.set(1.66, 1.94, -2.45); g.add(bush);

  lampFixture(g, -1.35, 4.78, -0.9, { intensity: 6.2, range: 16, shadeCol: '#e8bd56' });
  lampFixture(g,  1.45, 4.78, -0.9, { intensity: 6.2, range: 16, shadeCol: '#e8bd56' });

  g.add(new THREE.HemisphereLight('#d6eef4', '#5a7882', 1.24));
  const key = new THREE.SpotLight('#ffe2a4', 3.6, 24, 0.92, 0.5, 0.4);
  key.position.set(2.4, 5.2, 3.8); key.target.position.set(0, 1.2, -1.8);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(2.4, 5.2, 3.8) };
}

// ---- SET 2: PROFESÖR WEIZENBAUM'UN 1966 ÇALIŞMA ODASI (x = 200)
function buildWeizenbaumStudy() {
  const g = new THREE.Group(); g.position.x = 200;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: oakParquetTex({ rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: academicWallTex({ rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: academicWallTex({ upper: '#a4c2da', wood: '#6e4c32', rep: [4, 1] }) }),
    ceilMat:  mat('#eef2f8'),
  });

  addWindow(g, -2.45, 2.75, -6.88, { w: 2.0, h: 2.45, tex: campusWindowTex({ top: '#4a8cd4', mid: '#98c8f0', bot: '#ffe6bc' }) });

  // Arka duvarda 1966 yeşil akademik yazı tahtası (ELIZA akış şeması!)
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.54, 0.10), mat('#7a5436'));
  frame.position.set(-0.08, 2.54, -2.86); g.add(frame);
  const board = makeCanvasBoard(2.48, 1.34, 620, 336);
  const bc = board.ctx;
  bc.fillStyle = '#244e44'; bc.fillRect(0, 0, 620, 336);
  bc.strokeStyle = '#e8c464'; bc.lineWidth = 6; bc.strokeRect(12, 12, 596, 312);
  bc.fillStyle = '#ffe078'; bc.font = '900 40px "Segoe UI Black", sans-serif';
  bc.textAlign = 'center'; bc.fillText('MIT · 1966 · ELIZA', 310, 66);
  // Basit akış kutuları: CÜMLE -> KALIP -> SORU
  const boxes = [
    { x: 36,  t: 'CÜMLE', col: '#4a88b4' },
    { x: 234, t: 'KURAL', col: '#d8923c' },
    { x: 432, t: 'SORU?', col: '#4aa078' },
  ];
  for (const bx of boxes) {
    bc.fillStyle = bx.col; bc.beginPath(); bc.roundRect(bx.x, 124, 152, 82, 14); bc.fill();
    bc.strokeStyle = '#ffffff'; bc.lineWidth = 4; bc.stroke();
    bc.fillStyle = '#ffffff'; bc.font = '900 28px "Segoe UI Black", sans-serif';
    bc.fillText(bx.t, bx.x + 76, 174);
  }
  bc.strokeStyle = '#ffe078'; bc.lineWidth = 7; bc.lineCap = 'round';
  for (const ax of [194, 392]) {
    bc.beginPath(); bc.moveTo(ax, 165); bc.lineTo(ax + 34, 165);
    bc.moveTo(ax + 22, 153); bc.lineTo(ax + 34, 165); bc.lineTo(ax + 22, 177); bc.stroke();
  }
  bc.fillStyle = '#d4f2e8'; bc.font = '700 23px monospace';
  bc.fillText('DOCTOR BETİĞİ — GERÇEK ANLAMA: %0', 310, 276);
  board.tex.needsUpdate = true;
  board.mesh.position.set(-0.08, 2.54, -2.79);
  g.add(board.mesh);

  // Ahşap çalışma masası (sol tarafta) + delikli kart destesi (profesör sağında tam boy görünür!)
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.80, 0.84), mat('#8e603e'));
  desk.position.set(-1.12, 0.40, -1.96); g.add(desk);
  // Delikli kart yığını (1966 punch cards)
  for (let i = 0; i < 4; i++) {
    const pc = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.22), mat(i % 2 === 0 ? '#f6ead2' : '#e8d8b8'));
    pc.position.set(-1.18, 0.82 + i * 0.042, -1.86); pc.rotation.y = (i - 1.5) * 0.08; g.add(pc);
  }
  // ELIZA altın rozet (masanın sağ-üstünde — hem kadraj içi hem profesörle sıfır çakışma!)
  const elizaBadge = makeBadgeCard('ELIZA · BASİT PROGRAM', { w: 1.42, h: 0.34, bg: '#203c58', border: '#f4c658', fg: '#ffd86e', size: 25 });
  elizaBadge.position.set(-0.56, 1.56, -1.68);
  elizaBadge.scale.setScalar(0.001);
  g.add(elizaBadge);
  dyn.elizaBadge = elizaBadge;

  // Kitaplık (sağ arka köşe)
  const bk = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 0.48), mat('#704c32'));
  bk.position.set(1.78, 1.18, -2.52); g.add(bk);
  const bCols = ['#c85448', '#4478a2', '#e0b24a', '#4a9074', '#865a96'];
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 5; k++) {
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.32), mat(bCols[(r + k) % bCols.length]));
      book.position.set(1.42 + k * 0.18, 0.64 + r * 0.62, -2.42); g.add(book);
    }
  }

  lampFixture(g, -1.45, 4.78, -0.8, { intensity: 6.2, range: 16, shadeCol: '#e4b852' });
  lampFixture(g,  1.45, 4.78, -0.8, { intensity: 6.2, range: 16, shadeCol: '#e4b852' });

  g.add(new THREE.HemisphereLight('#d2e4fa', '#66748a', 1.24));
  const key = new THREE.SpotLight('#ffe0a0', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(202.2, 5.2, 3.6); key.target.position.set(200, 1.4, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(202.2, 5.2, 3.6) };
}

// ---- SET 3: DİYALOG ÇEVİRME MEKANİZMASI STÜDYOSU (x = 400) — "Üzgünüm" -> "Neden üzgünsün?"
function buildMirrorMachine() {
  const g = new THREE.Group(); g.position.x = 400;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: oakParquetTex({ c1: '#e0c49c', c2: '#cfa97c', line: '#a07c56', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: techGridWallTex({ rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: techGridWallTex({ upper: '#c2d6ec', dado: '#3e5e88', rep: [4, 1] }) }),
    ceilMat:  mat('#edf3fa'),
  });

  // Merkezde 3B Mekanik Soru Çevirme Makinesi (şeffaf çerçeve + 3 dönen dişli + yön okları!)
  const mach = new THREE.Group();
  mach.position.set(-0.22, 1.48, -1.78);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.86, 0.62), mat('#3a587a'));
  stand.position.y = -1.04; mach.add(stand);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.18, 0.48), mat('#567ca8'));
  mach.add(frame);
  const recess = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.98, 0.08), mat('#243a56'));
  recess.position.z = 0.22; mach.add(recess);

  const g1 = makeGear(0.24, 10, '#f0be50'); g1.position.set(-0.32, 0.14, 0.30); mach.add(g1);
  const g2 = makeGear(0.20, 8,  '#52c4a8'); g2.position.set( 0.06, -0.06, 0.30); mach.add(g2);
  const g3 = makeGear(0.18, 8,  '#e67458'); g3.position.set( 0.36, 0.18, 0.30); mach.add(g3);
  dyn.gears = [g1, g2, g3];

  // Makinenin alt ön yüzünde "CÜMLE ➔ SORU" tabelası (üstteki balonlarla sıfır çakışma!)
  const topSign = makeBadgeCard('CÜMLE  ➔  SORU', { w: 1.36, h: 0.34, bg: '#203854', border: '#f4c658', fg: '#ffe07a', size: 29 });
  topSign.position.set(0, -0.96, 0.34); mach.add(topSign);
  g.add(mach);

  // Sol taraftan giren "Üzgünüm" balonu ve sağdan çıkan "Neden üzgünsün?" balonu!
  const inBubble = makeSpeechBubble('"Üzgünüm"', '', {
    w: 1.08, h: 0.50, bg: '#eef6ff', border: '#386ca0', fg: '#1e3858', size: 30,
  });
  inBubble.position.set(-0.84, 2.38, -1.48);
  inBubble.scale.setScalar(0.001);
  g.add(inBubble);
  dyn.inBubble = inBubble;

  const outBubble = makeSpeechBubble('"Neden', 'üzgünsün?"', {
    w: 1.24, h: 0.58, bg: '#fff8e4', border: '#2e8468', fg: '#1c4438', accent: '#1e6e54', size: 29,
  });
  outBubble.position.set(0.32, 2.40, -1.40);
  outBubble.scale.setScalar(0.001);
  g.add(outBubble);
  dyn.outBubble = outBubble;

  // "HEPSİ BUYDU!" damgası
  const allBadge = makeBadgeCard('HEPSİ BUYDU!', { w: 1.38, h: 0.38, bg: '#b83c3c', border: '#ffd468', fg: '#ffffff', size: 32 });
  allBadge.position.set(-0.22, 1.56, -1.22);
  allBadge.scale.setScalar(0.001);
  g.add(allBadge);
  dyn.allBadge = allBadge;

  lampFixture(g, -1.55, 4.78, -0.8, { intensity: 6.4, range: 16, shadeCol: '#ebb850' });
  lampFixture(g,  1.55, 4.78, -0.8, { intensity: 6.4, range: 16, shadeCol: '#ebb850' });

  g.add(new THREE.HemisphereLight('#d6e8fc', '#5c7296', 1.26));
  const key = new THREE.SpotLight('#ffe2a8', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(402.0, 5.2, 3.6); key.target.position.set(400, 1.4, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(402.0, 5.2, 3.6) };
}

// ---- SET 4: GÜNEŞLİ 1966 SEKRETER OFİSİ (x = 600) — DORUK: "ODADAN ÇIKAR MISINIZ?" + [whispers]
function buildSecretaryOffice() {
  const g = new THREE.Group(); g.position.x = 600;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: oakParquetTex({ c1: '#dab88e', c2: '#c8a276', line: '#9c7852', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: office1966WallTex({ rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: office1966WallTex({ upper: '#ccd8ca', dado: '#3e6a74', rep: [4, 1] }) }),
    ceilMat:  mat('#f0f4ee'),
  });

  // Sol arka pencereden güneşli gün ışığı
  addWindow(g, -2.55, 2.74, -6.88, { w: 2.0, h: 2.45, tex: campusWindowTex() });
  beam(g, V(-2.3, 3.5, -6.4), V(-0.6, 0.2, -1.6), { r0: 0.5, r1: 2.1, color: '#fff0c0', strength: 0.16 });

  // Sağ arka duvarda gerçek 1966 ahşap OFİS KAPISI (pirinç kolu + buzlu cam + döner menteşe!)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.58, 0.16), mat('#6c4a30'));
  doorFrame.position.set(1.26, 1.29, -2.86); g.add(doorFrame);
  const hallBack = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 2.42), mat('#d6e4ec'));
  hallBack.position.set(1.26, 1.24, -2.82); g.add(hallBack);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.82, 0, -2.76);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.14, 2.42, 0.08), mat('#986842'));
  doorLeaf.position.set(-0.57, 1.21, 0); doorPivot.add(doorLeaf);
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.88), mat('#e8f2f4'));
  glassPane.position.set(-0.57, 1.72, 0.048); doorPivot.add(glassPane);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), mat('#ecc256'));
  knob.position.set(-1.00, 1.06, 0.08); doorPivot.add(knob);
  g.add(doorPivot);
  dyn.officeDoor = doorPivot;

  // Solda sekreterin terminal masası (sekreter masanın tamamen önünde durur, sıfır kesişim!)
  const sTerm = makeRetroTerminal({ bodyCol: '#e2dac6', trimCol: '#346874', deskW: 1.24, deskD: 0.82 });
  sTerm.grp.position.set(-1.30, 0, -2.32);
  sTerm.grp.rotation.y = 0.28;
  g.add(sTerm.grp);
  // Sekreter ekranına sıcak sohbet çiz
  const sc = sTerm.scr.ctx;
  sc.fillStyle = '#14302a'; sc.fillRect(0, 0, 480, 320);
  sc.strokeStyle = '#5ee8ac'; sc.lineWidth = 6; sc.strokeRect(10, 10, 460, 300);
  sc.fillStyle = '#7effc4'; sc.font = '900 26px monospace';
  sc.fillText('> ELIZA: DİNLİYORUM...', 26, 58);
  sc.fillStyle = '#ffe27a'; sc.font = '800 25px "Segoe UI", sans-serif';
  sc.fillText('BEN: "Kimseye anlatamadım"', 26, 134);
  sc.fillStyle = '#7effc4';
  sc.fillText('ELIZA: "Bana anlatabilirsin"', 26, 198);
  sc.fillStyle = '#ff9c8a'; sc.font = '900 28px "Segoe UI", sans-serif';
  sc.fillText('♥ ÖZEL SOHBET ♥', 110, 268);
  sTerm.scr.tex.needsUpdate = true;

  // Sekreterin "Odadan çıkar mısınız, özel konuşacağım" konuşma balonu!
  const leaveBubble = makeSpeechBubble('"Odadan çıkar mısınız,', 'özel konuşacağım!"', {
    w: 1.74, h: 0.72, bg: '#fffaf0', border: '#b83c3c', fg: '#1e2c3e', accent: '#c03838', size: 28,
  });
  leaveBubble.position.set(-0.22, 2.52, -1.50);
  leaveBubble.scale.setScalar(0.001);
  g.add(leaveBubble);
  dyn.leaveBubble = leaveBubble;

  lampFixture(g, -1.45, 4.78, -0.8, { intensity: 6.2, range: 16, shadeCol: '#eab954' });
  lampFixture(g,  1.45, 4.78, -0.8, { intensity: 6.2, range: 16, shadeCol: '#eab954' });

  g.add(new THREE.HemisphereLight('#d6ecec', '#647884', 1.24));
  const key = new THREE.SpotLight('#ffe2a4', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(602.2, 5.2, 3.6); key.target.position.set(600, 1.4, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(602.2, 5.2, 3.6) };
}

// ---- SET 5: ELİZA ETKİSİ — BEYİN & YAPAY EMPATİ GALERİSİ (x = 800) — [sighs] + "Bakın, mesele..."
function buildElizaEffectHall() {
  const g = new THREE.Group(); g.position.x = 800;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: terrazzoFloorTex({ c1: '#edf0fa', c2: '#d2daf0', line: '#9eaccb', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: empathyHallWallTex({ rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: empathyHallWallTex({ upper: '#c8d2ec', dado: '#3e5282', rep: [4, 1] }) }),
    ceilMat:  mat('#eff2fc'),
  });

  // Solda soğuk, duygusuz 3B Makine / Ekran Monoliti (üstte sıcak kartlara bol boşluk!)
  const machGrp = new THREE.Group();
  machGrp.position.set(-1.02, 1.24, -1.96);
  const mPed = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.58), mat('#4c607c'));
  mPed.position.y = -0.90; machGrp.add(mPed);
  const mBox = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.06, 0.52), mat('#6c82a0'));
  machGrp.add(mBox);
  const mScreen = makeCanvasBoard(0.84, 0.84, 360, 360);
  mScreen.mesh.position.z = 0.28;
  machGrp.add(mScreen.mesh);
  g.add(machGrp);
  dyn.empathyScreen = mScreen;
  dyn.empathyScreenKey = -1;

  // Makinenin etrafında sıcak kelimeler gelince açılan 3 altın-mercan "RUH / EMPATİ" halkası
  dyn.auraRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62 + i * 0.16, 0.030, 10, 36),
      new THREE.MeshBasicMaterial({ color: i === 0 ? '#ffd060' : '#ff7e68', transparent: true, opacity: 0.0 })
    );
    ring.position.set(-1.02, 1.26, -1.62);
    ring.layers.set(1);
    ring.scale.setScalar(0.001);
    g.add(ring);
    dyn.auraRings.push(ring);
  }

  // Sağ-ortada aydınlık 3B Stilize Beyin (parlayan organik küre kümesi — üstteki kartlardan tamamen ayrı!)
  const brainGrp = new THREE.Group();
  brainGrp.position.set(0.42, 1.38, -1.96);
  const bPed = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.40, 0.78, 16), mat('#4c6092'));
  bPed.position.y = -0.98; brainGrp.add(bPed);
  const lobes = [
    [-0.16, 0.07, 0.05, 0.25], [0.16, 0.07, 0.05, 0.25],
    [-0.19, -0.09, -0.04, 0.21], [0.19, -0.09, -0.04, 0.21],
    [0.0, 0.21, 0.02, 0.23], [0.0, -0.05, 0.12, 0.21],
  ];
  for (const [lx, ly, lz, r] of lobes) {
    const lb = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat('#f29c8e'));
    lb.position.set(lx, ly, lz); brainGrp.add(lb);
  }
  const brainHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.022, 10, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.9, 0.8) })
  );
  brainHalo.layers.set(1); brainGrp.add(brainHalo);
  g.add(brainGrp);
  dyn.brainGrp = brainGrp;

  // Beyinden makineye sıcak empati ışık köprüsü
  dyn.empathyBeam = beam(g, V(0.20, 1.38, -1.92), V(-0.84, 1.28, -1.92), { r0: 0.09, r1: 0.30, color: '#ffd268', strength: 0.34 });

  // Sıcak kelimeler: tüm 3B objelerden önde (z = -1.24..-1.12) ve yüksekte (y = 2.10..2.78), farklı Z derinlikleriyle sıfır kesişim & sıfır Z-titreme!
  const warmTexts = ['"Buradayım"', '"Anlıyorum"', '♥ Empati'];
  dyn.warmCards = warmTexts.map((txt, i) => {
    const card = makeBadgeCard(txt, {
      w: 0.90, h: 0.27,
      bg: i === 2 ? '#c64c44' : '#244064',
      border: '#ffd064', fg: '#ffffff', size: 26,
    });
    card.position.set(-0.28, 2.08 + i * 0.34, -1.24 + i * 0.06);
    card.scale.setScalar(0.001);
    g.add(card);
    return card;
  });

  // Üstte "ELİZA ETKİSİ" altın rozet (overlay etiketinin altında bol nefes boşluğuyla, ayrı Z!)
  const effectBadge = makeBadgeCard('ELİZA ETKİSİ', { w: 1.44, h: 0.38, bg: '#20325c', border: '#f6c858', fg: '#ffd66a', size: 34 });
  effectBadge.position.set(-0.28, 2.52, -1.36);
  effectBadge.scale.setScalar(0.001);
  g.add(effectBadge);
  dyn.effectBadge = effectBadge;

  lampFixture(g, -1.55, 4.78, -0.7, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });
  lampFixture(g,  1.55, 4.78, -0.7, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });

  g.add(new THREE.HemisphereLight('#d2e2fc', '#60709a', 1.26));
  const key = new THREE.SpotLight('#ffdfa0', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(802.2, 5.2, 3.6); key.target.position.set(800, 1.4, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(802.2, 5.2, 3.6) };
}

function drawEmpathyScreen(warmth) {
  const { ctx, tex } = dyn.empathyScreen;
  // warmth 0 -> soğuk mekanik 0101; warmth 1 -> sıcak parlayan gülümseyen kalp yanılsaması!
  ctx.fillStyle = warmth < 0.5 ? '#1c2c40' : '#2c2238';
  ctx.fillRect(0, 0, 360, 360);
  ctx.strokeStyle = warmth < 0.5 ? '#6696c4' : '#ffba5a';
  ctx.lineWidth = 10; ctx.strokeRect(12, 12, 336, 336);

  if (warmth < 0.45) {
    ctx.fillStyle = '#78a8d8'; ctx.font = '900 32px monospace'; ctx.textAlign = 'center';
    ctx.fillText('01001010', 180, 106);
    ctx.fillText('10110001', 180, 154);
    ctx.fillStyle = '#a8c2dc'; ctx.font = '900 28px "Segoe UI Black", sans-serif';
    ctx.fillText('DUYGU: YOK', 180, 236);
    ctx.fillText('BİLİNÇ: 0', 180, 282);
  } else {
    // Sıcak radyal parıltı + sevimli gülümseyen yapay empati yüzü + kalp
    const gr = ctx.createRadialGradient(180, 175, 20, 180, 175, 145);
    gr.addColorStop(0, '#ffe494'); gr.addColorStop(0.6, '#f48668'); gr.addColorStop(1, 'rgba(44,34,56,0)');
    ctx.fillStyle = gr; ctx.fillRect(20, 20, 320, 320);
    // Kalp simgesi
    ctx.fillStyle = '#fff8ee';
    ctx.beginPath();
    ctx.moveTo(180, 244);
    ctx.bezierCurveTo(100, 192, 92, 114, 144, 106);
    ctx.bezierCurveTo(166, 102, 180, 122, 180, 134);
    ctx.bezierCurveTo(180, 122, 194, 102, 216, 106);
    ctx.bezierCurveTo(268, 114, 260, 192, 180, 244);
    ctx.fill();
    ctx.fillStyle = '#ffe88a'; ctx.font = '900 28px "Segoe UI Black", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('"RUH" YANILSAMASI', 180, 310);
  }
  tex.needsUpdate = true;
}

// ---- SET 6: GÜNÜMÜZ AYDINLIK ODA / MODERN YAPAY ZEKÂ SOHBETİ (x = 1000) — [curious] "Peki sen hiç..."
function buildModernRoom() {
  const g = new THREE.Group(); g.position.x = 1000;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: oakParquetTex({ c1: '#e0c29a', c2: '#d0ae82', line: '#a48058', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: modernRoomWallTex({ rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: modernRoomWallTex({ upper: '#d8e2d6', dado: '#467068', rep: [4, 1] }) }),
    ceilMat:  mat('#f2f5f0'),
  });

  addWindow(g, 2.25, 2.74, -6.88, { w: 2.1, h: 2.45, tex: campusWindowTex({ top: '#589be2', mid: '#f2c48c', bot: '#ffe8bc', bldg: '#6c809c' }) });

  // Modern yuvarlak ahşap kafe/oda masası (sağ-ortada, sol karakterden tamamen ayrı — sıfır kesişim!)
  const mTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 24), mat('#b6865c'));
  mTop.position.set(0.04, 0.74, -1.96); g.add(mTop);
  const mLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 0.74, 14), mat('#564030'));
  mLeg.position.set(0.04, 0.37, -1.96); g.add(mLeg);

  // Masa üst yüzeyine (y = 0.78) tam oturan 3B standlı markasız modern telefon (masanın içine 1 mm bile girmez!)
  const phoneGrp = new THREE.Group();
  phoneGrp.position.set(0.04, 0.78, -1.90);
  phoneGrp.rotation.y = -0.22;
  const pStand = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.05, 0.22), mat('#465870'));
  pStand.position.y = 0.025; phoneGrp.add(pStand);
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.96, 0.07), mat('#2c3c52'));
  pBody.position.y = 0.05 + 0.48; phoneGrp.add(pBody);
  const pScr = makeCanvasBoard(0.52, 0.84, 320, 560);
  const pc = pScr.ctx;
  pc.fillStyle = '#1c2b42'; pc.fillRect(0, 0, 320, 560);
  // Başlık çubuğu (markasız "YAPAY ZEKÂ")
  pc.fillStyle = '#2d4666'; pc.fillRect(0, 0, 320, 74);
  pc.fillStyle = '#7ef0c4'; pc.font = '900 24px "Segoe UI Black", sans-serif'; pc.textAlign = 'center';
  pc.fillText('● YAPAY ZEKÂ', 160, 46);
  // Sohbet balonları
  pc.fillStyle = '#e8825e'; pc.beginPath(); pc.roundRect(74, 110, 224, 92, 18); pc.fill();
  pc.fillStyle = '#ffffff'; pc.font = '800 22px "Segoe UI", sans-serif'; pc.textAlign = 'left';
  pc.fillText('Bugün çok', 92, 148); pc.fillText('yoruldum...', 92, 180);

  pc.fillStyle = '#38767e'; pc.beginPath(); pc.roundRect(22, 232, 232, 116, 18); pc.fill();
  pc.fillStyle = '#fff8dc';
  pc.fillText('Seni anlıyorum,', 38, 272); pc.fillText('her zaman', 38, 304); pc.fillText('yanındayım ♥', 38, 336);

  pc.fillStyle = '#e8825e'; pc.beginPath(); pc.roundRect(88, 382, 210, 82, 18); pc.fill();
  pc.fillStyle = '#ffffff';
  pc.fillText('İyi ki varsın!', 108, 430);
  pScr.tex.needsUpdate = true;
  pScr.mesh.position.set(0, 0.53, 0.045);
  phoneGrp.add(pScr.mesh);
  g.add(phoneGrp);
  dyn.modernPhone = phoneGrp;

  // "Milyonlarca insan" kartları: dikeyde tam ayrık (h=0.28, adım=0.35 -> 7cm boşluk!) + her biri ayrı Z düzleminde -> SIFIR Z-fighting titreme!
  const floats = [
    { t: '♥ "Beni anlıyor"', x: -0.46, y: 1.98, z: -1.36, bg: '#c85044' },
    { t: '💬 "İçimi döktüm"', x:  0.22, y: 2.33, z: -1.26, bg: '#2c6874' },
    { t: 'MİLYONLARCA İNSAN', x: -0.14, y: 2.68, z: -1.16, bg: '#22385c' },
  ];
  dyn.modernBubbles = floats.map(f => {
    const b = makeBadgeCard(f.t, { w: 1.36, h: 0.28, bg: f.bg, border: '#ffd268', fg: '#ffffff', size: 25 });
    b.position.set(f.x, f.y, f.z);
    b.scale.setScalar(0.001);
    g.add(b);
    return b;
  });

  // Arkada dekoratif saksı bitki
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 14), mat('#d88052'));
  pot.position.set(-1.72, 0.18, -2.30); g.add(pot);
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mat('#569a6c'));
  leaf.position.set(-1.72, 0.66, -2.30); g.add(leaf);

  lampFixture(g, -1.45, 4.78, -0.7, { intensity: 6.2, range: 16, shadeCol: '#ecc058' });
  lampFixture(g,  1.45, 4.78, -0.7, { intensity: 6.2, range: 16, shadeCol: '#ecc058' });

  g.add(new THREE.HemisphereLight('#d6ece8', '#5e767c', 1.26));
  const key = new THREE.SpotLight('#ffe2a6', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(1002.2, 5.2, 3.6); key.target.position.set(1000, 1.4, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(1002.2, 5.2, 3.6) };
}

// ---------------------------------------------------------------- KELİME YARDIMCISI
function wordTimes(words) {
  const norm = s => s.toLocaleLowerCase('tr-TR').replace(/^["'“”]+|["'“”.,:;!?]+$/g, '');
  return (word, n = 1) => {
    const tgt = norm(word);
    let k = 0;
    for (const w of words) {
      if (norm(w.word) === tgt && ++k === n) return w.start;
    }
    return 0;
  };
}

// ---------------------------------------------------------------- SETUP
let T = {};
export function setup(ctx) {
  C = ctx;
  W = wordTimes(ctx.words);
  DUR = 47.53;

  sets.mitLab          = buildMitLab();
  sets.weizenbaumStudy = buildWeizenbaumStudy();
  sets.mirrorMachine   = buildMirrorMachine();
  sets.secretaryOffice = buildSecretaryOffice();
  sets.elizaEffectHall = buildElizaEffectHall();
  sets.modernRoom      = buildModernRoom();

  for (const st of Object.values(sets)) ctx.scene.add(st.g);
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  // Tüm zamanlamaları gerçek ses kelime saatlerine bağla!
  T = {
    sirlarini:  W('sırlarını', 1),
    hem:        W('Hem', 1),
    koda:       W('koda', 1),
    mit:        W('MIT', 1),
    eliza1:     W('ELIZA', 1),
    program2:   W('Program', 2),
    uzgunum:    W('Üzgünüm', 1),
    neden:      W('Neden', 1),
    hepsi:      W('Hepsi', 1),
    buydu:      W('buydu', 1),
    ama:        W('Ama', 1),
    kodu:       W('Kodu', 1),
    sonra2:     W('Sonra', 2),
    odadan:     W('Odadan', 1),
    dedi:       W('dedi', 1),
    bakin:      W('Bakın', 1),
    beynimizin: W('beynimizin', 1),
    psikoloji:  W('Psikolojide', 1),
    eliza2:     W('ELIZA', 2),
    makinenin:  W('Makinenin', 1),
    sicak:      W('sıcak', 1),
    ruh:        W('ruh', 1),
    peki:       W('Peki', 1),
    bugun:      W('Bugün', 1),
    milyon:     W('milyonlarca', 1),
    degisen:    W('değişen', 1),
    cunku:      W('çünkü', 1),
  };

  cp = new CamPath([
    // 1. 1966 AYDINLIK MIT LABORATUVARI — HOOK (0.00s REFERANS LOOP KADRAJI!)
    { t: 0.00,                pos: [-0.08, 1.58, 5.34],    look: [-0.14, 1.44, -1.62],   fov: 47, creep: 0.18, drift: 0.04 },
    { t: T.hem - 0.06,        pos: [-0.30, 1.54, 4.78],    look: [-0.12, 1.38, -1.78],   fov: 44, move: 'glide', dur: 0.78, creep: 0.20 },

    // 2. PROFESÖR WEIZENBAUM'UN 1966 ÇALIŞMA ODASI — "MIT profesörü..."
    { t: T.mit - 0.04,        pos: [199.64, 1.60, 5.36],   look: [199.94, 1.52, -1.75],  fov: 47, move: 'whip',  dur: 0.52, creep: 0.16, drift: 0.04 },
    { t: T.eliza1 - 0.08,     pos: [200.22, 1.66, 4.98],   look: [199.96, 1.66, -1.96],  fov: 45, move: 'glide', dur: 0.85, creep: 0.18 },

    // 3. DİYALOG ÇEVİRME MEKANİZMASI — "Program akıllı değildi..." + [chuckles]
    { t: T.program2 - 0.04,   pos: [399.68, 1.60, 5.36],   look: [399.90, 1.52, -1.62],  fov: 47, move: 'whip',  dur: 0.52, creep: 0.16, drift: 0.04 },
    { t: T.uzgunum - 0.10,    pos: [400.06, 1.62, 5.24],   look: [399.90, 1.56, -1.62],  fov: 46, move: 'glide', dur: 0.85, creep: 0.14 },

    // 4. GÜNEŞLİ 1966 SEKRETER OFİSİ — DORUK + [whispers] "Odadan çıkar mısınız?"
    // ([chuckles] gülüşü 18.18..18.74s Set 3'te tam net görünsün diye whip T.ama+0.24'e oturur!)
    { t: T.ama + 0.24,        pos: [599.66, 1.60, 5.38],   look: [599.96, 1.48, -1.68],  fov: 48, move: 'whip',  dur: 0.48, creep: 0.16, drift: 0.04 },
    { t: T.sonra2 - 0.08,     pos: [599.98, 1.62, 5.14],   look: [599.92, 1.52, -1.66],  fov: 46, move: 'glide', dur: 0.85, creep: 0.15 },

    // 5. ELİZA ETKİSİ — BEYİN & YAPAY EMPATİ GALERİSİ — [sighs] + "Bakın, mesele..."
    // (Fısıltı + "dedi." biter bitmez Set 5'e geçer, [sighs] iç çekmesi Set 5'te tam net görünür!)
    { t: T.bakin - 0.30,      pos: [799.66, 1.60, 5.34],   look: [799.94, 1.52, -1.66],  fov: 47, move: 'whip',  dur: 0.48, creep: 0.16, drift: 0.04 },
    { t: T.psikoloji - 0.08,  pos: [800.12, 1.62, 5.06],   look: [799.88, 1.56, -1.66],  fov: 46, move: 'glide', dur: 0.90, creep: 0.15 },
    { t: T.sicak - 0.10,      pos: [799.98, 1.60, 5.10],   look: [799.78, 1.54, -1.66],  fov: 46, move: 'glide', dur: 0.85, creep: 0.14 },

    // 6. GÜNÜMÜZ AYDINLIK ODA — [curious] "Peki sen hiç yapay zekâya..."
    { t: T.peki - 0.04,       pos: [999.68, 1.60, 5.32],   look: [999.94, 1.50, -1.64],  fov: 47, move: 'whip',  dur: 0.52, creep: 0.16, drift: 0.04 },
    { t: T.bugun - 0.08,      pos: [1000.16, 1.62, 4.96],  look: [999.92, 1.56, -1.64],  fov: 45, move: 'glide', dur: 0.85, creep: 0.16 },

    // 7. LOOP DÖNÜŞÜ -> 1966 MIT LABORATUVARI (0.00s KADRAJI İLE BİREBİR AYNI!)
    { t: T.degisen - 0.04,    pos: [-0.08, 1.58, 5.34],    look: [-0.14, 1.44, -1.62],   fov: 47, move: 'whip',  dur: 0.50, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.18, drift: 0.05 });

  // Darbe sarsıntıları (kick)
  cp.kick(0.05, 0.65);
  cp.kick(T.eliza1 + 0.04, 0.60);
  cp.kick(T.hepsi + 0.04, 0.75);
  cp.kick(T.odadan + 0.04, 0.85);
  cp.kick(T.eliza2 + 0.04, 0.70);

  // Olaya bağlı SFX işaretleri (audio/mix.py için)
  CUES.length = 0;
  CUES.push(
    { t: 0.04,             type: 'tape_whir',  dur: 0.55 }, // 1966 terminal + makara açılış
    { t: T.hem - 0.06,     type: 'teletype',   dur: 0.90 }, // Kod satırları tıkırtısı
    { t: T.mit - 0.34,     type: 'whoosh',     dur: 0.48 }, // MIT Lab -> Weizenbaum Odası
    { t: T.eliza1 - 0.06,  type: 'pop_badge',  dur: 0.34 }, // ELIZA rozeti
    { t: T.program2 - 0.34,type: 'whoosh',     dur: 0.48 }, // Weizenbaum -> Diyalog Makinesi
    { t: T.uzgunum - 0.04, type: 'pop_badge',  dur: 0.30 }, // "Üzgünüm" balonu
    { t: T.neden - 0.08,   type: 'gear_flip',  dur: 0.62 }, // Dişliler -> "Neden üzgünsün?"
    { t: T.hepsi - 0.04,   type: 'shock_hit',  dur: 0.38 }, // "Hepsi buydu!"
    { t: T.ama - 0.14,     type: 'whoosh',     dur: 0.48 }, // Diyalog -> Sekreter Ofisi
    { t: T.kodu + 0.10,    type: 'teletype',   dur: 1.00 }, // Sekreter yazışıyor
    { t: T.odadan - 0.08,  type: 'shock_hit',  dur: 0.52 }, // Kapı işareti + şok!
    { t: T.bakin - 0.68,   type: 'whoosh',     dur: 0.48 }, // Ofis -> ELIZA Etkisi Galerisi
    { t: T.eliza2 - 0.06,  type: 'pop_badge',  dur: 0.36 }, // ELIZA ETKİSİ rozeti
    { t: T.sicak - 0.06,   type: 'warm_aura',  dur: 1.10 }, // Sıcak kelimeler -> ruh yükleme
    { t: T.peki - 0.34,    type: 'whoosh',     dur: 0.48 }, // Galeri -> Günümüz Odası
    { t: T.peki + 0.18,    type: 'chat_ping',  dur: 0.40 }, // Modern AI mesaj bildirimi
    { t: T.milyon - 0.04,  type: 'pop_badge',  dur: 0.34 }, // Milyonlarca insan balonları
    { t: T.degisen - 0.34, type: 'whoosh',     dur: 0.48 }, // Günümüz -> 1966 MIT Lab loop whip!
  );
}

// ---------------------------------------------------------------- FRAME
function activeSetName(camX) {
  let best = 'mitLab', bestD = 1e9;
  for (const [name, st] of Object.entries(sets)) {
    const d = Math.abs(camX - st.g.position.x);
    if (d < bestD) { bestD = d; best = name; }
  }
  return best;
}

export function frame(t, { cam, env }) {
  const s = cp.apply(cam, t);

  // Gerçek ses vokal efekt haritasına bağlı MİKRO KAMERA YAKLAŞMASI (§4.6 — kesmesiz/zıplamasız!)
  const curious1K = bell(t, 0.06,            T.sirlarini + 0.70, 0.24); // [curious] Hook açılışı
  const chuckleK  = bell(t, T.buydu + 0.28,  T.ama + 0.38,       0.18); // [chuckles] Gerçek hafif gülme/kıkırdama!
  const whisperK  = bell(t, T.sonra2 - 0.08, T.dedi + 0.16,      0.24); // [whispers] "Sonra dönüp profesöre..." GERÇEK FISILTI!
  const sighK     = bell(t, T.dedi + 0.30,   T.bakin + 0.56,     0.20); // [sighs] DERİN İÇ ÇEKME!
  const curious2K = bell(t, T.peki - 0.04,   T.bugun - 0.12,     0.22); // [curious] "Peki sen hiç yapay zekâya..."

  const microZoom = curious1K * 1.1 + chuckleK * 2.0 + whisperK * 2.6 + sighK * 2.4 + curious2K * 1.7;
  if (microZoom > 0.01 && s.moving < 0.05) {
    cam.fov = s.fov - microZoom;
    cam.updateProjectionMatrix();
  }

  const active = activeSetName(cam.position.x);
  for (const [name, st] of Object.entries(sets)) st.g.visible = (name === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(env, t, FPS);
  const bk = blinkAt(t, 19, [T.hem, T.mit, T.eliza1, T.program2, T.hepsi, T.ama, T.sonra2, T.bakin, T.eliza2, T.peki, T.degisen], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: 1966 AYDINLIK MIT LABORATUVARI (x = 0) — HOOK & KUSURSUZ LOOP!
  if (active === 'mitLab') {
    const isLoopReturn = t > 35;
    const settleK = isLoopReturn ? S(clamp((t - (DUR - 0.48)) / 0.42, 0, 1)) : 0;
    const codeMode = !isLoopReturn && t >= T.hem - 0.08;

    // Makaralar: loop kapanışında 0.00s açısına (0 rad) yumuşak oturur!
    const reelAng = isLoopReturn ? (1 - settleK) * (t * 2.4) % (Math.PI * 2) : (t * 2.4);
    dyn.labMainframe.reels[0].rotation.z = isLoopReturn ? mix(0.6, 0, settleK) : -reelAng;
    dyn.labMainframe.reels[1].rotation.z = isLoopReturn ? mix(-0.6, 0, settleK) : -reelAng * 1.15;

    // Terminal ekranı güncellenmesi (0.00s ve DUR'da birebir 'hook_0' karesi!)
    const step = isLoopReturn ? 0 : Math.floor(t * 2.4);
    const skey = (codeMode ? 'code_' : 'hook_') + (codeMode ? (step % 6) : (step % 2));
    if (skey !== dyn.labScreenKey) {
      dyn.labScreenKey = skey;
      drawLabScreen(codeMode ? 'code' : 'hook', step);
    }

    // Sır balonu: hook'ta ve loop dönüşünde görünür (0.00s = 1.0, DUR = 1.0), kod bölümünde küçülür
    const secSc = codeMode ? Math.max(0.001, 1 - S(clamp((t - (T.hem - 0.08)) / 0.24, 0, 1))) : 1.0;
    dyn.labSecret.scale.setScalar(secSc);
    dyn.labSecret.position.y = 2.30 + (isLoopReturn ? 0 : Math.sin(t * 2.6) * 0.03 * clamp(t / 0.3, 0, 1));

    // Kod rozeti: sadece 2. cümlede ("Hem de hiçbir şey anlamayan...") açılır; 0.00s ve DUR'da gizli!
    const cbSc = codeMode ? backOut(clamp((t - (T.hem + 0.04)) / 0.32, 0, 1)) : 0.001;
    dyn.labCodeBadge.scale.setScalar(cbSc);

    // Sol-önde 1966 MIT kullanıcısı kadın (masanın tamamen sol-önünde, SIFIR kesişim! 0.00s ve DUR'da birebir aynı poz!)
    const typeW = isLoopReturn ? 0 : Math.sin(t * 11.0) * clamp(t / 0.35, 0, 1);
    cast.mitKullanici.show();
    cast.mitKullanici.place(-1.06, 0.0, -1.36, cam, [1, 1, 1], 0.82, 0);
    cast.mitKullanici.castFrom(keyPos);
    cast.mitKullanici.draw({
      expr: codeMode ? 'focused' : 'smile',
      look: 0.30,
      armL: [20 + typeW * 5, 48],
      armR: [26 - typeW * 6, 56 + typeW * 5],
      blink: isLoopReturn ? 0 : blinkAt(t, 23, [T.hem], FPS),
    });

    // Ön-sağda Sabit Maskot (0.00s ve DUR'da birebir aynı konum, eklem pozu, mimik!)
    const shiftH = (!isLoopReturn) ? S(clamp((t - (T.hem - 0.78)) / 0.78, 0, 1)) : 0;
    const mx = isLoopReturn ? 0.64 : (0.64 - 0.14 * shiftH);
    cast.mascot.show();
    const mg0 = talkGesture(0.0, 0, 7, [2, 1, 5, 3, 0]);
    const mgLive = talkGesture(isLoopReturn ? (t - (T.degisen - 0.1)) : t, mouth, 7, [2, 1, 5, 3, 0]);
    const mg = isLoopReturn ? {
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
    cast.mascot.place(mx, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: codeMode ? 'smug' : 'neutral',
      brow: codeMode ? 0.28 : 0.40,
      look: -0.18,
      ...mg,
      mouth: (t >= DUR - 0.05) ? 0 : mouth,
      blink: (isLoopReturn && t > DUR - 0.35) ? 0 : bk,
    });
  }

  // ---- SET 2: PROFESÖR WEIZENBAUM'UN 1966 ÇALIŞMA ODASI (x = 200)
  if (active === 'weizenbaumStudy') {
    const ePop = t >= T.eliza1 - 0.10 ? backOut(clamp((t - (T.eliza1 - 0.10)) / 0.34, 0, 1)) : 0.001;
    dyn.elizaBadge.scale.setScalar(ePop);

    const write = Math.sin(t * 7.2);
    cast.profesor.show();
    cast.profesor.place(199.98, 0.0, -1.42, cam, [1, 1, 1], 0.86, 0);
    cast.profesor.castFrom(keyPos);
    cast.profesor.draw({
      expr: t >= T.eliza1 ? 'proud' : 'focused',
      look: -0.22,
      armL: [16, -54],
      armR: [24 + write * 6, 58 + write * 6],
      propR: 'clipboard',
      blink: blinkAt(t, 31, [T.eliza1], FPS),
    });

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 11, [1, 2, 5, 3, 0]);
    cast.mascot.place(200.58, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t >= T.eliza1 ? 'smile' : 'neutral',
      brow: t >= T.eliza1 ? 0.22 : 0.14,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 3: DİYALOG ÇEVİRME MEKANİZMASI (x = 400) — "Üzgünüm" -> "Neden üzgünsün?" + [chuckles]
  if (active === 'mirrorMachine') {
    const stopAll = t >= T.hepsi - 0.06;
    const spin = stopAll ? (T.hepsi - 0.06) * 2.2 : t * 2.2;
    dyn.gears[0].rotation.z =  spin;
    dyn.gears[1].rotation.z = -spin * 1.25;
    dyn.gears[2].rotation.z =  spin * 1.35;

    const inU  = t >= T.uzgunum - 0.12 ? backOut(clamp((t - (T.uzgunum - 0.12)) / 0.30, 0, 1)) : 0.001;
    const outU = t >= T.neden - 0.10   ? backOut(clamp((t - (T.neden - 0.10)) / 0.32, 0, 1)) : 0.001;
    const allU = t >= T.hepsi - 0.06   ? backOut(clamp((t - (T.hepsi - 0.06)) / 0.28, 0, 1)) : 0.001;
    dyn.inBubble.scale.setScalar(inU);
    dyn.outBubble.scale.setScalar(outU);
    dyn.allBadge.scale.setScalar(allU);

    // Ön-sağda Maskot — [chuckles] anında GERÇEK gülme mimiği + neşeli omuz hareketi!
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 15, [1, 3, 2, 5, 0]);
    const chuckBob = chuckleK > 0.08 ? Math.sin(t * 24) * 4.5 * chuckleK : 0;
    cast.mascot.place(400.28, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: chuckleK > 0.18 ? 'laugh' : (stopAll ? 'smug' : 'focused'),
      laughMarks: chuckleK > 0.25 ? chuckleK : 0,
      brow: chuckleK > 0.18 ? 0.30 : 0.18,
      look: -0.18,
      ...mg,
      bob: mg.bob + chuckBob,
      mouth: chuckleK > 0.25 ? Math.max(mouth, 0.65) : mouth,
      blink: bk,
    });
  }

  // ---- SET 4: GÜNEŞLİ 1966 SEKRETER OFİSİ (x = 600) — DORUK + [whispers]
  if (active === 'secretaryOffice') {
    const turnK = S(clamp((t - (T.sonra2 - 0.08)) / 0.42, 0, 1));
    const kickK = S(clamp((t - (T.odadan - 0.08)) / 0.65, 0, 1));
    const quoting = t >= T.odadan - 0.06 && t <= T.dedi + 0.05;

    // Ofis kapısı "Odadan çıkar mısınız" ile aralanıyor!
    dyn.officeDoor.rotation.y = mix(0.0, -0.78, kickK);

    // Konuşma balonu
    const lbSc = t >= T.odadan - 0.10 ? backOut(clamp((t - (T.odadan - 0.10)) / 0.28, 0, 1)) : 0.001;
    dyn.leaveBubble.scale.setScalar(lbSc);

    // Sol-ortada 1966 Sekreter: masanın tamamen önünde durur, sıfır kesişim!
    const typeS = Math.sin(t * 10.5) * (1 - turnK);
    const pointWave = Math.sin(t * 6.0) * kickK;
    cast.sekreter.show();
    cast.sekreter.place(599.20, 0.0, -1.44, cam, [1, 1, 1], 0.83, 0);
    cast.sekreter.castFrom(keyPos);
    cast.sekreter.draw({
      expr: kickK > 0.3 ? 'angry' : 'focused',
      look: mix(-0.24, 0.36, turnK),
      mouth: quoting ? mouth : 0,
      armL: [mix(22 + typeS * 6, -12, turnK), mix(52, -84, turnK)],
      armR: [mix(24 - typeS * 6, 36 + pointWave * 8, turnK), mix(54, 78, turnK)], // yan düzlemde sağa (kapıya) işaret!
      lean: mix(-2, 4, kickK),
      blink: blinkAt(t, 41, [T.sonra2, T.odadan], FPS),
    });

    // Sağ-ortada Profesör Weizenbaum: önce izliyor, sonra şoka girip kapıya doğru eklem eklem geri adım atıyor!
    const stepP = Math.sin(t * 8.5) * (kickK > 0.05 && kickK < 0.96 ? 1 : 0);
    const profX = 600 + mix(-0.02, 0.56, kickK);
    cast.profesor.show();
    cast.profesor.place(profX, Math.abs(stepP) * 0.03, -1.78, cam, [1, 1, 1], 0.85, 0);
    cast.profesor.castFrom(keyPos);
    cast.profesor.draw({
      expr: kickK > 0.18 ? 'surprised' : 'neutral',
      look: -0.32,
      armL: [mix(16, 28, kickK), mix(-48, 62, kickK)],
      armR: [mix(18, 28, kickK), mix(-48, 62, kickK)],
      legs: { L: [16 * stepP, 12 * Math.max(0, stepP)], R: [-16 * stepP, 12 * Math.max(0, -stepP)] },
      sweat: kickK > 0.18 ? 0.8 : 0,
      lean: mix(0, -5, kickK),
      blink: blinkAt(t, 47, [T.odadan], FPS),
    });

    // Ön-sağda Maskot — [whispers] anında elleri ağzın yanında GERÇEK FISILTI jesti!
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 19, [2, 1, 4, 3, 0], { whisper: whisperK });
    cast.mascot.place(600.32, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: whisperK > 0.20 ? 'focused' : (chuckleK > 0.18 ? 'laugh' : 'neutral'),
      lid: whisperK > 0.20 ? 0.24 : 0,
      brow: whisperK > 0.20 ? 0.34 : 0.18,
      look: -0.16,
      ...mg,
      mouth: quoting ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 5: ELİZA ETKİSİ — BEYİN & YAPAY EMPATİ GALERİSİ (x = 800) — [sighs] + "Bakın, mesele..."
  if (active === 'elizaEffectHall') {
    // Beyin hafif nefes alarak yüzüyor (üstteki sıcak kartlara asla değmez!)
    dyn.brainGrp.position.y = 1.38 + Math.sin(t * 2.6) * 0.035;
    dyn.brainGrp.rotation.y = Math.sin(t * 1.4) * 0.16;

    // ELİZA ETKİSİ rozeti "ELIZA Etkisi" kelimesinde açılır, sıcak kartlar açılmadan temizce kapanır (sıfır çakışma!)
    const efIn  = t >= T.eliza2 - 0.14 ? backOut(clamp((t - (T.eliza2 - 0.14)) / 0.32, 0, 1)) : 0.001;
    const efOut = t >= T.sicak - 0.36  ? 1 - S(clamp((t - (T.sicak - 0.36)) / 0.24, 0, 1)) : 1;
    dyn.effectBadge.scale.setScalar(Math.max(0.001, efIn * efOut));

    // "birkaç sıcak kelime ona ruh yüklüyor" anında soğuk makine sıcak empati aurasıyla doluyor!
    const warmU = S(clamp((t - (T.sicak - 0.08)) / 0.95, 0, 1));
    const sk = warmU >= 0.45 ? 1 : 0;
    if (sk !== dyn.empathyScreenKey) {
      dyn.empathyScreenKey = sk;
      drawEmpathyScreen(warmU);
    }

    // 3 sıcak kelime kartı art arda köprü üstünde açılır
    for (let i = 0; i < 3; i++) {
      const t0 = T.sicak - 0.06 + i * 0.24;
      const sc = t >= t0 ? backOut(clamp((t - t0) / 0.30, 0, 1)) : 0.001;
      dyn.warmCards[i].scale.setScalar(sc);
    }

    // Sıcak empati aura halkaları genişleyip nabız atar!
    for (let i = 0; i < dyn.auraRings.length; i++) {
      const r = dyn.auraRings[i];
      if (warmU > 0.05) {
        const cyc = ((t - (T.sicak - 0.08)) * 0.95 + i * 0.33) % 1.0;
        r.scale.setScalar(0.55 + cyc * 0.95);
        r.material.opacity = (1 - cyc) * 0.85 * warmU;
      } else {
        r.scale.setScalar(0.001);
        r.material.opacity = 0;
      }
    }

    // Ön-sağda Maskot — [sighs] anında GERÇEK İÇ ÇEKME (gözler hafif kısık, omuzlar düşer)!
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 23, [1, 4, 2, 5, 0], { sigh: sighK });
    cast.mascot.place(800.44, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.18 ? 'worried' : (warmU > 0.4 ? 'smile' : 'focused'),
      lid: sighK > 0.18 ? 0.38 : 0,
      brow: sighK > 0.18 ? 0.08 : 0.24,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 6: GÜNÜMÜZ AYDINLIK ODA (x = 1000) — [curious] "Peki sen hiç yapay zekâya..."
  if (active === 'modernRoom') {
    // Telefon masa üstüne (y = 0.78) standla sabit oturur — masanın içine asla girmez!
    dyn.modernPhone.position.y = 0.78;

    // "milyonlarca insan aynı tuzağa düşüyor" anında yükselen sıcak sohbet kartları (ayrı Z & ayrı Y -> sıfır Z-titreme!)
    for (let i = 0; i < dyn.modernBubbles.length; i++) {
      const t0 = T.bugun - 0.04 + i * 0.30;
      const sc = t >= t0 ? backOut(clamp((t - t0) / 0.30, 0, 1)) : 0.001;
      dyn.modernBubbles[i].scale.setScalar(sc);
    }

    // Sol-önde modern genç karakter (masanın tamamen sol-önünde, SIFIR kesişim!)
    const nod = Math.sin(t * 3.8);
    cast.modernGenc.show();
    cast.modernGenc.place(998.98, 0.0, -1.28, cam, [1, 1, 1], 0.83, 0);
    cast.modernGenc.castFrom(keyPos);
    cast.modernGenc.draw({
      expr: t >= T.bugun ? 'smile' : 'worried',
      look: 0.30,
      armL: [18, 42],
      armR: [24 + nod * 5, 52],
      lean: 3,
      blink: blinkAt(t, 53, [T.bugun], FPS),
    });

    // Ön-sağda Maskot — [curious] meraklı soru mimiği (kaş kalkık, izleyiciye dönük!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 29, [2, 1, 5, 3, 0]);
    cast.mascot.place(1000.54, 0.0, 0.70, cam, [1, 1, 1], 0.80, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: curious2K > 0.20 ? 'neutral' : 'focused',
      brow: curious2K > 0.20 ? 0.46 : 0.22,
      look: curious2K > 0.20 ? -0.05 : -0.18,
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
function pill(g, text, x, y, W, enter, exit, { bg = 'rgba(20, 40, 56, 0.90)', fg = '#ffffff', accent = '#f2c454', size = 34 } = {}) {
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

  // Üst başlık ve konu etiketleri: ekran yüksekliğinin %17.8 bandında (§7.1)
  // 0.00s ve DUR'da görünmez (kusursuz görsel loop!)
  const topY = height * 0.178;
  pill(g, '1966 MIT DENEYİ · ELIZA', width / 2, topY, width, ent(0.12, 0.26), ext(T.mit - 0.34), {
    bg: 'rgba(18, 44, 48, 0.90)', accent: '#6cf2b4', size: 34,
  });
  pill(g, 'JOSEPH WEIZENBAUM · 1966', width / 2, topY, width, ent(T.mit + 0.12), ext(T.program2 - 0.34), {
    accent: '#f2c454', size: 31,
  });
  pill(g, 'BASİT SORU MEKANİZMASI', width / 2, topY, width, ent(T.program2 + 0.12), ext(T.ama - 0.08), {
    accent: '#5ad8b0', size: 31,
  });
  pill(g, 'SEKRETERİ ŞOKE EDEN AN', width / 2, topY, width, ent(T.ama + 0.36), ext(T.bakin - 0.66), {
    accent: '#ef6a5e', size: 31,
  });
  pill(g, 'ELİZA ETKİSİ · YAPAY EMPATİ', width / 2, topY, width, ent(T.bakin - 0.10), ext(T.peki - 0.34), {
    accent: '#f4c658', size: 31,
  });
  pill(g, 'GÜNÜMÜZDE YAPAY ZEKÂ', width / 2, topY, width, ent(T.peki + 0.12), ext(T.degisen - 0.34), {
    accent: '#70e2ba', size: 31,
  });

  // Kapanış CTA metni: son 3 sn içinde hafif ve kısa; 0.00s'ye bağlanmadan temizce söner (§3 & §7.1)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.25, 0.35), ext(DUR - 0.36, 0.28), {
    bg: 'rgba(18, 42, 48, 0.84)', accent: '#f2c454', size: 28,
  });

  // @bakinmesele filigranı: düşük opaklık (%20), kapalı Lissajous döngüsü (t=0 ve t=DUR'da aynı nokta!)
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
