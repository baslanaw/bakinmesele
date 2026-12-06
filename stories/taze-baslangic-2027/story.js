// taze-baslangic-2027 — Taze Başlangıç Etkisi & Sahte Umut Sendromu (31 Aralık -> 2027 Yılbaşı Özel, 59 sn)
// MASTER-KURALLAR.md tam uyumlu + Kullanıcı Yılbaşı Özel istisnaları (59 sn hedefi + yılbaşı temalı maskot ve tüm mekânlar):
//   - 6 yepyeni, aydınlık ve 360° tam kapalı YILBAŞI 2027 3B mekânı (whip pan & reverse whip-in'de sıfır siyah boşluk)
//   - Yılbaşı özel maskot (Noel Baba şapkalı, kırmızı-altın kravatlı, çobanpüskülü rozetli + kutlamada parti düdüğü üfleme)
//   - 4 yeni özgün yan karakter (Kerem, Elif, Selin, Mert + 2026/2027 Kerem dönüşümü) — hepsi yılbaşı kıyafet/şapka/taçlı
//   - Eklem eklem dans (4 ayrı stil), gerçek oturma (seated:true), balon şişip patlama, 17 Ocak kule yıkımı & faintAt düşüşü, kış yürüyüşü
//   - 0.00s açılış karesi ile DUR son karesi piksel piksel aynı (kusursuz loop)
import * as THREE from 'three';
import { woodTex } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { danceMove, talkGesture, faintAt } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'taze-baslangic-2027';
export const FPS = 30;
export let DUR = 58.85;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bell = (t, a, b, r = 0.22) => clamp((t - a) / r, 0, 1) * clamp((b - t) / r, 0, 1);
const V = (...a) => new THREE.Vector3(...a);

// ---------------------------------------------------------------- YILBAŞI 2027 ÖZGÜN DOKULAR
function terraceFloorTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#384e78'; g.fillRect(0, 0, 512, 512);
  // Karo taşlar + ince altın yılbaşı derzleri
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? '#445e8e' : '#3a5280';
      g.fillRect(x * 128 + 4, y * 128 + 4, 120, 120);
      g.strokeStyle = '#6886b6'; g.lineWidth = 3;
      g.strokeRect(x * 128 + 6, y * 128 + 6, 116, 116);
    }
  }
  // Köşe altın yıldız kakmaları
  g.fillStyle = '#e8c468';
  for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) {
    g.beginPath(); g.arc(x * 128, y * 128, 7, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 6);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function festiveSkyWallTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  // Aydınlık, canlı safir-gece yılbaşı gökyüzü (asla karanlık/boğuk değil!)
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, '#223874');
  gr.addColorStop(0.55, '#34549c');
  gr.addColorStop(0.86, '#5878be');
  gr.addColorStop(1.0, '#7c94ce');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  // Parlak yıldızlar & kar ışıltıları
  for (let i = 0; i < 140; i++) {
    const x = (i * 197 + 43) % 1024, y = (i * 97 + 19) % 340;
    const r = (i % 7 === 0) ? 3.5 : 1.8;
    g.fillStyle = i % 3 === 0 ? '#ffe89c' : '#f4f8ff';
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // Uzak yılbaşı şehir silueti + sıcak ışıklı pencereler + karlı çatılar
  for (let i = 0; i < 16; i++) {
    const x = i * 64, bw = 58, bh = 82 + ((i * 37) % 86);
    g.fillStyle = i % 2 === 0 ? '#2b4076' : '#354e8c';
    g.fillRect(x + 3, 512 - bh, bw, bh);
    // Karlı çatı şeridi
    g.fillStyle = '#e8f2ff';
    g.fillRect(x + 2, 512 - bh - 5, bw + 2, 7);
    // Sıcak yılbaşı pencereleri
    g.fillStyle = '#ffd670';
    for (let wy = 512 - bh + 14; wy < 496; wy += 20) {
      for (let wx = x + 11; wx < x + bw - 8; wx += 16) {
        if ((wx + wy + i) % 3 !== 0) g.fillRect(wx, wy, 9, 11);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(2, 1);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function festiveWallTex({ upper = '#c6dff0', dado = '#4a7a96', trim = '#ecc258', panel = '#a4c6de', motif = 'star', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  // Zarif duvar panoları + küçük yılbaşı kar/yıldız deseni
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 22; x < 512; x += 128) {
    g.strokeRect(x, 36, 98, 250);
    if (motif === 'star') {
      const sx = x + 49, sy = 154;
      g.strokeStyle = trim; g.lineWidth = 2.6;
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 4;
        g.beginPath(); g.moveTo(sx - Math.cos(a) * 18, sy - Math.sin(a) * 18);
        g.lineTo(sx + Math.cos(a) * 18, sy + Math.sin(a) * 18); g.stroke();
      }
      g.strokeStyle = panel; g.lineWidth = 4;
    }
  }
  g.fillStyle = trim; g.fillRect(0, 322, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 336, 512, 176);
  g.strokeStyle = 'rgba(20,34,54,0.18)'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 336); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function winterWindowTex({ night = false } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (night) {
    gr.addColorStop(0.0, '#243c78'); gr.addColorStop(0.6, '#3e62ac'); gr.addColorStop(1.0, '#7294d4');
  } else {
    gr.addColorStop(0.0, '#6ab2f0'); gr.addColorStop(0.55, '#b6e0fc'); gr.addColorStop(1.0, '#f4f8ff');
  }
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // Karlı çam tepeleri + ışıklı yılbaşı evleri
  g.fillStyle = night ? '#2e487a' : '#7ba6cc';
  g.beginPath(); g.moveTo(0, 390); g.quadraticCurveTo(140, 330, 270, 385); g.quadraticCurveTo(400, 340, 512, 378); g.lineTo(512, 512); g.lineTo(0, 512); g.closePath(); g.fill();
  g.fillStyle = '#eef6ff';
  g.beginPath(); g.moveTo(0, 425); g.quadraticCurveTo(256, 390, 512, 425); g.lineTo(512, 512); g.lineTo(0, 512); g.closePath(); g.fill();
  // Kar taneleri
  g.fillStyle = 'rgba(255,255,255,0.88)';
  for (let i = 0; i < 42; i++) {
    g.beginPath(); g.arc((i * 83 + 27) % 496 + 8, (i * 59 + 17) % 430 + 12, 4 + (i % 3) * 2, 0, Math.PI * 2); g.fill();
  }
  // Pencere ahşap bölme + üst yılbaşı ışık teli
  g.strokeStyle = '#f6f2e8'; g.lineWidth = 14;
  g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 230); g.lineTo(512, 230); g.stroke();
  const cols = ['#ffda58', '#ff5464', '#58e2d4', '#ffda58'];
  for (let i = 0; i < 9; i++) {
    const bx = 34 + i * 56, by = 30 + Math.sin(i * 0.8) * 14;
    g.fillStyle = cols[i % cols.length];
    g.beginPath(); g.arc(bx, by, 9, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function winterOutdoorSkyTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  // Parlak, ferah 2027 kış sabahı gökyüzü (pencere çerçevesi yok — gerçek dış mekân ufku!)
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, '#5ea6ec');
  gr.addColorStop(0.48, '#a6d8fc');
  gr.addColorStop(0.82, '#e8f4ff');
  gr.addColorStop(1.0, '#fff4dc');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  // Yumuşak kış bulutları
  g.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, rx, ry] of [[180, 110, 110, 30], [520, 88, 130, 34], [840, 132, 95, 26], [360, 168, 84, 22]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  // Uzak karlı tepeler ve kış çam siluetleri
  g.fillStyle = '#8cb4dc';
  g.beginPath(); g.moveTo(0, 370); g.quadraticCurveTo(220, 300, 480, 355); g.quadraticCurveTo(760, 295, 1024, 360); g.lineTo(1024, 512); g.lineTo(0, 512); g.closePath(); g.fill();
  g.fillStyle = '#e6f2ff';
  g.beginPath(); g.moveTo(0, 415); g.quadraticCurveTo(320, 375, 640, 410); g.quadraticCurveTo(860, 385, 1024, 415); g.lineTo(1024, 512); g.lineTo(0, 512); g.closePath(); g.fill();
  // Uzak yılbaşı çamları
  g.fillStyle = '#387e64';
  for (let i = 0; i < 18; i++) {
    const x = 30 + i * 56, h = 42 + (i % 3) * 18;
    g.beginPath(); g.moveTo(x, 422 - h); g.lineTo(x - 16, 422); g.lineTo(x + 16, 422); g.closePath(); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function gymFloorTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#d6b488'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    g.fillStyle = (y / 32) % 2 === 0 ? '#deb98c' : '#cea676';
    g.fillRect(0, y, 512, 30);
    g.strokeStyle = '#b48a5c'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }
  // Spor salonu saha çizgisi (canlı turkuaz-beyaz)
  g.fillStyle = '#4a8ea4'; g.fillRect(0, 240, 512, 16);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 5);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function winterBoulevardTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  // Açık taş kaldırım + kenarlarda temiz kar bandı
  g.fillStyle = '#b2c4da'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#8aa0bc'; g.lineWidth = 3;
  for (let y = 0; y < 512; y += 64) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    const off = ((y / 64) % 2) * 48;
    for (let x = off; x < 512; x += 96) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
  }
  // Kenar kar bordürleri
  g.fillStyle = '#eef6ff'; g.fillRect(0, 0, 52, 512); g.fillRect(460, 0, 52, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 6);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- YILBAŞI 2027 KARAKTER KADROSU (§4.2, §4.7 + Yılbaşı Özel!)
export const LOOK = {
  // 0. Yılbaşı Özel Maskot: Referans @bakinmesele maskotu + Noel Baba şapkası, kırmızı-altın kravat, çobanpüskülü rozet!
  mascot: { ...MASCOT_LOOK, newYearSpecial: true },

  // 1. Kerem (Erkek Baş Kahraman — kıvırcık saç, çeneyi tamamen saran kısa sakal 0.56h, hardal yılbaşı kazağı, yeşil atkı, parti şapkası)
  kerem: {
    body: 'coat', cloth: '#d48c32', clothDark: '#9a5f18', sleeve: '#d48c32', shirt: '#fffaf0',
    buttons: '#4e3218', pocket: true, hose: '#2f445c',
    hairStyle: 'curly', hairColor: '#3e281c', beard: '#3a2418', beardLen: 0.56,
    hat: 'party', hatColor: '#268a9c', hatStripe: '#f8d24c', hatTilt: -0.14,
    acc: ['scarf'], scarf: '#248258',
    shoe: '#261e1c', height: 1.68, headW: 266, headH: 248, neutralShadow: true,
  },

  // 2. Elif (Kadın — uzun örgü saç, kırmızı kurdele, kirpik+allık, kırmızı yılbaşı elbisesi, inci kolye, altın yıldızlı yılbaşı tacı)
  elif: {
    body: 'dress', cloth: '#cc3242', clothDark: '#921c2a', bodice: '#a82232', chemise: '#fff8ee',
    sleeve: '#cc3242', hem: '#f6d468',
    hairStyle: 'braid', hairColor: '#563222', ribbon: '#f4c84c',
    hat: 'tiara',
    lashes: true, blush: true, earring: '#f6d058', acc: ['necklace'], beadColor: '#fff6de',
    shoe: '#2e1c22', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 3. Selin (Kadın — şık topuz saç, zümrüt yılbaşı elbisesi, krem şal, kırmızı-altın yılbaşı parti şapkası)
  selin: {
    body: 'dress', cloth: '#28827a', clothDark: '#1a5a54', bodice: '#1e6862', chemise: '#fcf6ea',
    sleeve: '#28827a', hem: '#f4c852',
    hairStyle: 'bun', hairColor: '#2a202a',
    hat: 'party', hatColor: '#d43448', hatStripe: '#ffe066', hatTilt: 0.14,
    lashes: true, blush: true, earring: '#f6d260', acc: ['shawl'], shawl: '#f4ead8',
    shoe: '#262028', height: 1.59, headW: 254, headH: 240, neutralShadow: true,
  },

  // 4. Mert (Erkek — kısa kumral saç, yuvarlak gözlük, ince bıyık, lacivert hırka, kırmızı yılbaşı papyonu, Noel Baba şapkası)
  mert: {
    body: 'coat', cloth: '#385c86', clothDark: '#243c5a', sleeve: '#385c86', shirt: '#ffffff',
    bowtie: '#d63244', buttons: '#f2c858', pocket: true, hose: '#24344c',
    hairStyle: 'short', hairColor: '#5c402a', mustache: '#4c3220', glasses: '#26202c',
    hat: 'santa', hatColor: '#d63242',
    shoe: '#201e26', height: 1.69, headW: 264, headH: 246, neutralShadow: true,
  },

  // 5. Kerem 2026 "Eski Ben" (Mekân 3 Sol — aynı Kerem, şapkasız, soluk gri-mavi ev kazağı)
  keremEski: {
    body: 'coat', cloth: '#6a7e98', clothDark: '#48586e', sleeve: '#6a7e98', shirt: '#eef2f8',
    hose: '#384658',
    hairStyle: 'curly', hairColor: '#3e281c', beard: '#3a2418', beardLen: 0.56,
    shoe: '#282a34', height: 1.66, headW: 264, headH: 246, neutralShadow: true,
  },

  // 6. Kerem 2027 "Yepyeni Ben" (Mekân 3 Sağ — zümrüt-altın spor/zafer kıyafeti, kırmızı yılbaşı saç bandı)
  keremYeni: {
    body: 'coat', cloth: '#24946c', clothDark: '#16664a', sleeve: '#24946c', trim: '#f8d24c',
    shirt: '#ffffff', hose: '#204e42',
    hairStyle: 'curly', hairColor: '#3e281c', beard: '#3a2418', beardLen: 0.56,
    headband: '#e03646',
    shoe: '#222026', height: 1.68, headW: 266, headH: 248, neutralShadow: true,
  },
};

// ---------------------------------------------------------------- 3B YARDIMCI İNŞA & YILBAŞI SÜSÜ KÜTÜPHANESİ
function shadows(g) {
  g.traverse(o => {
    if (o.isMesh) {
      o.receiveShadow = true;
      if (o.material && !o.material.transparent) o.castShadow = true;
    }
  });
}

function mat(color, extra = {}) {
  return new THREE.MeshLambertMaterial({ color, ...extra });
}

function hdrMat(r, g, b) {
  const c = new THREE.Color().setRGB(r, g, b);
  return new THREE.MeshBasicMaterial({ color: c });
}

function makeCanvasBoard(w, h, cw = 512, ch = 320, { bg = null } = {}) {
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const ctx = cv.getContext('2d');
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace;
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.layers.set(1);
  return { cv, ctx, tex, mesh };
}

// 360° tam kapalı oda kutusu (whip pan & reverse whip-in'de SIFIR siyah boşluk! §4.1)
function buildEnclosedRoom(g, {
  w = 14, h = 6.2, d = 12,
  floorMat, ceilCol = '#e4ecfa',
  backMat, sideMat, frontMat,
}) {
  // Zemin: üst yüzeyi tam y = 0.00 (§4.9)
  const fl = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), floorMat);
  fl.position.set(0, -0.12, 0);
  g.add(fl);
  // Tavan
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.4, d + 0.4), mat(ceilCol));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, h, 0);
  g.add(ceil);
  // Arka duvar
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.4, h + 0.2), backMat);
  back.position.set(0, h / 2, -d / 2);
  g.add(back);
  // Ön duvar (kameranın arkasında)
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.4, h + 0.2), frontMat || sideMat);
  front.rotation.y = Math.PI; front.position.set(0, h / 2, d / 2);
  g.add(front);
  // Sol & Sağ duvarlar (palete uyumlu!)
  const left = new THREE.Mesh(new THREE.PlaneGeometry(d + 0.4, h + 0.2), sideMat);
  left.rotation.y = Math.PI / 2; left.position.set(-w / 2, h / 2, 0);
  g.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(d + 0.4, h + 0.2), sideMat);
  right.rotation.y = -Math.PI / 2; right.position.set(w / 2, h / 2, 0);
  g.add(right);
}

// 3B Yılbaşı Hediye Kutusu (renkli kurdele + fiyonk, y=0'a tam oturur, sıfır coplanar!)
function giftBox(g, x, z, w = 0.42, h = 0.38, d = 0.42, col = '#d83848', ribCol = '#f8d24c', rotY = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z); grp.rotation.y = rotY;
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col));
  box.position.y = h / 2; grp.add(box);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.08, d + 0.05), mat(col));
  lid.position.y = h + 0.02; grp.add(lid);
  // Kurdeleler kutudan 2.5 cm dışarıda (sıfır z-fighting!)
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, h + 0.09, d + 0.08), mat(ribCol));
  r1.position.y = h / 2 + 0.015; grp.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.09, 0.08), mat(ribCol));
  r2.position.y = h / 2 + 0.015; grp.add(r2);
  for (const s of [-1, 1]) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.025, 8, 14), mat(ribCol));
    bow.position.set(s * 0.075, h + 0.11, 0); bow.rotation.z = s * -0.4; grp.add(bow);
  }
  g.add(grp);
  return grp;
}

// 3B Işıltılı Yılbaşı Çam Ağacı (katmanlı çam + HDR parlayan yıldız + renkli süs topları + peri ışıkları + hediyeler!)
function christmasTree(g, x, z, sc = 1.0, { gifts = true } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.scale.setScalar(sc);
  // Gövde & kırmızı saksı (y = 0'a tam oturur)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.34, 14), mat('#b82c38'));
  pot.position.y = 0.17; grp.add(pot);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.50, 10), mat('#6e4628'));
  trunk.position.y = 0.52; grp.add(trunk);
  // 4 katmanlı dolgun yılbaşı çamı
  const tiers = [
    { y: 1.08, r: 0.96, h: 1.02, col: '#1f744c' },
    { y: 1.72, r: 0.78, h: 0.90, col: '#248658' },
    { y: 2.28, r: 0.58, h: 0.78, col: '#2c9664' },
    { y: 2.76, r: 0.36, h: 0.62, col: '#34a670' },
  ];
  for (const tr of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tr.r, tr.h, 16), mat(tr.col));
    cone.position.y = tr.y; grp.add(cone);
  }
  // Renkli parlak süs topları ve HDR sıcak peri ışıkları
  const ballCols = ['#e63648', '#f8cc44', '#40c8dc', '#ff7c4c', '#f8cc44'];
  const hdrGold = hdrMat(2.9, 2.2, 0.75);
  const hdrCyan = hdrMat(1.1, 2.4, 2.8);
  const hdrRed  = hdrMat(2.9, 0.85, 0.95);
  const bulbs = [hdrGold, hdrRed, hdrCyan];
  for (let tIdx = 0; tIdx < tiers.length; tIdx++) {
    const tr = tiers[tIdx];
    const n = 7 - tIdx;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + tIdx * 0.7;
      const rad = tr.r * 0.80;
      const by = tr.y - tr.h * 0.24 + (k % 2) * 0.16;
      const bx = Math.cos(a) * rad, bz = Math.sin(a) * rad;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mat(ballCols[(k + tIdx) % ballCols.length]));
      b.position.set(bx, by, bz); grp.add(b);
      const a2 = a + Math.PI / n;
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), bulbs[(k + tIdx) % bulbs.length]);
      l.layers.set(1);
      l.position.set(Math.cos(a2) * rad * 0.92, by + 0.14, Math.sin(a2) * rad * 0.92); grp.add(l);
    }
  }
  // Tepe HDR parlayan altın yılbaşı yıldızı (iki çapraz elmas + küre)
  const starGrp = new THREE.Group();
  starGrp.position.y = 3.16;
  const starMat = hdrMat(3.2, 2.45, 0.75);
  const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), starMat);
  const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), starMat);
  s2.rotation.y = Math.PI / 4; s2.rotation.z = Math.PI / 4;
  s1.layers.set(1); s2.layers.set(1);
  starGrp.add(s1, s2);
  grp.add(starGrp);
  g.add(grp);

  if (gifts) {
    giftBox(g, x - 0.56 * sc, z + 0.52 * sc, 0.38 * sc, 0.34 * sc, 0.38 * sc, '#d83648', '#f8d24c', 0.35);
    giftBox(g, x + 0.54 * sc, z + 0.46 * sc, 0.32 * sc, 0.28 * sc, 0.32 * sc, '#2c8ca8', '#ffe066', -0.42);
    giftBox(g, x + 0.12 * sc, z + 0.70 * sc, 0.28 * sc, 0.24 * sc, 0.28 * sc, '#f0b83a', '#d83648', 0.18);
  }
  return grp;
}

// 3B Yılbaşı Peri Işıkları & Çam Çelengi (iki nokta arasında sarkan parlayan HDR ampuller)
function fairyGarland(g, p0, p1, { sag = 0.45, n = 12, pine = true } = {}) {
  const a = V(...p0), b = V(...p1);
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const p = a.clone().lerp(b, u);
    p.y -= Math.sin(u * Math.PI) * sag;
    pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, pine ? 0.055 : 0.016, 7, false), mat(pine ? '#21744e' : '#3a4258'));
  g.add(tube);
  const bulbMats = [hdrMat(3.1, 2.35, 0.72), hdrMat(2.9, 0.8, 0.9), hdrMat(0.95, 2.45, 2.7), hdrMat(3.1, 2.35, 0.72)];
  for (let i = 1; i < n; i++) {
    const p = curve.getPoint(i / n);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), bulbMats[i % bulbMats.length]);
    bulb.layers.set(1);
    bulb.position.set(p.x, p.y - 0.075, p.z + 0.03);
    g.add(bulb);
  }
}

// 3B Tavandan Sarkan Büyük Parlak Yılbaşı Süs Topu
function hangingBauble(g, x, yTop, yBall, z, r = 0.18, col = '#de3446') {
  const len = Math.max(0.1, yTop - yBall);
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 6), mat('#e8c45c'));
  str.position.set(x, yBall + len / 2, z); g.add(str);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.28, r * 0.34, r * 0.35, 10), mat('#f2c84c'));
  cap.position.set(x, yBall + r * 0.96, z); g.add(cap);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(col, { emissive: col, emissiveIntensity: 0.12 }));
  orb.position.set(x, yBall, z); g.add(orb);
  const band = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, r * 0.08, 8, 20), mat('#f8d65c'));
  band.rotation.x = Math.PI / 2; band.position.set(x, yBall, z); g.add(band);
}

// 3B Duvar Yılbaşı Çelengi (duvardan 8 cm önde — sıfır coplanar!)
function festiveWreath(g, x, y, z, r = 0.36) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.28, 10, 22), mat('#248054'));
  grp.add(ring);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), i % 2 === 0 ? hdrMat(3.0, 2.2, 0.7) : mat('#e03444'));
    if (i % 2 === 0) b.layers.set(1);
    b.position.set(Math.cos(a) * r, Math.sin(a) * r, r * 0.24);
    grp.add(b);
  }
  // Alt kırmızı yılbaşı fiyongu
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), mat('#d82e40'));
  bow.position.set(0, -r, r * 0.26); grp.add(bow);
  g.add(grp);
}

// Sıcak tavan/sarkıt lamba (HDR parlayan ampul + gerçek PointLight)
function lampFixture(g, x, y, z, { intensity = 6.0, range = 16, shadeCol = '#e6b84c' } = {}) {
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), mat('#5a4636'));
  rod.position.set(x, y + 0.7, z); g.add(rod);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.28, 14), mat(shadeCol));
  sh.position.set(x, y, z); g.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), hdrMat(3.3, 2.45, 0.95));
  bulb.layers.set(1); bulb.position.set(x, y - 0.10, z); g.add(bulb);
  const pt = new THREE.PointLight('#ffda92', intensity, range, 1.0);
  pt.position.set(x, y - 0.22, z); g.add(pt);
}

// ---------------------------------------------------------------- DİNAMİK SAHNE REFERANSLARI
let C, W, cp;
const sets = {};
const cast = {};
const dyn = {};

// ================================================================ SET 1: IŞILTILI 2027 YILBAŞI TERASI (x = 0)
function buildYilbasiTerasi() {
  const g = new THREE.Group(); g.position.set(0, 0, 0);
  const skyMat = mat('#ffffff', { map: festiveSkyWallTex() });
  const sideSky = mat('#325096', { map: festiveSkyWallTex() });
  buildEnclosedRoom(g, {
    w: 16, h: 7.4, d: 14,
    floorMat: mat('#ffffff', { map: terraceFloorTex() }),
    ceilCol: '#2a4280',
    backMat: skyMat, sideMat: sideSky, frontMat: sideSky,
  });

  // Teras korkuluk sütunları (arkada derinlik, sıfır coplanar!)
  const railZ = -3.85;
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.12, 0.22), mat('#d6e0f2'));
  railTop.position.set(0, 0.96, railZ); g.add(railTop);
  for (let x = -4.8; x <= 4.8; x += 1.2) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.92, 0.16), mat('#c2d2ec'));
    post.position.set(x, 0.46, railZ); g.add(post);
  }

  // MERKEZ: Dev Işıklı "HOŞ GELDİN 2027 • MUTLU YILLAR!" Yılbaşı Kemeri (duvarın önünde, 100% kadraj içi!)
  const archGrp = new THREE.Group();
  archGrp.position.set(0, 0, -3.15);
  for (const sx of [-2.05, 2.05]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.35, 12), mat('#c83042'));
    pillar.position.set(sx, 1.675, 0); archGrp.add(pillar);
    // Altın spiral şerit halkaları
    for (let k = 0; k < 5; k++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.028, 8, 16), mat('#f8d24c'));
      ring.rotation.x = Math.PI / 2; ring.position.set(sx, 0.55 + k * 0.62, 0); archGrp.add(ring);
    }
  }
  // Pankart tablası (koyu gece laciverti zemin + parlak altın & beyaz harfler + etrafında HDR ampuller!)
  const signBox = new THREE.Mesh(new THREE.BoxGeometry(4.36, 1.18, 0.18), mat('#1f2c58'));
  signBox.position.set(0, 3.22, 0); archGrp.add(signBox);
  const signTrim = new THREE.Mesh(new THREE.BoxGeometry(4.50, 1.30, 0.12), mat('#f4c648'));
  signTrim.position.set(0, 3.22, -0.05); archGrp.add(signTrim);

  const banner = makeCanvasBoard(4.24, 1.08, 900, 230);
  const bc = banner.ctx;
  bc.fillStyle = '#1b2852'; bc.fillRect(0, 0, 900, 230);
  bc.strokeStyle = '#ffd85c'; bc.lineWidth = 10; bc.strokeRect(12, 12, 876, 206);
  bc.fillStyle = '#ffe066'; bc.font = '900 78px "Segoe UI Black", "Arial Black", sans-serif';
  bc.textAlign = 'center'; bc.textBaseline = 'middle';
  bc.fillText('HOŞ GELDİN 2027', 450, 88);
  bc.fillStyle = '#ffffff'; bc.font = '800 46px "Segoe UI Black", "Arial Black", sans-serif';
  bc.fillText('★ MUTLU YILLAR ★', 450, 168);
  banner.tex.needsUpdate = true;
  banner.mesh.position.set(0, 3.22, 0.11);
  archGrp.add(banner.mesh);

  // Kemer etrafı HDR parlayan altın yılbaşı ampulleri
  const bulbGold = hdrMat(3.2, 2.4, 0.78);
  const bulbRed  = hdrMat(3.0, 0.85, 0.95);
  for (let i = 0; i < 15; i++) {
    const bx = -2.1 + (i / 14) * 4.2;
    for (const by of [2.62, 3.82]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), i % 3 === 0 ? bulbRed : bulbGold);
      m.layers.set(1); m.position.set(bx, by, 0.12); archGrp.add(m);
    }
  }
  g.add(archGrp);
  dyn.archGrp = archGrp;

  // İki yanda dev ışıklı yılbaşı çam ağaçları + hediye kutuları
  christmasTree(g, -2.55, -2.65, 0.95, { gifts: true });
  christmasTree(g,  2.55, -2.65, 0.95, { gifts: true });
  // Yan duvarlarda ekstra şenlikli ağaçlar (whip pan dönüşlerinde dolu dolu yılbaşı!)
  christmasTree(g, -4.6, -0.4, 0.85, { gifts: false });
  christmasTree(g,  4.6, -0.4, 0.85, { gifts: false });

  // Üstte çapraz yılbaşı peri ışıkları ve sarkan dev parlak yılbaşı süs topları
  fairyGarland(g, [-4.8, 4.7, -2.4], [4.8, 4.7, -2.4], { sag: 0.55, n: 16, pine: true });
  fairyGarland(g, [-4.4, 4.5, -0.2], [4.4, 4.5, -0.2], { sag: 0.42, n: 14, pine: false });
  hangingBauble(g, -1.65, 5.2, 4.05, -0.8, 0.19, '#e03244');
  hangingBauble(g,  1.62, 5.2, 4.02, -0.8, 0.19, '#f6c844');
  hangingBauble(g, -0.55, 5.2, 4.30, -1.2, 0.15, '#38c8d8');
  hangingBauble(g,  0.65, 5.2, 4.26, -1.2, 0.16, '#e03244');

  // 3B Canlı Konfeti Parçacıkları (60 adet, t=0 ve t=DUR'da birebir kilitli!)
  const confColors = ['#ffd84c', '#ff4c60', '#42d8e4', '#68e284', '#ff8c42', '#ffffff'];
  dyn.confetti = [];
  for (let i = 0; i < 60; i++) {
    const cm = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.065),
      new THREE.MeshBasicMaterial({ color: confColors[i % confColors.length], side: THREE.DoubleSide })
    );
    cm.layers.set(1);
    const seed = {
      x: ((i * 73 % 100) / 100 - 0.5) * 4.4,
      y0: 0.55 + ((i * 41 % 100) / 100) * 3.8,
      z: -2.4 + ((i * 29 % 100) / 100) * 3.2,
      sp: 0.45 + (i % 5) * 0.14,
      ph: i * 1.17,
    };
    cm.position.set(seed.x, seed.y0, seed.z);
    g.add(cm);
    dyn.confetti.push({ mesh: cm, ...seed });
  }

  // 3B Patlayan Yılbaşı Havai Fişek Buketleri (gökyüzünde HDR parlayan ışınlar!)
  dyn.fireworks = [];
  const fwSpecs = [
    { cx: -1.45, cy: 4.55, cz: -4.4, col: [3.2, 2.3, 0.65], ph: 0.0 },
    { cx:  1.45, cy: 4.72, cz: -4.4, col: [1.1, 2.6, 3.0],  ph: 0.35 },
    { cx:  0.05, cy: 5.05, cz: -4.6, col: [3.1, 0.95, 1.2], ph: 0.68 },
  ];
  for (const fw of fwSpecs) {
    const grp = new THREE.Group(); grp.position.set(fw.cx, fw.cy, fw.cz);
    const fm = hdrMat(...fw.col);
    const rays = [];
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), fm);
      dot.layers.set(1);
      grp.add(dot);
      rays.push({ dot, dx: Math.cos(a), dy: Math.sin(a) });
    }
    g.add(grp);
    dyn.fireworks.push({ grp, rays, ph: fw.ph });
  }

  // Aydınlık & Canlı Yılbaşı Işıklandırması (sıcak altın havuz + serin mavi dolgu!)
  g.add(new THREE.HemisphereLight('#b2d0ff', '#526296', 1.25));
  const key = new THREE.SpotLight('#ffdd96', 4.2, 28, 0.95, 0.5, 0.35);
  key.position.set(2.4, 5.8, 4.2); key.target.position.set(0, 1.3, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);
  const ptArch = new THREE.PointLight('#ffd278', 5.2, 16, 1.0);
  ptArch.position.set(0, 3.4, -2.2); g.add(ptArch);
  const ptL = new THREE.PointLight('#ffca74', 4.0, 14, 1.0);
  ptL.position.set(-2.5, 2.8, -1.5); g.add(ptL);
  const ptR = new THREE.PointLight('#ffca74', 4.0, 14, 1.0);
  ptR.position.set(2.5, 2.8, -1.5); g.add(ptR);

  beam(g, V(-2.2, 4.8, -1.8), V(-1.2, 0.5, -1.6), { r0: 0.25, r1: 1.5, color: '#ffe49c', strength: 0.14 });
  beam(g, V( 2.2, 4.8, -1.8), V( 1.2, 0.5, -1.6), { r0: 0.25, r1: 1.5, color: '#ffe49c', strength: 0.14 });
  shadows(g);
  return { g, keyPos: V(2.4, 5.8, 4.2) };
}

// ================================================================ SET 2: 1 OCAK SABAHI AJANDA ODASI (x = 200)
function buildAjandaOdasi() {
  const g = new THREE.Group(); g.position.set(200, 0, 0);
  const wallBack = mat('#ffffff', { map: festiveWallTex({ upper: '#cde4f4', dado: '#4e809e', trim: '#f0c858', panel: '#accbe0' }) });
  const wallSide = mat('#ffffff', { map: festiveWallTex({ upper: '#bdd8ec', dado: '#42708c', trim: '#f0c858', panel: '#9cbcd4' }) });
  buildEnclosedRoom(g, {
    w: 14, h: 6.0, d: 12,
    floorMat: mat('#ffffff', { map: woodTex({ base: '#be8c5a', dark: '#94663a', rep: [4, 4] }) }),
    ceilCol: '#eff4fc',
    backMat: wallBack, sideMat: wallSide, frontMat: wallSide,
  });

  // Sol pencere (karlı yılbaşı sabahı + üstte yılbaşı çelengi, duvardan 8 cm önde — sıfır coplanar!)
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.2), new THREE.MeshBasicMaterial({ map: winterWindowTex({ night: false }) }));
  winPane.position.set(-2.3, 2.55, -5.88); g.add(winPane);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.36, 2.46, 0.10), mat('#f4efe4'));
  winFrame.position.set(-2.3, 2.55, -5.94); g.add(winFrame);
  festiveWreath(g, -2.3, 3.88, -5.80, 0.34);
  fairyGarland(g, [-4.8, 4.4, -5.78], [4.8, 4.4, -5.78], { sag: 0.38, n: 14, pine: true });

  // Köşede mini yılbaşı çam ağacı + hediyeler
  christmasTree(g, 2.45, -3.55, 0.78, { gifts: true });

  // Duvarda büyük "1 OCAK 2027" koparmalı yılbaşı takvimi (duvardan 10 cm önde, üstte net!)
  const calBase = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.38, 0.10), mat('#ffffff'));
  calBase.position.set(-0.48, 2.98, -5.84); g.add(calBase);
  const calBoard = makeCanvasBoard(1.26, 1.32, 420, 440);
  const cc = calBoard.ctx;
  cc.fillStyle = '#fcfaf4'; cc.fillRect(0, 0, 420, 440);
  cc.fillStyle = '#d43242'; cc.fillRect(0, 0, 420, 118);
  cc.fillStyle = '#f8d24c'; cc.fillRect(0, 118, 420, 12);
  cc.fillStyle = '#ffffff'; cc.font = '900 54px "Segoe UI Black", sans-serif';
  cc.textAlign = 'center'; cc.textBaseline = 'middle';
  cc.fillText('OCAK 2027', 210, 62);
  cc.fillStyle = '#1e2c48'; cc.font = '900 186px "Segoe UI Black", sans-serif';
  cc.fillText('1', 210, 265);
  cc.fillStyle = '#248258'; cc.font = '800 32px "Segoe UI Black", sans-serif';
  cc.fillText('★ YEPYENİ BAŞLANGIÇ ★', 210, 392);
  calBoard.tex.needsUpdate = true;
  calBoard.mesh.position.set(-0.48, 2.98, -5.77); g.add(calBoard.mesh);

  // Çalışma Sandalyesi (Kerem bunun önünde seated:true oturacak — omuzlar ve yazan el masanın üstünde net görünür!)
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.72), mat('#2d6b7c'));
  chairSeat.position.set(-0.56, 0.52, -2.32); g.add(chairSeat);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.96, 0.14), mat('#245664'));
  chairBack.position.set(-0.56, 1.04, -2.74); g.add(chairBack);
  const chairLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.46, 10), mat('#3a3e4c'));
  chairLeg.position.set(-0.56, 0.23, -2.32); g.add(chairLeg);

  // Çalışma Masası (y = 0.72: Kerem'in üst gövdesi, atkısı ve kalem tutan eli %100 görünür, sıfır clipping!)
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.09, 0.84), mat('#b47c48'));
  deskTop.position.set(-0.52, 0.72, -1.06); g.add(deskTop);
  for (const sx of [-1.40, 0.36]) for (const sz of [-1.40, -0.72]) {
    const dl = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.68, 0.10), mat('#7a502c'));
    dl.position.set(sx, 0.34, sz); g.add(dl);
  }
  // Masada açık dev "2027 HEDEFLERİM" yılbaşı ajandası (üstte net!)
  const bookBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 0.56), mat('#c83242'));
  bookBase.position.set(-0.60, 0.79, -1.04); g.add(bookBase);
  const pageL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.48), mat('#fffaf0'));
  pageL.position.set(-0.82, 0.82, -1.04); g.add(pageL);
  const pageR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.48), mat('#fffaf0'));
  pageR.position.set(-0.38, 0.82, -1.04); g.add(pageR);
  // Masa lambası (sıcak altın ışık kaynağı)
  const dlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.06, 12), mat('#e4b848'));
  dlBase.position.set(0.18, 0.79, -1.24); g.add(dlBase);
  const dlStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 8), mat('#d4a63a'));
  dlStem.position.set(0.18, 1.04, -1.24); g.add(dlStem);
  const dlShade = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.20, 14), mat('#c83444'));
  dlShade.position.set(0.14, 1.28, -1.20); g.add(dlShade);
  const dlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), hdrMat(3.1, 2.35, 0.9));
  dlBulb.layers.set(1); dlBulb.position.set(0.14, 1.20, -1.20); g.add(dlBulb);

  // 3 Animasyonlu Fırlayan Dev Hedef Kartı — %100 kadraj içi, takvimle çakışmaz!
  dyn.goalCards = [];
  const goals = [
    { txt: '05:00 UYAN',   col: '#e03c4c', pos: [-0.94, 2.08, -1.55] },
    { txt: '2 SAAT SPOR',  col: '#2886a0', pos: [-0.22, 2.48, -1.55] },
    { txt: 'ŞEKER SIFIR!', col: '#248c5c', pos: [0.46,  2.06, -1.55] },
  ];
  for (const gl of goals) {
    const card = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.32, 0.07), mat(gl.col));
    card.add(back);
    const lbl = makeCanvasBoard(0.82, 0.27, 340, 112);
    const lc = lbl.ctx;
    lc.fillStyle = gl.col; lc.fillRect(0, 0, 340, 112);
    lc.strokeStyle = '#ffe066'; lc.lineWidth = 8; lc.strokeRect(6, 6, 328, 100);
    lc.fillStyle = '#ffffff'; lc.font = '900 42px "Segoe UI Black", sans-serif';
    lc.textAlign = 'center'; lc.textBaseline = 'middle';
    lc.fillText(gl.txt, 170, 58);
    lbl.tex.needsUpdate = true;
    lbl.mesh.position.set(0, 0, 0.05);
    card.add(lbl.mesh);
    card.position.set(...gl.pos);
    card.scale.setScalar(0.001);
    g.add(card);
    dyn.goalCards.push(card);
  }

  lampFixture(g, 0.0, 4.7, -1.2, { intensity: 5.8, range: 16, shadeCol: '#e8bc52' });
  g.add(new THREE.HemisphereLight('#d2eaff', '#687ca0', 1.25));
  const key = new THREE.SpotLight('#ffe2a4', 3.8, 26, 0.95, 0.5, 0.35);
  key.position.set(197.8, 5.2, 3.8); key.target.position.set(200, 1.3, -1.5);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);
  shadows(g);
  return { g, keyPos: V(197.8, 5.2, 3.8) };
}

// ================================================================ SET 3: ZİHİN BÖLÜNMESİ — ESKİ BEN 2026 | YEPYENİ BEN 2027 (x = 400)
function buildZihinStudyo() {
  const g = new THREE.Group(); g.position.set(400, 0, 0);
  // 360° kapalı oda (sol yarı kış mavisi, sağ yarı canlı yılbaşı zümrütü + altın kemer!)
  buildEnclosedRoom(g, {
    w: 16, h: 6.2, d: 12,
    floorMat: mat('#d8e2f0'),
    ceilCol: '#dce8f8',
    backMat: mat('#ffffff', { map: festiveWallTex({ upper: '#5678a4', dado: '#3c587c', trim: '#e6c25e', panel: '#486892' }) }),
    sideMat: mat('#ffffff', { map: festiveWallTex({ upper: '#4c6e98', dado: '#344e70', trim: '#e6c25e', panel: '#3e5e84' }) }),
  });

  // Sağ yarı (2027 "Yepyeni Ben" bölgesi) — duvardan 5 cm önde parlak yılbaşı zümrüt panel + zemin halısı!
  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 5.9, 0.08),
    mat('#ffffff', { map: festiveWallTex({ upper: '#2d846c', dado: '#1e6050', trim: '#f8d24c', panel: '#226c58' }) })
  );
  rightWall.position.set(3.65, 2.95, -5.92); g.add(rightWall);
  const rightFloor = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.02, 10.0), mat('#f4e2b8'));
  rightFloor.position.set(3.55, 0.01, -0.5); g.add(rightFloor);
  const leftFloor = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.02, 10.0), mat('#9ab2ce'));
  leftFloor.position.set(-3.55, 0.01, -0.5); g.add(leftFloor);

  // Sol taraf (2026 "Eski Ben") — mavi koltuk (kolçaklar 5 cm ayrı, sıfır coplanar!)
  const sfSeat = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.44, 0.82), mat('#4b6c94'));
  sfSeat.position.set(-1.04, 0.22, -2.28); g.add(sfSeat);
  const sfBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.78, 0.22), mat('#3a5678'));
  sfBack.position.set(-1.04, 0.66, -2.74); g.add(sfBack);
  for (const sx of [-1.74, -0.34]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.88), mat('#3f5e84'));
    arm.position.set(sx, 0.31, -2.28); g.add(arm);
  }
  // Sol duvarda soluk "2026 ESKİ BEN" panosu (%100 kadraj içi!)
  const oldLbl = makeCanvasBoard(1.34, 0.46, 420, 150);
  oldLbl.ctx.fillStyle = '#3a547a'; oldLbl.ctx.fillRect(0, 0, 420, 150);
  oldLbl.ctx.strokeStyle = '#9cb8dc'; oldLbl.ctx.lineWidth = 8; oldLbl.ctx.strokeRect(6, 6, 408, 138);
  oldLbl.ctx.fillStyle = '#d8e6f8'; oldLbl.ctx.font = '900 44px "Segoe UI Black", sans-serif';
  oldLbl.ctx.textAlign = 'center'; oldLbl.ctx.textBaseline = 'middle';
  oldLbl.ctx.fillText('2026 · ESKİ BEN', 210, 78);
  oldLbl.tex.needsUpdate = true;
  oldLbl.mesh.position.set(-0.98, 2.55, -5.78); g.add(oldLbl.mesh);

  // Sağ taraf (2027 "Yepyeni Ben") — ışıklı yılbaşı çam ağacı + parlak "2027 YEPYENİ BEN" panosu + dönen altın yıldızlar!
  christmasTree(g, 2.25, -3.45, 0.82, { gifts: true });
  const newLbl = makeCanvasBoard(1.44, 0.46, 460, 150);
  newLbl.ctx.fillStyle = '#1e6650'; newLbl.ctx.fillRect(0, 0, 460, 150);
  newLbl.ctx.strokeStyle = '#ffe066'; newLbl.ctx.lineWidth = 10; newLbl.ctx.strokeRect(6, 6, 448, 138);
  newLbl.ctx.fillStyle = '#ffe878'; newLbl.ctx.font = '900 42px "Segoe UI Black", sans-serif';
  newLbl.ctx.textAlign = 'center'; newLbl.ctx.textBaseline = 'middle';
  newLbl.ctx.fillText('2027 · YEPYENİ BEN', 230, 78);
  newLbl.tex.needsUpdate = true;
  newLbl.mesh.position.set(1.00, 2.55, -5.76); g.add(newLbl.mesh);

  // MERKEZ: İnce zarif Parlayan HDR Altın "1 OCAK" Zaman Çizgisi (üst pille ÇAKIŞMAZ!)
  const divLine = new THREE.Mesh(new THREE.BoxGeometry(0.055, 5.4, 0.055), hdrMat(3.0, 2.35, 0.72));
  divLine.layers.set(1); divLine.position.set(0.0, 2.7, -2.05); g.add(divLine);
  const divFloor = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.03, 9.0), hdrMat(3.0, 2.3, 0.7));
  divFloor.layers.set(1); divFloor.position.set(0.0, 0.03, -1.0); g.add(divFloor);
  dyn.divLine = divLine;

  const badge = makeCanvasBoard(1.18, 0.44, 360, 140);
  badge.ctx.fillStyle = '#c82e40'; badge.ctx.fillRect(0, 0, 360, 140);
  badge.ctx.strokeStyle = '#ffe066'; badge.ctx.lineWidth = 10; badge.ctx.strokeRect(6, 6, 348, 128);
  badge.ctx.fillStyle = '#ffffff'; badge.ctx.font = '900 54px "Segoe UI Black", sans-serif';
  badge.ctx.textAlign = 'center'; badge.ctx.textBaseline = 'middle';
  badge.ctx.fillText('1 OCAK', 180, 72);
  badge.tex.needsUpdate = true;
  badge.mesh.position.set(0.0, 2.32, -1.92); g.add(badge.mesh);
  dyn.janBadge = badge.mesh;

  fairyGarland(g, [-4.8, 4.5, -5.65], [4.8, 4.5, -5.65], { sag: 0.42, n: 16, pine: true });
  beam(g, V(0.0, 5.2, -1.95), V(0.0, 0.2, -1.95), { r0: 0.14, r1: 0.85, color: '#ffe89c', strength: 0.22 });

  // Dönen altın yılbaşı yıldızları (2027 Kerem etrafında)
  dyn.newStars = [];
  for (let i = 0; i < 6; i++) {
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 0), hdrMat(3.1, 2.4, 0.72));
    st.layers.set(1); g.add(st); dyn.newStars.push(st);
  }

  lampFixture(g, -1.8, 4.8, -1.4, { intensity: 4.5, range: 15, shadeCol: '#7ca4d4' });
  lampFixture(g,  1.8, 4.8, -1.4, { intensity: 6.4, range: 16, shadeCol: '#f2c44c' });
  g.add(new THREE.HemisphereLight('#cce4ff', '#586c92', 1.25));
  const key = new THREE.SpotLight('#ffe09c', 3.8, 26, 0.95, 0.5, 0.35);
  key.position.set(402.0, 5.3, 3.8); key.target.position.set(400, 1.3, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);
  shadows(g);
  return { g, keyPos: V(402.0, 5.3, 3.8) };
}

// ================================================================ SET 4: 2002 POLIVY & HERMAN YILBAŞI SALONU + ŞİŞEN BALON (x = 600)
function buildPolivySalon() {
  const g = new THREE.Group(); g.position.set(600, 0, 0);
  const wBack = mat('#ffffff', { map: festiveWallTex({ upper: '#56789c', dado: '#344e6c', trim: '#f2c858', panel: '#466688' }) });
  const wSide = mat('#ffffff', { map: festiveWallTex({ upper: '#4b6c8e', dado: '#2c4460', trim: '#f2c858', panel: '#3e5c7c' }) });
  buildEnclosedRoom(g, {
    w: 14, h: 6.2, d: 12,
    floorMat: mat('#ffffff', { map: woodTex({ base: '#9e6c44', dark: '#764e2e', rep: [4, 4] }) }),
    ceilCol: '#dfe8f6',
    backMat: wBack, sideMat: wSide, frontMat: wSide,
  });

  // Yılbaşı süslemeleri: peri ışıkları, asılı süs topları, köşede yılbaşı çam ağacı, karlı pencere
  fairyGarland(g, [-5.0, 4.7, -5.75], [5.0, 4.7, -5.75], { sag: 0.45, n: 16, pine: true });
  hangingBauble(g, -2.0, 5.6, 4.15, -1.6, 0.18, '#df3446');
  hangingBauble(g,  2.0, 5.6, 4.15, -1.6, 0.18, '#f6cc4c');
  christmasTree(g, -2.75, -3.55, 0.85, { gifts: true });

  // Sağ pencere (karlı yılbaşı gecesi + çelenk)
  const wPane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.0), new THREE.MeshBasicMaterial({ map: winterWindowTex({ night: true }) }));
  wPane.position.set(2.7, 2.65, -5.88); g.add(wPane);
  const wFrm = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.24, 0.10), mat('#f2ece0'));
  wFrm.position.set(2.7, 2.65, -5.94); g.add(wFrm);
  festiveWreath(g, 2.7, 3.88, -5.80, 0.32);

  // MERKEZ DUVAR PANOSU: "2002 • POLIVY & HERMAN — SAHTE UMUT SENDROMU" (duvardan 12 cm önde!)
  const boardGrp = new THREE.Group();
  boardGrp.position.set(-0.12, 2.72, -3.45);
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(2.72, 1.48, 0.10), mat('#f2c852'));
  boardGrp.add(bFrame);
  const bCard = makeCanvasBoard(2.56, 1.34, 720, 380);
  const bc = bCard.ctx;
  bc.fillStyle = '#1f3254'; bc.fillRect(0, 0, 720, 380);
  bc.strokeStyle = '#ffd85c'; bc.lineWidth = 8; bc.strokeRect(12, 12, 696, 356);
  bc.fillStyle = '#ffd85c'; bc.font = '900 38px "Segoe UI Black", sans-serif';
  bc.textAlign = 'center'; bc.textBaseline = 'middle';
  bc.fillText('2002 · POLIVY & HERMAN', 360, 68);
  bc.fillStyle = '#ffffff'; bc.font = '900 54px "Segoe UI Black", sans-serif';
  bc.fillText('SAHTE UMUT', 360, 152);
  bc.fillText('SENDROMU', 360, 214);
  // Alt döngü şeridi
  bc.fillStyle = '#d93848'; bc.beginPath(); bc.roundRect(72, 272, 576, 66, 22); bc.fill();
  bc.fillStyle = '#fff8e0'; bc.font = '800 30px "Segoe UI Black", sans-serif';
  bc.fillText('KARAR  →  AŞIRI UMUT  →  ÇÖKÜŞ', 360, 306);
  bCard.tex.needsUpdate = true;
  bCard.mesh.position.set(0, 0, 0.065);
  boardGrp.add(bCard.mesh);
  boardGrp.scale.setScalar(0.001);
  g.add(boardGrp);
  dyn.polivyBoard = boardGrp;

  // ŞİŞEN VE PATLAYAN DEV YILBAŞI BALONU (merkezde, metin %100 önde & kesintisiz okunur!)
  const balGrp = new THREE.Group();
  balGrp.position.set(-0.20, 2.02, -1.70);
  const balSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 24, 18),
    mat('#e03448', { emissive: '#58121c', emissiveIntensity: 0.35 })
  );
  balSphere.scale.set(1.0, 1.10, 0.90);
  balGrp.add(balSphere);
  // Altın üst ve alt süs halkaları (ortadaki yazıyı ASLA kesmez!)
  for (const ry of [0.46, -0.46]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 24), mat('#f8d24c'));
    ring.rotation.x = Math.PI / 2; ring.position.y = ry; balGrp.add(ring);
  }
  const balKnot = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.15, 10), mat('#c22436'));
  balKnot.position.y = -0.70; balGrp.add(balKnot);

  // Balon üzerindeki dinamik metin kartı (z = 0.72: kürenin tamamen ÖNÜNDE, sıfır kesişme!)
  const balLbl = makeCanvasBoard(0.94, 0.50, 380, 200);
  balLbl.mesh.position.set(0, 0.02, 0.72);
  balGrp.add(balLbl.mesh);
  balGrp.scale.setScalar(0.001);
  g.add(balGrp);
  dyn.balloon = balGrp;
  dyn.balLbl = balLbl;
  dyn.balMode = -1;

  // Balon PATLAYINCA saçılan 24 parlak parça!
  dyn.popShards = [];
  const shCols = ['#ff4256', '#ffd84c', '#ffffff', '#40d0e0'];
  for (let i = 0; i < 24; i++) {
    const sh = new THREE.Mesh(
      new THREE.TetrahedronGeometry(0.09, 0),
      new THREE.MeshBasicMaterial({ color: shCols[i % shCols.length] })
    );
    sh.layers.set(1); sh.visible = false;
    const a = (i / 24) * Math.PI * 2, elev = ((i % 5) - 2) * 0.36;
    g.add(sh);
    dyn.popShards.push({
      mesh: sh,
      vx: Math.cos(a) * (1.8 + (i % 4) * 0.55),
      vy: 1.4 + elev * 1.6,
      vz: Math.sin(a) * 1.1,
    });
  }

  lampFixture(g, -1.6, 4.85, -1.2, { intensity: 6.2, range: 16, shadeCol: '#e8bc52' });
  lampFixture(g,  1.6, 4.85, -1.2, { intensity: 6.2, range: 16, shadeCol: '#e8bc52' });
  g.add(new THREE.HemisphereLight('#c8e2ff', '#586c92', 1.24));
  const key = new THREE.SpotLight('#ffdfa0', 3.8, 26, 0.95, 0.5, 0.35);
  key.position.set(602.2, 5.2, 3.8); key.target.position.set(600, 1.4, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);
  beam(g, V(-1.6, 4.65, -1.2), V(-0.6, 0.5, -1.6), { r0: 0.25, r1: 1.4, color: '#ffe6ae', strength: 0.13 });
  shadows(g);
  return { g, keyPos: V(602.2, 5.2, 3.8) };
}

function drawBalloonLabel(mode) {
  const b = dyn.balLbl, ctx = b.ctx;
  ctx.clearRect(0, 0, 380, 200);
  ctx.fillStyle = 'rgba(24, 14, 38, 0.86)';
  ctx.beginPath(); ctx.roundRect(10, 12, 360, 176, 26); ctx.fill();
  ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 8; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (mode === 0) {
    ctx.fillStyle = '#ffe878'; ctx.font = '900 42px "Segoe UI Black", sans-serif';
    ctx.fillText('KONTROL ↑', 190, 68);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 38px "Segoe UI Black", sans-serif';
    ctx.fillText('İYİMSERLİK ↑', 190, 132);
  } else {
    ctx.fillStyle = '#ffe066'; ctx.font = '900 40px "Segoe UI Black", sans-serif';
    ctx.fillText('HIZLI · KOLAY', 190, 68);
    ctx.fillStyle = '#ff7280'; ctx.font = '900 44px "Segoe UI Black", sans-serif';
    ctx.fillText('DEV HEDEFLER!', 190, 132);
  }
  b.tex.needsUpdate = true;
}

// ================================================================ SET 5: 17 OCAK YILBAŞI SONRASI SPOR SALONU & KULE ÇÖKÜŞÜ (x = 800)
function buildOcakSporSalonu() {
  const g = new THREE.Group(); g.position.set(800, 0, 0);
  const wBack = mat('#ffffff', { map: festiveWallTex({ upper: '#cde2f0', dado: '#4c7b96', trim: '#e8bc54', panel: '#a8c6da' }) });
  const wSide = mat('#ffffff', { map: festiveWallTex({ upper: '#bed6e8', dado: '#426d88', trim: '#e8bc54', panel: '#9cbcd2' }) });
  buildEnclosedRoom(g, {
    w: 14, h: 6.0, d: 12,
    floorMat: mat('#ffffff', { map: gymFloorTex() }),
    ceilCol: '#eef4fc',
    backMat: wBack, sideMat: wSide, frontMat: wSide,
  });

  // Spor salonu penceresi (dışarıda kar) + yılbaşı süsleri hâlâ asılı!
  const winP = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), new THREE.MeshBasicMaterial({ map: winterWindowTex({ night: false }) }));
  winP.position.set(-2.2, 2.55, -5.88); g.add(winP);
  const winF = new THREE.Mesh(new THREE.BoxGeometry(2.86, 2.46, 0.10), mat('#f4f0e6'));
  winF.position.set(-2.2, 2.55, -5.94); g.add(winF);
  fairyGarland(g, [-4.8, 4.5, -5.76], [4.8, 4.5, -5.76], { sag: 0.40, n: 14, pine: true });
  hangingBauble(g, 1.9, 5.4, 4.15, -1.8, 0.16, '#de3446');
  hangingBauble(g, -1.9, 5.4, 4.20, -1.8, 0.16, '#f6cc4c');

  // Koşu bandı silueti (arka solda, karakterlere değmez!)
  const tmBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.18, 0.72), mat('#3a4a62'));
  tmBase.position.set(-2.35, 0.09, -2.85); g.add(tmBase);
  const tmBelt = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.04, 0.56), mat('#566882'));
  tmBelt.position.set(-2.35, 0.20, -2.85); g.add(tmBelt);
  const tmPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.16, 0.54), mat('#2c3c54'));
  tmPost.position.set(-2.96, 0.68, -2.85); g.add(tmPost);

  // Dönen "1 OCAK -> 17 OCAK" Takvimi (duvardan 10 cm önde!)
  const calBox = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.44, 0.10), mat('#ffffff'));
  calBox.position.set(1.28, 2.86, -5.84); g.add(calBox);
  const calB = makeCanvasBoard(1.30, 1.38, 380, 400);
  calB.mesh.position.set(1.28, 2.86, -5.77); g.add(calB.mesh);
  dyn.gymCal = calB;
  dyn.gymCalDay = -1;

  // DEV 4 BLOKLU HEDEF KULESİ (ilk aksaklıkta domino gibi devrilir!)
  const blockSpecs = [
    { txt: '50 KİTAP',    col: '#386c9c', y0: 0.28 },
    { txt: 'ŞEKER SIFIR', col: '#248a5c', y0: 0.78 },
    { txt: '2 SAAT SPOR', col: '#e08632', y0: 1.28 },
    { txt: '05:00 UYAN',  col: '#d83648', y0: 1.78 },
  ];
  dyn.towerBlocks = [];
  for (let i = 0; i < blockSpecs.length; i++) {
    const sp = blockSpecs[i];
    const grp = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.44, 0.44), mat(sp.col));
    grp.add(box);
    const lbl = makeCanvasBoard(1.08, 0.36, 320, 110);
    lbl.ctx.fillStyle = sp.col; lbl.ctx.fillRect(0, 0, 320, 110);
    lbl.ctx.strokeStyle = '#ffe066'; lbl.ctx.lineWidth = 6; lbl.ctx.strokeRect(5, 5, 310, 100);
    lbl.ctx.fillStyle = '#ffffff'; lbl.ctx.font = '900 40px "Segoe UI Black", sans-serif';
    lbl.ctx.textAlign = 'center'; lbl.ctx.textBaseline = 'middle';
    lbl.ctx.fillText(sp.txt, 160, 56);
    lbl.tex.needsUpdate = true;
    lbl.mesh.position.set(0, 0, 0.235);
    grp.add(lbl.mesh);
    grp.position.set(-0.22, sp.y0, -1.96);
    g.add(grp);
    dyn.towerBlocks.push({ grp, y0: sp.y0, idx: i });
  }

  // Yılbaşı Altın Süs Topu Formunda Dönen "?" Etkileşim Küresi ("Peki geçen yıl...")
  const qOrb = new THREE.Group();
  const qCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.18, 12), mat('#f4c84c'));
  qCap.position.y = 0.56; qOrb.add(qCap);
  const qBoard = makeCanvasBoard(1.18, 1.18, 320, 320);
  qBoard.ctx.fillStyle = '#c82e42';
  qBoard.ctx.beginPath(); qBoard.ctx.arc(160, 160, 136, 0, Math.PI * 2); qBoard.ctx.fill();
  qBoard.ctx.strokeStyle = '#ffe066'; qBoard.ctx.lineWidth = 16; qBoard.ctx.stroke();
  qBoard.ctx.fillStyle = '#ffe878'; qBoard.ctx.font = '900 185px "Segoe UI Black", sans-serif';
  qBoard.ctx.textAlign = 'center'; qBoard.ctx.textBaseline = 'middle';
  qBoard.ctx.fillText('?', 160, 174);
  qBoard.tex.needsUpdate = true;
  qOrb.add(qBoard.mesh);
  qOrb.position.set(-0.24, 2.24, -1.42);
  qOrb.scale.setScalar(0.001);
  g.add(qOrb);
  dyn.qOrb = qOrb;

  lampFixture(g, 0.0, 4.85, -1.2, { intensity: 6.2, range: 16, shadeCol: '#e8bc52' });
  g.add(new THREE.HemisphereLight('#d2eaff', '#687ca0', 1.25));
  const key = new THREE.SpotLight('#ffe2a4', 3.8, 26, 0.95, 0.5, 0.35);
  key.position.set(802.0, 5.2, 3.8); key.target.position.set(800, 1.3, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);
  shadows(g);
  return { g, keyPos: V(802.0, 5.2, 3.8) };
}

function drawGymCalendar(day) {
  const b = dyn.gymCal, c = b.ctx;
  c.fillStyle = '#fcfaf4'; c.fillRect(0, 0, 380, 400);
  c.fillStyle = '#c83042'; c.fillRect(0, 0, 380, 108);
  c.fillStyle = '#ffe066'; c.fillRect(0, 108, 380, 10);
  c.fillStyle = '#ffffff'; c.font = '900 50px "Segoe UI Black", sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('OCAK 2027', 190, 56);
  c.fillStyle = day >= 15 ? '#c82e40' : '#1e2c48';
  c.font = '900 176px "Segoe UI Black", sans-serif';
  c.fillText(String(day), 190, 256);
  b.tex.needsUpdate = true;
}

// ================================================================ SET 6: 2027 AYDINLIK KIŞ BULVARI — "TEK KÜÇÜK ALIŞKANLIK" (x = 1000)
function buildKisBulvari() {
  const g = new THREE.Group(); g.position.set(1000, 0, 0);
  // Aydınlık kış sabahı açık gökyüzü çevresi (360° tam kapalı, pencere çerçevesi yok!)
  const skyOut = new THREE.MeshBasicMaterial({ map: winterOutdoorSkyTex() });
  const sideSky = mat('#8ac0ee');
  buildEnclosedRoom(g, {
    w: 16, h: 7.4, d: 14,
    floorMat: mat('#ffffff', { map: winterBoulevardTex() }),
    ceilCol: '#98cef8',
    backMat: skyOut, sideMat: sideSky, frontMat: sideSky,
  });

  // İki yanda yılbaşı süslü sevimli kış ev cepheleri + altın sokak lambaları + çam ağaçları!
  const houseCols = ['#e6b68c', '#c8d8ec', '#e2a696', '#b8d8cc'];
  for (let i = 0; i < 4; i++) {
    const z = -4.2 + i * 2.5;
    for (const s of [-1, 1]) {
      const hx = s * 3.85;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 4.2, 2.2), mat(houseCols[(i + (s > 0 ? 1 : 0)) % 4]));
      body.position.set(hx, 2.1, z); g.add(body);
      // Karlı çatı saçağı
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.24, 2.38), mat('#f2f8ff'));
      roof.position.set(hx, 4.26, z); g.add(roof);
      // Yılbaşı çelengi
      festiveWreath(g, hx - s * 1.02, 2.55, z, 0.28);
    }
  }
  // Yılbaşı ışık çelenkleri bulvar üstünden çapraz geçer!
  fairyGarland(g, [-2.9, 4.0, -3.5], [2.9, 4.0, -3.5], { sag: 0.42, n: 12, pine: true });
  fairyGarland(g, [-2.9, 4.1, -1.0], [2.9, 4.1, -1.0], { sag: 0.38, n: 12, pine: true });
  christmasTree(g, -2.15, -4.15, 0.78, { gifts: true });
  christmasTree(g,  2.15, -4.15, 0.78, { gifts: true });

  // Sokak lambaları (sıcak HDR fener)
  for (const [lx, lz] of [[-2.35, -1.4], [2.35, -1.4]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.3, 10), mat('#2c3a50'));
    pole.position.set(lx, 1.65, lz); g.add(pole);
    const lOrb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), hdrMat(3.2, 2.4, 0.9));
    lOrb.layers.set(1); lOrb.position.set(lx, 3.40, lz); g.add(lOrb);
  }

  // Parlayan Altın Basamaklar ("küçük adımlar birleşir")
  dyn.steps = [];
  for (let i = 0; i < 4; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14 + i * 0.12, 0.42), mat('#f4c84c', { emissive: '#5a3e08', emissiveIntensity: 0.3 }));
    st.position.set(-1.35 + i * 0.68, (0.14 + i * 0.12) / 2, -2.55);
    st.scale.setScalar(0.001);
    g.add(st);
    dyn.steps.push(st);
  }

  // Rüzgârla uçup giden eski DEV LİSTE kâğıtları
  dyn.tornPages = [];
  for (let i = 0; i < 6; i++) {
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.50), new THREE.MeshBasicMaterial({ color: '#fff8ec', side: THREE.DoubleSide }));
    pg.layers.set(1); g.add(pg);
    dyn.tornPages.push({ mesh: pg, ph: i * 0.42 });
  }

  // TEK KÜÇÜK ALIŞKANLIK KARTI ("10 DK YÜRÜYÜŞ ✓") — pırıl pırıl zümrüt-altın yılbaşı kartı!
  const winCard = new THREE.Group();
  const wBox = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.72, 0.10), mat('#1f8a5e'));
  winCard.add(wBox);
  const wLbl = makeCanvasBoard(2.02, 0.62, 580, 180);
  wLbl.ctx.fillStyle = '#1a7a52'; wLbl.ctx.fillRect(0, 0, 580, 180);
  wLbl.ctx.strokeStyle = '#ffe066'; wLbl.ctx.lineWidth = 10; wLbl.ctx.strokeRect(8, 8, 564, 164);
  wLbl.ctx.fillStyle = '#ffe878'; wLbl.ctx.font = '900 44px "Segoe UI Black", sans-serif';
  wLbl.ctx.textAlign = 'center'; wLbl.ctx.textBaseline = 'middle';
  wLbl.ctx.fillText('✓ TEK KÜÇÜK ADIM', 290, 62);
  wLbl.ctx.fillStyle = '#ffffff'; wLbl.ctx.font = '800 38px "Segoe UI Black", sans-serif';
  wLbl.ctx.fillText('GÜNDE 10 DK YÜRÜYÜŞ', 290, 126);
  wLbl.tex.needsUpdate = true;
  wLbl.mesh.position.set(0, 0, 0.065);
  winCard.add(wLbl.mesh);
  winCard.position.set(-0.22, 2.52, -1.68);
  winCard.scale.setScalar(0.001);
  g.add(winCard);
  dyn.winCard = winCard;

  // Yumuşak süzülen kar taneleri
  dyn.snow = [];
  for (let i = 0; i < 40; i++) {
    const sn = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    sn.layers.set(1); g.add(sn);
    dyn.snow.push({
      mesh: sn,
      x: ((i * 67 % 100) / 100 - 0.5) * 5.2,
      y0: ((i * 31 % 100) / 100) * 4.2,
      z: -3.2 + ((i * 53 % 100) / 100) * 4.0,
      sp: 0.38 + (i % 4) * 0.10,
    });
  }

  g.add(new THREE.HemisphereLight('#dff0ff', '#6c84a8', 1.32));
  const key = new THREE.SpotLight('#ffe6ae', 3.9, 28, 0.95, 0.5, 0.35);
  key.position.set(1002.4, 5.8, 4.2); key.target.position.set(1000, 1.3, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);
  shadows(g);
  return { g, keyPos: V(1002.4, 5.8, 4.2) };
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
  DUR = ctx.duration || 58.85;

  sets.yilbasiTerasi  = buildYilbasiTerasi();
  sets.ajandaOdasi    = buildAjandaOdasi();
  sets.zihinStudyo    = buildZihinStudyo();
  sets.polivySalon    = buildPolivySalon();
  sets.ocakSporSalonu = buildOcakSporSalonu();
  sets.kisBulvari     = buildKisBulvari();

  for (const st of Object.values(sets)) ctx.scene.add(st.g);
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  // Tüm sahne, mimik, vokal efekt ve animasyon eşiklerini gerçek ses kelime saatlerine sabitle!
  T = {
    subati:        W('şubatı', 1),
    once:          W('Önce', 1),
    y2027:         W('2027,', 1),
    yillar:        W('yıllar!', 1),
    buGece:        W('Bu', 1),
    yarin:         W('Yarın', 1),
    ikiSaat:       W('iki', 1),
    seker:         W('şeker', 1),
    psikolojide:   W('Psikolojide', 1),
    birOcak1:      W('1', 1),
    eski:          W('eski', 1),
    yepyeni:       W('yepyeni', 1),
    bakin:         W('Bakın,', 1),
    y2002:         W("2002'de", 1),
    sahteUmut:     W('Sahte', 1),
    degisim:       W('Değişim', 1),
    kontrol:       W('kontrol', 1),
    degisimin:     W('Değişimin', 1),
    devHedef:      W('hedefler', 1),
    koyariz:       W('koyarız.', 1),
    aksaklik:      W('aksaklıktaysa', 1),
    benden:        W('Benden', 1),
    deyip:         W('deyip', 1),
    peki:          W('Peki', 1),
    oysa:          W('Oysa', 1),
    aliskanlik:    W('alışkanlık', 1),
    yeniYilin:     W('yılın', 1) - 0.28,
    haftalar:      W('haftalar', 1),
  };

  // Kamera yolu: 3-4 sn'de bir belirgin mekan veya açı/plan değişimi, TÜM karakterler %100 kadraj içi, 0.00s == DUR!
  cp = new CamPath([
    // 1A. SET 1 (YILBAŞI TERASI) — HOOK (0.00s REFERANS LOOP KADRAJI!)
    { t: 0.00,                 pos: [-0.04, 1.58, 5.42],   look: [0.00,   1.50, -1.55], fov: 49, creep: 0.20, drift: 0.04 },
    // 1B. SET 1 — GENİŞ KUTLAMA ("Önce hoş geldin 2027, mutlu yıllar!")
    { t: T.once - 0.08,        pos: [0.04,  1.66, 5.82],   look: [0.00,   1.58, -1.70], fov: 50, move: 'glide', dur: 0.65, creep: 0.22, drift: -0.05 },

    // 2A. SET 2 (1 OCAK AJANDA ODASI) — "Bu gece hepimiz aynıyız..."
    { t: T.buGece - 0.06,      pos: [199.92, 1.62, 5.44],  look: [199.94, 1.48, -1.60], fov: 49, move: 'whip',  dur: 0.50, creep: 0.16, drift: 0.03 },
    // 2B. SET 2 — ÇAPRAZ YAKIN PLAN ("Yarın beşte kalkacağım, iki saat spor, şeker sıfır!")
    { t: T.yarin - 0.10,       pos: [199.78, 1.68, 5.06],  look: [199.86, 1.60, -1.60], fov: 47, move: 'glide', dur: 0.85, creep: 0.16, drift: -0.02 },

    // 3A. SET 3 (ZİHİN BÖLÜNMESİ — TAZE BAŞLANGIÇ ETKİSİ) — "Psikolojide buna..."
    { t: T.psikolojide - 0.06, pos: [399.92, 1.60, 5.68],  look: [400.00, 1.50, -1.80], fov: 49, move: 'whip',  dur: 0.50, creep: 0.14, drift: 0.03 },
    // 3B. SET 3 — SOLA ("eski ben") YUMUŞAK KAYMA
    { t: T.birOcak1 - 0.08,    pos: [399.58, 1.58, 5.48],  look: [399.72, 1.48, -1.80], fov: 48, move: 'glide', dur: 0.90, creep: 0.12, drift: 0.02 },
    // 3C. SET 3 — SAĞA ("yepyeni ben 2027") PARLAK ÇİZGİ GEÇİŞİ!
    { t: T.yepyeni - 0.18,     pos: [400.42, 1.62, 5.45],  look: [400.28, 1.52, -1.80], fov: 48, move: 'glide', dur: 1.05, creep: 0.14, drift: -0.03 },

    // 4A. SET 4 (POLIVY & HERMAN SALONU) — "Bakın, mesele..." KIRILMA
    { t: T.bakin - 0.08,       pos: [599.90, 1.58, 5.48],  look: [599.96, 1.48, -1.65], fov: 48, move: 'whip',  dur: 0.50, creep: 0.14, drift: 0.03 },
    // 4B. SET 4 — DUVAR PANOSU ("2002'de psikologlar Janet Polivy ve Peter Herman...")
    { t: T.y2002 - 0.08,       pos: [600.06, 1.74, 5.32],  look: [599.92, 1.78, -2.30], fov: 47, move: 'glide', dur: 0.95, creep: 0.14, drift: -0.02 },
    // 4C. SET 4 — ŞİŞEN YILBAŞI BALONU ("Değişim kararı aldığımız an...")
    { t: T.degisim - 0.08,     pos: [599.86, 1.62, 5.48],  look: [599.92, 1.62, -1.70], fov: 48, move: 'glide', dur: 0.90, creep: 0.16, drift: 0.03 },
    // 4D. SET 4 — BALON AŞIRI ŞİŞME & PATLAMA ("[light chuckle] Değişimin hızlı ve kolay...")
    { t: T.degisimin - 0.25,   pos: [600.02, 1.66, 5.26],  look: [599.92, 1.64, -1.70], fov: 47, move: 'glide', dur: 0.85, creep: 0.14, drift: -0.02 },

    // 5A. SET 5 (17 OCAK SPOR SALONU) — "[sighs] İlk aksaklıktaysa 'Benden olmaz!'"
    { t: T.aksaklik - 0.42,    pos: [799.92, 1.60, 5.52],  look: [799.96, 1.48, -1.75], fov: 48, move: 'whip',  dur: 0.50, creep: 0.14, drift: 0.03 },
    // 5B. SET 5 — ETKİLEŞİM SORUSU ("Peki geçen yıl en hızlı bıraktığın karar hangisiydi?")
    { t: T.peki - 0.10,        pos: [800.12, 1.58, 5.06],  look: [800.02, 1.54, -1.30], fov: 46, move: 'glide', dur: 0.85, creep: 0.16, drift: -0.02 },

    // 6. SET 6 (2027 KIŞ BULVARI — TEK KÜÇÜK ALIŞKANLIK) — "Oysa 1 Ocak'ta..."
    { t: T.oysa - 0.06,        pos: [999.96, 1.62, 5.62],  look: [1000.00, 1.52, -1.70], fov: 49, move: 'whip',  dur: 0.50, creep: 0.16, drift: 0.03 },

    // 7. LOOP DÖNÜŞÜ -> SET 1 (YILBAŞI TERASI, 0.00s KADRAJI İLE BİREBİR AYNI!)
    { t: T.yeniYilin - 0.06,   pos: [-0.04, 1.58, 5.42],   look: [0.00,   1.50, -1.55], fov: 49, move: 'whip',  dur: 0.50, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.16, drift: 0.04 });

  // Darbe sarsıntıları (kick)
  cp.kick(T.once + 0.12, 0.85);          // Hoş geldin 2027 konfeti patlaması!
  cp.kick(T.devHedef + 0.35, 1.25);      // Şişen yılbaşı balonunun PATLAMASI!
  cp.kick(T.benden + 0.18, 0.90);        // 17 Ocak hedef kulesinin yıkılışı!
  cp.kick(T.aliskanlik + 0.08, 0.55);    // Tek küçük adım kartı oturuşu!

  // Olaya bağlı SFX işaretleri (audio/mix.py için)
  CUES.length = 0;
  CUES.push(
    { t: 0.03,                 type: 'bell_spark',  dur: 0.55 }, // Açılış yılbaşı çanı + hafif üfleme
    { t: T.once + 0.08,        type: 'confetti_pop', dur: 0.75 }, // Hoş geldin 2027 konfeti patlaması!
    { t: T.yillar - 0.05,      type: 'party_horn',  dur: 0.85 }, // Mutlu yıllar parti düdüğü (kaynana dili) üfleme!
    { t: T.buGece - 0.34,      type: 'whoosh',      dur: 0.48 }, // Teras -> Ajanda Odası
    { t: T.yarin + 0.05,       type: 'card_pop',    dur: 0.35 }, // Kart 1: 05:00 UYAN
    { t: T.ikiSaat + 0.05,     type: 'card_pop2',   dur: 0.35 }, // Kart 2: 2 SAAT SPOR
    { t: T.seker + 0.05,       type: 'card_pop3',   dur: 0.42 }, // Kart 3: ŞEKER SIFIR!
    { t: T.psikolojide - 0.34, type: 'whoosh',      dur: 0.48 }, // Ajanda -> Zihin Bölünmesi
    { t: T.yepyeni - 0.25,     type: 'shimmer',     dur: 0.95 }, // 2026 -> 2027 parlak çizgi parıltısı
    { t: T.bakin - 0.34,       type: 'whoosh',      dur: 0.48 }, // Zihin -> Polivy Salonu
    { t: T.sahteUmut - 0.05,   type: 'board_in',    dur: 0.55 }, // 2002 Polivy & Herman panosu
    { t: T.degisim + 0.15,     type: 'balloon_fill', dur: 2.80 }, // Balon şişme gıcırtı & gerilim
    { t: T.devHedef + 0.32,    type: 'balloon_pop', dur: 0.65 }, // Balon PAT!
    { t: T.aksaklik - 0.78,    type: 'whoosh',      dur: 0.48 }, // Salon -> 17 Ocak Spor Salonu
    { t: T.aksaklik - 0.15,    type: 'cal_flip',    dur: 0.65 }, // Takvim 1 -> 17 Ocak yaprak atma
    { t: T.benden + 0.10,      type: 'tower_crash', dur: 1.15 }, // Dev hedef kulesi domino yıkılışı!
    { t: T.peki + 0.05,        type: 'curious_pop', dur: 0.55 }, // Altın yılbaşı "?" küresi
    { t: T.oysa - 0.34,        type: 'whoosh',      dur: 0.48 }, // Spor Salonu -> 2027 Kış Bulvarı
    { t: T.aliskanlik - 0.08,  type: 'win_chime',   dur: 0.90 }, // "Tek küçük adım ✓" onay çanı
    { t: T.yeniYilin - 0.34,   type: 'whoosh',      dur: 0.48 }, // Kış Bulvarı -> Yılbaşı Terası Loop!
  );
}

// ---------------------------------------------------------------- FRAME
function activeSetName(camX) {
  let best = 'yilbasiTerasi', bestD = 1e9;
  for (const [name, st] of Object.entries(sets)) {
    const d = Math.abs(camX - st.g.position.x);
    if (d < bestD) { bestD = d; best = name; }
  }
  return best;
}

export function frame(t, { cam, env }) {
  const s = cp.apply(cam, t);

  // Vokal efekt haritasına bağlı MİKRO KAMERA YAKLAŞMASI (§4.6 — kesmesiz/zıplamasız!)
  const curiousHookK = bell(t, 0.06,               T.once - 0.20,      0.22); // [curious] açılış
  const excitedNYK   = bell(t, T.once - 0.05,      T.buGece - 0.35,    0.24); // [excited] Hoş geldin 2027!
  const chuckleK     = bell(t, T.degisimin - 0.60, T.degisimin + 0.45, 0.22); // [light chuckle] kıkırdama!
  const sighK        = bell(t, T.aksaklik - 0.85,  T.aksaklik + 0.35,  0.22); // [sighs] derin iç çekme!
  const curiousQK    = bell(t, T.peki - 0.05,      T.oysa - 0.38,      0.24); // [curious] etkileşim sorusu
  const whisperK     = bell(t, T.yeniYilin - 0.05, DUR - 0.55,         0.24); // [whispers] yılbaşı fısıltı loop

  const microZoom = curiousHookK * 1.3 + excitedNYK * 1.4 + chuckleK * 2.2 + sighK * 2.5 + curiousQK * 2.2;
  if (microZoom > 0.01 && s.moving < 0.05) {
    cam.fov = s.fov - microZoom;
    cam.updateProjectionMatrix();
  }

  const active = activeSetName(cam.position.x);
  for (const [name, st] of Object.entries(sets)) st.g.visible = (name === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(env, t, FPS);
  const bk = blinkAt(t, 17, [T.once, T.buGece, T.psikolojide, T.bakin, T.y2002, T.degisimin, T.aksaklik, T.peki, T.oysa, T.yeniYilin], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: IŞILTILI 2027 YILBAŞI TERASI (x = 0) — HOOK + KUTLAMA + KUSURSUZ LOOP (0.00s == DUR!)
  if (active === 'yilbasiTerasi') {
    const isLoop = t > 45;
    const isCelebrate = !isLoop && t >= T.once - 0.12;
    const settleK = isLoop ? S(clamp((t - (DUR - 0.52)) / 0.46, 0, 1)) : 0;

    // 3B Konfeti parçacıkları (t=0.00 ve t=DUR'da birebir aynı konum!)
    const confPhase = isLoop ? (t - T.yeniYilin) * (1 - settleK) : t;
    for (const cf of dyn.confetti) {
      const cyc = (confPhase * cf.sp) % 4.0;
      let y = cf.y0 - cyc;
      if (y < 0.35) y += 4.0;
      const x = cf.x + Math.sin(confPhase * 2.4 + cf.ph) * 0.24;
      cf.mesh.position.set(isLoop ? mix(x, cf.x, settleK) : x, isLoop ? mix(y, cf.y0, settleK) : y, cf.z);
      cf.mesh.rotation.set(confPhase * 3.2 + cf.ph, confPhase * 2.1 + cf.ph, confPhase * 1.6);
      if (isLoop && settleK > 0.98) cf.mesh.rotation.set(cf.ph, cf.ph, 0);
      if (!isLoop && t < 0.02) cf.mesh.rotation.set(cf.ph, cf.ph, 0);
    }

    // 3B Havai fişekler (t=0.00 ve t=DUR'da birebir aynı açılım!)
    for (const fw of dyn.fireworks) {
      const fTime = isLoop ? (t - T.yeniYilin) * (1 - settleK) : t;
      const u = (fTime * 0.55 + fw.ph) % 1.0;
      const rad = 0.25 + S(u) * 0.92;
      const sc = Math.sin(u * Math.PI) * 1.15 + 0.15;
      for (const r of fw.rays) {
        r.dot.position.set(r.dx * rad, r.dy * rad - u * u * 0.22, 0);
        r.dot.scale.setScalar(sc);
      }
    }

    // Arka 4 Yılbaşı Karakteri — 4 FARKLI DANS STİLİ + PARTİ DÜDÜĞÜ ÜFLEME!
    // (t=0.00 ve t=DUR'da başlangıç pozlarına pürüzsüz kilitlenir!)
    const partyAnimT = isLoop ? 0 : (isCelebrate ? t : t * 0.35);
    const liveAmp = isLoop ? (1 - settleK) * 0.55 : (isCelebrate ? 1.0 : 0.45);
    const blowWave = isLoop ? (1 - settleK) * 0.72 + settleK * 0.85 : (isCelebrate ? 0.55 + 0.45 * Math.sin(t * 9.0) : 0.85);

    const dKerem = danceMove(partyAnimT, 1, 0, liveAmp);
    cast.kerem.show();
    cast.kerem.place(-1.20, dKerem.hop, -1.78, cam, [1, 1, 1], 0.80, 0, 0, dKerem.squash);
    cast.kerem.castFrom(keyPos);
    cast.kerem.draw({
      expr: 'grin', look: 0.25,
      ...dKerem,
      partyBlow: blowWave, blowDir: 1, blowColor: '#e03446',
      blink: isLoop ? 0 : blinkAt(t, 21, [], FPS),
    });

    const dElif = danceMove(partyAnimT, 2, 1, liveAmp);
    cast.elif.show();
    cast.elif.place(-0.56, dElif.hop, -1.96, cam, [1, 1, 1], 0.79, 0, 0, dElif.squash);
    cast.elif.castFrom(keyPos);
    cast.elif.draw({
      expr: 'laugh', look: 0.18,
      ...dElif,
      propL: 'sparkler', sparkPhase: isLoop ? 0 : t * 6.0,
      partyBlow: isCelebrate ? 0.45 + 0.55 * Math.cos(t * 8.0) : 0.0, blowDir: 1, blowColor: '#2c92a8',
      blink: isLoop ? 0 : blinkAt(t, 23, [], FPS),
    });

    const dSelin = danceMove(partyAnimT, 3, 2, liveAmp);
    cast.selin.show();
    cast.selin.place(0.76, dSelin.hop, -1.96, cam, [1, 1, 1], 0.79, 0, 0, dSelin.squash);
    cast.selin.castFrom(keyPos);
    cast.selin.draw({
      expr: 'smile', look: -0.22,
      ...dSelin,
      propR: 'partyHorn',
      blink: isLoop ? 0 : blinkAt(t, 29, [], FPS),
    });

    const dMert = danceMove(partyAnimT, 4, 4, liveAmp);
    cast.mert.show();
    cast.mert.place(1.28, dMert.hop, -1.76, cam, [1, 1, 1], 0.80, 0, 0, dMert.squash);
    cast.mert.castFrom(keyPos);
    cast.mert.draw({
      expr: 'grin', look: -0.28,
      ...dMert,
      partyBlow: isCelebrate ? 0.5 + 0.5 * Math.sin(t * 7.5 + 1.2) : 0.72, blowDir: -1, blowColor: '#f0b83a',
      blink: isLoop ? 0 : blinkAt(t, 31, [], FPS),
    });

    // Önde Yılbaşı Özel Maskot! (0.00s == DUR piksel piksel kilitli, 4 arkadaşın hepsi görünür!)
    cast.mascot.show();
    const mg0 = talkGesture(0.0, 0, 9, [5, 1, 2, 3, 0]);
    const mgLive = talkGesture(isLoop ? (t - T.yeniYilin) : t, mouth, 9, [5, 1, 2, 3, 0], {
      whisper: isLoop ? whisperK * (1 - settleK) : 0,
    });
    const mg = isLoop ? {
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
    // Kutlama nefeslerinde ("görmez?" -> "Önce" arası 2.94..3.32s ve "mutlu yıllar!" çıkışı 5.75..6.22s) maskot da neşeli parti düdüğü üfler!
    const blow1 = (!isLoop && t > 2.94 && t < 3.34) ? Math.sin(clamp((t - 2.94) / 0.40, 0, 1) * Math.PI) : 0;
    const blow2 = (!isLoop && t > T.yillar + 0.10 && t < T.buGece - 0.08) ? Math.sin(clamp((t - (T.yillar + 0.10)) / 0.50, 0, 1) * Math.PI) : 0;
    const mascotBlow = Math.max(blow1, blow2);
    cast.mascot.place(0.14, 0.0, 0.78, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: isCelebrate ? 'grin' : ((isLoop && settleK < 0.7) ? 'smile' : 'neutral'),
      brow: isCelebrate ? 0.36 : ((isLoop && settleK < 0.7) ? 0.18 : 0.44),
      look: -0.14,
      ...mg,
      partyBlow: mascotBlow, blowDir: -1,
      mouth: (t >= DUR - 0.05 || mascotBlow > 0.2) ? 0 : mouth,
      blink: (isLoop && t > DUR - 0.35) ? 0 : bk,
    });
  }

  // ---- SET 2: 1 OCAK AJANDA ODASI (x = 200)
  if (active === 'ajandaOdasi') {
    const quoting = t >= T.yarin - 0.10 && t <= T.psikolojide - 0.32;
    // 3 hedef kartı sırayla pop-in animasyonuyla belirir!
    const cardTimes = [T.yarin - 0.05, T.ikiSaat - 0.05, T.seker - 0.05];
    for (let i = 0; i < dyn.goalCards.length; i++) {
      const sc = t >= cardTimes[i] ? backOut(clamp((t - cardTimes[i]) / 0.32, 0, 1)) : 0.001;
      dyn.goalCards[i].scale.setScalar(sc);
      dyn.goalCards[i].position.y = (i === 1 ? 2.48 : 2.07) + Math.sin(t * 3.4 + i) * 0.035;
    }

    // Kerem sandalyesinde gerçekten oturuyor (seated:true, omuzlar ve yazan el masanın üstünde %100 görünür!)
    const writeW = Math.sin(t * 14.0);
    cast.kerem.show();
    cast.kerem.place(199.44, 0.14, -1.86, cam, [1, 1, 1], 0.85, 0);
    cast.kerem.castFrom(keyPos);
    cast.kerem.draw({
      seated: true,
      expr: quoting ? 'grin' : 'focused',
      look: quoting ? 0.18 : 0.08,
      mouth: quoting ? mouth : 0,
      armL: [18, -72],
      armR: quoting ? [32 + Math.sin(t * 7.0) * 10, 62] : [20 + writeW * 6, -54 + writeW * 8],
      propR: 'pen',
      blink: blinkAt(t, 37, [T.yarin, T.seker], FPS),
    });

    // Maskot ön sağda [playfully] neşeli anlatıcı (%100 kadraj içi!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 13, [1, 2, 5, 3, 0]);
    cast.mascot.place(200.40, 0.0, 0.76, cam, [1, 1, 1], 0.74, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: quoting ? 'smile' : 'smug',
      brow: 0.22, look: -0.18,
      ...mg,
      mouth: quoting ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 3: ZİHİN BÖLÜNMESİ — ESKİ BEN 2026 | YEPYENİ BEN 2027 (x = 400)
  if (active === 'zihinStudyo') {
    const pulse = 1.0 + Math.sin(t * 5.0) * 0.08;
    dyn.divLine.scale.set(pulse, 1, pulse);
    dyn.janBadge.position.y = 2.32 + Math.sin(t * 3.0) * 0.04;

    // 2027 Kerem etrafında dönen altın yıldızlar
    for (let i = 0; i < dyn.newStars.length; i++) {
      const a = t * 2.2 + (i / dyn.newStars.length) * Math.PI * 2;
      dyn.newStars[i].position.set(1.02 + Math.cos(a) * 0.58, 1.55 + Math.sin(a * 1.5) * 0.40, -1.85 + Math.sin(a) * 0.22);
      dyn.newStars[i].rotation.y = t * 3.0;
    }

    // Sol: 2026 Eski Ben (mavi koltukta seated:true, %100 kadraj içi!)
    cast.keremEski.show();
    cast.keremEski.place(398.96, 0.0, -1.78, cam, [1, 1, 1], 0.82, 0);
    cast.keremEski.castFrom(keyPos);
    cast.keremEski.draw({
      seated: true,
      expr: 'worried', lid: 0.42, look: 0.22,
      armL: [14, -44], armR: [14, -44],
      tilt: 5,
      blink: blinkAt(t, 41, [], FPS),
    });

    // Sağ: 2027 Yepyeni Ben (zaferle kolları havada, %100 kadraj içi!)
    const cheer = danceMove(t, 5, 0, 0.85);
    cast.keremYeni.show();
    cast.keremYeni.place(401.02, cheer.hop, -1.86, cam, [1, 1, 1], 0.83, 0, 0, cheer.squash);
    cast.keremYeni.castFrom(keyPos);
    cast.keremYeni.draw({
      expr: 'proud', look: -0.22,
      ...cheer,
      blink: blinkAt(t, 43, [T.yepyeni], FPS),
    });

    // Maskot ortadaki altın çizginin önünde (%100 kadraj içi!)
    const maskX = mix(399.92, 400.12, S(clamp((t - (T.yepyeni - 0.5)) / 1.2, 0, 1)));
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 19, [2, 3, 1, 5, 0]);
    cast.mascot.place(maskX, 0.0, 0.76, cam, [1, 1, 1], 0.73, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t >= T.yepyeni - 0.1 ? 'smile' : 'neutral',
      brow: 0.18,
      look: t >= T.yepyeni - 0.1 ? 0.16 : -0.16,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 4: 2002 POLIVY & HERMAN SALONU + ŞİŞEN VE PATLAYAN BALON (x = 600)
  if (active === 'polivySalon') {
    const boardIn = t >= T.y2002 - 0.10 ? backOut(clamp((t - (T.y2002 - 0.10)) / 0.38, 0, 1)) : 0.001;
    const boardOut = t >= T.degisim - 0.15 ? 1 - S(clamp((t - (T.degisim - 0.15)) / 0.28, 0, 1)) : 1;
    dyn.polivyBoard.scale.setScalar(Math.max(0.001, boardIn * boardOut));

    // Balon şişme (Değişim kararı -> dev hedefler) ve PATLAMA! (max scale 1.16 — asla taşmaz!)
    const popTime = T.devHedef + 0.34;
    const isInflating = t >= T.degisim - 0.12 && t < popTime;
    const isPopped = t >= popTime;
    if (isInflating) {
      const growU = clamp((t - (T.degisim - 0.12)) / (popTime - (T.degisim - 0.12)), 0, 1);
      const wobble = Math.sin(t * (10 + growU * 18)) * 0.035 * growU;
      const sc = 0.36 + S(growU) * 0.80 + wobble;
      dyn.balloon.scale.set(sc, sc * (1.0 + wobble), sc);
      dyn.balloon.position.y = 2.02 + Math.sin(t * 3.2) * 0.05;
      const mode = t >= T.degisimin - 0.15 ? 1 : 0;
      if (mode !== dyn.balMode) { dyn.balMode = mode; drawBalloonLabel(mode); }
    } else {
      dyn.balloon.scale.setScalar(0.001);
    }

    // Patlayan balon parçaları fiziksel parabolle saçılır!
    for (const sh of dyn.popShards) {
      if (isPopped) {
        const dt = t - popTime;
        sh.mesh.visible = dt < 1.8;
        sh.mesh.position.set(
          -0.20 + sh.vx * dt,
          Math.max(0.08, 2.02 + sh.vy * dt - 4.2 * dt * dt),
          -1.70 + sh.vz * dt
        );
        sh.mesh.rotation.set(dt * 9, dt * 7, dt * 5);
      } else {
        sh.mesh.visible = false;
      }
    }

    // Yanlarda Selin & Mert (%100 kadraj içi!)
    const clap = danceMove(t, 6, 1, isInflating ? 0.85 : 0.25);
    cast.selin.show();
    cast.selin.place(598.98, 0.0, -2.02, cam, [1, 1, 1], 0.80, 0);
    cast.selin.castFrom(keyPos);
    cast.selin.draw({
      expr: isPopped ? 'surprised' : (isInflating ? 'grin' : 'smile'),
      look: 0.28,
      armL: isPopped ? [36, 78] : clap.armL,
      armR: isPopped ? [36, 78] : clap.armR,
      free: true,
      sweat: isPopped ? 0.7 : 0,
      blink: blinkAt(t, 53, [popTime], FPS),
    });

    const cheerM = danceMove(t, 7, 4, isInflating ? 0.78 : 0.22);
    cast.mert.show();
    cast.mert.place(600.88, 0.0, -2.10, cam, [1, 1, 1], 0.80, 0);
    cast.mert.castFrom(keyPos);
    cast.mert.draw({
      expr: isPopped ? 'surprised' : (isInflating ? 'proud' : 'neutral'),
      look: -0.28,
      armL: isPopped ? [32, 74] : cheerM.armL,
      armR: isPopped ? [32, 74] : cheerM.armR,
      free: true,
      sweat: isPopped ? 0.65 : 0,
      blink: blinkAt(t, 59, [popTime], FPS),
    });

    // Maskot ön sağda (%100 kadraj içi, asla sağdan kırpılmaz!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 23, [5, 1, 2, 4, 3, 0]);
    cast.mascot.place(600.34, 0.0, 0.78, cam, [1, 1, 1], 0.73, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: chuckleK > 0.22 ? 'laugh' : (isPopped ? 'smug' : (t < T.y2002 ? 'focused' : 'neutral')),
      brow: chuckleK > 0.22 ? 0.30 : (t < T.y2002 ? 0.20 : 0.12),
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 5: 17 OCAK SPOR SALONU & KULE ÇÖKÜŞÜ + ETKİLEŞİM SORUSU (x = 800)
  if (active === 'ocakSporSalonu') {
    const isQ = t >= T.peki - 0.14;
    // Takvim 1 -> 17 Ocak hızlı yaprak çevirir!
    const calU = clamp((t - (T.aksaklik - 0.35)) / 0.85, 0, 1);
    const day = Math.round(mix(1, 17, S(calU)));
    if (day !== dyn.gymCalDay) { dyn.gymCalDay = day; drawGymCalendar(day); }

    // Dev 4 bloklu hedef kulesi "Benden olmaz!" anında domino gibi yuvarlanıp yıkılır! (Maskotun SOLUNDA %100 okunaklı!)
    const crashT = T.benden + 0.06;
    for (const tb of dyn.towerBlocks) {
      const dt = Math.max(0, t - (crashT + (3 - tb.idx) * 0.08));
      const fall = S(clamp(dt / 0.55, 0, 1));
      const dir = tb.idx % 2 === 0 ? 1 : -1;
      tb.grp.position.set(
        -0.22 + dir * fall * (0.40 + tb.idx * 0.24),
        mix(tb.y0, 0.22, fall * fall),
        -1.96 + fall * (0.16 * (tb.idx - 1.5))
      );
      tb.grp.rotation.set(fall * 0.4 * dir, fall * 0.65 * dir, fall * 1.45 * dir);
    }

    // Yılbaşı süs topu "?" soruda açılır
    const qPop = isQ ? backOut(clamp((t - (T.peki - 0.06)) / 0.34, 0, 1)) : 0.001;
    dyn.qOrb.scale.setScalar(qPop);
    dyn.qOrb.rotation.y = Math.sin(t * 2.5) * 0.24;
    dyn.qOrb.position.y = 2.24 + Math.sin(t * 3.6) * 0.05;

    // Kerem: "Benden olmaz!" repliğini okuyup gerçekçi fiziksel faintAt animasyonuyla çöker!
    const quoting = t >= T.benden - 0.08 && t <= T.deyip + 0.02;
    const fallPose = faintAt(t, crashT + 0.06, -1, 3);
    cast.kerem.show();
    if (fallPose) {
      cast.kerem.place(798.96, fallPose.lift + fallPose.hop, -1.86, cam, [1, 1, 1], 0.82, 0, fallPose.roll, fallPose.squash);
      cast.kerem.castFrom(keyPos);
      cast.kerem.draw({
        ...fallPose,
        expr: quoting ? 'worried' : fallPose.expr,
        mouth: quoting ? mouth : fallPose.mouth,
      });
    } else {
      cast.kerem.place(798.96, 0.0, -1.86, cam, [1, 1, 1], 0.82, 0);
      cast.kerem.castFrom(keyPos);
      cast.kerem.draw({
        expr: 'worried', look: 0.22, sweat: 0.75,
        armL: [24, 52], armR: [24, 52],
        mouth: quoting ? mouth : 0,
        blink: blinkAt(t, 67, [T.benden], FPS),
      });
    }

    // Maskot: kuleyi örtmez, %100 kadraj içinde!
    const qSlide = S(clamp((t - (T.peki - 0.14)) / 0.52, 0, 1));
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 29, [0, 4, 1, 5, 2], { sigh: sighK });
    cast.mascot.place(mix(800.46, 800.28, qSlide), 0.0, 0.76, cam, [1, 1, 1], 0.74, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.22 ? 'worried' : (isQ ? 'smug' : 'neutral'),
      lid: sighK > 0.22 ? 0.40 : 0,
      brow: isQ ? 0.46 : 0.14,
      look: isQ ? -0.06 : -0.18,
      ...mg,
      mouth: quoting ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 6: 2027 AYDINLIK KIŞ BULVARI — TEK KÜÇÜK ALIŞKANLIK (x = 1000)
  if (active === 'kisBulvari') {
    const uBul = clamp((t - (T.oysa - 0.10)) / 4.8, 0, 1);
    // Eski dev liste kâğıtları rüzgârla uçup kaybolur!
    for (const pg of dyn.tornPages) {
      const dt = Math.max(0, t - (T.oysa + pg.ph * 0.35));
      pg.mesh.position.set(
        -0.8 + dt * 1.9,
        1.7 + Math.sin(dt * 4.5 + pg.ph) * 0.45 + dt * 0.55,
        -1.9 + Math.cos(dt * 3.0 + pg.ph) * 0.35
      );
      pg.mesh.rotation.set(dt * 4.0, dt * 3.2, dt * 5.0);
      pg.mesh.visible = dt < 2.1;
    }

    // Tek küçük adım kartı ("✓ TEK KÜÇÜK ADIM — GÜNDE 10 DK YÜRÜYÜŞ") pop-in!
    const wcPop = t >= T.aliskanlik - 0.45 ? backOut(clamp((t - (T.aliskanlik - 0.45)) / 0.36, 0, 1)) : 0.001;
    dyn.winCard.scale.setScalar(wcPop);
    dyn.winCard.position.y = 2.48 + Math.sin(t * 3.2) * 0.04;

    // Parlayan altın basamaklar sırayla çıkar!
    for (let i = 0; i < dyn.steps.length; i++) {
      const stU = backOut(clamp((t - (T.oysa + 0.4 + i * 0.42)) / 0.32, 0, 1));
      dyn.steps[i].scale.setScalar(Math.max(0.001, stU));
    }

    // Süzülen kar taneleri
    for (const sn of dyn.snow) {
      let y = sn.y0 - (t * sn.sp) % 4.2;
      if (y < 0.1) y += 4.2;
      sn.mesh.position.set(sn.x + Math.sin(t * 1.8 + sn.y0) * 0.18, y, sn.z);
    }

    // Kerem ve Elif yan yana gerçek yürüyüş eklem animasyonuyla neşeyle yürür!
    const walk1 = Math.sin(t * 7.8), walk2 = Math.sin(t * 7.8 + 1.8);
    const kx = 1000 + mix(-1.25, -0.05, S(uBul));
    const ex = 1000 + mix(-1.88, -0.70, S(uBul));

    cast.kerem.show();
    cast.kerem.place(kx, Math.abs(walk1) * 0.04, -1.74, cam, [1, 1, 1], 0.82, 0);
    cast.kerem.castFrom(keyPos);
    cast.kerem.draw({
      expr: 'smile', look: 0.28,
      armL: [22 + walk1 * 22, -38], armR: [22 - walk1 * 22, -38],
      legs: { L: [22 * walk1, 18 * Math.max(0, walk1)], R: [-22 * walk1, 18 * Math.max(0, -walk1)] },
      lean: 3,
      blink: blinkAt(t, 73, [], FPS),
    });

    cast.elif.show();
    cast.elif.place(ex, Math.abs(walk2) * 0.04, -1.94, cam, [1, 1, 1], 0.80, 0);
    cast.elif.castFrom(keyPos);
    cast.elif.draw({
      expr: 'proud', look: 0.26,
      armL: [20 + walk2 * 20, -40], armR: [20 - walk2 * 20, -40],
      legs: { L: [20 * walk2, 16 * Math.max(0, walk2)], R: [-20 * walk2, 16 * Math.max(0, -walk2)] },
      lean: 2.5,
      blink: blinkAt(t, 79, [], FPS),
    });

    // Maskot ön sağda (%100 kadraj içi, asla sağdan kırpılmaz!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 37, [1, 5, 2, 3, 0]);
    cast.mascot.place(1000.38, 0.0, 0.78, cam, [1, 1, 1], 0.74, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'smile', brow: 0.20, look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  return {
    bloom: 0.26,
    sat: 1.09,
    contrast: 1.04,
    vignette: 0.05,
    lift: [0.05, 0.058, 0.078],
    blur: s.moving > 0.12 ? 16 : 0,
  };
}

// ---------------------------------------------------------------- EKRAN YAZILARI & @bakinmesele FİLİGRANI (§7)
function pill(g, text, x, y, W, enter, exit, { bg = 'rgba(24, 34, 68, 0.90)', fg = '#ffffff', accent = '#f6cc4c', size = 34 } = {}) {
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
  // 0.00s ve DUR'da ekstra etiket kalmaz ki görsel loop kusursuz olsun!
  const topY = height * 0.178;
  pill(g, 'YILBAŞI KARARLARI NEDEN ÇÖKER?', width / 2, topY, width, ent(0.12, 0.26), ext(T.once - 0.20), {
    bg: 'rgba(156, 28, 46, 0.92)', accent: '#ffe066', size: 32,
  });
  pill(g, '★ HOŞ GELDİN 2027 · MUTLU YILLAR ★', width / 2, topY, width, ent(T.once + 0.06), ext(T.buGece - 0.34), {
    bg: 'rgba(26, 44, 88, 0.92)', accent: '#ffe066', size: 30,
  });
  pill(g, '1 OCAK · DEV LİSTELER', width / 2, topY, width, ent(T.buGece + 0.15), ext(T.psikolojide - 0.34), {
    accent: '#f6cc4c', size: 32,
  });
  pill(g, 'TAZE BAŞLANGIÇ ETKİSİ · 2014', width / 2, topY, width, ent(T.psikolojide + 0.12), ext(T.bakin - 0.34), {
    accent: '#56d8b4', size: 31,
  });
  pill(g, 'SAHTE UMUT SENDROMU · 2002', width / 2, topY, width, ent(T.y2002 + 0.10), ext(T.aksaklik - 0.65), {
    bg: 'rgba(148, 30, 48, 0.90)', accent: '#ffe066', size: 31,
  });
  pill(g, '17 OCAK · İLK AKSAKLIK', width / 2, topY, width, ent(T.aksaklik - 0.15), ext(T.peki - 0.24), {
    accent: '#e87862', size: 32,
  });
  pill(g, 'SENİN KARARIN HANGİSİYDİ?', width / 2, topY, width, ent(T.peki + 0.10), ext(T.oysa - 0.34), {
    accent: '#ffe066', size: 31,
  });
  pill(g, '2027 · TEK KÜÇÜK ALIŞKANLIK', width / 2, topY, width, ent(T.oysa + 0.12), ext(T.yeniYilin - 0.34), {
    bg: 'rgba(22, 98, 72, 0.92)', accent: '#ffe066', size: 31,
  });

  // Kapanış CTA metni: son 3 sn içinde hafif ve kısa; son kareye girmeden temizce sönümlenir (§3 & §7.1)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.35, 0.35), ext(DUR - 0.42, 0.28), {
    bg: 'rgba(24, 38, 74, 0.84)', accent: '#ffe066', size: 28,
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
