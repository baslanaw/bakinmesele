// batik-maliyet — Batık Maliyet Yanılgısı (Sunk Cost Fallacy — Arkes & Blumer, 1985)
// MASTER-KURALLAR.md tam uyumlu:
//   - 6 yepyeni, aydınlık, sıcak/soğuk dengeli ve 360° tam kapalı 3B mekan (whip pan & reverse whip-in'de sıfır siyah boşluk)
//   - Görünür ışık kaynakları (sarkıt lambalar, pencere, güneş), gerçek düşen gölgeler, nötr zemin gölgesi
//   - Sabit anlatıcı maskot (MASCOT_LOOK) + vokal efekt haritasına birebir senkronlu mimik/jest & yumuşak mikro kamera yaklaşması
//   - 1985 deneyine ve modern günlük hayata uygun 8 özgün kadın/erkek yan karakter
//   - Koltuk/kafe/ofis sahnelerinde gerçek oturma (seated: true), sıfır coplanar z-fighting ve sıfır clipping
//   - t = 0.00s açılış karesi ile t = DUR (47.50s) son karesi piksel piksel aynı (kusursuz görsel + işitsel loop)
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'batik-maliyet';
export const FPS = 30;
export let DUR = 47.50;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bell = (t, a, b, r = 0.20) => S(clamp((t - a) / r, 0, 1)) * S(clamp((b - t) / r, 0, 1));
const V = (...a) => new THREE.Vector3(...a);

// ---------------------------------------------------------------- ÖZGÜN DOKULAR (TÜMÜ YENİ)
function woodFloorTex({ c1 = '#c89e72', c2 = '#b88d62', line = '#8a6440', rep = [5, 5] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const h = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * h;
    g.fillStyle = row % 2 === 0 ? c1 : c2;
    g.fillRect(0, y, 512, h);
    g.strokeStyle = line; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    const off = (row % 2) * 128;
    for (let x = off; x < 512; x += 256) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function tileFloorTex({ c1 = '#e4ebf2', c2 = '#cdd9e6', line = '#9db0c4', rep = [6, 6] } = {}) {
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

function salonWallTex({ upper = '#bdd4e8', stripe = '#a9c4dc', dado = '#4a6c8e', trim = '#f0c868', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.fillStyle = stripe;
  for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 28, 326);
  g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 3;
  for (let x = 24; x < 512; x += 128) g.strokeRect(x, 42, 82, 240);
  g.fillStyle = trim; g.fillRect(0, 326, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 340, 512, 172);
  g.strokeStyle = 'rgba(20,38,58,0.24)'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 340); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function office85WallTex({ upper = '#c2ddd4', panel = '#9ac0b6', dado = '#7e5c3e', trim = '#e4ba56', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 20; x < 512; x += 128) {
    g.strokeRect(x, 34, 88, 250);
    g.fillStyle = 'rgba(255,252,240,0.18)';
    g.fillRect(x + 6, 40, 76, 238);
  }
  g.fillStyle = trim; g.fillRect(0, 320, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 334, 512, 178);
  g.strokeStyle = '#5a3f28'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 334); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function ticketStudioWallTex({ upper = '#cfe2f4', grid = '#b0cbe6', dado = '#3c6288', trim = '#f0c454', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = grid; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 322); g.stroke(); }
  for (let y = 0; y < 322; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = trim; g.fillRect(0, 322, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 336, 512, 176);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function scaleMindWallTex({ base = '#5270aa', arch = '#3c588e', band = '#304778', trim = '#f4cb5e', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = arch; g.lineWidth = 5;
  for (let x = 24; x < 512; x += 128) {
    g.beginPath();
    g.moveTo(x, 310); g.lineTo(x, 120);
    g.arc(x + 40, 120, 40, Math.PI, 0);
    g.lineTo(x + 80, 310); g.stroke();
  }
  g.fillStyle = trim; g.fillRect(0, 332, 512, 12);
  g.fillStyle = band; g.fillRect(0, 344, 512, 168);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function skiSkyWallTex({ sunny = true } = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (sunny) {
    gr.addColorStop(0, '#4f9be8'); gr.addColorStop(0.55, '#a8dafc'); gr.addColorStop(1, '#e8f4fc');
  } else {
    gr.addColorStop(0, '#6a82a2'); gr.addColorStop(0.55, '#a8bcd4'); gr.addColorStop(1, '#dce8f4');
  }
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  // Uzak karlı dağ silüetleri
  g.fillStyle = sunny ? '#88b4dc' : '#7b92ae';
  g.beginPath();
  g.moveTo(0, 512); g.lineTo(0, 330); g.lineTo(170, 210); g.lineTo(350, 315);
  g.lineTo(540, 185); g.lineTo(740, 305); g.lineTo(900, 215); g.lineTo(1024, 310); g.lineTo(1024, 512);
  g.closePath(); g.fill();
  // Karlı zirve başlıkları
  g.fillStyle = '#f6fbff';
  for (const [px, py, w] of [[170, 210, 56], [540, 185, 68], [900, 215, 54]]) {
    g.beginPath(); g.moveTo(px, py); g.lineTo(px - w, py + 54); g.lineTo(px - 16, py + 40);
    g.lineTo(px, py + 58); g.lineTo(px + 20, py + 38); g.lineTo(px + w, py + 54); g.closePath(); g.fill();
  }
  // Bulutlar
  g.fillStyle = sunny ? 'rgba(255,255,255,0.88)' : 'rgba(220,230,242,0.75)';
  for (const [cx, cy, rx, ry] of [[150, 88, 72, 22], [430, 74, 88, 25], [790, 96, 78, 22]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function windowScenicTex({ dusk = false } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (dusk) {
    gr.addColorStop(0, '#5a82c4'); gr.addColorStop(0.55, '#9abae6'); gr.addColorStop(1, '#f8d29c');
  } else {
    gr.addColorStop(0, '#5ea8ee'); gr.addColorStop(0.58, '#b4e2fc'); gr.addColorStop(1, '#e8f5da');
  }
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, rx, ry] of [[126, 98, 70, 22], [356, 86, 80, 24]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = dusk ? '#6a7896' : '#5ea66a';
  g.beginPath(); g.arc(120, 420, 74, 0, Math.PI * 2); g.arc(260, 430, 88, 0, Math.PI * 2); g.arc(410, 418, 72, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#f2f6fa'; g.lineWidth = 14;
  g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 260); g.lineTo(512, 260); g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- KARAKTERLER (§4.2 & §4.7 — 8 ÖZGÜN KARAKTER + MASKOT)
export const LOOK = {
  mascot: MASCOT_LOOK,

  filmIzleyici: {
    body: 'coat', cloth: '#2f7a88', clothDark: '#1e535e', sleeve: '#2f7a88', shirt: '#faf4e6',
    buttons: '#245d68', pocket: true, hose: '#324258',
    hairStyle: 'short', hairColor: '#4a3020',
    shoe: '#26242c', height: 1.66, headW: 266, headH: 248, neutralShadow: true,
  },

  arkesErkek: {
    body: 'coat', cloth: '#8c6644', clothDark: '#62442a', sleeve: '#8c6644', shirt: '#f4efe2',
    tie: '#9e3836', buttons: '#4c3420', pocket: true, hose: '#3c3634',
    hairStyle: 'short', hairColor: '#7a726a', mustache: '#665e56', glasses: '#241e26',
    shoe: '#26201e', height: 1.70, headW: 268, headH: 250, neutralShadow: true,
  },

  blumerKadin: {
    body: 'dress', cloth: '#2d7b64', clothDark: '#1d5544', bodice: '#246652', chemise: '#fff8ec',
    sleeve: '#d6a44e', hem: '#f2ce6e',
    overJacket: { col: '#d6a44e', dark: '#9c722c', lapel: '#e6b864' },
    hairStyle: 'bun', hairColor: '#5c3020',
    lashes: true, blush: true, earring: '#f4ce66', acc: ['necklace'], beadColor: '#fff6e2',
    shoe: '#2e2220', height: 1.61, headW: 256, headH: 242, neutralShadow: true,
  },

  katilimciKadin: {
    body: 'dress', cloth: '#d85c5a', clothDark: '#a23b3a', bodice: '#c04b4a', chemise: '#fff8ee',
    sleeve: '#d85c5a', hem: '#f6d46e',
    hairStyle: 'braid', hairColor: '#2c2020', ribbon: '#f4c654',
    lashes: true, blush: true, earring: '#f4ce66', acc: ['shawl'], shawl: '#f6f2ea',
    shoe: '#2c2224', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  katilimciErkek: {
    body: 'coat', cloth: '#cf9238', clothDark: '#96641e', sleeve: '#cf9238', shirt: '#ffffff',
    buttons: '#5e3c14', pocket: true, hose: '#344052',
    hairStyle: 'curly', hairColor: '#2e221a', beard: '#2e221a', beardLen: 0.28, glasses: '#262028',
    shoe: '#26201c', height: 1.67, headW: 264, headH: 246, neutralShadow: true,
  },

  kayakciKadin: {
    body: 'dress', cloth: '#6c56a4', clothDark: '#4a3876', bodice: '#5c488e', chemise: '#faf8ff',
    sleeve: '#6c56a4', hem: '#f2cc68',
    hairStyle: 'long', hairColor: '#8c4426',
    lashes: true, blush: true, earring: '#f4d068', acc: ['shawl'], shawl: '#e8f2fc',
    shoe: '#28222e', height: 1.61, headW: 256, headH: 242, neutralShadow: true,
  },

  iliskiKadin: {
    body: 'dress', cloth: '#4a70a8', clothDark: '#304e7a', bodice: '#3d5f92', chemise: '#fcf8f2',
    sleeve: '#4a70a8', hem: '#f0ca6c',
    hairStyle: 'long', hairColor: '#342428',
    lashes: true, blush: true, earring: '#f2ca62', acc: ['necklace'], beadColor: '#fff6e4',
    shoe: '#24222a', height: 1.60, headW: 254, headH: 240, neutralShadow: true,
  },

  ofisErkek: {
    body: 'coat', cloth: '#4c6896', clothDark: '#32486c', sleeve: '#4c6896', pattern: 'stripes',
    shirt: '#eef4fc', tie: '#c84a42', buttons: '#263654', hose: '#2c3648',
    hairStyle: 'short', hairColor: '#7c5c3a', mustache: '#664a2e', glasses: '#201e26',
    shoe: '#202026', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },
};

// ---------------------------------------------------------------- 3B YARDIMCI İNŞA (SIFIR COPLANAR!)
function shadows(g) {
  g.traverse(o => {
    if (o.isMesh) {
      o.receiveShadow = true;
      if (o.material && !o.material.transparent) o.castShadow = true;
    }
  });
}
function mat(col, extra = {}) { return new THREE.MeshLambertMaterial({ color: col, ...extra }); }

function lampFixture(g, x, y, z, { r = 0.22, col = 0xffdd92, intensity = 5.4, range = 16, shadeCol = '#3b648c', cordLen = 2.6 } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, cordLen, 8), mat('#303846'));
  cord.position.y = cordLen / 2; grp.add(cord);
  const shadeM = new THREE.Mesh(new THREE.ConeGeometry(r * 1.65, r * 1.05, 16, 1, true), mat(shadeCol, { side: THREE.DoubleSide }));
  shadeM.position.y = 0.12; grp.add(shadeM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(r * 0.72, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.6, 2.0, 1.0) }));
  bulb.layers.set(1); grp.add(bulb);
  const pl = new THREE.PointLight(col, intensity, range, 1);
  pl.position.y = -0.18; grp.add(pl);
  g.add(grp);
  return grp;
}

function closedRoom(g, { w = 15, h = 6.2, d = 14, floorMat, wallMat, sideMat, ceilMat } = {}) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilMat || mat('#d8e6f4'));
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

function addWindow(g, x, y, z, { w = 1.85, h = 2.25, rotY = 0, tex } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z); grp.rotation.y = rotY;
  const outer = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.20, 0.14), mat('#eef2f6'));
  grp.add(outer);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex || windowScenicTex() }));
  glass.position.z = 0.085; glass.layers.set(1); grp.add(glass);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.10, 0.28), mat('#cfdbe6'));
  sill.position.set(0, -h / 2 - 0.09, 0.09); grp.add(sill);
  g.add(grp);
  return grp;
}

// Sıfır coplanar kanepe (§4.4: kolçaklar, oturma minderi ve sırtlık her eksende en az 4cm ayrık!)
function addSofa(g, x, z, { w = 2.10, col = '#4a6e98', dark = '#355276', legCol = '#5c3f28' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  // Baza (y: 0.12..0.34)
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 0.82), mat(dark));
  base.position.set(0, 0.23, 0); grp.add(base);
  // Oturma minderi (baza üstünde, X'te 6cm dar, Z'de 4cm önde -> sıfır coplanar!)
  const seat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.18, 0.78), mat(col));
  seat.position.set(0, 0.43, 0.05); grp.add(seat);
  // Sırtlık (minderin 6cm arkasında, X'te 4cm dar)
  const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.72, 0.22), mat(col));
  back.position.set(0, 0.78, -0.34); grp.add(back);
  // Sol & sağ kolçaklar (oturma minderinin 4cm dışında, 6cm daha yüksek ve 6cm farklı derinlikte!)
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.50, 0.88), mat(dark));
    arm.position.set(sx * (w / 2 + 0.04), 0.48, 0.02); grp.add(arm);
  }
  // 4 Ahşap ayak
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.13, 8), mat(legCol));
      leg.position.set(sx * (w / 2 - 0.12), 0.065, sz * 0.30); grp.add(leg);
    }
  }
  g.add(grp);
  return grp;
}

function addTable(g, x, z, { w = 1.90, d = 0.90, h = 0.78, topCol = '#d8b07a', legCol = '#48382c' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.075, d), mat(topCol));
  top.position.y = h; grp.add(top);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.07, d - 0.16), mat(legCol));
  apron.position.y = h - 0.072; grp.add(apron);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, h - 0.04, 0.075), mat(legCol));
      leg.position.set(sx * (w / 2 - 0.12), (h - 0.04) / 2, sz * (d / 2 - 0.12)); grp.add(leg);
    }
  }
  g.add(grp);
  return grp;
}

function addChair(g, x, z, rotY = 0, col = '#4a6e8e') {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z); grp.rotation.y = rotY;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.54), mat(col));
  seat.position.y = 0.48; grp.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.50, 0.07), mat(col));
  back.position.set(0, 0.78, -0.25); grp.add(back);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.45, 0.055), mat('#3a3638'));
      leg.position.set(sx * 0.22, 0.225, sz * 0.21); grp.add(leg);
    }
  }
  g.add(grp);
  return grp;
}

// ---------------------------------------------------------------- ÖZEL 3B NESNELER
function makeTicketBoard(price, title, sub, { bg = '#3c628a', border = '#a4c4e4', badge = '#e04238', fun = false } = {}) {
  const b = makeCanvasBoard(1.06, 0.68, 640, 410);
  const g = b.ctx;
  g.clearRect(0, 0, 640, 410);
  // Bilet gövdesi
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(14, 14, 612, 382, 28); g.fill();
  g.strokeStyle = border; g.lineWidth = 14; g.stroke();
  // İç kesikli bilet çizgisi
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 5; g.setLineDash([12, 10]);
  g.beginPath(); g.moveTo(426, 32); g.lineTo(426, 378); g.stroke();
  g.setLineDash([]);
  // Fiyat
  g.fillStyle = '#ffffff'; g.font = '900 108px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(price, 220, 142);
  // Başlık & alt yazı
  g.fillStyle = fun ? '#fff8d4' : '#d2e2f2';
  g.font = '900 42px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText(title, 220, 246);
  g.fillStyle = fun ? '#ffe474' : '#b8cee4';
  g.font = '800 32px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText(sub, 220, 312);
  // Sağ kupon bölümü — ikon
  if (fun) {
    g.fillStyle = '#ffe052'; g.beginPath(); g.arc(528, 152, 46, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffbc38'; g.lineWidth = 8;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath(); g.moveTo(528 + Math.cos(a) * 56, 152 + Math.sin(a) * 56);
      g.lineTo(528 + Math.cos(a) * 74, 152 + Math.sin(a) * 74); g.stroke();
    }
    g.fillStyle = '#fff5b8'; g.font = '900 30px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('EĞLENCE!', 528, 278);
  } else {
    g.fillStyle = '#a6bbd0';
    g.beginPath(); g.arc(504, 156, 32, 0, Math.PI * 2); g.arc(538, 144, 40, 0, Math.PI * 2); g.arc(568, 160, 28, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c8d8e8'; g.font = '900 30px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('SIKICI', 528, 278);
  }
  // Kırmızı "İADESİZ" mühür damgası
  g.save();
  g.translate(300, 62); g.rotate(-0.12);
  g.fillStyle = badge; g.beginPath(); g.roundRect(-102, -26, 204, 52, 10); g.fill();
  g.strokeStyle = '#fff2f0'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 30px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText('İADESİZ', 0, 2);
  g.restore();
  b.tex.needsUpdate = true;
  return b;
}

function makePineTree(s = 1.0, snow = true) {
  const grp = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.11 * s, 0.55 * s, 8), mat('#5e4028'));
  trunk.position.y = 0.275 * s; grp.add(trunk);
  for (let i = 0; i < 3; i++) {
    const r = (0.58 - i * 0.14) * s, h = (0.72 - i * 0.08) * s;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), mat(i % 2 === 0 ? '#2e6e58' : '#3a7e64'));
    cone.position.y = (0.75 + i * 0.42) * s; grp.add(cone);
    if (snow) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.56, h * 0.44, 10), mat('#eef6fc'));
      cap.position.y = (0.96 + i * 0.42) * s; grp.add(cap);
    }
  }
  return grp;
}

function makeHourglass(s = 1.0) {
  const grp = new THREE.Group();
  const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.24 * s, 0.05 * s, 14), mat('#d6a444'));
  capT.position.y = 0.36 * s; grp.add(capT);
  const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.24 * s, 0.05 * s, 14), mat('#d6a444'));
  capB.position.y = -0.36 * s; grp.add(capB);
  const topCone = new THREE.Mesh(new THREE.ConeGeometry(0.20 * s, 0.34 * s, 14), mat('#e8f4fc'));
  topCone.rotation.x = Math.PI; topCone.position.y = 0.17 * s; grp.add(topCone);
  const botCone = new THREE.Mesh(new THREE.ConeGeometry(0.20 * s, 0.34 * s, 14), mat('#f4c44e'));
  botCone.position.y = -0.17 * s; grp.add(botCone);
  for (const ang of [0, Math.PI * 2 / 3, Math.PI * 4 / 3]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018 * s, 0.018 * s, 0.72 * s, 8), mat('#c29034'));
    rod.position.set(Math.cos(ang) * 0.20 * s, 0, Math.sin(ang) * 0.20 * s); grp.add(rod);
  }
  return grp;
}

// ---------------------------------------------------------------- DURUM & ZAMANLAMA
let sets = {}, cast = {}, camPath, T = {}, dyn = {};

// t = 0.00 ve t = DUR için %100 birebir aynı başlangıç/loop kamerası (Set 0 Aydınlık Ev Salonu)
const LOOP_POS  = [0.10, 1.54, 4.18];
const LOOP_LOOK = [0.00, 1.32, -1.65];
const LOOP_FOV  = 50;

export function setup(ctx) {
  const { scene, words, duration } = ctx;
  DUR = duration || 47.50;
  const W = (s, n = 0) => {
    const k = s.toLocaleLowerCase('tr-TR').replace(/[.,:;!?"]/g, '');
    const m = words.filter(w => w.word.toLocaleLowerCase('tr-TR').replace(/[.,:;!?"]/g, '') === k);
    return (m[n] || m[0] || { start: 0 }).start;
  };

  // Gerçek ses zamanlamasına (words.json) kilitli olay saatleri + vokal efekt haritası
  T = {
    filmi:         W('filmi'),            // ~0.82s
    izlersin:      W('izlersin'),         // ~2.24s
    sighStart:     3.22,                  // [sighs] gerçek ses başlangıcı
    sighEnd:       3.88,                  // [sighs] gerçek ses bitişi
    sikildin:      W('Sıkıldın'),         // ~3.88s
    saatini:       W('saatini'),          // ~6.42s
    y1985:         W("1985'te"),          // ~9.12s
    arkes:         W('Arkes'),            // ~10.84s
    blumer:        W('Blumer'),           // ~11.82s
    katilimcilara: W('Katılımcılara'),    // ~13.40s
    cakisan:       W('çakışan'),          // ~14.68s
    iadesiz:       W('iadesiz'),          // ~15.48s
    biri:          W('Biri'),             // ~17.78s
    digeri:        W('diğeri'),           // ~18.86s
    ustelik:       W('Üstelik'),          // ~20.04s
    eglenecek:     W('eğleneceklerini'),  // ~22.10s
    sen:           W('Sen'),              // ~23.96s
    chuckleStart:  25.50,                 // [chuckles] gerçek ses başlangıcı
    chuckleEnd:    26.20,                 // [chuckles] gerçek ses bitişi
    katilimcilar:  W('Katılımcıların'),   // ~26.22s
    yuzde54:       W('yüzde'),            // ~26.96s
    sikici:        W('sıkıcı'),           // ~29.40s
    bakin:         W('Bakın'),            // ~31.02s ([whispers] başlangıcı!)
    beynin:        W('beynin'),           // ~32.94s ([emphasized] başlangıcı!)
    batik:         W('Batık'),            // ~35.70s
    geri:          W('Geri'),             // ~37.84s
    iliskiyi:      W('ilişkiyi'),         // ~40.52s
    mutsuz:        W('mutsuz'),           // ~41.24s
    gecmisi:       W('Geçmişi'),          // ~42.96s
    yakarsin:      W('yakarsın'),         // ~45.18s
    simdi:         W('Şimdi'),            // ~46.04s
  };

  sets = {}; cast = {}; dyn = {};

  // ================================================================ SET 0 (x = 0): AYDINLIK MODERN EV SALONU (HOOK & LOOP)
  const s0 = new THREE.Group(); scene.add(s0); sets.s0 = s0;
  closedRoom(s0, {
    w: 15, h: 6.0, d: 14,
    floorMat: mat('#ffffff', { map: woodFloorTex({ c1: '#cc9f70', c2: '#bd8f60', line: '#8f6742', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: salonWallTex({ upper: '#bdd4e8', stripe: '#a9c4dc', dado: '#4a6c8e', trim: '#f0c868', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: salonWallTex({ upper: '#adc6dc', stripe: '#98b4ce', dado: '#3e5e7e', trim: '#e2ba5c', rep: [4, 1] }) }),
    ceilMat:  mat('#e4eef8'),
  });
  // Aydınlık sıcak-soğuk dengeli ışıklandırma + gerçek gölgeler
  s0.add(new THREE.HemisphereLight(0xd4e8ff, 0x6e7898, 1.15));
  const dl0 = new THREE.DirectionalLight(0xffe2a6, 1.35);
  dl0.position.set(2.8, 5.2, 3.2); dl0.castShadow = true;
  dl0.shadow.mapSize.set(1024, 1024);
  dl0.shadow.camera.left = -5; dl0.shadow.camera.right = 5; dl0.shadow.camera.top = 5; dl0.shadow.camera.bottom = -5;
  s0.add(dl0);
  lampFixture(s0, -0.35, 3.20, -1.35, { r: 0.22, intensity: 5.5, shadeCol: '#e4b64c', cordLen: 2.8 });
  lampFixture(s0,  2.20, 3.45,  0.70, { r: 0.18, intensity: 3.4, shadeCol: '#4a6e98', cordLen: 2.5 });
  addWindow(s0, -7.32, 2.50, -1.80, { w: 2.2, h: 2.4, rotY: Math.PI / 2, tex: windowScenicTex({ dusk: true }) });
  addWindow(s0,  7.32, 2.50, -1.80, { w: 2.2, h: 2.4, rotY: -Math.PI / 2, tex: windowScenicTex({ dusk: true }) });

  // Sıcak krem-lacivert salon halısı (y=0.005, zeminden ayrı -> sıfır z-fighting!)
  const rug0 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.02, 3.2), mat('#dce4ee'));
  rug0.position.set(-0.2, 0.01, -1.3); s0.add(rug0);

  // Sıfır coplanar kanepe + koltukta oturan izleyici (z = -2.25 -> izleyici z = -1.78 -> 8cm önde, sıfır clipping!)
  addSofa(s0, -0.52, -2.25, { w: 2.10, col: '#4a6e98', dark: '#345276' });

  // Ön sehpa + patlamış mısır kâsesi + kumanda (z = -0.82 -> karakterin ayaklarının önünde temiz alan!)
  addTable(s0, -0.52, -0.68, { w: 1.05, d: 0.48, h: 0.44, topCol: '#d8ae78', legCol: '#583e2a' });
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.16, 12), mat('#df5c52'));
  bowl.position.set(-0.76, 0.56, -0.68); s0.add(bowl);
  const popTop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat('#fff2b2'));
  popTop.scale.set(1, 0.65, 1); popTop.position.set(-0.76, 0.65, -0.68); s0.add(popTop);
  const remote = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.22), mat('#2d3644'));
  remote.position.set(-0.28, 0.50, -0.66); remote.rotation.y = 0.22; s0.add(remote);
  const remBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 0.4, 0.3) }));
  remBtn.position.set(-0.27, 0.525, -0.71); remBtn.layers.set(1); s0.add(remBtn);

  // Duvarda asılı markasız dev film ekranı + canlı ilerleme çubuğu (izleyicinin üst-sağında %100 kadraj içi!)
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.34, 0.10), mat('#263244'));
  tvFrame.position.set(-0.35, 2.26, -3.62); s0.add(tvFrame);
  const tvBoard = makeCanvasBoard(2.20, 1.18, 640, 340);
  tvBoard.mesh.position.set(-0.35, 2.26, -3.55); s0.add(tvBoard.mesh);
  dyn.tvBoard = tvBoard; dyn.tvKey = -1;

  // Arka duvarda dekoratif kitaplık + saksı
  const shelf0 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.20, 0.36), mat('#986c46'));
  shelf0.position.set(-2.35, 1.10, -3.55); s0.add(shelf0);
  const pot0 = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.15, 0.34, 10), mat('#c86c48'));
  pot0.position.set(1.55, 0.17, -2.55); s0.add(pot0);
  const plant0 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mat('#4c9862'));
  plant0.position.set(1.55, 0.58, -2.55); s0.add(plant0);
  shadows(s0);

  // ================================================================ SET 1 (x = 200): 1985 PSİKOLOJİ OFİSİ (ARKES & BLUMER)
  const s1 = new THREE.Group(); s1.position.x = 200; scene.add(s1); sets.s1 = s1;
  closedRoom(s1, {
    w: 15, h: 6.0, d: 14,
    floorMat: mat('#ffffff', { map: woodFloorTex({ c1: '#b88e60', c2: '#a87e52', line: '#7a5634', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: office85WallTex({ upper: '#c2ddd4', panel: '#9ac0b6', dado: '#7e5c3e', trim: '#e4ba56', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: office85WallTex({ upper: '#b0cec4', panel: '#8cb2a8', dado: '#6e4e32', trim: '#d4aa48', rep: [4, 1] }) }),
    ceilMat:  mat('#e6f0ec'),
  });
  s1.add(new THREE.HemisphereLight(0xd8ecff, 0x6e7c8a, 1.15));
  const dl1 = new THREE.DirectionalLight(0xffe0a4, 1.35);
  dl1.position.set(202.8, 5.2, 2.8); dl1.castShadow = true; dl1.shadow.mapSize.set(1024, 1024);
  s1.add(dl1);
  lampFixture(s1, 0.15, 3.25, -1.60, { r: 0.22, intensity: 5.5, shadeCol: '#2e745c', cordLen: 2.7 });
  addWindow(s1, -2.25, 2.45, -6.82, { w: 1.9, h: 2.3, tex: windowScenicTex() });

  // 1985 Ahşap çalışma masası (z = -1.65 -> araştırmacılar z = -2.28 -> masa arkasından 18cm geride, sıfır clipping!)
  addTable(s1, 0.15, -1.65, { w: 2.45, d: 0.90, h: 0.78, topCol: '#c69460', legCol: '#5a3e28' });
  // Masa üstünde 1985 dosya klasörleri + yeşil masa lambası + araştırma panosu
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.24), mat(['#e8d8a8', '#8ab4d8', '#df8c76', '#a4c898'][i]));
    f.position.set(-0.68, 0.84 + i * 0.048, -1.62); f.rotation.y = (i - 1.5) * 0.09; s1.add(f);
  }
  // Duvarda "1985 · DENEY NOTLARI" kara/yeşil tahtası (%100 kadraj içi!)
  const board1 = makeCanvasBoard(1.78, 0.90, 640, 320);
  {
    const g = board1.ctx;
    g.fillStyle = '#244e42'; g.beginPath(); g.roundRect(8, 8, 624, 304, 18); g.fill();
    g.strokeStyle = '#c49252'; g.lineWidth = 14; g.stroke();
    g.fillStyle = '#fff5cc'; g.font = '900 44px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('ARKES & BLUMER (1985)', 320, 86);
    g.strokeStyle = 'rgba(255,245,204,0.45)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(60, 134); g.lineTo(580, 134); g.stroke();
    g.fillStyle = '#b4ece0'; g.font = '800 36px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('BATIK MALİYET DENEYİ', 320, 194);
    g.fillStyle = '#ffd464'; g.font = '800 30px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('2 BİLET · AYNI HAFTA SONU', 320, 254);
    board1.tex.needsUpdate = true;
  }
  board1.mesh.position.set(0.05, 2.34, -3.62); s1.add(board1.mesh);
  // 80'ler ahşap kitaplık (sağ arka)
  const book1 = new THREE.Mesh(new THREE.BoxGeometry(1.20, 2.40, 0.42), mat('#7a5234'));
  book1.position.set(2.35, 1.20, -3.55); s1.add(book1);
  shadows(s1);

  // ================================================================ SET 2 (x = 400): İKİ KAYAK BİLETİ & ÇAKIŞAN TAKVİM STÜDYOSU
  const s2 = new THREE.Group(); s2.position.x = 400; scene.add(s2); sets.s2 = s2;
  closedRoom(s2, {
    w: 15, h: 6.0, d: 14,
    floorMat: mat('#ffffff', { map: tileFloorTex({ c1: '#e2ebf4', c2: '#cad8e8', line: '#98aec6', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: ticketStudioWallTex({ upper: '#cfe2f4', grid: '#b0cbe6', dado: '#3c6288', trim: '#f0c454', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: ticketStudioWallTex({ upper: '#bed4ea', grid: '#9ebcd8', dado: '#325478', trim: '#e0b448', rep: [4, 1] }) }),
    ceilMat:  mat('#e2eef8'),
  });
  s2.add(new THREE.HemisphereLight(0xd6eaff, 0x627898, 1.15));
  const dl2 = new THREE.DirectionalLight(0xffe4aa, 1.30);
  dl2.position.set(402.0, 5.2, 3.0); dl2.castShadow = true; dl2.shadow.mapSize.set(1024, 1024);
  s2.add(dl2);
  lampFixture(s2, -0.70, 3.25, -1.40, { r: 0.20, intensity: 4.8, shadeCol: '#3c6288', cordLen: 2.7 });
  lampFixture(s2,  0.85, 3.25, -1.40, { r: 0.20, intensity: 4.8, shadeCol: '#e4b64c', cordLen: 2.7 });

  // Sunum masası
  addTable(s2, -0.10, -1.75, { w: 2.60, d: 0.96, h: 0.78, topCol: '#deb680', legCol: '#385270' });

  // Çakışan Takvim Panosu (üst orta, %100 kadraj içi)
  const calBoard = makeCanvasBoard(1.50, 0.72, 560, 260);
  {
    const g = calBoard.ctx;
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(10, 10, 540, 240, 20); g.fill();
    g.fillStyle = '#d9423a'; g.beginPath(); g.roundRect(10, 10, 540, 68, [20, 20, 0, 0]); g.fill();
    g.strokeStyle = '#2a3e58'; g.lineWidth = 10; g.beginPath(); g.roundRect(10, 10, 540, 240, 20); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '900 34px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('AYNI HAFTA SONU!', 280, 46);
    g.fillStyle = '#26384e'; g.font = '900 46px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('CMT  ·  PAZ', 280, 152);
    // Kırmızı çakışma halkası
    g.strokeStyle = '#e03a32'; g.lineWidth = 10;
    g.beginPath(); g.ellipse(280, 152, 185, 52, 0, 0, Math.PI * 2); g.stroke();
    calBoard.tex.needsUpdate = true;
  }
  calBoard.mesh.position.set(-0.10, 2.38, -2.05); s2.add(calBoard.mesh);

  // İki Dev Kayak Bileti ($100 vs $50) — masanın üstünde %100 kadraj içi!
  const ticket100 = makeTicketBoard('$100', 'MİCHİGAN', 'PAHALI BİLET', { bg: '#3e5e80', border: '#9eb8d4', fun: false });
  ticket100.mesh.position.set(-0.56, 1.48, -1.52); s2.add(ticket100.mesh);
  const ticket50 = makeTicketBoard('$50', 'WİSCONSİN', 'ÇOK EĞLENCELİ', { bg: '#288878', border: '#ffd65c', fun: true });
  ticket50.mesh.position.set(0.56, 1.48, -1.52); s2.add(ticket50.mesh);

  dyn.tickets = { cal: calBoard.mesh, t100: ticket100.mesh, t50: ticket50.mesh };
  shadows(s2);

  // ================================================================ SET 3 (x = 600): ÇİFTLİ KARLI KAYAK MERKEZİ (%54 DORUK!)
  const s3 = new THREE.Group(); s3.position.x = 600; scene.add(s3); sets.s3 = s3;
  // 360° tam kapalı aydınlık kar & kış gökyüzü çevresi (whip pan'da sıfır siyah boşluk!)
  const snowFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 22), mat('#eef6fc'));
  snowFloor.rotation.x = -Math.PI / 2; s3.add(snowFloor);
  const skyCeil = new THREE.Mesh(new THREE.PlaneGeometry(24, 22), new THREE.MeshBasicMaterial({ color: '#8ac8f6' }));
  skyCeil.rotation.x = Math.PI / 2; skyCeil.position.y = 8.2; skyCeil.layers.set(1); s3.add(skyCeil);
  const skiBackL = new THREE.Mesh(new THREE.PlaneGeometry(12, 8.2), new THREE.MeshBasicMaterial({ map: skiSkyWallTex({ sunny: false }) }));
  skiBackL.position.set(-6, 4.1, -9.5); skiBackL.layers.set(1); s3.add(skiBackL);
  const skiBackR = new THREE.Mesh(new THREE.PlaneGeometry(12, 8.2), new THREE.MeshBasicMaterial({ map: skiSkyWallTex({ sunny: true }) }));
  skiBackR.position.set(6, 4.1, -9.5); skiBackR.layers.set(1); s3.add(skiBackR);
  const skiSideL = new THREE.Mesh(new THREE.PlaneGeometry(22, 8.2), new THREE.MeshBasicMaterial({ map: skiSkyWallTex({ sunny: false }) }));
  skiSideL.rotation.y = Math.PI / 2; skiSideL.position.set(-12, 4.1, 0); skiSideL.layers.set(1); s3.add(skiSideL);
  const skiSideR = new THREE.Mesh(new THREE.PlaneGeometry(22, 8.2), new THREE.MeshBasicMaterial({ map: skiSkyWallTex({ sunny: true }) }));
  skiSideR.rotation.y = -Math.PI / 2; skiSideR.position.set(12, 4.1, 0); skiSideR.layers.set(1); s3.add(skiSideR);
  const skiFront = new THREE.Mesh(new THREE.PlaneGeometry(24, 8.2), new THREE.MeshBasicMaterial({ map: skiSkyWallTex({ sunny: true }) }));
  skiFront.rotation.y = Math.PI; skiFront.position.set(0, 4.1, 11); skiFront.layers.set(1); s3.add(skiFront);

  s3.add(new THREE.HemisphereLight(0xdaf0ff, 0x8ea8c6, 1.25));
  const dl3 = new THREE.DirectionalLight(0xffe6a6, 1.45);
  dl3.position.set(604.0, 7.0, 3.2); dl3.castShadow = true; dl3.shadow.mapSize.set(1024, 1024);
  s3.add(dl3);

  // Parlak görünür güneş (sağ gökyüzünde + ışık huzmesi!)
  const sun3 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.9, 2.2, 0.9) }));
  sun3.position.set(1.38, 3.10, -4.6); sun3.layers.set(1); s3.add(sun3);
  beam(s3, V(1.38, 3.10, -4.6), V(1.10, 0.0, -2.5), { r0: 0.45, r1: 1.50, color: '#ffe498', strength: 0.24 });

  // İki pistin kar tepecikleri + çam ağaçları
  const hillL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 5.2), mat('#d2e0ee'));
  hillL.position.set(-1.35, 0.02, -2.8); s3.add(hillL);
  const hillR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 5.2), mat('#f8fcff'));
  hillR.position.set(1.35, 0.02, -2.8); s3.add(hillR);
  for (const [tx, tz, sc] of [[-2.5, -4.4, 1.15], [-2.1, -2.4, 0.90], [2.4, -4.2, 1.15], [2.1, -2.1, 0.88], [0.05, -4.8, 0.95]]) {
    const tr = makePineTree(sc, true); tr.position.set(tx, 0, tz); s3.add(tr);
  }

  // Sol Pist Tabelası: "$100 · SIKICI"
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 8), mat('#5c4636'));
  postL.position.set(-0.92, 1.125, -3.20); s3.add(postL);
  const sign100 = makeCanvasBoard(1.30, 0.68, 480, 250);
  {
    const g = sign100.ctx;
    g.fillStyle = '#405d7c'; g.beginPath(); g.roundRect(10, 10, 460, 230, 22); g.fill();
    g.strokeStyle = '#c4d4e6'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#ffffff'; g.font = '900 84px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('$100', 240, 96);
    g.fillStyle = '#c6daee'; g.font = '800 36px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('SIKICI TATİL', 240, 184);
    sign100.tex.needsUpdate = true;
  }
  sign100.mesh.position.set(-0.92, 2.18, -3.12); s3.add(sign100.mesh);

  // Sağ Pist Tabelası: "$50 · EĞLENCELİ"
  const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 8), mat('#5c4636'));
  postR.position.set(0.92, 1.125, -3.20); s3.add(postR);
  const sign50 = makeCanvasBoard(1.30, 0.68, 480, 250);
  {
    const g = sign50.ctx;
    g.fillStyle = '#268876'; g.beginPath(); g.roundRect(10, 10, 460, 230, 22); g.fill();
    g.strokeStyle = '#ffda5c'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#ffffff'; g.font = '900 84px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('$50', 240, 96);
    g.fillStyle = '#ffe67c'; g.font = '800 36px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('ÇOK EĞLENCELİ', 240, 184);
    sign50.tex.needsUpdate = true;
  }
  sign50.mesh.position.set(0.92, 2.18, -3.12); s3.add(sign50.mesh);

  // Animasyonlu "%54" Doruk Sayacı & Soru İşareti Rozeti
  const pct54 = makeCanvasBoard(1.36, 0.74, 512, 280);
  pct54.mesh.position.set(-0.82, 2.86, -2.40); pct54.mesh.visible = false; s3.add(pct54.mesh);
  const qBadge3 = makeCanvasBoard(0.68, 0.68, 280, 280);
  {
    const g = qBadge3.ctx;
    g.fillStyle = '#243c5e'; g.beginPath(); g.arc(140, 140, 122, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffd458'; g.lineWidth = 14; g.stroke();
    g.fillStyle = '#ffe06e'; g.font = '900 156px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 140, 152);
    qBadge3.tex.needsUpdate = true;
  }
  qBadge3.mesh.position.set(0.0, 2.26, -1.95); qBadge3.mesh.visible = false; s3.add(qBadge3.mesh);
  dyn.ski = { pct54, pctKey: -1, qBadge: qBadge3.mesh, sign100: sign100.mesh, sign50: sign50.mesh };
  shadows(s3);

  // ================================================================ SET 4 (x = 800): ZİHİN TERAZİSİ ODASI ("Bakın, mesele...")
  const s4 = new THREE.Group(); s4.position.x = 800; scene.add(s4); sets.s4 = s4;
  closedRoom(s4, {
    w: 15, h: 6.0, d: 14,
    floorMat: mat('#ffffff', { map: tileFloorTex({ c1: '#d2e0f2', c2: '#b6c9e2', line: '#86a0c2', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: scaleMindWallTex({ base: '#5270aa', arch: '#3c588e', band: '#304778', trim: '#f4cb5e', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: scaleMindWallTex({ base: '#46629a', arch: '#324c80', band: '#283d6a', trim: '#e4bc52', rep: [4, 1] }) }),
    ceilMat:  mat('#c2d4ec'),
  });
  s4.add(new THREE.HemisphereLight(0xcce2ff, 0x526898, 1.18));
  const dl4 = new THREE.DirectionalLight(0xffdc92, 1.32);
  dl4.position.set(798.0, 5.2, 3.0); dl4.castShadow = true; dl4.shadow.mapSize.set(1024, 1024);
  s4.add(dl4);
  lampFixture(s4, -0.25, 3.25, -1.65, { r: 0.22, intensity: 5.8, shadeCol: '#e4b84c', cordLen: 2.7 });
  lampFixture(s4,  1.85, 3.45,  0.65, { r: 0.18, intensity: 3.4, shadeCol: '#4a6ca8', cordLen: 2.5 });

  // 3B Hareketli Dev Zihin Terazisi (sol-orta, %100 kadraj içi!)
  const scaleRoot = new THREE.Group(); scaleRoot.position.set(-0.18, 0.0, -1.85); s4.add(scaleRoot);
  const scPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.48, 0.16, 16), mat('#3a4e6e'));
  scPedestal.position.y = 0.08; scaleRoot.add(scPedestal);
  const scPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 1.66, 12), mat('#d6a442'));
  scPillar.position.y = 0.99; scaleRoot.add(scPillar);
  const scBeamGrp = new THREE.Group(); scBeamGrp.position.y = 1.82; scaleRoot.add(scBeamGrp);
  const scBar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.075, 0.075), mat('#f0c456'));
  scBeamGrp.add(scBar);
  const scCap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat('#ffda66'));
  scBeamGrp.add(scCap);

  // Sol kefe ("BATIK MALİYET" — kum saati + altın paralar -> ağır!)
  const panL = new THREE.Group(); panL.position.set(-0.58, -0.44, 0); scBeamGrp.add(panL);
  const plateL = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.22, 0.07, 16), mat('#d8a642'));
  panL.add(plateL);
  const hgL = makeHourglass(0.68); hgL.position.set(-0.08, 0.28, 0); panL.add(hgL);
  for (let i = 0; i < 4; i++) {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.032, 12), mat('#ffd448'));
    coin.position.set(0.13, 0.055 + i * 0.036, 0.03); panL.add(coin);
  }
  const chainL = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 6), mat('#c89c3c'));
  chainL.position.y = 0.22; panL.add(chainL);

  // Sağ kefe ("MANTIK" — hafif parlak ampul/yıldız küresi)
  const panR = new THREE.Group(); panR.position.set(0.58, -0.44, 0); scBeamGrp.add(panR);
  const plateR = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.22, 0.07, 16), mat('#86b8e0'));
  panR.add(plateR);
  const logicOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.4, 2.3, 2.6) }));
  logicOrb.position.y = 0.20; logicOrb.layers.set(1); panR.add(logicOrb);
  const chainR = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 6), mat('#9cc0dc'));
  chainR.position.y = 0.22; panR.add(chainR);

  // Terazi üstünde animasyonlu "BATIK MALİYET YANILGISI" etiketi (%100 kadraj içi!)
  const sunkTag = makeCanvasBoard(1.48, 0.44, 620, 190);
  {
    const g = sunkTag.ctx;
    g.fillStyle = 'rgba(22, 38, 64, 0.94)'; g.beginPath(); g.roundRect(8, 8, 604, 174, 24); g.fill();
    g.strokeStyle = '#ffcf58'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#ffe074'; g.font = '900 34px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('BATIK MALİYET YANILGISI', 310, 68);
    g.fillStyle = '#ffffff'; g.font = '800 26px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('GEÇMİŞ HARCAMA  >  MANTIK', 310, 134);
    sunkTag.tex.needsUpdate = true;
  }
  sunkTag.mesh.position.set(-0.08, 2.34, -1.85); sunkTag.mesh.visible = false; s4.add(sunkTag.mesh);
  dyn.scale = { beam: scBeamGrp, panL, panR, tag: sunkTag.mesh };
  shadows(s4);

  // ================================================================ SET 5 (x = 1000): GÜNLÜK HAYAT KORİDORU (İLİŞKİ & İŞ)
  const s5 = new THREE.Group(); s5.position.x = 1000; scene.add(s5); sets.s5 = s5;
  closedRoom(s5, {
    w: 16, h: 6.0, d: 14,
    floorMat: mat('#ffffff', { map: woodFloorTex({ c1: '#cca67a', c2: '#be986c', line: '#906c48', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: salonWallTex({ upper: '#d6e4f0', stripe: '#c4d6e8', dado: '#567494', trim: '#e8bc54', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: salonWallTex({ upper: '#c4d4e4', stripe: '#b2c6da', dado: '#486482', trim: '#dab048', rep: [4, 1] }) }),
    ceilMat:  mat('#e8f0f8'),
  });
  s5.add(new THREE.HemisphereLight(0xd8ecff, 0x6a7a96, 1.15));
  const dl5 = new THREE.DirectionalLight(0xffe2a8, 1.30);
  dl5.position.set(1001.5, 5.2, 3.0); dl5.castShadow = true; dl5.shadow.mapSize.set(1024, 1024);
  s5.add(dl5);
  lampFixture(s5, -1.65, 3.20, -1.60, { r: 0.20, intensity: 5.2, shadeCol: '#cf5c56', cordLen: 2.7 });
  lampFixture(s5,  1.65, 3.20, -1.60, { r: 0.20, intensity: 5.2, shadeCol: '#426c98', cordLen: 2.7 });

  // Ortada ince ahşap bölücü sütun (iki köşeyi temiz ayırır, sıfır coplanar!)
  const divCol = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 1.6), mat('#8a6444'));
  divCol.position.set(0.0, 2.2, -2.55); s5.add(divCol);

  // SOL KÖŞE: Kötü İlişki — Kafe Masası + 2 Sandalye (masa ön planda z=-1.70, sandalyeler z=-2.65 -> karakterler z=-2.32 sıfır clipping!)
  addTable(s5, -1.65, -1.70, { w: 1.48, d: 0.76, h: 0.76, topCol: '#dfbe92', legCol: '#583e2a' });
  addChair(s5, -2.02, -2.65, 0, '#8a4648');
  addChair(s5, -1.28, -2.65, 0, '#8a4648');
  for (const cx of [-1.96, -1.34]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.11, 10), mat('#fff8ee'));
    cup.position.set(cx, 0.85, -1.72); s5.add(cup);
  }
  const heartBoard = makeCanvasBoard(0.84, 0.84, 280, 280);
  {
    const g = heartBoard.ctx;
    g.fillStyle = 'rgba(24, 38, 58, 0.88)'; g.beginPath(); g.arc(140, 140, 122, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ff8a78'; g.lineWidth = 10; g.stroke();
    // Çatlak kırmızı kalp
    g.fillStyle = '#e04848';
    g.beginPath(); g.moveTo(140, 212);
    g.bezierCurveTo(56, 152, 54, 82, 102, 74);
    g.bezierCurveTo(124, 70, 136, 86, 140, 98);
    g.bezierCurveTo(144, 86, 156, 70, 178, 74);
    g.bezierCurveTo(226, 82, 224, 152, 140, 212); g.fill();
    // Zigzag çatlak
    g.strokeStyle = '#18263a'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(140, 96); g.lineTo(126, 130); g.lineTo(154, 156); g.lineTo(136, 198); g.stroke();
    heartBoard.tex.needsUpdate = true;
  }
  heartBoard.mesh.position.set(-1.65, 2.26, -1.85); s5.add(heartBoard.mesh);

  // SAĞ KÖŞE: Mutsuz İş — Ofis Masası + Dev Dosya Yığınları + Monitör + Kum Saati
  addTable(s5, 1.55, -1.82, { w: 1.72, d: 0.86, h: 0.78, topCol: '#d4b484', legCol: '#384e68' });
  addChair(s5, 1.55, -2.28, 0, '#385474');
  // 2 yüksek dosya yığını (masanın sol ve sağ köşesinde)
  for (const [fx, count] of [[0.90, 7], [2.16, 6]]) {
    for (let i = 0; i < count; i++) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.24), mat(['#e8ecf2', '#f4d68c', '#c8dcf0', '#f0b8a8'][i % 4]));
      f.position.set(fx, 0.845 + i * 0.058, -1.78); f.rotation.y = (i % 2 ? 0.08 : -0.07); s5.add(f);
    }
  }
  // Markasız ofis monitörü (masanın sol köşesinde -> ortadaki çalışanın yüzünü ASLA kapatmaz!)
  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.12), mat('#2d3a4a'));
  monStand.position.set(1.06, 0.88, -1.66); monStand.rotation.y = 0.28; s5.add(monStand);
  const monBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.05), mat('#283444'));
  monBox.position.set(1.06, 1.08, -1.66); monBox.rotation.y = 0.28; s5.add(monBox);

  // "GELECEĞİNİ YAKARSIN" eriyen/alevli kum saati kartı (ofis köşesi üstünde!)
  const burnBoard = makeCanvasBoard(0.92, 0.92, 280, 280);
  {
    const g = burnBoard.ctx;
    g.fillStyle = 'rgba(28, 36, 54, 0.90)'; g.beginPath(); g.arc(140, 140, 122, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ff9840'; g.lineWidth = 10; g.stroke();
    // Alev
    g.fillStyle = '#ff6830';
    g.beginPath(); g.moveTo(140, 42);
    g.quadraticCurveTo(212, 118, 186, 198); g.quadraticCurveTo(140, 224, 94, 198);
    g.quadraticCurveTo(68, 118, 140, 42); g.fill();
    g.fillStyle = '#ffd854';
    g.beginPath(); g.moveTo(140, 96);
    g.quadraticCurveTo(180, 142, 166, 192); g.quadraticCurveTo(140, 208, 114, 192);
    g.quadraticCurveTo(100, 142, 140, 96); g.fill();
    burnBoard.tex.needsUpdate = true;
  }
  burnBoard.mesh.position.set(1.55, 2.26, -1.85); s5.add(burnBoard.mesh);
  dyn.life = { heart: heartBoard.mesh, burn: burnBoard.mesh };
  shadows(s5);

  // ---------------- KARAKTER ÖRNEKLERİ (Toon)
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, scene);
    cast[k].hide();
  }

  // ---------------- KAMERA YOLU (HER 3–4 SN YENİ MEKAN/AÇI, 6 WHIP PAN + REVERSE WHIP-IN, KUSURSUZ LOOP!)
  const keys = [
    // 1. Hook (0.00..3.45s) — Set 0 Ön Açı (Loop başlangıcı!)
    { t: 0.00, pos: LOOP_POS, look: LOOP_LOOK, fov: LOOP_FOV, creep: 0.22, drift: 0.05 },
    // 1b. [sighs] + "Sıkıldın ama kapatmıyorsun; bir saatini verdin" (3.45..9.12s) — Set 0 Çapraz Plan (%100 kadraj içi!)
    { t: T.sikildin + 0.55, pos: [-0.30, 1.56, 3.92], look: [-0.14, 1.38, -1.80], fov: 49, move: 'glide', dur: 1.05, creep: 0.20, drift: -0.05 },

    // 2. 1985 Hal Arkes & Catherine Blumer Ofisi (9.12..13.40s) — Set 1
    { t: T.y1985 + 0.14, pos: [200.06, 1.56, 4.30], look: [200.02, 1.38, -1.80], fov: 50, move: 'whip', dur: 0.50, creep: 0.22, drift: 0.06 },

    // 3. İki Kayak Bileti & Çakışan Takvim (13.40..17.78s) — Set 2
    { t: T.katilimcilara + 0.14, pos: [399.98, 1.58, 4.34], look: [399.98, 1.40, -1.65], fov: 50, move: 'whip', dur: 0.50, creep: 0.20, drift: -0.05 },
    // 3b. "Biri yüz dolar, diğeri elli dolar." (17.78..20.04s) — Set 2 Biletlere Temiz Plan (%100 kadraj içi!)
    { t: T.biri + 0.24, pos: [400.02, 1.54, 4.02], look: [400.00, 1.42, -1.55], fov: 49, move: 'glide', dur: 0.72, creep: 0.18, drift: 0.04 },

    // 4. Çiftli Kayak Pisti — Ucuz Tatilde Çok Daha Fazla Eğlence (20.04..23.96s) — Set 3 Sağdan Sola Kayış
    { t: T.ustelik + 0.14, pos: [600.38, 1.58, 4.46], look: [600.14, 1.40, -2.40], fov: 50, move: 'whip', dur: 0.50, creep: 0.20, drift: -0.08 },
    // 4b. "Sen hangisini seçerdin?" + [chuckles] (23.96..26.55s) — Set 3 Orta Soru Kadrajı
    { t: T.sen + 0.26, pos: [600.04, 1.56, 4.24], look: [600.00, 1.40, -2.20], fov: 49, move: 'glide', dur: 0.65, creep: 0.18, drift: 0.04 },
    // 4c. Doruk "%54 Sıkıcı Tatili Seçti!" (26.55..31.00s) — Set 3 Geniş Açı (Kalabalık $100'de + %54!)
    { t: T.yuzde54 + 0.18, pos: [599.86, 1.62, 4.62], look: [599.88, 1.42, -2.45], fov: 51, move: 'glide', dur: 0.78, creep: 0.18, drift: -0.05 },

    // 5. Zihin Terazisi Odası — [whispers] "Bakın, mesele para değil;" (31.00..33.40s) — Set 4 Yakın Fısıltı
    { t: T.bakin + 0.16, pos: [800.04, 1.54, 4.06], look: [799.94, 1.38, -1.65], fov: 48, move: 'whip', dur: 0.48, creep: 0.18, drift: 0.04 },
    // 5b. [emphasized] "beynin hata yaptığını kabullenememesi. Batık Maliyet Yanılgısı" (33.40..37.84s) — Set 4 Geniş Terazi
    { t: T.beynin + 0.45, pos: [799.92, 1.58, 4.38], look: [799.92, 1.38, -1.75], fov: 50, move: 'glide', dur: 0.85, creep: 0.20, drift: -0.05 },

    // 6. Günlük Hayat Koridoru — Kötü İlişki (37.84..41.35s) — Set 5 Sol Köşe (Çift + kalp + maskot net!)
    { t: T.geri + 0.14, pos: [998.58, 1.58, 4.18], look: [998.52, 1.36, -1.85], fov: 50, move: 'whip', dur: 0.48, creep: 0.20, drift: 0.05 },
    // 6b. Mutsuz İş & Geleceğini Yakarsın (41.35..45.25s) — Set 5 Sağ Köşeye Akıcı Kayış
    { t: T.mutsuz + 0.55, pos: [1001.56, 1.58, 4.18], look: [1001.56, 1.36, -1.85], fov: 50, move: 'glide', dur: 1.05, creep: 0.20, drift: -0.05 },

    // 7a. Loop Dönüşü — Set 0 Salona Reverse Whip-in (45.25..46.00s)
    { t: T.simdi - 0.15, pos: [0.22, 1.56, 4.26], look: [0.05, 1.34, -1.65], fov: 50.5, move: 'whip', dur: 0.48, creep: 0, drift: 0 },
    // 7b. Kusursuz Loop Kapanışı -> t = DUR anında LOOP_POS/LOOP_LOOK/LOOP_FOV ile %100 BİREBİR AYNI!
    { t: DUR, pos: LOOP_POS, look: LOOP_LOOK, fov: LOOP_FOV, move: 'glide', dur: Math.max(1.4, DUR - (T.simdi - 0.15)), creep: 0, drift: 0 },
  ];

  camPath = new CamPath(keys, { fps: FPS, creep: 0.24, drift: 0.07 });
  camPath.kick(T.iadesiz + 0.10, 0.70);
  camPath.kick(T.yuzde54 + 0.25, 1.15);
  camPath.kick(T.batik, 0.75);
  camPath.kick(T.yakarsin, 0.70);

  // ---------------- SES EFEKTİ İŞARETLERİ (CUES — TÜMÜ SAHNE OLAYINA BAĞLI!)
  CUES.length = 0;
  CUES.push(
    { t: 0.12,                  type: 'remote_click', dur: 0.32 },
    { t: T.saatini - 0.05,      type: 'clock_tick',   dur: 2.30 },
    { t: T.y1985 - 0.22,        type: 'whoosh',       dur: 0.48 },
    { t: T.arkes - 0.05,        type: 'paper_flip',   dur: 0.55 },
    { t: T.katilimcilara - 0.22, type: 'whoosh',      dur: 0.48 },
    { t: T.cakisan,             type: 'stamp',        dur: 0.45 },
    { t: T.biri,                type: 'ticket_pop',   dur: 0.42 },
    { t: T.digeri,              type: 'ticket_pop',   dur: 0.42 },
    { t: T.ustelik - 0.22,      type: 'whoosh',       dur: 0.48 },
    { t: T.ustelik + 0.28,      type: 'ski_wind',     dur: 2.20 },
    { t: T.sen - 0.02,          type: 'curious_pop',  dur: 0.48 },
    { t: T.katilimcilar + 0.08, type: 'snow_steps',   dur: 2.10 },
    { t: T.yuzde54 + 0.15,      type: 'counter_boom', dur: 0.85 },
    { t: T.bakin - 0.20,        type: 'whoosh',       dur: 0.46 },
    { t: T.bakin + 0.35,        type: 'scale_creak',  dur: 1.25 },
    { t: T.beynin,              type: 'coin_drop',    dur: 0.65 },
    { t: T.batik - 0.04,        type: 'shimmer',      dur: 1.05 },
    { t: T.geri - 0.22,         type: 'whoosh',       dur: 0.46 },
    { t: T.iliskiyi - 0.06,     type: 'heart_crack',  dur: 0.58 },
    { t: T.mutsuz + 0.12,       type: 'paper_stack',  dur: 0.55 },
    { t: T.yakarsin - 0.06,     type: 'ember_whoosh', dur: 0.72 },
    { t: T.simdi - 0.55,        type: 'whoosh',       dur: 0.46 },
  );
}

// ---------------------------------------------------------------- DİNAMİK TUVAL ÇİZİMLERİ
function drawTV(board, prog, bored) {
  const k = Math.round(prog * 40) * 2 + (bored ? 1 : 0);
  if (dyn.tvKey === k) return;
  dyn.tvKey = k;
  const g = board.ctx;
  g.clearRect(0, 0, 640, 340);
  // Aydınlık sıkıcı film karesi (tekdüze gri-mavi sinema manzarası)
  const gr = g.createLinearGradient(0, 0, 0, 260);
  gr.addColorStop(0, '#5a7898'); gr.addColorStop(1, '#8ca4bc');
  g.fillStyle = gr; g.fillRect(0, 0, 640, 270);
  // Film içinde sıkıcı konuşan silüetler + "ZZZ"
  g.fillStyle = '#384e66';
  g.beginPath(); g.arc(210, 145, 38, 0, Math.PI * 2); g.arc(430, 145, 38, 0, Math.PI * 2); g.fill();
  g.fillRect(172, 184, 76, 86); g.fillRect(392, 184, 76, 86);
  // Konuşma balonu "..."
  g.fillStyle = '#eef4fa'; g.beginPath(); g.roundRect(262, 62, 116, 48, 16); g.fill();
  g.fillStyle = '#384e66'; g.font = '900 34px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('bla bla...', 320, 86);
  if (bored) {
    g.fillStyle = '#ffe072'; g.font = '900 40px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('1 SAAT GEÇTİ!', 320, 224);
  }
  // Alt oynatıcı çubuğu
  g.fillStyle = '#1d2838'; g.fillRect(0, 270, 640, 70);
  g.fillStyle = '#40546e'; g.beginPath(); g.roundRect(36, 298, 430, 16, 8); g.fill();
  const pw = Math.max(18, 430 * clamp(prog, 0.08, 0.92));
  g.fillStyle = '#e84840'; g.beginPath(); g.roundRect(36, 298, pw, 16, 8); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(36 + pw, 306, 12, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffd866'; g.font = '900 28px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'right'; g.fillText(`${Math.round(prog * 120)} DK`, 608, 307);
  board.tex.needsUpdate = true;
}

function drawPct54(board, val) {
  const v = Math.round(val);
  if (dyn.ski.pctKey === v) return;
  dyn.ski.pctKey = v;
  const g = board.ctx;
  g.clearRect(0, 0, 512, 280);
  g.fillStyle = v >= 54 ? '#c63630' : '#263e5c';
  g.beginPath(); g.roundRect(14, 14, 484, 252, 34); g.fill();
  g.strokeStyle = '#ffda5c'; g.lineWidth = 12; g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 132px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`%${v}`, 256, 118);
  g.fillStyle = '#ffe47c'; g.font = '800 38px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText('PAHALI TATİLİ SEÇTİ!', 256, 214);
  board.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- KARELER
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const s = camPath.apply(cam, t);
  const cx = s.pos.x;

  // Vokal efekt zarfları (§4.6 ses-mimik-jest & yumuşak mikro kamera yaklaşması)
  const sighK    = bell(t, T.sighStart - 0.04, T.sighEnd + 0.14, 0.16);
  const askK     = bell(t, T.sen - 0.06, T.chuckleStart - 0.04, 0.22);
  const chuckleK = bell(t, T.chuckleStart - 0.04, T.chuckleEnd + 0.16, 0.14);
  const whisperK = bell(t, T.bakin - 0.06, T.beynin - 0.08, 0.24);
  const emphK    = bell(t, T.beynin - 0.04, T.batik - 0.15, 0.22);

  const microZoom = Math.max(sighK * 0.62, askK * 0.42, chuckleK * 0.62, whisperK * 0.78, emphK * 0.38);
  if (microZoom > 0.002 && s.moving < 0.08) {
    cam.fov = s.fov - microZoom * 2.5;
    cam.updateProjectionMatrix();
  }

  const active = cx < 100 ? 's0' : cx < 300 ? 's1' : cx < 500 ? 's2' : cx < 700 ? 's3' : cx < 900 ? 's4' : 's5';
  for (const [k, grp] of Object.entries(sets)) grp.visible = (k === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(env, t, FPS);
  const loopBlend = t > DUR - 1.35 ? S(clamp((t - (DUR - 1.35)) / 1.15, 0, 1)) : 0;
  const bk = loopBlend > 0.6 ? 0 : blinkAt(t, 13, [T.sighStart, T.y1985, T.katilimcilara, T.ustelik, T.sen, T.chuckleStart, T.bakin, T.beynin, T.geri, T.simdi], FPS);

  // ================================================================ SET 0 (AYDINLIK MODERN EV SALONU — HOOK & LOOP)
  if (active === 's0') {
    const keyPos = V(-0.35, 3.20, -1.35);
    const isEnd = t > 40.0;
    const tvProg = isEnd ? mix(0.58, 0.50, loopBlend) : mix(0.50, 0.76, S(clamp((t - T.sikildin) / 4.2, 0, 1)));
    const tvBored = !isEnd && t >= T.saatini - 0.15;
    drawTV(dyn.tvBoard, tvProg, tvBored);

    // Koltukta oturan izleyici (seated: true, minderin 8cm önünde -> sıfır clipping!)
    cast.filmIzleyici.show();
    cast.filmIzleyici.place(-0.52, 0.12, -1.78, cam, [1, 1, 1], 0.94, 0);
    cast.filmIzleyici.castFrom(keyPos);
    const boredAmt = isEnd ? (1 - loopBlend) * 0.25 : S(clamp((t - 2.2) / 2.0, 0, 1));
    const sway0 = isEnd ? 0 : Math.sin(t * 2.2) * 0.08 * boredAmt;
    cast.filmIzleyici.draw({
      seated: true,
      expr: 'worried',
      lid: 0.22 + 0.28 * boredAmt,
      look: mix(0.10, -0.06, boredAmt) + sway0,
      lookY: -0.08,
      armL: [14, -64 + boredAmt * 14],
      armR: [18, -56 + boredAmt * 18],
      lean: -2 - boredAmt * 3,
      blink: loopBlend > 0.6 ? 0 : blinkAt(t, 29, [T.sighStart, T.saatini], FPS),
    });

    // Sabit Anlatıcı Maskot (Set 0) — t = 0.00 ve t = DUR'da %100 BİREBİR AYNI!
    cast.mascot.show();
    const mgCur = talkGesture(t, mouth, 7, [0, 1, 2, 4, 3, 5, 0], { sigh: isEnd ? 0 : sighK });
    let mg = mgCur;
    if (loopBlend > 0.001) {
      const mg0 = talkGesture(0, 0, 7, [0, 1, 2, 4, 3, 5, 0]);
      mg = {
        joint: {
          L: [mix(mgCur.joint.L[0], mg0.joint.L[0], loopBlend), mix(mgCur.joint.L[1], mg0.joint.L[1], loopBlend)],
          R: [mix(mgCur.joint.R[0], mg0.joint.R[0], loopBlend), mix(mgCur.joint.R[1], mg0.joint.R[1], loopBlend)],
        },
        legs: {
          L: [mix(mgCur.legs.L[0], mg0.legs.L[0], loopBlend), mix(mgCur.legs.L[1], mg0.legs.L[1], loopBlend)],
          R: [mix(mgCur.legs.R[0], mg0.legs.R[0], loopBlend), mix(mgCur.legs.R[1], mg0.legs.R[1], loopBlend)],
        },
        lean: mix(mgCur.lean, mg0.lean, loopBlend),
        tilt: mix(mgCur.tilt, mg0.tilt, loopBlend),
        bob:  mix(mgCur.bob,  mg0.bob,  loopBlend),
      };
    }
    cast.mascot.place(0.48, 0.0, 0.68, cam, [1, 1, 1], 0.74, 0);
    cast.mascot.castFrom(keyPos);
    let mExpr = 'neutral', mBrow = 0.28, mLid = 0;
    if (!isEnd && sighK > 0.18) { mExpr = 'worried'; mBrow = -0.06; mLid = 0.42 * sighK; }
    else if (!isEnd && t >= T.sikildin) { mExpr = 'smug'; mBrow = 0.24; }
    else if (isEnd) { mExpr = loopBlend > 0.55 ? 'neutral' : 'smug'; mBrow = mix(0.38, 0.28, loopBlend); }
    cast.mascot.draw({
      expr: mExpr, brow: mBrow, lid: mLid, look: -0.14,
      ...mg, mouth: loopBlend > 0.88 ? 0 : mouth, blink: bk,
    });
  }

  // ================================================================ SET 1 (1985 PSİKOLOJİ OFİSİ — ARKES & BLUMER)
  else if (active === 's1') {
    const keyPos = V(200.15, 3.25, -1.60);
    const uIn = S(clamp((t - (T.y1985 - 0.15)) / 0.85, 0, 1));
    const sw = Math.sin(t * 5.2);

    // Hal Arkes (masa arkasında, 18cm geride -> sıfır clipping!)
    cast.arkesErkek.show();
    cast.arkesErkek.place(mix(199.32, 199.64, uIn), 0.0, -2.30, cam, [1, 1, 1], 0.88, 0);
    cast.arkesErkek.castFrom(keyPos);
    cast.arkesErkek.draw({
      expr: t >= T.arkes ? 'smile' : 'focused',
      look: 0.22,
      armL: [14, -56 + sw * 6], armR: [20, -48 - sw * 8],
      lean: 2,
      blink: blinkAt(t, 41, [T.arkes], FPS),
    });

    // Catherine Blumer (kadın psikolog — sağda masa arkasında!)
    cast.blumerKadin.show();
    cast.blumerKadin.place(mix(200.92, 200.56, uIn), 0.0, -2.30, cam, [1, 1, 1], 0.85, 0);
    cast.blumerKadin.castFrom(keyPos);
    cast.blumerKadin.draw({
      expr: t >= T.blumer ? 'proud' : 'smile',
      look: -0.24,
      armL: [18, -50 - sw * 7], armR: [14, -58 + sw * 6],
      lean: -2,
      blink: blinkAt(t, 47, [T.blumer], FPS),
    });

    // Maskot sol önde anlatıyor (%100 kadraj içi!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 15, [2, 1, 5, 0, 3]);
    cast.mascot.place(199.64, 0.0, 0.72, cam, [1, 1, 1], 0.74, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'neutral', brow: 0.22, look: 0.20,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 2 (İKİ KAYAK BİLETİ & ÇAKIŞAN TAKVİM)
  else if (active === 's2') {
    const keyPos = V(399.90, 3.25, -1.40);
    const calPop  = backOut(clamp((t - (T.katilimcilara + 0.22)) / 0.36, 0, 1));
    const t100Pop = backOut(clamp((t - (T.katilimcilara + 0.50)) / 0.36, 0, 1));
    const t50Pop  = backOut(clamp((t - (T.katilimcilara + 0.74)) / 0.36, 0, 1));
    const emp100  = 1 + 0.10 * bell(t, T.biri - 0.06, T.digeri - 0.08, 0.16);
    const emp50   = 1 + 0.10 * bell(t, T.digeri - 0.06, T.ustelik - 0.10, 0.16);

    dyn.tickets.cal.scale.setScalar(Math.max(0.001, calPop));
    dyn.tickets.cal.position.y = 2.34 + Math.sin(t * 3.8) * 0.025;
    dyn.tickets.t100.scale.setScalar(Math.max(0.001, t100Pop * emp100));
    dyn.tickets.t100.position.y = 1.48 + Math.sin(t * 4.2) * 0.025 + (emp100 - 1) * 0.30;
    dyn.tickets.t50.scale.setScalar(Math.max(0.001, t50Pop * emp50));
    dyn.tickets.t50.position.y = 1.48 + Math.cos(t * 4.2) * 0.025 + (emp50 - 1) * 0.30;

    // İki katılımcı masa arkasında biletleri inceliyor (z = -2.42 -> sıfır clipping!)
    cast.katilimciKadin.show();
    cast.katilimciKadin.place(399.38, 0.0, -2.42, cam, [1, 1, 1], 0.84, 0);
    cast.katilimciKadin.castFrom(keyPos);
    cast.katilimciKadin.draw({
      expr: t >= T.digeri ? 'surprised' : 'focused',
      look: t >= T.digeri ? 0.28 : -0.18,
      armL: [14, -54], armR: [20, -48],
      blink: blinkAt(t, 53, [T.biri, T.digeri], FPS),
    });

    cast.katilimciErkek.show();
    cast.katilimciErkek.place(400.32, 0.0, -2.42, cam, [1, 1, 1], 0.86, 0);
    cast.katilimciErkek.castFrom(keyPos);
    cast.katilimciErkek.draw({
      expr: t >= T.biri ? 'worried' : 'neutral',
      look: t >= T.digeri ? 0.12 : -0.26,
      armL: [16, -60], armR: [16, -60],
      blink: blinkAt(t, 59, [T.biri, T.digeri], FPS),
    });

    // Maskot sağ önde anlatıyor
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 21, [1, 3, 2, 5, 4, 0]);
    cast.mascot.place(400.52, 0.0, 0.68, cam, [1, 1, 1], 0.74, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t >= T.biri ? 'focused' : 'neutral',
      brow: 0.24, look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 3 (ÇİFTLİ KAYAK PİSTİ & %54 DORUK + [chuckles])
  else if (active === 's3') {
    const keyPos = V(601.4, 3.2, -2.0);
    const qIn  = backOut(clamp((t - (T.sen - 0.06)) / 0.26, 0, 1));
    const qOut = 1 - S(clamp((t - (T.chuckleStart - 0.05)) / 0.22, 0, 1));
    dyn.ski.qBadge.visible = (qIn * qOut) > 0.01;
    if (dyn.ski.qBadge.visible) {
      dyn.ski.qBadge.scale.setScalar(Math.max(0.001, qIn * qOut));
      dyn.ski.qBadge.position.y = 2.26 + Math.sin(t * 5.0) * 0.035;
    }

    // %54 Doruk Sayacı
    const show54 = t >= T.katilimcilar - 0.05;
    dyn.ski.pct54.mesh.visible = show54;
    if (show54) {
      const prog = clamp((t - T.katilimcilar) / Math.max(0.6, T.yuzde54 + 0.55 - T.katilimcilar), 0, 1);
      drawPct54(dyn.ski.pct54, prog * 54);
      const pPop = backOut(clamp((t - (T.katilimcilar - 0.05)) / 0.30, 0, 1));
      const bump = 1 + 0.12 * bell(t, T.yuzde54 + 0.10, T.yuzde54 + 0.70, 0.12);
      dyn.ski.pct54.mesh.scale.setScalar(Math.max(0.001, pPop * bump));
    }

    // 3 Yan Karakter güneşli $50 pistinin yanından yürüyerek (eklem eklem!) sıkıcı $100 pistine geçiyor!
    const uWalk = S(clamp((t - (T.katilimcilar - 0.08)) / 2.25, 0, 1));
    const walking = uWalk > 0.02 && uWalk < 0.98;
    const sw1 = Math.sin(t * 8.2), sw2 = Math.sin(t * 7.6 + 1.2);

    // 1) Kadın Katılımcı
    cast.katilimciKadin.show();
    cast.katilimciKadin.place(mix(599.85, 598.96, uWalk), 0.0, mix(-2.22, -2.08, uWalk), cam, [1, 1, 1], 0.83, 0);
    cast.katilimciKadin.castFrom(keyPos);
    cast.katilimciKadin.draw({
      expr: uWalk > 0.72 ? 'worried' : (uWalk < 0.15 ? 'smile' : 'focused'),
      look: uWalk > 0.10 ? -0.35 : 0.25,
      armL: walking ? [14 * sw1, -36] : [12, -52],
      armR: walking ? [-14 * sw1, -36] : [12, -52],
      legs: walking ? { L: [16 * sw1, Math.max(0, 18 * sw1)], R: [-16 * sw1, Math.max(0, -18 * sw1)] } : { L: [0, 0], R: [0, 0] },
      bob: walking ? Math.abs(sw1) * 8 : 0,
      blink: blinkAt(t, 61, [T.yuzde54], FPS),
    });

    // 2) Sakallı Erkek Katılımcı
    cast.katilimciErkek.show();
    cast.katilimciErkek.place(mix(600.44, 599.48, uWalk), 0.0, mix(-2.48, -2.26, uWalk), cam, [1, 1, 1], 0.85, 0);
    cast.katilimciErkek.castFrom(keyPos);
    cast.katilimciErkek.draw({
      expr: uWalk > 0.72 ? 'worried' : 'neutral',
      look: uWalk > 0.10 ? -0.32 : 0.22,
      armL: walking ? [14 * sw2, -34] : [14, -56],
      armR: walking ? [-14 * sw2, -34] : [14, -56],
      legs: walking ? { L: [15 * sw2, Math.max(0, 16 * sw2)], R: [-15 * sw2, Math.max(0, -16 * sw2)] } : { L: [0, 0], R: [0, 0] },
      bob: walking ? Math.abs(sw2) * 7 : 0,
      blink: blinkAt(t, 67, [T.yuzde54], FPS),
    });

    // 3) Mor Kıyafetli Kayakçı Kadın ($50 pistinde neşeli tek kalan — maskotun arkasında kalmaz!)
    cast.kayakciKadin.show();
    cast.kayakciKadin.place(601.02, 0.0, -2.30, cam, [1, 1, 1], 0.82, 0);
    cast.kayakciKadin.castFrom(keyPos);
    cast.kayakciKadin.draw({
      expr: uWalk > 0.65 ? 'surprised' : 'grin',
      look: uWalk > 0.45 ? -0.36 : 0.12,
      armL: [24, 52], armR: [24, 52],
      bob: uWalk < 0.45 ? Math.abs(Math.sin(t * 5.2)) * 6 : 0,
      blink: blinkAt(t, 71, [T.yuzde54], FPS),
    });

    // Maskot sağ önde (%100 kadraj içi! — soru, [chuckles] kıkırdama ve %54 şaşkınlık!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 29, [1, 2, 5, 3, 4, 0]);
    cast.mascot.place(600.56, 0.0, 0.82, cam, [1, 1, 1], 0.72, 0);
    cast.mascot.castFrom(keyPos);
    let mExpr = 'neutral', mBrow = 0.24;
    if (chuckleK > 0.18) { mExpr = 'laugh'; mBrow = 0.26; }
    else if (askK > 0.18) { mExpr = 'smug'; mBrow = 0.44; }
    else if (t >= T.yuzde54) { mExpr = 'surprised'; mBrow = 0.42; }
    cast.mascot.draw({
      expr: mExpr, brow: mBrow, look: -0.18,
      laughMarks: chuckleK > 0.20,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 4 (ZİHİN TERAZİSİ — [whispers] & [emphasized])
  else if (active === 's4') {
    const keyPos = V(799.75, 3.25, -1.65);
    // Terazi ağır geçmiş harcamaya doğru eğilir!
    const tiltAmt = S(clamp((t - (T.bakin + 0.15)) / 1.45, 0, 1));
    const ang = mix(0.06, 0.34, tiltAmt) + Math.sin(t * 2.8) * 0.025;
    dyn.scale.beam.rotation.z = ang;
    dyn.scale.panL.rotation.z = -ang;
    dyn.scale.panR.rotation.z = -ang;

    const tagPop = backOut(clamp((t - (T.batik - 0.15)) / 0.32, 0, 1));
    dyn.scale.tag.visible = tagPop > 0.01;
    if (dyn.scale.tag.visible) {
      dyn.scale.tag.scale.setScalar(Math.max(0.001, tagPop));
      dyn.scale.tag.position.y = 2.34 + Math.sin(t * 3.8) * 0.025;
    }

    // Maskot sağ önde (%100 kadraj içi — [whispers] fısıltı jesti + [emphasized] güçlü vurgu!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 37, [0, 1, 5, 2, 3, 4], { whisper: whisperK });
    cast.mascot.place(800.46, 0.0, 0.72, cam, [1, 1, 1], 0.74, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: whisperK > 0.20 ? 'smug' : (emphK > 0.20 ? 'focused' : 'neutral'),
      lid: whisperK > 0.20 ? 0.22 : 0,
      brow: whisperK > 0.20 ? 0.34 : (emphK > 0.20 ? 0.42 : 0.20),
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 5 (GÜNLÜK HAYAT: İLİŞKİ & İŞ)
  else if (active === 's5') {
    const keyPos = V(1000.0, 3.20, -1.60);
    const heartPop = backOut(clamp((t - (T.geri + 0.45)) / 0.32, 0, 1));
    dyn.life.heart.scale.setScalar(Math.max(0.001, heartPop));
    dyn.life.heart.position.y = 2.22 + Math.sin(t * 4.0) * 0.03;

    const burnPop = backOut(clamp((t - (T.mutsuz + 0.15)) / 0.34, 0, 1));
    dyn.life.burn.scale.setScalar(Math.max(0.001, burnPop * (1 + 0.08 * Math.sin(t * 10))));
    dyn.life.burn.position.y = 2.24 + Math.cos(t * 4.4) * 0.03;

    // SOL KÖŞE: Kafe masasında oturan mutsuz çift (sandalye z=-2.65 ön kenar -2.38, masa arka kenar -2.08 -> z=-2.32 sıfır clipping!)
    cast.iliskiKadin.show();
    cast.iliskiKadin.place(997.98, 0.12, -2.32, cam, [1, 1, 1], 0.86, 0);
    cast.iliskiKadin.castFrom(keyPos);
    cast.iliskiKadin.draw({
      seated: true, expr: 'worried', look: -0.28,
      armL: [14, -64], armR: [14, -64],
      blink: blinkAt(t, 73, [T.iliskiyi], FPS),
    });

    cast.katilimciErkek.show();
    cast.katilimciErkek.place(998.72, 0.12, -2.32, cam, [1, 1, 1], 0.88, 0);
    cast.katilimciErkek.castFrom(keyPos);
    cast.katilimciErkek.draw({
      seated: true, expr: 'angry', look: 0.28,
      armL: [16, -66], armR: [16, -66],
      blink: blinkAt(t, 79, [T.iliskiyi], FPS),
    });

    // SAĞ KÖŞE: Ofis masasında oturan bitkin çalışan (yüzü %100 görünür, monitör solunda!)
    cast.ofisErkek.show();
    cast.ofisErkek.place(1001.55, 0.14, -2.26, cam, [1, 1, 1], 0.90, 0);
    cast.ofisErkek.castFrom(keyPos);
    cast.ofisErkek.draw({
      seated: true, expr: 'worried', lid: 0.34, look: -0.10,
      armL: [14, -62], armR: [14, -62], sweat: t >= T.gecmisi ? 0.85 : 0,
      blink: blinkAt(t, 83, [T.gecmisi], FPS),
    });

    // Maskot kamerayı takip ederek sol köşeden sağ köşeye akıcı kayar (%100 kadraj içi!)
    const slide5 = S(clamp((t - (T.mutsuz - 0.15)) / 1.05, 0, 1));
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 43, [2, 1, 4, 3, 5, 0]);
    cast.mascot.place(mix(999.18, 1002.12, slide5), 0.0, 0.72, cam, [1, 1, 1], 0.72, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t >= T.gecmisi ? 'focused' : 'neutral',
      brow: t >= T.gecmisi ? 0.32 : 0.16,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  return {
    bloom: 0.24,
    sat: 1.08,
    contrast: 1.05,
    vignette: 0.05,
    lift: [0.05, 0.055, 0.075],
    blur: s.moving > 0.12 ? 16 : 0,
  };
}

// ---------------------------------------------------------------- EKRAN YAZILARI & @bakinmesele FİLİGRANI (§7)
function pill(g, text, x, y, W, enter, exit, { bg = 'rgba(20, 38, 58, 0.90)', fg = '#ffffff', accent = '#f2c454', size = 34 } = {}) {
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
  const ent = (a, r = 0.24) => (t - a) / r;
  const ext = (b, r = 0.22) => (b - t) / r;

  // Üst başlık ve konu etiketleri: ekran yüksekliğinin %17.8 bandında (§7.1)
  const topY = height * 0.178;
  pill(g, 'NEDEN BIRAKAMIYORSUN?', width / 2, topY, width, ent(0.14, 0.24), ext(T.y1985 - 0.26), { accent: '#f4c654', size: 34 });
  pill(g, '1985 · ARKES & BLUMER', width / 2, topY, width, ent(T.y1985 + 0.14), ext(T.katilimcilara - 0.26), { accent: '#7ec4f4', size: 32 });
  pill(g, '$100 vs $50 KAYAK BİLETİ', width / 2, topY, width, ent(T.katilimcilara + 0.16), ext(T.ustelik - 0.26), { accent: '#62d48c', size: 32 });
  pill(g, 'SEN HANGİSİNİ SEÇERDİN?', width / 2, topY, width, ent(T.ustelik + 0.20), ext(T.katilimcilar - 0.16), { accent: '#f4c858', size: 32 });
  pill(g, '%54 SIKICI TATİLİ SEÇTİ!', width / 2, topY, width, ent(T.katilimcilar + 0.10), ext(T.bakin - 0.24), { bg: 'rgba(130, 26, 26, 0.90)', accent: '#ffda5c', size: 33 });
  pill(g, 'BATIK MALİYET YANILGISI', width / 2, topY, width, ent(T.bakin + 0.24), ext(T.geri - 0.26), { accent: '#9cc2ff', size: 32 });
  pill(g, 'İLİŞKİ · İŞ · SEÇİMLER', width / 2, topY, width, ent(T.geri + 0.18), ext(T.simdi - 0.45), { accent: '#ff9c6e', size: 32 });

  // Kapanış CTA metni: son 3 sn içinde hafif ve kısa; son kareye girmeden temizce sönümlenir (§3 & §7.1)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.15, 0.30), ext(DUR - 0.34, 0.26), {
    bg: 'rgba(20, 36, 56, 0.84)', accent: '#f2c454', size: 28,
  });

  // @bakinmesele filigranı: düşük opaklık (%20), kapalı Lissajous döngüsü (t=0 ve t=DUR'da birebir aynı konum!)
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
