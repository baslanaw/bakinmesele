// semmelweis-refleksi — 1847 El Yıkama Skandalı & Semmelweis Refleksi
// MASTER-KURALLAR.md tam uyumlu:
//   - 7 yepyeni, aydınlık ve 360° tam kapalı 3B mekan (whip pan & reverse whip-in'de sıfır siyah boşluk)
//   - Sabit anlatıcı maskot (MASCOT_LOOK) + vokal efekt senkronlu mimik/jest & mikro kamera yaklaşması
//   - 1847 Viyana dönemine uygun çeşitli kadın/erkek karakter kadrosu (Semmelweis, ebe, anne, baş profesör, doktorlar, modern karakter)
//   - Eklem eklem yürüyüş, el yıkama, canlı %18 -> %1 grafik çakılması, alaycı amfi repliği, ego kalkanından seken kanıt animasyonu
//   - 0.00s açılış karesi ile DUR son karesi piksel piksel aynı (kusursuz loop)
import * as THREE from 'three';
import { woodTex } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'semmelweis-refleksi';
export const FPS = 30;
export let DUR = 47.80;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bell = (t, a, b, r = 0.22) => clamp((t - a) / r, 0, 1) * clamp((b - t) / r, 0, 1);
const V = (...a) => new THREE.Vector3(...a);

// ---------------------------------------------------------------- ÖZGÜN 1847 VİYANA & PSİKOLOJİ DOKULARI
function viennaTileFloorTex({ c1 = '#e8eee8', c2 = '#c5d8d4', line = '#96b2ae', rep = [7, 7] } = {}) {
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

function hospitalWallTex({ upper = '#dce8e4', dado = '#6d9a98', trim = '#e4be6a', panel = '#c4d8d4', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  // 19. yüzyıl Viyana hastane duvar çıta panelleri
  g.strokeStyle = panel; g.lineWidth = 4;
  for (let x = 24; x < 512; x += 128) g.strokeRect(x, 34, 96, 250);
  // Alt fayans/boya dado + altın şerit
  g.fillStyle = trim; g.fillRect(0, 314, 512, 16);
  g.fillStyle = dado; g.fillRect(0, 330, 512, 182);
  g.strokeStyle = 'rgba(30,52,58,0.22)'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x, 512); g.stroke(); }
  for (let y = 376; y < 512; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function stoneLabWallTex({ base = '#7f9cb0', mortar = '#627e92', dado = '#4a687c', trim = '#d6b468', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = mortar; g.lineWidth = 3;
  for (let row = 0; row < 6; row++) {
    const y = row * 56;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    const off = (row % 2) * 64;
    for (let x = off; x < 512; x += 128) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 56); g.stroke();
    }
  }
  g.fillStyle = trim; g.fillRect(0, 336, 512, 12);
  g.fillStyle = dado; g.fillRect(0, 348, 512, 164);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function academyWallTex({ upper = '#5a7898', panel = '#425d7a', wood = '#8b5e3c', trim = '#e8be5e', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = upper; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = panel; g.lineWidth = 5;
  for (let x = 20; x < 512; x += 128) {
    g.strokeRect(x, 36, 98, 250);
    g.strokeStyle = trim; g.lineWidth = 2;
    g.strokeRect(x + 8, 44, 82, 234);
    g.strokeStyle = panel; g.lineWidth = 5;
  }
  g.fillStyle = trim; g.fillRect(0, 314, 512, 12);
  g.fillStyle = wood; g.fillRect(0, 326, 512, 186);
  g.strokeStyle = '#624026'; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 326); g.lineTo(x, 512); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function psychWallTex({ base = '#6f8eb4', band = '#466286', trim = '#f0c45c', seam = '#5a789c', rep = [4, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = seam; g.lineWidth = 3;
  for (let x = 28; x < 512; x += 128) {
    g.strokeRect(x, 36, 92, 260);
    g.beginPath(); g.arc(x + 46, 166, 24, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = trim; g.fillRect(0, 342, 512, 12);
  g.fillStyle = band; g.fillRect(0, 354, 512, 158);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function viennaWindowTex(topCol = '#66a8e8', midCol = '#aad8fb', botCol = '#f6f0de') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, topCol); gr.addColorStop(0.58, midCol); gr.addColorStop(1.0, botCol);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // Yumuşak bulutlar
  g.fillStyle = 'rgba(255,255,255,0.82)';
  for (const [cx, cy, rx, ry] of [[120, 110, 72, 24], [340, 88, 86, 28], [410, 178, 60, 22]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  // 1847 Viyana silueti (barok çatı ve kubbeler — jenerik, özgün)
  g.fillStyle = '#7e9cb6';
  for (let i = 0; i < 6; i++) {
    const x = i * 86;
    const h = 95 + (i % 3) * 32;
    g.fillRect(x + 4, 512 - h, 78, h);
    g.beginPath(); g.moveTo(x, 512 - h); g.lineTo(x + 43, 512 - h - 26); g.lineTo(x + 86, 512 - h); g.closePath(); g.fill();
  }
  // Pencere ahşap bölme kafesi
  g.strokeStyle = '#ece6d8'; g.lineWidth = 14;
  g.beginPath();
  g.moveTo(256, 0); g.lineTo(256, 512);
  g.moveTo(0, 180); g.lineTo(512, 180);
  g.moveTo(0, 355); g.lineTo(512, 355);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- KARAKTERLER (§4.2 & §4.7 — YEPYENİ 1847 VİYANA KADROSU)
export const LOOK = {
  mascot: MASCOT_LOOK,

  // 1. Doktor Ignaz Semmelweis (1847 koyu arduvaz-lacivert hekim redingotu, ince bıyık, koyu kahve kısa saç, bordo kravat)
  semmelweis: {
    body: 'coat', cloth: '#384c68', clothDark: '#223044', sleeve: '#384c68', shirt: '#fcfaf4',
    tie: '#9e3840', buttons: '#d8b45a', pocket: true, hose: '#2b394e',
    hairStyle: 'short', hairColor: '#3a2820', mustache: '#322018',
    shoe: '#201a1c', height: 1.69, headW: 266, headH: 248, neutralShadow: true,
  },

  // 2. 1847 Viyana Baş Profesörü (bordo-mürdüm kadife frak, papyon, uzun gümüş sakal, gözlük, altın zincir)
  profesor: {
    body: 'coat', cloth: '#7c3648', clothDark: '#52202e', sleeve: '#7c3648', shirt: '#ffffff',
    bowtie: '#22283c', buttons: '#e6c058', pocket: true, hose: '#342834',
    hairStyle: 'short', hairColor: '#b0b4be', beard: '#a6aab4', beardLen: 0.56, glasses: '#262028',
    acc: ['chain'],
    shoe: '#201a1e', height: 1.71, headW: 270, headH: 250, neutralShadow: true,
  },

  // 3. Kibirli 1847 Doktoru 1 (zeytin-yeşil 19. yy redingot, kıvırcık saç, kalın bıyık, gözlük, bere/şapka yok net kaş)
  doktorKibir1: {
    body: 'coat', cloth: '#4a6856', clothDark: '#2e4438', sleeve: '#4a6856', shirt: '#faf6ec',
    tie: '#c88c38', buttons: '#d6b458', pocket: true, hose: '#32423a',
    hairStyle: 'curly', hairColor: '#483424', mustache: '#3e2c1e', glasses: '#241e26',
    shoe: '#241e1c', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 4. Kibirli 1847 Doktoru 2 (sıcak hardal-kahve redingot, kumral saç, kısa sakal, lacivert papyon)
  doktorKibir2: {
    body: 'coat', cloth: '#94744e', clothDark: '#664e32', sleeve: '#94744e', shirt: '#ffffff',
    bowtie: '#2c4468', buttons: '#3e2e1e', pocket: true, hose: '#4c3e30',
    hairStyle: 'short', hairColor: '#7a5c3c', beard: '#6c5034', beardLen: 0.34,
    shoe: '#261e1a', height: 1.67, headW: 262, headH: 246, neutralShadow: true,
  },

  // 5. 1847 Kadın Ebe (İkinci Klinik — adaçayı yeşili elbise, beyaz dantel yaka/önlük, beyaz ebe başlığı 'coif', uzun saç)
  ebeKadin: {
    body: 'dress', cloth: '#4c8e7c', clothDark: '#2e6052', bodice: '#3a7464', chemise: '#ffffff',
    sleeve: '#4c8e7c', hem: '#f2e8d0',
    hat: 'coif', hatColor: '#f8f6f0',
    hairStyle: 'bun', hairColor: '#4a3226',
    lashes: true, blush: true, earring: '#f0ca68', acc: ['shawl'], shawl: '#e8eee8',
    shoe: '#2e2420', height: 1.60, headW: 256, headH: 242, neutralShadow: true,
  },

  // 6. 1847 Yeni Anne (Ebeler Kliniği — sıcak şeftali-mercan elbise, örgülü saç, kurdele, inci kolye)
  anneKadin: {
    body: 'dress', cloth: '#df8a62', clothDark: '#a65c3c', bodice: '#c6724c', chemise: '#fcf4e6',
    sleeve: '#df8a62', hem: '#f2ce72',
    hairStyle: 'braid', hairColor: '#6c422c', ribbon: '#f0ca68',
    lashes: true, blush: true, earring: '#f4d270', acc: ['necklace'], beadColor: '#fff6e0',
    shoe: '#3a2620', height: 1.58, headW: 254, headH: 240, neutralShadow: true,
  },

  // 7. Otopsi Doktoru 1 (çelik-mavi çizgili 1847 hekim ceketi, kızıl-kahve kıvırcık saç, bıyık)
  doktorOtopsi1: {
    body: 'coat', cloth: '#547494', clothDark: '#364e66', sleeve: '#547494', pattern: 'stripes',
    shirt: '#f4f6fa', tie: '#323e4e', buttons: '#263646', hose: '#324456',
    hairStyle: 'curly', hairColor: '#7a3e28', mustache: '#683420',
    shoe: '#222026', height: 1.68, headW: 264, headH: 246, neutralShadow: true,
  },

  // 8. Otopsi Doktoru 2 (koyu petrol-yeşil ceket, kısa koyu saç, gözlük)
  doktorOtopsi2: {
    body: 'coat', cloth: '#386870', clothDark: '#22444a', sleeve: '#386870',
    shirt: '#faf8f2', tie: '#8c3e44', buttons: '#20383c', hose: '#283c42',
    hairStyle: 'short', hairColor: '#2c2420', glasses: '#221e26',
    shoe: '#201e24', height: 1.67, headW: 262, headH: 246, neutralShadow: true,
  },

  // 9. Modern Günlük Kişi (Psikoloji Stüdyosu — sıcak safran-hardal elbise, uzun koyu saç, şal, küpe)
  modernKisi: {
    body: 'dress', cloth: '#d89a42', clothDark: '#9e6c24', bodice: '#be822e', chemise: '#fcf6ea',
    sleeve: '#d89a42', hem: '#3e5c7c',
    hairStyle: 'long', hairColor: '#2a2024',
    lashes: true, blush: true, earring: '#f4d268', acc: ['necklace'], beadColor: '#faf2dc',
    shoe: '#2e2426', height: 1.61, headW: 256, headH: 242, neutralShadow: true,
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

// 1847 Viyana Kemerli Pencere (duvardan 8 cm önde, sıfır flicker!)
function addArchedWindow(g, x, y, z, { w = 1.65, h = 2.55, rotY = 0, tex } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const frameM = mat('#e8dfc8');
  const sillM = mat('#d6ccb4');
  // Dış kasa
  const outer = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.20, 0.14), frameM);
  grp.add(outer);
  // Pencere camı (arkada Viyana manzarası, unlit parlak!)
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex || viennaWindowTex() })
  );
  glass.position.z = 0.085;
  glass.layers.set(1);
  grp.add(glass);
  // Denizlik
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.10, 0.24), sillM);
  sill.position.set(0, -h / 2 - 0.12, 0.05);
  grp.add(sill);
  g.add(grp);
  return grp;
}

// 3B 1847 Porselen Lavabo + Pirinç Musluk + Klorlu Çözelti Sürahisi
function makeWashBasin(x, z, { scale = 1.0, showJug = true } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  const wood = mat('#8a5e3a');
  const porc = new THREE.MeshLambertMaterial({ color: '#f8fafc', emissive: '#222a30' });
  const brass = mat('#e2b64c');
  const water = new THREE.MeshLambertMaterial({ color: '#68d4e8', emissive: '#184452' });
  // Ahşap sehpa
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 0.72), wood);
  top.position.y = 0.88; grp.add(top);
  for (const lx of [-0.48, 0.48]) {
    for (const lz of [-0.26, 0.26]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.88, 10), wood);
      leg.position.set(lx, 0.44, lz); grp.add(leg);
    }
  }
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 0.58), wood);
  shelf.position.y = 0.26; grp.add(shelf);
  // Beyaz porselen leğen/lavabo
  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.24, 0.22, 20), porc);
  basinOuter.position.set(-0.10, 1.01, 0.0); grp.add(basinOuter);
  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 10, 24), porc);
  basinRim.rotation.x = Math.PI / 2; basinRim.position.set(-0.10, 1.12, 0.0); grp.add(basinRim);
  const waterDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.02, 20), water);
  waterDisc.position.set(-0.10, 1.09, 0.0); grp.add(waterDisc);
  // Pirinç musluk / kavisli boru
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 10), brass);
  pipe.position.set(-0.10, 1.18, -0.26); grp.add(pipe);
  const spout = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.22), brass);
  spout.position.set(-0.10, 1.32, -0.16); grp.add(spout);
  // Cam klorlu kireç sürahisi + parlak etiket
  if (showJug) {
    const jugMat = new THREE.MeshLambertMaterial({ color: '#9ee8f6', emissive: '#1e4e5c' });
    const jugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 16), jugMat);
    jugBody.position.set(0.38, 1.10, 0.02); grp.add(jugBody);
    const jugNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.14, 14), jugMat);
    jugNeck.position.set(0.38, 1.33, 0.02); grp.add(jugNeck);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.06, 12), mat('#c89c5a'));
    cork.position.set(0.38, 1.41, 0.02); grp.add(cork);
    // Etiket bandı (klor şişesi yüzeyine oturtulmuş)
    const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.138, 0.12, 16), new THREE.MeshBasicMaterial({ color: '#fff8e2' }));
    lbl.position.set(0.38, 1.10, 0.02); grp.add(lbl);
  }
  // Beyaz havlu
  const towel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.05), mat('#f4f2ec'));
  towel.position.set(-0.62, 0.68, 0.02); grp.add(towel);
  grp.scale.setScalar(scale);
  return grp;
}

// ---------------------------------------------------------------- SAHNELER (7 AYDINLIK, 360° TAM KAPALI 3B MEKAN)
const sets = {};
const cast = {};
const dyn = {};
let cp, C, W;

// ---- SET 1: 1847 VİYANA GENEL HASTANESİ AYDINLIK KORİDOR (x = 0) — HOOK & KUSURSUZ LOOP!
function buildHastaneKoridor() {
  const g = new THREE.Group(); g.position.x = 0;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: viennaTileFloorTex({ c1: '#eef2ec', c2: '#cde0da', line: '#9eb8b2', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: hospitalWallTex({ upper: '#dcebe6', dado: '#5f8f92', trim: '#e6c064', panel: '#bdd4ce', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: hospitalWallTex({ upper: '#cedfd9', dado: '#527e82', trim: '#d8b45c', panel: '#afc8c2', rep: [4, 1] }) }),
    ceilMat:  mat('#eef2ee'),
  });

  // Arkada 2 yüksek kemerli Viyana hastane penceresi
  const wTex = viennaWindowTex();
  addArchedWindow(g, -2.0, 2.75, -6.88, { w: 1.75, h: 2.65, tex: wTex });
  addArchedWindow(g,  2.0, 2.75, -6.88, { w: 1.75, h: 2.65, tex: wTex });

  // Sol ve sağ kemer sütunları (Viyana koridor derinliği)
  for (const sx of [-3.4, 3.4]) {
    for (const sz of [-4.2, -1.6]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.2, 0.42), mat('#e8ece6'));
      col.position.set(sx, 3.1, sz); g.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.56), mat('#e2bc62'));
      cap.position.set(sx, 5.4, sz); g.add(cap);
    }
  }

  // Ön-orta solda 1847 Porselen El Yıkama Lavabosu + Klorlu Sürahi (hikâyenin ana nesnesi, 0.00s'de kadrajda!)
  const basin = makeWashBasin(-0.42, -1.55, { scale: 1.08, showJug: true });
  g.add(basin);
  dyn.hookBasin = basin;

  // Lavabonun üstünde küçük parlayan su damlacıkları (hareketli, loop'ta sıfırlanır)
  const drops = [];
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#9cf0ff' })
    );
    d.layers.set(1);
    d.position.set(-0.52 + (i % 3 - 1) * 0.11, 1.32 + i * 0.06, -1.55);
    g.add(d);
    drops.push(d);
  }
  dyn.hookDrops = drops;

  // Duvarda "EL YIKAYIN!" ahşap çerçeveli hastane bildirisi (arka duvarda değil, ortada okunaklı!)
  const notice = makeCanvasBoard(1.70, 0.88, 512, 264);
  notice.ctx.fillStyle = '#faf2dc';
  notice.ctx.beginPath(); notice.ctx.roundRect(8, 8, 496, 248, 16); notice.ctx.fill();
  notice.ctx.strokeStyle = '#6c482c'; notice.ctx.lineWidth = 14; notice.ctx.stroke();
  notice.ctx.fillStyle = '#20485c'; notice.ctx.font = '900 48px "Segoe UI Black", sans-serif';
  notice.ctx.textAlign = 'center'; notice.ctx.textBaseline = 'middle';
  notice.ctx.fillText('VİYANA 1847', 256, 78);
  notice.ctx.fillStyle = '#c44242'; notice.ctx.font = '900 54px "Segoe UI Black", sans-serif';
  notice.ctx.fillText('EL YIKAYIN!', 256, 168);
  notice.tex.needsUpdate = true;
  notice.mesh.position.set(-0.22, 2.52, -2.55);
  g.add(notice.mesh);
  dyn.hookNotice = notice.mesh;

  lampFixture(g, -1.5, 4.80, -0.8, { intensity: 6.4, range: 16, shadeCol: '#e0b450' });
  lampFixture(g,  1.5, 4.80, -0.8, { intensity: 6.4, range: 16, shadeCol: '#e0b450' });

  g.add(new THREE.HemisphereLight('#c8e4fa', '#667a8c', 1.24));
  const key = new THREE.SpotLight('#ffdfa0', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(2.4, 5.2, 3.8); key.target.position.set(0, 1.2, -1.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.5, 4.6, -0.8), V(-0.6, 0.5, -1.5), { r0: 0.26, r1: 1.5, color: '#ffe8b4', strength: 0.13 });
  beam(g, V( 1.5, 4.6, -0.8), V( 0.8, 0.5, -1.5), { r0: 0.26, r1: 1.5, color: '#ffe8b4', strength: 0.13 });

  shadows(g);
  return { g, keyPos: V(2.4, 5.2, 3.8) };
}

// ---- SET 2: İKİ DOĞUM KLİNİĞİ KARŞILAŞTIRMASI (x = 200) — EBELER (%2) vs DOKTORLAR (%18)
function buildIkiKlinik() {
  const g = new THREE.Group(); g.position.x = 200;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: viennaTileFloorTex({ c1: '#f0efe6', c2: '#d4ddd6', line: '#a6b8ae', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: hospitalWallTex({ upper: '#d8e8e6', dado: '#5a888e', trim: '#e4be64', panel: '#bdd4d0', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: hospitalWallTex({ upper: '#cadcd8', dado: '#4e787e', trim: '#d8b25a', panel: '#b0c8c4', rep: [4, 1] }) }),
    ceilMat:  mat('#edf2ee'),
  });

  // Sol: Ebeler Kliniği sıcak güneşli kemer bölmesi | Sağ: Doktorlar Kliniği serin mavi bölme
  // Bölme direği panonun ARKASINDA ve ALTINDA durur — asla grafik panosunu kesmez!
  const midDivider = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.85, 1.2), mat('#8e6440'));
  midDivider.position.set(0.0, 0.92, -3.45); g.add(midDivider);

  // Sol bölüm: 1847 ahşap beşik (Ebeler Kliniği — hayat ve sağlık!)
  const cradle = new THREE.Group();
  cradle.position.set(-1.18, 0, -2.28);
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.42, 0.52), mat('#a47248'));
  cBody.position.y = 0.52; cradle.add(cBody);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.10, 0.44), mat('#f4efe4'));
  blanket.position.y = 0.74; cradle.add(blanket);
  for (const lx of [-0.36, 0.36]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.54), mat('#7c5230'));
    leg.position.set(lx, 0.16, 0); cradle.add(leg);
  }
  g.add(cradle);

  // Üstte canlı karşılaştırma panosu (EBELER KLİNİĞİ vs DOKTORLAR KLİNİĞİ — üst hapın altında, sıfır çakışma!)
  const chart = makeCanvasBoard(2.42, 1.28, 720, 380);
  chart.mesh.position.set(0.0, 2.48, -2.35);
  g.add(chart.mesh);
  dyn.clinicChart = chart;
  dyn.clinicDrawnKey = -1;

  // Arka pencere
  addArchedWindow(g, -2.3, 2.85, -6.88, { w: 1.7, h: 2.5 });
  addArchedWindow(g,  2.3, 2.85, -6.88, { w: 1.7, h: 2.5 });

  lampFixture(g, -1.6, 4.75, -0.8, { intensity: 6.4, range: 16, shadeCol: '#e4ba52' });
  lampFixture(g,  1.6, 4.75, -0.8, { intensity: 6.2, range: 16, shadeCol: '#74a2c4' });

  g.add(new THREE.HemisphereLight('#c6e2fa', '#64788e', 1.22));
  const key = new THREE.SpotLight('#ffdea2', 3.5, 24, 0.9, 0.5, 0.4);
  key.position.set(202.2, 5.2, 3.6); key.target.position.set(200, 1.3, -1.5);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.6, 4.55, -0.8), V(-1.1, 0.4, -1.8), { r0: 0.25, r1: 1.5, color: '#ffe8b2', strength: 0.14 });
  shadows(g);
  return { g, keyPos: V(202.2, 5.2, 3.6) };
}

function drawClinicChart(pct18) {
  const { ctx: g, tex } = dyn.clinicChart;
  g.clearRect(0, 0, 720, 380);
  // Pano çerçevesi
  g.fillStyle = '#20364c';
  g.beginPath(); g.roundRect(10, 10, 700, 360, 22); g.fill();
  g.strokeStyle = '#e8c060'; g.lineWidth = 10; g.stroke();

  // Başlık
  g.fillStyle = '#fff5da'; g.font = '900 32px "Segoe UI Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('ANNE ÖLÜM ORANI (1847)', 360, 52);

  // Taban çizgisi
  g.strokeStyle = '#7fa2be'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(80, 300); g.lineTo(640, 300); g.stroke();

  // Sol sütun: Ebeler Kliniği (~%2 sabit yeşil)
  const hEbe = 32;
  g.fillStyle = '#4ec498';
  g.beginPath(); g.roundRect(150, 300 - hEbe, 140, hEbe, [10, 10, 0, 0]); g.fill();
  g.fillStyle = '#c8f8e4'; g.font = '900 32px "Segoe UI Black", sans-serif';
  g.fillText('~%2', 220, 300 - hEbe - 26);
  g.fillStyle = '#d6e8f4'; g.font = '800 24px "Segoe UI Black", sans-serif';
  g.fillText('EBELER KLİNİĞİ', 220, 334);

  // Sağ sütun: Doktorlar Kliniği (animasyonla %2 -> %18 tırmanır, başlığa çarpmaz!)
  const val = mix(2, 18, clamp(pct18, 0, 1));
  const hDok = Math.round(32 + clamp(pct18, 0, 1) * 136);
  g.fillStyle = '#e45252';
  g.beginPath(); g.roundRect(430, 300 - hDok, 140, hDok, [10, 10, 0, 0]); g.fill();
  g.fillStyle = '#ffe0dc'; g.font = '900 36px "Segoe UI Black", sans-serif';
  g.fillText('%' + Math.round(val), 500, 300 - hDok - 26);
  g.fillStyle = '#f8d2cc'; g.font = '800 24px "Segoe UI Black", sans-serif';
  g.fillText('DOKTORLAR KLİNİĞİ', 500, 334);

  tex.needsUpdate = true;
}

// ---- SET 3: 1847 OTOPSİ SALONU -> DOĞUM KOĞUŞU GEÇİDİ (x = 400)
function buildOtopsiGecidi() {
  const g = new THREE.Group(); g.position.x = 400;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: viennaTileFloorTex({ c1: '#dfe6ec', c2: '#bccad6', line: '#8fa4b4', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: stoneLabWallTex({ base: '#7d9db4', mortar: '#628098', dado: '#486880', trim: '#e2bc62', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: stoneLabWallTex({ base: '#6e8ea6', mortar: '#56728a', dado: '#3e5c72', trim: '#d6b058', rep: [4, 1] }) }),
    ceilMat:  mat('#dce6f0'),
  });

  // Sol: Stilize temiz ahşap otopsi/inceleme masası + örtü (kadraj içi, net ve aydınlık!)
  const table = new THREE.Group();
  table.position.set(-1.02, 0, -2.18);
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 0.82), mat('#8a603e'));
  tTop.position.y = 0.88; table.add(tTop);
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.10, 0.66), mat('#eef2f6'));
  sheet.position.y = 0.99; table.add(sheet);
  for (const lx of [-0.64, 0.64]) for (const lz of [-0.30, 0.30]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.88, 0.10), mat('#6c482c'));
    leg.position.set(lx, 0.44, lz); table.add(leg);
  }
  g.add(table);

  // Sol üst duvarda "OTOPSİ SALONU" tabelası (%100 kadraj içi!)
  const signL = makeCanvasBoard(1.26, 0.48, 420, 152);
  signL.ctx.fillStyle = '#2c445c';
  signL.ctx.beginPath(); signL.ctx.roundRect(8, 8, 404, 136, 16); signL.ctx.fill();
  signL.ctx.strokeStyle = '#e8c060'; signL.ctx.lineWidth = 8; signL.ctx.stroke();
  signL.ctx.fillStyle = '#f6f0dc'; signL.ctx.font = '900 34px "Segoe UI Black", sans-serif';
  signL.ctx.textAlign = 'center'; signL.ctx.textBaseline = 'middle';
  signL.ctx.fillText('OTOPSİ SALONU', 210, 78);
  signL.tex.needsUpdate = true;
  signL.mesh.position.set(-0.78, 2.52, -2.62);
  g.add(signL.mesh);

  // Sağda açık kemerli DOĞUM KOĞUŞU kapısı + tabela (%100 kadraj içi!)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.55, 0.18), mat('#7c5434'));
  doorFrame.position.set(0.95, 1.28, -2.85); g.add(doorFrame);
  const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.30), new THREE.MeshBasicMaterial({ color: '#f8ebd0' }));
  doorGlow.position.set(0.95, 1.26, -2.74); doorGlow.layers.set(1); g.add(doorGlow);

  const signR = makeCanvasBoard(1.32, 0.48, 440, 152);
  signR.ctx.fillStyle = '#9c3a40';
  signR.ctx.beginPath(); signR.ctx.roundRect(8, 8, 424, 136, 16); signR.ctx.fill();
  signR.ctx.strokeStyle = '#f4cc68'; signR.ctx.lineWidth = 8; signR.ctx.stroke();
  signR.ctx.fillStyle = '#ffffff'; signR.ctx.font = '900 32px "Segoe UI Black", sans-serif';
  signR.ctx.textAlign = 'center'; signR.ctx.textBaseline = 'middle';
  signR.ctx.fillText('DOĞUM KOĞUŞU →', 220, 78);
  signR.tex.needsUpdate = true;
  signR.mesh.position.set(0.84, 2.74, -2.62);
  g.add(signR.mesh);

  // Doktorların ellerinin etrafında yüzen görünmez "mikrop/parçacık" noktaları (animasyonlu!)
  const germs = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 10, 8),
      new THREE.MeshBasicMaterial({ color: i % 2 ? '#8ce868' : '#d668e8' })
    );
    sp.layers.set(1);
    g.add(sp);
    germs.push(sp);
  }
  dyn.germs = germs;

  addArchedWindow(g, 0.0, 2.95, -6.88, { w: 1.9, h: 2.5 });
  lampFixture(g, -1.5, 4.75, -0.7, { intensity: 6.4, range: 16, shadeCol: '#d8b256' });
  lampFixture(g,  1.5, 4.75, -0.7, { intensity: 6.4, range: 16, shadeCol: '#d8b256' });

  g.add(new THREE.HemisphereLight('#c4dff8', '#5e748c', 1.20));
  const key = new THREE.SpotLight('#ffdea0', 3.5, 24, 0.9, 0.5, 0.4);
  key.position.set(402.2, 5.2, 3.6); key.target.position.set(400, 1.3, -1.5);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.5, 4.55, -0.7), V(-1.1, 0.5, -1.9), { r0: 0.25, r1: 1.45, color: '#ffe4a8', strength: 0.13 });
  shadows(g);
  return { g, keyPos: V(402.2, 5.2, 3.6) };
}

// ---- SET 4: KLORLU ÇÖZELTİ LAVABOSU & %18 -> %1 ÇAKILMA (x = 600) — DORUK KEŞİF!
function buildKlorLavabo() {
  const g = new THREE.Group(); g.position.x = 600;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: viennaTileFloorTex({ c1: '#ecf8f6', c2: '#bfe4e0', line: '#86b8b4', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: hospitalWallTex({ upper: '#d6f0ec', dado: '#489496', trim: '#f2ca5c', panel: '#b0dcd6', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: hospitalWallTex({ upper: '#c4e4e0', dado: '#3c8084', trim: '#e4bc54', panel: '#9ecac4', rep: [4, 1] }) }),
    ceilMat:  mat('#eef8f6'),
  });

  // Orta parlak lavabo + klorlu kireç sürahisi (Semmelweis sol yanında %100 görünür!)
  const basin = makeWashBasin(-0.18, -1.52, { scale: 1.06, showJug: true });
  g.add(basin);

  // Klorlu çözelti parlak köpük/parıltı baloncukları (el yıkarken yükselir!)
  const bubbles = [];
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.045 + (i % 3) * 0.018, 10, 8),
      new THREE.MeshBasicMaterial({ color: i % 2 ? '#aef8ff' : '#ffffff' })
    );
    b.layers.set(1);
    g.add(b);
    bubbles.push({ mesh: b, ph: i * 0.72, ox: ((i % 5) - 2) * 0.14, oz: ((i % 3) - 1) * 0.10 });
  }
  dyn.washBubbles = bubbles;

  // Üstte canlı %18 -> %1 ÇAKILMA PANOSU (üst hapın altında, geniş boşlukla!)
  const dropBoard = makeCanvasBoard(2.26, 1.34, 660, 400);
  dropBoard.mesh.position.set(0.04, 2.48, -2.38);
  g.add(dropBoard.mesh);
  dyn.dropBoard = dropBoard;
  dyn.dropDrawnKey = -1;

  // Parlak başarı halkası (%1'e çakılınca açılır)
  const winRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.045, 12, 36),
    new THREE.MeshBasicMaterial({ color: '#64f0b8' })
  );
  winRing.layers.set(1);
  winRing.position.set(0.04, 2.48, -2.44);
  winRing.scale.setScalar(0.001);
  g.add(winRing);
  dyn.winRing = winRing;

  addArchedWindow(g, -2.4, 2.85, -6.88, { w: 1.75, h: 2.55 });
  addArchedWindow(g,  2.4, 2.85, -6.88, { w: 1.75, h: 2.55 });
  lampFixture(g, -1.5, 4.78, -0.7, { intensity: 6.6, range: 16, shadeCol: '#ecc056' });
  lampFixture(g,  1.5, 4.78, -0.7, { intensity: 6.6, range: 16, shadeCol: '#ecc056' });

  g.add(new THREE.HemisphereLight('#cef0fc', '#5e828c', 1.26));
  const key = new THREE.SpotLight('#ffe4a4', 3.7, 24, 0.9, 0.5, 0.4);
  key.position.set(602.2, 5.2, 3.6); key.target.position.set(600, 1.3, -1.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.5, 4.58, -0.7), V(-0.6, 0.6, -1.35), { r0: 0.28, r1: 1.55, color: '#fff0be', strength: 0.15 });
  shadows(g);
  return { g, keyPos: V(602.2, 5.2, 3.6) };
}

function drawDropBoard(dropU) {
  const { ctx: g, tex } = dyn.dropBoard;
  g.clearRect(0, 0, 660, 400);
  g.fillStyle = '#1d384c';
  g.beginPath(); g.roundRect(10, 10, 640, 380, 22); g.fill();
  g.strokeStyle = dropU > 0.7 ? '#58e2a8' : '#f2c458'; g.lineWidth = 10; g.stroke();

  g.fillStyle = '#fff5da'; g.font = '900 30px "Segoe UI Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('KLORLU EL YIKAMA SONRASI', 330, 52);

  // Sol: ÖNCE (%18 soluk kırmızı)
  g.fillStyle = '#d45858';
  g.beginPath(); g.roundRect(110, 130, 145, 195, [12, 12, 0, 0]); g.fill();
  g.fillStyle = '#ffd8d4'; g.font = '900 40px "Segoe UI Black", sans-serif';
  g.fillText('%18', 182, 104);
  g.fillStyle = '#c8dae6'; g.font = '800 24px "Segoe UI Black", sans-serif';
  g.fillText('ÖNCE', 182, 355);

  // Ortada büyük ok
  g.fillStyle = '#f4cc62'; g.font = '900 56px "Segoe UI Black", sans-serif';
  g.fillText('→', 330, 220);

  // Sağ: SONRA (animasyonla %18'den %1'e çakılır!)
  const pct = Math.max(1, Math.round(mix(18, 1, dropU)));
  const hNow = Math.round(mix(195, 22, dropU));
  g.fillStyle = dropU > 0.55 ? '#48d69c' : '#e46c54';
  g.beginPath(); g.roundRect(405, 325 - hNow, 145, hNow, [12, 12, 0, 0]); g.fill();
  g.fillStyle = dropU > 0.55 ? '#96ffd2' : '#ffe0cc'; g.font = '900 48px "Segoe UI Black", sans-serif';
  g.fillText('%' + pct, 477, 325 - hNow - 32);
  g.fillStyle = '#c8f8e4'; g.font = '800 24px "Segoe UI Black", sans-serif';
  g.fillText('SONRA', 477, 355);

  tex.needsUpdate = true;
}

// ---- SET 5: 1847 VİYANA TIP AKADEMİSİ AMFİSİ (x = 800) — ALAY VE DIŞLAMA
function buildTipAkademisi() {
  const g = new THREE.Group(); g.position.x = 800;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: woodTex({ base: '#9e7248', line: '#6e4c2e', rep: [5, 5] }) }),
    wallMat:  mat('#ffffff', { map: academyWallTex({ upper: '#567498', panel: '#3e5878', wood: '#865a38', trim: '#eac05e', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: academyWallTex({ upper: '#4a688c', panel: '#364e6c', wood: '#764e30', trim: '#dcba54', rep: [4, 1] }) }),
    ceilMat:  mat('#dce4ee'),
  });

  // Ahşap kürsü (sol tarafta Semmelweis'ın önünde — %100 kadraj içi!)
  const lectern = new THREE.Group();
  lectern.position.set(-1.02, 0, -1.42);
  const lBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.96, 0.48), mat('#7a4e2e'));
  lBase.position.y = 0.48; lectern.add(lBase);
  const lTop = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.09, 0.56), mat('#98663e'));
  lTop.position.y = 0.99; lTop.rotation.x = 0.18; lectern.add(lTop);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.30), new THREE.MeshBasicMaterial({ color: '#faf4e4' }));
  paper.position.set(0, 1.05, 0.02); paper.rotation.x = 0.18; lectern.add(paper);
  g.add(lectern);

  // Sağda ahşap amfi sırası (kıdemli doktorlar %100 kadraj içi!)
  const bench1 = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.24, 0.95), mat('#7e5232'));
  bench1.position.set(0.42, 0.12, -2.08); g.add(bench1);
  const rail1 = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.80, 0.10), mat('#6a4428'));
  rail1.position.set(0.42, 0.52, -1.58); g.add(rail1);

  // Konuşma balonu / 3B alaycı replik kartı (üst hapın altında, sıfır çakışma!)
  const quoteCard = makeCanvasBoard(2.26, 0.84, 640, 236);
  quoteCard.ctx.fillStyle = '#fffaf0';
  quoteCard.ctx.beginPath(); quoteCard.ctx.roundRect(12, 12, 616, 212, 26); quoteCard.ctx.fill();
  quoteCard.ctx.strokeStyle = '#8c3242'; quoteCard.ctx.lineWidth = 12; quoteCard.ctx.stroke();
  quoteCard.ctx.fillStyle = '#241c2c'; quoteCard.ctx.font = '900 36px "Segoe UI Black", sans-serif';
  quoteCard.ctx.textAlign = 'center'; quoteCard.ctx.textBaseline = 'middle';
  quoteCard.ctx.fillText('"BİR BEYEFENDİNİN', 320, 86);
  quoteCard.ctx.fillStyle = '#b6303e';
  quoteCard.ctx.fillText('ELİ KİRLİ OLMAZ!"', 320, 152);
  quoteCard.tex.needsUpdate = true;
  quoteCard.mesh.position.set(0.02, 2.50, -1.95);
  quoteCard.mesh.scale.setScalar(0.001);
  g.add(quoteCard.mesh);
  dyn.quoteCard = quoteCard.mesh;

  // Kırmızı "REDDEDİLDİ" çarpı damgası ("deyip dışladı" anında Semmelweis'ın kürsüsünün üstünde, %100 kadraj içi!)
  const redX = makeCanvasBoard(0.98, 0.98, 256, 256);
  redX.ctx.strokeStyle = '#e03e44'; redX.ctx.lineWidth = 30; redX.ctx.lineCap = 'round';
  redX.ctx.beginPath(); redX.ctx.moveTo(48, 48); redX.ctx.lineTo(208, 208); redX.ctx.moveTo(208, 48); redX.ctx.lineTo(48, 208); redX.ctx.stroke();
  redX.tex.needsUpdate = true;
  redX.mesh.position.set(-0.76, 1.68, -1.32);
  redX.mesh.scale.setScalar(0.001);
  g.add(redX.mesh);
  dyn.redX = redX.mesh;

  lampFixture(g, -1.6, 4.78, -0.8, { intensity: 6.4, range: 16, shadeCol: '#e4b850' });
  lampFixture(g,  1.6, 4.78, -0.8, { intensity: 6.4, range: 16, shadeCol: '#e4b850' });

  g.add(new THREE.HemisphereLight('#c4dcf8', '#6a6674', 1.20));
  const key = new THREE.SpotLight('#ffdc9c', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(802.2, 5.2, 3.6); key.target.position.set(800, 1.3, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.6, 4.58, -0.8), V(-1.2, 0.6, -1.4), { r0: 0.24, r1: 1.45, color: '#ffe4a8', strength: 0.13 });
  beam(g, V( 1.6, 4.58, -0.8), V( 0.9, 0.6, -1.9), { r0: 0.24, r1: 1.45, color: '#ffe4a8', strength: 0.13 });
  shadows(g);
  return { g, keyPos: V(802.2, 5.2, 3.6) };
}

// ---- SET 6: 1865 DÖBLİNG AYDINLIK ODASI (x = 1000) — TRAJİK SON (AYDINLIK, BOĞUK DEĞİL!)
function buildDoblingOdasi() {
  const g = new THREE.Group(); g.position.x = 1000;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: woodTex({ base: '#9e8872', line: '#725e4c', rep: [5, 5] }) }),
    wallMat:  mat('#ffffff', { map: hospitalWallTex({ upper: '#cfdbe6', dado: '#68829c', trim: '#d8bc78', panel: '#b4c4d4', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: hospitalWallTex({ upper: '#c0cedc', dado: '#58728c', trim: '#ccae6a', panel: '#a4b6c8', rep: [4, 1] }) }),
    ceilMat:  mat('#e2eaf2'),
  });

  // Arkada büyük gün ışıklı kafesli yüksek pencere (dramatik ama net, aydınlık güneş huzmesi!)
  addArchedWindow(g, -0.45, 2.72, -3.55, { w: 2.15, h: 2.45, tex: viennaWindowTex('#72a4d8', '#b8d8f4', '#f8ebd4') });
  // İnce dikey pencere parmaklıkları (camın 6 cm önünde, sıfır flicker!)
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.42, 8), mat('#4a5464'));
    bar.position.set(-0.45 + i * 0.42, 2.72, -3.41); g.add(bar);
  }

  // Ahşap sade tabure/bank (Semmelweis'ın yanında) + masa üzerinde tek küçük ilaç şişesi
  const stool = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.50, 0.48), mat('#8a6646'));
  stool.position.set(-1.35, 0.25, -1.72); g.add(stool);
  const bed = new THREE.Group();
  bed.position.set(-1.65, 0, -2.55);
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.44, 0.92), mat('#6c5038'));
  bFrame.position.y = 0.28; bed.add(bFrame);
  const bMatt = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 0.84), mat('#eff2f6'));
  bMatt.position.y = 0.56; bed.add(bMatt);
  g.add(bed);

  // Duvarda sade 19. yy ahşap duvar saati (üst hapla metin tekrarı yok!)
  const clock = makeCanvasBoard(0.84, 0.84, 256, 256);
  clock.ctx.fillStyle = '#f8f2e2';
  clock.ctx.beginPath(); clock.ctx.arc(128, 128, 108, 0, Math.PI * 2); clock.ctx.fill();
  clock.ctx.strokeStyle = '#6c4e32'; clock.ctx.lineWidth = 18; clock.ctx.stroke();
  clock.ctx.strokeStyle = '#2a222c'; clock.ctx.lineWidth = 10; clock.ctx.lineCap = 'round';
  clock.ctx.beginPath(); clock.ctx.moveTo(128, 128); clock.ctx.lineTo(128, 66); clock.ctx.moveTo(128, 128); clock.ctx.lineTo(176, 146); clock.ctx.stroke();
  clock.tex.needsUpdate = true;
  clock.mesh.position.set(1.12, 2.52, -3.40);
  g.add(clock.mesh);

  lampFixture(g, 1.5, 4.78, -0.6, { intensity: 5.8, range: 15, shadeCol: '#dab868' });

  g.add(new THREE.HemisphereLight('#c8e0f8', '#687892', 1.24));
  const key = new THREE.SpotLight('#ffe2a6', 3.8, 24, 0.9, 0.5, 0.4);
  key.position.set(999.2, 5.1, -2.8); key.target.position.set(1000.2, 0.6, 0.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  // Pencereden içeri düşen sıcak altın güneş huzmesi (dramatik ama aydınlık!)
  beam(g, V(-0.45, 3.6, -3.2), V(-0.25, 0.2, -0.6), { r0: 0.45, r1: 1.75, color: '#ffebb8', strength: 0.17 });
  shadows(g);
  return { g, keyPos: V(1001.8, 5.0, 3.2) };
}

// ---- SET 7: AYDINLIK PSİKOLOJİ & EGO KALKANI STÜDYOSU (x = 1200) — SEMMELWEİS REFLEKSİ & SORU!
function buildPsikolojiStudyo() {
  const g = new THREE.Group(); g.position.x = 1200;
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: viennaTileFloorTex({ c1: '#eceaf6', c2: '#d4d0e8', line: '#a8a2c2', rep: [7, 7] }) }),
    wallMat:  mat('#ffffff', { map: psychWallTex({ base: '#6c8ab4', band: '#425c84', trim: '#f2c458', seam: '#58749c', rep: [4, 1] }) }),
    sideMat:  mat('#ffffff', { map: psychWallTex({ base: '#5e7ca6', band: '#385076', trim: '#e6b850', seam: '#4c6890', rep: [4, 1] }) }),
    ceilMat:  mat('#e8eef8'),
  });

  // Arkada büyük altın çerçeveli "SEMMELWEİS REFLEKSİ" konsept panosu
  const conceptBoard = makeCanvasBoard(2.75, 1.15, 720, 300);
  conceptBoard.ctx.fillStyle = '#1e3250';
  conceptBoard.ctx.beginPath(); conceptBoard.ctx.roundRect(10, 10, 700, 280, 24); conceptBoard.ctx.fill();
  conceptBoard.ctx.strokeStyle = '#f4c658'; conceptBoard.ctx.lineWidth = 10; conceptBoard.ctx.stroke();
  conceptBoard.ctx.fillStyle = '#ffd268'; conceptBoard.ctx.font = '900 42px "Segoe UI Black", sans-serif';
  conceptBoard.ctx.textAlign = 'center'; conceptBoard.ctx.textBaseline = 'middle';
  conceptBoard.ctx.fillText('SEMMELWEİS REFLEKSİ', 360, 96);
  conceptBoard.ctx.fillStyle = '#eef4ff'; conceptBoard.ctx.font = '800 30px "Segoe UI Black", sans-serif';
  conceptBoard.ctx.fillText('EGO & ALIŞKANLIK  ✕  YENİ KANIT', 360, 192);
  conceptBoard.tex.needsUpdate = true;
  conceptBoard.mesh.position.set(0.0, 2.48, -2.55);
  conceptBoard.mesh.scale.setScalar(0.001);
  g.add(conceptBoard.mesh);
  dyn.conceptBoard = conceptBoard.mesh;

  // 3B Yarı-Saydam EGO KALKANI (solda-ortada durur; modern kişi sağında tam net, KANIT asla kenardan taşmaz!)
  const shieldGrp = new THREE.Group();
  shieldGrp.position.set(-0.36, 1.54, -1.48);
  const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.044, 12, 32), mat('#e85a5e'));
  shieldGrp.add(shieldRing);
  const shieldDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 32),
    new THREE.MeshBasicMaterial({ color: '#ff8a8e', transparent: true, opacity: 0.34, side: THREE.DoubleSide })
  );
  shieldDisc.layers.set(1);
  shieldGrp.add(shieldDisc);
  const shieldLbl = makeCanvasBoard(0.66, 0.26, 280, 106);
  shieldLbl.ctx.fillStyle = '#a42632';
  shieldLbl.ctx.beginPath(); shieldLbl.ctx.roundRect(6, 6, 268, 94, 16); shieldLbl.ctx.fill();
  shieldLbl.ctx.fillStyle = '#ffffff'; shieldLbl.ctx.font = '900 42px "Segoe UI Black", sans-serif';
  shieldLbl.ctx.textAlign = 'center'; shieldLbl.ctx.textBaseline = 'middle';
  shieldLbl.ctx.fillText('EGO', 140, 56);
  shieldLbl.tex.needsUpdate = true;
  shieldLbl.mesh.position.set(0, 0, 0.06);
  shieldGrp.add(shieldLbl.mesh);
  g.add(shieldGrp);
  dyn.shieldGrp = shieldGrp;

  // Sol taraftan uçup kalkana çarpıp seken parlak altın "KANIT" kartı (%100 kadraj içi!)
  const proofOrb = new THREE.Group();
  const proofBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.10), mat('#f4c852', { emissive: '#583e08' }));
  proofOrb.add(proofBox);
  const proofLbl = makeCanvasBoard(0.44, 0.28, 220, 138);
  proofLbl.ctx.fillStyle = '#243a58';
  proofLbl.ctx.font = '900 44px "Segoe UI Black", sans-serif';
  proofLbl.ctx.textAlign = 'center'; proofLbl.ctx.textBaseline = 'middle';
  proofLbl.ctx.fillText('KANIT', 110, 72);
  proofLbl.tex.needsUpdate = true;
  proofLbl.mesh.position.set(0, 0, 0.065);
  proofOrb.add(proofLbl.mesh);
  proofOrb.position.set(-1.05, 1.54, -1.40);
  g.add(proofOrb);
  dyn.proofOrb = proofOrb;

  // Dönen parlak altın SORU İŞARETİ (?) kartı ("Peki bugün hâlâ..." sorusunda conceptBoard çıkınca merkeze oturur!)
  const qMark = makeCanvasBoard(1.22, 1.22, 320, 320);
  qMark.ctx.fillStyle = '#243a5e';
  qMark.ctx.beginPath(); qMark.ctx.arc(160, 160, 136, 0, Math.PI * 2); qMark.ctx.fill();
  qMark.ctx.strokeStyle = '#f6cc5a'; qMark.ctx.lineWidth = 16; qMark.ctx.stroke();
  qMark.ctx.fillStyle = '#ffd86b'; qMark.ctx.font = '900 185px "Segoe UI Black", sans-serif';
  qMark.ctx.textAlign = 'center'; qMark.ctx.textBaseline = 'middle';
  qMark.ctx.fillText('?', 160, 174);
  qMark.tex.needsUpdate = true;
  qMark.mesh.position.set(-0.26, 2.26, -1.50);
  qMark.mesh.scale.setScalar(0.001);
  g.add(qMark.mesh);
  dyn.qMark = qMark.mesh;

  // İki yanda dekoratif sütun
  for (const sx of [-2.6, 2.6]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.0, 14), mat('#dfe6f4'));
    col.position.set(sx, 3.0, -3.2); g.add(col);
  }

  lampFixture(g, -1.5, 4.78, -0.6, { intensity: 6.4, range: 16, shadeCol: '#e8bc54' });
  lampFixture(g,  1.5, 4.78, -0.6, { intensity: 6.4, range: 16, shadeCol: '#e8bc54' });

  g.add(new THREE.HemisphereLight('#c8e2fc', '#607496', 1.22));
  const key = new THREE.SpotLight('#ffdfa0', 3.6, 24, 0.9, 0.5, 0.4);
  key.position.set(1202.2, 5.2, 3.6); key.target.position.set(1200, 1.3, -1.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key, key.target);

  beam(g, V(-1.5, 4.58, -0.6), V(-0.8, 0.5, -1.3), { r0: 0.25, r1: 1.5, color: '#ffe6ae', strength: 0.13 });
  beam(g, V( 1.5, 4.58, -0.6), V( 0.8, 0.5, -1.3), { r0: 0.25, r1: 1.5, color: '#ffe6ae', strength: 0.13 });
  shadows(g);
  return { g, keyPos: V(1202.2, 5.2, 3.6) };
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
  DUR = ctx.duration || 47.80;

  sets.hastaneKoridor  = buildHastaneKoridor();
  sets.ikiKlinik       = buildIkiKlinik();
  sets.otopsiGecidi    = buildOtopsiGecidi();
  sets.klorLavabo      = buildKlorLavabo();
  sets.tipAkademisi    = buildTipAkademisi();
  sets.doblingOdasi    = buildDoblingOdasi();
  sets.psikolojiStudyo = buildPsikolojiStudyo();

  for (const st of Object.values(sets)) ctx.scene.add(st.g);
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  // Tüm sahne, mimik ve animasyon eşiklerini gerçek ses kelime zamanlarına sabitle!
  T = {
    alaya:       W('alaya', 1),
    y1847:       W('1847', 1),
    ebelerin:    W('ebelerin', 1),
    doktorlarin: W('doktorların', 1),
    otopsiden:   W('Doktorlar', 1),
    semmelweis2: W('Semmelweis', 2),
    olumler2:    W('Ölümler', 2),
    cakildi:     W('çakıldı!', 1),
    ama:         W('Ama', 1),
    beyefendi:   W('beyefendinin', 1),
    deyip:       W('deyip', 1),
    yillar:      W('Yıllar', 1),
    oldu:        W('öldü.', 1),
    bakin:       W('Bakın,', 1),
    egonun:      W('egonun', 1),
    psikolojide: W('Psikolojide', 1),
    aliskanlik:  W('alışkanlığımıza', 1),
    peki:        W('Peki', 1),
    iste:        W('İşte', 1),
  };

  cp = new CamPath([
    // 1. VİYANA HASTANESİ KORİDORU — HOOK (0.00s REFERANS LOOP KADRAJI!)
    { t: 0.00,                  pos: [-0.15, 1.56, 5.20],    look: [-0.10, 1.38, -1.25],   fov: 47, creep: 0.22, drift: 0.05 },
    { t: T.alaya - 0.06,        pos: [0.34, 1.52, 4.78],     look: [-0.08, 1.36, -1.15],   fov: 46, move: 'glide', dur: 0.85, creep: 0.20 },

    // 2. İKİ DOĞUM KLİNİĞİ KARŞILAŞTIRMASI (EBELER vs DOKTORLAR %18)
    { t: T.y1847 - 0.04,        pos: [199.55, 1.62, 5.38],   look: [199.95, 1.44, -1.60],  fov: 48, move: 'whip',  dur: 0.52, creep: 0.16, drift: 0.04 },
    { t: T.ebelerin - 0.06,     pos: [199.18, 1.58, 5.00],   look: [199.65, 1.46, -1.65],  fov: 46, move: 'glide', dur: 1.05, creep: 0.18 },
    { t: T.doktorlarin - 0.08,  pos: [200.46, 1.66, 4.92],   look: [200.06, 1.62, -1.80],  fov: 45, move: 'glide', dur: 0.95, creep: 0.20 },

    // 3. OTOPSİ SALONU -> DOĞUM KOĞUŞU GEÇİDİ
    { t: T.otopsiden - 0.04,    pos: [399.45, 1.60, 5.30],   look: [400.05, 1.44, -1.60],  fov: 48, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.06 },

    // 4. KLORLU ÇÖZELTİ LAVABOSU & %18 -> %1 ÇAKILMASI
    { t: T.semmelweis2 - 0.04,  pos: [599.55, 1.62, 5.28],   look: [599.96, 1.46, -1.55],  fov: 48, move: 'whip',  dur: 0.52, creep: 0.18, drift: 0.05 },
    { t: T.olumler2 - 0.08,     pos: [600.38, 1.72, 4.92],   look: [600.08, 1.68, -1.75],  fov: 46, move: 'glide', dur: 0.85, creep: 0.20 },

    // 5. VİYANA TIP AKADEMİSİ AMFİSİ — ALAY & DIŞLAMA ("çakıldı!" doruğunu net bırakıp geçer!)
    { t: T.ama + 0.06,          pos: [799.65, 1.62, 5.42],   look: [799.96, 1.44, -1.58],  fov: 48, move: 'whip',  dur: 0.48, creep: 0.16, drift: 0.04 },
    { t: T.beyefendi - 0.14,    pos: [800.34, 1.62, 5.14],   look: [800.02, 1.50, -1.65],  fov: 46, move: 'glide', dur: 0.85, creep: 0.16 },

    // 6. 1865 DÖBLİNG AYDINLIK ODASI — TRAJİK SON ("dışladı." bitince geçer!)
    { t: T.yillar + 0.06,       pos: [999.78, 1.58, 4.78],   look: [999.85, 1.38, -1.55],  fov: 46, move: 'whip',  dur: 0.48, creep: -0.14, drift: 0.04 },

    // 7. PSİKOLOJİ STÜDYOSU — [sighs] + "Bakın, mesele..." + SEMMELWEİS REFLEKSİ + SORU ("öldü." bitince geçer!)
    { t: T.bakin - 0.16,        pos: [1199.62, 1.58, 5.24],  look: [1199.96, 1.44, -1.48], fov: 47, move: 'whip',  dur: 0.48, creep: 0.16, drift: 0.04 },
    { t: T.psikolojide - 0.08,  pos: [1200.32, 1.64, 5.06],  look: [1199.96, 1.56, -1.65], fov: 46, move: 'glide', dur: 1.05, creep: 0.16 },
    { t: T.peki - 0.08,         pos: [1200.12, 1.56, 4.78],  look: [1200.04, 1.50, -1.18], fov: 45, move: 'glide', dur: 0.95, creep: 0.18 },

    // 8. LOOP DÖNÜŞÜ -> VİYANA HASTANESİ KORİDORU (0.00s KADRAJI İLE BİREBİR AYNI!)
    { t: T.iste - 0.04,         pos: [-0.15, 1.56, 5.20],    look: [-0.10, 1.38, -1.25],   fov: 47, move: 'whip',  dur: 0.52, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.18, drift: 0.05 });

  // Darbe sarsıntıları (kick)
  cp.kick(0.05, 0.75);
  cp.kick(T.cakildi + 0.04, 1.15);   // %1'e çakılma darbesi!
  cp.kick(T.deyip + 0.18, 0.85);     // Kırmızı çarpı / dışlama darbesi!
  cp.kick(T.psikolojide + 0.45, 0.55); // Semmelweis Refleksi kartı oturması

  // Olaya bağlı SFX işaretleri (audio/mix.py için)
  CUES.length = 0;
  CUES.push(
    { t: 0.04,                type: 'hit',         dur: 0.45 }, // Hook açılış vurgusu
    { t: T.y1847 - 0.34,      type: 'whoosh',      dur: 0.48 }, // Koridor -> İki Klinik whip
    { t: T.doktorlarin,       type: 'chart_rise',  dur: 1.55 }, // %18 sütunu yükseliş gerilimi
    { t: T.otopsiden - 0.34,  type: 'whoosh',      dur: 0.48 }, // İki Klinik -> Otopsi Geçidi whip
    { t: T.otopsiden + 0.12,  type: 'footsteps',   dur: 2.30 }, // Doktorların yıkamadan yürüme adımları
    { t: T.semmelweis2 - 0.34, type: 'whoosh',     dur: 0.48 }, // Otopsi -> Klorlu Lavabo whip
    { t: T.semmelweis2 + 0.20, type: 'water_wash', dur: 1.80 }, // Klorlu su & köpük yıkama sesi
    { t: T.cakildi - 0.10,    type: 'drop_win',    dur: 0.85 }, // %18 -> %1 çakılma + parlak başarı tınısı!
    { t: T.ama - 0.34,        type: 'whoosh',      dur: 0.48 }, // Lavabo -> Tıp Akademisi whip
    { t: T.beyefendi - 0.10,  type: 'scoff_laugh', dur: 1.10 }, // Alaycı akademik mırıltı/gülüş
    { t: T.deyip + 0.15,      type: 'reject_x',    dur: 0.60 }, // Kırmızı çarpı dışlama darbesi
    { t: T.yillar - 0.34,     type: 'whoosh',      dur: 0.48 }, // Akademi -> 1865 Döbling whip
    { t: T.yillar + 0.25,     type: 'door_close',  dur: 0.70 }, // Ağır kapı kapanma sesi
    { t: T.bakin - 0.86,      type: 'whoosh',      dur: 0.48 }, // Döbling -> Psikoloji Stüdyosu whip
    { t: T.psikolojide + 0.35, type: 'shimmer',    dur: 0.90 }, // Semmelweis Refleksi kavram tınısı
    { t: T.aliskanlik + 0.55, type: 'shield_hit',  dur: 0.62 }, // Kanıtın ego kalkanından sekmesi!
    { t: T.peki + 0.10,       type: 'curious_pop', dur: 0.50 }, // Soru işareti (?) açılış tınısı
    { t: T.iste - 0.34,       type: 'whoosh',      dur: 0.48 }, // Psikoloji -> Koridor kusursuz loop whip!
  );
}

// ---------------------------------------------------------------- FRAME
function activeSetName(camX) {
  let best = 'hastaneKoridor', bestD = 1e9;
  for (const [name, st] of Object.entries(sets)) {
    const d = Math.abs(camX - st.g.position.x);
    if (d < bestD) { bestD = d; best = name; }
  }
  return best;
}

export function frame(t, { cam, env }) {
  const s = cp.apply(cam, t);

  // Vokal efekt haritasına bağlı MİKRO KAMERA YAKLAŞMASI (§4.6 — kesmesiz/zıplamasız!)
  const surpriseK = bell(t, 0.05,            T.alaya + 0.35,      0.24); // [surprised] açılış şoku
  const excitedK  = bell(t, T.olumler2 - 0.06, T.cakildi + 0.55,  0.24); // [excited] %1'e çakılma coşkusu
  const sarcasmK  = bell(t, T.beyefendi - 0.20, T.deyip + 0.15,   0.22); // [sarcastic] alaycı replik
  const sighK     = bell(t, T.bakin - 0.55,  T.bakin + 0.45,      0.22); // [sighs] derin iç çekme!
  const curiousK  = bell(t, T.peki - 0.05,   T.iste - 0.35,       0.26); // [curious] meraklı soru
  const whisperK  = bell(t, T.iste - 0.05,   DUR - 0.50,          0.22); // [whispers] fısıldama loop

  const microZoom = surpriseK * 1.4 + excitedK * 2.2 + sarcasmK * 1.8 + sighK * 2.4 + curiousK * 2.1;
  if (microZoom > 0.01 && s.moving < 0.05) {
    cam.fov = s.fov - microZoom;
    cam.updateProjectionMatrix();
  }

  const active = activeSetName(cam.position.x);
  for (const [name, st] of Object.entries(sets)) st.g.visible = (name === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(env, t, FPS);
  const bk = blinkAt(t, 13, [T.alaya, T.y1847, T.olumler2, T.ama, T.bakin, T.peki, T.iste], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: 1847 VİYANA HASTANESİ KORİDORU — HOOK & LOOP (0.00s == DUR piksel piksel aynı!)
  if (active === 'hastaneKoridor') {
    const isLoopReturn = t > 35;
    const settleK = isLoopReturn ? S(clamp((t - (DUR - 0.48)) / 0.42, 0, 1)) : 0;

    // Su damlacıkları (t=0 ve t=DUR'da birebir aynı konum!)
    const dropPhase = isLoopReturn ? 0 : t;
    for (let i = 0; i < dyn.hookDrops.length; i++) {
      const d = dyn.hookDrops[i];
      const cyc = (dropPhase * 1.8 + i * 0.25) % 1.0;
      const y0 = 1.18 + (i * 0.07);
      const yLive = 1.16 + Math.sin(cyc * Math.PI) * 0.36;
      d.position.y = isLoopReturn ? y0 : mix(y0, yLive, clamp(t / 0.35, 0, 1));
    }

    // Arka solda 2 kibirli 1847 doktoru lavaboya bakıp gülüyor/alay ediyor (%100 kadraj içi!)
    const dAnim = isLoopReturn ? 0 : Math.sin(t * 5.0) * clamp(t / 0.3, 0, 1);
    cast.doktorKibir1.show();
    cast.doktorKibir1.place(-1.14, 0.0, -2.04, cam, [1, 1, 1], 0.83, 0);
    cast.doktorKibir1.castFrom(keyPos);
    cast.doktorKibir1.draw({
      expr: 'laugh', look: 0.30,
      armL: [24 + dAnim * 10, 56], armR: [28 - dAnim * 12, 62],
      laughMarks: 1,
      blink: isLoopReturn ? 0 : blinkAt(t, 19, [], FPS),
    });

    cast.doktorKibir2.show();
    cast.doktorKibir2.place(0.92, 0.0, -2.22, cam, [1, 1, 1], 0.82, 0);
    cast.doktorKibir2.castFrom(keyPos);
    cast.doktorKibir2.draw({
      expr: 'smug', look: -0.26,
      armL: [-12, -92], armR: [-12, -92],
      blink: isLoopReturn ? 0 : blinkAt(t, 23, [], FPS),
    });

    // Önde Maskot: [whispers] dönüşünde elleri ağzın yanına kalkar, son 0.48s'de 0.00s pozuna kusursuz oturur!
    cast.mascot.show();
    const mg0 = talkGesture(0.0, 0, 7, [5, 1, 2, 3, 0]);
    const mgLive = talkGesture(isLoopReturn ? (t - (T.iste - 0.1)) : t, mouth, 7, [5, 1, 2, 3, 0], {
      whisper: isLoopReturn ? whisperK * (1 - settleK) : 0,
    });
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
    cast.mascot.place(0.42, 0.0, 0.62, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: (isLoopReturn && settleK < 0.7) ? 'focused' : 'neutral',
      brow: (isLoopReturn && settleK < 0.7) ? 0.18 : 0.56,
      look: -0.14,
      ...mg,
      mouth: (t >= DUR - 0.05) ? 0 : mouth,
      blink: (isLoopReturn && t > DUR - 0.35) ? 0 : bk,
    });
  }

  // ---- SET 2: İKİ DOĞUM KLİNİĞİ KARŞILAŞTIRMASI (x = 200)
  if (active === 'ikiKlinik') {
    // %18 sütunu "doktorların kliniğinde..." boyunca canlı tırmanır!
    const riseU = S(clamp((t - T.doktorlarin) / 1.85, 0, 1));
    const dKey = Math.round(riseU * 40);
    if (dKey !== dyn.clinicDrawnKey) {
      dyn.clinicDrawnKey = dKey;
      drawClinicChart(riseU);
    }

    // Sol bölüm: Ebe Kadın & Yeni Anne (sağlıklı ve mutlu, %100 kadraj içi!)
    const eWave = Math.sin(t * 3.8);
    cast.ebeKadin.show();
    cast.ebeKadin.place(198.82, 0.0, -1.85, cam, [1, 1, 1], 0.83, 0);
    cast.ebeKadin.castFrom(keyPos);
    cast.ebeKadin.draw({
      expr: 'smile', look: 0.22,
      armL: [18, 42], armR: [24 + eWave * 10, 56],
      blink: blinkAt(t, 29, [], FPS),
    });

    cast.anneKadin.show();
    cast.anneKadin.place(199.38, 0.0, -2.08, cam, [1, 1, 1], 0.81, 0);
    cast.anneKadin.castFrom(keyPos);
    cast.anneKadin.draw({
      expr: 'proud', look: -0.18,
      armL: [-12, -88], armR: [-12, -88],
      blink: blinkAt(t, 31, [], FPS),
    });

    // Orta: İgnaz Semmelweis maskotun solunda, %100 görünür şekilde kayıt panosuna bakıyor!
    cast.semmelweis.show();
    cast.semmelweis.place(200.02, 0.0, -1.68, cam, [1, 1, 1], 0.86, 0);
    cast.semmelweis.castFrom(keyPos);
    cast.semmelweis.draw({
      expr: riseU > 0.35 ? 'surprised' : 'focused', look: -0.16,
      armL: [26 + Math.sin(t * 3.2) * 8, 66], armR: [-10, -86],
      propR: 'clipboard',
      sweat: riseU > 0.45 ? 0.7 : 0,
      blink: blinkAt(t, 37, [T.doktorlarin], FPS),
    });

    // Maskot ön sağda anlatıyor
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 11, [1, 2, 5, 3, 0]);
    cast.mascot.place(200.62, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: riseU > 0.45 ? 'worried' : 'neutral',
      brow: riseU > 0.45 ? 0.25 : 0.12,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 3: OTOPSİ SALONU -> DOĞUM KOĞUŞU GEÇİDİ (x = 400)
  if (active === 'otopsiGecidi') {
    const walkU = S(clamp((t - T.otopsiden) / 2.75, 0, 1));
    const step1 = Math.sin(t * 8.6);
    const step2 = Math.sin(t * 8.6 + 2.2);

    // İki 1847 doktoru otopsi masasından çıkıp eklem eklem yürüyerek DOĞUM KOĞUŞU kapısına gider!
    const d1x = 400 + mix(-0.78, 0.86, walkU);
    const d2x = 400 + mix(-1.42, 0.18, walkU);

    cast.doktorOtopsi1.show();
    cast.doktorOtopsi1.place(d1x, Math.abs(step1) * 0.045, -1.78, cam, [1, 1, 1], 0.85, 0);
    cast.doktorOtopsi1.castFrom(keyPos);
    cast.doktorOtopsi1.draw({
      expr: 'neutral', look: 0.34,
      armL: [22 + step1 * 20, -40], armR: [22 - step1 * 20, -40],
      legs: { L: [22 * step1, 18 * Math.max(0, step1)], R: [-22 * step1, 18 * Math.max(0, -step1)] },
      lean: 3,
      blink: blinkAt(t, 41, [], FPS),
    });

    cast.doktorOtopsi2.show();
    cast.doktorOtopsi2.place(d2x, Math.abs(step2) * 0.045, -2.02, cam, [1, 1, 1], 0.84, 0);
    cast.doktorOtopsi2.castFrom(keyPos);
    cast.doktorOtopsi2.draw({
      expr: 'neutral', look: 0.34,
      armL: [20 + step2 * 18, -42], armR: [20 - step2 * 18, -42],
      legs: { L: [20 * step2, 16 * Math.max(0, step2)], R: [-20 * step2, 16 * Math.max(0, -step2)] },
      lean: 3,
      blink: blinkAt(t, 43, [], FPS),
    });

    // Görünmez mikrop/parçacık noktaları iki doktorun ellerini takip ederek yüzer!
    for (let i = 0; i < dyn.germs.length; i++) {
      const sp = dyn.germs[i];
      const hostX = (i < 6 ? d1x : d2x) - 400;
      const hostZ = i < 6 ? -1.58 : -1.82;
      const ang = t * 4.2 + i * 1.1;
      sp.position.set(
        hostX + 0.24 + Math.cos(ang) * 0.24,
        0.92 + Math.sin(ang * 1.3) * 0.22,
        hostZ + Math.sin(ang) * 0.14
      );
    }

    // Maskot ön solda ciddi/şaşkın anlatıyor
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 15, [2, 5, 1, 3]);
    cast.mascot.place(399.38, 0.0, 0.72, cam, [1, 1, 1], 0.79, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'worried', look: 0.22,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 4: KLORLU ÇÖZELTİ LAVABOSU & %18 -> %1 ÇAKILMASI (x = 600)
  if (active === 'klorLavabo') {
    const dropU = S(clamp((t - T.olumler2) / 1.35, 0, 1));
    const dk = Math.round(dropU * 40);
    if (dk !== dyn.dropDrawnKey) {
      dyn.dropDrawnKey = dk;
      drawDropBoard(dropU);
    }

    // %1'e çakılınca yeşil başarı halkası genişleyip parlar
    const wU = clamp((t - (T.cakildi - 0.12)) / 0.65, 0, 1);
    dyn.winRing.scale.setScalar(wU > 0.01 ? 0.5 + 1.05 * S(wU) : 0.001);
    dyn.winRing.rotation.z = t * 2.0;

    // Köpük baloncukları lavabodan yukarı süzülür!
    for (const b of dyn.washBubbles) {
      const cyc = (t * 1.25 + b.ph) % 1.0;
      b.mesh.position.set(
        -0.28 + b.ox + Math.sin(t * 4.0 + b.ph) * 0.06,
        1.10 + cyc * 0.68,
        -1.52 + b.oz
      );
      b.mesh.scale.setScalar(Math.sin(cyc * Math.PI) * 1.15 + 0.15);
    }

    // Semmelweis lavabonun SOL YANINDA %100 görünür şekilde ellerini ovuşturup yıkıyor!
    const scrub = Math.sin(t * 12.0);
    cast.semmelweis.show();
    cast.semmelweis.place(599.04, 0.0, -1.58, cam, [1, 1, 1], 0.86, 0);
    cast.semmelweis.castFrom(keyPos);
    cast.semmelweis.draw({
      expr: dropU > 0.55 ? 'proud' : 'focused',
      look: 0.30,
      armL: [24 + scrub * 10, -56 + scrub * 12],
      armR: [36 + scrub * 12, 62 - scrub * 10],
      lean: dropU > 0.55 ? 0 : 4,
      blink: blinkAt(t, 47, [T.olumler2], FPS),
    });

    // Maskot ön sağda [excited] coşkulu anlatıcı!
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 19, [5, 1, 2, 3, 0]);
    cast.mascot.place(600.54, 0.0, 0.70, cam, [1, 1, 1], 0.79, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: excitedK > 0.20 ? 'grin' : 'smile',
      brow: excitedK > 0.20 ? 0.35 : 0.12,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 5: VİYANA TIP AKADEMİSİ AMFİSİ (x = 800) — ALAY & DIŞLAMA
  if (active === 'tipAkademisi') {
    const quoting = t >= T.beyefendi - 0.18 && t <= T.deyip + 0.04;
    const qPop = t >= T.beyefendi - 0.16 ? backOut(clamp((t - (T.beyefendi - 0.16)) / 0.30, 0, 1)) : 0.001;
    dyn.quoteCard.scale.setScalar(qPop);

    const xPop = t >= T.deyip + 0.14 ? backOut(clamp((t - (T.deyip + 0.14)) / 0.28, 0, 1)) : 0.001;
    dyn.redX.scale.setScalar(xPop);

    // Sol kürsüde Semmelweis (%100 kadraj içi!)
    cast.semmelweis.show();
    cast.semmelweis.place(798.98, 0.0, -1.72, cam, [1, 1, 1], 0.84, 0);
    cast.semmelweis.castFrom(keyPos);
    cast.semmelweis.draw({
      expr: t >= T.deyip ? 'worried' : 'surprised',
      look: 0.32,
      armL: [20, 56], armR: [-10, -86],
      propR: 'scroll',
      sweat: t >= T.beyefendi ? 0.75 : 0.2,
      blink: blinkAt(t, 53, [T.deyip], FPS),
    });

    // Sağ amfide Baş Profesör (%100 kadraj içi, maskotun solunda tam net!): alaycı repliği ağız senkronuyla okur!
    cast.profesor.show();
    cast.profesor.place(799.84, 0.24, -2.02, cam, [1, 1, 1], 0.86, 0);
    cast.profesor.castFrom(keyPos);
    cast.profesor.draw({
      expr: quoting ? 'laugh' : 'smug',
      look: -0.26,
      mouth: quoting ? mouth : 0,
      armL: [26 + Math.sin(t * 6.0) * 14, 68],
      armR: [-12, -92],
      laughMarks: quoting ? 1 : 0,
      blink: blinkAt(t, 59, [T.beyefendi], FPS),
    });

    // İki diğer kıdemli doktor (%100 kadraj içi!)
    cast.doktorKibir1.show();
    cast.doktorKibir1.place(800.62, 0.24, -2.10, cam, [1, 1, 1], 0.83, 0);
    cast.doktorKibir1.castFrom(keyPos);
    cast.doktorKibir1.draw({
      expr: 'smug', look: -0.34,
      armL: [-12, -96], armR: [-12, -96],
      blink: blinkAt(t, 61, [], FPS),
    });

    cast.doktorKibir2.show();
    cast.doktorKibir2.place(801.28, 0.24, -2.26, cam, [1, 1, 1], 0.80, 0);
    cast.doktorKibir2.castFrom(keyPos);
    cast.doktorKibir2.draw({
      expr: 'angry', look: -0.32,
      armL: [-12, -96], armR: [24, 58],
      blink: blinkAt(t, 67, [], FPS),
    });

    // Maskot ön sağda [sarcastic] alaycı tonlama!
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 23, [3, 1, 4, 2, 0]);
    cast.mascot.place(800.56, 0.0, 0.72, cam, [1, 1, 1], 0.78, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sarcasmK > 0.20 ? 'smug' : 'neutral',
      brow: sarcasmK > 0.20 ? 0.35 : 0.10,
      look: -0.16,
      ...mg,
      mouth: quoting ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 6: 1865 DÖBLİNG AYDINLIK ODASI (x = 1000) — TRAJİK SON
  if (active === 'doblingOdasi') {
    // Semmelweis pencere ışığının altında başı eğik, omuzları düşük, yalnız
    const droop = Math.sin(t * 1.4) * 2;
    cast.semmelweis.show();
    cast.semmelweis.place(999.45, 0.0, -1.65, cam, [1, 1, 1], 0.87, 0);
    cast.semmelweis.castFrom(keyPos);
    cast.semmelweis.draw({
      expr: 'worried', look: -0.18, lookY: 0.35,
      lid: 0.38,
      armL: [14, -44], armR: [14, -44],
      tilt: 6 + droop * 0.4,
      lean: 3,
      blink: blinkAt(t, 71, [], FPS),
    });

    // Maskot ön sağda dingin/üzgün anlatım
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 27, [0, 4, 1, 2]);
    cast.mascot.place(1000.48, 0.0, 0.68, cam, [1, 1, 1], 0.80, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'worried', lid: 0.24, look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ---- SET 7: AYDINLIK PSİKOLOJİ STÜDYOSU (x = 1200) — [sighs] + SEMMELWEİS REFLEKSİ + [curious] SORU!
  if (active === 'psikolojiStudyo') {
    const isQuestion = t >= T.peki - 0.15;
    const showConcept = t >= T.psikolojide - 0.10;
    const cIn = showConcept ? backOut(clamp((t - (T.psikolojide - 0.10)) / 0.38, 0, 1)) : 0.001;
    const cOut = isQuestion ? 1 - S(clamp((t - (T.peki - 0.15)) / 0.24, 0, 1)) : 1;
    dyn.conceptBoard.scale.setScalar(Math.max(0.001, cIn * cOut));

    const qPop = isQuestion ? backOut(clamp((t - (T.peki - 0.05)) / 0.36, 0, 1)) : 0.001;
    dyn.qMark.scale.setScalar(qPop);
    dyn.qMark.rotation.y = Math.sin(t * 2.4) * 0.24;
    dyn.qMark.position.y = 2.26 + Math.sin(t * 3.8) * 0.05;

    // Altın KANIT kartı soldan uçup EGO KALKANI'na çarpıp geri seker (%100 kadraj içi, sıfır kenar taşması!)
    const cyc = ((Math.max(0, t - (T.bakin - 0.20))) * 0.48) % 1.0;
    const hitT = 0.48;
    let px, py, rotZ;
    if (cyc < hitT) {
      const u = S(cyc / hitT);
      px = mix(-1.08, -0.72, u);
      py = 1.54 + Math.sin(u * Math.PI) * 0.14;
      rotZ = mix(-0.14, 0.04, u);
    } else {
      const u = S((cyc - hitT) / (1 - hitT));
      px = mix(-0.72, -1.08, u);
      py = 1.54 - Math.sin(u * Math.PI) * 0.16;
      rotZ = mix(0.22, -0.18, u);
    }
    const impact = Math.exp(-Math.pow((cyc - hitT) / 0.07, 2));
    dyn.proofOrb.position.set(px, py, -1.40);
    dyn.proofOrb.rotation.z = rotZ;
    dyn.proofOrb.visible = !isQuestion;

    dyn.shieldGrp.scale.setScalar(isQuestion ? 0.001 : (1.0 + impact * 0.16));
    dyn.shieldGrp.rotation.y = Math.sin(t * 1.6) * 0.15;

    // Ortada modern kişi (kalkanın sağında, maskotun solunda %100 görünür!): elini refleksle kaldırıp gelen KANIT'ı geri iter!
    cast.modernKisi.show();
    cast.modernKisi.place(1200.22, 0.0, -1.96, cam, [1, 1, 1], 0.83, 0);
    cast.modernKisi.castFrom(keyPos);
    cast.modernKisi.draw({
      expr: isQuestion ? 'worried' : (impact > 0.35 ? 'angry' : 'smug'),
      look: -0.32,
      armL: [28 + impact * 24, 72 + impact * 18],
      armR: [-10, -88],
      lean: -impact * 4,
      blink: blinkAt(t, 79, [T.peki], FPS),
    });

    // Önde Maskot: [sighs] anında iç çekme, [curious] anında pürüzsüz kaymayla tam kadraj içi meraklı soru!
    const qSlide = S(clamp((t - (T.peki - 0.15)) / 0.55, 0, 1));
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 31, [1, 5, 2, 3, 4, 0], { sigh: sighK });
    cast.mascot.place(mix(1200.52, 1200.38, qSlide), 0.0, 0.68, cam, [1, 1, 1], 0.80, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.22 ? 'worried' : (isQuestion ? 'smug' : (t >= T.egonun ? 'focused' : 'neutral')),
      lid: sighK > 0.22 ? 0.38 : 0,
      brow: isQuestion ? 0.44 : (t >= T.psikolojide ? 0.18 : 0),
      look: isQuestion ? -0.06 : -0.14,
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
  pill(g, '1847 EL YIKAMA SKANDALI', width / 2, topY, width, ent(0.12, 0.26), ext(T.y1847 - 0.32), {
    bg: 'rgba(20, 42, 62, 0.90)', accent: '#f2c454', size: 35,
  });
  pill(g, 'VİYANA · 1847', width / 2, topY, width, ent(T.y1847 + 0.15), ext(T.otopsiden - 0.34), { accent: '#f2c454', size: 32 });
  pill(g, 'OTOPSİDEN DOĞUMA', width / 2, topY, width, ent(T.otopsiden + 0.15), ext(T.semmelweis2 - 0.34), { accent: '#e87862', size: 32 });
  pill(g, 'KLORLU ÇÖZELTİ', width / 2, topY, width, ent(T.semmelweis2 + 0.15), ext(T.ama - 0.34), { accent: '#58d8a8', size: 32 });
  pill(g, 'TIP AKADEMİSİ', width / 2, topY, width, ent(T.ama + 0.15), ext(T.yillar - 0.34), { accent: '#e86862', size: 32 });
  pill(g, 'DÖBLİNG · 1865', width / 2, topY, width, ent(T.yillar + 0.15), ext(T.bakin - 0.44), { accent: '#98b4d8', size: 32 });
  pill(g, 'SEMMELWEİS REFLEKSİ', width / 2, topY, width, ent(T.bakin - 0.05), ext(T.peki - 0.20), { accent: '#f4c658', size: 32 });
  pill(g, 'SENİN FİKRİN NE?', width / 2, topY, width, ent(T.peki + 0.12), ext(T.iste - 0.34), { accent: '#f4c858', size: 32 });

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
