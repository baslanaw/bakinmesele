// tuvalet-kagidi-panigi — 1973 Tuvalet Kâğıdı Paniği & Kendini Gerçekleştiren Kehanet
// MASTER-KURALLAR.md tam uyumlu:
//   - 7 yepyeni, aydınlık ve 360° tam kapalı 3B mekan (whip pan & reverse whip-in'de sıfır siyah boşluk)
//   - Sabit anlatıcı maskot (MASCOT_LOOK) + vokal efekt senkronlu mimik/jest & mikro kamera yaklaşması
//   - Telif/marka güvenliği: tamamen jenerik 1973 TV sunucusu, stüdyo ve markasız beyaz rulolar
//   - Gerçek zamanlı hareketli fabrika bandı, panikle anbean boşalan market rafları, dönen psikoloji döngüsü, yürüyüp uzaklaşan partner
//   - 0.00s açılış karesi ile 49.703s son karesi piksel piksel aynı (kusursuz loop)
import * as THREE from 'three';
import { stoneTex, woodTex } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'tuvalet-kagidi-panigi';
export const FPS = 30;
export let DUR = 49.703;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bell = (t, a, b, r = 0.22) => clamp((t - a) / r, 0, 1) * clamp((b - t) / r, 0, 1);
const V = (...a) => new THREE.Vector3(...a);

// ---------------------------------------------------------------- ÖZGÜN 1973 DOKULARI
function checkerFloorTex({ c1 = '#dcebe8', c2 = '#b6d4d0', line = '#8eb2ae', rep = [7, 7] } = {}) {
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

function marketWallTex({ base = '#7ba8b4', stripe = '#f2cc64', lower = '#4a7684', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#8bb6c2';
  for (let x = 24; x < 512; x += 128) g.fillRect(x, 28, 80, 220);
  g.fillStyle = stripe; g.fillRect(0, 268, 512, 26);
  g.fillStyle = '#e07a52'; g.fillRect(0, 294, 512, 12);
  g.fillStyle = lower; g.fillRect(0, 306, 512, 206);
  g.strokeStyle = '#385c68'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 306); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function retroCurtainTex() {
  // 1973 canlı yayın şov stüdyosu gökkuşağı-şeritli perdesi (tamamen özgün!)
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const cols = ['#2c4c78', '#3c7a8c', '#e6b84c', '#e07a48', '#c85058', '#3c7a8c', '#2c4c78', '#e6b84c'];
  const sw = 512 / cols.length;
  for (let i = 0; i < cols.length; i++) {
    g.fillStyle = cols[i];
    g.fillRect(i * sw, 0, sw + 1, 512);
    // yumuşak perde kıvrımları
    const gr = g.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
    gr.addColorStop(0.0, 'rgba(20, 24, 42, 0.24)');
    gr.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)');
    gr.addColorStop(1.0, 'rgba(20, 24, 42, 0.22)');
    g.fillStyle = gr;
    g.fillRect(i * sw, 0, sw, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function retro70sWallpaperTex({ base = '#7da49a', accent = '#d8aa54', dark = '#557a72', rep = [5, 2] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  // 70'ler geometrik elmas/daire duvar kâğıdı deseni
  g.strokeStyle = dark; g.lineWidth = 4;
  for (let y = 32; y < 380; y += 96) {
    for (let x = 32; x < 512; x += 96) {
      g.beginPath(); g.arc(x + 16, y + 16, 22, 0, Math.PI * 2); g.stroke();
      g.fillStyle = accent; g.globalAlpha = 0.45;
      g.beginPath(); g.arc(x + 16, y + 16, 9, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1;
    }
  }
  g.fillStyle = '#8b6240'; g.fillRect(0, 390, 512, 122);
  g.fillStyle = '#e8c474'; g.fillRect(0, 384, 512, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function factoryWallTex({ base = '#82a2ba', lower = '#54728a', stripe = '#f0c050', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#6c8ca4'; g.lineWidth = 3;
  for (let y = 0; y < 340; y += 68) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let x = 0; x < 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 340); g.stroke(); }
  g.fillStyle = stripe; g.fillRect(0, 340, 512, 18);
  g.fillStyle = lower; g.fillRect(0, 358, 512, 154);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function panelWallTex({ base = '#7ba2ba', band = '#4b6e88', trim = '#e8c26a', seam = '#648aa2', rep = [4, 1] } = {}) {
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

function skyWindowTex(topCol = '#589ce2', midCol = '#9ed2f8', botCol = '#f2efe6') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 384);
  gr.addColorStop(0.0, topCol); gr.addColorStop(0.6, midCol); gr.addColorStop(1.0, botCol);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
  g.fillStyle = 'rgba(255,255,255,0.82)';
  for (const [cx, cy, rx, ry] of [[110, 90, 64, 22], [320, 74, 82, 26], [420, 148, 58, 20]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#6c8aa6';
  for (let i = 0; i < 8; i++) {
    const h = 48 + (i % 3) * 28;
    g.fillRect(i * 66 + 4, 384 - h, 56, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- KARAKTERLER (§4.2 & §4.7 — TAMAMEN YENİ 1973 KADROSU)
export const LOOK = {
  mascot: MASCOT_LOOK,

  // 1. Süpermarket Hook Müşterisi (Kadın — 70'ler örgü saç, sıcak turuncu elbise, küpe)
  musteriHook: {
    body: 'dress', cloth: '#df7b4a', clothDark: '#a2502a', bodice: '#c46436', chemise: '#faf3e4',
    sleeve: '#df7b4a', hem: '#f2ca68',
    hairStyle: 'braid', hairColor: '#4c3224', ribbon: '#e8c45e',
    lashes: true, blush: true, earring: '#f2cc68', acc: ['necklace'], beadColor: '#faf0d8',
    shoe: '#3a241c', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 2. 1973 TV Sunucusu (Jenerik özgün karakter — gümüş saç, lacivert takım, hardal kravat, tam pantolon)
  sunucu: {
    body: 'coat', cloth: '#3b5882', clothDark: '#243a5a', sleeve: '#3b5882', shirt: '#ffffff',
    tie: '#e4b040', buttons: '#203048', pocket: true, hose: '#2d4466',
    hairStyle: 'short', hairColor: '#9ca2ae',
    shoe: '#201e24', height: 1.69, headW: 266, headH: 248, neutralShadow: true,
  },

  // 3. Fabrika İşçisi Kadın (70'ler bandana/kerchief, mavi iş elbisesi/önlük, küpe)
  isciKadin: {
    body: 'dress', cloth: '#3c78a8', clothDark: '#265278', bodice: '#2e608a', chemise: '#f4f0e4',
    sleeve: '#3c78a8', hem: '#e4bc62',
    hat: 'kerchief', hatColor: '#d4524c',
    hairStyle: 'bun', hairColor: '#3a281e',
    lashes: true, blush: true, earring: '#f0cc66',
    shoe: '#2e2420', height: 1.59, headW: 254, headH: 240, neutralShadow: true,
  },

  // 4. Fabrika İşçisi Erkek (haki iş gömleği/ceketi, bıyık, bere, tam pantolon)
  isciErkek: {
    body: 'coat', cloth: '#7c8e58', clothDark: '#526038', sleeve: '#7c8e58', shirt: '#f0ead8',
    buttons: '#3e482c', pocket: true, hose: '#445234',
    hat: 'beret', hatColor: '#3a462c',
    hairStyle: 'short', hairColor: '#4a3628', mustache: '#3e2c20',
    shoe: '#28221e', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 5. 1973 Oturma Odası İzleyici Erkek (kıvırcık saç, kahve 70'ler ceketi, gözlük, tam pantolon)
  izleyiciErkek: {
    body: 'coat', cloth: '#946642', clothDark: '#644228', sleeve: '#946642', shirt: '#faf2dc',
    tie: '#b84c3c', buttons: '#4a301e', pocket: true, hose: '#503c2c',
    hairStyle: 'curly', hairColor: '#3c2a1e', glasses: '#262028',
    shoe: '#28201c', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 6. 1973 Oturma Odası İzleyici Kadın (uzun sarı saç, hardal-altın 70'ler elbisesi, kolye)
  izleyiciKadin: {
    body: 'dress', cloth: '#d8a440', clothDark: '#9e7224', bodice: '#be8a2e', chemise: '#fcf4e2',
    sleeve: '#d8a440', hem: '#6e4e24',
    hairStyle: 'long', hairColor: '#c89a4c',
    lashes: true, blush: true, earring: '#f4d26c', acc: ['necklace'], beadColor: '#fff4d8',
    shoe: '#3c281c', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 7. Panik Müşteri 1 (Kadın — topuzlu saç, zümrüt yeşil 70'ler elbisesi, şal)
  musteri1: {
    body: 'dress', cloth: '#3e8c72', clothDark: '#26604c', bodice: '#30725c', chemise: '#f6f2e6',
    sleeve: '#3e8c72', hem: '#e8c46a',
    hairStyle: 'bun', hairColor: '#3a241c',
    lashes: true, blush: true, earring: '#f0cc66', acc: ['shawl'], shawl: '#e8d8b4',
    shoe: '#32221e', height: 1.59, headW: 254, headH: 240, neutralShadow: true,
  },

  // 8. Panik Müşteri 2 (Erkek — tüvit bej ceket, gözlük, bıyık, tam pantolon)
  musteri2: {
    body: 'coat', cloth: '#a89272', clothDark: '#74624a', sleeve: '#a89272', shirt: '#ffffff',
    tie: '#34587c', buttons: '#4c3e2e', pocket: true, hose: '#5c5040',
    hairStyle: 'short', hairColor: '#5c4c3c', mustache: '#4c3e30', glasses: '#262028',
    shoe: '#26201c', height: 1.69, headW: 264, headH: 246, neutralShadow: true,
  },

  // 9. Panik Müşteri 3 (Kadın — örgülü kızıl saç, bordo elbise, çanta)
  musteri3: {
    body: 'dress', cloth: '#b64a56', clothDark: '#7e2e38', bodice: '#9a3a46', chemise: '#faf0ec',
    sleeve: '#b64a56', hem: '#ecc670',
    hairStyle: 'braid', hairColor: '#883e26', ribbon: '#f0ca64',
    lashes: true, blush: true, earring: '#f2ce6a', acc: ['bag'], bagColor: '#6c4830',
    shoe: '#362022', height: 1.58, headW: 254, headH: 240, neutralShadow: true,
  },

  // 10. Panik Müşteri 4 (Erkek — mavi ekose/çizgili ceket, kıvırcık saç, tam pantolon)
  musteri4: {
    body: 'coat', cloth: '#4a76a4', clothDark: '#2e5074', sleeve: '#4a76a4', pattern: 'stripes',
    shirt: '#f4f6fa', buttons: '#223850', hose: '#344c68',
    hairStyle: 'curly', hairColor: '#2e221c',
    shoe: '#221e24', height: 1.67, headW: 262, headH: 246, neutralShadow: true,
  },

  // 11. Psikolog (Erkek — açık krem/bej akademik ceket, gri sakal, gözlük, tam pantolon)
  psikolog: {
    body: 'coat', cloth: '#9a8468', clothDark: '#6a5842', sleeve: '#9a8468', shirt: '#ffffff',
    tie: '#2c6c62', buttons: '#443628', pocket: true, hose: '#504438',
    hairStyle: 'short', hairColor: '#76747e', beard: '#686670', beardLen: 0.40, glasses: '#221c26',
    shoe: '#2a221c', height: 1.68, headW: 264, headH: 248, neutralShadow: true,
  },

  // 12. Kafe Çift — Kadın (uzun koyu saç, mercan-terrakota elbise, kolye, küpe)
  sevgiliKadin: {
    body: 'dress', cloth: '#d87654', clothDark: '#9e4e34', bodice: '#bc5e40', chemise: '#fcf4ea',
    sleeve: '#d87654', hem: '#f2cc6c',
    hairStyle: 'long', hairColor: '#281e1c',
    lashes: true, blush: true, earring: '#f4ce64', acc: ['necklace'], beadColor: '#f8ecc8',
    shoe: '#38241e', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 13. Kafe Çift — Erkek (kısa saç, zeytin yeşili ceket, beyaz tişört/gömlek, tam pantolon)
  sevgiliErkek: {
    body: 'coat', cloth: '#547a62', clothDark: '#365442', sleeve: '#547a62', shirt: '#f4f2ec',
    buttons: '#283e30', pocket: true, hose: '#3a4640',
    hairStyle: 'short', hairColor: '#3a2c22',
    shoe: '#242022', height: 1.69, headW: 264, headH: 248, neutralShadow: true,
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

function lampFixture(g, x, y, z, { r = 0.24, col = 0xffdd94, intensity = 5.8, range = 15, shadeCol = '#d8aa4c' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.4, 8), mat('#3a3640'));
  cord.position.y = 0.7; grp.add(cord);
  const shadeM = new THREE.Mesh(new THREE.ConeGeometry(r * 1.5, r * 1.1, 14, 1, true), mat(shadeCol, { side: THREE.DoubleSide }));
  shadeM.position.y = 0.14; grp.add(shadeM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(r * 0.74, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.7, 2.05, 1.0) }));
  bulb.layers.set(1); grp.add(bulb);
  const pl = new THREE.PointLight(col, intensity, range, 1);
  pl.position.y = -0.15; grp.add(pl);
  g.add(grp);
  return grp;
}

function closedRoom(g, { w = 15, h = 6.2, d = 14, floorMat, wallMat, sideMat, ceilMat } = {}) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilMat || mat('#dce8f4'));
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

// Markasız 3B Tuvalet Kâğıdı Rulosu (parlak beyaz kâğıt gövde + ortada belirgin kahverengi karton çekirdek!)
const tpOuterGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.20, 18);
const tpCoreGeo  = new THREE.CylinderGeometry(0.044, 0.044, 0.208, 12);
const tpWhiteMat = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#343430' });
const tpCoreMat  = new THREE.MeshLambertMaterial({ color: '#8f673e', emissive: '#1e140a' });
function makeTPRoll(scale = 1.0) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(tpOuterGeo, tpWhiteMat);
  const core = new THREE.Mesh(tpCoreGeo, tpCoreMat);
  grp.add(body, core);
  grp.scale.setScalar(scale);
  return grp;
}

// 3B Süpermarket Metal Raf Ünitesi (3 katlı, parlak retro krem/mavi kenarlı)
function makeShelfUnit(x, z, rotY = 0, width = 3.2) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  const frameM = mat('#4e6678');
  const boardM = mat('#eef2f6');
  const trimM  = mat('#e6b84c');
  // Arka panel
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, 2.65, 0.08), mat('#d4e0e8'));
  back.position.set(0, 1.325, -0.34); grp.add(back);
  // Yan direkler
  for (const sx of [-width / 2 + 0.05, width / 2 - 0.05]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.70, 0.68), frameM);
    post.position.set(sx, 1.35, 0); grp.add(post);
  }
  // 4 raf tablası
  for (const sy of [0.22, 0.92, 1.62, 2.32]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, 0.08, 0.66), boardM);
    sh.position.set(0, sy, 0); grp.add(sh);
    const tr = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, 0.06, 0.03), trimM);
    tr.position.set(0, sy, 0.345); grp.add(tr);
  }
  return grp;
}

// 3B Süpermarket Alışveriş Arabası
function makeCart(x, z, rotY = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  const metal = mat('#8c9aa6');
  const red   = mat('#d6544c');
  // Alt şasi + tekerlekler
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.95), metal);
  base.position.set(0, 0.16, 0); grp.add(base);
  for (const [wx, wz] of [[-0.28, -0.36], [0.28, -0.36], [-0.28, 0.36], [0.28, 0.36]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), mat('#2c2e38'));
    wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.08, wz); grp.add(wh);
  }
  // Sepet duvarları
  const basketBottom = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.05, 0.90), mat('#b4c2cc'));
  basketBottom.position.set(0, 0.56, 0); grp.add(basketBottom);
  const wL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.90), metal); wL.position.set(-0.31, 0.78, 0); grp.add(wL);
  const wR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.90), metal); wR.position.set( 0.31, 0.78, 0); grp.add(wR);
  const wF = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.44, 0.04), metal); wF.position.set(0, 0.78, -0.44); grp.add(wF);
  const wB = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.44, 0.04), metal); wB.position.set(0, 0.78,  0.44); grp.add(wB);
  // İtme kolu
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.68, 10), red);
  handle.rotation.z = Math.PI / 2; handle.position.set(0, 1.06, 0.52); grp.add(handle);
  return grp;
}

// ---------------------------------------------------------------- SETLER
let C, W, cp;
const sets = {};
const cast = {};
const dyn = {};

// ---- SET 1: 1973 AYDINLIK SÜPERMARKET REYONU (x = 0) — HOOK & KUSURSUZ LOOP
function buildMarket() {
  const g = new THREE.Group(); g.position.x = 0;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: checkerFloorTex({ c1: '#e0eeec', c2: '#bdd8d4', line: '#92b4b0', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: marketWallTex({ base: '#7ba8b6', stripe: '#f2cc64', lower: '#487484', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: marketWallTex({ base: '#6e9aa8', stripe: '#e8c058', lower: '#3e6878', rep: [4, 1] }) }),
    ceilMat:  mat('#e6eff4'),
  });

  // Bomboş süpermarket rafları (arka merkez + sol/sağ çapraz derinlik)
  g.add(makeShelfUnit(-0.15, -2.55, 0, 3.6));
  g.add(makeShelfUnit(-3.15, -1.35, 0.55, 2.8));
  g.add(makeShelfUnit( 3.10, -1.45, -0.55, 2.8));

  // Üst tabela: REYON 4 · KÂĞIT ÜRÜNLERİ (rafın tam üstünde, %17.8 üst hap etiketten tamamen ayrı!)
  const sign = makeCanvasBoard(2.75, 0.54, 512, 96);
  sign.ctx.fillStyle = '#24465c'; sign.ctx.fillRect(0, 0, 512, 96);
  sign.ctx.strokeStyle = '#f2cc64'; sign.ctx.lineWidth = 8; sign.ctx.strokeRect(4, 4, 504, 88);
  sign.ctx.fillStyle = '#fff8e2'; sign.ctx.font = '900 32px "Segoe UI Black", sans-serif';
  sign.ctx.textAlign = 'center'; sign.ctx.textBaseline = 'middle';
  sign.ctx.fillText('REYON 4 · KÂĞIT ÜRÜNLERİ', 256, 48);
  sign.tex.needsUpdate = true;
  sign.mesh.position.set(-0.15, 2.74, -2.42); g.add(sign.mesh);

  // Bomboş rafta duran TEK SON RULO (hafif öne eğik ki ortasındaki karton delik net okunsun!)
  const loneRoll = makeTPRoll(1.55);
  loneRoll.position.set(-0.15, 1.82, -2.36);
  loneRoll.rotation.x = 0.28;
  g.add(loneRoll);
  dyn.loneRoll = loneRoll;

  // Boş alışveriş arabası (sağ arka)
  g.add(makeCart(1.38, -1.55, -0.45));

  // Sıcak aydınlık market lambaları
  lampFixture(g, -1.6, 4.75, -1.0, { intensity: 6.2, range: 15 });
  lampFixture(g,  1.6, 4.75, -1.0, { intensity: 6.2, range: 15 });
  lampFixture(g,  0.0, 4.85,  1.8, { intensity: 4.8, range: 13 });

  g.add(new THREE.HemisphereLight('#c4e0f8', '#688092', 1.20));
  const key = new THREE.SpotLight('#ffde9e', 3.4, 24, 0.9, 0.5, 0.4);
  key.position.set(2.2, 5.4, 3.8); key.target.position.set(0, 1.2, -1.2);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.6, 4.55, -1.0), V(-1.6, 0.2, -1.0), { r0: 0.25, r1: 1.5, color: '#ffe4a8', strength: 0.13 });
  beam(g, V( 1.6, 4.55, -1.0), V( 1.6, 0.2, -1.0), { r0: 0.25, r1: 1.5, color: '#ffe4a8', strength: 0.13 });

  shadows(g);
  return { g, keyPos: V(2.2, 5.4, 3.8) };
}

// ---- SET 2: 1973 CANLI YAYIN TV STÜDYOSU (x = 200)
function buildTvStudyo() {
  const g = new THREE.Group(); g.position.x = 200;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#d8c4a4', { map: woodTex({ base: '#b68c60', line: '#866240', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: retroCurtainTex() }),
    sideMat:  mat('#ffffff', { map: panelWallTex({ base: '#4c6e92', band: '#324c6c', trim: '#f0c458', rep: [4, 1] }) }),
    ceilMat:  mat('#607a96'),
  });

  // Sahne platformu (sıcak ahşap + altın kenar şeridi)
  const stage = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 3.6), mat('#5c7c9c'));
  stage.position.set(-0.1, 0.11, -2.3); g.add(stage);
  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(6.84, 0.08, 0.08), mat('#f2c858'));
  stageTrim.position.set(-0.1, 0.22, -0.48); g.add(stageTrim);

  // Jenerik 1973 Sunucu Masası (aydınlık sıcak ahşap + krem-altın 70'ler paneli!) + Mikrofon + Kupa
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.92, 0.85), mat('#b67e4c'));
  desk.position.set(-0.55, 0.68, -1.92); g.add(desk);
  const deskPanel = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.62, 0.04), mat('#e8c474'));
  deskPanel.position.set(-0.55, 0.68, -1.48); g.add(deskPanel);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.08, 0.96), mat('#d29a62'));
  deskTop.position.set(-0.55, 1.16, -1.92); g.add(deskTop);
  // Masa mikrofonu
  const micStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.24, 10), mat('#3a3e4c'));
  micStand.position.set(-0.32, 1.32, -1.72); g.add(micStand);
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mat('#d8dfe8'));
  micHead.position.set(-0.32, 1.47, -1.72); g.add(micHead);
  // Kahve kupası
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.14, 12), mat('#faf5ec'));
  cup.position.set(-0.88, 1.27, -1.72); g.add(cup);

  // Üstte parlak "CANLI YAYIN · 1973" stüdyo tabelası (kadraj içinde, üst hap etiketin altında!)
  const onAirSign = makeCanvasBoard(2.45, 0.54, 512, 112);
  onAirSign.ctx.fillStyle = '#1e2c44'; onAirSign.ctx.fillRect(0, 0, 512, 112);
  onAirSign.ctx.strokeStyle = '#f2c454'; onAirSign.ctx.lineWidth = 8; onAirSign.ctx.strokeRect(4, 4, 504, 104);
  onAirSign.ctx.fillStyle = '#e84848'; onAirSign.ctx.beginPath(); onAirSign.ctx.arc(54, 56, 18, 0, Math.PI * 2); onAirSign.ctx.fill();
  onAirSign.ctx.fillStyle = '#ffffff'; onAirSign.ctx.font = '900 34px "Segoe UI Black", sans-serif';
  onAirSign.ctx.textAlign = 'center'; onAirSign.ctx.textBaseline = 'middle';
  onAirSign.ctx.fillText('CANLI YAYIN · 1973', 282, 58);
  onAirSign.tex.needsUpdate = true;
  onAirSign.mesh.position.set(-0.15, 2.86, -3.15); g.add(onAirSign.mesh);

  // Sol önde 3B Retro Televizyon Kamerası (kırmızı ON AIR lambası yanıp söner)
  const tvCam = new THREE.Group();
  tvCam.position.set(-1.95, 0, -0.35); tvCam.rotation.y = 0.55;
  const camPod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.20, 1.05, 12), mat('#4e5c6c'));
  camPod.position.y = 0.525; tvCam.add(camPod);
  const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.68), mat('#6a7b8e'));
  camBox.position.y = 1.24; tvCam.add(camBox);
  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.30, 14), mat('#2c3440'));
  camLens.rotation.x = Math.PI / 2; camLens.position.set(0, 1.24, -0.46); tvCam.add(camLens);
  const recLight = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.8, 0.35, 0.30) }));
  recLight.position.set(0, 1.50, -0.18); recLight.layers.set(1); tvCam.add(recLight);
  dyn.recLight = recLight;
  g.add(tvCam);

  // Tırnak içi replikte (9.99s+) sunucunun yanında beliren komik konuşma balonu (kadraj içi!)
  const jokeBubble = makeCanvasBoard(1.62, 0.78, 448, 210);
  jokeBubble.ctx.fillStyle = '#fff9ea';
  jokeBubble.ctx.beginPath(); jokeBubble.ctx.roundRect(10, 10, 428, 190, 26); jokeBubble.ctx.fill();
  jokeBubble.ctx.strokeStyle = '#2a1a2c'; jokeBubble.ctx.lineWidth = 10; jokeBubble.ctx.stroke();
  jokeBubble.ctx.fillStyle = '#d64444'; jokeBubble.ctx.font = '900 42px "Segoe UI Black", sans-serif';
  jokeBubble.ctx.textAlign = 'center'; jokeBubble.ctx.textBaseline = 'middle';
  jokeBubble.ctx.fillText('KITLIK VAR!', 224, 82);
  jokeBubble.ctx.fillStyle = '#3c4e66'; jokeBubble.ctx.font = '800 28px "Segoe UI", sans-serif';
  jokeBubble.ctx.fillText('(Şaka yollu!)', 224, 142);
  jokeBubble.tex.needsUpdate = true;
  jokeBubble.mesh.position.set(0.45, 2.22, -1.85);
  jokeBubble.mesh.scale.setScalar(0.001);
  g.add(jokeBubble.mesh);
  dyn.jokeBubble = jokeBubble.mesh;

  // Stüdyo spot ışıkları (sıcak-soğuk dengeli, çok aydınlık!)
  lampFixture(g, -1.5, 4.7, -0.8, { intensity: 6.6, range: 15, shadeCol: '#425268' });
  lampFixture(g,  1.5, 4.7, -0.8, { intensity: 6.2, range: 15, shadeCol: '#425268' });

  g.add(new THREE.HemisphereLight('#bcd6f4', '#687088', 1.15));
  const key = new THREE.SpotLight('#ffdc98', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(202.2, 5.4, 3.8); key.target.position.set(200, 1.3, -1.3);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.5, 4.5, -0.8), V(-0.5, 0.5, -1.2), { r0: 0.25, r1: 1.6, color: '#ffe4a4', strength: 0.14 });

  shadows(g);
  return { g, keyPos: V(202.2, 5.4, 3.8) };
}

// ---- SET 3: 1973 AYDINLIK KÂĞIT FABRİKASI & KONVEYÖR BANDI (x = 400)
function buildFabrika() {
  const g = new THREE.Group(); g.position.x = 400;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#cfd8e0', { map: stoneTex({ base: '#c4d0da', line: '#94a2b0', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: factoryWallTex({ base: '#80a2ba', lower: '#527088', stripe: '#f2c454', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: factoryWallTex({ base: '#7294ac', lower: '#48667e', stripe: '#e6b84a', rep: [4, 1] }) }),
    ceilMat:  mat('#dce8f2'),
  });

  // İki büyük güneşli fabrika penceresi (mavi gökyüzü manzaralı — 6cm duvar önü, sıfır flicker!)
  const skyM = new THREE.MeshBasicMaterial({ map: skyWindowTex('#58a0e6', '#a4d6f8', '#f4f0e4') });
  for (const wx of [-2.0, 2.0]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.85), skyM);
    pane.position.set(wx, 3.65, -6.88); pane.layers.set(1); g.add(pane);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.78, 2.02, 0.08), mat('#f0eee8'));
    frame.position.set(wx, 3.65, -6.94); g.add(frame);
  }

  // Arka planda dev beyaz kâğıt bobinleri (üretim tam gaz!)
  for (const [bx, bz] of [[-2.4, -3.4], [2.4, -3.4]]) {
    const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.45, 20), mat('#f8f6f0'));
    bob.position.set(bx, 0.725, bz); g.add(bob);
    const bCore = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.48, 14), mat('#a8845c'));
    bCore.position.set(bx, 0.725, bz); g.add(bCore);
  }

  // 3B Çalışan Konveyör Bandı (aydınlık mavi-gri şasi + tıkır tıkır akan 14 parlak beyaz rulo!)
  const beltBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.78, 0.92), mat('#648296'));
  beltBase.position.set(0.2, 0.39, -1.45); g.add(beltBase);
  const beltTop = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.08, 0.84), mat('#748896'));
  beltTop.position.set(0.2, 0.82, -1.45); g.add(beltTop);

  // Bant üzerinde hareket eden 14 adet 3B tuvalet kâğıdı rulosu (büyük, parlak beyaz + hafif eğik!)
  dyn.beltRolls = [];
  for (let i = 0; i < 14; i++) {
    const r = makeTPRoll(1.26);
    r.position.set(-3.0 + i * 0.48, 0.99, -1.45 + (i % 2 ? 0.14 : -0.14));
    r.rotation.x = 0.22;
    g.add(r);
    dyn.beltRolls.push(r);
  }

  // Dolu karton koliler (sağ tarafta üretim bolluğu!)
  for (const [kx, ky, kz] of [[2.15, 0.38, -2.5], [2.15, 1.12, -2.5], [2.95, 0.38, -2.4]]) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.72, 0.70), mat('#c89c68'));
    box.position.set(kx, ky, kz); g.add(box);
  }

  lampFixture(g, -1.6, 4.75, -1.0, { intensity: 6.2, range: 15, shadeCol: '#486478' });
  lampFixture(g,  1.6, 4.75, -1.0, { intensity: 6.2, range: 15, shadeCol: '#486478' });

  g.add(new THREE.HemisphereLight('#c4e2fa', '#647c90', 1.18));
  const key = new THREE.SpotLight('#ffdf9c', 3.4, 24, 0.9, 0.5, 0.4);
  key.position.set(402.2, 5.4, 3.8); key.target.position.set(400, 1.1, -1.5);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.8, 4.3, -5.8), V(-0.6, 0.4, -1.5), { r0: 0.45, r1: 1.9, color: '#fff0be', strength: 0.12 });

  shadows(g);
  return { g, keyPos: V(402.2, 5.4, 3.8) };
}

// ---- SET 4: 1973 AMERİKAN OTURMA ODASI — ŞOK & PANİK TETİĞİ (x = 600)
function buildOturmaOdasi() {
  const g = new THREE.Group(); g.position.x = 600;
  closedRoom(g, {
    w: 14, h: 5.8, d: 14,
    floorMat: mat('#dfc8a6', { map: woodTex({ base: '#c49a6a', line: '#926c46', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: retro70sWallpaperTex({ base: '#94bcb2', accent: '#ebc060', dark: '#668c82', rep: [5, 1] }) }),
    sideMat:  mat('#ffffff', { map: retro70sWallpaperTex({ base: '#86aea4', accent: '#e0b454', dark: '#5c8076', rep: [5, 1] }) }),
    ceilMat:  mat('#f0efe6'),
  });

  // Retro 70'ler koltuğu (çiftin arkasında ki karakterlerin tüm gövdesi görünsün!)
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 0.92), mat('#dc8c4e'));
  sofa.position.set(-0.15, 0.36, -2.55); g.add(sofa);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.76, 0.24), mat('#c2763c'));
  sofaBack.position.set(-0.15, 0.92, -2.92); g.add(sofaBack);

  // Büyük 1973 Ahşap Tüplü Televizyon (sol önde, %100 kadraj içinde, ekranda "KITLIK!" uyarısı!)
  const tvCab = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.90, 0.62), mat('#8a5a38'));
  tvCab.position.set(-0.88, 0.66, -0.75); tvCab.rotation.y = 0.45; g.add(tvCab);
  for (const [lx, lz] of [[-0.44, -0.20], [0.44, -0.20], [-0.44, 0.20], [0.44, 0.20]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.24, 8), mat('#563822'));
    leg.position.set(lx, -0.52, lz); tvCab.add(leg);
  }
  const tvScr = makeCanvasBoard(0.84, 0.62, 256, 192);
  tvScr.ctx.fillStyle = '#204870'; tvScr.ctx.fillRect(0, 0, 256, 192);
  tvScr.ctx.fillStyle = '#ffe88a'; tvScr.ctx.font = '900 42px "Segoe UI Black", sans-serif';
  tvScr.ctx.textAlign = 'center'; tvScr.ctx.textBaseline = 'middle';
  tvScr.ctx.fillText('KITLIK!', 128, 78);
  tvScr.ctx.fillStyle = '#ffffff'; tvScr.ctx.font = '800 22px "Segoe UI", sans-serif';
  tvScr.ctx.fillText('TUVALET KÂĞIDI', 128, 134);
  tvScr.tex.needsUpdate = true;
  tvScr.mesh.position.set(-0.06, 0.05, 0.34); tvCab.add(tvScr.mesh);
  for (const s of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 6), mat('#d8dfe8'));
    ant.position.set(s * 0.14, 0.66, 0); ant.rotation.z = -s * 0.42; tvCab.add(ant);
  }

  // Şok/Panik ünlem işareti (çiftin üstünde fırlar!)
  const shockBoard = makeCanvasBoard(1.05, 0.78, 256, 192);
  shockBoard.ctx.fillStyle = '#e64a4a';
  shockBoard.ctx.beginPath(); shockBoard.ctx.roundRect(24, 24, 208, 144, 28); shockBoard.ctx.fill();
  shockBoard.ctx.strokeStyle = '#2a1a2c'; shockBoard.ctx.lineWidth = 10; shockBoard.ctx.stroke();
  shockBoard.ctx.fillStyle = '#ffffff'; shockBoard.ctx.font = '900 92px "Segoe UI Black", sans-serif';
  shockBoard.ctx.textAlign = 'center'; shockBoard.ctx.textBaseline = 'middle';
  shockBoard.ctx.fillText('?!', 128, 100);
  shockBoard.tex.needsUpdate = true;
  shockBoard.mesh.position.set(0.08, 2.48, -1.65);
  shockBoard.mesh.scale.setScalar(0.001);
  g.add(shockBoard.mesh);
  dyn.shockBoard = shockBoard.mesh;

  lampFixture(g, -1.4, 4.55, -0.6, { intensity: 6.2, range: 14, shadeCol: '#e4b252' });
  lampFixture(g,  1.6, 4.55, -0.6, { intensity: 5.8, range: 14, shadeCol: '#e4b252' });

  g.add(new THREE.HemisphereLight('#c2ddf6', '#687484', 1.15));
  const key = new THREE.SpotLight('#ffdc98', 3.4, 24, 0.9, 0.5, 0.4);
  key.position.set(602.2, 5.1, 3.6); key.target.position.set(600, 1.2, -1.2);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(602.2, 5.1, 3.6) };
}

// ---- SET 5: KALABALIK SÜPERMARKET KORİDORU — DORUK PANİK HÜCUMU (x = 800)
function buildPanikMarket() {
  const g = new THREE.Group(); g.position.x = 800;
  closedRoom(g, {
    w: 16, h: 6.2, d: 15,
    floorMat: mat('#ffffff', { map: checkerFloorTex({ c1: '#e2efed', c2: '#bcd6d2', line: '#90b2ae', rep: [8, 8] }) }),
    wallMat:  mat('#ffffff', { map: marketWallTex({ base: '#79a6b4', stripe: '#f4cc62', lower: '#467282', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: marketWallTex({ base: '#6c98a6', stripe: '#e8c058', lower: '#3c6676', rep: [4, 1] }) }),
    ceilMat:  mat('#e6eff4'),
  });

  // Dev 3 katlı raflar (arka merkez + sol + sağ)
  g.add(makeShelfUnit( 0.0,  -2.85, 0,    4.4));
  g.add(makeShelfUnit(-3.1,  -1.45, 0.50, 2.8));
  g.add(makeShelfUnit( 3.1,  -1.45, -0.50, 2.8));

  // Alışveriş arabaları (dolup taşacak!)
  const cartL = makeCart(-1.25, -0.85,  0.35); g.add(cartL);
  const cartR = makeCart( 1.25, -0.85, -0.35); g.add(cartR);

  // Raflardaki 36 rulo (panik başladıkça havaya sıçrayıp arabalara dolacak, raflar tamtakır kalacak!)
  dyn.panicRolls = [];
  let idx = 0;
  for (const sy of [0.36, 1.06, 1.76, 2.46]) {
    for (let k = 0; k < 9; k++) {
      const rx = -1.76 + k * 0.44;
      const rz = -2.68;
      const roll = makeTPRoll(1.06);
      roll.position.set(rx, sy, rz);
      g.add(roll);
      // Hangi arabaya uçacağı ve hedef yığın koordinatı
      const toLeft = idx % 2 === 0;
      const pileIdx = Math.floor(idx / 2);
      const tx = (toLeft ? -1.25 : 1.25) + ((pileIdx % 3) - 1) * 0.17;
      const ty = 0.72 + Math.floor(pileIdx / 3) * 0.18;
      const tz = -0.85 + ((pileIdx % 2) - 0.5) * 0.22;
      // Karışık sırayla (tüm raflar 18.20s..22.25s arasında tamamen boşalır!)
      const order = ((idx * 7 + 3) % 36) / 36;
      dyn.panicRolls.push({ mesh: roll, sx: rx, sy, sz: rz, tx, ty, tz, order });
      idx++;
    }
  }

  // "GERÇEK KITLIK!" animasyonlu kırmızı-beyaz damga (24.25s'de kick ile oturur — %100 kadraj içi!)
  const stamp = makeCanvasBoard(2.42, 0.82, 560, 184);
  stamp.ctx.fillStyle = '#c8383e';
  stamp.ctx.beginPath(); stamp.ctx.roundRect(12, 12, 536, 160, 22); stamp.ctx.fill();
  stamp.ctx.strokeStyle = '#fff5d8'; stamp.ctx.lineWidth = 10; stamp.ctx.stroke();
  stamp.ctx.fillStyle = '#ffffff'; stamp.ctx.font = '900 52px "Segoe UI Black", sans-serif';
  stamp.ctx.textAlign = 'center'; stamp.ctx.textBaseline = 'middle';
  stamp.ctx.fillText('GERÇEK KITLIK!', 280, 94);
  stamp.tex.needsUpdate = true;
  stamp.mesh.position.set(0.0, 2.58, -1.75);
  stamp.mesh.rotation.z = -0.06;
  stamp.mesh.scale.setScalar(0.001);
  g.add(stamp.mesh);
  dyn.shortageStamp = stamp.mesh;

  lampFixture(g, -1.8, 4.75, -1.0, { intensity: 6.4, range: 16 });
  lampFixture(g,  1.8, 4.75, -1.0, { intensity: 6.4, range: 16 });
  lampFixture(g,  0.0, 4.85,  1.6, { intensity: 5.0, range: 14 });

  g.add(new THREE.HemisphereLight('#c4e2fa', '#667e90', 1.20));
  const key = new THREE.SpotLight('#ffde9a', 3.6, 25, 0.9, 0.5, 0.4);
  key.position.set(802.4, 5.4, 3.8); key.target.position.set(800, 1.3, -1.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(802.4, 5.4, 3.8) };
}

// ---- SET 6: AYDINLIK PSİKOLOJİ STÜDYOSU — KENDİNİ GERÇEKLEŞTİREN KEHANET (x = 1000)
function buildPsikoloji() {
  const g = new THREE.Group(); g.position.x = 1000;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#d6c6ac', { map: woodTex({ base: '#ba966c', line: '#8e6e4c', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: panelWallTex({ base: '#769eb8', band: '#466a86', trim: '#ecc468', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: panelWallTex({ base: '#6a90aa', band: '#3e607a', trim: '#e0ba60', rep: [4, 1] }) }),
    ceilMat:  mat('#e6eff6'),
  });

  // Arkada büyük Psikoloji Diyagram Panosu (9:16 dikey kadraja %100 sığan tam okunaklı tasarım!)
  const board = makeCanvasBoard(2.75, 1.72, 680, 424);
  board.ctx.fillStyle = '#fbf6ec';
  board.ctx.beginPath(); board.ctx.roundRect(12, 12, 656, 400, 24); board.ctx.fill();
  board.ctx.strokeStyle = '#2a1a2c'; board.ctx.lineWidth = 10; board.ctx.stroke();
  board.ctx.fillStyle = '#243c58'; board.ctx.font = '900 30px "Segoe UI Black", sans-serif';
  board.ctx.textAlign = 'center'; board.ctx.textBaseline = 'middle';
  board.ctx.fillText('KENDİNİ GERÇEKLEŞTİREN KEHANET', 340, 62);
  const steps = [
    { x: 124, t: 'AŞIRI KORKU',  col: '#d45458' },
    { x: 340, t: 'DAVRANIŞ',     col: '#e4a636' },
    { x: 556, t: 'GERÇEK SONUÇ', col: '#3a7cb4' },
  ];
  for (const st of steps) {
    board.ctx.fillStyle = st.col;
    board.ctx.beginPath(); board.ctx.roundRect(st.x - 86, 122, 172, 134, 18); board.ctx.fill();
    board.ctx.strokeStyle = '#2a1a2c'; board.ctx.lineWidth = 6; board.ctx.stroke();
    board.ctx.fillStyle = '#ffffff'; board.ctx.font = '900 22px "Segoe UI Black", sans-serif';
    board.ctx.fillText(st.t, st.x, 189);
  }
  board.ctx.fillStyle = '#2a1a2c'; board.ctx.font = '900 36px sans-serif';
  board.ctx.fillText('→', 232, 189); board.ctx.fillText('→', 448, 189);
  board.ctx.fillStyle = '#485a70'; board.ctx.font = '800 24px "Segoe UI", sans-serif';
  board.ctx.fillText('Korktuğun şeye göre davrandıkça onu yaratırsın', 340, 336);
  board.tex.needsUpdate = true;
  board.mesh.position.set(0.0, 2.48, -2.55);
  g.add(board.mesh);
  dyn.psychBoard = board.mesh;

  // Sol önde dönen 3B Döngü Çemberi (tamamen kadraj içinde!)
  const loopGrp = new THREE.Group();
  loopGrp.position.set(-0.78, 1.56, -1.25);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.038, 12, 32), mat('#ecc258'));
  loopGrp.add(ring);
  const orbCols = ['#e05858', '#f0b644', '#4a8cc8'];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), mat(orbCols[i]));
    orb.position.set(Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0);
    loopGrp.add(orb);
  }
  g.add(loopGrp);
  dyn.cycleRing = loopGrp;

  lampFixture(g, -1.6, 4.65, -0.6, { intensity: 6.2, range: 15 });
  lampFixture(g,  1.6, 4.65, -0.6, { intensity: 6.2, range: 15 });

  g.add(new THREE.HemisphereLight('#b8d8f6', '#5e728a', 1.15));
  const key = new THREE.SpotLight('#ffdc98', 3.4, 24, 0.9, 0.5, 0.4);
  key.position.set(1002.4, 5.2, 3.6); key.target.position.set(1000, 1.3, -1.2);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(1002.4, 5.2, 3.6) };
}

// ---- SET 7: AYDINLIK KAFE — TERK EDİLME KORKUSU & İLİŞKİ AYNASI (x = 1200)
function buildKafe() {
  const g = new THREE.Group(); g.position.x = 1200;
  closedRoom(g, {
    w: 15, h: 5.8, d: 14,
    floorMat: mat('#d6c2a4', { map: woodTex({ base: '#ba9266', line: '#8a6846', rep: [6, 6] }) }),
    wallMat:  mat('#ffffff', { map: panelWallTex({ base: '#84a8be', band: '#4e728c', trim: '#ecc874', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: panelWallTex({ base: '#769ab0', band: '#446680', trim: '#e0bc68', rep: [4, 1] }) }),
    ceilMat:  mat('#eaf0f6'),
  });

  // Güneşli kafe penceresi (mavi gökyüzü, 6cm önde — sıfır flicker)
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.0), new THREE.MeshBasicMaterial({ map: skyWindowTex('#5ea2e8', '#a8d8fa', '#f6f0e4') }));
  winPane.position.set(-1.95, 2.85, -6.88); winPane.layers.set(1); g.add(winPane);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.98, 2.18, 0.08), mat('#f6f0e6'));
  winFrame.position.set(-1.95, 2.85, -6.94); g.add(winFrame);

  // Kafe duvarında sıcak ahşap menü panosu
  const cafeBoard = makeCanvasBoard(2.2, 1.15, 420, 220);
  cafeBoard.ctx.fillStyle = '#2c4258'; cafeBoard.ctx.fillRect(0, 0, 420, 220);
  cafeBoard.ctx.strokeStyle = '#e8c068'; cafeBoard.ctx.lineWidth = 10; cafeBoard.ctx.strokeRect(5, 5, 410, 210);
  cafeBoard.ctx.fillStyle = '#fff5dc'; cafeBoard.ctx.font = '900 38px "Segoe UI Black", sans-serif';
  cafeBoard.ctx.textAlign = 'center'; cafeBoard.ctx.textBaseline = 'middle';
  cafeBoard.ctx.fillText('KAFE', 210, 82);
  cafeBoard.ctx.fillStyle = '#e8c474'; cafeBoard.ctx.font = '700 24px "Segoe UI", sans-serif';
  cafeBoard.ctx.fillText('Sıcak Kahve · Çay', 210, 146);
  cafeBoard.tex.needsUpdate = true;
  cafeBoard.mesh.position.set(2.15, 2.95, -6.85); g.add(cafeBoard.mesh);

  // Yuvarlak 3B Kafe Masası (kompakt yarıçap 0.36, x=-0.45 -> -0.81..-0.09, karakterler tam dış kenarda, sıfır çakışma!) + İki Kafe Sandalyesi
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.07, 20), mat('#a27046'));
  tableTop.position.set(-0.45, 0.84, -1.35); g.add(tableTop);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.82, 12), mat('#464e5a'));
  tableLeg.position.set(-0.45, 0.41, -1.35); g.add(tableLeg);
  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 16), mat('#464e5a'));
  tableBase.position.set(-0.45, 0.025, -1.35); g.add(tableBase);
  for (const cx of [-0.60, -0.30]) {
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.12, 12), mat('#fcf8f0'));
    mug.position.set(cx, 0.94, -1.33); g.add(mug);
  }
  // İki kafe sandalyesi (masanın solunda ve sağında, karakterlerin arkasında)
  for (const [chX, sgn] of [[-1.16, -1], [0.24, 1]]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.06, 0.40), mat('#8a5e3a'));
    seat.position.set(chX, 0.50, -1.56); g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.38), mat('#744c2e'));
    back.position.set(chX + sgn * 0.17, 0.78, -1.56); g.add(back);
    for (const [lx, lz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.50, 8), mat('#464e5a'));
      leg.position.set(chX + lx, 0.25, -1.56 + lz); g.add(leg);
    }
  }

  // Şüphe & Baskı baloncukları ("? ! ?") — sevgiliKadin üzerinde %100 kadraj içinde belirir!
  const doubtBubble = makeCanvasBoard(1.02, 0.54, 300, 160);
  doubtBubble.ctx.fillStyle = '#e05050';
  doubtBubble.ctx.beginPath(); doubtBubble.ctx.roundRect(10, 10, 280, 140, 26); doubtBubble.ctx.fill();
  doubtBubble.ctx.strokeStyle = '#2a1a2c'; doubtBubble.ctx.lineWidth = 10; doubtBubble.ctx.stroke();
  doubtBubble.ctx.fillStyle = '#ffffff'; doubtBubble.ctx.font = '900 66px "Segoe UI Black", sans-serif';
  doubtBubble.ctx.textAlign = 'center'; doubtBubble.ctx.textBaseline = 'middle';
  doubtBubble.ctx.fillText('?  !  ?', 150, 84);
  doubtBubble.tex.needsUpdate = true;
  doubtBubble.mesh.position.set(-0.68, 2.22, -1.32);
  doubtBubble.mesh.scale.setScalar(0.001);
  g.add(doubtBubble.mesh);
  dyn.doubtBubble = doubtBubble.mesh;

  lampFixture(g, -1.5, 4.55, -0.4, { intensity: 6.2, range: 14, shadeCol: '#e2ae52' });
  lampFixture(g,  1.7, 4.55, -0.4, { intensity: 6.0, range: 14, shadeCol: '#e2ae52' });

  g.add(new THREE.HemisphereLight('#bedcf8', '#66788c', 1.15));
  const key = new THREE.SpotLight('#ffde9c', 3.4, 24, 0.9, 0.5, 0.4);
  key.position.set(1202.2, 5.1, 3.6); key.target.position.set(1200, 1.3, -1.1);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  shadows(g);
  return { g, keyPos: V(1202.2, 5.1, 3.6) };
}

// ---- SET 8: AYDINLIK ZİHİN AYNASI & BÜYÜYEN KORKU ODASI (x = 1400) — SORU & ZİHNİN TUZAĞI (41.96..47.52s)
function buildZihinOdasi() {
  const g = new THREE.Group(); g.position.x = 1400;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: checkerFloorTex({ c1: '#e6e4f2', c2: '#cfcce2', line: '#a6a2be', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: panelWallTex({ base: '#6e8cb4', band: '#425c82', trim: '#f4c85c', seam: '#5c789e', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: panelWallTex({ base: '#607ea6', band: '#385074', trim: '#e8bc52', seam: '#506c92', rep: [4, 1] }) }),
    ceilMat:  mat('#e6ecf6'),
  });

  // Arkada büyük altın çerçeveli 3B Zihin Aynası / Düşünce Çerçevesi
  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.85, 2.25, 0.14), mat('#e8be54'));
  mirrorFrame.position.set(0.0, 2.25, -2.65); g.add(mirrorFrame);
  const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.95), mat('#d6e8fa', { emissive: '#223850' }));
  mirrorGlass.position.set(0.0, 2.25, -2.56); g.add(mirrorGlass);

  // Büyüyen 3B Korku Küresi ("korktuğun bir şeyi kendi elinle büyüttün mü?" — ayna çerçevesi içinde, sıfır taşma!)
  const fearGrp = new THREE.Group();
  fearGrp.position.set(-0.46, 1.66, -1.45);
  const fearCore = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), mat('#e05458', { emissive: '#3a1014' }));
  fearGrp.add(fearCore);
  const fearRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.034, 10, 32), mat('#f4c858'));
  fearGrp.add(fearRing1);
  const fearRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.026, 10, 32), mat('#7cc4f8'));
  fearRing2.rotation.x = Math.PI / 3;
  fearGrp.add(fearRing2);
  g.add(fearGrp);
  dyn.fearGrp = fearGrp;
  dyn.fearRing1 = fearRing1;
  dyn.fearRing2 = fearRing2;

  // "ZİHNİN TUZAĞI!" animasyonlu 3B kart ("Çünkü zihnin en büyük tuzağı budur" 44.73s'de oturur, aynanın üst kısmında!)
  const trapBoard = makeCanvasBoard(2.15, 0.68, 520, 168);
  trapBoard.ctx.fillStyle = '#243a58';
  trapBoard.ctx.beginPath(); trapBoard.ctx.roundRect(10, 10, 500, 148, 22); trapBoard.ctx.fill();
  trapBoard.ctx.strokeStyle = '#f4c858'; trapBoard.ctx.lineWidth = 10; trapBoard.ctx.stroke();
  trapBoard.ctx.fillStyle = '#fff5d6'; trapBoard.ctx.font = '900 46px "Segoe UI Black", sans-serif';
  trapBoard.ctx.textAlign = 'center'; trapBoard.ctx.textBaseline = 'middle';
  trapBoard.ctx.fillText('ZİHNİN TUZAĞI', 260, 86);
  trapBoard.tex.needsUpdate = true;
  trapBoard.mesh.position.set(0.05, 2.74, -1.95);
  trapBoard.mesh.scale.setScalar(0.001);
  g.add(trapBoard.mesh);
  dyn.trapBoard = trapBoard.mesh;

  // İki yanda dekoratif 3B altın sütun
  for (const sx of [-2.45, 2.45]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.0, 14), mat('#dce4f2'));
    col.position.set(sx, 3.0, -3.2); g.add(col);
  }

  lampFixture(g, -1.5, 4.75, -0.6, { intensity: 6.4, range: 15, shadeCol: '#e4b852' });
  lampFixture(g,  1.5, 4.75, -0.6, { intensity: 6.4, range: 15, shadeCol: '#e4b852' });

  g.add(new THREE.HemisphereLight('#c4dffb', '#627494', 1.18));
  const key = new THREE.SpotLight('#ffdf9e', 3.5, 24, 0.9, 0.5, 0.4);
  key.position.set(1402.2, 5.2, 3.6); key.target.position.set(1400, 1.3, -1.2);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.5, 4.55, -0.6), V(-0.8, 0.4, -1.2), { r0: 0.25, r1: 1.5, color: '#ffe4a8', strength: 0.13 });
  beam(g, V( 1.5, 4.55, -0.6), V( 0.8, 0.4, -1.2), { r0: 0.25, r1: 1.5, color: '#ffe4a8', strength: 0.13 });

  shadows(g);
  return { g, keyPos: V(1402.2, 5.2, 3.6) };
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
  DUR = ctx.duration || 49.703;

  sets.market      = buildMarket();
  sets.tvStudyo    = buildTvStudyo();
  sets.fabrika     = buildFabrika();
  sets.oturmaOdasi = buildOturmaOdasi();
  sets.panikMarket = buildPanikMarket();
  sets.psikoloji   = buildPsikoloji();
  sets.kafe        = buildKafe();
  sets.zihinOdasi  = buildZihinOdasi();

  for (const st of Object.values(sets)) ctx.scene.add(st.g);
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  // Tüm sahne ve animasyon eşiklerini gerçek ses kelime zamanlarına sabitle!
  T = {
    hem:       W('Hem', 1),          // 2.91s
    y1973:     W("1973'te", 1),      // 4.86s
    sakaYollu: W('şaka', 2),         // 8.82s  ([light chuckle] 8.80..9.75s)
    ulkede:    W('"Ülkede', 2),      // 9.99s  (2. "ülkede"!)
    aslinda:   W('Aslında', 1),      // 12.28s
    fabrika:   W('fabrikalar', 1),   // 14.25s
    ama:       W('Ama', 1),          // 16.09s
    ertesi:    W('Ertesi', 1),       // 18.10s ([rushed] panik 18.10..22.45s)
    raflari:   W('rafları', 1),      // 21.34s
    veVar:     W('Ve', 1),           // 22.45s
    saatler:   W('saatler', 1),      // 23.62s
    bakin:     W('Bakın,', 1),       // 25.67s ([curious] 25.67..31.05s)
    kendini:   W('"kendini', 1),     // 28.73s
    birSey:    W('Bir', 3),          // 31.15s
    tipki:     W('Tıpkı', 1),        // 36.34s ([sighs] 35.88..36.48s)
    surekli:   W('sürekli', 1),      // 38.01s
    karsin:    W('karşındakini', 1), // 39.62s
    senDe:     W('Sen', 1),          // 42.02s
    cunku:     W('Çünkü', 1),        // 44.73s
    veIste:    W('ve', 3),           // 46.79s
    loopEnd:   W("1973'te...", 1),   // 48.15s
  };

  cp = new CamPath([
    // 1. SÜPERMARKET HOOK (0.00..4.82s) — 0.00s REFERANS LOOP KADRAJI!
    { t: 0.00,              pos: [-0.18, 1.56, 5.20],    look: [-0.08, 1.32, -1.10],   fov: 47, creep: 0.22, drift: 0.06 },
    { t: T.hem - 0.08,      pos: [0.36, 1.50, 4.72],     look: [-0.05, 1.28, -0.95],   fov: 46, move: 'glide', dur: 0.95, creep: 0.20 },

    // 2. 1973 CANLI YAYIN TV STÜDYOSU (4.82..12.22s) — masa, sunucu ve maskot %100 kadraj içi!
    { t: T.y1973 - 0.04,    pos: [199.72, 1.66, 5.45],   look: [199.95, 1.38, -1.65],  fov: 48, move: 'whip',  dur: 0.52, creep: 0.16, drift: 0.04 },
    { t: T.ulkede - 0.10,   pos: [200.28, 1.64, 5.10],   look: [199.85, 1.42, -1.60],  fov: 46, move: 'glide', dur: 0.95, creep: 0.16 },

    // 3. 1973 KÂĞIT FABRİKASI & KONVEYÖR BANDI (12.22..16.05s)
    { t: T.aslinda - 0.04,  pos: [399.45, 1.60, 5.30],   look: [400.08, 1.28, -1.45],  fov: 47, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.06 },

    // 4. 1973 AMERİKAN OTURMA ODASI — ŞOK (16.05..18.06s)
    { t: T.ama - 0.04,      pos: [599.85, 1.58, 5.25],   look: [599.95, 1.32, -1.35],  fov: 47, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.04 },

    // 5. KALABALIK SÜPERMARKET KORİDORU — DORUK PANİK (18.06..25.60s)
    { t: T.ertesi - 0.04,   pos: [799.45, 1.62, 5.35],   look: [800.00, 1.32, -1.55],  fov: 48, move: 'whip',  dur: 0.52, creep: 0.22, drift: 0.06 },
    { t: T.veVar - 0.06,    pos: [800.48, 1.68, 5.05],   look: [800.00, 1.48, -1.65],  fov: 47, move: 'glide', dur: 1.05, creep: 0.20 },

    // 6. PSİKOLOJİ STÜDYOSU — "Bakın, mesele..." (25.60..35.80s)
    { t: T.bakin - 0.04,    pos: [999.50, 1.60, 5.25],   look: [1000.00, 1.46, -1.45], fov: 47, move: 'whip',  dur: 0.52, creep: 0.18, drift: 0.05 },
    { t: T.birSey - 0.08,   pos: [1000.46, 1.60, 4.90],  look: [999.96, 1.48, -1.55],  fov: 46, move: 'glide', dur: 1.15, creep: 0.18 },

    // 7. AYDINLIK KAFE — TERK EDİLME KORKUSU & UZAKLAŞMA (35.80..41.96s)
    { t: T.tipki - 0.54,    pos: [1199.55, 1.56, 5.25],  look: [1199.90, 1.36, -1.25], fov: 47, move: 'whip',  dur: 0.52, creep: 0.18, drift: 0.05 },
    { t: T.karsin - 0.08,   pos: [1200.42, 1.56, 4.95],  look: [1200.12, 1.34, -1.20], fov: 46, move: 'glide', dur: 1.05, creep: 0.18 },

    // 8. ZİHİN AYNASI & BÜYÜYEN KORKU ODASI — SORU & ZİHNİN TUZAĞI (41.96..47.52s)
    { t: T.senDe - 0.04,    pos: [1399.58, 1.56, 5.10],  look: [1399.92, 1.42, -1.20], fov: 47, move: 'whip',  dur: 0.52, creep: 0.18, drift: 0.05 },
    { t: T.cunku - 0.06,    pos: [1400.38, 1.54, 4.55],  look: [1400.02, 1.44, -1.15], fov: 45, move: 'glide', dur: 0.95, creep: 0.16 },

    // 9. LOOP DÖNÜŞÜ -> SÜPERMARKET REYONU (0.00s KADRAJI İLE BİREBİR AYNI!)
    { t: T.veIste + 0.82,   pos: [-0.18, 1.56, 5.20],    look: [-0.08, 1.32, -1.10],   fov: 47, move: 'whip',  dur: 0.52, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.20, drift: 0.06 });

  // Darbe sarsıntıları (kick)
  cp.kick(0.06, 0.8);
  cp.kick(T.saatler + 0.65, 1.25); // "gerçeğe dönüştü!" damga anı
  cp.kick(T.cunku + 0.15, 0.65);   // "ZİHNİN TUZAĞI" kartı oturma anı

  // Olaya bağlı SFX işaretleri (audio/mix.py için)
  CUES.length = 0;
  CUES.push(
    { t: 0.04,               type: 'hit',       dur: 0.45 }, // Hook açılış vuruşu
    { t: T.hem - 0.04,       type: 'pop_card',  dur: 0.35 }, // "Hem de sebebi yalnızca bir şaka"
    { t: T.y1973 - 0.34,     type: 'whoosh',    dur: 0.48 }, // Market -> TV Stüdyosu whip
    { t: T.ulkede - 0.05,    type: 'tv_laugh',  dur: 1.20 }, // Stüdyo canlı yayın kahkahası
    { t: T.aslinda - 0.34,   type: 'whoosh',    dur: 0.48 }, // TV Stüdyosu -> Fabrika whip
    { t: T.aslinda + 0.10,   type: 'factory',   dur: 3.40 }, // Tıkır tıkır çalışan üretim bandı
    { t: T.ama - 0.34,       type: 'whoosh',    dur: 0.48 }, // Fabrika -> Oturma Odası whip
    { t: T.ama + 0.10,       type: 'shock',     dur: 0.65 }, // Şakayı ciddiye alma şok tınısı
    { t: T.ertesi - 0.34,    type: 'whoosh',    dur: 0.48 }, // Oturma Odası -> Panik Market whip
    { t: T.ertesi + 0.05,    type: 'panic_run', dur: 4.10 }, // Koşuşturma + sepete rulo dolumu
    { t: T.saatler + 0.62,   type: 'stamp_hit', dur: 0.72 }, // GERÇEK KITLIK damga darbesi!
    { t: T.bakin - 0.34,     type: 'whoosh',    dur: 0.48 }, // Panik Market -> Psikoloji Stüdyosu whip
    { t: T.kendini,          type: 'shimmer',   dur: 0.90 }, // Kendini gerçekleştiren kehanet vurgusu
    { t: T.tipki - 0.84,     type: 'whoosh',    dur: 0.48 }, // Psikoloji -> Kafe whip
    { t: T.surekli,          type: 'pop_card',  dur: 0.42 }, // Şüphe & baskı balonu
    { t: T.karsin + 0.15,    type: 'footsteps', dur: 1.65 }, // Partnerin kalkıp uzaklaşma adımları
    { t: T.senDe - 0.34,     type: 'whoosh',    dur: 0.48 }, // Kafe -> Zihin Aynası Odası whip!
    { t: T.senDe + 0.55,     type: 'pop_card',  dur: 0.45 }, // Büyüyen korku küresi vurgusu
    { t: T.cunku + 0.10,     type: 'shimmer',   dur: 0.85 }, // ZİHNİN TUZAĞI kartı vurgusu
    { t: T.veIste + 0.46,    type: 'whoosh',    dur: 0.48 }, // Zihin Odası -> Market kusursuz loop whip!
  );
}

// ---------------------------------------------------------------- FRAME
function activeSetName(camX) {
  let best = 'market', bestD = 1e9;
  for (const [name, st] of Object.entries(sets)) {
    const d = Math.abs(camX - st.g.position.x);
    if (d < bestD) { bestD = d; best = name; }
  }
  return best;
}

export function frame(t, { cam, env }) {
  const s = cp.apply(cam, t);

  // Vokal efekt haritasına bağlı MİKRO KAMERA YAKLAŞMASI (§4.6 — kesmesiz/zıplamasız!)
  const chuckleK = bell(t, T.sakaYollu - 0.10, T.sakaYollu + 0.95, 0.24); // [light chuckle] 8.80..9.75s
  const curiousK = bell(t, T.bakin - 0.05,     T.bakin + 1.85,     0.32); // [curious] "Bakın, mesele..."
  const sighK    = bell(t, T.tipki - 0.50,     T.tipki + 0.65,     0.25); // [sighs] 35.88..36.48s
  const microZoom = chuckleK * 2.4 + curiousK * 2.1 + sighK * 2.5;
  if (microZoom > 0.01 && s.moving < 0.05) {
    cam.fov = s.fov - microZoom;
    cam.updateProjectionMatrix();
  }

  const active = activeSetName(cam.position.x);
  for (const [name, st] of Object.entries(sets)) st.g.visible = (name === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(env, t, FPS);
  const bk = blinkAt(t, 11, [T.hem, T.sakaYollu, T.bakin, T.tipki, T.senDe], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: 1973 SÜPERMARKET REYONU — HOOK (0.00..4.82s) & LOOP (47.52..49.703s)
  if (active === 'market') {
    // 0.00s ve DUR'da piksel piksel aynı olması için son 0.45s'de açılış pozuna yumuşakça oturur;
    // 'neutral' + yüksek kaş kullanılır ki dudak senkronu (mouth: 0..1) her hecede tam hareket etsin!
    const isLoopReturn = t > 40;
    const settleK = isLoopReturn ? S(clamp((t - (DUR - 0.48)) / 0.42, 0, 1)) : 0;
    const rollWobble = isLoopReturn ? 0 : Math.sin(t * 4.2) * 0.06 * clamp(1 - t / 4.2, 0, 1);
    dyn.loneRoll.position.set(-0.15 + rollWobble, 1.82, -2.36);
    dyn.loneRoll.rotation.z = -rollWobble * 2.2;

    // Arka plandaki 70'ler müşterisi bomboş rafa şaşkın bakıyor
    cast.musteriHook.show();
    cast.musteriHook.place(-1.28, 0.0, -1.62, cam, [1, 1, 1], 0.85, 0);
    cast.musteriHook.castFrom(keyPos);
    cast.musteriHook.draw({
      expr: 'surprised', look: 0.28,
      armL: [28, 62], armR: [24, 58],
      blink: isLoopReturn ? 0 : blinkAt(t, 19, [], FPS),
    });

    // Önde Maskot: 47.52..49.64s arası tam dudak senkronu + son 0.45s'de 0.00s kol pozuna pürüzsüz geçiş!
    cast.mascot.show();
    const mg0 = talkGesture(0.0, 0, 5, [5, 2, 1, 3, 0]);
    const mgLive = talkGesture(isLoopReturn ? (t - 47.4) : t, mouth, 5, [5, 2, 1, 3, 0]);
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
    cast.mascot.place(0.32, 0.0, 0.62, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: (isLoopReturn || t < 2.75) ? 'neutral' : 'smug',
      brow: (isLoopReturn || t < 2.75) ? 0.55 : 0.12,
      look: (isLoopReturn || t < 2.75) ? -0.14 : 0.06,
      ...mg, mouth: (t >= DUR - 0.05) ? 0 : mouth,
      blink: (isLoopReturn && t > DUR - 0.35) ? 0 : bk,
    });
  }

  // ---- SET 2: 1973 CANLI YAYIN TV STÜDYOSU (4.82..12.22s)
  if (active === 'tvStudyo') {
    // ON AIR kırmızı kamera lambası ritmik yanıp söner
    const onPulse = 0.65 + 0.35 * Math.sin(t * 7.0);
    dyn.recLight.material.color.setRGB(2.8 * onPulse, 0.35 * onPulse, 0.30 * onPulse);

    // Sunucu repliği ("Ülkede tuvalet kâğıdı kıtlığı var!" 9.99..11.81s)
    const quoting = t >= T.ulkede - 0.06 && t <= T.ulkede + 1.88;
    const bubPop = t >= T.ulkede ? backOut(clamp((t - T.ulkede) / 0.32, 0, 1)) : 0.001;
    dyn.jokeBubble.scale.setScalar(bubPop);

    cast.sunucu.show();
    cast.sunucu.place(199.45, 0.22, -2.42, cam, [1, 1, 1], 0.88, 0);
    cast.sunucu.castFrom(keyPos);
    cast.sunucu.draw({
      expr: quoting ? 'laugh' : 'grin',
      look: 0.24,
      mouth: quoting ? mouth : 0,
      armL: [24 + Math.sin(t * 4.5) * 14, 62],
      armR: [28 - Math.sin(t * 4.5) * 14, 68],
      lean: quoting ? 4 : 1,
      laughMarks: quoting ? 1 : 0,
      blink: blinkAt(t, 23, [T.ulkede], FPS),
    });

    // Maskot sağ önde anlatıcı — [light chuckle] 8.80..9.75s anında gülme ifadesi!
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 9, [2, 1, 5, 3, 0]);
    cast.mascot.place(200.38, 0.0, 0.65, cam, [1, 1, 1], 0.82, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: chuckleK > 0.22 ? 'laugh' : (quoting ? 'smile' : 'neutral'),
      look: -0.18,
      ...mg, mouth: quoting ? 0 : mouth, blink: bk,
    });
  }

  // ---- SET 3: 1973 KÂĞIT FABRİKASI & KONVEYÖR BANDI (12.22..16.05s)
  if (active === 'fabrika') {
    // 14 beyaz rulo konveyör bandı üzerinde kesintisiz sola->sağa akar!
    for (let i = 0; i < dyn.beltRolls.length; i++) {
      const r = dyn.beltRolls[i];
      const u = ((i / dyn.beltRolls.length) + t * 0.22) % 1.0;
      r.position.x = mix(-3.1, 3.2, u);
      r.rotation.y = t * 1.4 + i;
    }

    // İşçi 1 (Kadın — sol arkada banttan rulo kontrol ediyor)
    const w1 = Math.sin(t * 6.2);
    cast.isciKadin.show();
    cast.isciKadin.place(399.05, 0.0, -2.18, cam, [1, 1, 1], 0.85, 0);
    cast.isciKadin.castFrom(keyPos);
    cast.isciKadin.draw({
      expr: 'smile', look: 0.26,
      armL: [22 + w1 * 16, 52], armR: [26 - w1 * 16, 58],
      lean: w1 * 3,
      blink: blinkAt(t, 31, [], FPS),
    });

    // İşçi 2 (Erkek — sağ arkada ruloları kutuluyor)
    const w2 = Math.sin(t * 5.6 + 1.4);
    cast.isciErkek.show();
    cast.isciErkek.place(401.10, 0.0, -2.15, cam, [1, 1, 1], 0.86, 0);
    cast.isciErkek.castFrom(keyPos);
    cast.isciErkek.draw({
      expr: 'proud', look: -0.24,
      armL: [24 - w2 * 18, 56], armR: [28 + w2 * 18, 60],
      lean: -w2 * 3,
      blink: blinkAt(t, 37, [], FPS),
    });

    // Maskot ön solda rahat/emin anlatıyor
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 13, [1, 2, 0, 5, 3]);
    cast.mascot.place(399.62, 0.0, 0.65, cam, [1, 1, 1], 0.82, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'smile', look: 0.16,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 4: 1973 AMERİKAN OTURMA ODASI — ŞOK & PANİK TETİĞİ (16.05..18.06s)
  if (active === 'oturmaOdasi') {
    const shockU = S(clamp((t - T.ama - 0.15) / 0.55, 0, 1));
    dyn.shockBoard.scale.setScalar(backOut(shockU));
    dyn.shockBoard.position.y = 2.48 + Math.sin(t * 14) * 0.04 * shockU;

    // Evli çift koltuğun önünde durup TV'ye bakarken şokla sıçrar! (ikisi de maskotun solunda, %100 görünür)
    const jump = Math.sin(shockU * Math.PI) * 0.14;
    cast.izleyiciErkek.show();
    cast.izleyiciErkek.place(599.56, jump, -1.72, cam, [1, 1, 1], 0.84, 0);
    cast.izleyiciErkek.castFrom(keyPos);
    cast.izleyiciErkek.draw({
      expr: shockU > 0.35 ? 'surprised' : 'worried', look: -0.32,
      free: true,
      armL: [mix(18, 128, shockU), mix(20, 35, shockU)],
      armR: [mix(18, 122, shockU), mix(20, 30, shockU)],
      sweat: shockU,
      blink: blinkAt(t, 41, [T.ama + 0.25], FPS),
    });

    cast.izleyiciKadin.show();
    cast.izleyiciKadin.place(600.12, jump * 0.85, -1.76, cam, [1, 1, 1], 0.83, 0);
    cast.izleyiciKadin.castFrom(keyPos);
    cast.izleyiciKadin.draw({
      expr: 'surprised', look: -0.34,
      free: true,
      armL: [mix(16, 118, shockU), mix(24, 42, shockU)],
      armR: [mix(16, 132, shockU), mix(24, 38, shockU)],
      sweat: shockU,
      blink: blinkAt(t, 43, [T.ama + 0.20], FPS),
    });

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 15, [5, 3, 1, 2]);
    cast.mascot.place(600.50, 0.0, 0.68, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'neutral', brow: 0.62, look: -0.22,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 5: KALABALIK SÜPERMARKET KORİDORU — DORUK PANİK HÜCUMU (18.06..25.60s)
  if (active === 'panikMarket') {
    // 36 rulo 18.20s..22.25s arasında karışık sırayla kavis çizerek arabalara uçar!
    for (const r of dyn.panicRolls) {
      const tStart = T.ertesi + 0.12 + r.order * 3.45;
      const u = clamp((t - tStart) / 0.55, 0, 1);
      const e = S(u);
      const arcY = Math.sin(u * Math.PI) * 0.65;
      r.mesh.position.set(
        mix(r.sx, r.tx, e),
        mix(r.sy, r.ty, e) + arcY,
        mix(r.sz, r.tz, e)
      );
      r.mesh.rotation.z = e * Math.PI * 1.5 * (r.tx > 0 ? -1 : 1);
    }

    // "GERÇEK KITLIK!" damgası 24.25s'de oturur
    const stPop = t >= T.saatler + 0.60 ? backOut(clamp((t - (T.saatler + 0.60)) / 0.34, 0, 1)) : 0.001;
    dyn.shortageStamp.scale.setScalar(stPop);

    const panicActive = t < T.veVar + 0.3;
    const rushU = clamp((t - T.ertesi) / 4.2, 0, 1);

    // 4 farklı müşteri, farklı hızlarda koşup yan düzlemde kollarını savurarak rulo topluyor (§4.3 & §4.6)!
    const shoppers = [
      { key: 'musteri1', x0: -2.15, x1: -1.15, z: -1.85, spd: 9.2, phase: 0.0, dir: 0.30, sc: 0.84 },
      { key: 'musteri2', x0:  2.20, x1:  1.10, z: -1.92, spd: 8.4, phase: 1.7, dir: -0.30, sc: 0.86 },
      { key: 'musteri3', x0: -1.55, x1: -0.45, z: -2.12, spd: 10.1, phase: 3.1, dir: 0.24, sc: 0.83 },
      { key: 'musteri4', x0:  1.65, x1:  0.48, z: -2.08, spd: 8.9, phase: 4.5, dir: -0.24, sc: 0.85 },
    ];
    for (let i = 0; i < shoppers.length; i++) {
      const sh = shoppers[i];
      const step = Math.sin(t * sh.spd + sh.phase) * (panicActive ? 1 : 0.15);
      const px = 800 + mix(sh.x0, sh.x1, S(clamp(rushU * 1.25 - i * 0.06, 0, 1))) + Math.sin(t * 2.8 + sh.phase) * 0.24 * (panicActive ? 1 : 0);
      const hop = panicActive ? Math.abs(step) * 0.065 : 0;
      cast[sh.key].show();
      cast[sh.key].place(px, hop, sh.z, cam, [1, 1, 1], sh.sc, 0);
      cast[sh.key].castFrom(keyPos);
      cast[sh.key].draw({
        expr: panicActive ? 'worried' : 'surprised',
        look: sh.dir,
        free: true,
        armL: panicActive ? [86 + step * 48, 32 + step * 24] : [22, 48],
        armR: panicActive ? [94 - step * 48, 36 - step * 24] : [26, 52],
        legs: { L: [22 * step, 22 * Math.max(0, step)], R: [-22 * step, 22 * Math.max(0, -step)] },
        lean: step * 7,
        sweat: panicActive ? 0.9 : 0.3,
        blink: blinkAt(t, 50 + i * 7, [], FPS),
      });
    }

    // Maskot ön sağda enerjik/şaşkın anlatıcı (mouth 0..1 serbest!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 19, [5, 1, 3, 2, 0]);
    cast.mascot.place(800.44, 0.0, 0.68, cam, [1, 1, 1], 0.81, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t < T.veVar ? 'worried' : 'neutral',
      brow: t < T.veVar ? 0.20 : 0.60,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 6: PSİKOLOJİ STÜDYOSU — "Bakın, mesele..." (25.60..35.80s)
  if (active === 'psikoloji') {
    dyn.cycleRing.rotation.z = -t * 1.15;
    dyn.cycleRing.rotation.y = Math.sin(t * 1.2) * 0.28;
    const growU = S(clamp((t - T.kendini) / 0.85, 0, 1));
    dyn.cycleRing.scale.setScalar(mix(0.75, 1.18, growU));

    const bPop = t >= T.kendini ? 0.96 + 0.06 * backOut(clamp((t - T.kendini) / 0.42, 0, 1)) : 0.96;
    dyn.psychBoard.scale.setScalar(bPop);

    cast.psikolog.show();
    cast.psikolog.place(1000.92, 0.0, -1.25, cam, [1, 1, 1], 0.86, 0);
    cast.psikolog.castFrom(keyPos);
    cast.psikolog.draw({
      expr: t > T.birSey ? 'focused' : 'smile', look: -0.26,
      armL: [26 + Math.sin(t * 2.5) * 8, 66], armR: [-10, -86],
      propR: 'clipboard',
      blink: blinkAt(t, 71, [], FPS),
    });

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 23, [1, 2, 5, 3, 4, 0]);
    cast.mascot.place(999.96, 0.0, 0.56, cam, [1, 1, 1], 0.83, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: curiousK > 0.25 ? 'smug' : (t > T.birSey ? 'focused' : 'neutral'),
      brow: curiousK > 0.25 ? 0.35 : 0,
      look: t > T.birSey ? 0.14 : -0.06,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 7: AYDINLIK KAFE — TERK EDİLME KORKUSU & UZAKLAŞMA (35.80..41.96s)
  if (active === 'kafe') {
    const doubtIn  = t >= T.surekli ? backOut(clamp((t - T.surekli) / 0.35, 0, 1)) : 0.001;
    dyn.doubtBubble.scale.setScalar(Math.max(0.001, doubtIn));
    dyn.doubtBubble.position.y = 2.22 + Math.sin(t * 5.2) * 0.04;

    // Sol tarafta sevgiliKadin: masanın SOL dış kenarında (x=-1.08, masa -0.81..-0.09 -> SIFIR çakışma!)
    const press = t >= T.surekli ? 1 : 0;
    cast.sevgiliKadin.show();
    cast.sevgiliKadin.place(1198.92, 0.0, -1.35, cam, [1, 1, 1], 0.84, 0);
    cast.sevgiliKadin.castFrom(keyPos);
    cast.sevgiliKadin.draw({
      expr: press ? 'angry' : 'worried', look: 0.30,
      armL: [-10, -86],
      armR: press ? [34 + Math.sin(t * 8.0) * 10, 70] : [20, 56],
      lean: press ? 4 : 1,
      sweat: 0.6,
      blink: blinkAt(t, 79, [T.surekli], FPS),
    });

    // Sağda sevgiliErkek: masanın SAĞ dış kenarında (x=+0.18 -> SIFIR çakışma, maskotun solunda 100% görünür!), yürüyerek uzaklaşır!
    const walkU = S(clamp((t - T.karsin) / 2.15, 0, 1));
    const walking = t > T.karsin && t < T.karsin + 2.15;
    const wStep = Math.sin(t * 8.4) * (walking ? 1 : 0);
    const ex = mix(1200.18, 1201.55, walkU);
    const ez = mix(-1.35, -1.88, walkU);
    cast.sevgiliErkek.show();
    cast.sevgiliErkek.place(ex, Math.abs(wStep) * 0.04, ez, cam, [1, 1, 1], 0.84, 0);
    cast.sevgiliErkek.castFrom(keyPos);
    cast.sevgiliErkek.draw({
      expr: walkU > 0.25 ? 'angry' : 'worried',
      look: walkU > 0.25 ? 0.32 : -0.28,
      armL: [18 + wStep * 18, -42], armR: [18 - wStep * 18, -42],
      legs: { L: [20 * wStep, 18 * Math.max(0, wStep)], R: [-20 * wStep, 18 * Math.max(0, -wStep)] },
      blink: blinkAt(t, 83, [T.karsin], FPS),
    });

    // Maskot ön sağda — [sighs] 35.88..36.48s iç çekme
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 29, [2, 1, 4, 3, 5, 0], { sigh: sighK });
    cast.mascot.place(1200.56, 0.0, 0.68, cam, [1, 1, 1], 0.79, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.22 ? 'worried' : 'neutral',
      lid: sighK > 0.22 ? 0.36 : 0,
      look: -0.16,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 8: AYDINLIK ZİHİN AYNASI & BÜYÜYEN KORKU ODASI (41.96..47.52s)
  if (active === 'zihinOdasi') {
    // Korku küresi "korktuğun bir şeyi kendi elinle büyüttün mü?" boyunca gözle görülür şekilde şişip büyür!
    const growK = S(clamp((t - T.senDe - 0.35) / 2.45, 0, 1));
    const pulse = 1 + 0.04 * Math.sin(t * 6.5);
    dyn.fearGrp.scale.setScalar(mix(0.34, 0.92, growK) * pulse);
    dyn.fearRing1.rotation.z = t * 1.4;
    dyn.fearRing1.rotation.y = Math.sin(t * 1.1) * 0.45;
    dyn.fearRing2.rotation.z = -t * 1.8;
    dyn.fearRing2.rotation.y = t * 0.9;

    // "ZİHNİN TUZAĞI" kartı 44.73s ("Çünkü zihnin en büyük tuzağı budur") anında pop ile oturur!
    const trapPop = t >= T.cunku + 0.08 ? backOut(clamp((t - (T.cunku + 0.08)) / 0.36, 0, 1)) : 0.001;
    dyn.trapBoard.scale.setScalar(trapPop);

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 33, [1, 5, 2, 3, 4, 0]);
    cast.mascot.place(1400.28, 0.0, 0.56, cam, [1, 1, 1], 0.83, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t < T.cunku ? 'smug' : 'focused',
      brow: t < T.cunku ? 0.38 : 0.15,
      look: t < T.cunku ? 0.0 : -0.12,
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
  pill(g, '1973 TUVALET KÂĞIDI PANİĞİ', width / 2, topY, width, ent(0.12, 0.26), ext(4.45), {
    bg: 'rgba(20, 42, 62, 0.90)', accent: '#f2c454', size: 36,
  });
  pill(g, 'ABD · ARALIK 1973', width / 2, topY, width, ent(5.15), ext(11.95), { accent: '#f2c454', size: 32 });
  pill(g, 'ÜRETİM TAM GAZ', width / 2, topY, width, ent(12.55), ext(15.80), { accent: '#68c2a8', size: 32 });
  pill(g, 'PANİK ALIMI', width / 2, topY, width, ent(18.40), ext(25.25), { accent: '#e8685c', size: 32 });
  pill(g, 'PSİKOLOJİK DÖNGÜ', width / 2, topY, width, ent(26.05), ext(35.40), { accent: '#f2c454', size: 32 });
  pill(g, 'GÜNLÜK HAYATTA', width / 2, topY, width, ent(36.40), ext(41.65), { accent: '#e88268', size: 30 });
  pill(g, 'KENDİNE SOR', width / 2, topY, width, ent(42.25), ext(44.65), { accent: '#f4c858', size: 32 });

  // Kapanış CTA metni: son 3 sn içinde hafif ve kısa; son kareye girmeden temizce sönümlenir (§3 & §7.1)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.35, 0.35), ext(DUR - 0.35, 0.28), {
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
