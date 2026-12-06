// stockholm-sendromu — 1973 Stockholm Banka Soygunu & Stockholm Sendromu
// MASTER-KURALLAR.md tam uyumlu + Kullanıcı Revizyonları:
//   - Tüm polis ve erkek karakterlerde iki bacakta da simetrik pantolon (hose) + polislerde altın rozet (badge)
//   - İki banka soyguncusu (soyguncu1 & soyguncu2): siyah domino göz maskesi (eyeMask), koyu bere, 3B para çuvalı
//   - Gerçek ceket verme & giyme: soyguncu1 kahverengi ceketini çıkarır (soyguncu1_nocoat), gerçek ceket taşınır ve Kristin (kristin_jacket) ceketli görünür!
//   - Çelik kasa kapısı sıfır clipping: rehineler önce kasa içine (z=-3.2) yürür, sonra ağır sürgülü çelik kapı önlerinden (z=-2.05) kapanır!
//   - Zengin, aydınlık açılış (0.00s) ve piksel piksel aynı kapanış (49.510s) — kusursuz loop!
import * as THREE from 'three';
import { stoneTex, woodTex } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'stockholm-sendromu';
export const FPS = 30;
export let DUR = 49.510;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const V = (...a) => new THREE.Vector3(...a);

// ---------------------------------------------------------------- ÖZGÜN DOKULAR
function stockholmSkyTex(topCol = '#4a88cf', midCol = '#8cc2ec', botCol = '#e8eef5', bldgCol = '#5a7394') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, topCol);
  gr.addColorStop(0.58, midCol);
  gr.addColorStop(1.0, botCol);
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);

  g.fillStyle = 'rgba(255, 255, 255, 0.76)';
  for (let i = 0; i < 8; i++) {
    const x = (i * 227 + 60) % 1024, y = 62 + (i % 3) * 52, rx = 74 + (i % 3) * 26;
    for (const ox of [-1024, 0, 1024]) {
      g.beginPath(); g.ellipse(x + ox, y, rx, 20, 0, 0, Math.PI * 2); g.fill();
    }
  }
  g.fillStyle = bldgCol;
  g.fillRect(0, 412, 1024, 100);
  for (let i = 0; i < 12; i++) {
    const bx = i * 86, h = 44 + (i % 4) * 18;
    g.fillRect(bx + 6, 412 - h, 72, h + 10);
    if (i % 3 === 0) {
      g.beginPath();
      g.moveTo(bx + 42, 412 - h - 38); g.lineTo(bx + 54, 412 - h); g.lineTo(bx + 30, 412 - h);
      g.closePath(); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function panelWallTex({ base = '#7da2b8', band = '#4b6e88', trim = '#e0b966', seam = '#648aa2', rep = [4, 2] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = seam; g.lineWidth = 3;
  for (let x = 24; x < 512; x += 128) g.strokeRect(x, 36, 96, 260);
  g.fillStyle = band; g.fillRect(0, 348, 512, 164);
  g.fillStyle = trim; g.fillRect(0, 342, 512, 10);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function vaultGridTex({ base = '#627c94', dark = '#455c72', line = '#8aa4bc', rep = [4, 2] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 16; y < 512; y += 64) {
    for (let x = 16; x < 512; x += 128) {
      g.fillStyle = dark; g.fillRect(x, y, 112, 48);
      g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, 108, 44);
      g.fillStyle = '#d8b664'; g.beginPath(); g.arc(x + 94, y + 24, 5, 0, Math.PI * 2); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function stripeWallpaperTex({ base = '#6e96a6', stripe = '#5b8292', trim = '#e4c274', rep = [5, 2] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.fillStyle = stripe;
  for (let x = 0; x < 512; x += 48) g.fillRect(x, 0, 20, 512);
  g.fillStyle = '#405a68'; g.fillRect(0, 388, 512, 124);
  g.fillStyle = trim; g.fillRect(0, 382, 512, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Soyguncunun elinden Kristin'in omuzlarına örtülen kıvrımlı, toon-stili yün ceket
function makeJacketProp() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  // Yumuşak sarkan kumaş kıvrımlı omuz ceketi (karakterlerle aynı mürdüm kontur + gölge tonu)
  const drawBody = () => {
    g.beginPath();
    g.moveTo(64, 62);
    g.quadraticCurveTo(128, 44, 192, 62);
    g.bezierCurveTo(222, 86, 228, 148, 212, 194);
    g.quadraticCurveTo(192, 206, 178, 184);
    g.quadraticCurveTo(176, 144, 168, 122);
    g.lineTo(164, 204);
    g.quadraticCurveTo(128, 218, 92, 204);
    g.lineTo(88, 122);
    g.quadraticCurveTo(80, 144, 78, 184);
    g.quadraticCurveTo(64, 206, 44, 194);
    g.bezierCurveTo(28, 148, 34, 86, 64, 62);
    g.closePath();
  };
  // Dış gölge & dolgu
  drawBody();
  const gr = g.createLinearGradient(40, 50, 210, 210);
  gr.addColorStop(0.0, '#9e6d44');
  gr.addColorStop(0.6, '#8c5e38');
  gr.addColorStop(1.0, '#623f24');
  g.fillStyle = gr; g.fill();
  g.strokeStyle = '#2a1a2c'; g.lineWidth = 9; g.stroke();
  // Yakalar (omuzdan sarkan lapel)
  g.fillStyle = '#b07e50';
  g.beginPath(); g.moveTo(128, 56); g.lineTo(92, 68); g.lineTo(106, 122); g.lineTo(128, 106); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(128, 56); g.lineTo(164, 68); g.lineTo(150, 122); g.lineTo(128, 106); g.closePath(); g.fill(); g.stroke();
  // Kumaş kat çizgileri & düğmeler
  g.strokeStyle = '#4a2e18'; g.lineWidth = 4.5;
  g.beginPath(); g.moveTo(128, 106); g.lineTo(128, 208); g.stroke();
  g.beginPath(); g.moveTo(104, 134); g.quadraticCurveTo(98, 166, 102, 196); g.stroke();
  g.beginPath(); g.moveTo(152, 134); g.quadraticCurveTo(158, 166, 154, 196); g.stroke();
  g.fillStyle = '#3d2412';
  for (const y of [136, 162, 188]) { g.beginPath(); g.arc(140, y, 5.5, 0, Math.PI * 2); g.fill(); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  mesh.layers.set(1);
  return mesh;
}

// 3B Para Çuvalı (üzerinde '$' işareti — soyguncuların yanında anında anlaşılır!)
function makeMoneyBag(x, z, sc = 1.0) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.scale.setScalar(sc);
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#e0cca0'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#2c6e44'; g.font = '900 130px "Segoe UI Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('$', 128, 138);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), new THREE.MeshLambertMaterial({ map: tex }));
  body.scale.set(1, 1.15, 0.9); body.position.y = 0.34; grp.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.16, 10), new THREE.MeshLambertMaterial({ color: '#d4be8e' }));
  neck.position.y = 0.72; grp.add(neck);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.025, 8, 14), new THREE.MeshLambertMaterial({ color: '#8a5228' }));
  tie.rotation.x = Math.PI / 2; tie.position.y = 0.65; grp.add(tie);
  return grp;
}

// ---------------------------------------------------------------- KARAKTERLER (§4.2 & §4.7)
export const LOOK = {
  mascot: MASCOT_LOOK,

  // 1a. Soyguncu 1 (Jan-Erik Olsson — Yün Ceketli, siyah domino göz maskesi, koyu bere, pantolon)
  soyguncu1: {
    body: 'coat', cloth: '#8c5e38', clothDark: '#5a3a20', sleeve: '#8c5e38', shirt: '#34363e',
    buttons: '#4a2e18', pocket: true, hose: '#282832',
    hat: 'beret', hatColor: '#22202a', eyeMask: '#1a1822',
    hairStyle: 'short', hairColor: '#3a2c22', mustache: '#2e221a',
    shoe: '#201c1c', height: 1.70, headW: 266, headH: 248, neutralShadow: true,
  },

  // 1b. Soyguncu 1 (Ceketini Kristin'e verdikten sonra: altındaki koyu çizgili kazak!)
  soyguncu1_nocoat: {
    body: 'coat', cloth: '#3c404c', clothDark: '#262832', sleeve: '#3c404c', pattern: 'stripes',
    hose: '#282832',
    hat: 'beret', hatColor: '#22202a', eyeMask: '#1a1822',
    hairStyle: 'short', hairColor: '#3a2c22', mustache: '#2e221a',
    shoe: '#201c1c', height: 1.70, headW: 266, headH: 248, neutralShadow: true,
  },

  // 2. Soyguncu 2 (Clark Olofsson — siyah göz maskesi, koyu çizgili soyguncu kazağı, omuz çantası, pantolon)
  soyguncu2: {
    body: 'coat', cloth: '#323640', clothDark: '#1e2028', sleeve: '#323640', pattern: 'stripes',
    hose: '#22242c', acc: ['bag'], bagColor: '#6e4e30',
    hat: 'beret', hatColor: '#1e1c26', eyeMask: '#1a1822',
    hairStyle: 'short', hairColor: '#4a3626',
    shoe: '#1c1a20', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 3a. Rehine 1 — Kristin (Ceketsiz: hardal 1973 elbisesi)
  kristin: {
    body: 'dress', cloth: '#d49a42', clothDark: '#9a6c28', bodice: '#b87e30', chemise: '#faf2df',
    sleeve: '#d49a42', hem: '#6e4a22',
    hairStyle: 'long', hairColor: '#c49a52',
    lashes: true, blush: true, earring: '#f0cc66', acc: ['necklace'], beadColor: '#f8ecc8',
    shoe: '#3e2a1e', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 3b. Rehine 1 — Kristin (Üzerine Soyguncu 1'in gerçek kahverengi yün ceketini giymiş hali!)
  kristin_jacket: {
    body: 'dress', cloth: '#d49a42', clothDark: '#9a6c28', bodice: '#b87e30', chemise: '#faf2df',
    sleeve: '#8c5e38', hem: '#6e4a22',
    overJacket: { col: '#8c5e38', dark: '#5a3a20', lapel: '#a8764a' },
    hairStyle: 'long', hairColor: '#c49a52',
    lashes: true, blush: true, earring: '#f0cc66',
    shoe: '#3e2a1e', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 4. Rehine 2 — Elisabeth (Kadın — 1973 teal elbise, topuz, krem şal)
  elisabeth: {
    body: 'dress', cloth: '#38847c', clothDark: '#225852', bodice: '#2c6c66', chemise: '#f4efe2',
    sleeve: '#38847c', hem: '#d8b66c',
    hairStyle: 'bun', hairColor: '#3a261e',
    lashes: true, blush: true, earring: '#e8c45e', acc: ['shawl'], shawl: '#e8d8b8',
    shoe: '#36241e', height: 1.59, headW: 254, headH: 240, neutralShadow: true,
  },

  // 5. Rehine 3 — Birgitta (Kadın — 1973 bordo elbise, örgülü saç)
  birgitta: {
    body: 'dress', cloth: '#a84e58', clothDark: '#743038', bodice: '#8c3c46', chemise: '#f8f0ec',
    sleeve: '#a84e58', hem: '#e2c278',
    hairStyle: 'braid', hairColor: '#7a3c28', ribbon: '#e8c264',
    lashes: true, blush: true, earring: '#f2cc68',
    shoe: '#382224', height: 1.58, headW: 254, headH: 240, neutralShadow: true,
  },

  // 6. Rehine 4 — Sven (Erkek — 1973 açık gri banka ceketi, bordo kravat, gözlük, tam pantolon)
  sven: {
    body: 'coat', cloth: '#8c96a4', clothDark: '#5e6674', sleeve: '#8c96a4', shirt: '#ffffff',
    tie: '#8c323a', buttons: '#3e4450', pocket: true, hose: '#586270',
    hairStyle: 'short', hairColor: '#6c5840', glasses: '#262028',
    shoe: '#2a2422', height: 1.67, headW: 262, headH: 246, neutralShadow: true,
  },

  // 7. Polis Memuru 1 (Erkek — 1973 lacivert üniforma, ALTIN ROZET, İKİ BACAKTA TAM PANTOLON!)
  polis1: {
    body: 'coat', cloth: '#2c446e', clothDark: '#1c2e4c', sleeve: '#2c446e', shirt: '#dce6f4',
    tie: '#1c2638', buttons: '#e2be58', pocket: true, badge: '#f4ca4c', hose: '#22365a',
    hat: 'beret', hatColor: '#1c2e4e',
    hairStyle: 'short', hairColor: '#4a3e36', mustache: '#42362e',
    shoe: '#1e1c22', height: 1.70, headW: 266, headH: 248, neutralShadow: true,
  },

  // 8. Polis Memuru 2 (Erkek — lacivert üniforma, ALTIN ROZET, İKİ BACAKTA TAM PANTOLON!)
  polis2: {
    body: 'coat', cloth: '#324c78', clothDark: '#203456', sleeve: '#324c78', shirt: '#e0e8f4',
    tie: '#1e283c', buttons: '#e2be58', pocket: true, badge: '#f4ca4c', hose: '#263c62',
    hat: 'beret', hatColor: '#203456',
    hairStyle: 'short', hairColor: '#76747c', glasses: '#221e28',
    shoe: '#1e1c22', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 9. Psikolog / Kriminolog (Erkek — sıcak kahve tüvit ceket, tam pantolon)
  psikolog: {
    body: 'coat', cloth: '#7c5e46', clothDark: '#543e2c', sleeve: '#7c5e46', shirt: '#f8f4ea',
    tie: '#2c6854', buttons: '#3e2c20', pocket: true, hose: '#4c3c30',
    hairStyle: 'short', hairColor: '#6a6670', beard: '#5e5a64', beardLen: 0.42, glasses: '#221c26',
    shoe: '#2a221c', height: 1.68, headW: 264, headH: 248, neutralShadow: true,
  },

  // 10. Modern Toksik Partner (Erkek — bordo ceket, tam pantolon)
  partner: {
    body: 'coat', cloth: '#7c3240', clothDark: '#501e28', sleeve: '#7c3240', shirt: '#e8e2de',
    buttons: '#3a1a22', pocket: true, hose: '#2e2a34',
    hairStyle: 'curly', hairColor: '#2a201e',
    shoe: '#241c1e', height: 1.69, headW: 264, headH: 248, neutralShadow: true,
  },

  // 11. Modern Sevgili (Kadın)
  sevgili: {
    body: 'dress', cloth: '#e08a58', clothDark: '#a65c34', bodice: '#c66e40', chemise: '#fcf4ea',
    sleeve: '#e08a58', hem: '#f2ca6c',
    hairStyle: 'long', hairColor: '#2c201c',
    lashes: true, blush: true, earring: '#f4ca58', acc: ['necklace'], beadColor: '#f8ecc8',
    shoe: '#3c2620', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 12. Modern Uyaran Arkadaş (Kadın)
  arkadas: {
    body: 'dress', cloth: '#4a6ea8', clothDark: '#304a78', bodice: '#3c5a8e', chemise: '#f2f6fc',
    sleeve: '#4a6ea8', hem: '#e8c46a',
    hairStyle: 'bun', hairColor: '#4a3224',
    lashes: true, blush: true, earring: '#e8c45e', acc: ['shawl'], shawl: '#d8e4f4',
    shoe: '#2a2430', height: 1.61, headW: 256, headH: 242, neutralShadow: true,
  },
};

// ---------------------------------------------------------------- YARDIMCI 3B İNŞA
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

function lampFixture(g, x, y, z, { r = 0.24, col = 0xffdd94, intensity = 5.5, range = 14 } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), mat('#3a3640'));
  cord.position.y = 0.7; grp.add(cord);
  const shadeM = new THREE.Mesh(new THREE.ConeGeometry(r * 1.5, r * 1.1, 14, 1, true), mat('#c89c46', { side: THREE.DoubleSide }));
  shadeM.position.y = 0.14; grp.add(shadeM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(r * 0.75, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.8, 2.1, 1.0) }));
  bulb.layers.set(1); grp.add(bulb);
  const pl = new THREE.PointLight(col, intensity, range, 1);
  pl.position.y = -0.15; grp.add(pl);
  g.add(grp);
  return grp;
}

function closedRoom(g, { w = 14, h = 6.2, d = 14, floorMat, wallMat, sideMat, ceilMat } = {}) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilMat || mat('#b8cce0'));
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
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  mesh.layers.set(1);
  return { c, ctx, tex, mesh, drawn: null };
}

// ---------------------------------------------------------------- SETLER
let C, W, cp;
const sets = {};
const cast = {};
const dyn = {};

// ---- SET 1: 1973 STOCKHOLM BANKA SALONU (x = 0) — SİNEMATİK HOOK & KUSURSUZ LOOP
function buildBanka() {
  const g = new THREE.Group(); g.position.x = 0;
  closedRoom(g, {
    w: 15, h: 6.4, d: 14,
    floorMat: mat('#cdd8e4', { map: stoneTex({ base: '#c4d0dc', line: '#90a0b2', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: panelWallTex({ base: '#7aa0b8', band: '#496c86', trim: '#e4be64', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: panelWallTex({ base: '#6c92aa', band: '#3e607a', trim: '#dab45a', rep: [4, 1] }) }),
    ceilMat:  mat('#e0eaf4'),
  });

  // İki mermer sütun (sağ-sol çerçeve)
  for (const sx of [-2.85, 2.85]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.2, 14), mat('#dce4ec'));
    col.position.set(sx, 3.1, -3.6); g.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.86), mat('#e4c068'));
    cap.position.set(sx, 6.08, -3.6); g.add(cap);
  }

  // Arkada klasik banka duvarı + altın çerçeveli "KREDİTBANKEN · 1973" tabelası
  const arch = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.8, 0.18), mat('#5c7c96'));
  arch.position.set(0, 1.9, -6.82); g.add(arch);
  const bankSign = makeCanvasBoard(3.6, 0.68, 512, 96);
  bankSign.ctx.fillStyle = '#243c58'; bankSign.ctx.fillRect(0, 0, 512, 96);
  bankSign.ctx.strokeStyle = '#e8c468'; bankSign.ctx.lineWidth = 8; bankSign.ctx.strokeRect(4, 4, 504, 88);
  bankSign.ctx.fillStyle = '#faf0d4'; bankSign.ctx.font = '900 38px "Segoe UI Black", sans-serif';
  bankSign.ctx.textAlign = 'center'; bankSign.ctx.textBaseline = 'middle';
  bankSign.ctx.fillText('KREDİTBANKEN · 1973', 256, 48);
  bankSign.tex.needsUpdate = true;
  bankSign.mesh.position.set(0, 3.35, -6.68); g.add(bankSign.mesh);

  // Soyguncuların yanında 3B Para Çuvalları ($)! (ilk karede soygun olduğu anında anlaşılır!)
  g.add(makeMoneyBag(1.58, -1.65, 0.95));
  g.add(makeMoneyBag(1.96, -1.95, 0.78));

  // Pirinç avize lambaları (sıcak kaynak + aydınlık)
  lampFixture(g, -1.5, 4.7, -1.0, { intensity: 6.4, range: 15 });
  lampFixture(g,  1.5, 4.7, -1.0, { intensity: 6.4, range: 15 });
  lampFixture(g,  0.0, 4.9,  1.8, { intensity: 4.8, range: 13 });

  g.add(new THREE.HemisphereLight('#b8d8f8', '#687c94', 1.18));
  const key = new THREE.SpotLight('#ffd894', 3.4, 24, 0.9, 0.5, 0.4);
  key.position.set(2.4, 5.4, 3.8); key.target.position.set(0, 1.2, -1.0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.5, 4.5, -1.0), V(-1.5, 0.2, -1.0), { r0: 0.25, r1: 1.5, color: '#ffe0a0', strength: 0.14 });
  beam(g, V( 1.5, 4.5, -1.0), V( 1.5, 0.2, -1.0), { r0: 0.25, r1: 1.5, color: '#ffe0a0', strength: 0.14 });

  shadows(g);
  return { g, keyPos: V(2.4, 5.4, 3.8) };
}

// ---- SET 2: ÇELİK KASA GİRİŞİ — SIFIR CLIPPING SÜRGÜLÜ ÇELİK KAPI + 6 GÜN SAYACI (x = 200)
function buildKasaGiris() {
  const g = new THREE.Group(); g.position.x = 200;
  closedRoom(g, {
    w: 15, h: 6.0, d: 14,
    floorMat: mat('#bac8d6', { map: stoneTex({ base: '#b2c0ce', line: '#7e8fa2', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: vaultGridTex({ base: '#5e7a94', dark: '#425b74', line: '#8aa4bc', rep: [4, 2] }) }),
    sideMat:  mat('#ffffff', { map: panelWallTex({ base: '#5a7892', band: '#3a546c', trim: '#d8b460', rep: [4, 1] }) }),
    ceilMat:  mat('#ccdce8'),
  });

  // Ön kasa duvarı (z = -2.20): ortada 2.8m genişlikte gerçek KAPI AÇIKLIĞI, sağ-sol kalın çelik duvarlar!
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.0, 0.42), mat('#4b6278'));
  wallL.position.set(-4.2, 3.0, -2.25); g.add(wallL);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.0, 0.42), mat('#4b6278'));
  wallR.position.set( 4.2, 3.0, -2.25); g.add(wallR);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 0.44), mat('#4b6278'));
  lintel.position.set(0, 4.65, -2.25); g.add(lintel);

  // Kasa kapısı altın-çelik çerçevesi
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.18, 0.50), mat('#e0bc64'));
  frameTop.position.set(0, 3.30, -2.22); g.add(frameTop);

  // AĞIR SÜRGÜLÜ ÇELİK KASA KAPISI (z = -1.96 — rehineler z = -3.25'e girdikten sonra önlerinden soldan sağa kayarak kapanır!)
  const slidingDoor = new THREE.Group();
  slidingDoor.position.set(-2.95, 1.62, -1.94);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2.96, 3.24, 0.24), mat('#7a94ac'));
  slidingDoor.add(slab);
  // Çelik şeritler
  for (const sy of [-0.95, 0.95]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.12, 0.28), mat('#546c84'));
    bar.position.y = sy; slidingDoor.add(bar);
  }
  const wheel = new THREE.Group();
  wheel.position.set(0.35, 0.0, 0.18);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 10, 20), mat('#e8c468')));
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 8), mat('#e8c468'));
    sp.rotation.z = (i * Math.PI) / 4; wheel.add(sp);
  }
  slidingDoor.add(wheel);
  g.add(slidingDoor);
  dyn.vaultDoor = slidingDoor;
  dyn.vaultWheel = wheel;

  // 3B Animasyonlu "6 GÜN" Takvim / Sayaç Panosu (üst etiketin hemen altında, kadraj içinde tam ortalı!)
  const cal = makeCanvasBoard(1.52, 1.12, 512, 384);
  cal.mesh.position.set(0.28, 2.38, -1.55);
  g.add(cal.mesh);
  dyn.dayBoard = cal;

  // Hem kasa dışı hem kasa içi aydınlatması (içeri giren rehineler aydınlık görünür!)
  lampFixture(g, -1.6, 4.5,  0.4, { intensity: 6.2, range: 14 });
  lampFixture(g,  1.6, 4.5,  0.4, { intensity: 5.8, range: 14 });
  lampFixture(g,  0.0, 4.4, -3.8, { intensity: 5.8, range: 12 });

  g.add(new THREE.HemisphereLight('#a8ccf0', '#586e86', 1.05));
  const key = new THREE.SpotLight('#ffd894', 3.4, 24, 0.9, 0.5, 0.4);
  key.position.set(202.2, 5.2, 3.6); key.target.position.set(200, 1.4, -1.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(202.2, 5.2, 3.6) };
}

function redrawDayBoard(board, dayNum) {
  if (board.drawn === dayNum) return;
  board.drawn = dayNum;
  const { ctx, c } = board;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#faf4e6';
  ctx.beginPath(); ctx.roundRect(16, 16, c.width - 32, c.height - 32, 24); ctx.fill();
  ctx.strokeStyle = '#2a1a2c'; ctx.lineWidth = 10; ctx.stroke();
  ctx.fillStyle = '#c84248';
  ctx.beginPath(); ctx.roundRect(16, 16, c.width - 32, 92, [24, 24, 0, 0]); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 44px "Segoe UI Black", "Arial Black", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('AĞUSTOS 1973', c.width / 2, 64);
  ctx.fillStyle = '#22283a'; ctx.font = '900 120px "Segoe UI Black", "Arial Black", sans-serif';
  ctx.fillText(`${dayNum} GÜN`, c.width / 2, 232);
  board.tex.needsUpdate = true;
}

// ---- SET 3: NORRMALMSTORG MEYDANI — POLİS KUŞATMASI (x = 400)
function buildMeydan() {
  const g = new THREE.Group(); g.position.x = 400;

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(28, 32, 18),
    new THREE.MeshBasicMaterial({ map: stockholmSkyTex(), side: THREE.BackSide })
  );
  sky.layers.set(1); g.add(sky);

  const fl = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), mat('#c2ceda', { map: stoneTex({ base: '#b6c4d2', line: '#7c8ea0', rep: [14, 14] }) }));
  fl.rotation.x = -Math.PI / 2; g.add(fl);

  // Arkada 1973 Kreditbanken binası
  const bank = new THREE.Mesh(new THREE.BoxGeometry(10.5, 6.2, 3.0), mat('#e0cca4'));
  bank.position.set(0, 3.1, -6.4); g.add(bank);
  const bankBase = new THREE.Mesh(new THREE.BoxGeometry(10.7, 1.5, 3.12), mat('#68809a'));
  bankBase.position.set(0, 0.75, -6.4); g.add(bankBase);
  for (let i = -3; i <= 3; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.45), mat('#3a5c7a'));
    win.position.set(i * 1.32, 3.6, -4.86); g.add(win);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 0.14), mat('#f0e6d2'));
    sill.position.set(i * 1.32, 2.84, -4.84); g.add(sill);
  }
  const sign = makeCanvasBoard(3.8, 0.72, 512, 96);
  sign.ctx.fillStyle = '#243a56'; sign.ctx.fillRect(0, 0, 512, 96);
  sign.ctx.strokeStyle = '#e8c468'; sign.ctx.lineWidth = 8; sign.ctx.strokeRect(4, 4, 504, 88);
  sign.ctx.fillStyle = '#f8e6b4'; sign.ctx.font = '900 44px "Segoe UI Black", sans-serif';
  sign.ctx.textAlign = 'center'; sign.ctx.textBaseline = 'middle';
  sign.ctx.fillText('STOCKHOLM BANKA', 256, 48);
  sign.tex.needsUpdate = true;
  sign.mesh.position.set(0, 5.1, -4.82); g.add(sign.mesh);

  for (const sx of [-9.5, 9.5]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.4, 14), mat(sx < 0 ? '#a8bfd4' : '#d6bea0'));
    sb.position.set(sx, 3.2, -1.0); g.add(sb);
  }

  // Polis barikatları (polislerin arkasında z=-2.65'te — asla bacaklarla çakışmaz!)
  for (const bx of [-1.85, 1.85]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 0.12), mat('#e8be42'));
    bar.position.set(bx, 0.78, -2.65); g.add(bar);
    for (const lx of [-0.68, 0.68]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.84, 0.10), mat('#4e5a6c'));
      leg.position.set(bx + lx, 0.42, -2.65); g.add(leg);
    }
  }

  // 1970'ler Polis Aracı (sağ-arka, mavi-kırmızı tepe lambalı)
  const car = new THREE.Group();
  car.position.set(2.9, 0, -3.4); car.rotation.y = -0.35;
  const carBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 1.28), mat('#2c446c'));
  carBody.position.set(0, 0.56, 0); car.add(carBody);
  const carTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 1.16), mat('#e8eef4'));
  carTop.position.set(-0.1, 1.18, 0); car.add(carTop);
  const beaconL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.4, 1.5, 3.2) }));
  beaconL.position.set(-0.1, 1.56, -0.24); beaconL.layers.set(1); car.add(beaconL);
  const beaconR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(3.2, 0.5, 0.4) }));
  beaconR.position.set(-0.1, 1.56,  0.24); beaconR.layers.set(1); car.add(beaconR);
  dyn.beaconL = beaconL; dyn.beaconR = beaconR;
  g.add(car);

  g.add(new THREE.HemisphereLight('#d6ecff', '#8ea4bc', 1.65));
  const sun = new THREE.DirectionalLight('#ffe6b4', 1.85);
  sun.position.set(406.0, 10.0, 8.0); sun.target.position.set(400, 1.2, -2.5);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  g.add(sun, sun.target);

  shadows(g);
  return { g, keyPos: V(406.0, 10.0, 8.0) };
}

// ---- SET 4: ÇELİK KASA İÇİ — GERÇEK CEKET VERME & GİYME (x = 600)
function buildKasaIci() {
  const g = new THREE.Group(); g.position.x = 600;
  closedRoom(g, {
    w: 12, h: 5.4, d: 12,
    floorMat: mat('#b4c2d0', { map: stoneTex({ base: '#a6b6c6', line: '#74869a', rep: [5, 5] }) }),
    wallMat:  mat('#ffffff', { map: vaultGridTex({ base: '#5c7894', dark: '#425c76', line: '#86a2be', rep: [4, 2] }) }),
    sideMat:  mat('#ffffff', { map: vaultGridTex({ base: '#54708c', dark: '#3c546e', line: '#7e9ab6', rep: [4, 2] }) }),
    ceilMat:  mat('#c4d4e4'),
  });

  // Gerçek taşınan kahverengi yün ceket objesi (Soyguncu 1 çıkarır -> Kristin'e uzatır -> Kristin giyer!)
  const jacketProp = makeJacketProp();
  jacketProp.position.set(-0.55, 1.05, -0.95);
  jacketProp.visible = false;
  g.add(jacketProp);
  dyn.jacketProp = jacketProp;

  // 3B Uzun İp (18.2s'de Elisabeth'in yürüme koridoru bağlantısı)
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.0, 8), mat('#d8b674'));
  rope.rotation.z = Math.PI / 2;
  rope.position.set(1.1, 0.82, -1.25);
  g.add(rope);
  dyn.rope = rope;

  // Köşede 3B para çuvalı (kasa içi soygun atmosferi)
  g.add(makeMoneyBag(-2.1, -2.2, 0.85));

  lampFixture(g, -0.8, 4.3, -0.8, { intensity: 6.4, range: 13 });
  lampFixture(g,  1.6, 4.3, -0.8, { intensity: 5.6, range: 13 });
  beam(g, V(-0.8, 4.1, -0.8), V(-0.8, 0.2, -0.8), { r0: 0.22, r1: 1.4, color: '#ffdfa0', strength: 0.16 });

  g.add(new THREE.HemisphereLight('#a4c8ec', '#526880', 1.05));
  const key = new THREE.SpotLight('#ffd890', 3.4, 22, 0.9, 0.5, 0.4);
  key.position.set(601.8, 4.8, 3.2); key.target.position.set(600, 1.2, -1.0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(601.8, 4.8, 3.2) };
}

// ---- SET 5: KIRMIZI ÇEVİRMELİ TELEFON KÖŞESİ — DORUK (x = 800)
function buildTelefon() {
  const g = new THREE.Group(); g.position.x = 800;
  closedRoom(g, {
    w: 13, h: 5.8, d: 13,
    floorMat: mat('#c4b49c', { map: woodTex({ base: '#9e744c', line: '#6c4a2c', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: stripeWallpaperTex({ base: '#6e96a8', stripe: '#5a8294', trim: '#e4c274', rep: [5, 1] }) }),
    sideMat:  mat('#ffffff', { map: stripeWallpaperTex({ base: '#628a9c', stripe: '#4e7688', trim: '#dcb86a', rep: [5, 1] }) }),
    ceilMat:  mat('#e2e8f0'),
  });

  const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.86, 0.78), mat('#ffffff', { map: woodTex({ base: '#7e5232', line: '#52321c', rep: [2, 1] }) }));
  tbl.position.set(-1.28, 0.43, -1.25); g.add(tbl);

  const ph = new THREE.Group(); ph.position.set(-1.22, 0.92, -1.12);
  ph.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.34), mat('#cc363c')));
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16), mat('#f4efe4'));
  dial.rotation.x = Math.PI / 3; dial.position.set(0, 0.08, 0.16); ph.add(dial);
  const handset = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.11), mat('#d83c42'));
  handset.position.set(0, 0.17, -0.02); ph.add(handset);
  g.add(ph);
  dyn.phoneHandset = handset;

  const card = makeCanvasBoard(1.88, 1.10, 512, 300);
  card.ctx.fillStyle = 'rgba(24, 42, 66, 0.94)';
  card.ctx.beginPath(); card.ctx.roundRect(12, 12, 488, 276, 26); card.ctx.fill();
  card.ctx.strokeStyle = '#f2be4c'; card.ctx.lineWidth = 8; card.ctx.stroke();
  card.ctx.fillStyle = '#f2be4c'; card.ctx.font = '900 30px "Segoe UI Black", sans-serif';
  card.ctx.textAlign = 'center'; card.ctx.textBaseline = 'middle';
  card.ctx.fillText('BAŞBAKAN HATTI · 1973', 256, 72);
  card.ctx.fillStyle = '#ffffff'; card.ctx.font = '800 31px "Segoe UI Black", sans-serif';
  card.ctx.fillText('"ONLARA GÜVENİYORUM!"', 256, 152);
  card.ctx.fillStyle = '#ff6b6b'; card.ctx.font = '900 28px "Segoe UI Black", sans-serif';
  card.ctx.fillText('✕ POLİSE GÜVEN YOK', 256, 224);
  card.tex.needsUpdate = true;
  card.mesh.position.set(0.12, 2.76, -1.75);
  card.mesh.scale.setScalar(0.01);
  g.add(card.mesh);
  dyn.pmCard = card.mesh;

  lampFixture(g, -0.8, 4.4, -0.6, { intensity: 6.2, range: 14 });
  lampFixture(g,  1.8, 4.4,  0.4, { intensity: 5.2, range: 13 });

  g.add(new THREE.HemisphereLight('#accdf0', '#60748c', 1.05));
  const key = new THREE.SpotLight('#ffd896', 3.4, 22, 0.9, 0.5, 0.4);
  key.position.set(802.2, 5.0, 3.4); key.target.position.set(800, 1.3, -1.1);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(802.2, 5.0, 3.4) };
}

// ---- SET 6: PSİKOLOJİ STÜDYOSU — STOCKHOLM SENDROMU DİYAGRAMI (x = 1000)
function buildStudyo() {
  const g = new THREE.Group(); g.position.x = 1000;
  closedRoom(g, {
    w: 14, h: 6.0, d: 14,
    floorMat: mat('#c8bba4', { map: woodTex({ base: '#a6825c', line: '#785a3a', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: panelWallTex({ base: '#5a84a4', band: '#365874', trim: '#e6c268', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: panelWallTex({ base: '#4e7898', band: '#2e4e68', trim: '#dcb85e', rep: [4, 1] }) }),
    ceilMat:  mat('#dce8f4'),
  });

  const board = makeCanvasBoard(2.35, 1.38, 640, 368);
  board.ctx.fillStyle = '#faf5ea';
  board.ctx.beginPath(); board.ctx.roundRect(12, 12, 616, 344, 24); board.ctx.fill();
  board.ctx.strokeStyle = '#2a1a2c'; board.ctx.lineWidth = 10; board.ctx.stroke();
  board.ctx.fillStyle = '#263c58'; board.ctx.font = '900 32px "Segoe UI Black", sans-serif';
  board.ctx.textAlign = 'center'; board.ctx.textBaseline = 'middle';
  board.ctx.fillText('HAYATTA KALMA MEKANİZMASI', 320, 62);
  const boxes = [
    { x: 112, t: 'TEHLİKE', col: '#c8484e' },
    { x: 320, t: 'NEZAKET', col: '#e2a634' },
    { x: 528, t: 'GÜÇLÜ BAĞ', col: '#3a7cb0' },
  ];
  for (const b of boxes) {
    board.ctx.fillStyle = b.col;
    board.ctx.beginPath(); board.ctx.roundRect(b.x - 84, 124, 168, 124, 18); board.ctx.fill();
    board.ctx.strokeStyle = '#2a1a2c'; board.ctx.lineWidth = 6; board.ctx.stroke();
    board.ctx.fillStyle = '#ffffff'; board.ctx.font = '900 22px "Segoe UI Black", sans-serif';
    board.ctx.fillText(b.t, b.x, 186);
  }
  board.ctx.fillStyle = '#2a1a2c'; board.ctx.font = '900 36px sans-serif';
  board.ctx.fillText('→', 216, 186); board.ctx.fillText('→', 424, 186);
  board.ctx.fillStyle = '#485a70'; board.ctx.font = '800 24px "Segoe UI", sans-serif';
  board.ctx.fillText('Beyin küçük şefkat kırıntısına tutunur', 320, 304);
  board.tex.needsUpdate = true;
  board.mesh.position.set(0.02, 2.72, -2.25);
  g.add(board.mesh);
  dyn.psychBoard = board.mesh;

  const crumb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 1),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.8, 0.5) })
  );
  crumb.position.set(-0.92, 1.62, -0.95);
  crumb.layers.set(1);
  g.add(crumb);
  dyn.crumb = crumb;

  lampFixture(g, -1.6, 4.6, -0.6, { intensity: 6.0, range: 14 });
  lampFixture(g,  1.6, 4.6, -0.6, { intensity: 6.0, range: 14 });

  g.add(new THREE.HemisphereLight('#b0d2f4', '#5c7088', 1.08));
  const key = new THREE.SpotLight('#ffda96', 3.4, 24, 0.9, 0.5, 0.4);
  key.position.set(1002.4, 5.2, 3.6); key.target.position.set(1000, 1.3, -1.2);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(1002.4, 5.2, 3.6) };
}

// ---- SET 7: MODERN OTURMA ODASI — TOKSİK İLİŞKİ AYNASI (x = 1200)
function buildEv() {
  const g = new THREE.Group(); g.position.x = 1200;
  closedRoom(g, {
    w: 14, h: 5.8, d: 14,
    floorMat: mat('#d0c0a6', { map: woodTex({ base: '#b28e66', line: '#866848', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: panelWallTex({ base: '#789cb6', band: '#4a6e8c', trim: '#e6c678', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: panelWallTex({ base: '#6c90aa', band: '#40627e', trim: '#dcc070', rep: [4, 1] }) }),
    ceilMat:  mat('#e6edf4'),
  });

  const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.78, 0.92), mat('#4e6e88'));
  sofa.position.set(-0.2, 0.39, -2.55); g.add(sofa);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 0.24), mat('#3e5c76'));
  sofaBack.position.set(-0.2, 0.96, -2.92); g.add(sofaBack);

  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.8), new THREE.MeshBasicMaterial({ map: stockholmSkyTex('#68a4e6', '#a4d2f8', '#f2ece0', '#7c96b2') }));
  winPane.position.set(-2.4, 2.7, -6.92); winPane.layers.set(1); g.add(winPane);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.98, 0.08), mat('#f4eee2'));
  winFrame.position.set(-2.4, 2.7, -6.97); g.add(winFrame);

  const heart = new THREE.Group();
  heart.position.set(-0.42, 1.68, -0.95);
  const hOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.5, 1.3, 0.7) }));
  hOrb.layers.set(1); heart.add(hOrb);
  heart.scale.setScalar(0.01);
  g.add(heart);
  dyn.affectionOrb = heart;

  lampFixture(g, -1.6, 4.5, -0.4, { intensity: 6.2, range: 14 });
  lampFixture(g,  1.8, 4.5, -0.4, { intensity: 5.8, range: 14 });

  g.add(new THREE.HemisphereLight('#b6d6f6', '#627488', 1.1));
  const key = new THREE.SpotLight('#ffdc9c', 3.4, 24, 0.9, 0.5, 0.4);
  key.position.set(1202.2, 5.0, 3.6); key.target.position.set(1200, 1.3, -1.0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(1202.2, 5.0, 3.6) };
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
export function setup(ctx) {
  C = ctx;
  W = wordTimes(ctx.words);
  DUR = ctx.duration || 49.510;

  sets.banka     = buildBanka();
  sets.kasaGiris = buildKasaGiris();
  sets.meydan    = buildMeydan();
  sets.kasaIci   = buildKasaIci();
  sets.telefon   = buildTelefon();
  sets.studyo    = buildStudyo();
  sets.ev        = buildEv();

  for (const st of Object.values(sets)) ctx.scene.add(st.g);
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  const tPolise    = W('polise', 1);      // 2.64s
  const t1973      = W("1973'te", 1);     // 4.52s
  const tTam       = W('Tam', 1);         // 9.64s
  const tAma       = W('Ama', 1);         // 11.54s
  const tSoyguncu2 = W('Soyguncu,', 2);   // 15.20s
  const tDar       = W('Dar', 1);         // 17.94s
  const tSonuc     = W('Sonuç?', 1);      // 21.40s
  const tBasbakan  = W("Başbakan'ı", 1);  // 24.34s
  const tBakin     = W('Bakın,', 1);      // 26.42s
  const tPsikolog  = W('Psikologlar', 1); // 34.56s
  const tAyni      = W('Aynı', 1);        // 36.78s
  const tSana      = W('Sana', 1);        // 39.64s
  const tTanidik   = W('Tanıdık', 1);     // 46.98s
  const tIste      = W('İşte', 1);        // 47.92s

  cp = new CamPath([
    // 1. BANKA SALONU HOOK (0.00..4.52s) — 0.00s REFERANS KADRAJI!
    { t: 0.00,              pos: [-0.22, 1.54, 5.25],    look: [0.00, 1.26, -0.95],   fov: 47, creep: 0.22, drift: 0.06 },
    { t: tPolise - 0.10,    pos: [0.34, 1.50, 4.82],     look: [-0.06, 1.24, -0.88],  fov: 46, move: 'glide', dur: 1.05, creep: 0.22 },

    // 2. ÇELİK KASA GİRİŞİ (4.52..11.54s)
    { t: t1973 - 0.06,      pos: [199.45, 1.58, 5.25],   look: [200.00, 1.32, -1.45], fov: 47, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.06 },
    { t: tTam - 0.08,       pos: [200.55, 1.62, 4.85],   look: [200.22, 1.50, -1.55], fov: 46, move: 'glide', dur: 1.05, creep: 0.20 },

    // 3. NORRMALMSTORG MEYDANI — POLİS KUŞATMASI (11.54..15.20s)
    { t: tAma - 0.06,       pos: [399.55, 1.58, 5.35],   look: [400.05, 1.34, -1.40], fov: 48, move: 'whip',  dur: 0.52, creep: 0.22, drift: 0.07 },

    // 4. ÇELİK KASA İÇİ — GERÇEK CEKET VERME & GİYME (15.20..21.40s)
    { t: tSoyguncu2 - 0.06, pos: [599.50, 1.52, 5.05],   look: [599.72, 1.28, -1.10], fov: 46, move: 'whip',  dur: 0.52, creep: 0.18, drift: 0.05 },
    { t: tDar - 0.06,       pos: [600.68, 1.54, 4.95],   look: [600.42, 1.28, -1.10], fov: 46, move: 'glide', dur: 1.05, creep: 0.20 },

    // 5. KIRMIZI ÇEVİRMELİ TELEFON KÖŞESİ — DORUK (21.40..26.42s)
    { t: tSonuc - 0.08,     pos: [799.52, 1.54, 4.95],   look: [799.88, 1.38, -1.15], fov: 46, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.05 },
    { t: tBasbakan - 0.08,  pos: [800.38, 1.62, 4.62],   look: [800.05, 1.52, -1.35], fov: 45, move: 'glide', dur: 0.95, creep: 0.20 },

    // 6. PSİKOLOJİ STÜDYOSU — STOCKHOLM SENDROMU (26.42..36.78s)
    { t: tBakin + 0.10,     pos: [999.52, 1.58, 5.25],   look: [1000.00, 1.44, -1.45], fov: 47, move: 'whip',  dur: 0.52, creep: 0.18, drift: 0.05 },
    { t: tPsikolog - 0.10,  pos: [1000.48, 1.62, 5.05],  look: [1000.05, 1.52, -1.65], fov: 46, move: 'glide', dur: 1.15, creep: 0.18 },

    // 7. MODERN OTURMA ODASI — TOKSİK İLİŞKİ (36.78..47.92s)
    { t: tAyni - 0.06,      pos: [1199.58, 1.58, 5.30],  look: [1200.00, 1.36, -1.25], fov: 47, move: 'whip',  dur: 0.52, creep: 0.18, drift: 0.05 },
    { t: tSana - 0.06,      pos: [1200.42, 1.56, 4.95],  look: [1200.02, 1.34, -1.15], fov: 46, move: 'glide', dur: 1.15, creep: 0.18 },
    { t: tTanidik - 0.12,   pos: [1200.28, 1.48, 4.25],  look: [1200.22, 1.38, -0.35], fov: 44, move: 'glide', dur: 0.85, creep: 0.12 },

    // 8. LOOP DÖNÜŞÜ -> BANKA SALONU (0.00s KADRAJI İLE BİREBİR AYNI!)
    { t: tIste + 0.52,      pos: [-0.22, 1.54, 5.25],    look: [0.00, 1.26, -0.95],   fov: 47, move: 'whip',  dur: 0.52, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.20, drift: 0.06 });

  cp.kick(W('kilitledi.', 1) + 0.12, 1.05);
  cp.kick(tSonuc - 0.02, 0.90);

  CUES.length = 0;
  CUES.push(
    { t: 0.04,              type: 'hit',       dur: 0.55 },
    { t: t1973 - 0.06,      type: 'whoosh',    dur: 0.44 },
    { t: W('kilitledi.', 1),type: 'vault_lock',dur: 0.85 },
    { t: tTam,              type: 'tick_days', dur: 1.55 },
    { t: tAma - 0.06,       type: 'whoosh',    dur: 0.44 },
    { t: tAma + 0.15,       type: 'siren',     dur: 2.80 },
    { t: tSoyguncu2 - 0.06, type: 'whoosh',    dur: 0.44 },
    { t: W('ceketini', 1),  type: 'cloth',     dur: 0.65 },
    { t: tSonuc - 0.08,     type: 'whoosh',    dur: 0.44 },
    { t: tSonuc,            type: 'phone_ring',dur: 0.95 },
    { t: tBasbakan - 0.05,  type: 'pop_card',  dur: 0.45 },
    { t: tBakin + 0.06,     type: 'whoosh',    dur: 0.44 },
    { t: W('nezaket', 1),   type: 'shimmer',   dur: 0.95 },
    { t: tAyni - 0.06,      type: 'whoosh',    dur: 0.44 },
    { t: W('şefkat', 1),    type: 'shimmer',   dur: 0.80 },
    { t: tIste,             type: 'whoosh',    dur: 0.44 }
  );
}

// ---------------------------------------------------------------- FRAME
export function frame(t, ctx) {
  const cam = ctx.cam;
  const s = cp.apply(cam, t);

  const whisperK = clamp(Math.min((t - 15.15) / 0.18, (17.90 - t) / 0.22), 0, 1);
  const gaspK    = clamp(Math.min((t - 20.82) / 0.12, (21.70 - t) / 0.18), 0, 1);
  const sighK    = clamp(Math.min((t - 26.42) / 0.16, (27.60 - t) / 0.22), 0, 1);
  const slowK    = clamp(Math.min((t - 36.75) / 0.25, (42.80 - t) / 0.30), 0, 1);

  const microZoom = S(whisperK) * 0.20 + S(gaspK) * 0.24 + S(sighK) * 0.16 + S(slowK) * 0.12;
  if (microZoom > 0.001 && t < DUR - 1.2) {
    const dir = new THREE.Vector3();
    cam.getWorldDirection(dir);
    cam.position.addScaledVector(dir, microZoom);
    cam.fov = Math.max(39, cam.fov - microZoom * 2.8);
    cam.updateProjectionMatrix();
  }

  const x = cam.position.x;
  const active =
    x < 100  ? 'banka' :
    x < 300  ? 'kasaGiris' :
    x < 500  ? 'meydan' :
    x < 700  ? 'kasaIci' :
    x < 900  ? 'telefon' :
    x < 1100 ? 'studyo' : 'ev';

  for (const [k, st] of Object.entries(sets)) st.g.visible = (k === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(ctx.env, t);
  const bk = blinkAt(t, 19, [2.64, 4.52, 9.64, 11.54, 15.20, 17.94, 21.40, 24.34, 26.42, 34.56, 36.78, 39.64, 46.98, 47.92], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: 1973 STOCKHOLM BANKA SALONU (0.00..4.52s & 47.92..49.51s KUSURSUZ LOOP!)
  if (active === 'banka') {
    const isLoop = t > 44.0;
    const loopZero = isLoop ? S(clamp((t - (DUR - 1.20)) / 1.05, 0, 1)) : 0;
    const damp = 1 - loopZero;
    const sw = Math.sin(t * 3.4) * damp;

    // Sol: Polis 1 (altın rozetli, iki pantolonlu bacak, şaşkın!)
    cast.polis1.show();
    cast.polis1.place(-1.28, 0.0, -1.20, cam, [1, 1, 1], 0.84, 0);
    cast.polis1.castFrom(keyPos);
    cast.polis1.draw({
      expr: 'surprised', look: 0.34,
      armL: [18, -62], armR: [36 + sw * 8, 66],
      lean: -4 * damp,
      blink: blinkAt(t, 31, [], FPS),
    });

    // Orta-sol: Kristin & Sven (kollarını yana açıp polise siper olmuş!)
    cast.kristin.show();
    cast.kristin.place(-0.48, 0.0, -1.25, cam, [1, 1, 1], 0.84, 0);
    cast.kristin.castFrom(keyPos);
    cast.kristin.draw({
      expr: 'angry', look: -0.32, free: true,
      armL: [74 + sw * 6, 16], armR: [68 - sw * 6, 16],
      lean: 3 * damp,
      blink: blinkAt(t, 35, [], FPS),
    });

    cast.sven.show();
    cast.sven.place(0.18, 0.0, -1.45, cam, [1, 1, 1], 0.82, 0);
    cast.sven.castFrom(keyPos);
    cast.sven.draw({
      expr: 'focused', look: -0.28, free: true,
      armL: [62, 16], armR: [44, 24],
      blink: blinkAt(t, 39, [], FPS),
    });

    // Sağ: İKİ SOYGUNCU (siyah göz maskeli, para çuvallarıyla net belli!)
    cast.soyguncu1.show();
    cast.soyguncu1.place(0.84, 0.0, -1.35, cam, [1, 1, 1], 0.85, 0);
    cast.soyguncu1.castFrom(keyPos);
    cast.soyguncu1.draw({
      expr: 'smug', look: -0.24,
      armL: [-12, -92], armR: [24, 58],
      blink: blinkAt(t, 43, [], FPS),
    });

    cast.soyguncu2.show();
    cast.soyguncu2.place(1.36, 0.0, -1.68, cam, [1, 1, 1], 0.82, 0);
    cast.soyguncu2.castFrom(keyPos);
    cast.soyguncu2.draw({
      expr: 'grin', look: -0.28,
      armL: [-10, -88], armR: [-10, -88],
      blink: blinkAt(t, 45, [], FPS),
    });

    // Sabit Anlatıcı Maskot (ön-ortada biraz daha kompakt — arkadaki sahneyi kapatmaz, loopZero ile 0.00s'ye birebir oturur!)
    cast.mascot.show();
    const mg0 = talkGesture(0.0, 0, 7, [2, 1, 5, 3, 0]);
    const mg  = talkGesture(t, mouth, 7, [2, 1, 5, 3, 0]);
    const blendArm = (a, b) => [mix(a[0], b[0], loopZero), mix(a[1], b[1], loopZero)];
    cast.mascot.place(0.02, 0.0, 0.82, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t < 3.9 || isLoop ? 'surprised' : 'neutral',
      look: 0.06,
      joint: { L: blendArm(mg.joint.L, mg0.joint.L), R: blendArm(mg.joint.R, mg0.joint.R) },
      legs:  { L: blendArm(mg.legs.L, mg0.legs.L),   R: blendArm(mg.legs.R, mg0.legs.R) },
      lean: mix(mg.lean, mg0.lean, loopZero),
      tilt: mix(mg.tilt, mg0.tilt, loopZero),
      bob:  mix(mg.bob,  mg0.bob,  loopZero),
      mouth: mouth * damp,
      blink: isLoop && loopZero > 0.5 ? 0 : bk,
    });
  }

  // ---- SET 2: ÇELİK KASA GİRİŞİ — REHİNELER ÖNCE İÇERİ YÜRÜR, SONRA KAPI ÖNLERİNDEN KAPANIR! (4.52..11.54s)
  if (active === 'kasaGiris') {
    // 1. Faz (4.55..7.65s): Rehineler ve soyguncular açık kapıdan (z=-2.2) kasanın İÇİNE (z=-3.15) yürürler!
    const enterK = S(clamp((t - 4.75) / 2.75, 0, 1));
    const step = Math.sin(t * 9.0) * (enterK > 0.02 && enterK < 0.98 ? 1 : 0);

    // 2. Faz (7.80..9.25s): Rehineler tamamen içerideyken (z < -3.0), ağır sürgülü çelik kapı (z=-1.94) soldan sağa kayıp kapanır!
    const closeK = S(clamp((t - 7.80) / 1.40, 0, 1));
    dyn.vaultDoor.position.x = mix(-2.95, 0.0, closeK);
    dyn.vaultWheel.rotation.z = closeK * Math.PI * 1.6;

    // 3. Faz (9.50s): Takvim sayacı 1 -> 6 GÜN sayar!
    const calPop = t >= 9.50 ? backOut(clamp((t - 9.50) / 0.35, 0, 1)) : 0.001;
    dyn.dayBoard.mesh.scale.setScalar(calPop);
    const dayNum = clamp(1 + Math.floor(Math.max(0, (t - 9.60) * 3.8)), 1, 6);
    redrawDayBoard(dyn.dayBoard, dayNum);

    // 4 Rehine (kapı kapanmadan önce z=-3.20'ye tamamen girerler — sıfır clipping!)
    const hostages = [
      { c: cast.kristin,   x0: 199.10, x1: 199.22, z0: -0.95, z1: -3.20, sc: 0.84, s: 11 },
      { c: cast.elisabeth, x0: 199.58, x1: 199.72, z0: -1.35, z1: -3.45, sc: 0.82, s: 15 },
      { c: cast.birgitta,  x0: 200.42, x1: 200.28, z0: -1.32, z1: -3.40, sc: 0.82, s: 19 },
      { c: cast.sven,      x0: 200.88, x1: 200.78, z0: -0.98, z1: -3.15, sc: 0.84, s: 23 },
    ];
    // Kapı tamamen kapandığında (closeK > 0.92) içerideki karakterler çelik kapının arkasında kalır
    for (const h of hostages) {
      h.c.show();
      const hx = mix(h.x0, h.x1, enterK);
      const hz = mix(h.z0, h.z1, enterK);
      h.c.place(hx, Math.abs(step) * 0.035, hz, cam, [1, 1, 1], h.sc, 0);
      h.c.castFrom(keyPos);
      h.c.draw({
        expr: 'worried', look: hx < 200 ? 0.20 : -0.20,
        armL: [14, -76], armR: [14, -76],
        legs: { L: [14 * step, 12 * Math.max(0, step)], R: [-14 * step, 12 * Math.max(0, -step)] },
        sweat: t > 7.4,
        blink: blinkAt(t, h.s, [], FPS),
      });
    }

    // İki Soyguncu (önce rehineleri kasa içine yönlendirip sonra kendileri de içeri girerler!)
    const robEnter = S(clamp((t - 6.0) / 1.65, 0, 1));
    const rStep = Math.sin(t * 8.5) * (robEnter > 0.02 && robEnter < 0.98 ? 1 : 0);
    cast.soyguncu1.show();
    cast.soyguncu1.place(mix(201.18, 200.62, robEnter), Math.abs(rStep) * 0.03, mix(-0.45, -2.85, robEnter), cam, [1, 1, 1], 0.85, 0);
    cast.soyguncu1.castFrom(keyPos);
    cast.soyguncu1.draw({
      expr: 'angry', look: -0.30,
      armL: [26, 62], armR: [-10, -88],
      legs: { L: [14 * rStep, 12 * Math.max(0, rStep)], R: [-14 * rStep, 12 * Math.max(0, -rStep)] },
      blink: blinkAt(t, 27, [], FPS),
    });

    cast.soyguncu2.show();
    cast.soyguncu2.place(mix(198.78, 199.38, robEnter), Math.abs(rStep) * 0.03, mix(-0.55, -2.90, robEnter), cam, [1, 1, 1], 0.84, 0);
    cast.soyguncu2.castFrom(keyPos);
    cast.soyguncu2.draw({
      expr: 'focused', look: 0.28,
      armL: [-10, -88], armR: [24, 58],
      legs: { L: [-14 * rStep, 12 * Math.max(0, -rStep)], R: [14 * rStep, 12 * Math.max(0, rStep)] },
      blink: blinkAt(t, 29, [], FPS),
    });

    // Maskot (ön-ortada, kapının çok önünde z=+0.78)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 12, [1, 3, 2, 5, 0]);
    cast.mascot.place(199.95, 0.0, 0.78, cam, [1, 1, 1], 0.80, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t > 9.5 ? 'focused' : 'neutral', look: t > 9.5 ? 0.22 : -0.06,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 3: NORRMALMSTORG MEYDANI — POLİS KUŞATMASI (11.54..15.20s)
  if (active === 'meydan') {
    const fls = Math.sin(t * 14.0) > 0;
    dyn.beaconL.material.color.setRGB(fls ? 0.4 : 0.1, fls ? 1.6 : 0.4, fls ? 3.5 : 0.9);
    dyn.beaconR.material.color.setRGB(fls ? 0.9 : 3.5, fls ? 0.2 : 0.5, fls ? 0.2 : 0.4);

    // İki polis (altın rozetli, iki bacakta da simetrik lacivert pantolon, barikatlar arkada!)
    cast.polis1.show();
    cast.polis1.place(399.05, 0.0, -1.05, cam, [1, 1, 1], 0.87, 0);
    cast.polis1.castFrom(keyPos);
    cast.polis1.draw({
      expr: 'focused', look: 0.22,
      armL: [28, 68], armR: [16, -68],
      blink: blinkAt(t, 47, [], FPS),
    });

    cast.polis2.show();
    cast.polis2.place(400.95, 0.0, -1.10, cam, [1, 1, 1], 0.86, 0);
    cast.polis2.castFrom(keyPos);
    cast.polis2.draw({
      expr: 'worried', look: -0.24,
      armL: [14, -74], armR: [32 + Math.sin(t * 4.5) * 8, 62],
      blink: blinkAt(t, 51, [], FPS),
    });

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 15, [2, 1, 4, 3, 0]);
    cast.mascot.place(400.05, 0.0, 0.68, cam, [1, 1, 1], 0.82, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t > 13.8 ? 'smug' : 'neutral', brow: t > 13.8 ? 0.35 : 0,
      look: 0.10, ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 4: ÇELİK KASA İÇİ — GERÇEK CEKET VERME & GİYME! (15.20..21.40s)
  if (active === 'kasaIci') {
    // 1. Faz (15.20..16.10s): Soyguncu 1 (ceketli) üşüyen Kristin'e (ceketsiz) yaklaşır ve ceketini çıkarmaya hazırlanır
    // 2. Faz (16.10..16.88s): Soyguncu 1 ceketini çıkarır (soyguncu1_nocoat), koluyla omuz hizasında Kristin'in omuzlarına örter!
    // 3. Faz (16.88s+): Kristin gerçek ceketi giyer (kristin_jacket) ve sıcacık gülümseyerek sarınır!
    const appK  = S(clamp((t - 15.22) / 0.85, 0, 1));
    const handK = S(clamp((t - 16.10) / 0.78, 0, 1));
    const gaveJacket  = t >= 16.10;
    const wearsJacket = t >= 16.88;

    // Ceket tam omuz/göğüs hizasında (y=0.72..0.82 — başı asla kapatmaz!) Soyguncu'nun elinden Kristin'in omuzlarına örtülür!
    dyn.jacketProp.visible = gaveJacket && !wearsJacket;
    if (dyn.jacketProp.visible) {
      dyn.jacketProp.position.set(
        mix(-0.46, -0.84, handK),
        mix(0.80, 0.76, handK) + Math.sin(handK * Math.PI) * 0.08,
        -1.08
      );
      dyn.jacketProp.scale.set(mix(0.72, 1.04, handK), mix(0.84, 0.96, handK), 1);
      dyn.jacketProp.rotation.z = mix(0.26, 0.0, handK);
    }

    // Solda Kristin: 16.88s'den önce ceketsiz titrer, 16.88s'de gerçek kahverengi yün ceketi giyer!
    const shiv = !wearsJacket ? Math.sin(t * 28.0) * 0.022 : 0;
    const settleK = wearsJacket ? S(clamp((t - 16.88) / 0.35, 0, 1)) : 0;
    const kr = wearsJacket ? cast.kristin_jacket : cast.kristin;
    kr.show();
    kr.place(599.16 + shiv, 0.0, -1.16, cam, [1, 1, 1], 0.85, 0);
    kr.castFrom(keyPos);
    kr.draw({
      expr: wearsJacket ? 'smile' : 'worried', look: 0.25,
      armL: wearsJacket ? [-14, -90] : [-14, -96],
      armR: wearsJacket ? [-14, -90] : [-14, -96],
      bob: wearsJacket ? Math.sin(settleK * Math.PI) * 5 : 0,
      blink: blinkAt(t, 55, [16.88], FPS),
    });

    // Ortada Soyguncu 1: yaklaşır -> ceketini çıkarıp sol koluyla Kristin'in omuzlarına örter!
    const rob1 = gaveJacket ? cast.soyguncu1_nocoat : cast.soyguncu1;
    const rob1X = mix(599.94, 599.64, appK);
    const rStep = Math.sin(t * 8.0) * (appK > 0.05 && appK < 0.95 ? 1 : 0);
    const reaching = gaveJacket && !wearsJacket;
    const takeOffK = !gaveJacket ? S(clamp((t - 15.80) / 0.30, 0, 1)) : 0;
    rob1.show();
    rob1.place(rob1X, Math.abs(rStep) * 0.025, -1.24, cam, [1, 1, 1], 0.86, 0);
    rob1.castFrom(keyPos);
    rob1.draw({
      expr: 'smile', look: t < 17.8 ? -0.32 : 0.28,
      armL: reaching
        ? [mix(30, 42, handK), mix(38, 12, handK)]
        : [mix(18, 32, takeOffK), mix(-64, 42, takeOffK)],
      armR: reaching
        ? [mix(26, 16, handK), mix(24, -68, handK)]
        : [mix(18, 32, takeOffK), mix(-68, 42, takeOffK)],
      lean: reaching ? mix(-2, -6, handK) : (takeOffK * -2),
      legs: { L: [12 * rStep, 10 * Math.max(0, rStep)], R: [-12 * rStep, 10 * Math.max(0, -rStep)] },
      blink: blinkAt(t, 59, [16.10], FPS),
    });

    // Sağ-arkada Soyguncu 2 (maskeli, Elisabeth'in yürümesine izin verip izliyor!)
    cast.soyguncu2.show();
    cast.soyguncu2.place(600.38, 0.0, -1.78, cam, [1, 1, 1], 0.82, 0);
    cast.soyguncu2.castFrom(keyPos);
    cast.soyguncu2.draw({
      expr: 'neutral', look: 0.26,
      armL: [-10, -86], armR: [22, 54],
      blink: blinkAt(t, 61, [], FPS),
    });

    // Sağda Elisabeth uzun iple birkaç adım yürüyüp nefes alır (17.9..21.0s)
    const walkU = S(clamp((t - 18.0) / 2.4, 0, 1));
    const wStep = Math.sin(t * 7.5) * (t > 18.0 && t < 20.6 ? 1 : 0);
    const elisX = mix(600.82, 601.48, walkU);
    dyn.rope.position.set((600.38 + elisX) / 2 - 600, 0.82, -1.35);
    dyn.rope.scale.y = Math.max(0.4, elisX - 600.38);

    cast.elisabeth.show();
    cast.elisabeth.place(elisX, Math.abs(wStep) * 0.035, -1.16, cam, [1, 1, 1], 0.85, 0);
    cast.elisabeth.castFrom(keyPos);
    cast.elisabeth.draw({
      expr: walkU > 0.4 ? 'smile' : 'worried', look: -0.20,
      armL: [20 + wStep * 14, -46], armR: [20 - wStep * 14, -46],
      legs: { L: [16 * wStep, 14 * Math.max(0, wStep)], R: [-16 * wStep, 14 * Math.max(0, -wStep)] },
      blink: blinkAt(t, 63, [], FPS),
    });

    // Maskot ([whispers] 15.20..17.82s eller ağzın yanında fısıldar; 20.85s [gasps] şaşkın nefes!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 18, [3, 1, 2, 0], { whisper: whisperK });
    cast.mascot.place(599.98, 0.0, 0.72, cam, [1, 1, 1], 0.80, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: gaspK > 0.2 ? 'surprised' : (whisperK > 0.25 ? 'smug' : 'neutral'),
      lid: whisperK > 0.25 ? 0.20 : 0,
      look: t < 17.8 ? -0.14 : 0.14,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 5: KIRMIZI ÇEVİRMELİ TELEFON KÖŞESİ — DORUK (21.40..26.42s)
  if (active === 'telefon') {
    const callK = S(clamp((t - 23.95) / 0.45, 0, 1));
    dyn.phoneHandset.position.y = mix(0.17, 0.48, callK);
    dyn.phoneHandset.rotation.z = callK * 0.25 + Math.sin(t * 16) * 0.04 * callK;

    const cardPop = t >= 24.15 ? backOut(clamp((t - 24.15) / 0.38, 0, 1)) : 0.001;
    dyn.pmCard.scale.setScalar(cardPop);

    // Kristin artık Soyguncu'nun verdiği yün ceketle (süreklilik/mantık tutarlılığı!) Başbakan'ı arayıp savunuyor!
    cast.kristin_jacket.show();
    cast.kristin_jacket.place(799.48, 0.0, -0.92, cam, [1, 1, 1], 0.87, 0);
    cast.kristin_jacket.castFrom(keyPos);
    cast.kristin_jacket.draw({
      expr: t > 24.2 ? 'angry' : 'focused', look: 0.26,
      armL: [24, 72], armR: [28 + Math.sin(t * 7.0) * 10, 68],
      lean: t > 24.2 ? 5 : 2,
      blink: blinkAt(t, 67, [24.3], FPS),
    });

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 21, [5, 2, 1, 3, 0]);
    cast.mascot.place(800.38, 0.0, 0.56, cam, [1, 1, 1], 0.82, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t < 22.8 ? 'surprised' : 'focused',
      look: -0.18, ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 6: PSİKOLOJİ STÜDYOSU — STOCKHOLM SENDROMU (26.42..36.78s)
  if (active === 'studyo') {
    dyn.crumb.rotation.y = t * 1.8;
    dyn.crumb.rotation.x = t * 0.9;
    const crumbGrow = S(clamp((t - 32.50) / 0.85, 0, 1));
    dyn.crumb.scale.setScalar(mix(0.65, 1.38, crumbGrow));

    const bPop = t >= 34.4 ? 0.96 + 0.06 * backOut(clamp((t - 34.4) / 0.4, 0, 1)) : 0.96;
    dyn.psychBoard.scale.setScalar(bPop);

    cast.psikolog.show();
    cast.psikolog.place(1000.88, 0.0, -1.20, cam, [1, 1, 1], 0.86, 0);
    cast.psikolog.castFrom(keyPos);
    cast.psikolog.draw({
      expr: t > 34.5 ? 'focused' : 'smile', look: -0.28,
      armL: [26 + Math.sin(t * 2.6) * 8, 70], armR: [-12, -88],
      blink: blinkAt(t, 73, [], FPS),
    });

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 24, [1, 2, 4, 3, 5, 0], { sigh: sighK });
    cast.mascot.place(999.98, 0.0, 0.56, cam, [1, 1, 1], 0.83, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.25 ? 'worried' : (t > 34.5 ? 'smug' : 'neutral'),
      lid: sighK > 0.25 ? 0.35 : 0,
      look: t > 34.5 ? 0.16 : -0.06,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 7: MODERN OTURMA ODASI — TOKSİK İLİŞKİ AYNASI (36.78..47.92s)
  if (active === 'ev') {
    const affK = S(clamp((t - 41.10) / 0.75, 0, 1));
    dyn.affectionOrb.scale.setScalar(mix(0.01, 1.0 + 0.22 * S(clamp((t - 43.6) / 0.6, 0, 1)), affK));
    dyn.affectionOrb.position.y = 1.72 + Math.sin(t * 3.5) * 0.06;

    cast.partner.show();
    cast.partner.place(1199.18, 0.0, -1.20, cam, [1, 1, 1], 0.85, 0);
    cast.partner.castFrom(keyPos);
    cast.partner.draw({
      expr: t < 41.1 ? 'angry' : 'smug', look: 0.30,
      armL: [-10, -88], armR: t < 41.1 ? [36, 74] : [26, 62],
      blink: blinkAt(t, 79, [41.1], FPS),
    });

    const rejectK = S(clamp((t - 45.10) / 0.55, 0, 1));
    cast.sevgili.show();
    cast.sevgili.place(1199.68, 0.0, -1.12, cam, [1, 1, 1], 0.84, 0);
    cast.sevgili.castFrom(keyPos);
    cast.sevgili.draw({
      expr: t < 41.2 ? 'worried' : (t < 45.1 ? 'smile' : 'angry'),
      look: t < 45.1 ? -0.26 : 0.28,
      armL: [-12, -90],
      armR: rejectK > 0.3 ? [42, 68] : [20, 56],
      blink: blinkAt(t, 83, [41.2, 45.1], FPS),
    });

    cast.arkadas.show();
    cast.arkadas.place(1200.88 + rejectK * 0.14, 0.0, -1.24, cam, [1, 1, 1], 0.84, 0);
    cast.arkadas.castFrom(keyPos);
    cast.arkadas.draw({
      expr: 'worried', look: -0.32,
      armL: [30, 66], armR: [-10, -86],
      blink: blinkAt(t, 87, [], FPS),
    });

    const askK = S(clamp((t - 46.55) / 0.55, 0, 1));
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 29, [2, 1, 4, 3, 5, 0]);
    cast.mascot.place(mix(1200.38, 1200.24, askK), 0.0, mix(0.62, 0.42, askK), cam, [1, 1, 1], 0.82, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: askK > 0.4 ? 'smug' : 'neutral',
      brow: askK > 0.4 ? 0.32 : 0,
      look: mix(-0.14, 0.0, askK),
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
function pill(g, text, x, y, W, enter, exit, { bg = 'rgba(20, 36, 56, 0.88)', fg = '#ffffff', accent = '#f2be4c', size = 34 } = {}) {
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

  const topY = height * 0.178;
  pill(g, 'STOCKHOLM SENDROMU', width / 2, topY, width, ent(0.10, 0.25), ext(4.20), {
    bg: 'rgba(20, 38, 58, 0.90)', accent: '#f2be4c', size: 40,
  });
  pill(g, 'STOCKHOLM · 1973', width / 2, topY, width, ent(4.65), ext(11.30), { accent: '#e8b648', size: 32 });
  pill(g, 'NORRMALMSTORG', width / 2, topY, width, ent(11.75), ext(15.00), { accent: '#68b4f0', size: 32 });
  pill(g, 'KÜÇÜK NEZAKETLER', width / 2, topY, width, ent(15.40), ext(21.10), { accent: '#f2be4c', size: 30 });
  pill(g, 'TOKSİK İLİŞKİ BAĞI', width / 2, topY, width, ent(37.00), ext(45.80), { accent: '#e87868', size: 30 });

  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.35, 0.35), ext(DUR - 0.30, 0.28), {
    bg: 'rgba(20, 34, 54, 0.82)', accent: '#f2be4c', size: 28,
  });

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
