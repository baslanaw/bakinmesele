// elektrik-soku-deneyi — 2014 Virginia Üniversitesi Deneyi & Sıkıntıdan Kaçınma
// MASTER-KURALLAR.md tam uyumlu:
//   - 6 yepyeni, aydınlık, sıcak/soğuk dengeli ve 360° tam kapalı 3B mekan (whip pan & reverse whip-in'de sıfır siyah boşluk)
//   - Görünür ışık kaynakları (tavan lambaları, kampüs pencereleri), gerçek düşen gölgeler, nötr zemin gölgesi
//   - Sabit anlatıcı maskot (MASCOT_LOOK) + vokal efekt haritasına birebir senkronlu mimik/jest & yumuşak mikro kamera yaklaşması
//   - 2014 Virginia Üniversitesi & modern günlük hayata uygun 7 özgün kadın/erkek yan karakter
//   - t = 0.00s açılış karesi ile t = DUR son karesi piksel piksel aynı (kusursuz görsel + işitsel loop)
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'elektrik-soku-deneyi';
export const FPS = 30;
export let DUR = 47.56;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bell = (t, a, b, r = 0.22) => S(clamp((t - a) / r, 0, 1)) * S(clamp((b - t) / r, 0, 1));
const V = (...a) => new THREE.Vector3(...a);

// ---------------------------------------------------------------- ÖZGÜN 2014 VİRGİNİA LAB & MODERN DOKULAR
function labFloorTex({ c1 = '#dfe8f0', c2 = '#c6d4e2', line = '#96aac0', rep = [7, 7] } = {}) {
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

function modernLabWallTex({ upper = '#cde0f0', panel = '#a6c4de', dado = '#4c769e', trim = '#e8bc54', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 22; x < 512; x += 128) {
    g.strokeRect(x, 38, 92, 246);
    g.fillStyle = 'rgba(255,255,255,0.20)';
    g.fillRect(x + 6, 44, 80, 234);
  }
  g.fillStyle = trim; g.fillRect(0, 316, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 330, 512, 182);
  g.strokeStyle = 'rgba(20,42,66,0.22)'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function campusWallTex({ upper = '#d8e6f4', brick = '#b6cce2', dado = '#366088', trim = '#e6b84c', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = brick; g.lineWidth = 3;
  for (let row = 0; row < 6; row++) {
    const y = row * 52;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    const off = (row % 2) * 64;
    for (let x = off; x < 512; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 52); g.stroke(); }
  }
  g.fillStyle = trim; g.fillRect(0, 316, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 330, 512, 182);
  g.strokeStyle = 'rgba(20,38,58,0.25)'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function mindWallTex({ base = '#6284be', panel = '#4a6ba6', band = '#3c568c', trim = '#f2c85c', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 26; x < 512; x += 128) {
    g.strokeRect(x, 34, 92, 260);
    g.beginPath(); g.arc(x + 46, 164, 28, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(x + 46, 164, 14, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = trim; g.fillRect(0, 334, 512, 12);
  g.fillStyle = band; g.fillRect(0, 346, 512, 166);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function elevatorWallTex({ base = '#aec6de', seam = '#7292b2', wood = '#b88e5c', trim = '#e8c468', rep = [3, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 128) {
    const gr = g.createLinearGradient(x, 0, x + 128, 0);
    gr.addColorStop(0, '#bed4ea'); gr.addColorStop(0.5, '#d6e6f6'); gr.addColorStop(1, '#a4bed8');
    g.fillStyle = gr; g.fillRect(x + 4, 20, 120, 290);
    g.strokeStyle = seam; g.lineWidth = 4; g.strokeRect(x + 4, 20, 120, 290);
  }
  g.fillStyle = trim; g.fillRect(0, 318, 512, 12);
  g.fillStyle = wood; g.fillRect(0, 330, 512, 182);
  g.strokeStyle = '#8c663a'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function campusWindowTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#58a6ee'); gr.addColorStop(0.55, '#b2e0fc'); gr.addColorStop(1, '#e6f4da');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(255,255,255,0.88)';
  for (const [cx, cy, rx, ry] of [[120, 96, 74, 24], [350, 82, 86, 26], [260, 152, 54, 18]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#c86a52';
  g.fillRect(36, 330, 140, 182); g.fillRect(324, 344, 150, 168);
  g.fillStyle = '#f2ede0';
  for (let x = 52; x < 164; x += 34) { g.fillRect(x, 354, 18, 28); g.fillRect(x, 398, 18, 28); }
  for (let x = 340; x < 460; x += 36) { g.fillRect(x, 368, 18, 28); g.fillRect(x, 412, 18, 28); }
  g.fillStyle = '#5ea668';
  for (const [cx, cy, r] of [[218, 398, 56], [282, 414, 52], [90, 444, 48], [418, 448, 46]]) {
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#7ec472'; g.fillRect(0, 456, 512, 56);
  g.strokeStyle = '#eef4fa'; g.lineWidth = 14;
  g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 265); g.lineTo(512, 265); g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- KARAKTERLER (§4.2 & §4.7 — 2014 & MODERN KADRO)
export const LOOK = {
  mascot: MASCOT_LOOK,

  denekErkek: {
    body: 'coat', cloth: '#388496', clothDark: '#235866', sleeve: '#388496', shirt: '#faf8f2',
    buttons: '#285e6c', pocket: true, hose: '#364d68',
    hairStyle: 'short', hairColor: '#563826',
    shoe: '#26242c', height: 1.66, headW: 266, headH: 248, neutralShadow: true,
  },

  arastirmaci: {
    body: 'coat', cloth: '#edf2f7', clothDark: '#c2cedc', sleeve: '#edf2f7', shirt: '#d8e8f8',
    tie: '#324d78', buttons: '#8fa2b8', pocket: true, hose: '#344254',
    hairStyle: 'short', hairColor: '#8d96a4', mustache: '#768090', glasses: '#241e28',
    shoe: '#222026', height: 1.70, headW: 268, headH: 250, neutralShadow: true,
  },

  denekKadin: {
    body: 'dress', cloth: '#df6c68', clothDark: '#a84442', bodice: '#c85854', chemise: '#fff8ee',
    sleeve: '#df6c68', hem: '#f4ce6a',
    hairStyle: 'braid', hairColor: '#42281e', ribbon: '#f4c654',
    lashes: true, blush: true, earring: '#f4ce66', acc: ['necklace'], beadColor: '#fff6e2',
    shoe: '#322424', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  denekErkek2: {
    body: 'coat', cloth: '#cc8f3c', clothDark: '#926220', sleeve: '#cc8f3c', shirt: '#ffffff',
    buttons: '#5c3c14', pocket: true, hose: '#343e4c',
    hairStyle: 'curly', hairColor: '#2e221a', beard: '#2e221a', beardLen: 0.28, glasses: '#262028',
    shoe: '#26201c', height: 1.67, headW: 264, headH: 246, neutralShadow: true,
  },

  asansorKadin1: {
    body: 'dress', cloth: '#3c9078', clothDark: '#266252', bodice: '#2f7662', chemise: '#fafaf4',
    sleeve: '#3c9078', hem: '#e8d49c',
    hairStyle: 'long', hairColor: '#723824',
    lashes: true, blush: true, earring: '#f2ca62', acc: ['shawl'], shawl: '#eef6f4',
    shoe: '#2a2422', height: 1.61, headW: 256, headH: 242, neutralShadow: true,
  },

  asansorErkek: {
    body: 'coat', cloth: '#4a6494', clothDark: '#2f446a', sleeve: '#4a6494', pattern: 'stripes',
    shirt: '#e6f0fa', tie: '#c45848', buttons: '#243452', hose: '#2e3848',
    hairStyle: 'short', hairColor: '#7c603c', mustache: '#684e30', glasses: '#201e26',
    shoe: '#202026', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  asansorKadin2: {
    body: 'dress', cloth: '#8c4c6a', clothDark: '#623048', bodice: '#763c58', chemise: '#fcf6ec',
    sleeve: '#c89454', hem: '#f2ce74',
    overJacket: { col: '#c89454', dark: '#8c6030', lapel: '#dfa968' },
    hairStyle: 'bun', hairColor: '#28202a',
    lashes: true, blush: true, earring: '#f4d26c', acc: ['necklace'], beadColor: '#fff6e4',
    shoe: '#2a2024', height: 1.59, headW: 254, headH: 240, neutralShadow: true,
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
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilMat || mat('#d6e4f2'));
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

function addWindow(g, x, y, z, { w = 1.85, h = 2.30, rotY = 0, tex } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const outer = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.20, 0.14), mat('#e8eef4'));
  grp.add(outer);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex || campusWindowTex() }));
  glass.position.z = 0.08;
  glass.layers.set(1);
  grp.add(glass);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.10, 0.28), mat('#cfdbe6'));
  sill.position.set(0, -h / 2 - 0.08, 0.08);
  grp.add(sill);
  g.add(grp);
  return grp;
}

function addLabTable(g, x, z, { w = 1.95, d = 0.92, h = 0.78, topCol = '#d8b482', legCol = '#40566e' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.075, d), mat(topCol));
  top.position.y = h; grp.add(top);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, 0.07, d - 0.14), mat(legCol));
  apron.position.y = h - 0.065; grp.add(apron);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, h - 0.04, 0.075), mat(legCol));
      leg.position.set(sx * (w / 2 - 0.12), (h - 0.04) / 2, sz * (d / 2 - 0.12));
      grp.add(leg);
    }
  }
  g.add(grp);
  return grp;
}

function addChair(g, x, z, rotY = 0, col = '#4a6e8e') {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.54), mat(col));
  seat.position.y = 0.48; grp.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.52, 0.07), mat(col));
  back.position.set(0, 0.78, -0.24); grp.add(back);
  for (const sx of [-0.22, 0.22]) {
    for (const sz of [-0.21, 0.21]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.48, 8), mat('#3a4654'));
      leg.position.set(sx, 0.24, sz); grp.add(leg);
    }
  }
  g.add(grp);
  return grp;
}

// Kırmızı 3B Şok Düğmesi Ünitesi (masaya tam oturur, basılabilir kırmızı düğme + 9V kutu + kablo + parıltı halkası)
function buildShockBox() {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.34), mat('#3c4c60'));
  base.position.y = 0.055; grp.add(base);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.025, 0.28), mat('#d8e2ec'));
  topTrim.position.y = 0.12; grp.add(topTrim);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.128, 0.04, 18), mat('#f2c84c'));
  collar.position.y = 0.145; grp.add(collar);
  const btn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.102, 0.085, 18),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.45, 0.28, 0.24) })
  );
  btn.position.y = 0.19; btn.layers.set(1); grp.add(btn);
  const batt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.18), mat('#2d3e54'));
  batt.position.set(0.32, 0.05, -0.05); grp.add(batt);
  const battTop = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.032, 0.182), mat('#e8ae38'));
  battTop.position.set(0.32, 0.085, -0.05); grp.add(battTop);
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), mat('#262834'));
  wire.rotation.z = Math.PI / 2; wire.position.set(0.19, 0.03, -0.04); grp.add(wire);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.15, 0.20, 28),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.2, 1.5, 0.35), transparent: true, opacity: 0.9, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.145; ring.layers.set(1); grp.add(ring);
  const sparks = new THREE.Group();
  sparks.position.set(0, 0.28, 0);
  const boltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.4, 2.3, 3.2) });
  const boltMat2 = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.8, 2.2, 0.7) });
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.26, 0.032), i % 2 === 0 ? boltMat : boltMat2);
    seg.position.set(Math.cos(ang) * 0.15, 0.08 + (i % 2) * 0.07, Math.sin(ang) * 0.15);
    seg.rotation.z = Math.cos(ang) * 0.65;
    seg.rotation.x = Math.sin(ang) * 0.55;
    seg.layers.set(1);
    sparks.add(seg);
  }
  grp.add(sparks);
  return { grp, btn, ring, sparks };
}

function buildPhone(glowCol = [1.3, 1.9, 2.5]) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.31, 0.026), mat('#2c3442'));
  grp.add(body);
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.145, 0.27),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...glowCol) })
  );
  scr.position.z = 0.015; scr.layers.set(1); grp.add(scr);
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.10, 0.022), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  bar.position.set(0, 0.06, 0.017); bar.layers.set(1); grp.add(bar);
  const bar2 = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.018), new THREE.MeshBasicMaterial({ color: '#ffe078' }));
  bar2.position.set(-0.01, 0.01, 0.017); bar2.layers.set(1); grp.add(bar2);
  return grp;
}

function buildRedX(size = 0.38) {
  const grp = new THREE.Group();
  const xm = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.75, 0.25, 0.25) });
  for (const r of [Math.PI / 4, -Math.PI / 4]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.20, 0.045), xm);
    b.rotation.z = r; b.layers.set(1); grp.add(b);
  }
  return grp;
}

// Stilize, tartışmasız anlaşılır Beyin & Nöron Kıvrımlı İkon (Set 4 Zihin Stüdyosu)
function makeBrainBoard() {
  const b = makeCanvasBoard(1.22, 1.06, 512, 440);
  const g = b.ctx;
  g.clearRect(0, 0, 512, 440);
  // Yumuşak ışıma halkası
  const rg = g.createRadialGradient(256, 220, 40, 256, 220, 210);
  rg.addColorStop(0, 'rgba(255, 224, 120, 0.42)');
  rg.addColorStop(0.65, 'rgba(130, 206, 255, 0.18)');
  rg.addColorStop(1, 'rgba(130, 206, 255, 0)');
  g.fillStyle = rg; g.beginPath(); g.arc(256, 220, 210, 0, Math.PI * 2); g.fill();

  // Sol ve sağ beyin yarımküresi (kıvrımlı karikatür silüeti, kalın mürdüm dış çizgi)
  g.lineJoin = 'round'; g.lineCap = 'round';
  const drawLobe = (sx) => {
    g.save();
    g.translate(256, 224);
    g.scale(sx, 1);
    g.beginPath();
    g.moveTo(4, -124);
    g.bezierCurveTo(64, -138, 122, -108, 132, -62);
    g.bezierCurveTo(164, -46, 174, 4, 152, 44);
    g.bezierCurveTo(162, 88, 122, 128, 72, 122);
    g.bezierCurveTo(44, 138, 12, 122, 4, 96);
    g.closePath();
    const lg = g.createLinearGradient(0, -130, 150, 120);
    lg.addColorStop(0, '#ffd4de'); lg.addColorStop(0.55, '#f6a8be'); lg.addColorStop(1, '#dc7b9c');
    g.fillStyle = lg; g.fill();
    g.strokeStyle = '#2a1a2c'; g.lineWidth = 11; g.stroke();

    // Kıvrım çizgileri (sulcus / gyrus — anında "BEYİN" okunur!)
    g.strokeStyle = '#9e4466'; g.lineWidth = 8;
    const folds = [
      [[26, -86], [74, -84], [96, -54]],
      [[24, -36], [84, -42], [116, -8]],
      [[34, 18], [94, 10], [120, 48]],
      [[26, 70], [72, 66], [96, 94]],
      [[98, -22], [134, -10], [132, 26]],
    ];
    for (const [p0, p1, p2] of folds) {
      g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); g.stroke();
    }
    // Parlayan nöron düğümleri
    g.fillStyle = '#ffea7a'; g.strokeStyle = '#2a1a2c'; g.lineWidth = 4;
    for (const [nx, ny] of [[68, -66], [96, 14], [64, 72]]) {
      g.beginPath(); g.arc(nx, ny, 9, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();
  };
  drawLobe(-1);
  drawLobe(1);
  // Merkez yarık çizgisi
  g.strokeStyle = '#2a1a2c'; g.lineWidth = 10;
  g.beginPath(); g.moveTo(256, 100); g.lineTo(256, 320); g.stroke();
  b.tex.needsUpdate = true;
  return b;
}

// ---------------------------------------------------------------- DURUM VE ÇAPALAR
let sets = {}, cast = {}, dyn = {}, camPath = null;
const T = {};

// Loop başlangıç/bitiş ortak kamera sabitleri (t = 0.00 ve t = DUR piksel piksel eşit!)
const LOOP_POS  = [0.12, 1.56, 3.85];
const LOOP_LOOK = [-0.04, 1.32, -1.25];
const LOOP_FOV  = 49;

export async function setup(ctx) {
  const { scene, words } = ctx;
  const W = (needle, occ = 0) => {
    const target = needle.toLocaleLowerCase('tr-TR');
    let k = 0;
    for (const w of words) {
      if (w.word.toLocaleLowerCase('tr-TR') === target) {
        if (k === occ) return w.start;
        k++;
      }
    }
    return 0;
  };

  if (words.length) DUR = Math.round((words[words.length - 1].end + 0.001) * 100) / 100;

  T.elektrik1   = W('elektrik', 0);         // 2.539
  T.y2014       = W("2014'te", 0);          // 3.659
  T.katilimci   = W('Katılımcılara', 0);    // 6.783
  T.soku        = W('şoku', 0);             // 8.537
  T.k42         = W('42', 0);               // 9.573
  T.birDaha     = W('"Bir', 0);             // 10.174
  T.dedi        = W('dedi.', 0);            // 12.630
  T.sonra       = W('Sonra', 0);            // 13.215
  T.telefonsuz1 = W('telefonsuz,', 0);      // 13.733
  T.kitapsiz    = W('kitapsız,', 0);        // 14.585
  T.bombos      = W('bomboş', 0);           // 15.219
  T.masada      = W('Masada', 0);           // 17.492
  T.oSok        = W('o', 0);                // 18.694
  T.sonuc       = W('Sonuç?', 0);           // 20.081
  T.p67         = W("%67'si,", 0);          // 21.134
  T.p25         = W("%25'i", 0);            // 22.554
  T.verdi2      = W('verdi.', 1);           // 24.358
  T.gasp        = 24.78;
  T.hatta       = W('Hatta', 0);            // 25.260
  T.k190        = W('190', 0);              // 27.048
  T.basti       = W('bastı!', 0);           // 27.866
  T.chuckle     = 28.34;
  T.bakin       = W('Bakın,', 0);           // 29.019
  T.uyaran      = W('Uyaran', 0);           // 32.744
  T.aciya       = W('acıya', 0);            // 34.816
  T.sigh        = 36.12;
  T.bugun       = W('Bugün', 0);            // 36.954
  T.asansorde   = W('asansörde', 0);        // 37.790
  T.telefona    = W('telefona', 0);         // 38.759
  T.sen         = W('Sen', 0);              // 41.699
  T.beyin       = W('Beyin', 0);            // 44.589
  T.iste        = W('işte', 0);             // 46.561

  // ---------------- SET 0 (x = 0): 2014 VİRGİNİA DENEY ODASI (HOOK + BOŞ ODA + 190x DORUK + LOOP)
  const s0 = new THREE.Group(); s0.position.x = 0; scene.add(s0); sets.s0 = s0;
  closedRoom(s0, {
    w: 14, h: 5.8, d: 13,
    floorMat: mat('#ffffff', { map: labFloorTex({ c1: '#e0e9f2', c2: '#c5d4e2', line: '#92a8be', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#c8ddf0', panel: '#a0c0dc', dado: '#48729a', trim: '#e8bc54', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#b8d0e8', panel: '#90b2d2', dado: '#3e668c', trim: '#dcb048', rep: [4, 1] }) }),
    ceilMat:  mat('#d8e6f4'),
  });
  s0.add(new THREE.HemisphereLight(0xc2dfff, 0x5c7498, 1.05));
  const dl0 = new THREE.DirectionalLight(0xffdf9e, 1.25);
  dl0.position.set(-2.2, 5.0, 3.0); dl0.castShadow = true;
  dl0.shadow.mapSize.set(1024, 1024);
  dl0.shadow.camera.left = -5; dl0.shadow.camera.right = 5; dl0.shadow.camera.top = 5; dl0.shadow.camera.bottom = -5;
  s0.add(dl0);
  // Görünür sıcak tavan lambası (kadrajın üstünde parlayan ana ışık kaynağı!)
  lampFixture(s0, -0.32, 3.12, -1.35, { r: 0.22, intensity: 5.6, shadeCol: '#385e86', cordLen: 2.8 });
  lampFixture(s0,  2.10, 3.45,  1.20, { r: 0.20, intensity: 3.6, shadeCol: '#385e86', cordLen: 2.5 });
  beam(s0, V(-0.32, 2.98, -1.35), V(-0.32, 0.78, -1.45), { r0: 0.28, r1: 1.75, color: '#ffe09c', strength: 0.13 });

  // Arka duvarda tek yönlü gözlem camı çerçevesi
  const obsFrame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.48, 0.12), mat('#324a64'));
  obsFrame.position.set(-1.30, 2.28, -6.38); s0.add(obsFrame);
  const obsGlass = makeCanvasBoard(2.34, 1.26, 512, 280);
  {
    const g = obsGlass.ctx;
    const gr = g.createLinearGradient(0, 0, 512, 280);
    gr.addColorStop(0, '#365a7e'); gr.addColorStop(0.5, '#4e769c'); gr.addColorStop(1, '#284664');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 280);
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.beginPath(); g.moveTo(60, 0); g.lineTo(130, 0); g.lineTo(50, 280); g.lineTo(0, 280); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(160, 0); g.lineTo(190, 0); g.lineTo(110, 280); g.lineTo(80, 280); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(220,238,255,0.45)'; g.lineWidth = 6; g.strokeRect(4, 4, 504, 272);
    obsGlass.tex.needsUpdate = true;
  }
  obsGlass.mesh.position.set(-1.30, 2.28, -6.30); s0.add(obsGlass.mesh);

  // Arka duvarda canlı 15:00 Duvar Saati (üst hap etiketin tam altında temiz konumda!)
  const clockBoard = makeCanvasBoard(1.12, 1.12, 320, 320);
  clockBoard.mesh.position.set(1.02, 2.28, -6.28); s0.add(clockBoard.mesh);
  dyn.clockBoard = clockBoard; dyn.clockKey = -1;

  // Ortada deney masası + sandalye + Şok Düğmesi Ünitesi
  addLabTable(s0, -0.34, -1.42, { w: 1.92, d: 0.88, h: 0.78, topCol: '#dbb884', legCol: '#3c546e' });
  addChair(s0, -0.44, -2.08, 0, '#446c90');
  const shock0 = buildShockBox();
  shock0.grp.position.set(-0.26, 0.82, -1.24);
  s0.add(shock0.grp);
  dyn.shock0 = shock0;

  // Boş oda sahnesinde havada belirip kırmızı çarpıyla yok olan 3 nesne (telefon, kitap, kalem — %100 kadraj içi!)
  const banGrp = new THREE.Group(); banGrp.position.set(-0.22, 1.66, -1.15); s0.add(banGrp);
  const banPhone = new THREE.Group(); banPhone.position.set(-0.56, 0.08, 0);
  banPhone.add(buildPhone([1.3, 2.0, 2.6]));
  const banPhoneX = buildRedX(0.36); banPhoneX.position.z = 0.08; banPhone.add(banPhoneX);
  banGrp.add(banPhone);

  const banBook = new THREE.Group(); banBook.position.set(0.0, 0.14, 0);
  const bkCover = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.30, 0.055), mat('#3a8474'));
  const bkPages = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.27, 0.045), mat('#f8f4e8'));
  bkPages.position.x = 0.02; banBook.add(bkCover, bkPages);
  const banBookX = buildRedX(0.36); banBookX.position.z = 0.08; banBook.add(banBookX);
  banGrp.add(banBook);

  const banPen = new THREE.Group(); banPen.position.set(0.54, 0.08, 0);
  const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 10), mat('#e8a436'));
  penBody.rotation.z = -0.35; banPen.add(penBody);
  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.075, 10), mat('#2c303a'));
  penTip.position.set(-0.07, -0.18, 0); penTip.rotation.z = Math.PI - 0.35; banPen.add(penTip);
  const banPenX = buildRedX(0.36); banPenX.position.z = 0.08; banPen.add(banPenX);
  banGrp.add(banPen);
  dyn.ban = { grp: banGrp, phone: banPhone, phoneX: banPhoneX, book: banBook, bookX: banBookX, pen: banPen, penX: banPenX };

  // 190 Kez Doruk Sayacı (kompakt, %100 kadraj içi, son saniyede bile kenara değmez!)
  const counter190 = makeCanvasBoard(0.94, 0.50, 512, 260);
  counter190.mesh.position.set(-0.18, 1.90, -1.20); s0.add(counter190.mesh);
  dyn.counter190 = counter190; dyn.c190Key = -1;

  // "15 DK ?" rozeti (etkileşim sorusu anı için kompakt & ortalı; loop karesinde 0 ölçek!)
  const qBadge = makeCanvasBoard(0.96, 0.46, 420, 200);
  {
    const g = qBadge.ctx;
    g.fillStyle = 'rgba(24, 46, 70, 0.92)';
    g.beginPath(); g.roundRect(12, 16, 396, 168, 30); g.fill();
    g.strokeStyle = '#f4c854'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#ffda6c'; g.font = '900 76px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('15 DK ?', 210, 104);
    qBadge.tex.needsUpdate = true;
  }
  qBadge.mesh.position.set(-0.24, 1.96, -1.15); s0.add(qBadge.mesh);
  dyn.qBadge = qBadge.mesh;
  shadows(s0);

  // ---------------- SET 1 (x = 200): VİRGİNİA ÜNİVERSİTESİ KORİDORU
  const s1 = new THREE.Group(); s1.position.x = 200; scene.add(s1); sets.s1 = s1;
  closedRoom(s1, {
    w: 15, h: 6.0, d: 14,
    floorMat: mat('#ffffff', { map: labFloorTex({ c1: '#e2eaf2', c2: '#c8d6e4', line: '#92a6bc', rep: [8, 8] }) }),
    wallMat:  mat('#ffffff', { map: campusWallTex({ upper: '#d6e6f4', brick: '#b2c8de', dado: '#345e86', trim: '#e6b84c', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: campusWallTex({ upper: '#c8daec', brick: '#a4bcd4', dado: '#2c5276', trim: '#dcb044', rep: [4, 1] }) }),
    ceilMat:  mat('#dde8f4'),
  });
  s1.add(new THREE.HemisphereLight(0xc8e2ff, 0x627898, 1.05));
  const dl1 = new THREE.DirectionalLight(0xffe4a8, 1.25);
  dl1.position.set(202.2, 5.0, 2.8); dl1.castShadow = true;
  dl1.shadow.mapSize.set(1024, 1024);
  s1.add(dl1);
  lampFixture(s1, -1.15, 3.25, -1.8, { r: 0.22, intensity: 5.0, shadeCol: '#d6a444', cordLen: 2.8 });
  lampFixture(s1,  1.25, 3.25, -1.8, { r: 0.22, intensity: 5.0, shadeCol: '#d6a444', cordLen: 2.8 });
  addWindow(s1, -2.55, 2.35, -6.84, { w: 1.75, h: 2.25 });
  addWindow(s1,  2.55, 2.35, -6.84, { w: 1.75, h: 2.25 });

  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.90, 2.65, 0.14), mat('#324a64'));
  doorFrame.position.set(0.0, 1.32, -6.86); s1.add(doorFrame);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.64, 2.48, 0.12), mat('#c8965e'));
  doorLeaf.position.set(0.0, 1.24, -6.78); s1.add(doorLeaf);
  const doorWin = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.92), new THREE.MeshBasicMaterial({ color: '#9ed2f2' }));
  doorWin.position.set(0.0, 1.72, -6.70); doorWin.layers.set(1); s1.add(doorWin);
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mat('#e8c254'));
  doorKnob.position.set(0.62, 1.16, -6.68); s1.add(doorKnob);

  const labSign = makeCanvasBoard(2.32, 0.56, 640, 160);
  {
    const g = labSign.ctx;
    g.fillStyle = '#203c58'; g.beginPath(); g.roundRect(8, 8, 624, 144, 22); g.fill();
    g.strokeStyle = '#f2c654'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#ffffff'; g.font = '900 44px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('PSİKOLOJİ LAB · 2014', 320, 82);
    labSign.tex.needsUpdate = true;
  }
  labSign.mesh.position.set(0.0, 2.96, -6.72); s1.add(labSign.mesh);
  shadows(s1);

  // ---------------- SET 2 (x = 400): ÖN ŞOK TESTİ ODASI & 42 KİŞİ / $5
  const s2 = new THREE.Group(); s2.position.x = 400; scene.add(s2); sets.s2 = s2;
  closedRoom(s2, {
    w: 14, h: 5.8, d: 13,
    floorMat: mat('#ffffff', { map: labFloorTex({ c1: '#ddece8', c2: '#c2dad4', line: '#8caea6', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#d0e8e4', panel: '#a8cec6', dado: '#427c76', trim: '#e8bc54', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#c0dcd6', panel: '#98c0b8', dado: '#386c66', trim: '#dcb048', rep: [4, 1] }) }),
    ceilMat:  mat('#dcece8'),
  });
  s2.add(new THREE.HemisphereLight(0xc8e8ff, 0x5c7c88, 1.05));
  const dl2 = new THREE.DirectionalLight(0xffdfa6, 1.25);
  dl2.position.set(398.2, 5.0, 3.0); dl2.castShadow = true;
  dl2.shadow.mapSize.set(1024, 1024);
  s2.add(dl2);
  lampFixture(s2, -0.10, 3.15, -1.55, { r: 0.22, intensity: 5.5, shadeCol: '#d8a446', cordLen: 2.7 });
  addWindow(s2, -2.35, 2.35, -6.34, { w: 1.72, h: 2.20 });
  addWindow(s2,  2.35, 2.35, -6.34, { w: 1.72, h: 2.20 });

  addLabTable(s2, -0.10, -1.62, { w: 2.05, d: 0.88, h: 0.78, topCol: '#dcc092', legCol: '#385856' });
  const shock2 = buildShockBox();
  shock2.grp.position.set(-0.10, 0.82, -1.48);
  s2.add(shock2.grp);
  dyn.shock2 = shock2;

  // Havada animasyonlu "$5" banknot kartı + kırmızı çarpı (kompakt, üst hap etiketin tam altında!)
  const moneyGrp = new THREE.Group(); moneyGrp.position.set(-0.22, 1.88, -1.42); s2.add(moneyGrp);
  const billBoard = makeCanvasBoard(0.92, 0.50, 420, 224);
  {
    const g = billBoard.ctx;
    g.fillStyle = '#5eb06e'; g.beginPath(); g.roundRect(10, 10, 400, 204, 24); g.fill();
    g.strokeStyle = '#255c34'; g.lineWidth = 12; g.stroke();
    g.strokeStyle = '#cdeed2'; g.lineWidth = 4; g.strokeRect(28, 28, 364, 168);
    g.fillStyle = '#ffffff'; g.font = '900 104px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('$5', 210, 118);
    billBoard.tex.needsUpdate = true;
  }
  moneyGrp.add(billBoard.mesh);
  const moneyX = buildRedX(0.48); moneyX.position.set(0.40, 0.04, 0.08); moneyGrp.add(moneyX);
  dyn.moneyGrp = moneyGrp; dyn.moneyX = moneyX;
  shadows(s2);

  // ---------------- SET 3 (x = 600): GÖZLEM ODASI & CANLI %67 / %25 İSTATİSTİK PANOSU
  const s3 = new THREE.Group(); s3.position.x = 600; scene.add(s3); sets.s3 = s3;
  closedRoom(s3, {
    w: 14, h: 5.8, d: 13,
    floorMat: mat('#ffffff', { map: labFloorTex({ c1: '#dce6f2', c2: '#c0d0e2', line: '#8ca2ba', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#c4daf0', panel: '#9cbada', dado: '#385c84', trim: '#f0c250', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#b4cce6', panel: '#8caed0', dado: '#2e5076', trim: '#e2b644', rep: [4, 1] }) }),
    ceilMat:  mat('#d6e4f2'),
  });
  s3.add(new THREE.HemisphereLight(0xc6e0ff, 0x5c7698, 1.05));
  const dl3 = new THREE.DirectionalLight(0xffe0a6, 1.25);
  dl3.position.set(602.2, 5.0, 3.0); dl3.castShadow = true;
  dl3.shadow.mapSize.set(1024, 1024);
  s3.add(dl3);
  lampFixture(s3, -0.90, 3.25, -1.4, { r: 0.21, intensity: 5.0, shadeCol: '#385e86', cordLen: 2.6 });
  lampFixture(s3,  1.05, 3.25, -1.4, { r: 0.21, intensity: 5.0, shadeCol: '#385e86', cordLen: 2.6 });

  // Kompakt, yüksek kontrastlı 3B İstatistik Panosu (üst hap etiketin tam altında, sıfır taşma!)
  const chartBase = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.70, 0.14), mat('#243c58'));
  chartBase.position.set(0.14, 1.62, -2.25); s3.add(chartBase);
  const chartFace = new THREE.Mesh(new THREE.PlaneGeometry(1.80, 1.52), new THREE.MeshBasicMaterial({ color: '#eef5fc' }));
  chartFace.position.set(0.14, 1.62, -2.17); chartFace.layers.set(1); s3.add(chartFace);
  const chartAxis = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.036, 0.06), mat('#3a5470'));
  chartAxis.position.set(0.14, 1.00, -2.12); s3.add(chartAxis);

  const bar67 = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.94, 0.14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.05, 0.58, 0.16) })
  );
  bar67.layers.set(1); s3.add(bar67);
  const lbl67 = makeCanvasBoard(0.76, 0.36, 320, 150);
  {
    const g = lbl67.ctx;
    g.fillStyle = '#c85614'; g.font = '900 72px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('%67', 160, 56);
    g.fillStyle = '#223850'; g.font = '800 34px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('ERKEK', 160, 118);
    lbl67.tex.needsUpdate = true;
  }
  s3.add(lbl67.mesh);

  const bar25 = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.38, 0.14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.22, 0.70, 0.88) })
  );
  bar25.layers.set(1); s3.add(bar25);
  const lbl25 = makeCanvasBoard(0.76, 0.36, 320, 150);
  {
    const g = lbl25.ctx;
    g.fillStyle = '#147292'; g.font = '900 72px "Segoe UI Black", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('%25', 160, 56);
    g.fillStyle = '#223850'; g.font = '800 34px "Segoe UI Black", "Arial Black", sans-serif';
    g.fillText('KADIN', 160, 118);
    lbl25.tex.needsUpdate = true;
  }
  s3.add(lbl25.mesh);
  dyn.chart = { bar67, lbl67: lbl67.mesh, bar25, lbl25: lbl25.mesh };
  shadows(s3);

  // ---------------- SET 4 (x = 800): ZİHİN / SESSİZLİK STÜDYOSU ("Bakın, mesele...")
  const s4 = new THREE.Group(); s4.position.x = 800; scene.add(s4); sets.s4 = s4;
  closedRoom(s4, {
    w: 14, h: 5.8, d: 13,
    floorMat: mat('#ffffff', { map: labFloorTex({ c1: '#d4e2f4', c2: '#b6cae4', line: '#829ec0', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: mindWallTex({ base: '#6284be', panel: '#4a6ba6', band: '#3c568c', trim: '#f2c85c', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: mindWallTex({ base: '#5474ae', panel: '#3e5c94', band: '#324a7c', trim: '#e4ba4e', rep: [4, 1] }) }),
    ceilMat:  mat('#c4d6ee'),
  });
  s4.add(new THREE.HemisphereLight(0xcce0ff, 0x566c9c, 1.15));
  const dl4 = new THREE.DirectionalLight(0xffdc96, 1.25);
  dl4.position.set(798.2, 5.0, 3.0); dl4.castShadow = true;
  dl4.shadow.mapSize.set(1024, 1024);
  s4.add(dl4);
  lampFixture(s4, -0.24, 3.20, -1.60, { r: 0.22, intensity: 5.6, shadeCol: '#e4b84c', cordLen: 2.7 });
  lampFixture(s4,  1.65, 3.45,  0.65, { r: 0.18, intensity: 3.4, shadeCol: '#4a6ba6', cordLen: 2.4 });

  // Kıvrımlı, tartışmasız anlaşılır Beyin & Nöron Amblemi + 3B Alarm Halkaları (%100 kadraj içi!)
  const brainGrp = new THREE.Group(); brainGrp.position.set(-0.24, 1.56, -1.72); s4.add(brainGrp);
  const brainCard = makeBrainBoard();
  brainGrp.add(brainCard.mesh);
  const alarmRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.026, 10, 36),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.2, 0.45, 0.35), transparent: true, opacity: 0.9 })
  );
  alarmRing.layers.set(1); brainGrp.add(alarmRing);

  // Canlı ses dalgası / sessizlik düz çizgi panosu (üst hap etiketin tam altında, ortalı!)
  const waveBoard = makeCanvasBoard(1.66, 0.48, 512, 160);
  waveBoard.mesh.position.set(-0.18, 2.28, -1.95); s4.add(waveBoard.mesh);

  // Parlayan küçük "acı/uyaran" şimşek kartı (%100 kadraj içi!)
  const zapIcon = makeCanvasBoard(0.58, 0.58, 256, 256);
  {
    const g = zapIcon.ctx;
    g.fillStyle = '#243c5e'; g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffcb4c'; g.lineWidth = 14; g.stroke();
    g.fillStyle = '#ffda58';
    g.beginPath();
    g.moveTo(148, 36); g.lineTo(74, 138); g.lineTo(124, 138);
    g.lineTo(106, 220); g.lineTo(186, 114); g.lineTo(136, 114); g.closePath();
    g.fill();
    zapIcon.tex.needsUpdate = true;
  }
  zapIcon.mesh.position.set(-0.76, 1.18, -1.42); s4.add(zapIcon.mesh);
  dyn.mind = { brainGrp, alarmRing, waveBoard, waveKey: -1, zapIcon: zapIcon.mesh };
  shadows(s4);

  // ---------------- SET 5 (x = 1000): AYDINLIK MODERN ASANSÖR KABİNİ
  const s5 = new THREE.Group(); s5.position.x = 1000; scene.add(s5); sets.s5 = s5;
  closedRoom(s5, {
    w: 11, h: 5.4, d: 10,
    floorMat: mat('#ffffff', { map: labFloorTex({ c1: '#dfe6ee', c2: '#c2cedc', line: '#8fa2b8', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: elevatorWallTex({ base: '#aec6de', seam: '#7292b2', wood: '#b88e5c', trim: '#e8c468', rep: [3, 1] }) }),
    sideMat:  mat('#ffffff', { map: elevatorWallTex({ base: '#9eb8d2', seam: '#6686a6', wood: '#aa8050', trim: '#dcb85c', rep: [3, 1] }) }),
    ceilMat:  mat('#dce8f4'),
  });
  s5.add(new THREE.HemisphereLight(0xd0e6ff, 0x6e829e, 1.10));
  const dl5 = new THREE.DirectionalLight(0xffe2ae, 1.25);
  dl5.position.set(1000.0, 4.8, 2.8); dl5.castShadow = true;
  dl5.shadow.mapSize.set(1024, 1024);
  s5.add(dl5);
  lampFixture(s5, -0.85, 3.15, -1.3, { r: 0.20, intensity: 5.0, shadeCol: '#e4be5c', cordLen: 2.3 });
  lampFixture(s5,  0.95, 3.15, -1.3, { r: 0.20, intensity: 5.0, shadeCol: '#e4be5c', cordLen: 2.3 });

  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 4.6, 12), mat('#dce6f0'));
  rail.rotation.z = Math.PI / 2; rail.position.set(0, 1.02, -4.84); s5.add(rail);
  const floorSign = makeCanvasBoard(1.30, 0.50, 420, 160);
  floorSign.mesh.position.set(-0.22, 2.52, -4.80); s5.add(floorSign.mesh);
  dyn.floorSign = floorSign; dyn.flKey = -1;

  // 3 Modern yolcu için önlerinde beliren markasız parlayan 3B telefon ekranları (§4.3 uyumlu, %100 kadraj içi!)
  const elevPhones = [];
  for (const [px, py, pz, col] of [
    [-0.92, 1.04, -1.96, [1.3, 2.1, 2.8]],
    [-0.30, 1.08, -2.06, [2.2, 1.7, 1.1]],
    [ 0.28, 1.04, -1.96, [1.4, 2.2, 1.9]],
  ]) {
    const ph = buildPhone(col);
    ph.position.set(px, py, pz);
    ph.rotation.x = -0.28;
    s5.add(ph);
    elevPhones.push(ph);
  }
  dyn.elevPhones = elevPhones;
  shadows(s5);

  // ---------------- KARAKTER ÖRNEKLERİ (Toon)
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, scene);
    cast[k].hide();
  }

  // ---------------- KAMERA YOLU (HER 3–4 SN YENİ MEKAN/AÇI, 7 WHIP PAN + REVERSE WHIP-IN, KUSURSUZ LOOP!)
  const keys = [
    // 1. Hook (0.00..3.66s) — Set 0 Ön Açı (Loop başlangıcı!)
    { t: 0.00, pos: LOOP_POS, look: LOOP_LOOK, fov: LOOP_FOV, creep: 0.25, drift: 0.08 },

    // 2. Kampüs Koridoru (3.66..6.78s) — Set 1 (Geniş ferah koridor, tüm karakterler %100 kadraj içi!)
    { t: T.y2014 + 0.14, pos: [200.06, 1.54, 4.30], look: [200.00, 1.36, -1.80], fov: 50, move: 'whip', dur: 0.50, creep: 0.25, drift: -0.08 },

    // 3. Ön Test Odası (6.78..10.17s) — Set 2
    { t: T.katilimci + 0.14, pos: [399.96, 1.56, 4.18], look: [399.96, 1.28, -1.55], fov: 50, move: 'whip', dur: 0.50, creep: 0.22, drift: 0.07 },
    // 3b. 42 Kişi & "$5" + [sarcastic] (10.17..13.21s) — Set 2 Yakın & Dinamik Plan
    { t: T.birDaha + 0.18, pos: [400.14, 1.50, 3.68], look: [399.98, 1.32, -1.40], fov: 47, move: 'glide', dur: 0.72, creep: 0.22, drift: -0.06 },

    // 4. Boş Oda Yalnızlık (13.21..17.49s) — Set 0 Yepyeni Yüksek-Çapraz Açı!
    { t: T.sonra + 0.14, pos: [-1.15, 2.02, 3.92], look: [-0.22, 1.26, -1.35], fov: 50, move: 'whip', dur: 0.50, creep: 0.22, drift: 0.08 },
    // 4b. "Masada tek bir şey vardı: [pause] o şok düğmesi." (17.49..20.08s) — Düğmeye & maskota temiz yaklaşma!
    { t: T.oSok + 0.05, pos: [-0.24, 1.48, 2.96], look: [-0.10, 1.18, -1.24], fov: 46, move: 'glide', dur: 1.15, creep: 0.20, drift: -0.04 },

    // 5. Gözlem & İstatistik Odası (20.08..24.75s) — Set 3 (%67 & %25 sütunları + araştırmacı + maskot!)
    { t: T.sonuc + 0.14, pos: [600.06, 1.54, 4.30], look: [599.98, 1.32, -2.10], fov: 50, move: 'whip', dur: 0.50, creep: 0.22, drift: 0.06 },

    // 6. Doruk — 190 Kez Basan Adam + [gasps] & [chuckles] (24.75..29.30s) — Set 0 Dinamik Yakın Açı!
    { t: T.gasp + 0.06, pos: [0.46, 1.48, 3.54], look: [-0.04, 1.28, -1.22], fov: 47, move: 'whip', dur: 0.48, creep: 0.18, drift: -0.03 },

    // 7. İmza Geçiş "Bakın, mesele..." [whispers] (29.30..32.74s) — Set 4 Zihin Stüdyosu (Fısıltı Yakın!)
    { t: T.bakin + 0.32, pos: [800.06, 1.50, 3.84], look: [799.94, 1.34, -1.55], fov: 47, move: 'whip', dur: 0.48, creep: 0.18, drift: 0.04 },
    // 7b. "Uyaran kesilince... acıya bile razı oluyor." + [sighs] (32.74..37.20s) — Zihin Stüdyosu Geniş Açı
    { t: T.uyaran + 0.45, pos: [799.84, 1.56, 4.18], look: [799.92, 1.36, -1.65], fov: 50, move: 'glide', dur: 0.90, creep: 0.22, drift: -0.07 },

    // 8. Modern Asansör (37.20..41.70s) — Set 5 (3 yolcu + 3 telefon + maskot %100 kadraj içi!)
    { t: T.bugun + 0.28, pos: [1000.08, 1.54, 4.18], look: [999.92, 1.28, -2.00], fov: 50, move: 'whip', dur: 0.48, creep: 0.24, drift: 0.07 },

    // 9a. Etkileşim Sorusu "Sen telefonsuz 15 dakika..." (41.70..44.55s) — Set 0 Samimi Soru Kadrajı
    { t: T.sen + 0.16, pos: [0.42, 1.52, 3.56], look: [-0.02, 1.30, -1.15], fov: 47, move: 'whip', dur: 0.48, creep: 0.20, drift: -0.05 },

    // 9b. Kusursuz Loop Kapanışı -> t = DUR anında LOOP_POS/LOOP_LOOK/LOOP_FOV ile %100 BİREBİR AYNI!
    { t: DUR, pos: LOOP_POS, look: LOOP_LOOK, fov: LOOP_FOV, move: 'glide', dur: Math.max(2.6, DUR - T.beyin), creep: 0, drift: 0 },
  ];

  camPath = new CamPath(keys, { fps: FPS, creep: 0.24, drift: 0.08 });
  camPath.kick(T.elektrik1, 0.90);
  camPath.kick(T.soku, 0.80);
  camPath.kick(T.k190, 1.30);
  camPath.kick(T.aciya, 0.65);

  // ---------------- SES EFEKTİ İŞARETLERİ (CUES)
  CUES.length = 0;
  CUES.push(
    { t: T.elektrik1 - 0.04, type: 'zap', dur: 0.55 },
    { t: T.y2014 - 0.22,     type: 'whoosh', dur: 0.48 },
    { t: T.y2014 + 0.30,     type: 'footsteps', dur: 2.10 },
    { t: T.katilimci - 0.22, type: 'whoosh', dur: 0.48 },
    { t: T.soku - 0.04,      type: 'zap', dur: 0.50 },
    { t: T.k42 + 0.04,       type: 'money_pop', dur: 0.48 },
    { t: T.birDaha + 0.55,   type: 'reject_x', dur: 0.46 },
    { t: T.sonra - 0.22,     type: 'whoosh', dur: 0.48 },
    { t: T.telefonsuz1,      type: 'vanish', dur: 0.36 },
    { t: T.kitapsiz,         type: 'vanish', dur: 0.36 },
    { t: T.bombos,           type: 'vanish', dur: 0.36 },
    { t: T.bombos + 0.40,    type: 'clock_tick', dur: 2.40 },
    { t: T.oSok - 0.08,      type: 'button_pulse', dur: 0.65 },
    { t: T.sonuc - 0.22,     type: 'whoosh', dur: 0.48 },
    { t: T.p67 - 0.05,       type: 'chart_rise', dur: 0.75 },
    { t: T.p25 - 0.05,       type: 'chart_rise', dur: 0.65 },
    { t: T.gasp - 0.26,      type: 'whoosh', dur: 0.46 },
    { t: T.hatta + 0.12,     type: 'rapid_zaps', dur: 2.45 },
    { t: T.k190 - 0.03,      type: 'boom_zap', dur: 0.85 },
    { t: T.bakin + 0.02,     type: 'whoosh', dur: 0.46 },
    { t: T.bakin + 0.45,     type: 'shimmer', dur: 1.10 },
    { t: T.aciya - 0.06,     type: 'alarm_zap', dur: 0.72 },
    { t: T.bugun - 0.02,     type: 'whoosh', dur: 0.46 },
    { t: T.asansorde - 0.15, type: 'elev_ding', dur: 0.65 },
    { t: T.telefona - 0.04,  type: 'phone_clicks', dur: 0.60 },
    { t: T.sen - 0.16,       type: 'whoosh', dur: 0.46 },
    { t: T.sen + 0.20,       type: 'curious_pop', dur: 0.50 },
  );
}

// ---------------------------------------------------------------- DİNAMİK TUVAL ÇİZİMLERİ (önbellekli!)
function drawClock(board, mins) {
  const mInt = Math.round(mins * 4);
  if (dyn.clockKey === mInt) return;
  dyn.clockKey = mInt;
  const g = board.ctx;
  g.clearRect(0, 0, 320, 320);
  g.fillStyle = '#2d445c'; g.beginPath(); g.arc(160, 160, 148, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(160, 160, 132, 0, Math.PI * 2); g.fill();
  const frac = clamp(mins / 15, 0, 1);
  if (frac > 0.005) {
    g.fillStyle = 'rgba(238, 168, 56, 0.34)';
    g.beginPath(); g.moveTo(160, 160);
    g.arc(160, 160, 122, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 0.5);
    g.closePath(); g.fill();
  }
  g.strokeStyle = '#324860';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.lineWidth = i % 3 === 0 ? 8 : 4;
    g.beginPath();
    g.moveTo(160 + Math.cos(a) * 102, 160 + Math.sin(a) * 102);
    g.lineTo(160 + Math.cos(a) * 122, 160 + Math.sin(a) * 122);
    g.stroke();
  }
  const ang = -Math.PI / 2 + (mins / 60) * Math.PI * 2;
  g.strokeStyle = '#d93832'; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.moveTo(160, 160); g.lineTo(160 + Math.cos(ang) * 92, 160 + Math.sin(ang) * 92); g.stroke();
  g.strokeStyle = '#223448'; g.lineWidth = 11;
  g.beginPath(); g.moveTo(160, 160); g.lineTo(160, 100); g.stroke();
  g.fillStyle = '#223448'; g.beginPath(); g.arc(160, 160, 12, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#223850'; g.beginPath(); g.roundRect(86, 212, 148, 46, 12); g.fill();
  g.fillStyle = '#ffda66'; g.font = '900 32px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const mm = String(Math.floor(mins)).padStart(2, '0');
  const ss = String(Math.floor((mins % 1) * 60)).padStart(2, '0');
  g.fillText(`${mm}:${ss}`, 160, 236);
  board.tex.needsUpdate = true;
}

function drawCounter190(board, val) {
  const v = Math.round(val);
  if (dyn.c190Key === v) return;
  dyn.c190Key = v;
  const g = board.ctx;
  g.clearRect(0, 0, 512, 260);
  g.fillStyle = v >= 190 ? '#c42e28' : '#243c58';
  g.beginPath(); g.roundRect(14, 16, 484, 228, 34); g.fill();
  g.strokeStyle = '#ffda5c'; g.lineWidth = 12; g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 116px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`${v}x`, 256, 114);
  g.fillStyle = '#ffe078'; g.font = '800 38px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText(v >= 190 ? 'ELEKTRİK ŞOKU!' : 'ŞOK SAYACI', 256, 200);
  board.tex.needsUpdate = true;
}

function drawWaveBoard(board, t, flatAmt, alarmAmt) {
  const k = Math.round(t * 20);
  if (dyn.waveKey === k) return;
  dyn.waveKey = k;
  const g = board.ctx;
  g.clearRect(0, 0, 512, 160);
  g.fillStyle = 'rgba(22, 38, 64, 0.90)';
  g.beginPath(); g.roundRect(8, 8, 496, 144, 24); g.fill();
  g.strokeStyle = alarmAmt > 0.35 ? '#ff7256' : '#7ac2f0'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = flatAmt > 0.7 ? '#ff8a66' : '#7ae6d4';
  g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath();
  for (let x = 36; x <= 476; x += 6) {
    const u = (x - 36) / 440;
    const env = Math.sin(u * Math.PI);
    const amp = (1 - flatAmt * 0.94) * 42 * env;
    const spike = alarmAmt * Math.sin((u * 14 - t * 12) * Math.PI) * 15 * env;
    const y = 74 + Math.sin(u * 20 + t * 9) * amp + spike;
    if (x === 36) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  g.fillStyle = '#ffffff'; g.font = '800 26px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(flatAmt > 0.7 ? '0 UYARAN · SESSİZLİK' : 'DIŞ UYARAN', 256, 126);
  board.tex.needsUpdate = true;
}

function drawElevatorFloor(board, fl) {
  if (dyn.flKey === fl) return;
  dyn.flKey = fl;
  const g = board.ctx;
  g.clearRect(0, 0, 420, 160);
  g.fillStyle = '#1e2c3e'; g.beginPath(); g.roundRect(10, 10, 400, 140, 22); g.fill();
  g.strokeStyle = '#d6e2ee'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#ffcf54'; g.font = '900 84px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`▲  ${fl}`, 210, 84);
  board.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- KARELER
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const s = camPath.apply(cam, t);
  const cx = s.pos.x;

  // Vokal efekt zarfları (§4.6 ses-mimik-jest & yumuşak mikro kamera yaklaşması)
  const sarcK    = bell(t, T.birDaha - 0.05, T.dedi - 0.05, 0.24);
  const gaspK    = bell(t, T.gasp - 0.04, T.gasp + 0.42, 0.12);
  const chuckleK = bell(t, T.chuckle - 0.04, T.chuckle + 0.56, 0.14);
  const whisperK = bell(t, T.bakin - 0.06, T.uyaran - 0.06, 0.28);
  const sighK    = bell(t, T.sigh - 0.04, T.sigh + 0.72, 0.18);

  const microZoom = Math.max(sarcK * 0.50, gaspK * 0.65, chuckleK * 0.50, whisperK * 0.75, sighK * 0.60);
  if (microZoom > 0.002 && s.moving < 0.08) {
    cam.fov = s.fov - microZoom * 2.4;
    cam.updateProjectionMatrix();
  }

  const active = cx < 100 ? 's0' : cx < 300 ? 's1' : cx < 500 ? 's2' : cx < 700 ? 's3' : cx < 900 ? 's4' : 's5';
  for (const [k, grp] of Object.entries(sets)) grp.visible = (k === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(env, t, FPS);
  const loopBlend = t > DUR - 1.35 ? S(clamp((t - (DUR - 1.35)) / 1.15, 0, 1)) : 0;
  const bk = loopBlend > 0.6 ? 0 : blinkAt(t, 11, [T.y2014, T.birDaha, T.sonra, T.sonuc, T.gasp, T.bakin, T.sigh, T.bugun, T.sen], FPS);

  // ================================================================ SET 0 (DENEY ODASI)
  if (active === 's0') {
    const keyPos = V(-0.32, 3.12, -1.35);
    const isHook   = t < 6.0;
    const isLonely = t >= 12.6 && t < 20.5;
    const is190    = t >= 24.1 && t < 29.5;
    const isEnd    = t >= 41.0;

    let clockMin = 15.0;
    if (isLonely) clockMin = mix(0.0, 15.0, S(clamp((t - T.sonra) / 4.2, 0, 1)));
    else if (is190) clockMin = mix(3.0, 15.0, clamp((t - T.hatta) / 3.0, 0, 1));
    drawClock(dyn.clockBoard, clockMin);

    let btnPress = 0, sparkAmt = 0, ringAmt = 0;
    if (isHook) {
      btnPress = bell(t, T.elektrik1 - 0.06, T.elektrik1 + 0.55, 0.12);
      sparkAmt = bell(t, T.elektrik1 - 0.02, T.elektrik1 + 0.58, 0.08);
    } else if (isLonely) {
      ringAmt = bell(t, T.oSok - 0.35, T.sonuc + 0.10, 0.16) * (0.75 + 0.25 * Math.sin(t * 14));
    } else if (is190) {
      const rapid = clamp((t - T.hatta) / (T.basti - T.hatta + 0.3), 0, 1);
      const pulse = Math.max(0, Math.sin((t - T.hatta) * 28));
      btnPress = rapid > 0.02 && t < T.basti + 0.35 ? pulse : 0;
      sparkAmt = (rapid > 0.02 && t < T.basti + 0.42 ? 0.55 + 0.45 * pulse : 0) + bell(t, T.k190 - 0.04, T.k190 + 0.72, 0.10);
      ringAmt = rapid > 0.05 ? 0.85 : 0;
    }
    dyn.shock0.btn.position.y = 0.19 - btnPress * 0.038;
    dyn.shock0.ring.visible = ringAmt > 0.02;
    if (dyn.shock0.ring.visible) {
      dyn.shock0.ring.scale.setScalar(1.0 + 0.32 * Math.sin(t * 10));
      dyn.shock0.ring.material.opacity = clamp(ringAmt, 0, 0.92);
    }
    dyn.shock0.sparks.visible = sparkAmt > 0.03;
    if (dyn.shock0.sparks.visible) {
      dyn.shock0.sparks.scale.setScalar(0.75 + 0.50 * sparkAmt);
      dyn.shock0.sparks.rotation.y = t * 14;
    }

    dyn.ban.grp.visible = isLonely && t < T.masada + 0.25;
    if (dyn.ban.grp.visible) {
      const itemAnim = (grp, xMesh, tStart) => {
        const appear = backOut(clamp((t - (tStart - 0.18)) / 0.22, 0, 1));
        const xPop   = backOut(clamp((t - (tStart + 0.12)) / 0.18, 0, 1));
        const vanish = 1 - S(clamp((t - (tStart + 0.52)) / 0.26, 0, 1));
        grp.scale.setScalar(Math.max(0.001, appear * vanish * 0.88));
        grp.position.y = 0.10 + Math.sin(t * 5 + tStart) * 0.035;
        xMesh.scale.setScalar(Math.max(0.001, xPop));
      };
      itemAnim(dyn.ban.phone, dyn.ban.phoneX, T.telefonsuz1);
      itemAnim(dyn.ban.book,  dyn.ban.bookX,  T.kitapsiz);
      itemAnim(dyn.ban.pen,   dyn.ban.penX,   T.bombos);
    }

    dyn.counter190.mesh.visible = is190;
    if (is190) {
      const prog = clamp((t - T.hatta) / (T.k190 - T.hatta), 0, 1);
      drawCounter190(dyn.counter190, 1 + Math.pow(prog, 1.45) * 189);
      const popC = backOut(clamp((t - (T.hatta - 0.08)) / 0.28, 0, 1));
      const bump = 1 + 0.10 * bell(t, T.k190 - 0.02, T.k190 + 0.55, 0.10);
      dyn.counter190.mesh.scale.setScalar(Math.max(0.001, popC * bump));
    }

    const qIn  = backOut(clamp((t - (T.sen + 0.10)) / 0.28, 0, 1));
    const qOut = 1 - S(clamp((t - (T.beyin - 0.30)) / 0.32, 0, 1));
    dyn.qBadge.visible = isEnd && (qIn * qOut > 0.01);
    if (dyn.qBadge.visible) {
      dyn.qBadge.scale.setScalar(Math.max(0.001, qIn * qOut));
      dyn.qBadge.position.y = 1.96 + Math.sin(t * 4.2) * 0.035;
    }

    // Masada oturan ana katılımcı (gövde + omuzlar + eller masanın üstünden net görünür!)
    cast.denekErkek.show();
    const shakeX = is190 && sparkAmt > 0.2 ? Math.sin(t * 65) * 0.04 : (isHook && sparkAmt > 0.1 ? Math.sin(t * 55) * 0.035 : 0);
    cast.denekErkek.place(-0.44 + shakeX, 0.10, -1.86, cam, [1, 1, 1], 0.96, 0);
    cast.denekErkek.castFrom(keyPos);
    if (isHook || isEnd) {
      const reach = isHook ? S(clamp((t - 1.70) / 0.85, 0, 1)) : 0;
      const zapHit = isHook ? sparkAmt : 0;
      const boredLook = isEnd ? mix(-0.18, 0.06, loopBlend) : mix(0.06, 0.22, reach);
      cast.denekErkek.draw({
        seated: true,
        expr: zapHit > 0.25 ? 'surprised' : 'worried',
        look: boredLook,
        armL: [14 - zapHit * 18, -58 - zapHit * 20],
        armR: [18 + reach * 18 - zapHit * 14, -52 - reach * 22 + zapHit * 24],
        lean: reach * 5 - zapHit * 8,
        bob: -zapHit * 22,
        sweat: zapHit > 0.2 ? 0.9 : 0,
        blink: loopBlend > 0.6 ? 0 : blinkAt(t, 23, [T.elektrik1], FPS),
      });
    } else if (isLonely) {
      const sw = Math.sin(t * 2.4);
      cast.denekErkek.draw({
        seated: true,
        expr: t >= T.oSok - 0.15 ? 'surprised' : 'worried',
        look: sw * 0.45,
        armL: [12, -62], armR: [14, -60],
        legs: { L: [10 * sw, Math.max(0, 14 * sw)], R: [-10 * sw, Math.max(0, -14 * sw)] },
        lean: sw * 3.5,
        blink: blinkAt(t, 29, [T.oSok], FPS),
      });
    } else if (is190) {
      const tap = Math.sin((t - T.hatta) * 28);
      cast.denekErkek.draw({
        seated: true,
        expr: 'surprised',
        look: 0.15,
        armL: [24 + tap * 14, -54 + tap * 22],
        armR: [28 - tap * 16, -42 - tap * 34],
        lean: 6 + tap * 4,
        bob: -Math.abs(tap) * 14,
        sweat: 0.95,
        blink: blinkAt(t, 37, [T.k190], FPS),
      });
    }

    // Sabit Anlatıcı Maskot (Set 0) — t=0.00 ve t=DUR'da %100 BİREBİR AYNI ve %100 kadraj içi!
    cast.mascot.show();
    let mx = 0.56, mz = 0.62, mScale = 0.78, mLook = -0.14;
    if (isLonely) {
      // Boş oda -> düğmeye yaklaşırken maskot sağda yumuşakça yer değiştirir, %100 kadraj içi!
      const btnGlide = S(clamp((t - (T.masada - 0.15)) / 0.95, 0, 1));
      mx = mix(-0.62, 0.24, btnGlide);
      mz = mix(0.68, -0.14, btnGlide);
      mScale = mix(0.76, 0.72, btnGlide);
      mLook = mix(0.18, -0.22, btnGlide);
    } else if (is190) {
      mx = 0.44; mz = 0.56; mScale = 0.76; mLook = -0.20;
    } else if (isEnd) {
      const qBlend = 1 - loopBlend;
      mx = mix(0.56, 0.42, qBlend);
      mz = mix(0.62, 0.66, qBlend);
      mLook = mix(-0.14, -0.04, qBlend);
    }
    const mgCur = talkGesture(t, mouth, 5, [0, 2, 1, 5, 3, 4, 1, 0]);
    let mg = mgCur;
    if (loopBlend > 0.001) {
      const mg0 = talkGesture(0, 0, 5, [0, 2, 1, 5, 3, 4, 1, 0]);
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
    cast.mascot.place(mx, 0.0, mz, cam, [1, 1, 1], mScale, 0);
    cast.mascot.castFrom(keyPos);
    let mExpr = 'neutral', mBrow = 0.18;
    if (isHook) { mExpr = t >= T.elektrik1 - 0.1 ? 'surprised' : 'neutral'; mBrow = 0.24; }
    else if (isLonely) { mExpr = t >= T.oSok - 0.25 ? 'focused' : 'neutral'; mBrow = t >= T.oSok - 0.25 ? 0.32 : 0.10; }
    else if (is190) {
      if (gaspK > 0.20) { mExpr = 'surprised'; mBrow = 0.55; }
      else if (chuckleK > 0.20) { mExpr = 'laugh'; mBrow = 0.22; }
      else { mExpr = 'surprised'; mBrow = 0.38; }
    } else if (isEnd) {
      mExpr = loopBlend > 0.55 ? 'neutral' : 'smug';
      mBrow = mix(0.42, 0.24, loopBlend);
    }
    cast.mascot.draw({
      expr: mExpr, brow: mBrow, look: mLook,
      laughMarks: chuckleK > 0.25,
      ...mg, mouth: loopBlend > 0.85 ? 0 : mouth, blink: bk,
    });
  }

  // ================================================================ SET 1 (VİRGİNİA ÜNİVERSİTESİ KORİDORU)
  else if (active === 's1') {
    const keyPos = V(198.85, 3.25, -1.8);
    const uWalk = S(clamp((t - (T.y2014 - 0.1)) / 3.2, 0, 1));
    const sw = Math.sin(t * 7.8);

    cast.arastirmaci.show();
    cast.arastirmaci.place(mix(200.92, 200.46, uWalk), 0.0, mix(-2.45, -1.88, uWalk), cam, [1, 1, 1], 0.88, 0);
    cast.arastirmaci.castFrom(keyPos);
    cast.arastirmaci.draw({
      expr: 'focused', look: -0.22,
      armL: [14 * sw, -38], armR: [-14 * sw, -46],
      legs: { L: [16 * sw, Math.max(0, 18 * sw)], R: [-16 * sw, Math.max(0, -18 * sw)] },
      bob: Math.abs(sw) * 8,
      blink: blinkAt(t, 41, [], FPS),
    });

    cast.denekKadin.show();
    cast.denekKadin.place(mix(199.18, 199.64, uWalk), 0.0, -2.55, cam, [1, 1, 1], 0.84, 0);
    cast.denekKadin.castFrom(keyPos);
    cast.denekKadin.draw({
      expr: 'smile', look: 0.28,
      armL: [-12 * sw, -34], armR: [12 * sw, -34],
      legs: { L: [-14 * sw, Math.max(0, -16 * sw)], R: [14 * sw, Math.max(0, 16 * sw)] },
      bob: Math.abs(sw) * 7,
      blink: blinkAt(t, 43, [], FPS),
    });

    cast.denekErkek2.show();
    cast.denekErkek2.place(mix(201.35, 200.98, uWalk), 0.0, -2.85, cam, [1, 1, 1], 0.82, 0);
    cast.denekErkek2.castFrom(keyPos);
    cast.denekErkek2.draw({
      expr: 'neutral', look: -0.30,
      armL: [12 * sw, -32], armR: [-12 * sw, -32],
      legs: { L: [12 * sw, Math.max(0, 14 * sw)], R: [-12 * sw, Math.max(0, -14 * sw)] },
      bob: Math.abs(sw) * 6,
      blink: blinkAt(t, 47, [], FPS),
    });

    // Maskot sol-iç önde (%100 kadraj içi!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 12, [2, 1, 5, 0, 3]);
    cast.mascot.place(199.56, 0.0, 0.78, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'neutral', brow: 0.20, look: 0.20,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 2 (ÖN ŞOK TESTİ + 42 KİŞİ / $5 + [sarcastic])
  else if (active === 's2') {
    const keyPos = V(399.90, 3.15, -1.55);
    const zap2 = bell(t, T.soku - 0.04, T.soku + 0.65, 0.09);
    dyn.shock2.btn.position.y = 0.19 - zap2 * 0.036;
    dyn.shock2.sparks.visible = zap2 > 0.04;
    dyn.shock2.ring.visible = false;
    if (dyn.shock2.sparks.visible) {
      dyn.shock2.sparks.scale.setScalar(0.8 + 0.5 * zap2);
      dyn.shock2.sparks.rotation.y = t * 16;
    }

    const mPop = backOut(clamp((t - (T.k42 - 0.05)) / 0.34, 0, 1));
    const xPop = backOut(clamp((t - (T.birDaha + 0.50)) / 0.24, 0, 1));
    dyn.moneyGrp.visible = mPop > 0.01;
    if (dyn.moneyGrp.visible) {
      dyn.moneyGrp.scale.setScalar(Math.max(0.001, mPop));
      dyn.moneyGrp.position.y = 1.88 + Math.sin(t * 4.5) * 0.035;
      dyn.moneyX.scale.setScalar(Math.max(0.001, xPop));
    }

    // Kadın katılımcı sol-ortada (%100 kadraj içi!)
    cast.denekKadin.show();
    const shake2 = zap2 > 0.15 ? Math.sin(t * 62) * 0.038 : 0;
    const quoteNod = sarcK > 0.15 ? Math.sin(t * 14) * 0.22 : 0;
    cast.denekKadin.place(399.36 + shake2, 0.0, -2.02, cam, [1, 1, 1], 0.86, 0);
    cast.denekKadin.castFrom(keyPos);
    cast.denekKadin.draw({
      expr: zap2 > 0.2 ? 'surprised' : (t >= T.birDaha ? 'angry' : 'worried'),
      look: 0.24 + quoteNod,
      armL: [18 + zap2 * 20, -44 - zap2 * 30],
      armR: [22 + (t >= T.birDaha ? 16 : 0), -52 - zap2 * 25],
      lean: -zap2 * 8,
      bob: -zap2 * 20,
      sweat: zap2 > 0.2 ? 0.9 : 0,
      mouth: (t >= T.birDaha && t <= T.dedi) ? mouth * 0.85 : 0,
      blink: blinkAt(t, 53, [T.soku, T.birDaha], FPS),
    });

    // İkinci erkek katılımcı orta-sağda (maskotun solundan net görünür!)
    cast.denekErkek2.show();
    cast.denekErkek2.place(400.12 - shake2, 0.0, -2.14, cam, [1, 1, 1], 0.84, 0);
    cast.denekErkek2.castFrom(keyPos);
    cast.denekErkek2.draw({
      expr: zap2 > 0.2 ? 'surprised' : 'worried',
      look: -0.22,
      armL: [14, -74], armR: [14, -74],
      lean: zap2 * 7,
      bob: -zap2 * 18,
      sweat: zap2 > 0.2 ? 0.85 : 0,
      blink: blinkAt(t, 59, [T.soku], FPS),
    });

    // Maskot sağ önde (%100 kadraj içi!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 19, [1, 4, 3, 2, 5, 0]);
    cast.mascot.place(400.52, 0.0, 0.62, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sarcK > 0.2 ? 'smug' : (zap2 > 0.2 ? 'surprised' : 'neutral'),
      brow: sarcK > 0.2 ? 0.46 : 0.14,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 3 (GÖZLEM ODASI & %67 / %25 GRAFİĞİ)
  else if (active === 's3') {
    const keyPos = V(601.05, 3.25, -1.4);
    const k67 = backOut(clamp((t - (T.p67 - 0.08)) / 0.52, 0, 1));
    const k25 = backOut(clamp((t - (T.p25 - 0.08)) / 0.50, 0, 1));

    const h67 = 0.94 * Math.max(0.01, k67);
    dyn.chart.bar67.scale.set(1, Math.max(0.01, k67), 1);
    dyn.chart.bar67.position.set(-0.20, 1.02 + h67 / 2, -2.08);
    dyn.chart.lbl67.visible = k67 > 0.12;
    dyn.chart.lbl67.position.set(-0.20, 1.06 + h67 + 0.19, -1.96);
    dyn.chart.lbl67.scale.setScalar(Math.max(0.001, k67));

    const h25 = 0.38 * Math.max(0.01, k25);
    dyn.chart.bar25.scale.set(1, Math.max(0.01, k25), 1);
    dyn.chart.bar25.position.set(0.48, 1.02 + h25 / 2, -2.08);
    dyn.chart.lbl25.visible = k25 > 0.12;
    dyn.chart.lbl25.position.set(0.48, 1.06 + h25 + 0.19, -1.96);
    dyn.chart.lbl25.scale.setScalar(Math.max(0.001, k25));

    // Önlüklü araştırmacı sol önde (%100 kadraj içi!)
    cast.arastirmaci.show();
    cast.arastirmaci.place(599.36, 0.0, -1.18, cam, [1, 1, 1], 0.84, 0);
    cast.arastirmaci.castFrom(keyPos);
    cast.arastirmaci.draw({
      expr: k67 > 0.4 ? 'surprised' : 'focused',
      look: 0.36,
      armL: [10, -70], armR: [24, 52],
      blink: blinkAt(t, 61, [T.p67], FPS),
    });

    // Maskot sağ önde (%100 kadraj içi!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 27, [5, 2, 1, 3, 4, 0]);
    cast.mascot.place(600.52, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t < T.p67 ? 'smug' : 'focused',
      brow: t < T.p67 ? 0.44 : 0.24,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 4 (ZİHİN STÜDYOSU — [whispers] & [sighs])
  else if (active === 's4') {
    const keyPos = V(799.76, 3.20, -1.60);
    const flatAmt  = S(clamp((t - (T.uyaran - 0.15)) / 0.85, 0, 1));
    const alarmAmt = S(clamp((t - (T.aciya - 0.45)) / 0.55, 0, 1));
    drawWaveBoard(dyn.mind.waveBoard, t, flatAmt, alarmAmt);

    // Kıvrımlı Beyin Amblemi sessizlikte titreyip kırmızı alarm halkası yayar, "acıya" anında şimşeğe çekilir!
    const pull = bell(t, T.aciya - 0.12, T.sigh - 0.05, 0.22);
    const jiggle = flatAmt * Math.sin(t * 24) * 0.02;
    dyn.mind.brainGrp.position.set(-0.24 - pull * 0.18 + jiggle, 1.56 + Math.sin(t * 3.4) * 0.04, -1.72);
    dyn.mind.brainGrp.rotation.z = Math.sin(t * 2.2) * 0.04;
    const alPulse = 0.85 + 0.38 * ((t * 2.2) % 1);
    dyn.mind.alarmRing.scale.setScalar(flatAmt > 0.2 ? alPulse : 0.001);
    dyn.mind.alarmRing.material.opacity = flatAmt * (1 - ((t * 2.2) % 1)) * 0.95;

    const zPop = backOut(clamp((t - (T.aciya - 0.25)) / 0.32, 0, 1));
    dyn.mind.zapIcon.visible = zPop > 0.01;
    dyn.mind.zapIcon.scale.setScalar(Math.max(0.001, zPop * (1 + 0.10 * Math.sin(t * 12))));

    // Maskot sağ önde (%100 kadraj içi — fısıltı ve iç çekmede kollar ve yüz net!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 33, [1, 2, 4, 3, 5, 0], { whisper: whisperK, sigh: sighK });
    cast.mascot.place(800.34, 0.0, 0.68, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.22 ? 'worried' : (whisperK > 0.22 ? 'smug' : 'focused'),
      lid: sighK > 0.22 ? 0.42 : (whisperK > 0.22 ? 0.18 : 0),
      brow: whisperK > 0.22 ? 0.30 : (sighK > 0.22 ? -0.10 : 0.16),
      look: -0.16,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 5 (AYDINLIK MODERN ASANSÖR)
  else if (active === 's5') {
    const keyPos = V(1000.95, 3.15, -1.3);
    const flNum = Math.min(7, 2 + Math.floor(Math.max(0, t - T.bugun) * 1.15));
    drawElevatorFloor(dyn.floorSign, flNum);

    const phoneGrab = S(clamp((t - (T.telefona - 0.18)) / 0.38, 0, 1));
    for (let i = 0; i < dyn.elevPhones.length; i++) {
      const ph = dyn.elevPhones[i];
      const sc = Math.max(0.001, backOut(clamp((t - (T.telefona - 0.12 + i * 0.05)) / 0.26, 0, 1)));
      ph.scale.setScalar(sc);
      ph.position.y = (i === 1 ? 1.08 : 1.04) + Math.sin(t * 4 + i) * 0.016;
    }

    const waitLook = Math.sin(t * 3.2) * 0.35 * (1 - phoneGrab);

    // 3 Yolcu sol-ortada yan yana, hepsi %100 kadraj içi!
    cast.asansorKadin1.show();
    cast.asansorKadin1.place(999.06, 0.0, -2.22, cam, [1, 1, 1], 0.84, 0);
    cast.asansorKadin1.castFrom(keyPos);
    cast.asansorKadin1.draw({
      expr: phoneGrab > 0.4 ? 'focused' : 'worried',
      look: waitLook,
      lookY: phoneGrab * 0.48,
      armL: [12, mix(-30, -86, phoneGrab)],
      armR: [12, mix(-30, -86, phoneGrab)],
      lean: phoneGrab * 4,
      blink: blinkAt(t, 71, [T.telefona], FPS),
    });

    cast.asansorErkek.show();
    cast.asansorErkek.place(999.70, 0.0, -2.32, cam, [1, 1, 1], 0.86, 0);
    cast.asansorErkek.castFrom(keyPos);
    cast.asansorErkek.draw({
      expr: phoneGrab > 0.4 ? 'focused' : 'neutral',
      look: -waitLook,
      lookY: phoneGrab * 0.50,
      armL: [14, mix(-28, -90, phoneGrab)],
      armR: [14, mix(-28, -90, phoneGrab)],
      lean: phoneGrab * 3.5,
      blink: blinkAt(t, 73, [T.telefona], FPS),
    });

    cast.asansorKadin2.show();
    cast.asansorKadin2.place(1000.30, 0.0, -2.22, cam, [1, 1, 1], 0.83, 0);
    cast.asansorKadin2.castFrom(keyPos);
    cast.asansorKadin2.draw({
      expr: phoneGrab > 0.4 ? 'focused' : 'worried',
      look: waitLook * 0.8,
      lookY: phoneGrab * 0.46,
      armL: [10, mix(-28, -84, phoneGrab)],
      armR: [10, mix(-28, -84, phoneGrab)],
      lean: phoneGrab * 4,
      blink: blinkAt(t, 79, [T.telefona], FPS),
    });

    // Maskot sağ önde (%100 kadraj içi!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 41, [3, 1, 2, 5, 4, 0]);
    cast.mascot.place(1000.56, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: phoneGrab > 0.4 ? 'smug' : 'neutral',
      brow: phoneGrab > 0.4 ? 0.28 : 0.14,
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
  pill(g, '15 DAKİKA SESSİZLİK', width / 2, topY, width, ent(0.14, 0.24), ext(T.y2014 - 0.28), { accent: '#f4c654', size: 35 });
  pill(g, '2014 · VİRGİNİA ÜNİVERSİTESİ', width / 2, topY, width, ent(T.y2014 + 0.16), ext(T.katilimci - 0.28), { accent: '#7ec4f4', size: 31 });
  pill(g, '42 KATILIMCI · $5', width / 2, topY, width, ent(T.katilimci + 0.18), ext(T.sonra - 0.28), { accent: '#62d48c', size: 33 });
  pill(g, '15 DAKİKA · 0 UYARAN', width / 2, topY, width, ent(T.sonra + 0.18), ext(T.sonuc - 0.28), { accent: '#f4b84c', size: 33 });
  pill(g, '%67 ERKEK · %25 KADIN', width / 2, topY, width, ent(T.sonuc + 0.20), ext(T.gasp - 0.30), { accent: '#ffaa44', size: 33 });
  pill(g, '15 DAKİKADA 190 ŞOK!', width / 2, topY, width, ent(T.hatta + 0.08), ext(T.bakin - 0.18), { bg: 'rgba(130, 26, 26, 0.90)', accent: '#ffda5c', size: 33 });
  pill(g, 'SESSİZLİĞE TAHAMMÜLSÜZLÜK', width / 2, topY, width, ent(T.bakin + 0.32), ext(T.bugun - 0.26), { accent: '#9cc2ff', size: 30 });
  pill(g, 'TELEFON REFLEKSİ', width / 2, topY, width, ent(T.bugun + 0.26), ext(T.sen - 0.26), { accent: '#6ce0d0', size: 33 });
  pill(g, 'SEN DAYANABİLİR MİSİN?', width / 2, topY, width, ent(T.sen + 0.16), ext(T.beyin - 0.20), { accent: '#f4c858', size: 32 });

  // Kapanış CTA metni: son 3 sn içinde hafif ve kısa; son kareye girmeden temizce sönümlenir (§3 & §7.1)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.15, 0.32), ext(DUR - 0.32, 0.26), {
    bg: 'rgba(20, 36, 56, 0.84)', accent: '#f2c454', size: 28,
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
