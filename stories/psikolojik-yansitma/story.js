// psikolojik-yansitma — Psikolojik Yansıtma (Projection — Klasik Psikanaliz & Modern Sosyal Psikoloji)
// MASTER-KURALLAR.md tam uyumlu:
//   - 6 yepyeni, aydınlık ve 360° tam kapalı 3B mekan (whip pan & reverse whip-in'de sıfır siyah boşluk)
//   - Sabit anlatıcı maskot (MASCOT_LOOK) + gerçek ses vokal efekt senkronlu mimik/jest & mikro kamera yaklaşması
//   - Özgün kadın/erkek karakter kadrosu (kafe çifti, 1894 Viyana psikanalisti, zihin karakterleri, 96 çift araştırma karakterleri)
//   - Eklem eklem yürüyüş, bastırma sandığından taşan düşünceler, 1997 bilişsel filtre projeksiyonu, 96 çift canlı grafik & tehdit radarı, ayna yansıması
//   - 0.00s açılış karesi ile DUR son karesi piksel piksel aynı (kusursuz loop)
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'psikolojik-yansitma';
export const FPS = 30;
export let DUR = 47.57;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bell = (t, a, b, r = 0.22) => clamp((t - a) / r, 0, 1) * clamp((b - t) / r, 0, 1);
const V = (...a) => new THREE.Vector3(...a);

// ---------------------------------------------------------------- ÖZGÜN 3B DOKULAR (AYDINLIK, SICAK-SOĞUK DENGELİ)
function warmWoodFloorTex({ c1 = '#d8b48c', c2 = '#c8a076', line = '#9e7854', rep = [6, 6] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 512, 512);
  const ph = 64;
  for (let row = 0; row < 8; row++) {
    g.fillStyle = row % 2 === 0 ? c1 : c2;
    g.fillRect(0, row * ph, 512, ph);
    g.strokeStyle = line; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, row * ph); g.lineTo(512, row * ph); g.stroke();
    const off = (row % 2) * 128 + 64;
    for (let x = off; x < 512; x += 256) {
      g.beginPath(); g.moveTo(x, row * ph); g.lineTo(x, (row + 1) * ph); g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function checkerFloorTex({ c1 = '#eef2f8', c2 = '#ccd9ea', line = '#9cb0cc', rep = [7, 7] } = {}) {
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

function cafeWallTex({ upper = '#c2dfe2', dado = '#4f7f8c', trim = '#e8c068', panel = '#9fc4c9', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  // Modern kafe duvar çıtaları & ince dikey şeritler
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 22; x < 512; x += 128) {
    g.strokeRect(x, 34, 88, 250);
    g.beginPath(); g.arc(x + 44, 78, 18, Math.PI, 0); g.stroke();
  }
  g.fillStyle = trim; g.fillRect(0, 314, 512, 14);
  g.fillStyle = dado; g.fillRect(0, 328, 512, 184);
  g.strokeStyle = 'rgba(22,48,58,0.24)'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 48) { g.beginPath(); g.moveTo(x, 328); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function viennaStudyWallTex({ upper = '#5a8296', panel = '#42667a', wood = '#865838', trim = '#e8c060', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  // 1894 Viyana duvar kağıdı elmas motifi
  g.strokeStyle = panel; g.lineWidth = 3;
  for (let y = 24; y < 305; y += 56) {
    for (let x = 32; x < 512; x += 64) {
      g.beginPath();
      g.moveTo(x, y - 16); g.lineTo(x + 18, y); g.lineTo(x, y + 16); g.lineTo(x - 18, y);
      g.closePath(); g.stroke();
    }
  }
  g.fillStyle = trim; g.fillRect(0, 316, 512, 14);
  g.fillStyle = wood; g.fillRect(0, 330, 512, 182);
  g.strokeStyle = '#5e3b22'; g.lineWidth = 3;
  for (let x = 20; x < 512; x += 128) g.strokeRect(x, 346, 88, 146);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function mindCinemaWallTex({ base = '#5c7eb2', band = '#385482', trim = '#f2c45a', rib = '#4a6ba0', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  // Akustik sinema-zihin duvar panelleri & altın şeritler
  for (let x = 18; x < 512; x += 128) {
    g.fillStyle = rib; g.fillRect(x, 36, 92, 260);
    g.strokeStyle = trim; g.lineWidth = 3; g.strokeRect(x + 6, 42, 80, 248);
  }
  g.fillStyle = trim; g.fillRect(0, 334, 512, 12);
  g.fillStyle = band; g.fillRect(0, 346, 512, 166);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function modernLabWallTex({ upper = '#d8e6f4', dado = '#6284ad', trim = '#e8ba58', grid = '#b8cee4', rep = [4, 1] } = {}) {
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

function galleryHallWallTex({ upper = '#dce4f2', arch = '#b4c6e0', dado = '#546c98', trim = '#ecc25c', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = arch; g.lineWidth = 5;
  for (let x = 28; x < 512; x += 128) {
    g.beginPath();
    g.moveTo(x, 300); g.lineTo(x, 110);
    g.arc(x + 36, 110, 36, Math.PI, 0);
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

function sunsetWindowTex({ top = '#5a9be0', mid = '#f4c082', bot = '#ffe6b8', city = '#6e84a6' } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, top); gr.addColorStop(0.56, mid); gr.addColorStop(1.0, bot);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // Sıcak gün batımı güneşi + yumuşak bulutlar
  g.fillStyle = 'rgba(255,248,215,0.92)';
  g.beginPath(); g.arc(360, 240, 56, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, rx, ry] of [[140, 128, 78, 22], [320, 96, 84, 24]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  // Uzak şehir silueti
  g.fillStyle = city;
  for (let i = 0; i < 7; i++) {
    const x = i * 76;
    const h = 110 + (i % 3) * 34;
    g.fillRect(x + 4, 512 - h, 68, h);
  }
  // Pencere bölme kafesi
  g.strokeStyle = '#f2ece0'; g.lineWidth = 14;
  g.beginPath();
  g.moveTo(256, 0); g.lineTo(256, 512);
  g.moveTo(0, 190); g.lineTo(512, 190);
  g.moveTo(0, 360); g.lineTo(512, 360);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- KARAKTERLER (§4.2 & §4.7 — YEPYENİ ÖZGÜN KADRO)
export const LOOK = {
  mascot: MASCOT_LOOK,

  // 1. Kafe Suçlayan Partner (Erkek — petrol-yeşili modern ceket, beyaz gömlek, kısa koyu saç, kısa bıyık)
  partnerErkek: {
    body: 'coat', cloth: '#386e68', clothDark: '#204844', sleeve: '#386e68', shirt: '#faf8f2',
    tie: '#2c3e52', buttons: '#243c3a', pocket: true, hose: '#283644',
    hairStyle: 'short', hairColor: '#302420', mustache: '#2a1e1a',
    shoe: '#201c22', height: 1.69, headW: 266, headH: 248, neutralShadow: true,
  },

  // 2. Kafe Suçlanan Partner (Kadın — sıcak mercan-terracotta elbise, uzun dalgalı kestane saç, kirpik, allık, küpe, inci kolye)
  partnerKadin: {
    body: 'dress', cloth: '#df7458', clothDark: '#a64c36', bodice: '#c66046', chemise: '#fff8ec',
    sleeve: '#df7458', hem: '#f2cc70',
    hairStyle: 'long', hairColor: '#4c2e22',
    lashes: true, blush: true, earring: '#f6d468', acc: ['necklace'], beadColor: '#fff6de',
    shoe: '#362220', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 3. 1894 Viyana Psikanalisti (Erkek — bordo-erik 19. yy redingot, beyaz gömlek, papyon, gümüş-kahve saç, sakal, yuvarlak gözlük, altın yelek zinciri)
  psikanalist: {
    body: 'coat', cloth: '#74364e', clothDark: '#4c2032', sleeve: '#74364e', shirt: '#ffffff',
    bowtie: '#22283c', buttons: '#e6c05c', pocket: true, hose: '#322634',
    hairStyle: 'short', hairColor: '#7a7880', beard: '#72707a', beardLen: 0.44, glasses: '#26202a',
    acc: ['chain'],
    shoe: '#201a1e', height: 1.70, headW: 268, headH: 248, neutralShadow: true,
  },

  // 4. Bastıran Kişi (Zihin Salonu — arduvaz-mavi kazak/tunik, deri kemer, kıvırcık kızıl-kahve saç)
  bastiranErkek: {
    body: 'tunic', cloth: '#4a6e9c', clothDark: '#304b70', sleeve: '#4a6e9c', belt: '#5c3c28', buckle: '#e4be5c',
    hose: '#2e3e54', hairStyle: 'curly', hairColor: '#7a3e24', mustache: '#66341e',
    shoe: '#241e1c', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 5. Filtre Hedefi Masum Kadın (1997 Deneyi — adaçayı-nane elbise, topuz saç, şal, kirpik, allık, küpe)
  hedefKadin: {
    body: 'dress', cloth: '#4e9684', clothDark: '#306658', bodice: '#3c7a6c', chemise: '#fcfaf2',
    sleeve: '#4e9684', hem: '#f2d478',
    hairStyle: 'bun', hairColor: '#2e2228',
    lashes: true, blush: true, earring: '#f2cc62', acc: ['shawl'], shawl: '#e8f2ee',
    shoe: '#262226', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 6. 96 Çift — Gözü Dışarı Kayan Partner (Erkek — sıcak hardal-karamel ceket, lacivert kravat, kumral kısa saç, gözlük)
  ciftErkek: {
    body: 'coat', cloth: '#b88440', clothDark: '#825a26', sleeve: '#b88440', shirt: '#fffcf4',
    tie: '#2c4674', buttons: '#4e3618', pocket: true, hose: '#344052',
    hairStyle: 'short', hairColor: '#6c5032', glasses: '#242028',
    shoe: '#241e1a', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 7. 96 Çift — Masum Partner (Kadın — lavanta-leylak elbise, örgülü saç, kurdele, kirpik, allık, küpe)
  ciftKadin: {
    body: 'dress', cloth: '#8474b4', clothDark: '#564882', bodice: '#6c5c9c', chemise: '#fcf8ff',
    sleeve: '#8474b4', hem: '#f2ce6e',
    hairStyle: 'braid', hairColor: '#3a2824', ribbon: '#f0c65c',
    lashes: true, blush: true, earring: '#f4d26c',
    shoe: '#2a2230', height: 1.59, headW: 254, headH: 240, neutralShadow: true,
  },

  // 8. 96 Çift — Arka Plandan Geçen Kişi (Kadın — turkuaz-camgöbeği elbise, çift kuyruk saç, omuz çantası, kirpik, allık)
  yabanciKadin: {
    body: 'dress', cloth: '#4298b2', clothDark: '#26667c', bodice: '#327e96', chemise: '#f6fcff',
    sleeve: '#4298b2', hem: '#f6d46c',
    hairStyle: 'pigtails', hairColor: '#5c3424', ribbon: '#e87860',
    lashes: true, blush: true, earring: '#f4d068', acc: ['bag'],
    shoe: '#282428', height: 1.58, headW: 252, headH: 238, neutralShadow: true,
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

function lampFixture(g, x, y, z, { r = 0.24, col = 0xffdd94, intensity = 6.0, range = 16, shadeCol = '#e2b652' } = {}) {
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
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilMat || mat('#e6eef8'));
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

function addWindow(g, x, y, z, { w = 1.85, h = 2.55, rotY = 0, tex } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const outer = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.20, 0.14), mat('#ece4d4'));
  grp.add(outer);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex || sunsetWindowTex() }));
  glass.position.z = 0.085; glass.layers.set(1); grp.add(glass);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.10, 0.24), mat('#d8cebc'));
  sill.position.set(0, -h / 2 - 0.12, 0.05); grp.add(sill);
  g.add(grp);
  return grp;
}

// 3B Küçük Sinema / Büyülü Fener Projektörü
function makeProjector({ bodyCol = '#344c6a', brassCol = '#e6be58', scale = 1.0 } = {}) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.40, 0.36), mat(bodyCol));
  grp.add(body);
  // İki film makarası üstte
  for (const rx of [-0.18, 0.18]) {
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 18), mat(brassCol));
    reel.rotation.x = Math.PI / 2; reel.position.set(rx, 0.34, 0); grp.add(reel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), mat('#243248'));
    hub.rotation.x = Math.PI / 2; hub.position.set(rx, 0.34, 0); grp.add(hub);
  }
  // Mercek tüpü (+X yönüne bakar)
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.24, 14), mat(brassCol));
  lens.rotation.z = -Math.PI / 2; lens.position.set(0.42, 0.02, 0); grp.add(lens);
  const glowGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.095, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.8, 2.2, 1.1) })
  );
  glowGlass.rotation.y = Math.PI / 2; glowGlass.position.set(0.545, 0.02, 0);
  glowGlass.layers.set(1); grp.add(glowGlass);
  grp.scale.setScalar(scale);
  return grp;
}

function makeBadgeCard(text, { w = 1.05, h = 0.34, bg = '#a62c38', border = '#f6cc5c', fg = '#ffffff', size = 34 } = {}) {
  const b = makeCanvasBoard(w, h, 380, 124);
  b.ctx.fillStyle = bg;
  b.ctx.beginPath(); b.ctx.roundRect(8, 8, 364, 108, 22); b.ctx.fill();
  b.ctx.strokeStyle = border; b.ctx.lineWidth = 8; b.ctx.stroke();
  b.ctx.fillStyle = fg; b.ctx.font = `900 ${size}px "Segoe UI Black", sans-serif`;
  b.ctx.textAlign = 'center'; b.ctx.textBaseline = 'middle';
  b.ctx.fillText(text, 190, 64);
  b.tex.needsUpdate = true;
  return b.mesh;
}

// ---------------------------------------------------------------- SAHNELER (6 AYDINLIK, 360° TAM KAPALI 3B MEKAN)
const sets = {};
const cast = {};
const dyn = {};
let cp, C, W;

// ---- SET 1: AYDINLIK GÜN BATIMI KAFESİ (x = 0) — HOOK (0.00s) & KUSURSUZ LOOP!
function buildKafeMasasi() {
  const g = new THREE.Group(); g.position.x = 0;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: warmWoodFloorTex({ c1: '#d8b288', c2: '#c9a176', line: '#9e7852', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: cafeWallTex({ upper: '#c8e4e6', dado: '#4b7e8c', trim: '#e8c064', panel: '#9dc2c8', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: cafeWallTex({ upper: '#b8d6da', dado: '#406e7c', trim: '#dcb45a', panel: '#8cb2b8', rep: [4, 1] }) }),
    ceilMat:  mat('#f0eee8'),
  });

  // Arkada 2 büyük gün batımı penceresi
  const wTex = sunsetWindowTex();
  addWindow(g, -2.25, 2.75, -6.86, { w: 1.9, h: 2.6, tex: wTex });
  addWindow(g,  2.25, 2.75, -6.86, { w: 1.9, h: 2.6, tex: wTex });

  // Arka duvarda sıcak ahşap kafe rafı + bitkiler (derinlik ve canlılık)
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.34), mat('#8a5e3a'));
  shelf.position.set(0, 2.45, -6.68); g.add(shelf);
  for (const px of [-0.62, 0.62]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.22, 12), mat('#d67a54'));
    pot.position.set(px, 2.60, -6.65); g.add(pot);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat('#569a68'));
    leaf.position.set(px, 2.78, -6.65); g.add(leaf);
  }

  // Merkezde kompakt yuvarlak ahşap kafe masası (x: -0.90..-0.02; iki karakter ve elleri masadan tamamen açık!)
  const tableGrp = new THREE.Group();
  tableGrp.position.set(-0.46, 0, -1.72);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 26), mat('#9c6b42'));
  top.position.y = 0.86; tableGrp.add(top);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.070, 0.84, 14), mat('#3a3e48'));
  post.position.y = 0.42; tableGrp.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.06, 18), mat('#3a3e48'));
  base.position.y = 0.03; tableGrp.add(base);
  // İki kahve fincanı
  for (const cx of [-0.25, 0.25]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.044, 0.10, 14), mat('#fcfaf4'));
    cup.position.set(cx, 0.95, 0.10); tableGrp.add(cup);
  }
  // Hikâyenin ana nesnesi (0.00s'de kadrajda!): masanın ortasında parlayan gümüş-altın masa aynası!
  const mirrorGrp = new THREE.Group();
  mirrorGrp.position.set(0.0, 1.15, 0.0);
  const mFrame = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.030, 12, 28), mat('#ecc058'));
  mirrorGrp.add(mFrame);
  const mStand = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.19, 0.052), mat('#ecc058'));
  mStand.position.y = -0.19; mirrorGrp.add(mStand);
  const mGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.19, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.45, 1.65, 1.95), side: THREE.DoubleSide })
  );
  mGlass.layers.set(1); mirrorGrp.add(mGlass);
  tableGrp.add(mirrorGrp);
  g.add(tableGrp);
  dyn.cafeMirror = mirrorGrp;

  // 3 Suçlama Etiketi (4.5-9.5s arası kadının çevresinde %100 kadraj içi animasyonla açılır; 0.00s ve DUR'da görünmez!)
  const b1 = makeBadgeCard('SADAKATSİZLİK', { w: 1.06, h: 0.30, bg: '#9e2636', size: 28 });
  b1.position.set(-0.98, 2.08, -1.30); b1.scale.setScalar(0.001); g.add(b1);
  const b2 = makeBadgeCard('İLGİSİZLİK', { w: 0.96, h: 0.30, bg: '#b03c2a', size: 32 });
  b2.position.set(-0.42, 2.46, -1.35); b2.scale.setScalar(0.001); g.add(b2);
  const b3 = makeBadgeCard('BENCİLLİK', { w: 0.94, h: 0.30, bg: '#8a2642', size: 32 });
  b3.position.set(0.08, 2.08, -1.30); b3.scale.setScalar(0.001); g.add(b3);
  dyn.accuseBadges = [b1, b2, b3];

  // Alaycı suçlama konuşma balonu ("Kesin benden bir şey saklıyorsun!")
  const qCard = makeCanvasBoard(1.86, 0.58, 620, 196);
  qCard.ctx.fillStyle = '#fff8ee';
  qCard.ctx.beginPath(); qCard.ctx.roundRect(10, 10, 600, 176, 26); qCard.ctx.fill();
  qCard.ctx.strokeStyle = '#c43642'; qCard.ctx.lineWidth = 10; qCard.ctx.stroke();
  qCard.ctx.fillStyle = '#8e1c28'; qCard.ctx.font = '900 32px "Segoe UI Black", sans-serif';
  qCard.ctx.textAlign = 'center'; qCard.ctx.textBaseline = 'middle';
  qCard.ctx.fillText('"Kesin benden', 310, 68);
  qCard.ctx.fillText('bir şey saklıyorsun!"', 310, 126);
  qCard.tex.needsUpdate = true;
  qCard.mesh.position.set(0.06, 2.38, -1.25);
  qCard.mesh.scale.setScalar(0.001);
  g.add(qCard.mesh);
  dyn.cafeQuote = qCard.mesh;

  // Sıcak pirinç kafe sarkıt lambaları + ışık huzmeleri
  lampFixture(g, -1.45, 4.72, -1.0, { intensity: 6.2, range: 16, shadeCol: '#e4b856' });
  lampFixture(g,  1.45, 4.72, -1.0, { intensity: 6.2, range: 16, shadeCol: '#e4b856' });

  g.add(new THREE.HemisphereLight('#c4e0f8', '#786882', 1.24));
  const key = new THREE.SpotLight('#ffdda2', 3.7, 24, 0.88, 0.5, 0.4);
  key.position.set(2.4, 5.2, 3.6); key.target.position.set(-0.2, 1.2, -1.5);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.45, 4.52, -1.0), V(-0.9, 0.5, -1.5), { r0: 0.24, r1: 1.45, color: '#ffe4a8', strength: 0.13 });
  beam(g, V( 1.45, 4.52, -1.0), V( 0.8, 0.5, -1.5), { r0: 0.24, r1: 1.45, color: '#ffe4a8', strength: 0.13 });
  shadows(g);
  return { g, keyPos: V(2.4, 5.2, 3.6) };
}

// ---- SET 2: 1894 VİYANA ÇALIŞMA ODASI (x = 200) — "Bakın, mesele..." & FREUD 1894
function buildViyanaOdasi() {
  const g = new THREE.Group(); g.position.x = 200;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: warmWoodFloorTex({ c1: '#b8865c', c2: '#a4744c', line: '#785032', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: viennaStudyWallTex({ upper: '#568096', panel: '#3e6478', wood: '#845638', trim: '#e8c060', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: viennaStudyWallTex({ upper: '#4c7488', panel: '#36586a', wood: '#744c30', trim: '#dcb456', rep: [4, 1] }) }),
    ceilMat:  mat('#eee6d8'),
  });

  // Desenli Viyana halısı (zeminden 2 cm yukarıda — sıfır flicker!)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.025, 3.2), mat('#8a3844'));
  rug.position.set(0, 0.015, -1.6); g.add(rug);
  const rugIn = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.028, 2.6), mat('#e8c474'));
  rugIn.position.set(0, 0.018, -1.6); g.add(rugIn);
  const rugCenter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.032, 2.0), mat('#3a5c74'));
  rugCenter.position.set(0, 0.020, -1.6); g.add(rugCenter);

  // Arka duvarda 1894 pencere & ceviz kitaplık
  addWindow(g, -2.2, 2.8, -6.86, { w: 1.75, h: 2.55, tex: sunsetWindowTex({ top: '#68a8e4', mid: '#b8dcf8', bot: '#f4efe0', city: '#748ea6' }) });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.4, 0.45), mat('#6c462c'));
  shelf.position.set(2.3, 1.7, -6.55); g.add(shelf);
  const bookCols = ['#c85648', '#4a7c6c', '#d8a846', '#4a6894', '#9e4c64'];
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 6; i++) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42 + (i % 2) * 0.08, 0.34), mat(bookCols[(r + i) % bookCols.length]));
      bk.position.set(1.52 + i * 0.30, 0.62 + r * 0.74, -6.48); g.add(bk);
    }
  }

  // 1894 çalışma masası (sol-arkada, psikanalistin önünü kapatmaz!) + üstünde pirinç büyülü fener (laterna magica)
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.88, 0.78), mat('#865838'));
  desk.position.set(-0.92, 0.44, -2.18); g.add(desk);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 0.88), mat('#a47048'));
  deskTop.position.set(-0.92, 0.90, -2.18); g.add(deskTop);

  const lantern = makeProjector({ bodyCol: '#36465c', brassCol: '#eab84e', scale: 0.76 });
  lantern.position.set(-0.92, 1.14, -2.10);
  g.add(lantern);

  // Fenerden çıkan ışık konisi + duvarda/havada parlayan "YANSITMA (1894)" panosu
  beam(g, V(-0.52, 1.16, -2.10), V(0.42, 2.55, -2.55), { r0: 0.08, r1: 0.72, color: '#ffe088', strength: 0.25 });

  const projBoard = makeCanvasBoard(2.15, 0.92, 660, 286);
  projBoard.ctx.fillStyle = '#1e324c';
  projBoard.ctx.beginPath(); projBoard.ctx.roundRect(10, 10, 640, 266, 24); projBoard.ctx.fill();
  projBoard.ctx.strokeStyle = '#f2c458'; projBoard.ctx.lineWidth = 10; projBoard.ctx.stroke();
  projBoard.ctx.fillStyle = '#ffd268'; projBoard.ctx.font = '900 46px "Segoe UI Black", sans-serif';
  projBoard.ctx.textAlign = 'center'; projBoard.ctx.textBaseline = 'middle';
  projBoard.ctx.fillText('YANSITMA', 330, 90);
  projBoard.ctx.fillStyle = '#dbeaff'; projBoard.ctx.font = '800 30px "Segoe UI Black", sans-serif';
  projBoard.ctx.fillText('FREUD · 1894', 330, 158);
  projBoard.ctx.fillStyle = '#9cd8f4'; projBoard.ctx.font = '700 24px "Segoe UI", sans-serif';
  projBoard.ctx.fillText('EGO SAVUNMA MEKANİZMASI', 330, 214);
  projBoard.tex.needsUpdate = true;
  projBoard.mesh.position.set(0.18, 2.66, -2.55);
  projBoard.mesh.scale.setScalar(0.001);
  g.add(projBoard.mesh);
  dyn.freudBoard = projBoard.mesh;

  lampFixture(g, -1.4, 4.74, -1.0, { intensity: 6.2, range: 16, shadeCol: '#d8aa48' });
  lampFixture(g,  1.5, 4.74, -1.0, { intensity: 6.2, range: 16, shadeCol: '#d8aa48' });

  g.add(new THREE.HemisphereLight('#c4dcf6', '#6c5a74', 1.24));
  const key = new THREE.SpotLight('#ffdda0', 3.7, 24, 0.9, 0.5, 0.4);
  key.position.set(202.4, 5.2, 3.6); key.target.position.set(200, 1.3, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.4, 4.54, -1.0), V(-0.7, 0.5, -1.7), { r0: 0.24, r1: 1.45, color: '#ffe4a8', strength: 0.13 });
  shadows(g);
  return { g, keyPos: V(202.4, 5.2, 3.6) };
}

// ---- SET 3: ZİHİN BASTIRMA SANDIĞI & PROJEKTÖR SALONU (x = 400) — "Zihin..." + [whispers] "Bastırmaya çalıştıkça..."
function buildZihinSalonu() {
  const g = new THREE.Group(); g.position.x = 400;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: checkerFloorTex({ c1: '#e6edf8', c2: '#c4d4ec', line: '#92a8cc', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: mindCinemaWallTex({ base: '#5c7eb4', band: '#3a5686', trim: '#f2c45a', rib: '#4a6ba0', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: mindCinemaWallTex({ base: '#5070a4', band: '#324a76', trim: '#e4b64e', rib: '#405e90', rep: [4, 1] }) }),
    ceilMat:  mat('#dde8f8'),
  });

  // Merkezde gerçekçi, kubbeli kapaklı ve pirinç kilitli 3B AHŞAP SANDIK (sıfır çakışan yüzey, sıfır titreme!)
  const chestGrp = new THREE.Group();
  chestGrp.position.set(-0.08, 0, -1.70);
  const chestWood = mat('#ffffff', { map: warmWoodFloorTex({ c1: '#b47846', c2: '#9a6236', line: '#683e1e', rep: [2, 2] }) });
  const chestDark = mat('#5c361e');
  const brassM    = mat('#f0c24c');
  const ironM     = mat('#465066');

  // Alt ahşap sandık gövdesi (4 duvar + alt taban; içi gerçek boş ve koyu kadife/ahşap görünür!)
  const cw = 1.16, ch = 0.62, cd = 0.72, wt = 0.06;
  const cBot = new THREE.Mesh(new THREE.BoxGeometry(cw, wt, cd), chestDark);
  cBot.position.y = wt / 2; chestGrp.add(cBot);
  const cFront = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, wt), chestWood);
  cFront.position.set(0, ch / 2, cd / 2 - wt / 2); chestGrp.add(cFront);
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, wt), chestWood);
  cBack.position.set(0, ch / 2, -cd / 2 + wt / 2); chestGrp.add(cBack);
  const cLeft = new THREE.Mesh(new THREE.BoxGeometry(wt, ch, cd - wt * 2), chestWood);
  cLeft.position.set(-cw / 2 + wt / 2, ch / 2, 0); chestGrp.add(cLeft);
  const cRight = new THREE.Mesh(new THREE.BoxGeometry(wt, ch, cd - wt * 2), chestWood);
  cRight.position.set(cw / 2 - wt / 2, ch / 2, 0); chestGrp.add(cRight);

  // İçeride sıcak altın parıltı (sandık açılınca içinden ışık yayılır)
  const innerGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(cw - 0.14, cd - 0.14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.8, 1.3, 0.5) })
  );
  innerGlow.rotation.x = -Math.PI / 2; innerGlow.position.y = 0.16; innerGlow.layers.set(1);
  chestGrp.add(innerGlow);

  // Dıştan 2.5 cm çıkıntılı dikey pirinç kemer şeritleri & köşe ayakları (asla gövdeyle aynı düzlemde değil!)
  for (const sx of [-0.56, -0.26, 0.26, 0.56]) {
    const strapF = new THREE.Mesh(new THREE.BoxGeometry(0.075, ch + 0.02, 0.03), brassM);
    strapF.position.set(sx, ch / 2, cd / 2 + 0.018); chestGrp.add(strapF);
  }
  const bottomRimF = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.06, 0.07, 0.03), brassM);
  bottomRimF.position.set(0, 0.035, cd / 2 + 0.022); chestGrp.add(bottomRimF);
  const topRimF = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.06, 0.065, 0.03), brassM);
  topRimF.position.set(0, ch - 0.032, cd / 2 + 0.022); chestGrp.add(topRimF);

  // Ön yüzde belirgin 3B Pirinç Kilit Plakası + Altın Asma Kilit (gövdeden 5 cm önde — ilk bakışta net kilit!)
  const lockBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.05), brassM);
  lockBase.position.set(0, ch - 0.12, cd / 2 + 0.048); chestGrp.add(lockBase);
  const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.024, 12), ironM);
  keyhole.rotation.x = Math.PI / 2; keyhole.position.set(0, ch - 0.09, cd / 2 + 0.078); chestGrp.add(keyhole);
  const keySlot = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.075, 0.024), ironM);
  keySlot.position.set(0, ch - 0.15, cd / 2 + 0.078); chestGrp.add(keySlot);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.020, 10, 18, Math.PI), ironM);
  shackle.position.set(0, ch + 0.02, cd / 2 + 0.052); chestGrp.add(shackle);

  // Kavisli (kubbeli!) gerçek sandık kapağı pivotu — içi, dışı ve iki yanı DoubleSide tam çizilmiş, sıfır Z-fighting!
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, ch + 0.01, -cd / 2);
  const lidR = cd / 2;
  const chestWoodDouble = mat('#ffffff', { map: warmWoodFloorTex({ c1: '#b47846', c2: '#9a6236', line: '#683e1e', rep: [2, 2] }), side: THREE.DoubleSide });
  const lidInnerMat     = mat('#7a303c', { side: THREE.DoubleSide }); // Kapak açılınca görünen sıcak bordo kadife iç astar!
  const brassDouble     = mat('#f0c24c', { side: THREE.DoubleSide });

  // Dış yarım silindir ahşap kubbe (X ekseni boyunca uzanır)
  const lidDome = new THREE.Mesh(
    new THREE.CylinderGeometry(lidR, lidR, cw, 20, 1, true, 0, Math.PI),
    chestWoodDouble
  );
  lidDome.rotation.z = Math.PI / 2;
  lidDome.position.set(0, 0, cd / 2);
  lidPivot.add(lidDome);

  // İç astar yarım silindiri (3 cm içeride — kapak açılınca kapağın içi ve arkası tam dolu görünür!)
  const lidInner = new THREE.Mesh(
    new THREE.CylinderGeometry(lidR - 0.032, lidR - 0.032, cw - 0.04, 20, 1, true, 0, Math.PI),
    lidInnerMat
  );
  lidInner.rotation.z = Math.PI / 2;
  lidInner.position.set(0, 0, cd / 2);
  lidPivot.add(lidInner);

  // İki yan yarım-daire ahşap kapak kapağı (sol & sağ uçlar tam kapalı!)
  for (const sx of [-cw / 2, cw / 2]) {
    const endCap = new THREE.Mesh(new THREE.CircleGeometry(lidR, 20, 0, Math.PI), chestWoodDouble);
    endCap.rotation.y = Math.PI / 2;
    endCap.position.set(sx, 0, cd / 2);
    lidPivot.add(endCap);
  }

  // Kapağın alt ahşap çerçeve kenarı (açılınca kalınlık net okunur!)
  const lidBackEdge = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.02, 0.05, 0.05), brassDouble);
  lidBackEdge.position.set(0, 0.025, 0.025);
  lidPivot.add(lidBackEdge);
  const lidLip = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.04, 0.06, 0.05), brassDouble);
  lidLip.position.set(0, 0.03, cd + 0.015);
  lidPivot.add(lidLip);
  for (const sx of [-cw / 2 + 0.02, cw / 2 - 0.02]) {
    const sideEdge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, cd), brassDouble);
    sideEdge.position.set(sx, 0.027, cd / 2);
    lidPivot.add(sideEdge);
  }

  // Kubbenin üstünde 2.2 cm daha büyük yarıçaplı 4 pirinç kemer şeridi (sıfır düzlem çakışması!)
  for (const sx of [-0.55, -0.26, 0.26, 0.55]) {
    const bandArc = new THREE.Mesh(
      new THREE.CylinderGeometry(lidR + 0.022, lidR + 0.022, 0.075, 20, 1, true, 0, Math.PI),
      brassDouble
    );
    bandArc.rotation.z = Math.PI / 2;
    bandArc.position.set(sx, 0, cd / 2);
    lidPivot.add(bandArc);
  }
  chestGrp.add(lidPivot);
  g.add(chestGrp);
  dyn.chestGrp = chestGrp;
  dyn.chestLid = lidPivot;

  // Sandıktan TAŞMA / FIŞKIRMA EFEKTİ:
  // 1) Sandık içinden yukarı projektöre doğru patlayan altın-mercan ışık huzmesi!
  const overflowBeam = beam(g, V(-0.08, 0.65, -1.65), V(0.05, 2.55, -1.75), { r0: 0.28, r1: 1.05, color: '#ffcc66', strength: 0.34 });
  overflowBeam.visible = false;
  dyn.overflowBeam = overflowBeam;

  // 2) Sandığın ağzından dışarı taşarak fışkıran 18 adet parlayan 3B düşünce/enerji küresi!
  const burstOrbs = [];
  const orbCols = ['#ffcb58', '#ff6e5a', '#f082c8', '#78e2ff', '#ffe68c'];
  for (let i = 0; i < 18; i++) {
    const r = 0.045 + (i % 3) * 0.024;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(r, 12, 10),
      new THREE.MeshBasicMaterial({ color: orbCols[i % orbCols.length] })
    );
    orb.layers.set(1);
    orb.scale.setScalar(0.001);
    g.add(orb);
    burstOrbs.push({
      mesh: orb,
      ox: ((i % 6) - 2.5) * 0.16,
      vx: (((i * 37) % 11) - 5) * 0.16,
      vy: 1.15 + (i % 4) * 0.38,
      vz: 0.12 + (i % 3) * 0.08,
      ph: (i * 0.17) % 1.0,
    });
  }
  dyn.burstOrbs = burstOrbs;

  // 3) Kapak açılınca sandığın ağzından genişleyen parlak taşma dalgası halkası!
  const burstRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.036, 12, 32),
    new THREE.MeshBasicMaterial({ color: '#ffd468', transparent: true, opacity: 0.9 })
  );
  burstRing.rotation.x = Math.PI / 2;
  burstRing.position.set(-0.08, 0.72, -1.68);
  burstRing.scale.setScalar(0.001);
  burstRing.layers.set(1);
  g.add(burstRing);
  dyn.burstRing = burstRing;

  // Sandıktan taşan 3 parlayan düşünce etiketi (yelpaze düzende, sıfır çakışma!)
  const t1 = makeBadgeCard('KUSUR',       { w: 0.84, h: 0.28, bg: '#b83446', border: '#ffd66b', size: 34 });
  const t2 = makeBadgeCard('GİZLİ NİYET', { w: 1.08, h: 0.28, bg: '#8a3270', border: '#ffd66b', size: 30 });
  const t3 = makeBadgeCard('SUÇLULUK',    { w: 0.96, h: 0.28, bg: '#c84a32', border: '#ffd66b', size: 32 });
  t1.position.set(-0.56, 1.0, -1.52);
  t2.position.set(-0.08, 1.0, -1.50);
  t3.position.set( 0.22, 1.0, -1.52);
  g.add(t1, t2, t3);
  dyn.thoughtCards = [t1, t2, t3];

  // Yukarıda parlayan 3B Zihin Projektörü (bastırılan düşünceleri içine çekiyor!)
  const topProj = makeProjector({ bodyCol: '#2e4464', brassCol: '#f2c658', scale: 0.88 });
  topProj.position.set(0.32, 2.66, -1.80);
  topProj.rotation.y = Math.PI; // sola/öne doğru
  g.add(topProj);
  dyn.mindProj = topProj;

  lampFixture(g, -1.6, 4.78, -0.8, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });
  lampFixture(g,  1.6, 4.78, -0.8, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });

  g.add(new THREE.HemisphereLight('#c8e2fc', '#60749a', 1.26));
  const key = new THREE.SpotLight('#ffe0a4', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(402.2, 5.2, 3.6); key.target.position.set(400, 1.3, -1.5);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.6, 4.58, -0.8), V(-0.6, 0.5, -1.5), { r0: 0.25, r1: 1.45, color: '#ffe6ae', strength: 0.13 });
  beam(g, V( 1.6, 4.58, -0.8), V( 0.6, 0.5, -1.5), { r0: 0.25, r1: 1.45, color: '#ffe6ae', strength: 0.13 });
  shadows(g);
  return { g, keyPos: V(402.2, 5.2, 3.6) };
}

// ---- SET 4: 1997 SOSYAL PSİKOLOJİ FİLTRE LABORATUVARI (x = 600) — [excited] 1997 DENEYİ & FİLTRE!
function buildFiltreLab() {
  const g = new THREE.Group(); g.position.x = 600;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: checkerFloorTex({ c1: '#edf4f8', c2: '#c8dce8', line: '#98b4c8', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#d6e6f4', dado: '#567ea8', trim: '#ecc058', grid: '#b6cce2', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#c6d8ea', dado: '#486e96', trim: '#deb24e', grid: '#a6bed6', rep: [4, 1] }) }),
    ceilMat:  mat('#eef4fa'),
  });

  // Üstte canlı açılan "1997 · SOSYAL PSİKOLOJİ DENEYİ" panosu (alttaki rozetlerden temiz boşluklu!)
  const labBoard = makeCanvasBoard(2.30, 0.78, 700, 236);
  labBoard.ctx.fillStyle = '#1c3252';
  labBoard.ctx.beginPath(); labBoard.ctx.roundRect(10, 10, 680, 216, 22); labBoard.ctx.fill();
  labBoard.ctx.strokeStyle = '#f4c658'; labBoard.ctx.lineWidth = 10; labBoard.ctx.stroke();
  labBoard.ctx.fillStyle = '#ffd268'; labBoard.ctx.font = '900 38px "Segoe UI Black", sans-serif';
  labBoard.ctx.textAlign = 'center'; labBoard.ctx.textBaseline = 'middle';
  labBoard.ctx.fillText('1997 · BİLİŞSEL FİLTRE DENEYİ', 350, 80);
  labBoard.ctx.fillStyle = '#e8f4ff'; labBoard.ctx.font = '800 28px "Segoe UI Black", sans-serif';
  labBoard.ctx.fillText('BASTIRILAN ÖZELLİK  →  ALGI FİLTRESİ', 350, 154);
  labBoard.tex.needsUpdate = true;
  labBoard.mesh.position.set(0.0, 2.86, -2.55);
  labBoard.mesh.scale.setScalar(0.001);
  g.add(labBoard.mesh);
  dyn.labBoard = labBoard.mesh;

  // Solda sehpa üstünde çalışan 3B Projektör (%100 kadraj içi!)
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.38, 12), mat('#3a485e'));
  stand.position.set(-1.02, 0.69, -1.68); g.add(stand);
  const proj = makeProjector({ bodyCol: '#2e4666', brassCol: '#f0c456', scale: 0.72 });
  proj.position.set(-1.02, 1.52, -1.68);
  g.add(proj);

  // Ortada dönen büyük 3B "FİLTRE" cam merceği (altın ışığı kıpkırmızı suçlama ışığına çevirir!)
  const lensGrp = new THREE.Group();
  lensGrp.position.set(-0.14, 1.54, -1.62);
  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.046, 12, 32), mat('#e8565a'));
  lensRing.rotation.y = Math.PI / 2; lensGrp.add(lensRing);
  const lensDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 32),
    new THREE.MeshBasicMaterial({ color: '#ff6e74', transparent: true, opacity: 0.38, side: THREE.DoubleSide })
  );
  lensDisc.rotation.y = Math.PI / 2; lensDisc.layers.set(1); lensGrp.add(lensDisc);
  const lensLbl = makeBadgeCard('FİLTRE', { w: 0.74, h: 0.26, bg: '#9e2432', border: '#ffd264', size: 36 });
  lensLbl.position.set(0, 0.54, 0.04); lensGrp.add(lensLbl);
  g.add(lensGrp);
  dyn.filterLens = lensGrp;

  // Projektör -> Filtre (altın ışık) & Filtre -> Hedef Kadın (kırmızı filtreli ışık)
  beam(g, V(-0.62, 1.54, -1.68), V(-0.14, 1.54, -1.62), { r0: 0.09, r1: 0.34, color: '#ffe494', strength: 0.28 });
  beam(g, V(-0.12, 1.54, -1.62), V( 0.72, 1.48, -1.68), { r0: 0.34, r1: 0.54, color: '#ff5e66', strength: 0.30 });

  // Sağdaki masum kadının üstünde açılan kırmızı "SUÇLU!" projeksiyon etiketi
  const stamp = makeBadgeCard('SUÇLU!', { w: 0.90, h: 0.32, bg: '#b82230', border: '#ffd264', size: 40 });
  stamp.position.set(0.72, 2.08, -1.42);
  stamp.scale.setScalar(0.001);
  g.add(stamp);
  dyn.filterStamp = stamp;

  lampFixture(g, -1.5, 4.78, -0.7, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });
  lampFixture(g,  1.5, 4.78, -0.7, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });

  g.add(new THREE.HemisphereLight('#cce4fc', '#607898', 1.28));
  const key = new THREE.SpotLight('#ffdfa0', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(602.2, 5.2, 3.6); key.target.position.set(600, 1.4, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(602.2, 5.2, 3.6) };
}

// ---- SET 5: 96 ÇİFT GÖZLEM STÜDYOSU (x = 800) — DORUK: "Hatta 96 çiftle yapılan bir araştırma..."
function buildGozlemStudyosu() {
  const g = new THREE.Group(); g.position.x = 800;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: warmWoodFloorTex({ c1: '#dcc09c', c2: '#ceb08a', line: '#a48662', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#dce2f4', dado: '#626ea4', trim: '#f0c45a', grid: '#bec6e2', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: modernLabWallTex({ upper: '#ced4ea', dado: '#525e92', trim: '#e2b650', grid: '#b0b8d6', rep: [4, 1] }) }),
    ceilMat:  mat('#eef0f8'),
  });

  // Arkada canlı animasyonlu "96 ÇİFT · GÜNLÜK TAKİP" grafik panosu
  const chart = makeCanvasBoard(2.45, 1.18, 680, 328);
  chart.mesh.position.set(-0.08, 2.52, -2.58);
  g.add(chart.mesh);
  dyn.coupleChart = chart;
  dyn.coupleChartKey = -1;

  // 1) Gözü dışarı kayan erkeğin kafasının üstünde açılan "GİZLİ İLGİ" kalp balonu (yürüyen kadına bakarken!)
  const flirtBubble = makeCanvasBoard(1.12, 0.42, 380, 142);
  flirtBubble.ctx.fillStyle = '#fff5f7';
  flirtBubble.ctx.beginPath(); flirtBubble.ctx.roundRect(8, 8, 364, 126, 26); flirtBubble.ctx.fill();
  flirtBubble.ctx.strokeStyle = '#e86484'; flirtBubble.ctx.lineWidth = 8; flirtBubble.ctx.stroke();
  flirtBubble.ctx.fillStyle = '#d4365c'; flirtBubble.ctx.font = '900 32px "Segoe UI Black", sans-serif';
  flirtBubble.ctx.textAlign = 'center'; flirtBubble.ctx.textBaseline = 'middle';
  flirtBubble.ctx.fillText('♥ GİZLİ İLGİ', 190, 72);
  flirtBubble.tex.needsUpdate = true;
  flirtBubble.mesh.position.set(0.08, 1.88, -1.48);
  flirtBubble.mesh.scale.setScalar(0.001);
  g.add(flirtBubble.mesh);
  dyn.flirtBubble = flirtBubble.mesh;

  // 2) Sola dönüp masum partnerini suçlarken açılan net "SUÇLAMA & ÖFKE!" konuşma balonu!
  const blameBubble = makeCanvasBoard(1.48, 0.44, 480, 144);
  blameBubble.ctx.fillStyle = '#fff4f2';
  blameBubble.ctx.beginPath(); blameBubble.ctx.roundRect(8, 8, 464, 128, 24); blameBubble.ctx.fill();
  blameBubble.ctx.strokeStyle = '#d42c36'; blameBubble.ctx.lineWidth = 9; blameBubble.ctx.stroke();
  blameBubble.ctx.fillStyle = '#a81822'; blameBubble.ctx.font = '900 32px "Segoe UI Black", sans-serif';
  blameBubble.ctx.textAlign = 'center'; blameBubble.ctx.textBaseline = 'middle';
  blameBubble.ctx.fillText('← SUÇLAMA & ÖFKE!', 240, 74);
  blameBubble.tex.needsUpdate = true;
  blameBubble.mesh.position.set(-0.56, 1.90, -1.46);
  blameBubble.mesh.scale.setScalar(0.001);
  g.add(blameBubble.mesh);
  dyn.blameBubble = blameBubble.mesh;

  lampFixture(g, -1.5, 4.78, -0.7, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });
  lampFixture(g,  1.5, 4.78, -0.7, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });

  g.add(new THREE.HemisphereLight('#cce0fc', '#666e94', 1.26));
  const key = new THREE.SpotLight('#ffdfa0', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(802.2, 5.2, 3.6); key.target.position.set(800, 1.3, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.5, 4.58, -0.7), V(-0.8, 0.5, -1.6), { r0: 0.24, r1: 1.45, color: '#ffe6ae', strength: 0.13 });
  shadows(g);
  return { g, keyPos: V(802.2, 5.2, 3.6) };
}

function drawCoupleChart(u) {
  const { ctx, tex } = dyn.coupleChart;
  ctx.clearRect(0, 0, 680, 328);
  ctx.fillStyle = '#1e2e4c';
  ctx.beginPath(); ctx.roundRect(10, 10, 660, 308, 24); ctx.fill();
  ctx.strokeStyle = '#f2c458'; ctx.lineWidth = 10; ctx.stroke();

  ctx.fillStyle = '#ffd268'; ctx.font = '900 34px "Segoe UI Black", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('96 ÇİFT · 7 GÜNLÜK ARAŞTIRMA', 340, 56);

  // İki canlı yükselen çubuk: Kendi Gizli İlgisi vs Partneri Suçlama & Öfke
  const bars = [
    { lbl: 'KENDİ GİZLİ İLGİSİ', col: '#f2b84b', val: u * 0.88, y: 132 },
    { lbl: 'PARTNERİ SUÇLAMA & ÖFKE', col: '#ef5258', val: Math.max(0, (u - 0.12) / 0.88) * 0.94, y: 228 },
  ];
  for (const b of bars) {
    ctx.fillStyle = '#dce8fa'; ctx.font = '800 22px "Segoe UI Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(b.lbl, 46, b.y - 24);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.roundRect(46, b.y, 588, 34, 12); ctx.fill();
    const bw = Math.max(18, 588 * b.val);
    ctx.fillStyle = b.col;
    ctx.beginPath(); ctx.roundRect(46, b.y, bw, 34, 12); ctx.fill();
  }
  tex.needsUpdate = true;
}

// ---- SET 6: BÜYÜK AYNALI KORİDOR (x = 1000) — [sighs] "Yani o parmak seni gösterirken..."
function buildAynaliKoridor() {
  const g = new THREE.Group(); g.position.x = 1000;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: checkerFloorTex({ c1: '#eef0f6', c2: '#d0d8ea', line: '#a0aec8', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: galleryHallWallTex({ upper: '#dce4f4', arch: '#b0c2de', dado: '#4e6694', trim: '#f0c45a', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: galleryHallWallTex({ upper: '#ced8ea', arch: '#a0b2ce', dado: '#425882', trim: '#e2b64e', rep: [4, 1] }) }),
    ceilMat:  mat('#eef2fa'),
  });

  // İki yanda kemerli sütunlar
  for (const sx of [-2.8, 2.8]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.0, 14), mat('#e8ecf6'));
    col.position.set(sx, 3.0, -3.0); g.add(col);
  }

  // Merkezde dönen büyük altın çerçeveli 3B BOY AYNASI (içinde yansıma parıltısı ve projektör ikonu!)
  const mirrorGrp = new THREE.Group();
  mirrorGrp.position.set(-0.04, 1.56, -1.78);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.26, 0.12), mat('#e8be56'));
  mirrorGrp.add(frame);
  const mirrorSurf = makeCanvasBoard(1.00, 2.08, 320, 660);
  const mc = mirrorSurf.ctx;
  const mgr = mc.createLinearGradient(0, 0, 320, 660);
  mgr.addColorStop(0.0, '#cfe6ff'); mgr.addColorStop(0.45, '#eef6ff'); mgr.addColorStop(1.0, '#9ec4ea');
  mc.fillStyle = mgr; mc.fillRect(0, 0, 320, 660);
  // Diyagonal cam parıltısı
  mc.fillStyle = 'rgba(255,255,255,0.52)';
  mc.beginPath(); mc.moveTo(20, 0); mc.lineTo(110, 0); mc.lineTo(0, 220); mc.lineTo(0, 120); mc.closePath(); mc.fill();
  mc.beginPath(); mc.moveTo(240, 180); mc.lineTo(320, 180); mc.lineTo(120, 560); mc.lineTo(50, 560); mc.closePath(); mc.fill();
  // İçinde yansıyan altın geri-dönüş oku & projektör halkası (ilk bakışta aynalama mekanizmasını anlatır!)
  mc.strokeStyle = '#e0604a'; mc.lineWidth = 14; mc.lineCap = 'round';
  mc.beginPath(); mc.arc(160, 330, 74, 0, Math.PI * 2); mc.stroke();
  mc.strokeStyle = '#f2b838'; mc.lineWidth = 12;
  mc.beginPath(); mc.moveTo(212, 330); mc.lineTo(108, 330); mc.moveTo(142, 296); mc.lineTo(106, 330); mc.lineTo(142, 364); mc.stroke();
  mirrorSurf.tex.needsUpdate = true;
  mirrorSurf.mesh.position.z = 0.072;
  mirrorGrp.add(mirrorSurf.mesh);
  const mirrorFoot = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.14, 0.42), mat('#7a5436'));
  mirrorFoot.position.y = -1.18; mirrorGrp.add(mirrorFoot);
  g.add(mirrorGrp);
  dyn.hallMirror = mirrorGrp;

  // Suçlayan karakterin göğsünden aynaya (ve aynadan geriye yansıyan!) parlak projektör ışık huzmeleri
  const beamIn  = beam(g, V(-0.96, 1.24, -1.68), V(-0.04, 1.52, -1.72), { r0: 0.09, r1: 0.36, color: '#ffd86b', strength: 0.34 });
  const beamRef = beam(g, V(-0.04, 1.52, -1.72), V(-0.96, 1.72, -1.56), { r0: 0.12, r1: 0.44, color: '#ff665e', strength: 0.30 });
  dyn.mirrorBeams = [beamIn, beamRef];

  // Aynanın üstünde "PROJEKTÖR İÇERİDE" altın rozet
  const badge = makeBadgeCard('PROJEKTÖR İÇERİDE', { w: 1.72, h: 0.38, bg: '#1e3454', border: '#f4c658', fg: '#ffd268', size: 30 });
  badge.position.set(-0.08, 2.92, -1.66);
  badge.scale.setScalar(0.001);
  g.add(badge);
  dyn.hallBadge = badge;

  lampFixture(g, -1.6, 4.78, -0.7, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });
  lampFixture(g,  1.6, 4.78, -0.7, { intensity: 6.4, range: 16, shadeCol: '#ecc056' });

  g.add(new THREE.HemisphereLight('#cce2fc', '#60749a', 1.26));
  const key = new THREE.SpotLight('#ffdfa0', 3.6, 24, 0.9, 0.5, 0.4);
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
  DUR = 47.57;

  sets.kafeMasasi     = buildKafeMasasi();
  sets.viyanaOdasi    = buildViyanaOdasi();
  sets.zihinSalonu    = buildZihinSalonu();
  sets.filtreLab      = buildFiltreLab();
  sets.gozlemStudyosu = buildGozlemStudyosu();
  sets.aynaliKoridor  = buildAynaliKoridor();

  for (const st of Object.values(sets)) ctx.scene.add(st.g);
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  // Tüm sahne, mimik ve animasyon eşiklerini gerçek ses kelime zamanlarına sabitle!
  T = {
    neden:          W('neden', 1),
    hic:            W('Hiç', 1),
    sadakatsizlik:  W('sadakatsizlikle', 1),
    ilgisizlik:     W('ilgisizlikle', 1),
    bencillik:      W('bencillikle', 1),
    kesin:          W('Kesin', 1),
    sakliyorsun:    W('saklıyorsun', 1),
    bakin:          W('Bakın', 1),
    yansitma:       W('yansıtma', 1),
    freud:          W('Freud', 1),
    y1894:          W("1894'te", 1),
    zihin:          W('Zihin', 1),
    bastirmaya:     W('Bastırmaya', 1),
    cikar:          W('çıkar', 1),
    y1997:          W('1997', 1),
    kendinde:       W('Kendinde', 1),
    filtreye:       W('filtreye', 1),
    hatta:          W('Hatta', 1),
    baskalarina2:   W('başkalarına', 2),
    partnerlerini:  W('partnerlerini', 1),
    sucladigini:    W('suçladığını', 1),
    gosterdi:       W('gösterdi', 1),
    yani:           W('Yani', 1),
    projektor:      W('projektör', 1),
    peki:           W('Peki', 1),
  };

  cp = new CamPath([
    // 1. AYDINLIK KAFE MASASI — HOOK (0.00s REFERANS LOOP KADRAJI!)
    { t: 0.00,                  pos: [-0.08, 1.56, 5.56],    look: [-0.18, 1.38, -1.55],   fov: 47, creep: 0.16, drift: 0.04 },
    { t: T.hic - 0.06,          pos: [-0.36, 1.56, 5.26],    look: [-0.38, 1.46, -1.58],   fov: 46, move: 'glide', dur: 0.85, creep: 0.16 },
    { t: T.kesin - 0.08,        pos: [0.14, 1.58, 5.14],     look: [-0.08, 1.48, -1.58],   fov: 45, move: 'glide', dur: 0.72, creep: 0.18 },

    // 2. 1894 VİYANA ÇALIŞMA ODASI — "Bakın, mesele..." & FREUD 1894
    { t: T.bakin - 0.04,        pos: [199.62, 1.60, 5.34],   look: [199.94, 1.48, -1.75],  fov: 47, move: 'whip',  dur: 0.52, creep: 0.16, drift: 0.04 },
    { t: T.freud - 0.08,        pos: [200.28, 1.66, 5.00],   look: [200.00, 1.64, -1.95],  fov: 46, move: 'glide', dur: 0.95, creep: 0.18 },

    // 3. ZİHİN BASTIRMA SANDIĞI & PROJEKTÖR SALONU — "Zihin..." + [whispers]
    { t: T.zihin - 0.04,        pos: [399.72, 1.60, 5.36],   look: [399.96, 1.48, -1.62],  fov: 48, move: 'whip',  dur: 0.52, creep: 0.16, drift: 0.04 },
    { t: T.bastirmaya - 0.10,   pos: [400.06, 1.64, 5.04],   look: [399.98, 1.56, -1.62],  fov: 46, move: 'glide', dur: 0.95, creep: 0.15 },

    // 4. 1997 SOSYAL PSİKOLOJİ FİLTRE LABORATUVARI — [excited] 1997 DENEYİ & FİLTRE
    { t: T.y1997 - 0.06,        pos: [599.78, 1.62, 5.36],   look: [599.96, 1.52, -1.62],  fov: 48, move: 'whip',  dur: 0.52, creep: 0.16, drift: 0.04 },
    { t: T.kendinde - 0.08,     pos: [600.06, 1.62, 5.04],   look: [600.04, 1.54, -1.62],  fov: 46, move: 'glide', dur: 0.95, creep: 0.16 },

    // 5. 96 ÇİFT GÖZLEM STÜDYOSU — DORUK: 96 ÇİFT & TEHDİT RADARI
    { t: T.hatta - 0.04,        pos: [799.64, 1.62, 5.38],   look: [799.96, 1.50, -1.68],  fov: 48, move: 'whip',  dur: 0.52, creep: 0.16, drift: 0.04 },
    { t: T.partnerlerini - 0.10, pos: [800.22, 1.60, 5.02],  look: [799.84, 1.48, -1.64],  fov: 46, move: 'glide', dur: 0.95, creep: 0.16 },

    // 6. BÜYÜK AYNALI KORİDOR — [sighs] + "Yani o parmak seni gösterirken..."
    { t: T.yani - 0.02,         pos: [999.66, 1.58, 5.26],   look: [999.94, 1.48, -1.66],  fov: 47, move: 'whip',  dur: 0.48, creep: 0.16, drift: 0.04 },
    { t: T.projektor - 0.08,    pos: [1000.20, 1.62, 4.92],  look: [999.96, 1.54, -1.68],  fov: 45, move: 'glide', dur: 0.90, creep: 0.16 },

    // 7. LOOP DÖNÜŞÜ -> AYDINLIK KAFE MASASI (0.00s KADRAJI İLE BİREBİR AYNI!)
    { t: T.peki - 0.04,         pos: [-0.08, 1.56, 5.56],    look: [-0.18, 1.38, -1.55],   fov: 47, move: 'whip',  dur: 0.50, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.18, drift: 0.05 });

  // Darbe sarsıntıları (kick)
  cp.kick(0.05, 0.70);
  cp.kick(T.kesin + 0.05, 0.85);
  cp.kick(T.yansitma + 0.08, 0.65);
  cp.kick(T.filtreye + 0.06, 0.85);
  cp.kick(T.sucladigini + 0.06, 0.90);

  // Olaya bağlı SFX işaretleri (audio/mix.py için)
  CUES.length = 0;
  CUES.push(
    { t: 0.04,                 type: 'hit',          dur: 0.45 }, // Hook açılış vurgusu
    { t: T.sadakatsizlik,      type: 'badge_pop',    dur: 0.28 }, // Etiket 1
    { t: T.ilgisizlik,         type: 'badge_pop',    dur: 0.28 }, // Etiket 2
    { t: T.bencillik,          type: 'badge_pop',    dur: 0.28 }, // Etiket 3
    { t: T.kesin - 0.06,       type: 'table_slap',   dur: 0.42 }, // Alaycı suçlama vurgusu
    { t: T.bakin - 0.34,       type: 'whoosh',       dur: 0.48 }, // Kafe -> Viyana whip
    { t: T.yansitma - 0.06,    type: 'lantern_click', dur: 0.55 }, // 1894 Büyülü fener açılışı
    { t: T.zihin - 0.34,       type: 'whoosh',       dur: 0.48 }, // Viyana -> Zihin Salonu whip
    { t: T.bastirmaya - 0.08,  type: 'chest_creak',  dur: 0.75 }, // Sandık kapağının taşarak açılması
    { t: T.y1997 - 0.34,       type: 'whoosh',       dur: 0.48 }, // Zihin -> 1997 Filtre Lab whip
    { t: T.filtreye - 0.06,    type: 'filter_lock',  dur: 0.65 }, // Kırmızı filtre & SUÇLU damgası
    { t: T.hatta - 0.34,       type: 'whoosh',       dur: 0.48 }, // Filtre Lab -> 96 Çift Stüdyosu whip
    { t: T.sucladigini - 0.08, type: 'radar_ping',   dur: 0.85 }, // Kırmızı tehdit radarı halkaları
    { t: T.yani - 0.42,        type: 'whoosh',       dur: 0.48 }, // 96 Çift -> Aynalı Koridor whip
    { t: T.projektor - 0.06,   type: 'mirror_chime', dur: 0.90 }, // Ayna yansıma & aydınlanma tınısı
    { t: T.peki - 0.34,        type: 'whoosh',       dur: 0.48 }, // Aynalı Koridor -> Kafe loop whip!
  );
}

// ---------------------------------------------------------------- FRAME
function activeSetName(camX) {
  let best = 'kafeMasasi', bestD = 1e9;
  for (const [name, st] of Object.entries(sets)) {
    const d = Math.abs(camX - st.g.position.x);
    if (d < bestD) { bestD = d; best = name; }
  }
  return best;
}

export function frame(t, { cam, env }) {
  const s = cp.apply(cam, t);

  // Gerçek ses vokal efekt haritasına bağlı MİKRO KAMERA YAKLAŞMASI (§4.6 — kesmesiz/zıplamasız!)
  const curious1K = bell(t, 0.06,              T.neden + 0.85,     0.26); // [curious] Hook açılış
  const sarcasmK  = bell(t, T.kesin - 0.14,    T.sakliyorsun + 0.55, 0.20); // [sarcastic] "Kesin benden bir şey saklıyorsun!"
  const whisperK  = bell(t, T.bastirmaya - 0.12, T.cikar + 0.45,   0.26); // [whispers] "Bastırmaya çalıştıkça..." GERÇEK FISILTI!
  const excitedK  = bell(t, T.y1997 - 0.06,    T.kendinde - 0.10,  0.24); // [excited] "1997 tarihli..."
  const sighK     = bell(t, T.yani - 0.42,     T.yani + 0.62,      0.22); // [sighs] DERİN İÇ ÇEKME!
  const curious2K = bell(t, T.peki - 0.06,     DUR - 0.42,         0.20); // [curious] Loop kapanış sorusu

  const microZoom = curious1K * 1.1 + sarcasmK * 1.9 + whisperK * 2.5 + excitedK * 1.7 + sighK * 2.4 + curious2K * 1.2;
  if (microZoom > 0.01 && s.moving < 0.05) {
    cam.fov = s.fov - microZoom;
    cam.updateProjectionMatrix();
  }

  const active = activeSetName(cam.position.x);
  for (const [name, st] of Object.entries(sets)) st.g.visible = (name === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(env, t, FPS);
  const bk = blinkAt(t, 17, [T.hic, T.kesin, T.bakin, T.zihin, T.bastirmaya, T.y1997, T.hatta, T.yani, T.peki], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: AYDINLIK GÜN BATIMI KAFESİ (x = 0) — HOOK & KUSURSUZ LOOP!
  if (active === 'kafeMasasi') {
    const isLoopReturn = t > 35;
    const settleK = isLoopReturn ? S(clamp((t - (DUR - 0.46)) / 0.40, 0, 1)) : 0;
    const quoting = !isLoopReturn && t >= T.kesin - 0.14 && t <= T.sakliyorsun + 0.62;

    // Masa aynası hafif parıldama dönüşü (0.00s ve DUR'da birebir 0 rad!)
    const mAng = isLoopReturn ? 0 : Math.sin(t * 1.8) * 0.14 * clamp(t / 0.35, 0, 1);
    dyn.cafeMirror.rotation.y = mAng;

    // 3 Suçlama etiketi (sadece 4.5..9.5s arasında görünür; 0.00s ve loop'ta 0.001!)
    const badgeStarts = [T.sadakatsizlik - 0.08, T.ilgisizlik - 0.08, T.bencillik - 0.08];
    for (let i = 0; i < 3; i++) {
      const show = !isLoopReturn && t >= badgeStarts[i] && t < T.kesin - 0.05;
      const scIn = show ? backOut(clamp((t - badgeStarts[i]) / 0.28, 0, 1)) : 0.001;
      const scOut = (!isLoopReturn && t >= T.kesin - 0.26) ? 1 - S(clamp((t - (T.kesin - 0.26)) / 0.20, 0, 1)) : 1;
      dyn.accuseBadges[i].scale.setScalar(Math.max(0.001, scIn * scOut));
    }

    // Konuşma balonu (sadece alaycı replikte!)
    const qSc = quoting ? backOut(clamp((t - (T.kesin - 0.14)) / 0.24, 0, 1)) : 0.001;
    dyn.cafeQuote.scale.setScalar(qSc);

    // Sol tarafta masum kadın partner (masanın SOL DIŞINDA net boşlukla: masa x:-0.90..-0.02, kadın x:-1.26!)
    const wWave = isLoopReturn ? 0 : Math.sin(t * 3.4) * clamp(t / 0.35, 0, 1);
    cast.partnerKadin.show();
    cast.partnerKadin.place(-1.26, 0.0, -1.72, cam, [1, 1, 1], 0.83, 0);
    cast.partnerKadin.castFrom(keyPos);
    cast.partnerKadin.draw({
      expr: quoting ? 'worried' : (t >= T.hic && !isLoopReturn ? 'surprised' : 'worried'),
      look: 0.28,
      armL: [14, 34],
      armR: [-10, -86],   // el göğüste/vücut önünde — asla masaya girmez!
      sweat: (!isLoopReturn && t >= T.sadakatsizlik) ? 0.6 : 0,
      blink: isLoopReturn ? 0 : blinkAt(t, 23, [T.hic, T.kesin], FPS),
    });

    // Orta-sağda suçlayan erkek partner (masanın SAĞ DIŞINDA 46 cm açık: masa sağ kenarı -0.02, erkek x:+0.44!)
    const eWave = isLoopReturn ? 0 : Math.sin(t * 5.0) * clamp(t / 0.35, 0, 1);
    cast.partnerErkek.show();
    cast.partnerErkek.place(0.44, 0.0, -1.74, cam, [1, 1, 1], 0.84, 0);
    cast.partnerErkek.castFrom(keyPos);
    cast.partnerErkek.draw({
      expr: 'angry',
      look: -0.32,
      mouth: quoting ? mouth : 0,
      armL: [24 + eWave * 7, 108],  // omuz üstü/yüksek suçlayıcı işaret — eli masanın üstünde ve tamamen dışında!
      armR: [-12, -90],
      lean: quoting ? -3 : -1,
      blink: isLoopReturn ? 0 : blinkAt(t, 29, [T.kesin], FPS),
    });

    // Ön-sağda Sabit Maskot Anlatıcı (kamerayla uyumlu kayar, asla kesilmez; 0.00s ve DUR'da birebir aynı poz & mimik!)
    const mShift1 = (!isLoopReturn) ? S(clamp((t - (T.hic - 0.85)) / 0.85, 0, 1)) : 0;
    const mShift2 = (!isLoopReturn) ? S(clamp((t - (T.kesin - 0.72)) / 0.72, 0, 1)) : 0;
    const mascotCafeX = isLoopReturn ? 0.76 : (0.76 - 0.56 * mShift1 + 0.52 * mShift2);

    cast.mascot.show();
    const mg0 = talkGesture(0.0, 0, 5, [2, 1, 5, 3, 0]);
    const mgLive = talkGesture(isLoopReturn ? (t - (T.peki - 0.1)) : t, mouth, 5, [2, 1, 5, 3, 0]);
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
    cast.mascot.place(mascotCafeX, 0.0, 0.76, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: quoting ? 'smug' : 'neutral',
      brow: quoting ? 0.36 : 0.42,
      look: -0.16,
      ...mg,
      mouth: (quoting || t >= DUR - 0.05) ? 0 : mouth,
      blink: (isLoopReturn && t > DUR - 0.35) ? 0 : bk,
    });
  }

  // ---- SET 2: 1894 VİYANA ÇALIŞMA ODASI (x = 200) — "Bakın, mesele..." & FREUD 1894
  if (active === 'viyanaOdasi') {
    const bPop = t >= T.yansitma - 0.14 ? backOut(clamp((t - (T.yansitma - 0.14)) / 0.36, 0, 1)) : 0.001;
    dyn.freudBoard.scale.setScalar(bPop);

    // 1894 Viyana psikanalisti (ağırbaşlı ve sakin duruş — elini havada sallamadan not panosunu tutuyor!)
    cast.psikanalist.show();
    cast.psikanalist.place(200.06, 0.0, -1.56, cam, [1, 1, 1], 0.86, 0);
    cast.psikanalist.castFrom(keyPos);
    cast.psikanalist.draw({
      expr: t >= T.y1894 ? 'focused' : 'neutral',
      look: t >= T.freud ? -0.14 : -0.24,
      armL: [-12, -92],
      armR: [-10, -86],
      propR: 'clipboard',
      blink: blinkAt(t, 37, [T.freud], FPS),
    });

    // Ön-sağda Maskot ("Bakın, mesele..." kırılması!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 11, [1, 2, 5, 3, 0]);
    cast.mascot.place(200.58, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t >= T.yansitma ? 'focused' : 'neutral',
      brow: t >= T.yansitma ? 0.24 : 0.14,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 3: ZİHİN BASTIRMA SANDIĞI & PROJEKTÖR SALONU (x = 400) — "Zihin..." + [whispers]
  if (active === 'zihinSalonu') {
    const pushU = S(clamp((t - T.zihin) / 2.6, 0, 1));
    const burstU = S(clamp((t - (T.bastirmaya - 0.10)) / 1.15, 0, 1));
    const overflowT = Math.max(0, t - (T.bastirmaya - 0.05));

    // Kapak açılmadan önce sandık iç basınçla hafif gerilir/şişer; açılınca rahatlar!
    const strain = (1 - burstU) * pushU * (0.5 + 0.5 * Math.sin(t * 5.2));
    dyn.chestGrp.scale.set(1 + strain * 0.04, 1 - strain * 0.025, 1 + strain * 0.04);

    // Kubbeli ahşap sandık kapağı (içi bordo astarlı tam 3B) sıfır titremeyle ~62° açılır!
    dyn.chestLid.rotation.x = -burstU * 1.08;

    // 1) Sandık içinden taşan parlak ışık huzmesi!
    dyn.overflowBeam.visible = burstU > 0.12;
    if (dyn.overflowBeam.visible) {
      dyn.overflowBeam.scale.set(0.5 + 0.5 * burstU, burstU, 0.5 + 0.5 * burstU);
    }

    // 2) Genişleyen taşma/patlama dalgası halkası!
    const rU = clamp(overflowT / 0.95, 0, 1);
    if (rU > 0.01 && rU < 0.99) {
      dyn.burstRing.scale.setScalar(0.4 + rU * 2.1);
      dyn.burstRing.position.y = 0.72 + rU * 0.45;
      dyn.burstRing.material.opacity = (1 - rU) * 0.9;
    } else {
      dyn.burstRing.scale.setScalar(0.001);
    }

    // 3) Sandığın içinden kesintisiz TAŞIP FIŞKIRAN 18 adet parlayan 3B düşünce küresi!
    for (const o of dyn.burstOrbs) {
      if (burstU > 0.15) {
        const cyc = (overflowT * 0.78 + o.ph) % 1.0;
        const arc = Math.sin(cyc * Math.PI);
        o.mesh.position.set(
          -0.08 + o.ox + o.vx * cyc * 1.15,
          0.66 + o.vy * cyc * 1.25,
          -1.66 + o.vz * cyc
        );
        o.mesh.scale.setScalar(Math.max(0.001, arc * burstU * 1.25));
      } else {
        o.mesh.scale.setScalar(0.001);
      }
    }

    // 4) 3 bastırılan düşünce etiketi sandıktan taşan dalgayla birlikte yelpaze gibi fırlayıp yükselir!
    const targets = [
      [-0.64, 1.82],
      [-0.14, 2.26],
      [ 0.28, 1.82],
    ];
    for (let i = 0; i < 3; i++) {
      const card = dyn.thoughtCards[i];
      const u = S(clamp((t - (T.bastirmaya + 0.12 + i * 0.22)) / 1.15, 0, 1));
      const bob = Math.sin(t * 3.4 + i * 1.5) * 0.05;
      card.position.set(
        mix(-0.08, targets[i][0], u),
        mix(0.76, targets[i][1], u) + bob * u,
        -1.26
      );
      card.scale.setScalar(u > 0.02 ? backOut(Math.min(1, u * 1.8)) : 0.001);
    }

    // Sol tarafta bastıran erkek (sandığın SOL DIŞINDA %100 görünür!) kapağı tutmaya çalışır, açılınca şaşırır
    const press = Math.sin(t * 5.0) * (1 - burstU);
    cast.bastiranErkek.show();
    cast.bastiranErkek.place(398.96, 0.0, -1.62, cam, [1, 1, 1], 0.84, 0);
    cast.bastiranErkek.castFrom(keyPos);
    cast.bastiranErkek.draw({
      expr: burstU > 0.35 ? 'surprised' : 'worried',
      look: 0.28,
      armL: [22 + press * 8, -46],
      armR: [32 + press * 10, 62 - burstU * 18],
      lean: mix(4, -3, burstU),
      sweat: 0.55 + pushU * 0.3,
      blink: blinkAt(t, 43, [T.bastirmaya], FPS),
    });

    // Ön-sağda Maskot: [whispers] anında GERÇEK FISILTI jesti (eller ağzın yanında!) + kısık meraklı bakış!
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 15, [1, 4, 2, 3, 0], { whisper: whisperK });
    cast.mascot.place(400.56, 0.0, 0.72, cam, [1, 1, 1], 0.79, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: whisperK > 0.22 ? 'focused' : 'neutral',
      lid: whisperK > 0.22 ? 0.24 : 0,
      brow: whisperK > 0.22 ? 0.32 : 0.14,
      look: -0.14,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 4: 1997 SOSYAL PSİKOLOJİ FİLTRE LABORATUVARI (x = 600) — [excited] 1997 DENEYİ & FİLTRE!
  if (active === 'filtreLab') {
    const bPop = backOut(clamp((t - (T.y1997 - 0.06)) / 0.38, 0, 1));
    dyn.labBoard.scale.setScalar(bPop);

    // Filtre merceği hafif nefes alır/döner
    dyn.filterLens.rotation.x = Math.sin(t * 2.2) * 0.12;
    dyn.filterLens.scale.setScalar(1.0 + 0.06 * Math.sin(t * 4.5));

    // "SUÇLU!" projeksiyon damgası "filtreye" kelimesinde kadının üstüne oturur!
    const stPop = t >= T.filtreye - 0.16 ? backOut(clamp((t - (T.filtreye - 0.16)) / 0.30, 0, 1)) : 0.001;
    dyn.filterStamp.scale.setScalar(stPop);

    // Sağda masum hedef kadın (filtreden gelen kırmızı ışık altında şaşkın!)
    cast.hedefKadin.show();
    cast.hedefKadin.place(600.72, 0.0, -1.72, cam, [1, 1, 1], 0.84, 0);
    cast.hedefKadin.castFrom(keyPos);
    cast.hedefKadin.draw({
      expr: t >= T.filtreye - 0.10 ? 'surprised' : 'neutral',
      look: -0.28,
      armL: [22, 54], armR: [18, 42],
      sweat: t >= T.filtreye ? 0.65 : 0,
      blink: blinkAt(t, 49, [T.filtreye], FPS),
    });

    // Ön-solda Maskot (kamerayla yumuşak kayar, asla sol kenardan kesilmez!)
    const fSlide = S(clamp((t - (T.kendinde - 0.95)) / 0.95, 0, 1));
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 19, [5, 1, 3, 2, 0]);
    cast.mascot.place(mix(599.58, 599.78, fSlide), 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: excitedK > 0.20 ? 'grin' : 'smile',
      brow: excitedK > 0.20 ? 0.36 : 0.16,
      look: 0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 5: 96 ÇİFT GÖZLEM STÜDYOSU (x = 800) — DORUK: 96 ÇİFT & GİZLİ İLGİ -> SUÇLAMA & ÖFKE!
  if (active === 'gozlemStudyosu') {
    const chartU = S(clamp((t - T.hatta) / 3.8, 0, 1));
    const ck = Math.round(chartU * 40);
    if (ck !== dyn.coupleChartKey) {
      dyn.coupleChartKey = ck;
      drawCoupleChart(chartU);
    }

    // Arka planda sağdan sola KESİNTİSİZ yürüyüp sahneden çıkan kişi (asla olduğu yerde yürümez — x her kare ilerler!)
    const walkDur = 5.4;
    const walkU = clamp((t - (T.hatta - 0.15)) / walkDur, 0, 1);
    const isWalking = walkU > 0.01 && walkU < 0.99;
    const stepAmp = isWalking ? 1.0 : 0.0;
    const stepW = Math.sin(t * 7.6) * stepAmp;
    const yx = 800 + mix(1.90, -2.50, walkU);
    if (walkU < 0.995) {
      cast.yabanciKadin.show();
      cast.yabanciKadin.place(yx, Math.abs(stepW) * 0.036, -2.38, cam, [1, 1, 1], 0.76, 0);
      cast.yabanciKadin.castFrom(keyPos);
      cast.yabanciKadin.draw({
        expr: 'smile', look: -0.34,
        armL: [18 + stepW * 16, -38], armR: [18 - stepW * 16, -38],
        legs: { L: [18 * stepW, 14 * Math.max(0, stepW)], R: [-18 * stepW, 14 * Math.max(0, -stepW)] },
        blink: blinkAt(t, 53, [], FPS),
      });
    }

    // Ortada gözü dışarı kayan partner (önce arkadan geçen kişiye bakar + ♥ GİZLİ İLGİ, sonra sola dönüp masum partnerini suçlar!)
    const blameTurn = t >= T.partnerlerini - 0.12;
    const flirtOn = !blameTurn && t >= T.baskalarina2 - 0.18;
    const rageWave = Math.sin(t * 7.0);

    // 1) "♥ GİZLİ İLGİ" balonu (yabancıya bakarken)
    const fIn  = flirtOn ? backOut(clamp((t - (T.baskalarina2 - 0.18)) / 0.26, 0, 1)) : 0.001;
    const fOut = blameTurn ? Math.max(0.001, 1 - S(clamp((t - (T.partnerlerini - 0.12)) / 0.18, 0, 1))) : 1;
    dyn.flirtBubble.scale.setScalar(Math.max(0.001, fIn * fOut));

    // 2) "← SUÇLAMA & ÖFKE!" balonu (masum partnere dönüp saldırırken)
    const bPop = blameTurn ? backOut(clamp((t - (T.partnerlerini - 0.12)) / 0.28, 0, 1)) : 0.001;
    dyn.blameBubble.scale.setScalar(bPop);

    cast.ciftErkek.show();
    cast.ciftErkek.place(799.84, 0.0, -1.64, cam, [1, 1, 1], 0.84, 0);
    cast.ciftErkek.castFrom(keyPos);
    cast.ciftErkek.draw({
      expr: blameTurn ? 'angry' : 'smug',
      look: blameTurn ? -0.34 : 0.36,
      armL: blameTurn ? [34 + rageWave * 10, 74] : [-10, -88],
      armR: blameTurn ? [-10, -88] : [20, 48],
      lean: blameTurn ? -4 : 3,
      blink: blinkAt(t, 59, [T.partnerlerini], FPS),
    });

    // Solda masum partner kadın
    cast.ciftKadin.show();
    cast.ciftKadin.place(798.96, 0.0, -1.70, cam, [1, 1, 1], 0.83, 0);
    cast.ciftKadin.castFrom(keyPos);
    cast.ciftKadin.draw({
      expr: blameTurn ? 'worried' : 'neutral',
      look: 0.28,
      armL: [18, 42], armR: [20, 48],
      sweat: blameTurn ? 0.7 : 0,
      blink: blinkAt(t, 61, [T.partnerlerini], FPS),
    });

    // Ön-sağda Maskot anlatıyor
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 23, [2, 5, 1, 3, 0]);
    cast.mascot.place(800.56, 0.0, 0.72, cam, [1, 1, 1], 0.79, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: blameTurn ? 'worried' : 'focused',
      brow: blameTurn ? 0.28 : 0.16,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 6: BÜYÜK AYNALI KORİDOR (x = 1000) — [sighs] + "Yani o parmak seni gösterirken..."
  if (active === 'aynaliKoridor') {
    const revU = S(clamp((t - (T.projektor - 0.12)) / 0.85, 0, 1));
    // Ayna hafif dönüp ışığı suçlayanın kendisine çeviriyor!
    dyn.hallMirror.rotation.y = mix(-0.18, 0.24, revU);
    dyn.hallBadge.scale.setScalar(t >= T.projektor - 0.08 ? backOut(clamp((t - (T.projektor - 0.08)) / 0.32, 0, 1)) : 0.001);

    // Sol tarafta suçlayan partner (ayna dönünce şaşırır!)
    cast.partnerErkek.show();
    cast.partnerErkek.place(999.02, 0.0, -1.68, cam, [1, 1, 1], 0.85, 0);
    cast.partnerErkek.castFrom(keyPos);
    cast.partnerErkek.draw({
      expr: revU > 0.45 ? 'surprised' : 'angry',
      look: 0.32,
      armL: [-10, -88],
      armR: [34 - revU * 14, 72 - revU * 16],
      sweat: revU > 0.45 ? 0.75 : 0,
      blink: blinkAt(t, 67, [T.projektor], FPS),
    });

    // Ön-sağda Maskot: [sighs] anında gerçek iç çekme mimiği + omuz bırakma!
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 29, [1, 4, 2, 0, 3], { sigh: sighK });
    cast.mascot.place(1000.52, 0.0, 0.68, cam, [1, 1, 1], 0.80, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.20 ? 'worried' : (revU > 0.5 ? 'smug' : 'focused'),
      lid: sighK > 0.20 ? 0.40 : 0,
      brow: revU > 0.5 ? 0.28 : 0.12,
      look: -0.16,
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

  // Üst başlık ve konu etiketleri: ekran yüksekliğinin %17.8 bandında (§7.1)
  // 0.00s ve DUR'da ekstra etiket kalmaz ki görsel loop kusursuz olsun!
  const topY = height * 0.178;
  pill(g, 'PSİKOLOJİK YANSITMA', width / 2, topY, width, ent(0.12, 0.26), ext(T.bakin - 0.34), {
    bg: 'rgba(20, 42, 62, 0.90)', accent: '#f2c454', size: 35,
  });
  pill(g, '1894 · FREUD & YANSITMA', width / 2, topY, width, ent(T.bakin + 0.14), ext(T.zihin - 0.34), { accent: '#f2c454', size: 32 });
  pill(g, 'BASTIRILAN DÜŞÜNCE', width / 2, topY, width, ent(T.zihin + 0.14), ext(T.y1997 - 0.34), { accent: '#e87862', size: 32 });
  pill(g, '1997 · BİLİŞSEL FİLTRE', width / 2, topY, width, ent(T.y1997 + 0.14), ext(T.hatta - 0.34), { accent: '#58d8a8', size: 32 });
  pill(g, '96 ÇİFT · İLİŞKİ ARAŞTIRMASI', width / 2, topY, width, ent(T.hatta + 0.14), ext(T.gosterdi + 0.12), { accent: '#ef6468', size: 31 });
  pill(g, 'AYNA ETKİSİ', width / 2, topY, width, ent(T.yani + 0.05), ext(T.peki - 0.34), { accent: '#f4c658', size: 32 });

  // Kapanış CTA metni: son 3 sn içinde hafif ve kısa; son kareye girmeden temizce sönümlenir (§3 & §7.1)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.25, 0.35), ext(DUR - 0.36, 0.28), {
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
