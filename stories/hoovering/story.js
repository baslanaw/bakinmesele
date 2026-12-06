// hoovering — Geri Vakumlama Taktiği (Hoovering)
// MASTER-KURALLAR.md tam uyumlu (35.00 sn):
//   - 6 yepyeni, aydınlık, sıcak/soğuk dengeli ve 360° tam kapalı 3B mekan (whip pan & reverse whip-in'de sıfır siyah boşluk)
//   - Görünür ışık kaynakları (tavan lambaları, gün ışığı pencereleri, oyun tacı), gerçek düşen gölgeler, nötr zemin gölgesi
//   - Sabit anlatıcı maskot (MASCOT_LOOK) + gerçek ses vokal efekt haritasına senkronlu mimik/jest & yumuşak mikro kamera yaklaşması:
//       [sarcastic] 7.26..11.48s | [whispers] 17.52..23.28s | [sighs] 27.80..29.40s | [slowly] 33.46..35.00s
//   - 4 yepyeni özgün kadın/erkek yan karakter (saç, kıyafet, aksesuarla ayrışan; sakal/ağız çakışması yok)
//   - Koltuk/masa sahnelerinde gerçek oturma (seated: true), sıfır coplanar z-fighting ve sıfır clipping
//   - t = 0.00s açılış karesi ile t = DUR (35.00s) son karesi piksel piksel birebir aynı (kusursuz görsel + işitsel loop)
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'hoovering';
export const FPS = 30;
export let DUR = 35.00;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bell = (t, a, b, r = 0.22) => S(clamp((t - a) / r, 0, 1)) * S(clamp((b - t) / r, 0, 1));
const V = (...a) => new THREE.Vector3(...a);

// ---------------------------------------------------------------- ÖZGÜN 3B DOKULAR (AYDINLIK, SICAK-SOĞUK DENGELİ)
function parquetTex({ c1 = '#d8b48c', c2 = '#c9a278', line = '#9a7550', rep = [5, 5] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) {
    const y = r * 64;
    g.fillStyle = r % 2 === 0 ? c1 : c2;
    g.fillRect(0, y, 512, 62);
    g.fillStyle = line; g.fillRect(0, y + 62, 512, 2);
    const sx = (r % 2) * 128 + 64;
    g.fillRect(sx, y, 2, 64); g.fillRect(sx + 256, y, 2, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]); tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function tileTex({ c1 = '#e8eef5', c2 = '#d6e2ee', line = '#a6b8ca', rep = [6, 6] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const s = 128;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
    g.fillRect(x * s, y * s, s, s);
    g.strokeStyle = line; g.lineWidth = 3;
    g.strokeRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]); tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function wallPatternTex({ bg = '#cfe0ee', stripe = '#bdd2e4', dado = '#9db7cf', dadoLine = '#6f8ea8' } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  g.fillStyle = stripe;
  for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 22, 340);
  g.fillStyle = dado; g.fillRect(0, 340, 512, 172);
  g.fillStyle = dadoLine; g.fillRect(0, 336, 512, 8);
  g.strokeStyle = dadoLine; g.lineWidth = 4;
  for (let x = 24; x < 512; x += 128) g.strokeRect(x, 366, 80, 114);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1); tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function stonePathTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#d4ccb8'; g.fillRect(0, 0, 512, 512);
  const cols = ['#ddd5c2', '#cbc2ad', '#d8cfbc', '#c4bba5'];
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 48;
    for (let k = -1; k < 5; k++) {
      g.fillStyle = cols[(r * 3 + k + 4) % cols.length];
      g.beginPath(); g.roundRect(k * 128 + off + 4, r * 64 + 4, 120, 56, 8); g.fill();
      g.strokeStyle = '#9e9480'; g.lineWidth = 3; g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4); tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function windowNightTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  // Gece 02:14 gökyüzü: derin gece mavisi -> çivit lacivert -> ay ışığı ufku (saf siyah yok!)
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#131d42'); gr.addColorStop(0.55, '#1e3062'); gr.addColorStop(1, '#2c447c');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // Yumuşak yıldızlar
  const stars = [[64, 58, 3.2], [148, 92, 2.5], [210, 44, 3.0], [312, 68, 2.4], [430, 52, 3.4], [462, 134, 2.5], [88, 176, 2.4], [294, 152, 2.8], [392, 198, 2.6], [174, 206, 2.2]];
  for (const [sx, sy, sr] of stars) {
    g.fillStyle = 'rgba(255, 248, 218, 0.90)';
    g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  }
  // Ay halesi + parlak hilal ay
  const mh = g.createRadialGradient(368, 118, 12, 368, 118, 96);
  mh.addColorStop(0, 'rgba(255, 246, 204, 0.55)');
  mh.addColorStop(0.45, 'rgba(182, 208, 255, 0.22)');
  mh.addColorStop(1, 'rgba(30, 48, 98, 0)');
  g.fillStyle = mh; g.beginPath(); g.arc(368, 118, 96, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff5c8';
  g.beginPath(); g.arc(368, 118, 36, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1b2b58';
  g.beginPath(); g.arc(384, 108, 31, 0, Math.PI * 2); g.fill();
  // Uzak gece binaları & birkaç sıcak pencere ışığı
  g.fillStyle = '#19264e';
  for (const [bx, by, bw, bh] of [[12, 330, 96, 182], [104, 360, 84, 152], [184, 316, 102, 196], [282, 352, 94, 160], [372, 326, 130, 186]]) {
    g.fillRect(bx, by, bw, bh);
  }
  g.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[34, 358], [62, 396], [134, 388], [212, 348], [244, 382], [312, 378], [408, 356], [446, 392]]) {
    g.fillRect(wx, wy, 14, 18);
  }
  // Gece bahçe ağaç silüeti (ön alt)
  g.fillStyle = '#162848';
  g.beginPath(); g.arc(92, 468, 72, 0, Math.PI * 2); g.arc(256, 480, 82, 0, Math.PI * 2); g.arc(426, 466, 74, 0, Math.PI * 2); g.fill();
  // Pencere kayıtları (soğuk ay ışıklı açık gri-mavi)
  g.strokeStyle = '#9ab2d4'; g.lineWidth = 14;
  g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 260); g.lineTo(512, 260); g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function skyHorizonTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#5aa2ec'); gr.addColorStop(0.50, '#a8daf9'); gr.addColorStop(0.76, '#e6f4de'); gr.addColorStop(1, '#70b278');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(255,255,255,0.88)';
  for (const [cx, cy, rx, ry] of [[110, 95, 74, 24], [320, 74, 88, 26], [440, 148, 56, 18]]) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#62a66e';
  g.beginPath(); g.arc(80, 390, 90, 0, Math.PI * 2); g.arc(230, 405, 102, 0, Math.PI * 2); g.arc(410, 392, 92, 0, Math.PI * 2); g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(2, 1); tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- KARAKTERLER (§4.2 & §4.7 — 4 ÖZGÜN YAN KARAKTER + MASKOT)
export const LOOK = {
  mascot: MASCOT_LOOK,

  // 1) Elif — Ana karakter (mercan-gül modern elbise, krem şal, uzun kestane saç, kirpik, allık, inci kolye)
  elifKadin: {
    body: 'dress', cloth: '#d96b64', clothDark: '#a24640', bodice: '#c25750', chemise: '#fff8f0',
    sleeve: '#d96b64', hem: '#f6d884',
    hairStyle: 'long', hairColor: '#4c2c22',
    lashes: true, blush: true, earring: '#f6d268', acc: ['necklace'], beadColor: '#fff6e8',
    shoe: '#2c2228', height: 1.61, headW: 256, headH: 242, neutralShadow: true,
  },

  // 2) Mert — Manipülatör eski partner (koyu zeytin-yeşil ceket, kıvırcık siyah saç, sakalsız/temiz çene, ince kaş/keskin ifade)
  mertErkek: {
    body: 'coat', cloth: '#3a6658', clothDark: '#24453b', sleeve: '#3a6658', shirt: '#eef4f6',
    tie: '#8c3242', buttons: '#203830', pocket: true, hose: '#2c3442',
    hairStyle: 'curly', hairColor: '#221d24',
    shoe: '#202028', height: 1.69, headW: 266, headH: 248, neutralShadow: true,
  },

  // 3) Selin — Arkadaş (sıcak hardal elbise, deniz mavisi şal, topuz saç, kirpik, allık, küpe)
  selinKadin: {
    body: 'dress', cloth: '#d89b3c', clothDark: '#9e6d20', bodice: '#c4892e', chemise: '#fffaf0',
    sleeve: '#d89b3c', hem: '#3e7aa8',
    hairStyle: 'bun', hairColor: '#2c222a',
    lashes: true, blush: true, earring: '#f4d068', acc: ['shawl'], shawl: '#4a88b8',
    shoe: '#282228', height: 1.60, headW: 254, headH: 240, neutralShadow: true,
  },

  // 4) Kafe Çalışanı — Arka plan canlılığı (mint-turkuaz ceket, kısa kumral saç, gözlük)
  kafeErkek: {
    body: 'coat', cloth: '#3f8c8a', clothDark: '#2a6260', sleeve: '#3f8c8a', shirt: '#f8faf8',
    buttons: '#244e4c', pocket: true, hose: '#344052',
    hairStyle: 'short', hairColor: '#7a5234', glasses: '#26202a',
    shoe: '#262228', height: 1.66, headW: 262, headH: 244, neutralShadow: true,
  },
};

// ---------------------------------------------------------------- 3B YARDIMCI İNŞA (SIFIR COPLANAR & TAM KAPALI 360°)
function shadows(g) {
  g.traverse(o => {
    if (o.isMesh) {
      o.receiveShadow = true;
      if (o.material && !o.material.transparent) o.castShadow = true;
    }
  });
}
function mat(col, extra = {}) { return new THREE.MeshLambertMaterial({ color: col, ...extra }); }

function lampFixture(g, x, y, z, { r = 0.22, col = 0xffdf96, intensity = 5.4, range = 16, shadeCol = '#3b648c', cordLen = 2.4 } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, cordLen, 8), mat('#303846'));
  cord.position.y = cordLen / 2; grp.add(cord);
  const shadeM = new THREE.Mesh(new THREE.ConeGeometry(r * 1.65, r * 1.05, 16, 1, true), mat(shadeCol, { side: THREE.DoubleSide }));
  shadeM.position.y = 0.12; grp.add(shadeM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(r * 0.72, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.5, 1.95, 1.0) }));
  bulb.layers.set(1); grp.add(bulb);
  const pl = new THREE.PointLight(col, intensity, range, 1);
  pl.position.y = -0.18; grp.add(pl);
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
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
  mesh.layers.set(1);
  return { c, ctx, tex, mesh };
}

function makeBubble(title, subtitle, { bg = '#ffffff', border = '#366898', titleCol = '#1c2b3c', subCol = '#4a6078', w = 1.65, h = 0.68, urgent = false } = {}) {
  const b = makeCanvasBoard(w, h, 560, 230);
  const g = b.ctx;
  g.clearRect(0, 0, 560, 230);
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(14, 14, 532, 180, 34); g.fill();
  g.strokeStyle = border; g.lineWidth = 10; g.stroke();
  // Kuyruk
  g.fillStyle = bg;
  g.beginPath(); g.moveTo(96, 190); g.lineTo(74, 222); g.lineTo(132, 190); g.closePath(); g.fill();
  g.strokeStyle = border; g.lineWidth = 8; g.stroke();
  // İkon noktası
  g.fillStyle = urgent ? '#e03e3e' : '#3a8ad8';
  g.beginPath(); g.arc(62, 104, 22, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 30px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(urgent ? '!' : '✉', 62, 105);
  // Metin
  g.textAlign = 'left';
  g.fillStyle = titleCol; g.font = '900 40px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText(title, 102, subtitle ? 86 : 106);
  if (subtitle) {
    g.fillStyle = subCol; g.font = '700 28px "Segoe UI", "Arial", sans-serif';
    g.fillText(subtitle, 102, 138);
  }
  b.tex.needsUpdate = true;
  return b.mesh;
}

// Sıfır coplanar berjer koltuk (§4.4: tüm parçalar 3-6 cm ayrık!)
function buildArmchair(col = '#3e729e', dark = '#2a5274') {
  const grp = new THREE.Group();
  const legMat = mat('#6e4c30');
  for (const [lx, lz] of [[-0.46, -0.34], [0.46, -0.34], [-0.46, 0.34], [0.46, 0.34]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.24, 10), legMat);
    leg.position.set(lx, 0.12, lz); grp.add(leg);
  }
  // Taban kasası
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.18, 0.84), mat(dark));
  base.position.set(0, 0.33, 0); grp.add(base);
  // Oturma minderi (tabandan 3 cm dar ve 3 cm önde — sıfır coplanar!)
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.18, 0.78), mat(col));
  seat.position.set(0, 0.52, 0.04); grp.add(seat);
  // Sırtlık (minderin 6 cm gerisinde — sıfır coplanar!)
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.82, 0.20), mat(col));
  back.position.set(0, 0.90, -0.40); grp.add(back);
  // Kolçaklar (minderin dışında ±0.56 ve farklı derinlikte — sıfır coplanar!)
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.72), mat(dark));
    arm.position.set(sx * 0.58, 0.64, -0.02); grp.add(arm);
  }
  return grp;
}

function buildPlant(x, z, s = 1) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.17 * s, 0.42 * s, 12), mat('#c8764c'));
  pot.position.y = 0.21 * s; grp.add(pot);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * s, 0.25 * s, 0.07 * s, 12), mat('#b2623c'));
  rim.position.y = 0.43 * s; grp.add(rim);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.21 * s, 0.21 * s, 0.04 * s, 10), mat('#564030'));
  soil.position.y = 0.41 * s; grp.add(soil);
  const leafMat = mat('#4e9858');
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.19 * s, 10, 8), leafMat);
    lf.scale.set(0.7, 1.5, 0.5);
    lf.position.set(Math.cos(a) * 0.17 * s, (0.66 + (i % 2) * 0.14) * s, Math.sin(a) * 0.17 * s);
    lf.rotation.z = Math.cos(a) * 0.35;
    grp.add(lf);
  }
  return grp;
}

// ---------------------------------------------------------------- SET 0 (x=0): GECE 02:14 PENCERE ÖNÜ OTURMA KÖŞESİ (Hook + Kusursuz Loop)
function buildLivingSet() {
  const g = new THREE.Group(); g.position.set(0, 0, 0);
  // Okunaklı, sıcak-soğuk dengeli gece odası: gece laciverti duvarlar + sıcak ahşap parke + sıcak abajur/sarkıt havuzu (§4.4)
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: parquetTex({ c1: '#866b58', c2: '#785e4c', line: '#5a4438', rep: [5, 5] }) }),
    wallMat: mat('#ffffff', { map: wallPatternTex({ bg: '#4e6288', stripe: '#44577c', dado: '#394a6c', dadoLine: '#283652' }) }),
    sideMat: mat('#43557a'),
    ceilMat: mat('#3e4e72'),
  });

  // Yumuşak krem-bej halı (sıcak lamba altında okunaklı, y=0.014 — sıfır z-fighting!)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.022, 3.0), mat('#b8a496'));
  rug.position.set(-0.3, 0.011, -1.55); g.add(rug);
  const rugBorder = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.026, 2.6), mat('#9e8a7e'));
  rugBorder.position.set(-0.3, 0.013, -1.55); g.add(rugBorder);

  // Arka duvarda büyük GECE penceresi (hilal ay + yıldızlar + gece şehri, z=-6.90 -> 10 cm önde!)
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(3.30, 2.85, 0.16), mat('#8ea6c8'));
  winFrame.position.set(-0.6, 2.90, -6.90); g.add(winFrame);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 2.52), new THREE.MeshBasicMaterial({ map: windowNightTex() }));
  winGlass.position.set(-0.6, 2.90, -6.79); winGlass.layers.set(1); g.add(winGlass);
  // Pencereden süzülen serin mavi ay ışığı demeti (sıcak lamba ile kontrast!)
  g.add(beam(g, V(-0.6, 3.4, -6.6), V(-0.2, 0.2, -1.2), { r0: 0.9, r1: 2.3, color: 0x8eb8ff, strength: 0.16 }));

  // Berjer koltuk (z=-2.80 -> minder ön kenarı -2.37; Elif z=-2.28'de seated: true oturur -> sıfır clipping!)
  const chair = buildArmchair('#4674a2', '#2f5378');
  chair.position.set(-0.78, 0, -2.80); g.add(chair);

  // Yuvarlak ahşap sehpa (x=0.22, z=-1.92) + üzerinde parlak ekranlı gece telefonu!
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.07, 18), mat('#9a6c44'));
  tableTop.position.set(0.22, 0.62, -1.92); g.add(tableTop);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + 0.4;
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.60, 8), mat('#6e4a2c'));
    lg.position.set(0.22 + Math.cos(a) * 0.28, 0.30, -1.92 + Math.sin(a) * 0.28); g.add(lg);
  }

  // Markasız telefon (gece karanlığında parlak mavi-beyaz ekran ışığı!)
  const phoneGrp = new THREE.Group();
  phoneGrp.position.set(0.22, 0.72, -1.92);
  const phBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.36), mat('#242b3c'));
  phoneGrp.add(phBody);
  const phScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.30),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.6, 2.0, 2.6) })
  );
  phScreen.rotation.x = -Math.PI / 2; phScreen.position.y = 0.026; phScreen.layers.set(1);
  phoneGrp.add(phScreen);
  const phoneLight = new THREE.PointLight(0x88ccff, 2.2, 4.5, 1);
  phoneLight.position.set(0, 0.28, 0); phoneGrp.add(phoneLight);
  g.add(phoneGrp);

  // Telefon üstü bildirim halkası + "1 YENİ MESAJ" havada ikon
  const pingRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.26, 28),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.8, 0.65), side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  pingRing.rotation.x = -Math.PI / 2; pingRing.position.set(0.22, 0.77, -1.92); pingRing.layers.set(1);
  g.add(pingRing);

  const msgIcon = makeBubble('1 YENİ MESAJ', '02:14 · Bilinmeyen değil...', {
    bg: '#fffdf8', border: '#e88b3a', titleCol: '#1b2b3e', subCol: '#8a5220', w: 1.42, h: 0.58,
  });
  msgIcon.position.set(0.22, 1.38, -1.86); g.add(msgIcon);

  // Dekor kitaplık (sol arka) + saksı bitkisi (sağ arka)
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.30, 2.20, 0.42), mat('#6c4b34'));
  shelf.position.set(-2.90, 1.10, -5.90); g.add(shelf);
  const bookCols = ['#c8564e', '#4a80b0', '#d8ae48', '#529462', '#8c5ea6'];
  for (let row = 0; row < 3; row++) {
    for (let bi = 0; bi < 5; bi++) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.28), mat(bookCols[(row + bi) % 5]));
      bk.position.set(-3.32 + bi * 0.21, 0.44 + row * 0.62, -5.74); g.add(bk);
    }
  }
  g.add(buildPlant(2.30, -4.60, 1.15));

  // Gece ışıkları (STIL_KITABI §3 + MASTER-KURALLAR §4.4):
  //   Serin lacivert-mavi gece ortam ışığı + sıcak sarı tavan lambası + yumuşak ay spotu (oda gece hissi verir ama tamamen net ve okunaklı!)
  lampFixture(g, 0.35, 3.55, -1.65, { r: 0.23, col: 0xffd27c, intensity: 4.4, shadeCol: '#2e4a72', cordLen: 2.6 });
  g.add(new THREE.HemisphereLight(0x7c9ee0, 0x3b4868, 1.05));
  const moon = new THREE.SpotLight(0xaac8ff, 2.5, 24, 0.95, 0.55, 0);
  moon.position.set(-1.0, 4.5, -4.4); moon.target.position.set(-0.2, 0.4, -1.8);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); g.add(moon, moon.target);

  shadows(g);
  return { g, phoneGrp, pingRing, msgIcon };
}

// ---------------------------------------------------------------- SET 1 (x=200): GÜNEŞLİ KAFE TERASI / SOKAK (Mesajlar + [sarcastic])
function buildTerraceSet() {
  const g = new THREE.Group(); g.position.set(200, 0, 0);
  // 360° tam kapalı aydınlık dış mekan kutusu (sıfır siyah boşluk!)
  closedRoom(g, {
    w: 18, h: 7.5, d: 16,
    floorMat: mat('#ffffff', { map: stonePathTex() }),
    wallMat: mat('#ffffff', { map: skyHorizonTex() }),
    sideMat: mat('#a4d4f6'),
    ceilMat: mat('#76b8f0'),
  });

  // Arka planda pastel teras kafe cephesi (z=-6.20, duvar -8.00'den önde -> sıfır coplanar!)
  const facade = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.4, 1.2), mat('#fae8c8'));
  facade.position.set(-0.4, 2.2, -6.20); g.add(facade);
  // Mavi-beyaz çizgili tente (sıcak-soğuk dengesi!)
  for (let i = 0; i < 9; i++) {
    const aw = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 1.55), mat(i % 2 === 0 ? '#4288c4' : '#ffffff'));
    aw.position.set(-4.8 + i * 1.12, 3.25, -4.95); aw.rotation.x = 0.24; g.add(aw);
  }
  // Kafe penceresi + kapı
  const cWin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 0.12), mat('#e0f2ff'));
  cWin.position.set(-2.2, 1.85, -5.54); g.add(cWin);
  const cDoor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 0.14), mat('#8a6242'));
  cDoor.position.set(1.8, 1.30, -5.53); g.add(cDoor);

  // Teras masası (sağ arka)
  const bTable = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.07, 16), mat('#f8f6f0'));
  bTable.position.set(1.85, 0.90, -3.70); g.add(bTable);
  const bLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.88, 10), mat('#3a4a5e'));
  bLeg.position.set(1.85, 0.44, -3.70); g.add(bLeg);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 10), mat('#d86b58'));
  cup.position.set(1.74, 0.99, -3.65); g.add(cup);

  // Saksılı ağaçlar & yeşil çit
  g.add(buildPlant(-3.40, -4.20, 1.35));
  g.add(buildPlant(3.10, -4.10, 1.30));

  // Parlak güneş küresi (görünür ışık kaynağı!)
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(0.40, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.8, 2.3, 1.2) }));
  sunBall.position.set(1.6, 4.7, -5.4); sunBall.layers.set(1); g.add(sunBall);

  // 3 Kompakt Mesaj Balonu (%100 kadraj içi, üst hap etiketiyle çakışmaz ve Elif'in yüzünü kapatmaz!)
  const b1 = makeBubble('"Eşyan kalmış"', 'Uğrayıp vereyim mi?', { bg: '#ffffff', border: '#3e84c2', titleCol: '#182838', subCol: '#4c6680', w: 1.16, h: 0.42 });
  b1.position.set(-0.22, 2.30, -1.65); b1.visible = false; g.add(b1);

  const b2 = makeBubble('"Rüyamda gördüm"', 'Merak ettim seni...', { bg: '#fffaf4', border: '#d88838', titleCol: '#24201c', subCol: '#785838', w: 1.18, h: 0.42 });
  b2.position.set(0.14, 1.88, -1.55); b2.visible = false; g.add(b2);

  const b3 = makeBubble('ACİL KRİZ!', 'Tek güvendiğim sensin!', { bg: '#fff2f2', border: '#d83a3a', titleCol: '#8a1414', subCol: '#a23232', w: 1.16, h: 0.42, urgent: true });
  b3.position.set(-0.14, 1.46, -1.45); b3.visible = false; g.add(b3);

  // Aydınlık gündüz güneşi + ön cephe dolgu ışığı (arka cephe asla karanlık kalmaz!)
  g.add(new THREE.HemisphereLight(0xe4f4ff, 0xa2b69a, 1.55));
  const fillLight = new THREE.PointLight(0xfff4d8, 4.8, 22, 1);
  fillLight.position.set(-0.2, 3.6, 1.8); g.add(fillLight);
  const sun = new THREE.SpotLight(0xfff2cc, 4.2, 30, 1.05, 0.45, 0);
  sun.position.set(2.2, 5.4, 1.4); sun.target.position.set(-0.2, 1.2, -4.5);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); g.add(sun, sun.target);

  shadows(g);
  return { g, b1, b2, b3 };
}

// ---------------------------------------------------------------- SET 2 (x=400): AYDINLIK STÜDYO & MARKASIZ SÜPÜRGE METAFORU (Hoovering)
function buildVacuumSet() {
  const g = new THREE.Group(); g.position.set(400, 0, 0);
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: tileTex({ c1: '#eef3f8', c2: '#dce6f0', line: '#b2c4d6', rep: [6, 6] }) }),
    wallMat: mat('#ffffff', { map: wallPatternTex({ bg: '#d0e2f2', stripe: '#bed4e8', dado: '#9cb8d4', dadoLine: '#6c8caa' }) }),
    sideMat: mat('#c0d6ea'),
    ceilMat: mat('#e6f0fa'),
  });

  // Arka duvarda kavram panosu (üst %17.8 hap etiketinin ALTINDA konumlanır -> sıfır çakışma!)
  const board = makeCanvasBoard(2.45, 0.88, 768, 276);
  {
    const ctx = board.ctx;
    ctx.fillStyle = '#1e324a'; ctx.beginPath(); ctx.roundRect(10, 10, 748, 256, 28); ctx.fill();
    ctx.strokeStyle = '#f2c454'; ctx.lineWidth = 10; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffcf5c'; ctx.font = '900 76px "Segoe UI Black", "Arial Black", sans-serif';
    ctx.fillText('HOOVERING', 384, 104);
    ctx.fillStyle = '#e8f2fc'; ctx.font = '800 40px "Segoe UI", "Arial", sans-serif';
    ctx.fillText('GERİ VAKUMLAMA TAKTİĞİ', 384, 192);
    board.tex.needsUpdate = true;
  }
  board.mesh.position.set(0.0, 2.38, -5.60); g.add(board.mesh);

  // Jenerik, markasız karikatür elektrikli süpürge (sağda, %100 kadraj içi!)
  const vac = new THREE.Group();
  vac.position.set(0.50, 0, -2.55);
  vac.scale.setScalar(0.72);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 1.15, 18), mat('#d9524c'));
  body.rotation.z = Math.PI / 2; body.position.set(0.28, 0.54, 0); vac.add(body);
  const capFront = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), mat('#f4efe4'));
  capFront.position.set(-0.30, 0.54, 0); vac.add(capFront);
  const capBack = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), mat('#b83c36'));
  capBack.position.set(0.84, 0.54, 0); vac.add(capBack);
  for (const sz of [-0.52, 0.52]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.10, 16), mat('#2d3646'));
    wh.rotation.x = Math.PI / 2; wh.position.set(0.55, 0.26, sz); vac.add(wh);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.13, 12), mat('#e8eef4'));
    hub.rotation.x = Math.PI / 2; hub.position.set(0.55, 0.26, sz); vac.add(hub);
  }
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.16), mat('#344254'));
  handle.position.set(0.32, 1.06, 0); vac.add(handle);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.08, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.0, 2.2, 1.1) }));
  btn.position.set(0.72, 1.02, 0); btn.layers.set(1); vac.add(btn);

  const hosePts = [V(-0.72, 0.58, 0), V(-1.08, 0.96, 0.08), V(-1.38, 1.10, 0.06), V(-1.66, 0.96, 0.02)];
  const hoseCurve = new THREE.CatmullRomCurve3(hosePts);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 22, 0.10, 12, false), mat('#465466'));
  vac.add(hose);
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 16, 1, true), mat('#323e4e', { side: THREE.DoubleSide }));
  nozzle.rotation.z = -Math.PI / 2; nozzle.position.set(-1.84, 0.96, 0.02); vac.add(nozzle);
  g.add(vac);

  // Vakum hava akımı halkaları (Elif'ten süpürge ağzına doğru hızla emilen 5 parlak halka!)
  const airRings = [];
  for (let i = 0; i < 5; i++) {
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.20, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.4, 2.1, 2.6), side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    r.rotation.y = Math.PI / 2;
    r.layers.set(1); r.visible = false;
    g.add(r); airRings.push(r);
  }

  // Işıklar
  lampFixture(g, -0.4, 3.85, -1.9, { r: 0.24, col: 0xffe4a4, intensity: 5.5, shadeCol: '#426b96', cordLen: 2.3 });
  lampFixture(g, 1.3, 3.85, -2.5, { r: 0.20, col: 0xffdea0, intensity: 4.2, shadeCol: '#426b96', cordLen: 2.3 });
  g.add(new THREE.HemisphereLight(0xd6ebff, 0x8698ae, 1.25));
  const key = new THREE.SpotLight(0xfff0cc, 3.2, 22, 0.9, 0.45, 0);
  key.position.set(1.4, 4.4, 0.5); key.target.position.set(-0.2, 0.6, -2.5);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); g.add(key, key.target);

  shadows(g);
  return { g, vac, airRings, board: board.mesh };
}

// ---------------------------------------------------------------- SET 3 (x=600): AYDINLIK GÖZLEM / ETKİ TESTİ ODASI ([whispers] + "Bakın, mesele...")
function buildGaugeSet() {
  const g = new THREE.Group(); g.position.set(600, 0, 0);
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: parquetTex({ c1: '#c8d2dc', c2: '#b8c4d0', line: '#8e9eae', rep: [5, 5] }) }),
    wallMat: mat('#ffffff', { map: wallPatternTex({ bg: '#c8d8ec', stripe: '#b6c9e0', dado: '#8ca6c4', dadoLine: '#5c7898' }) }),
    sideMat: mat('#b8cce2'),
    ceilMat: mat('#dce8f6'),
  });

  // Arka duvarda kompakt "ETKİ TESTİ" analog kadranı (%100 kadraj içi & üst hap etiketinin altında!)
  const gaugeBoard = makeCanvasBoard(1.86, 1.28, 640, 440);
  gaugeBoard.mesh.position.set(-0.08, 2.24, -3.55); g.add(gaugeBoard.mesh);

  // "ÖZLEM" kalbi + kırmızı çarpı (tam ortada-solda görünür, çarpı atılınca sönümlenir!)
  const noLove = makeCanvasBoard(1.06, 0.90, 320, 270);
  noLove.mesh.position.set(-0.56, 2.22, -2.35); noLove.mesh.visible = false; g.add(noLove.mesh);

  // Gözlem masası (z=-2.35; derinlik 0.68 -> arka kenar -2.69; Mert z=-2.88'de ayakta -> 19 cm geride, sıfır clipping!)
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.10, 0.68), mat('#7a583a'));
  desk.position.set(-0.12, 0.88, -2.35); g.add(desk);
  for (const sx of [-1.05, 1.05]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.84, 0.54), mat('#4e3826'));
    leg.position.set(-0.12 + sx, 0.42, -2.35); g.add(leg);
  }
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.28), mat('#344258'));
  consoleBox.position.set(-0.12, 1.00, -2.32); g.add(consoleBox);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.6, 0.9, 0.6) }));
  led.position.set(0.04, 1.09, -2.26); led.layers.set(1); g.add(led);

  // Işıklar
  lampFixture(g, -0.10, 3.85, -2.15, { r: 0.24, col: 0xffdf96, intensity: 5.4, shadeCol: '#2e4e74', cordLen: 2.3 });
  g.add(new THREE.HemisphereLight(0xcce2ff, 0x7c8ea8, 1.2));
  const key = new THREE.SpotLight(0xffebc2, 3.4, 22, 0.85, 0.5, 0);
  key.position.set(1.2, 4.3, 0.6); key.target.position.set(-0.1, 0.8, -2.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); g.add(key, key.target);

  shadows(g);
  return { g, gaugeBoard, noLove, led };
}

function drawGauge(board, pct) {
  const g = board.ctx;
  g.clearRect(0, 0, 640, 440);
  g.fillStyle = '#1b2c44'; g.beginPath(); g.roundRect(12, 12, 616, 416, 30); g.fill();
  g.strokeStyle = '#f2c454'; g.lineWidth = 10; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffcf5c'; g.font = '900 40px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText('HÂLÂ ETKİM VAR MI?', 320, 66);

  // Yarım daire yay
  const cx = 320, cy = 326, r = 172;
  const zones = [
    [Math.PI, Math.PI * 1.33, '#58b474'],
    [Math.PI * 1.33, Math.PI * 1.66, '#f2b844'],
    [Math.PI * 1.66, Math.PI * 2.00, '#e24844'],
  ];
  for (const [a0, a1, col] of zones) {
    g.strokeStyle = col; g.lineWidth = 34; g.lineCap = 'butt';
    g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
  }
  // İbre
  const ang = Math.PI + clamp(pct, 0, 100) / 100 * Math.PI;
  g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * (r - 22), cy + Math.sin(ang) * (r - 22)); g.stroke();
  g.fillStyle = '#ffcf5c'; g.beginPath(); g.arc(cx, cy, 22, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 50px "Segoe UI Black", "Arial Black", sans-serif';
  g.fillText(`%${Math.round(pct)}`, cx, 384);
  board.tex.needsUpdate = true;
}

function drawNoLove(board, crossK) {
  const g = board.ctx;
  g.clearRect(0, 0, 320, 270);
  g.fillStyle = 'rgba(24, 40, 62, 0.90)'; g.beginPath(); g.roundRect(10, 10, 300, 250, 28); g.fill();
  g.strokeStyle = '#92b8e2'; g.lineWidth = 6; g.stroke();
  // Kalp
  g.fillStyle = '#e86874';
  g.beginPath();
  g.moveTo(160, 178);
  g.bezierCurveTo(96, 130, 86, 68, 130, 62);
  g.bezierCurveTo(150, 58, 160, 76, 160, 84);
  g.bezierCurveTo(160, 76, 170, 58, 190, 62);
  g.bezierCurveTo(234, 68, 224, 130, 160, 178);
  g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 32px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('ÖZLEM', 160, 220);
  // Animasyonlu kırmızı çarpı!
  if (crossK > 0.01) {
    g.strokeStyle = '#ff3e3e'; g.lineWidth = 18; g.lineCap = 'round';
    const k1 = clamp(crossK * 2, 0, 1), k2 = clamp(crossK * 2 - 1, 0, 1);
    g.beginPath(); g.moveTo(86, 48); g.lineTo(mix(86, 234, k1), mix(48, 194, k1)); g.stroke();
    if (k2 > 0) {
      g.beginPath(); g.moveTo(234, 48); g.lineTo(mix(234, 86, k2), mix(48, 194, k2)); g.stroke();
    }
  }
  board.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- SET 4 (x=800): AYDINLIK OYUN KÖŞESİ / KOLLU MAKİNE (Aralıklı Pekiştirme)
function buildSlotSet() {
  const g = new THREE.Group(); g.position.set(800, 0, 0);
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: tileTex({ c1: '#e6eff8', c2: '#d2e0ee', line: '#9db4ca', rep: [6, 6] }) }),
    wallMat: mat('#ffffff', { map: wallPatternTex({ bg: '#c8dbf0', stripe: '#b4cbe4', dado: '#8ca8c8', dadoLine: '#5c7c9e' }) }),
    sideMat: mat('#bad0e6'),
    ceilMat: mat('#e0ecf8'),
  });

  // Jenerik, markasız 3B kollu oyun makinesi (sağ-ortada, %100 kadraj içi, sıfır coplanar!)
  const slot = new THREE.Group();
  slot.position.set(0.22, 0, -2.75);
  slot.scale.setScalar(0.76);

  const cabBase = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.05, 1.08), mat('#365278'));
  cabBase.position.set(0, 0.525, 0); slot.add(cabBase);
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.48, 0.96), mat('#d84c48'));
  cabTop.position.set(0, 1.80, -0.02); slot.add(cabTop);
  // Üst altın taç + parlak ampuller (görünür ışık kaynağı!)
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.34, 0.88), mat('#f2c24c'));
  crown.position.set(0, 2.72, -0.02); slot.add(crown);
  const crownBulbs = [];
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 10, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.6, 2.1, 0.9) })
    );
    b.position.set(-0.56 + i * 0.28, 2.72, 0.48); b.layers.set(1);
    slot.add(b); crownBulbs.push(b);
  }

  // 3 Makaralı ekran (ön yüzden 6 cm önde -> sıfır coplanar!)
  const reelBoard = makeCanvasBoard(1.42, 0.88, 600, 370);
  reelBoard.mesh.position.set(0, 1.82, 0.52); slot.add(reelBoard.mesh);

  // Sağdaki çekme kolu (pivot noktası etrafında döner!)
  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.90, 1.56, 0.02);
  const armBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.92, 10), mat('#d6dce4'));
  armBar.position.set(0.14, 0.42, 0); armBar.rotation.z = -0.26; leverPivot.add(armBar);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), mat('#f2c24c'));
  knob.position.set(0.27, 0.86, 0); leverPivot.add(knob);
  slot.add(leverPivot);

  g.add(slot);

  // Işıklar
  lampFixture(g, -0.35, 3.85, -1.70, { r: 0.24, col: 0xffe09a, intensity: 5.5, shadeCol: '#385e88', cordLen: 2.3 });
  g.add(new THREE.HemisphereLight(0xd4e8ff, 0x8294ac, 1.2));
  const key = new THREE.SpotLight(0xfff0c8, 3.4, 22, 0.9, 0.45, 0);
  key.position.set(1.3, 4.4, 0.7); key.target.position.set(-0.3, 1.2, -2.6);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); g.add(key, key.target);

  shadows(g);
  return { g, reelBoard, leverPivot, crownBulbs };
}

function drawSlotReels(board, t, tWarm, tCold, tLock) {
  const g = board.ctx;
  g.clearRect(0, 0, 600, 370);
  g.fillStyle = '#182438'; g.beginPath(); g.roundRect(8, 8, 584, 354, 24); g.fill();
  g.strokeStyle = '#f2c454'; g.lineWidth = 10; g.stroke();

  const locked = t >= tLock;
  const labels = [
    t >= tWarm ? 'HOT' : 'SPIN',
    t >= tCold ? 'COLD' : 'SPIN',
    locked ? 'HOT' : 'SPIN',
  ];
  const sym = (kind, cx, cy) => {
    if (kind === 'HOT') {
      g.fillStyle = '#ff5652';
      g.beginPath();
      g.moveTo(cx, cy + 44);
      g.bezierCurveTo(cx - 54, cy + 4, cx - 58, cy - 42, cx - 22, cy - 46);
      g.bezierCurveTo(cx - 6, cy - 48, cx, cy - 32, cx, cy - 26);
      g.bezierCurveTo(cx, cy - 32, cx + 6, cy - 48, cx + 22, cy - 46);
      g.bezierCurveTo(cx + 58, cy - 42, cx + 54, cy + 4, cx, cy + 44);
      g.fill();
      g.fillStyle = '#8a1818'; g.font = '900 24px "Segoe UI Black", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('SICAK', cx, cy + 76);
    } else {
      g.strokeStyle = '#3a9ee8'; g.lineWidth = 10; g.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI / 3;
        g.beginPath();
        g.moveTo(cx - Math.cos(a) * 38, cy - Math.sin(a) * 38);
        g.lineTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38);
        g.stroke();
      }
      g.fillStyle = '#1c5e96'; g.font = '900 24px "Segoe UI Black", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('SOĞUK', cx, cy + 76);
    }
  };

  for (let i = 0; i < 3; i++) {
    const x = 34 + i * 184;
    g.fillStyle = labels[i] === 'HOT' ? '#fff4e8' : (labels[i] === 'COLD' ? '#ebf6ff' : '#f4f6fa');
    g.beginPath(); g.roundRect(x, 42, 164, 244, 16); g.fill();
    g.strokeStyle = '#4c627e'; g.lineWidth = 5; g.stroke();
    const cx = x + 82, cy = 148;
    if (labels[i] === 'SPIN') {
      const alt = Math.floor(t * 14 + i) % 2 === 0 ? 'HOT' : 'COLD';
      g.save(); g.globalAlpha = 0.65;
      sym(alt, cx, cy + Math.sin(t * 36 + i) * 26);
      g.restore();
    } else {
      sym(labels[i], cx, cy);
    }
  }
  // Alt bant: kilit durumu
  g.fillStyle = locked ? '#e84844' : '#324864';
  g.beginPath(); g.roundRect(34, 302, 532, 44, 12); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 26px "Segoe UI Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(locked ? 'BEYİN KİLİTLENDİ!' : 'ARALIKLI ÖDÜL DÖNGÜSÜ', 300, 325);
  board.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- SET 5 (x=1000): İKİLİ KONTROL SAHNESİ ([sighs] + Öfkeli Cevap → Kontrol Ona Geçer)
function buildControlSet() {
  const g = new THREE.Group(); g.position.set(1000, 0, 0);
  closedRoom(g, {
    w: 15, h: 6.2, d: 14,
    floorMat: mat('#ffffff', { map: parquetTex({ c1: '#d2b494', c2: '#c4a482', line: '#947454', rep: [5, 5] }) }),
    wallMat: mat('#ffffff', { map: wallPatternTex({ bg: '#d6e2ee', stripe: '#c4d4e6', dado: '#9cb0c8', dadoLine: '#6e86a2' }) }),
    sideMat: mat('#c4d4e4'),
    ceilMat: mat('#e6eef8'),
  });

  // Arka duvarda ince bölme çizgisi (karakterleri ve panoyu asla kesmez!)
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.10, 4.4, 0.16), mat('#6c84a2'));
  divider.position.set(0.0, 2.2, -4.60); g.add(divider);

  // Öfkeli cevap balonu (Elif'ten Mert'e doğru %100 kadraj içi uçar!)
  const angryMsg = makeBubble('YETER ARTIK!', 'Bana bir daha yazma!!', {
    bg: '#fff0f0', border: '#e03c3c', titleCol: '#981414', subCol: '#b03434', w: 1.24, h: 0.48, urgent: true,
  });
  angryMsg.position.set(-0.65, 1.85, -1.65); angryMsg.visible = false; g.add(angryMsg);

  // Ortada üst-orta: "KONTROL İBRESİ" panosu (%100 kadraj içi & üst hap etiketinin altında!)
  const ctrlBoard = makeCanvasBoard(1.90, 0.94, 560, 280);
  ctrlBoard.mesh.position.set(0.0, 2.46, -3.15); g.add(ctrlBoard.mesh);

  // İki yanında sade sehpalar
  const tblL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.56), mat('#9e744e'));
  tblL.position.set(-1.75, 0.36, -2.55); g.add(tblL);
  const tblR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.56), mat('#4c6078'));
  tblR.position.set(1.75, 0.36, -2.55); g.add(tblR);

  // Işıklar
  lampFixture(g, -0.95, 3.75, -2.10, { r: 0.21, col: 0xffdf9c, intensity: 4.8, shadeCol: '#b8524a', cordLen: 2.4 });
  lampFixture(g, 0.95, 3.75, -2.10, { r: 0.21, col: 0xd6ecff, intensity: 4.8, shadeCol: '#325a82', cordLen: 2.4 });
  g.add(new THREE.HemisphereLight(0xd6e8ff, 0x8696ac, 1.18));
  const key = new THREE.SpotLight(0xfff0cc, 3.2, 22, 0.9, 0.45, 0);
  key.position.set(0.2, 4.4, 0.8); key.target.position.set(0, 0.8, -2.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); g.add(key, key.target);

  shadows(g);
  return { g, angryMsg, ctrlBoard };
}

function drawCtrlBoard(board, fillK) {
  const g = board.ctx;
  g.clearRect(0, 0, 560, 280);
  g.fillStyle = '#1b2c44'; g.beginPath(); g.roundRect(10, 10, 540, 260, 26); g.fill();
  g.strokeStyle = fillK > 0.85 ? '#ff5852' : '#f2c454'; g.lineWidth = 10; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffffff'; g.font = '900 40px "Segoe UI Black", sans-serif';
  g.fillText('KONTROL İBRESİ', 280, 68);
  // Bar arka plan
  g.fillStyle = '#2d4462'; g.beginPath(); g.roundRect(46, 118, 468, 54, 18); g.fill();
  const fw = Math.max(12, 468 * clamp(fillK, 0, 1));
  g.fillStyle = fillK > 0.75 ? '#e84844' : '#f2b844';
  g.beginPath(); g.roundRect(46, 118, fw, 54, 18); g.fill();
  g.fillStyle = '#ffdf6e'; g.font = '900 32px "Segoe UI Black", sans-serif';
  g.fillText(fillK > 0.85 ? 'KONTROL ONA GEÇTİ (%100)' : `%${Math.round(fillK * 100)}`, 280, 218);
  board.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- SAHNE YÖNETİMİ
let sets, dyn, cast, cp, T;

export async function setup(ctx) {
  const { scene, words } = ctx;
  DUR = 35.00;
  scene.background = new THREE.Color('#c8ddf2');

  const norm = s => s.toLocaleLowerCase('tr-TR').replace(/^["'“”]+|["'“”.,:;!?]+$/g, '');
  const W = (needle, nth = 0, fallback = 0) => {
    const target = norm(needle);
    let c = 0;
    for (const w of words) {
      if (norm(w.word) === target) {
        if (c === nth) return w.start;
        c++;
      }
    }
    return fallback;
  };

  T = {
    tam:        W('Tam', 0, 0.00),
    mesaj:      W('mesaj', 0, 1.16),
    aylarca:    W('Aylarca', 0, 2.78),
    aniden:     W('aniden', 0, 5.84),
    esyan:      W('Eşyan', 0, 7.26),
    ruyamda:    W('rüyamda', 0, 8.34),
    uydurma:    W('uydurma', 0, 10.16),
    kriz:       W('kriz', 0, 10.92),
    psikoloji:  W('Psikolojide', 0, 11.84),
    hoovering:  W('Hoovering', 0, 12.70),
    elektrikli: W('elektrikli', 0, 14.30),
    vakumlama:  W('vakumlama', 0, 16.06),
    bakin:      W('Bakın', 0, 17.52),
    ozlemesi:   W('özlemesi', 0, 18.76),
    mesele2:    W('Mesele', 1, 20.08),
    test:       W('test', 0, 22.44),
    cunku:      W('Çünkü', 0, 23.48),
    sicak:      W('sıcak', 0, 24.58),
    soguk:      W('soğuk', 0, 25.26),
    kumar:      W('kumar', 0, 26.08),
    kilitlenir: W('kilitlenir', 0, 27.12),
    cevap:      W('Cevap', 0, 28.36),
    ofkeli:     W('öfkeli', 0, 29.82),
    kontrol:    W('kontrol', 0, 31.16),
    gecer:      W('geçer', 0, 32.44),
    simdi:      W('Şimdi', 0, 33.46),
    // Gerçek ses dosyasından ölçülen vokal efekt pencereleri:
    sighStart:  27.82,
    sighEnd:    29.10,
  };

  // 6 Tam Kapalı 3B Mekan
  const s0 = buildLivingSet();
  const s1 = buildTerraceSet();
  const s2 = buildVacuumSet();
  const s3 = buildGaugeSet();
  const s4 = buildSlotSet();
  const s5 = buildControlSet();

  sets = { s0: s0.g, s1: s1.g, s2: s2.g, s3: s3.g, s4: s4.g, s5: s5.g };
  dyn = { liv: s0, ter: s1, vac: s2, gau: s3, slo: s4, ctr: s5 };
  Object.values(sets).forEach(s => scene.add(s));

  // Karakterler
  cast = {};
  for (const [k, v] of Object.entries(LOOK)) cast[k] = new Toon(v, scene);

  // İlk çizimler
  drawGauge(dyn.gau.gaugeBoard, 12);
  drawNoLove(dyn.gau.noLove, 0);
  drawSlotReels(dyn.slo.reelBoard, 0, T.sicak, T.soguk, T.kilitlenir);
  drawCtrlBoard(dyn.ctr.ctrlBoard, 0.12);

  // Kamera Yolu:
  //   - Statik kare yok (sürekli drift + creep)
  //   - Set değişimleri >30m -> otomatik whip pan + reverse whip-in (dur=0.52s)
  //   - Loop: son keyframe (t=DUR) pos/look/fov == t=0.00 ile BİREBİR aynı!
  const START_POS  = [0.02, 1.48, 3.35];
  const START_LOOK = [-0.08, 1.15, -2.05];
  const START_FOV  = 47;

  cp = new CamPath([
    // Set 0: Aydınlık Pencere Önü Oturma Köşesi (0.00..2.70s)
    { t: 0.00, pos: START_POS, look: START_LOOK, fov: START_FOV, creep: 0.24, drift: 0.06 },

    // Set 1: Güneşli Kafe Terası — yürüyüş (2.70..7.15s) -> mesaj balonları (7.15..11.78s)
    { t: T.aylarca + 0.02, pos: [200.06, 1.54, 3.65], look: [199.94, 1.28, -2.30], fov: 48, move: 'whip', dur: 0.52, creep: 0.22, drift: 0.07 },
    { t: T.esyan - 0.10,   pos: [199.98, 1.56, 3.45], look: [199.96, 1.44, -1.90], fov: 47, move: 'glide', dur: 0.62, creep: 0.20, drift: -0.05 },

    // Set 2: Aydınlık Stüdyo & Elektrikli Süpürge Metaforu (11.78..17.46s)
    { t: T.psikoloji + 0.02, pos: [400.04, 1.54, 4.18], look: [399.98, 1.26, -2.50], fov: 48, move: 'whip', dur: 0.52, creep: 0.22, drift: 0.06 },

    // Set 3: Aydınlık Gözlem & ETKİ TESTİ Odası — [whispers] (17.46..23.42s)
    { t: T.bakin + 0.02,   pos: [600.04, 1.52, 3.62], look: [599.96, 1.38, -2.65], fov: 47, move: 'whip', dur: 0.52, creep: 0.20, drift: 0.05 },
    { t: T.mesele2 - 0.05, pos: [599.98, 1.56, 3.74], look: [599.94, 1.46, -2.85], fov: 47, move: 'glide', dur: 0.65, creep: 0.20, drift: -0.05 },

    // Set 4: Aydınlık Oyun Köşesi & Kollu Makine (23.42..28.12s)
    { t: T.cunku + 0.02, pos: [800.04, 1.54, 4.18], look: [799.94, 1.38, -2.60], fov: 48, move: 'whip', dur: 0.52, creep: 0.22, drift: 0.06 },

    // Set 5: İkili Kontrol Sahnesi — [sighs] + Öfkeli Cevap (28.12..33.36s)
    { t: T.cevap - 0.14, pos: [1000.02, 1.54, 4.32], look: [999.98, 1.36, -2.45], fov: 48, move: 'whip', dur: 0.52, creep: 0.20, drift: 0.05 },

    // Loop Dönüşü: Set 0'a reverse whip-in -> t=DUR'da 0.00 ile piksel piksel aynı!
    { t: T.simdi + 0.08, pos: [0.06, 1.50, 3.40], look: [-0.06, 1.16, -2.04], fov: 47.2, move: 'whip', dur: 0.52, creep: 0.0, drift: 0.0 },
    { t: DUR,            pos: START_POS,          look: START_LOOK,           fov: START_FOV, move: 'glide', dur: Math.max(0.55, DUR - (T.simdi + 0.08)), creep: 0.0, drift: 0.0 },
  ], { fps: FPS });

  // Vurgu sarsıntıları (olaya bağlı!)
  cp.kick(T.mesaj, 0.45);
  cp.kick(T.esyan, 0.35);
  cp.kick(T.ruyamda, 0.35);
  cp.kick(T.kriz, 0.55);
  cp.kick(T.elektrikli, 0.40);
  cp.kick(T.kilitlenir, 0.50);
  cp.kick(T.kontrol, 0.50);

  // Ses Efekt İşaretleri (audio/mix.py için tam olaya bağlı!)
  CUES.length = 0;
  CUES.push(
    { t: 0.04,              type: 'ping',    dur: 0.55 },
    { t: T.mesaj - 0.06,    type: 'vibrate', dur: 0.45 },
    { t: T.aylarca - 0.24,  type: 'whoosh',  dur: 0.52 },
    { t: T.esyan - 0.04,    type: 'pop',     dur: 0.28 },
    { t: T.ruyamda - 0.04,  type: 'pop',     dur: 0.28 },
    { t: T.uydurma - 0.04,  type: 'alert',   dur: 0.55 },
    { t: T.psikoloji - 0.24, type: 'whoosh', dur: 0.52 },
    { t: T.elektrikli - 0.05, type: 'vacuum', dur: 2.75 },
    { t: T.bakin - 0.24,    type: 'whoosh',  dur: 0.52 },
    { t: T.ozlemesi - 0.05, type: 'cross',   dur: 0.38 },
    { t: T.mesele2 + 0.15,  type: 'tick',    dur: 2.20 },
    { t: T.cunku - 0.24,    type: 'whoosh',  dur: 0.52 },
    { t: T.cunku + 0.15,    type: 'spin',    dur: 2.85 },
    { t: T.sicak - 0.04,    type: 'chime',   dur: 0.36 },
    { t: T.soguk - 0.04,    type: 'freeze',  dur: 0.36 },
    { t: T.kilitlenir - 0.06, type: 'lock',  dur: 0.65 },
    { t: T.cevap - 0.38,    type: 'whoosh',  dur: 0.52 },
    { t: T.ofkeli - 0.05,   type: 'send',    dur: 0.45 },
    { t: T.kontrol - 0.05,  type: 'lock',    dur: 0.72 },
    { t: T.simdi - 0.18,    type: 'whoosh',  dur: 0.52 },
  );
}

// ---------------------------------------------------------------- HER KARE (30 FPS)
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const s = cp.apply(cam, t);

  // Vokal efekt zarfları (§4.6: mimik + jest + yumuşak mikro kamera yaklaşması)
  const sarcK    = bell(t, T.esyan - 0.10, T.kriz + 0.45, 0.25);
  const whisperK = bell(t, T.bakin - 0.10, T.test + 0.65, 0.28);
  const sighK    = bell(t, T.sighStart, T.sighEnd + 0.25, 0.24);
  const slowK    = bell(t, T.simdi + 0.10, DUR - 0.28, 0.22);

  // Yumuşak mikro kamera yaklaşması (atlama/kesme yok, sadece duygu anlarında +2.4° FOV daralma!)
  const microZoom = 2.4 * Math.max(sarcK * 0.65, whisperK * 0.95, sighK * 0.85);
  if (microZoom > 0.01 && s.moving < 0.12) {
    cam.fov = s.fov - microZoom;
    cam.updateProjectionMatrix();
  }

  // Aktif seti kameranın X konumundan seç
  const cx = cam.position.x;
  const active =
    cx < 100 ? 's0' :
    cx < 300 ? 's1' :
    cx < 500 ? 's2' :
    cx < 700 ? 's3' :
    cx < 900 ? 's4' : 's5';
  for (const [k, grp] of Object.entries(sets)) grp.visible = (k === active);
  Object.values(cast).forEach(c => c.hide());

  const mouth = flap(env, t);
  const bk = blinkAt(t, 17, [T.mesaj, T.esyan, T.hoovering, T.bakin, T.sicak, T.cevap, T.simdi], FPS);

  // ================================================================ SET 0 (OTURMA KÖŞESİ — HOOK & KUSURSUZ LOOP!)
  if (active === 's0') {
    const keyPos = V(-1.2, 4.6, -4.2);
    const isLoopReturn = t > DUR * 0.5;
    // Loop uyumu: t=0.00 ve t=DUR'da telefon, halka, balon ve karakterler BİREBİR aynı durumda!
    const loopSettle = isLoopReturn ? S(clamp((t - (DUR - 0.55)) / 0.45, 0, 1)) : 0;
    const hookWave = isLoopReturn ? 0 : bell(t, 0.08, T.aylarca - 0.35, 0.14);

    // Telefon 0.00 sn'den hemen sonra (t=0.08..2.4s) enerjik titrer; t=0.00 ve t=DUR'da düz merkezde!
    const vib = Math.sin(t * 54) * 0.035 * hookWave;
    dyn.liv.phoneGrp.position.x = 0.22 + vib;
    dyn.liv.phoneGrp.rotation.y = Math.sin(t * 42) * 0.18 * hookWave;

    // Bildirim halkası animasyonu (t=0.00 ve t=DUR'da tam aynı 1.0 temel ölçek/hafif parlama!)
    const ringPulse = isLoopReturn ? mix(0.92, 1.0, loopSettle) : (1.0 + 0.55 * ((t * 1.6) % 1) * hookWave);
    dyn.liv.pingRing.scale.setScalar(ringPulse);
    dyn.liv.pingRing.material.opacity = isLoopReturn ? mix(0.45, 0.72, loopSettle) : (0.72 * (1 - 0.45 * ((t * 1.6) % 1) * hookWave));

    // "1 YENİ MESAJ" balonu (hook'ta zıplayarak belirir; loop kapanışında gizli — t=0.00'da da 0.01'de belirir!)
    const msgPop = isLoopReturn ? 0 : backOut(clamp((t - 0.10) / 0.26, 0, 1)) * (1 - S(clamp((t - (T.aylarca - 0.35)) / 0.18, 0, 1)));
    dyn.liv.msgIcon.visible = msgPop > 0.01;
    if (dyn.liv.msgIcon.visible) {
      dyn.liv.msgIcon.scale.setScalar(Math.max(0.001, msgPop));
      dyn.liv.msgIcon.position.y = 1.38 + Math.sin(t * 5.2) * 0.035;
    }

    // Elif koltukta gerçek oturuyor (seated: true, minder ön kenar -2.37 -> z=-2.28 sıfır clipping!)
    cast.elifKadin.show();
    cast.elifKadin.place(-0.78, 0.10, -2.28, cam, [1, 1, 1], 0.88, 0);
    cast.elifKadin.castFrom(keyPos);
    const elifShock = !isLoopReturn && t >= T.mesaj - 0.15;
    cast.elifKadin.draw({
      seated: true,
      expr: elifShock ? 'surprised' : 'smile',
      look: elifShock ? 0.34 : 0.14,
      armL: elifShock ? [24, 34] : [12, -62],
      armR: elifShock ? [28, 42] : [14, -58],
      blink: blinkAt(t, 31, [T.mesaj], FPS),
    });

    // Maskot sağ önde anlatıcı (%100 kadraj içi; loop dönüşünde zaman geri sarılmaz — doğrudan eklem açıları pürüzsüz harmanlanır!)
    cast.mascot.show();
    let mg;
    if (isLoopReturn) {
      const mgNow  = talkGesture(t, mouth, 5, [0, 2, 1, 5, 0]);
      const mgZero = talkGesture(0, 0, 5, [0, 2, 1, 5, 0]);
      const k = S(clamp((t - T.simdi) / Math.max(0.25, DUR - T.simdi - 0.08), 0, 1));
      const mix2 = (a, b) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
      mg = {
        joint: { L: mix2(mgNow.joint.L, mgZero.joint.L), R: mix2(mgNow.joint.R, mgZero.joint.R) },
        legs:  { L: mix2(mgNow.legs.L,  mgZero.legs.L),  R: mix2(mgNow.legs.R,  mgZero.legs.R) },
        lean:  mix(mgNow.lean, mgZero.lean, k),
        tilt:  mix(mgNow.tilt, mgZero.tilt, k),
        bob:   mix(mgNow.bob,  mgZero.bob,  k),
      };
    } else {
      mg = talkGesture(t, mouth, 5, [0, 2, 1, 5, 0]);
    }
    cast.mascot.place(0.46, 0.0, 0.72, cam, [1, 1, 1], 0.72, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: slowK > 0.25 ? 'smug' : (t >= T.mesaj && !isLoopReturn ? 'focused' : 'neutral'),
      brow: slowK > 0.25 ? 0.36 : 0.24,
      look: -0.18,
      ...mg, mouth: isLoopReturn && t > DUR - 0.06 ? 0 : mouth, blink: bk,
    });
  }

  // ================================================================ SET 1 (KAFE TERASI — HAYATINA DEVAM & 3 MESAJ BALONU [sarcastic])
  else if (active === 's1') {
    const keyPos = V(202.2, 5.4, 1.4);

    // Elif yürüyerek (eklem eklem!) hayatına devam ediyor, mesaj gelince şaşırıp duruyor
    const uWalk = S(clamp((t - (T.aylarca - 0.10)) / 3.40, 0, 1));
    const walking = uWalk > 0.02 && uWalk < 0.96;
    const sw = Math.sin(t * 8.4);

    cast.elifKadin.show();
    cast.elifKadin.place(mix(199.15, 199.82, uWalk), 0.0, mix(-2.35, -2.25, uWalk), cam, [1, 1, 1], 0.84, 0);
    cast.elifKadin.castFrom(keyPos);
    cast.elifKadin.draw({
      expr: t >= T.uydurma ? 'worried' : (t >= T.esyan ? 'surprised' : 'smile'),
      look: t >= T.esyan ? -0.16 : 0.24,
      armL: walking ? [15 * sw, -36] : [18, -52],
      armR: walking ? [-15 * sw, -36] : [20, 32],
      legs: walking ? { L: [16 * sw, Math.max(0, 18 * sw)], R: [-16 * sw, Math.max(0, -18 * sw)] } : { L: [0, 0], R: [0, 0] },
      bob: walking ? Math.abs(sw) * 8 : 0,
      blink: blinkAt(t, 41, [T.esyan, T.uydurma], FPS),
    });

    // Arkadaşı Selin sağda gülümsüyor (%100 kadraj içi!)
    cast.selinKadin.show();
    cast.selinKadin.place(200.78, 0.0, -2.95, cam, [1, 1, 1], 0.82, 0);
    cast.selinKadin.castFrom(keyPos);
    cast.selinKadin.draw({
      expr: t >= T.esyan ? 'surprised' : 'grin',
      look: -0.28,
      armL: [14, -56], armR: [22, 46],
      blink: blinkAt(t, 47, [T.esyan], FPS),
    });

    // Arka solda Mert (eski partner) aniden mesaj gönderiyor (pürüzsüz giriş — pop-in yok!)
    const mertIn = S(clamp((t - (T.aniden - 0.55)) / 0.65, 0, 1));
    if (mertIn > 0.01) {
      cast.mertErkek.show();
      cast.mertErkek.place(mix(197.80, 199.02, mertIn), 0.0, -3.55, cam, [1, 1, 1], 0.80, 0);
      cast.mertErkek.castFrom(keyPos);
      cast.mertErkek.draw({
        expr: 'smug', look: 0.34,
        armL: [12, -58], armR: [24, -76],
        blink: blinkAt(t, 53, [T.aniden], FPS),
      });
    }

    // 3 Kompakt Mesaj Balonu animasyonlu açılış (%100 kadraj içi, yüz kapatmaz!)
    const pop1 = backOut(clamp((t - (T.esyan - 0.05)) / 0.24, 0, 1));
    const pop2 = backOut(clamp((t - (T.ruyamda - 0.05)) / 0.24, 0, 1));
    const pop3 = backOut(clamp((t - (T.uydurma - 0.05)) / 0.26, 0, 1));
    dyn.ter.b1.visible = pop1 > 0.01;
    if (dyn.ter.b1.visible) { dyn.ter.b1.scale.setScalar(Math.max(0.001, pop1)); dyn.ter.b1.position.y = 2.30 + Math.sin(t * 4.2) * 0.018; }
    dyn.ter.b2.visible = pop2 > 0.01;
    if (dyn.ter.b2.visible) { dyn.ter.b2.scale.setScalar(Math.max(0.001, pop2)); dyn.ter.b2.position.y = 1.88 + Math.cos(t * 4.5) * 0.018; }
    dyn.ter.b3.visible = pop3 > 0.01;
    if (dyn.ter.b3.visible) { dyn.ter.b3.scale.setScalar(Math.max(0.001, pop3 * (1 + 0.04 * Math.sin(t * 14)))); dyn.ter.b3.position.y = 1.46 + Math.sin(t * 5.2) * 0.016; }

    // Maskot sağ önde (%100 kadraj içi, [sarcastic] alaycı mimik!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 11, [1, 3, 2, 5, 4, 0]);
    cast.mascot.place(200.56, 0.0, 0.92, cam, [1, 1, 1], 0.72, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sarcK > 0.18 ? 'smug' : 'neutral',
      lid: sarcK > 0.18 ? 0.26 : 0,
      brow: sarcK > 0.18 ? 0.44 : 0.20,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 2 (STÜDYO & ELEKTRİKLİ SÜPÜRGE — HOOVERING)
  else if (active === 's2') {
    const keyPos = V(401.4, 4.4, 0.5);
    const vacOn = S(clamp((t - (T.elektrikli - 0.10)) / 0.35, 0, 1));

    dyn.vac.vac.position.y = Math.sin(t * 38) * 0.018 * vacOn;
    dyn.vac.vac.rotation.z = Math.sin(t * 28) * 0.022 * vacOn;

    // Emilen hava halkaları (yerel X: Elif -1.05 -> süpürge ağzı -0.68'e doğru hızla akıyor!)
    dyn.vac.airRings.forEach((ring, i) => {
      ring.visible = vacOn > 0.05;
      if (ring.visible) {
        const u = ((t * 2.1 + i * 0.20) % 1);
        ring.position.set(mix(-1.12, -0.72, u), 0.72 + Math.sin(u * Math.PI) * 0.08, -2.53);
        ring.scale.setScalar(mix(1.30, 0.34, u) * vacOn);
        ring.material.opacity = Math.sin(u * Math.PI) * 0.90 * vacOn;
      }
    });

    const bPop = backOut(clamp((t - (T.hoovering - 0.15)) / 0.30, 0, 1));
    dyn.vac.board.scale.setScalar(Math.max(0.001, 0.76 + 0.24 * bPop));

    // Elif solda (%100 kadraj içi!) vakuma karşı direniyor
    const pull = S(clamp((t - (T.elektrikli + 0.10)) / 1.80, 0, 1));
    cast.elifKadin.show();
    cast.elifKadin.place(mix(398.92, 399.22, pull), 0.0, -2.50, cam, [1, 1, 1], 0.82, 0);
    cast.elifKadin.castFrom(keyPos);
    cast.elifKadin.draw({
      expr: vacOn > 0.20 ? 'worried' : 'surprised',
      look: 0.36,
      lean: -14 * vacOn,
      armL: [30 * vacOn + 10, 42 * vacOn - 30],
      armR: [36 * vacOn + 10, 52 * vacOn - 30],
      legs: { L: [-16 * vacOn, 12 * vacOn], R: [14 * vacOn, 8 * vacOn] },
      sweat: vacOn > 0.30 ? 0.85 : 0,
      blink: blinkAt(t, 59, [T.elektrikli], FPS),
    });

    // Maskot sağ önde (%100 kadraj içi!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 19, [2, 1, 5, 3, 4, 0]);
    cast.mascot.place(400.62, 0.0, 1.38, cam, [1, 1, 1], 0.72, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t >= T.hoovering ? 'focused' : 'neutral',
      brow: 0.28, look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 3 (GÖZLEM ODASI — [whispers] "Bakın, mesele...")
  else if (active === 's3') {
    const keyPos = V(601.2, 4.3, 0.6);

    // "ÖZLEM" + kırmızı çarpı animasyonu (%100 kadraj içi!)
    const nlIn  = backOut(clamp((t - (T.bakin + 0.15)) / 0.28, 0, 1));
    const nlOut = 1 - S(clamp((t - (T.mesele2 - 0.05)) / 0.24, 0, 1));
    dyn.gau.noLove.mesh.visible = (nlIn * nlOut) > 0.01;
    if (dyn.gau.noLove.mesh.visible) {
      const crossK = clamp((t - (T.ozlemesi + 0.10)) / 0.45, 0, 1);
      drawNoLove(dyn.gau.noLove, crossK);
      dyn.gau.noLove.mesh.scale.setScalar(Math.max(0.001, nlIn * nlOut));
    }

    // ETKİ TESTİ kadranı canlı ibre yükselmesi
    const gProg = S(clamp((t - (T.mesele2 - 0.10)) / 2.25, 0, 1));
    const pct = mix(14, 88, gProg) + Math.sin(t * 7.5) * 2.5 * gProg;
    drawGauge(dyn.gau.gaugeBoard, pct);

    // Mert masa arkasında (masa arka kenarı -2.69 -> z=-2.88, sıfır clipping!)
    cast.mertErkek.show();
    cast.mertErkek.place(599.88, 0.0, -2.88, cam, [1, 1, 1], 0.84, 0);
    cast.mertErkek.castFrom(keyPos);
    cast.mertErkek.draw({
      expr: gProg > 0.55 ? 'grin' : 'smug',
      look: -0.06,
      armL: [14, -64], armR: [20 + 16 * gProg, -54 + 44 * gProg],
      blink: blinkAt(t, 67, [T.mesele2, T.test], FPS),
    });

    // Maskot sağ önde (%100 kadraj içi, [whispers] fısıltı jesti!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 27, [0, 1, 2, 5, 3, 4], { whisper: whisperK });
    cast.mascot.place(600.56, 0.0, 1.05, cam, [1, 1, 1], 0.72, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: whisperK > 0.22 ? 'smug' : 'focused',
      lid: whisperK > 0.22 ? 0.20 : 0,
      brow: whisperK > 0.22 ? 0.36 : 0.26,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 4 (OYUN KÖŞESİ — KOLLU KUMAR MAKİNESİ)
  else if (active === 's4') {
    const keyPos = V(801.3, 4.4, 0.7);
    drawSlotReels(dyn.slo.reelBoard, t, T.sicak, T.soguk, T.kilitlenir);

    const pullK = bell(t, T.cunku + 0.05, T.sicak - 0.15, 0.22);
    dyn.slo.leverPivot.rotation.x = pullK * 0.95;

    const locked = t >= T.kilitlenir;
    dyn.slo.crownBulbs.forEach((b, i) => {
      const lit = locked ? (0.85 + 0.15 * Math.sin(t * 20)) : (((Math.floor(t * 8) + i) % 2 === 0) ? 1.0 : 0.35);
      b.material.color.setRGB(2.6 * lit, 2.0 * lit, 0.85 * lit);
    });

    // Elif solda (%100 kadraj içi!) makineye büyülenmiş bakıyor
    cast.elifKadin.show();
    cast.elifKadin.place(798.96, 0.0, -2.42, cam, [1, 1, 1], 0.82, 0);
    cast.elifKadin.castFrom(keyPos);
    cast.elifKadin.draw({
      expr: locked ? 'surprised' : (t >= T.soguk ? 'worried' : 'smile'),
      look: 0.36,
      armL: [14, -54], armR: [22, 34],
      blink: blinkAt(t, 73, [T.sicak, T.soguk, T.kilitlenir], FPS),
    });

    // Maskot sağ önde (%100 kadraj içi!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 33, [1, 5, 2, 3, 4, 0]);
    cast.mascot.place(800.60, 0.0, 1.38, cam, [1, 1, 1], 0.72, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: locked ? 'surprised' : 'focused',
      brow: locked ? 0.42 : 0.26,
      look: -0.18,
      ...mg, mouth, blink: bk,
    });
  }

  // ================================================================ SET 5 (İKİLİ KONTROL SAHNESİ — [sighs] + ÖFKELİ CEVAP → KONTROL ONA GEÇER)
  else if (active === 's5') {
    const keyPos = V(1000.2, 4.4, 0.8);

    // Öfkeli cevap balonu (yerel X: soldaki Elif -0.58 -> sağdaki Mert +0.52'ye %100 kadraj içi uçar!)
    const fly = S(clamp((t - (T.ofkeli - 0.10)) / 0.85, 0, 1));
    const msgPop = backOut(clamp((t - (T.cevap + 0.15)) / 0.26, 0, 1));
    dyn.ctr.angryMsg.visible = msgPop > 0.01;
    if (dyn.ctr.angryMsg.visible) {
      dyn.ctr.angryMsg.scale.setScalar(Math.max(0.001, msgPop));
      dyn.ctr.angryMsg.position.set(mix(-0.56, 0.44, fly), 1.66 + Math.sin(fly * Math.PI) * 0.18, -1.68);
    }

    // Kontrol ibresi %12 -> %100 dolar!
    const ctrlK = S(clamp((t - (T.ofkeli + 0.25)) / 1.55, 0, 1));
    drawCtrlBoard(dyn.ctr.ctrlBoard, mix(0.12, 1.0, ctrlK));

    // Sol tarafta Elif (%100 kadraj içi!)
    cast.elifKadin.show();
    cast.elifKadin.place(999.14, 0.0, -2.35, cam, [1, 1, 1], 0.83, 0);
    cast.elifKadin.castFrom(keyPos);
    cast.elifKadin.draw({
      expr: t >= T.ofkeli ? 'angry' : 'worried',
      look: 0.34,
      armL: [24, 48], armR: [28, 56],
      blink: blinkAt(t, 79, [T.ofkeli], FPS),
    });

    // Sağ tarafta Mert (%100 kadraj içi!)
    cast.mertErkek.show();
    cast.mertErkek.place(1000.74, 0.0, -2.35, cam, [1, 1, 1], 0.85, 0);
    cast.mertErkek.castFrom(keyPos);
    cast.mertErkek.draw({
      expr: ctrlK > 0.45 ? 'grin' : 'smug',
      look: -0.30,
      armL: [14, -64], armR: ctrlK > 0.45 ? [26, 62] : [16, -58],
      blink: blinkAt(t, 83, [T.kontrol], FPS),
    });

    // Maskot sağ önde (%100 kadraj içi, [sighs] derin iç çekme!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 41, [0, 2, 1, 4, 3], { sigh: sighK });
    cast.mascot.place(1000.56, 0.0, 1.52, cam, [1, 1, 1], 0.72, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.20 ? 'worried' : 'focused',
      lid: sighK > 0.20 ? 0.30 : 0,
      brow: sighK > 0.20 ? 0.14 : 0.28,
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

// ---------------------------------------------------------------- EKRAN YAZILARI & @bakinmesele FİLİGRANI (§7 & §11)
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
  const ent = (a, r = 0.22) => (t - a) / r;
  const ext = (b, r = 0.20) => (b - t) / r;

  // Üst başlık ve konu etiketleri: ekran yüksekliğinin %17.8 bandında (§7.1)
  const topY = height * 0.178;
  pill(g, 'O MESAJ NEDEN GELİR?', width / 2, topY, width, ent(0.12, 0.22), ext(T.aylarca - 0.24), { accent: '#f4c654', size: 34 });
  pill(g, 'AYLAR SONRA ANİDEN...', width / 2, topY, width, ent(T.aylarca + 0.12), ext(T.psikoloji - 0.24), { accent: '#7ec4f4', size: 32 });
  pill(g, 'HOOVERING · GERİ VAKUMLAMA', width / 2, topY, width, ent(T.psikoloji + 0.12), ext(T.bakin - 0.24), { accent: '#ffcf5c', size: 32 });
  pill(g, 'ÖZLEM DEĞİL · KONTROL TESTİ', width / 2, topY, width, ent(T.bakin + 0.16), ext(T.cunku - 0.24), { bg: 'rgba(130, 28, 36, 0.90)', accent: '#ffda5c', size: 31 });
  pill(g, 'ARALIKLI ÖDÜL TUZAĞI', width / 2, topY, width, ent(T.cunku + 0.12), ext(T.cevap - 0.26), { accent: '#72d49c', size: 32 });
  pill(g, 'ÖFKELİ CEVAP BİLE ÖDÜLDÜR', width / 2, topY, width, ent(T.cevap + 0.14), ext(T.simdi - 0.28), { bg: 'rgba(138, 28, 28, 0.90)', accent: '#ffda5c', size: 31 });

  // Yeni Kural (§3 & §7.1): Klişe CTA yerine tartışma tetikleyici hafif kapanış satırı (loop karesinden önce sönümlenir!)
  pill(g, 'Özlem mi, yoklama mı? · Yorumda yaz', width / 2, height * 0.805, width, ent(DUR - 2.60, 0.28), ext(DUR - 0.32, 0.24), {
    bg: 'rgba(20, 36, 56, 0.86)', accent: '#f2c454', size: 28,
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
