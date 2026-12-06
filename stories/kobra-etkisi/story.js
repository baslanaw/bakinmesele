// kobra-etkisi — Delhi Kobra Ödülü & Kobra Etkisi (Cobra Effect / Perverse Incentive)
// MASTER-KURALLAR.md tam uyumlu:
//   - Sabit anlatıcı: MASCOT_LOOK (eklem eklem jest + vokal efekt haritası:
//       [laughs] 13.20..14.05s, [gasps] 24.25..24.78s, [curious] 29.62..31.80s,
//       [sarcastic] 39.80..43.80s, [whispers] 49.02..53.60s)
//   - 6 özgün aydınlık, 360° tam kapalı mekan:
//       meydan (x=0), buro (x=200), avlu (x=400), carsi (x=600), studyo (x=800), ofis (x=1000)
//   - 11 benzersiz karakter (Sabit Maskot + 10 yeni kadın/erkek dönem & modern karakter)
//   - 0 SERT KESME: tüm mekan geçişleri global reverse whip-in, mekan içi akıcı glide
//   - Kusursuz Loop: 0.00s ve son kare (DUR=53.786s) kamera, ışık, sahne, karakterler, kobralar ve overlay BİREBİR aynı!
import * as THREE from 'three';
import { stoneTex, woodTex, painted, flat } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture, faintAt } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'kobra-etkisi';
export const FPS = 30;
export let DUR = 53.786;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const V = (...a) => new THREE.Vector3(...a);

// 360° dikişsiz aydınlık 19. yy Delhi gökyüzü ve kubbeli ufuk panoraması
function delhiSkyTex(topCol = '#4a96df', midCol = '#8ac4f4', botCol = '#f4e0b8', domeCol = '#6b8eb5') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, topCol);
  gr.addColorStop(0.55, midCol);
  gr.addColorStop(1.0, botCol);
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);

  // Aydınlık bulutlar (dikişsiz sarım)
  g.fillStyle = 'rgba(255, 252, 240, 0.72)';
  for (let i = 0; i < 9; i++) {
    const x = (i * 213 + 80) % 1024, y = 60 + (i % 3) * 56, rx = 72 + (i % 3) * 28;
    for (const ox of [-1024, 0, 1024]) {
      g.beginPath(); g.ellipse(x + ox, y, rx, 20, 0, 0, Math.PI * 2); g.fill();
    }
  }

  // Uzak 19. yy Delhi kubbe ve minare silueti (yumuşak mavi-lavanta hava perspektifi)
  g.fillStyle = domeCol;
  g.fillRect(0, 418, 1024, 94);
  for (let i = 0; i < 8; i++) {
    const bx = i * 128 + 30;
    // soğan kubbe
    g.beginPath();
    g.arc(bx + 32, 405, 28, Math.PI, 0);
    g.lineTo(bx + 60, 422); g.lineTo(bx + 4, 422); g.closePath(); g.fill();
    // kubbe alemi
    g.fillRect(bx + 30, 366, 4, 14);
    // ince minare
    if (i % 2 === 0) {
      g.fillRect(bx + 82, 356, 12, 66);
      g.beginPath(); g.arc(bx + 88, 356, 8, Math.PI, 0); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Hint kemer ve friz desenli aydınlık duvar dokusu
function indianWallTex({ base = '#7bb4be', band = '#3b7388', trim = '#e8c474', seam = '#5a94a0', rep = [4, 2] } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  // İnce sıva/taş hatları
  g.strokeStyle = seam; g.lineWidth = 3;
  for (let y = 0; y < 512; y += 64) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }
  // Üst ve alt geometrik friz kuşağı
  g.fillStyle = band; g.fillRect(0, 360, 512, 72);
  g.fillStyle = trim; g.fillRect(0, 356, 512, 8); g.fillRect(0, 430, 512, 8);
  g.strokeStyle = trim; g.lineWidth = 4;
  for (let x = 16; x < 512; x += 64) {
    g.beginPath();
    g.moveTo(x, 396); g.lineTo(x + 24, 372); g.lineTo(x + 48, 396); g.lineTo(x + 24, 420); g.closePath();
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep[0], rep[1]);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// 11 özgün karakter (Sabit Maskot + 10 yepyeni kadın/erkek karakter — 19. yy Delhi & Modern Ofis, §4.7)
export const LOOK = {
  mascot: MASCOT_LOOK,

  // 1. İngiliz Vali / Sömürge Memuru (Erkek): krem kolonyal ceket, tropik şapka (straw), gözlük, gür bıyık
  memur: {
    body: 'coat', cloth: '#e4d8bc', clothDark: '#b2a484', sleeve: '#e4d8bc', shirt: '#ffffff',
    tie: '#8c2e32', buttons: '#d8aa42', pocket: true,
    hat: 'straw', hatColor: '#efe6cc', hatBand: '#7a5230',
    hairStyle: 'short', hairColor: '#6a5a4e', mustache: '#5e4e42', glasses: '#241e26',
    shoe: '#3a281c', height: 1.70, headW: 266, headH: 248, neutralShadow: true,
  },

  // 2. Hintli Avcı (Erkek): beyaz-krem kurta tunik, bordo kemer, geleneksel sarık, kese, koyu bıyık
  avci: {
    body: 'tunic', cloth: '#f0e4cc', clothDark: '#c4b496', sleeve: '#f0e4cc',
    belt: '#8a342a', acc: ['pouch'],
    hat: 'sarik', hatShade: '#d4c4d8',
    mustache: '#2a1e1c',
    shoe: '#4a3022', height: 1.66, headW: 262, headH: 246, neutralShadow: true,
  },

  // 3. Hintli Kadın Gözlemci (Kadın): turkuaz-altın sari elbise, örgülü saç, kurdele, şal, kolye, küpe, kirpik+allık
  hintKadin: {
    body: 'dress', cloth: '#2e8a94', clothDark: '#1c5c64', bodice: '#246e78', chemise: '#f8e8c8',
    sleeve: '#2e8a94', hem: '#e8b648',
    hairStyle: 'braid', hairColor: '#241a1a', ribbon: '#e8a838',
    lashes: true, blush: true, earring: '#f2c44c',
    acc: ['shawl', 'necklace'], shawl: '#e8b850', beadColor: '#f8e6b4',
    shoe: '#3a241e', height: 1.60, headW: 258, headH: 242, neutralShadow: true,
  },

  // 4. Uyanık Tüccar (Erkek): zümrüt yeşili Hint kaftanı, altın kuşak, kıvırcık saç, ince kurnaz bıyık, omuz çantası
  tuccar: {
    body: 'robe', cloth: '#2c7e5a', clothDark: '#1a543c', sleeve: '#2c7e5a',
    sash: '#e0a238', trim: '#e8be5a',
    hairStyle: 'curly', hairColor: '#261c18', mustache: '#261c18',
    acc: ['bag'], bagColor: '#9c6230',
    shoe: '#3c261a', height: 1.67, headW: 264, headH: 246, neutralShadow: true,
  },

  // 5. Tüccarın Ortağı (Kadın): safran-mercan sari elbise, topuz saç, altın küpe, şal, kolye, kirpik+allık
  ortakKadin: {
    body: 'dress', cloth: '#d86e3c', clothDark: '#9a4822', bodice: '#b65428', chemise: '#fcf0d8',
    sleeve: '#d86e3c', hem: '#f2c64e',
    hairStyle: 'bun', hairColor: '#2a1c18',
    lashes: true, blush: true, earring: '#f4c854',
    acc: ['shawl', 'necklace'], shawl: '#f0c452', beadColor: '#f6e4b0',
    shoe: '#38221c', height: 1.59, headW: 256, headH: 242, neutralShadow: true,
  },

  // 6. Yardımcı Genç (Erkek): hardal Hint tuniği, kahve kemer, kısa saç, keçe külah
  yardimci: {
    body: 'tunic', cloth: '#c8983e', clothDark: '#8c6622', sleeve: '#c8983e',
    belt: '#5a3622', hat: 'kulah', hatColor: '#8c3e32',
    hairStyle: 'short', hairColor: '#281e1a',
    shoe: '#36241c', height: 1.61, headW: 258, headH: 244, neutralShadow: true,
  },

  // 7. Çarşı Esnafı Kadın 1 (Kadın): mürdüm-eflatun sari, yemeni/kerchief başlık, uzun saç, altın küpe, kirpik+allık
  esnafKadin: {
    body: 'dress', cloth: '#844c88', clothDark: '#562e5a', bodice: '#6c3a70', chemise: '#f8eef4',
    sleeve: '#844c88', hem: '#e8be54',
    hairStyle: 'long', hairColor: '#261a1c', hat: 'kerchief', hatColor: '#d87e3c',
    lashes: true, blush: true, earring: '#f0c44e',
    shoe: '#322026', height: 1.58, headW: 256, headH: 242, neutralShadow: true,
  },

  // 8. Çarşı Esnafı Erkek — Düşen Karakter (Erkek): zeytin-çivit tunik, ak bıyık, büyük sarık, kese
  esnafErkek: {
    body: 'tunic', cloth: '#4a7882', clothDark: '#2c4e56', sleeve: '#4a7882',
    belt: '#6e4028', acc: ['pouch'],
    hat: 'sarik-big', hatShade: '#ccd4e2',
    beard: '#585258', beardLen: 0.55,
    shoe: '#32221c', height: 1.65, headW: 262, headH: 246, neutralShadow: true,
  },

  // 9. İktisatçı Horst Siebert (Erkek): sıcak kahve tüvit ceket, bordo papyon, gözlük, kır saç
  siebert: {
    body: 'coat', cloth: '#7c5c42', clothDark: '#523a28', sleeve: '#7c5c42', shirt: '#f8f4ea',
    bowtie: '#98303a', buttons: '#3e2c1e', pocket: true,
    hairStyle: 'short', hairColor: '#7c7880', glasses: '#221c26',
    shoe: '#26201c', height: 1.68, headW: 264, headH: 248, neutralShadow: true,
  },

  // 10. Modern Yazılımcı (Kadın): hardal-mercan modern elbise/kazak, uzun saç, saç bandı, gözlük, kirpik+allık
  yazilimci: {
    body: 'dress', cloth: '#d47c3e', clothDark: '#945222', bodice: '#b4622c', chemise: '#faf4ea',
    sleeve: '#d47c3e', hairStyle: 'long', hairColor: '#36221c', headband: '#3876a8',
    glasses: '#201a26', lashes: true, blush: true, earring: '#f0c858',
    shoe: '#262228', height: 1.60, headW: 258, headH: 242, neutralShadow: true,
  },
};

let C, W, cp;
let sets = {}, cast = {}, dyn = {};

function wordTimes(words) {
  const norm = s => s.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]/gu, '');
  return (w, n = 1) => {
    let k = 0;
    for (const x of words) if (norm(x.word) === norm(w) && ++k === n) return x.start;
    throw new Error('word not found: ' + w);
  };
}

function enableShadows(g) {
  g.traverse(o => {
    if (!o.isMesh) return;
    if (o.material.isMeshLambertMaterial) o.receiveShadow = true;
    if (/Box|Cylinder|Cone|Sphere|Torus/.test(o.geometry.type) && !o.userData.noShadow) o.castShadow = true;
  });
}

function makeBoard(w, h, cw, ch, drawFn) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  drawFn(g, cw, ch);
  tex.needsUpdate = true;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true })
  );
  mesh.userData.noShadow = true;
  return { mesh, c, g, tex, cw, ch, key: '' };
}

function encloseRoom(g, { w = 18, h = 7.6, d = 16, zBack = -3.8, cx = 0, sideCol = '#84b2be', frontCol = '#92bcc8', ceilCol = '#d8e4ec' } = {}) {
  const zMid = zBack + d / 2;
  const sideM = flat(sideCol);
  const leftW = new THREE.Mesh(new THREE.PlaneGeometry(d, h), sideM);
  leftW.rotation.y = Math.PI / 2; leftW.position.set(cx - w / 2, h / 2, zMid); g.add(leftW);
  const rightW = new THREE.Mesh(new THREE.PlaneGeometry(d, h), sideM);
  rightW.rotation.y = -Math.PI / 2; rightW.position.set(cx + w / 2, h / 2, zMid); g.add(rightW);
  const frontW = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flat(frontCol));
  frontW.rotation.y = Math.PI; frontW.position.set(cx, h / 2, zBack + d); g.add(frontW);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), flat(ceilCol));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, h, zMid); g.add(ceil);
}

function ceilingLamp(scene, g, x, y, z, col = 0xffe09c, intensity = 5.4, beamLen = 3.8) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.3, 8), flat('#3a3e4c'));
  cord.position.set(x, y + 0.65, z); g.add(cord);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.25, 20, 1, true), flat('#b88438'));
  sh.material.side = THREE.DoubleSide; sh.position.set(x, y, z); g.add(sh);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.10, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.6, 2.05, 1.05) })
  );
  bulb.position.set(x, y - 0.10, z); bulb.userData.noShadow = true; g.add(bulb);
  const pl = new THREE.PointLight(col, intensity, 0, 1.1);
  pl.position.set(x, y - 0.22, z); pl.castShadow = true;
  pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.0015;
  g.add(pl);
  const bm = beam(scene, [x, y - 0.14, z], [x, y - beamLen, z], { r0: 0.24, r1: 1.9, color: '#ffe4a2', strength: 0.14 });
  g.add(bm);
  return { light: pl, beam: bm, pos: V(x, y - 0.22, z) };
}

function woodTable(w, h, d, col = '#9c6c42') {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), painted(woodTex({ base: col, grain: '#6a4626', rep: [2, 1] })));
  top.position.y = h; g.add(top);
  const legM = flat('#644226');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), legM);
    leg.position.set(sx * (w / 2 - 0.12), h / 2, sz * (d / 2 - 0.12)); g.add(leg);
  }
  return g;
}

// ---------------------------------------------------------------- 3B KOBRA VE HASIR SEPET PROPLARI
function buildCobra({ bodyCol = '#3b8c52', bellyCol = '#e6cf7e', hoodCol = '#2c7242', scale = 1.0 } = {}) {
  const root = new THREE.Group();
  const bodyM = flat(bodyCol);
  const bellyM = flat(bellyCol);
  const hoodM = flat(hoodCol);

  // Kıvrılmış alt gövde halkası (zeminde sabit veya sepetin içinde)
  const coil1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.048, 10, 20), bodyM);
  coil1.rotation.x = Math.PI / 2; coil1.position.y = 0.048; root.add(coil1);
  const coil2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.040, 10, 18), bodyM);
  coil2.rotation.x = Math.PI / 2; coil2.position.y = 0.11; root.add(coil2);

  // Salınan üst boyun + ikonik geniş kobra başlığı + kafa + çatallı dil
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.12, 0);
  root.add(neckPivot);

  const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.24, 10), bodyM);
  seg1.position.set(0, 0.12, 0.02); seg1.rotation.x = 0.14; neckPivot.add(seg1);
  const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.24, 10), bodyM);
  seg2.position.set(0, 0.32, 0.01); seg2.rotation.x = -0.14; neckPivot.add(seg2);

  // Geniş kobra başlığı (hood)
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), hoodM);
  hood.scale.set(1.22, 1.42, 0.28);
  hood.position.set(0, 0.44, -0.01);
  neckPivot.add(hood);

  // Başlık önündeki açık sarı-krem göğüs şeridi
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), bellyM);
  chest.scale.set(0.95, 1.32, 0.24);
  chest.position.set(0, 0.43, 0.018);
  neckPivot.add(chest);

  // Kafa ve sarı gözler
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), bodyM);
  head.scale.set(1.05, 0.78, 1.35);
  head.position.set(0, 0.56, 0.055);
  neckPivot.add(head);

  const eyeM = new THREE.MeshBasicMaterial({ color: '#ffe44c' });
  const pupilM = new THREE.MeshBasicMaterial({ color: '#1a121c' });
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 8), eyeM);
    eye.position.set(sx * 0.044, 0.585, 0.105); eye.userData.noShadow = true; neckPivot.add(eye);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.010, 6, 6), pupilM);
    pu.position.set(sx * 0.046, 0.585, 0.122); pu.userData.noShadow = true; neckPivot.add(pu);
  }

  // Kırmızı çatallı dil
  const tongue = new THREE.Group();
  tongue.position.set(0, 0.545, 0.13);
  const tM = new THREE.MeshBasicMaterial({ color: '#e83434' });
  const tStem = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.075), tM);
  tStem.position.z = 0.036; tStem.userData.noShadow = true; tongue.add(tStem);
  for (const sx of [-1, 1]) {
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.008, 0.036), tM);
    fork.position.set(sx * 0.014, 0, 0.084); fork.rotation.y = sx * 0.45;
    fork.userData.noShadow = true; tongue.add(fork);
  }
  neckPivot.add(tongue);

  root.scale.setScalar(scale);
  return { root, neck: neckPivot, tongue };
}

function buildBasket({ col = '#c89248', rimCol = '#96642a', scale = 1.0, lidOpen = true } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.30, 16), painted(woodTex({ base: col, grain: rimCol, rep: [3, 2] })));
  base.position.y = 0.15; g.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 8, 18), flat(rimCol));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.30; g.add(rim);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.05, 16), flat('#b47c36'));
  if (lidOpen) {
    lid.position.set(0.32, 0.028, 0.08);
    lid.rotation.z = 0.08;
  } else {
    lid.position.set(0, 0.325, 0);
  }
  g.add(lid);
  g.scale.setScalar(scale);
  return { g, lid };
}

function buildCoinStack(n = 6, r = 0.075) {
  const g = new THREE.Group();
  const m = flat('#f4c438');
  for (let i = 0; i < n; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.024, 14), m);
    c.position.set(Math.sin(i * 1.7) * 0.008, 0.012 + i * 0.025, Math.cos(i * 1.3) * 0.008);
    g.add(c);
  }
  return g;
}

// ---------------------------------------------------------------- SET 1: 19. YY DELHİ VALİLİK MEYDANI (x = 0) — HOOK & LOOP KARESİ!
function buildMeydan(scene) {
  const g = new THREE.Group(); g.position.x = 0;

  // Aydınlık sıcak kumtaşı zemin + 360° Delhi gökyüzü silindiri (sıfır siyah boşluk!)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), painted(stoneTex({ base: '#e2d2b8', seam: '#bfa888', rep: [9, 9] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);

  const skyDome = new THREE.Mesh(
    new THREE.CylinderGeometry(14, 14, 14.5, 28, 1, true),
    new THREE.MeshBasicMaterial({ map: delhiSkyTex(), side: THREE.BackSide })
  );
  skyDome.position.set(0, 4.9, 0); skyDome.userData.noShadow = true; g.add(skyDome);
  const skyCap = new THREE.Mesh(new THREE.CircleGeometry(14.5, 24), new THREE.MeshBasicMaterial({ color: '#589ee4', side: THREE.DoubleSide }));
  skyCap.rotation.x = Math.PI / 2; skyCap.position.set(0, 11.8, 0); skyCap.userData.noShadow = true; g.add(skyCap);

  // Arka planda 19. yy Delhi kemerli sömürge revak duvarı (çivit-turkuaz + sıcak kumtaşı kontrastı!)
  const colM = flat('#e8cba4');
  const trimM = flat('#2f6e86');
  for (const sx of [-2.4, -0.8, 0.8, 2.4]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.0, 0.36), colM);
    pillar.position.set(sx, 2.0, -3.1); g.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.48), trimM);
    cap.position.set(sx, 4.05, -3.1); g.add(cap);
  }
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.48, 0.52), trimM);
  cornice.position.set(0, 4.35, -3.1); g.add(cornice);
  const domeTop = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), flat('#e6c496'));
  domeTop.position.set(0, 4.55, -3.1); g.add(domeTop);

  // Merkez-sol: Ahşap ÖDÜL İLAN PANOSU ("ÖLÜ KOBRA = ALTIN ÖDÜL")
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.35, 0.10), flat('#6e4828'));
  postL.position.set(-1.35, 1.18, -1.65); g.add(postL);
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.35, 0.10), flat('#6e4828'));
  postR.position.set(-0.05, 1.18, -1.65); g.add(postR);
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.04, 0.08), flat('#7a502c'));
  boardFrame.position.set(-0.70, 1.88, -1.65); g.add(boardFrame);

  const rewardPoster = makeBoard(1.38, 0.90, 512, 336, (ctx, w, h) => {
    ctx.fillStyle = '#fff5dc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9c362e'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#9c2c24'; ctx.font = '900 50px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ÖDÜL İLANI', w / 2, 66);
    ctx.fillStyle = '#24344c'; ctx.font = '800 36px "Segoe UI Black", Arial';
    ctx.fillText('HER ÖLÜ KOBRA', w / 2, 146);
    // Altın sikke ikonu
    ctx.fillStyle = '#f2b82c'; ctx.beginPath(); ctx.arc(w / 2 - 110, 238, 38, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9c6c12'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#7c4c08'; ctx.font = '900 42px Arial'; ctx.fillText('₹', w / 2 - 110, 240);
    ctx.fillStyle = '#1f6a4a'; ctx.font = '900 44px "Segoe UI Black", Arial';
    ctx.fillText('= PARA ÖDÜLÜ', w / 2 + 48, 240);
  });
  rewardPoster.mesh.position.set(-0.70, 1.88, -1.59);
  g.add(rewardPoster.mesh);

  // Sağda altın sikke sandığı + 3B yılanlar (Hook'un canlı aksiyonu!)
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.36, 0.44), painted(woodTex({ base: '#8c562c', grain: '#5c3618', rep: [2, 1] })));
  chest.position.set(1.12, 0.18, -1.35); g.add(chest);
  for (let i = 0; i < 4; i++) {
    const cs = buildCoinStack(5 + (i % 3), 0.065);
    cs.position.set(0.95 + i * 0.11, 0.36, -1.32 + (i % 2) * 0.08);
    g.add(cs);
  }

  // Meydanda kıvrılan 4 adet 3B kobra!
  dyn.meydanCobras = [];
  const mcCfg = [
    { x: -1.18, z: -0.35, rot: 0.42,  bodyCol: '#388e50', hoodCol: '#266c3a', scale: 1.05 },
    { x: 1.18,  z: -0.25, rot: -0.45, bodyCol: '#2e7e68', hoodCol: '#1e5c4c', scale: 1.02 },
    { x: -0.58, z: -0.82, rot: 0.18,  bodyCol: '#489642', hoodCol: '#32722c', scale: 0.92 },
    { x: 0.65,  z: -0.78, rot: -0.22, bodyCol: '#3c8858', hoodCol: '#28643e', scale: 0.94 },
  ];
  for (const c of mcCfg) {
    const cb = buildCobra(c);
    cb.root.position.set(c.x, 0, c.z);
    cb.root.rotation.y = c.rot;
    g.add(cb.root);
    dyn.meydanCobras.push({ cb, baseX: c.x, baseZ: c.z, baseRot: c.rot });
  }

  // Parlak gün ışığı + sıcak güneş huzmesi
  g.add(beam(scene, [-1.8, 5.6, -3.2], [0.4, 0.1, 0.6], { r0: 0.75, r1: 3.0, color: '#fff0c4', strength: 0.13 }));
  g.add(new THREE.HemisphereLight(0xebf4ff, 0x9c8e7c, 1.55));
  const sun = new THREE.DirectionalLight(0xffefc4, 1.95);
  sun.position.set(-2.6, 6.4, 4.4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0012;
  g.add(sun);

  enableShadows(g);
  return { g, keyPos: V(-2.6, 6.4, 4.4) };
}

// ---------------------------------------------------------------- SET 2: 19. YY SÖMÜRGE ÖDÜL BÜROSU (x = 200)
function buildBuro(scene) {
  const g = new THREE.Group(); g.position.x = 200;

  // Aydınlık nane-turkuaz duvarlar + sıcak taş zemin + tam 360° kapalı oda
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), painted(stoneTex({ base: '#dfd4c0', seam: '#bfb29c', rep: [6, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.6), painted(indianWallTex({ base: '#84b8c2', band: '#3a7284', trim: '#e8c470', seam: '#669aa4', rep: [4, 2] })));
  backW.position.set(0, 3.8, -3.8); g.add(backW);
  encloseRoom(g, { w: 18, h: 7.6, d: 16, zBack: -3.8, sideCol: '#7eb2bc', frontCol: '#8ebcc6', ceilCol: '#e4e8e6' });

  // Sol arkada geniş güneşli pencere + dışarıda Delhi gökyüzü
  const winBg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.8), new THREE.MeshBasicMaterial({ map: delhiSkyTex() }));
  winBg.position.set(-2.3, 2.5, -3.72); winBg.userData.noShadow = true; g.add(winBg);
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 0.16), flat('#7a502c'));
  winSill.position.set(-2.3, 1.06, -3.64); g.add(winSill);
  const winTop = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.16, 0.16), flat('#7a502c'));
  winTop.position.set(-2.3, 3.92, -3.64); g.add(winTop);
  g.add(beam(scene, [-2.3, 3.6, -3.5], [-0.4, 0.2, 0.4], { r0: 0.65, r1: 2.5, color: '#fff0be', strength: 0.14 }));

  // Dönen tavan vantilatörü (19. yy sömürge ofisi atmosferi!)
  const fan = new THREE.Group(); fan.position.set(0.2, 4.35, -1.2);
  const fanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), flat('#4a3c2e'));
  fanRod.position.y = 0.55; fan.add(fanRod);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.14, 12), flat('#b4843a'));
  fan.add(fanHub);
  for (let i = 0; i < 4; i++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.16), flat('#7a4e2a'));
    bl.rotation.y = (i * Math.PI) / 2;
    bl.position.set(Math.cos(i * Math.PI / 2) * 0.55, -0.02, Math.sin(i * Math.PI / 2) * 0.55);
    fan.add(bl);
  }
  g.add(fan); dyn.fan = fan;

  // Büyük ahşap Ödül Bürosu Masası
  const desk = woodTable(3.2, 0.96, 0.98, '#96643a');
  desk.position.set(0.1, 0, -1.65); g.add(desk);

  // Masa üzerinde sikke yığınları + kayıt defteri + sepet
  dyn.buroCoins = [];
  for (let i = 0; i < 4; i++) {
    const cs = buildCoinStack(6 + (i % 2) * 2, 0.068);
    cs.position.set(-0.85 + i * 0.18, 1.005, -1.42 + (i % 2) * 0.14);
    g.add(cs); dyn.buroCoins.push(cs);
  }
  const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.42), flat('#f4ebd2'));
  ledger.position.set(0.32, 1.035, -1.55); ledger.rotation.y = -0.08; g.add(ledger);

  const bsk = buildBasket({ scale: 0.92, lidOpen: false });
  bsk.g.position.set(1.15, 1.005, -1.52); g.add(bsk.g);

  // Duvar Panosu: "DELHİ KOBRA ÖDÜL BÜROSU" + 23.55s'de üstüne GÜM diye düşen kırmızı "İPTAL!" damgası!
  const officeSign = makeBoard(2.4, 0.92, 640, 248, (ctx, w, h) => {
    ctx.fillStyle = '#fff6e0'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#36586e'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#1e3a4c'; ctx.font = '900 44px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('KOBRA ÖDÜL BÜROSU', w / 2, 82);
    ctx.fillStyle = '#24744e'; ctx.font = '800 34px "Segoe UI Black", Arial';
    ctx.fillText('1 ÖLÜ KOBRA  =  1 ALTIN ÖDÜL', w / 2, 168);
  });
  officeSign.mesh.position.set(0.45, 2.68, -3.70);
  g.add(officeSign.mesh);

  // Kırmızı "İPTAL EDİLDİ!" damga levhası (23.55s'de ölçek/çarpma animasyonuyla panoya oturur!)
  const cancelStamp = makeBoard(1.78, 0.68, 520, 200, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(218, 42, 38, 0.94)';
    ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 18); ctx.fill();
    ctx.strokeStyle = '#fff4e0'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 68px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ÖDÜL İPTAL!', w / 2, h / 2 + 4);
  });
  cancelStamp.mesh.position.set(0.45, 2.58, -3.56);
  cancelStamp.mesh.rotation.z = -0.14;
  cancelStamp.mesh.visible = false;
  g.add(cancelStamp.mesh);
  dyn.cancelStamp = cancelStamp.mesh;

  // Tavan lambası (sıcak ana ışık) + serin ortam dolgusu
  const lamp = ceilingLamp(scene, g, 0.25, 3.95, -1.45, 0xffe2a0, 5.2, 3.5);
  g.add(new THREE.HemisphereLight(0xdceef8, 0x8e867c, 1.40));

  enableShadows(g);
  return { g, keyPos: lamp.pos.clone().add(V(200, 0, 0)) };
}

// ---------------------------------------------------------------- SET 3: GİZLİ HİNT AVLUSU / KOBRA ÇİFTLİĞİ (x = 400)
function buildAvlu(scene) {
  const g = new THREE.Group(); g.position.x = 400;

  // Aydınlık sıcak kayısı-kumtaşı avlu zemini + parlak gök-çivit avlu duvarları + 360° gündüz gökyüzü!
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), painted(stoneTex({ base: '#e8be92', seam: '#c4966a', rep: [8, 8] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);

  const skyDome = new THREE.Mesh(
    new THREE.CylinderGeometry(13.5, 13.5, 14, 24, 1, true),
    new THREE.MeshBasicMaterial({ map: delhiSkyTex('#4892dc', '#88c2f2', '#f2dcb4', '#587ca4'), side: THREE.BackSide })
  );
  skyDome.position.set(0, 5.2, 0); skyDome.userData.noShadow = true; g.add(skyDome);
  const skyCap = new THREE.Mesh(new THREE.CircleGeometry(14, 24), new THREE.MeshBasicMaterial({ color: '#589ce4', side: THREE.DoubleSide }));
  skyCap.rotation.x = Math.PI / 2; skyCap.position.set(0, 12.0, 0); skyCap.userData.noShadow = true; g.add(skyCap);

  // Avluyu çevreleyen 4 parlak çivit-turkuaz duvar (tam kapalı avlu — whip-pan'da siyah boşluk imkansız!)
  const wallMat = painted(indianWallTex({ base: '#689cd4', band: '#3a6ca0', trim: '#f6ce62', seam: '#5286be', rep: [4, 1.6] }));
  const backW = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.4, 0.35), wallMat);
  backW.position.set(0, 2.2, -3.5); g.add(backW);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.4, 11.5), wallMat);
  leftW.position.set(-5.6, 2.2, 2.0); g.add(leftW);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.4, 11.5), wallMat);
  rightW.position.set(5.6, 2.2, 2.0); g.add(rightW);
  const frontW = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.4, 0.35), wallMat);
  frontW.position.set(0, 2.2, 7.6); g.add(frontW);

  // Avlu duvarında büyük terracotta küpler
  for (const [px, pz, sc] of [[-2.6, -2.8, 1.15], [2.5, -2.7, 1.05], [-2.9, -1.2, 0.9]]) {
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.34 * sc, 14, 12), flat('#d6784c'));
    pot.scale.set(1, 1.25, 1); pot.position.set(px, 0.40 * sc, pz); g.add(pot);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22 * sc, 0.045 * sc, 8, 14), flat('#b45c36'));
    rim.rotation.x = Math.PI / 2; rim.position.set(px, 0.78 * sc, pz); g.add(rim);
  }

  // Konuşma balonu ("EVDE YETİŞTİRELİM!") — 17.06..19.05s arası tam kadraj içinde açılır ve kapanır!
  const ideaTag = makeBoard(1.42, 0.56, 512, 200, (ctx, w, h) => {
    ctx.fillStyle = '#fff8e2';
    ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 26); ctx.fill();
    ctx.strokeStyle = '#288254'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = '#185c3a'; ctx.font = '900 40px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('EVDE YETİŞTİRELİM!', w / 2, h / 2 + 2);
  });
  ideaTag.mesh.position.set(-0.42, 2.32, -1.10);
  ideaTag.mesh.visible = false;
  g.add(ideaTag.mesh);
  dyn.ideaTag = ideaTag.mesh;

  // 8 adet kobra sepeti + içlerinden çıkan animasyonlu 3B kobralar (19.16s'de sırayla çoğalırlar!)
  dyn.farmUnits = [];
  const fPos = [
    [-1.45, -1.75, 0.0], [-0.45, -2.05, 0.0], [0.55, -2.05, 0.0], [1.55, -1.75, 0.0],
    [-1.42, -0.75, 19.18], [-0.55, -0.95, 19.45], [0.58, -0.95, 19.72], [1.42, -0.75, 19.98],
  ];
  const cols = ['#388e50', '#2e7e68', '#4a9842', '#3a8466'];
  for (let i = 0; i < fPos.length; i++) {
    const [fx, fz, appearAt] = fPos[i];
    const unit = new THREE.Group();
    unit.position.set(fx, 0, fz);
    const bsk = buildBasket({ scale: 0.96, lidOpen: true });
    unit.add(bsk.g);
    const cb = buildCobra({ bodyCol: cols[i % cols.length], hoodCol: '#246638', scale: 0.95 });
    cb.root.position.set(0, 0.14, 0);
    unit.add(cb.root);
    // Üstte parlayan altın sikke simgesi
    const coin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.028, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.85, 1.45, 0.35) })
    );
    coin.rotation.x = Math.PI / 2;
    coin.position.set(0, 0.92, 0);
    coin.userData.noShadow = true;
    unit.add(coin);
    g.add(unit);
    dyn.farmUnits.push({ unit, cb, coin, appearAt, idx: i });
  }

  g.add(beam(scene, [-1.5, 5.4, -2.8], [0.5, 0.1, 0.4], { r0: 0.75, r1: 3.0, color: '#fff2c8', strength: 0.15 }));
  g.add(new THREE.HemisphereLight(0xf2f8ff, 0xc29e7c, 2.00));
  const sun = new THREE.DirectionalLight(0xfff4cc, 2.35);
  sun.position.set(-2.4, 6.2, 4.2); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0012;
  g.add(sun);

  enableShadows(g);
  return { g, keyPos: V(400 - 2.4, 6.2, 4.2) };
}

// ---------------------------------------------------------------- SET 4: DELHİ ÇARŞI SOKAĞI — YILAN BASKINI DORUĞU (x = 600)
function buildCarsi(scene) {
  const g = new THREE.Group(); g.position.x = 600;

  // Aydınlık güneşli sokak taşları + 360° gökyüzü silindiri
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(32, 32), painted(stoneTex({ base: '#eadac2', seam: '#c4b092', rep: [10, 10] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);

  const skyDome = new THREE.Mesh(
    new THREE.CylinderGeometry(14.5, 14.5, 14.5, 28, 1, true),
    new THREE.MeshBasicMaterial({ map: delhiSkyTex(), side: THREE.BackSide })
  );
  skyDome.position.set(0, 5.0, 0); skyDome.userData.noShadow = true; g.add(skyDome);
  const skyCap = new THREE.Mesh(new THREE.CircleGeometry(15, 24), new THREE.MeshBasicMaterial({ color: '#589ee4', side: THREE.DoubleSide }));
  skyCap.rotation.x = Math.PI / 2; skyCap.position.set(0, 12.0, 0); skyCap.userData.noShadow = true; g.add(skyCap);

  // Aydınlık çarşı dükkân cepheleri (turkuaz, sıcak krem, gök mavi + canlı tenteler!)
  const shops = [
    { x: -3.2, z: -3.2, w: 3.4, h: 4.4, col: '#78bdd0', awning: '#e46244' },
    { x: 0.2,  z: -3.4, w: 3.6, h: 4.8, col: '#f2d8b0', awning: '#388ca8' },
    { x: 3.6,  z: -3.2, w: 3.4, h: 4.4, col: '#84b6d4', awning: '#eba63a' },
  ];
  for (const s of shops) {
    const bld = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, 1.6), painted(indianWallTex({ base: s.col, band: '#447692', trim: '#f8d268', seam: '#5e92aa', rep: [2, 2] })));
    bld.position.set(s.x, s.h / 2, s.z - 0.8); g.add(bld);
    const awn = new THREE.Mesh(new THREE.BoxGeometry(s.w - 0.2, 0.10, 1.15), flat(s.awning));
    awn.position.set(s.x, 2.55, s.z + 0.45); awn.rotation.x = 0.24; g.add(awn);
  }
  for (const sx of [-5.8, 5.8]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.6, 12.0), flat('#8ec0d4'));
    sw.position.set(sx, 2.3, 1.0); g.add(sw);
  }

  // Devrilmiş sepetler (solda tüccarın boşalttığı!)
  for (let i = 0; i < 4; i++) {
    const b = buildBasket({ scale: 0.92, lidOpen: true });
    b.g.position.set(-1.65 + i * 0.44, 0.22, -1.45 + (i % 2) * 0.28);
    b.g.rotation.z = -1.25 + (i % 2) * 0.35;
    b.g.rotation.y = i * 0.8;
    g.add(b.g);
  }

  // Sokağa dalga dalga yayılan 10 adet 3B kobra!
  dyn.streetCobras = [];
  const scData = [
    { x0: -1.45, z0: -1.35, x1: -0.95, z1: 0.25,  col: '#388e50' },
    { x0: -1.15, z0: -1.25, x1: -0.20, z1: -0.15, col: '#2c7e68' },
    { x0: -0.90, z0: -1.40, x1: 0.55,  z1: 0.15,  col: '#4a9842' },
    { x0: -1.30, z0: -1.15, x1: 1.15,  z1: -0.30, col: '#3a8858' },
    { x0: -0.75, z0: -1.30, x1: 1.38,  z1: 0.35,  col: '#2e8450' },
    { x0: -1.20, z0: -1.50, x1: -1.35, z1: -0.45, col: '#429248' },
    { x0: -0.95, z0: -1.10, x1: 0.10,  z1: -0.85, col: '#347c62' },
    { x0: -1.05, z0: -1.20, x1: 0.82,  z1: -0.95, col: '#489640' },
    { x0: -1.35, z0: -1.30, x1: -0.55, z1: 0.55,  col: '#328a54' },
    { x0: -0.75, z0: -1.35, x1: 0.98,  z1: 0.55,  col: '#2e7c64' },
  ];
  for (let i = 0; i < scData.length; i++) {
    const d = scData[i];
    const cb = buildCobra({ bodyCol: d.col, hoodCol: '#205e36', scale: 0.92 + (i % 3) * 0.08 });
    cb.root.position.set(d.x0, 0, d.z0);
    g.add(cb.root);
    dyn.streetCobras.push({ cb, ...d, idx: i });
  }

  g.add(beam(scene, [-1.8, 5.6, -2.5], [0.6, 0.1, 0.6], { r0: 0.85, r1: 3.3, color: '#fff4cc', strength: 0.15 }));
  g.add(new THREE.HemisphereLight(0xf4f9ff, 0xc2b098, 2.05));
  const sun = new THREE.DirectionalLight(0xfff4cc, 2.45);
  sun.position.set(-2.5, 6.4, 4.4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0012;
  g.add(sun);

  enableShadows(g);
  return { g, keyPos: V(600 - 2.5, 6.4, 4.4) };
}

// ---------------------------------------------------------------- SET 5: PSİKOLOJİ & TEŞVİK STÜDYOSU (x = 800)
function buildStudyo(scene) {
  const g = new THREE.Group(); g.position.x = 800;

  // Aydınlık geometrik lacivert-gökyüzü duvarlar + ferah açık zemin + tam kapalı oda
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), painted(stoneTex({ base: '#dce4ee', seam: '#b8c6da', rep: [6, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.6), painted(indianWallTex({ base: '#6e9ac4', band: '#345a88', trim: '#f2c24e', seam: '#5882ac', rep: [4, 2] })));
  backW.position.set(0, 3.8, -3.8); g.add(backW);
  encloseRoom(g, { w: 18, h: 7.6, d: 16, zBack: -3.8, sideCol: '#7ca4cc', frontCol: '#8ab0d4', ceilCol: '#e2eaf4' });

  // Kadraja %100 tam sığan KOBRA ETKİSİ (2001) Psikoloji Şeması Panosu!
  const chartBoard = makeBoard(2.42, 1.32, 760, 412, (ctx, w, h) => {
    ctx.fillStyle = '#f8fbff';
    ctx.beginPath(); ctx.roundRect(12, 12, w - 24, h - 24, 24); ctx.fill();
    ctx.strokeStyle = '#2c5482'; ctx.lineWidth = 12; ctx.stroke();

    ctx.fillStyle = '#1e385a'; ctx.font = '900 38px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('KOBRA ETKİSİ · SIEBERT (2001)', w / 2, 68);

    // Sol kutu: ASIL AMAÇ (Kırmızı X)
    ctx.fillStyle = '#fdecec';
    ctx.beginPath(); ctx.roundRect(42, 126, 286, 224, 20); ctx.fill();
    ctx.strokeStyle = '#d4423a'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#b42c24'; ctx.font = '900 34px "Segoe UI Black", Arial';
    ctx.fillText('ASIL AMAÇ', 185, 186);
    ctx.font = '900 80px "Segoe UI Black", Arial';
    ctx.fillText('✕', 185, 280);

    // Ortada yön oku
    ctx.fillStyle = '#2c5482'; ctx.font = '900 64px Arial';
    ctx.fillText('→', w / 2, 238);

    // Sağ kutu: ÖDÜL (Yeşil/Altın ✓)
    ctx.fillStyle = '#e8f8ef';
    ctx.beginPath(); ctx.roundRect(w - 328, 126, 286, 224, 20); ctx.fill();
    ctx.strokeStyle = '#248c58'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#186a42'; ctx.font = '900 36px "Segoe UI Black", Arial';
    ctx.fillText('ÖDÜL', w - 185, 186);
    ctx.fillStyle = '#d89618'; ctx.font = '900 80px "Segoe UI Black", Arial';
    ctx.fillText('✓', w - 185, 280);
  });
  chartBoard.mesh.position.set(0.0, 2.52, -3.55);
  g.add(chartBoard.mesh);
  dyn.chartBoard = chartBoard.mesh;

  // 3B Mekanik Teşvik Terazisi (sol-merkezde, net ve yüksek!)
  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.68, 0.70), flat('#4a6e98'));
  ped.position.set(-0.38, 0.34, -1.78); g.add(ped);
  const scaleStand = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.94, 12), flat('#d4a038'));
  scaleStand.position.set(-0.38, 1.15, -1.78); g.add(scaleStand);

  const scaleArm = new THREE.Group();
  scaleArm.position.set(-0.38, 1.60, -1.78);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 0.06), flat('#e8b848'));
  scaleArm.add(bar);

  const panL = new THREE.Group(); panL.position.set(-0.64, -0.22, 0);
  const dishL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.07, 16), flat('#d85648'));
  panL.add(dishL);
  const targetCube = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), flat('#e8786a'));
  targetCube.position.y = 0.12; panL.add(targetCube);
  scaleArm.add(panL);

  const panR = new THREE.Group(); panR.position.set(0.64, -0.22, 0);
  const dishR = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.07, 16), flat('#2c8c5c'));
  panR.add(dishR);
  for (let i = 0; i < 3; i++) {
    const cs = buildCoinStack(7, 0.068);
    cs.position.set((i - 1) * 0.11, 0.035, (i % 2) * 0.06 - 0.03);
    panR.add(cs);
  }
  scaleArm.add(panR);
  g.add(scaleArm);
  dyn.scaleArm = scaleArm; dyn.panL = panL; dyn.panR = panR;

  const lamp = ceilingLamp(scene, g, -0.1, 4.15, -1.45, 0xffe4a8, 5.2, 3.6);
  g.add(new THREE.HemisphereLight(0xe6f2ff, 0x8e9cb4, 1.55));

  enableShadows(g);
  return { g, keyPos: lamp.pos.clone().add(V(800, 0, 0)) };
}

// ---------------------------------------------------------------- SET 6: MODERN YAZILIM OFİSİ (x = 1000)
function buildOfis(scene) {
  const g = new THREE.Group(); g.position.x = 1000;

  // Aydınlık açık ahşap zemin + modern ferah mavi-gri duvarlar + tam kapalı oda
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), painted(woodTex({ base: '#d6be9c', grain: '#b49872', rep: [6, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.6), painted(stoneTex({ base: '#b6cce2', seam: '#96b2ce', rep: [6, 3] })));
  backW.position.set(0, 3.8, -3.8); g.add(backW);
  encloseRoom(g, { w: 18, h: 7.6, d: 16, zBack: -3.8, sideCol: '#c0d4e8', frontCol: '#cadcf0', ceilCol: '#eef4fa' });

  // Büyük modern ofis penceresi (solda, ferah gündüz gökyüzü!)
  const winBg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.8), new THREE.MeshBasicMaterial({ map: delhiSkyTex('#56a0e6', '#94ccf8', '#dcedff', '#7ea6cc') }));
  winBg.position.set(-2.6, 2.55, -3.72); winBg.userData.noShadow = true; g.add(winBg);
  g.add(beam(scene, [-2.6, 3.6, -3.5], [-0.5, 0.2, 0.4], { r0: 0.65, r1: 2.5, color: '#fff2cc', strength: 0.13 }));

  // Modern çalışma masası + dev kod monitörü + klavye
  const desk = woodTable(2.4, 0.88, 0.90, '#c8a074');
  desk.position.set(-0.72, 0, -1.65); g.add(desk);

  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.14), flat('#3a4458'));
  monStand.position.set(-0.72, 1.09, -1.88); g.add(monStand);
  const monBody = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.94, 0.08), flat('#2e384c'));
  monBody.position.set(-0.72, 1.66, -1.88); g.add(monBody);

  // Dinamik kod satırları ekranı (gereksiz satırlar hızla akıp uzar!)
  const codeScreen = makeBoard(1.38, 0.82, 512, 304, () => {});
  codeScreen.mesh.position.set(-0.72, 1.66, -1.82);
  g.add(codeScreen.mesh);
  dyn.codeScreen = codeScreen;

  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.04, 0.22), flat('#dce4f0'));
  kb.position.set(-0.72, 0.95, -1.42); g.add(kb);

  // Sağda (tam kadraj içinde!) animasyonla yükselen 3B "PRİM / SATIR SAYISI" Kulesi!
  const meterBase = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.62), flat('#3b5a7c'));
  meterBase.position.set(0.86, 0.07, -1.65); g.add(meterBase);
  const meterBar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.0, 0.40), flat('#f2b638'));
  meterBar.position.set(0.86, 0.64, -1.65); g.add(meterBar);
  dyn.meterBar = meterBar;

  const meterLbl = makeBoard(0.92, 0.42, 340, 156, (ctx, w, h) => {
    ctx.fillStyle = '#fff6dc';
    ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 18); ctx.fill();
    ctx.strokeStyle = '#d48c1e'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#9c5808'; ctx.font = '900 36px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+999 SATIR', w / 2, h / 2 + 2);
  });
  meterLbl.mesh.position.set(0.86, 2.35, -1.55);
  g.add(meterLbl.mesh);
  dyn.meterLbl = meterLbl.mesh;

  // Yeşil saksı bitkisi (ferah modern ofis detayı)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 12), flat('#c66e46'));
  pot.position.set(-2.35, 0.18, -2.05); g.add(pot);
  for (let i = 0; i < 4; i++) {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), flat('#3e925a'));
    lf.scale.set(0.7, 1.4, 0.7);
    lf.position.set(-2.35 + Math.cos(i * 1.6) * 0.14, 0.56 + (i % 2) * 0.12, -2.05 + Math.sin(i * 1.6) * 0.14);
    g.add(lf);
  }

  const lamp = ceilingLamp(scene, g, -0.35, 4.15, -1.45, 0xffe6b0, 5.2, 3.6);
  g.add(new THREE.HemisphereLight(0xe8f4ff, 0x909eb4, 1.50));

  enableShadows(g);
  return { g, keyPos: lamp.pos.clone().add(V(1000, 0, 0)) };
}

function redrawCode(board, lineCount) {
  const k = String(lineCount);
  if (board.key === k) return;
  board.key = k;
  const ctx = board.g, w = board.cw, h = board.ch;
  ctx.fillStyle = '#1b2638'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#2a3a54'; ctx.fillRect(0, 0, w, 36);
  ctx.fillStyle = '#f2c44c'; ctx.font = '800 20px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`gereksiz_kod.js   [SATIR: ${100 + lineCount * 42}]`, 16, 18);

  const snippets = [
    'let a = 1; // gereksiz',
    'a = a + 0; // prim++',
    'if (true) { a = a; }',
    '// +1 satir daha!',
    'let b = a * 1;',
    'return b + 0;',
    '// cok calisiyorum',
    'for(let i=0;i<1;i++){}',
  ];
  ctx.font = '700 22px monospace';
  for (let i = 0; i < 8; i++) {
    const idx = (lineCount + i) % snippets.length;
    ctx.fillStyle = '#6482a8';
    ctx.fillText(String(101 + lineCount * 5 + i).padStart(3, '0'), 14, 62 + i * 30);
    ctx.fillStyle = i % 3 === 0 ? '#78e09c' : (i % 3 === 1 ? '#f8d068' : '#88ccf8');
    ctx.fillText(snippets[idx], 74, 62 + i * 30);
  }
  board.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- SETUP
export function setup(ctx) {
  C = ctx;
  W = wordTimes(ctx.words);
  DUR = ctx.duration || 53.786;

  sets.meydan = buildMeydan(ctx.scene);
  sets.buro   = buildBuro(ctx.scene);
  sets.avlu   = buildAvlu(ctx.scene);
  sets.carsi  = buildCarsi(ctx.scene);
  sets.studyo = buildStudyo(ctx.scene);
  sets.ofis   = buildOfis(ctx.scene);

  for (const st of Object.values(sets)) ctx.scene.add(st.g);
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  // Kelimeye kilitlenmiş sahne zamanları (words.json üzerinden)
  const tSehri     = W('şehri', 1);       // 2.16s (Meydan içinde açı değişimi)
  const tAnlatilan = W('Anlatılan', 1);   // 4.18s (Meydan -> Ödül Bürosu)
  const tBasta     = W('Başta', 1);       // 11.22s (Ödül Bürosu — kuyruk & sikkeler açısı)
  const tTa        = W('Ta', 1);          // 13.98s (Ödül Bürosu -> Gizli Hint Avlusu)
  const tEvde      = W('"Evde', 1);       // 17.12s (Tüccar repliği + konuşma balonu)
  const tAvlular   = W('Avlular', 1);     // 19.16s (Avlu üst-çapraz açı: sepetler katlanıyor!)
  const tYonetim   = W('Yönetim', 2);     // 21.62s (Avlu -> Ödül Bürosu FARKLI AÇI: İptal!)
  const tKesti     = W('kesti.', 1);      // 23.60s (Kırmızı İPTAL damgası + kick!)
  const tDegersiz  = W('Değersiz', 1);    // 24.92s (Ödül Bürosu -> Delhi Çarşı Sokağı Kaosu)
  const tBakin     = W('Bakın,', 1);      // 29.62s (Çarşı -> Psikoloji & Teşvik Stüdyosu)
  const tIktisatci = W('İktisatçı', 1);   // 32.20s (Stüdyo — Siebert & 3B Terazi açısı)
  const tAsil      = W('asıl', 1);        // 36.92s (Terazi ödül tarafına ağır basar!)
  const tMesela    = W('Mesela', 1);      // 39.86s (Stüdyo -> Modern Yazılım Ofisi)
  const tSizin     = W('Sizin', 1);       // 44.30s (Ofis — Maskot yakın plan etkileşim sorusu)
  const tCunku     = W('Çünkü', 1);       // 49.02s ([whispers] fısıltı + yaklaşma)
  const tTipki     = W('tıpkı', 1);       // 51.06s (LOOP DÖNÜŞÜ -> Meydan 0.00s!)

  // 0 SERT KESME! Tüm mekan geçişleri global reverse whip-in ('whip', dur 0.52), mekan içi akıcı 'glide'!
  cp = new CamPath([
    // 1. MEYDAN HOOK (0.00..4.18s) — 0.00s referans kadrajı!
    { t: 0.00,               pos: [-0.28, 1.52, 4.95],    look: [0.00, 1.24, -0.78],   fov: 46, creep: 0.22, drift: 0.06 },
    { t: tSehri - 0.08,      pos: [0.42, 1.48, 4.55],     look: [0.08, 1.20, -0.65],   fov: 45, move: 'glide', dur: 1.15, creep: 0.22 },

    // 2. SÖMÜRGE ÖDÜL BÜROSU (4.18..13.98s) — 2 belirgin açı
    { t: tAnlatilan - 0.08,  pos: [199.42, 1.58, 5.05],   look: [200.12, 1.38, -1.45], fov: 47, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.06 },
    { t: tBasta - 0.12,      pos: [200.62, 1.54, 4.65],   look: [200.05, 1.32, -1.25], fov: 45, move: 'glide', dur: 1.35, creep: 0.20 },

    // 3. GİZLİ HİNT AVLUSU / KOBRA ÇİFTLİĞİ (13.98..21.62s) — 3 farklı plan
    { t: tTa + 0.08,         pos: [399.45, 1.58, 5.15],   look: [400.00, 1.32, -1.25], fov: 47, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.06 },
    { t: tEvde - 0.10,       pos: [399.18, 1.56, 4.65],   look: [399.55, 1.44, -1.05], fov: 45, move: 'glide', dur: 1.05, creep: 0.18 },
    { t: tAvlular - 0.08,    pos: [400.55, 1.98, 5.35],   look: [400.00, 1.15, -1.15], fov: 48, move: 'glide', dur: 1.15, creep: 0.22 },

    // 4. ÖDÜL BÜROSU — FARKLI AÇI: KIRMIZI İPTAL MÜHRÜ (21.62..24.92s)
    { t: tYonetim - 0.08,    pos: [200.82, 1.66, 4.78],   look: [200.18, 1.60, -2.15], fov: 46, move: 'whip',  dur: 0.52, creep: 0.22, drift: -0.05 },

    // 5. DELHİ ÇARŞI SOKAĞI — YILAN BASKINI DORUĞU (24.92..29.62s)
    { t: tDegersiz - 0.08,   pos: [599.62, 1.62, 5.45],   look: [600.00, 1.22, -1.05], fov: 48, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.07 },
    { t: 27.35,              pos: [600.42, 1.56, 5.55],   look: [600.10, 1.16, -0.85], fov: 49, move: 'glide', dur: 1.30, creep: 0.18 },

    // 6. PSİKOLOJİ & TEŞVİK STÜDYOSU (29.62..39.86s) — 3 farklı plan
    { t: tBakin - 0.06,      pos: [799.55, 1.60, 5.35],   look: [800.00, 1.48, -1.45], fov: 47, move: 'whip',  dur: 0.52, creep: 0.18, drift: 0.05 },
    { t: tIktisatci - 0.08,  pos: [800.48, 1.64, 5.25],   look: [800.02, 1.56, -1.85], fov: 47, move: 'glide', dur: 1.25, creep: 0.18 },
    { t: tAsil - 0.12,       pos: [799.65, 1.56, 4.85],   look: [799.85, 1.42, -1.45], fov: 46, move: 'glide', dur: 1.10, creep: 0.18 },

    // 7. MODERN YAZILIM OFİSİ & ETKİLEŞİM SORUSU (39.86..51.06s)
    { t: tMesela - 0.08,     pos: [999.95, 1.62, 5.50],   look: [1000.05, 1.50, -1.45], fov: 48, move: 'whip',  dur: 0.52, creep: 0.18, drift: 0.04 },
    { t: tSizin - 0.10,      pos: [1000.42, 1.48, 4.45],  look: [1000.32, 1.38, -0.45],fov: 45, move: 'glide', dur: 1.25, creep: 0.18, drift: 0.04 },
    { t: tCunku - 0.08,      pos: [1000.38, 1.44, 4.10],  look: [1000.32, 1.38, -0.20],fov: 43, move: 'glide', dur: 0.95, creep: 0.12, drift: 0.02 },

    // 8. LOOP DÖNÜŞÜ -> DELHİ MEYDANI (0.00s kadrajı ile BİREBİR AYNI!)
    { t: tTipki + 0.52,      pos: [-0.28, 1.52, 4.95],    look: [0.00, 1.24, -0.78],   fov: 46, move: 'whip',  dur: 0.52, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.20, drift: 0.06 });

  // Damga ve panik anlarında kamera vuruşu
  cp.kick(tKesti - 0.05, 1.15);
  cp.kick(tDegersiz + 0.05, 0.85);

  // Olaya bağlı ses efektleri (mix.py için)
  CUES.length = 0;
  CUES.push(
    { t: 0.06,               type: 'hiss',      dur: 0.85 },
    { t: 1.22,               type: 'coins',     dur: 0.70 },
    { t: tAnlatilan - 0.08,  type: 'whoosh',    dur: 0.44 },
    { t: 9.82,               type: 'coins',     dur: 0.80 },
    { t: tBasta + 0.25,      type: 'coins',     dur: 0.95 },
    { t: tTa + 0.02,         type: 'whoosh',    dur: 0.44 },
    { t: tEvde - 0.05,       type: 'pop_card',  dur: 0.42 },
    { t: tAvlular,           type: 'baskets',   dur: 1.45 },
    { t: tYonetim - 0.08,    type: 'whoosh',    dur: 0.44 },
    { t: tKesti - 0.06,      type: 'stamp',     dur: 0.65 },
    { t: tDegersiz - 0.08,   type: 'whoosh',    dur: 0.44 },
    { t: tDegersiz + 0.12,   type: 'swarm',     dur: 2.80 },
    { t: 26.85,              type: 'thud',      dur: 0.55 },
    { t: tBakin - 0.06,      type: 'whoosh',    dur: 0.44 },
    { t: tIktisatci,         type: 'pop_card',  dur: 0.45 },
    { t: tAsil,              type: 'scale_tip', dur: 0.85 },
    { t: tMesela - 0.08,     type: 'whoosh',    dur: 0.44 },
    { t: tMesela + 0.20,     type: 'typing',    dur: 3.40 },
    { t: 41.35,              type: 'ding',      dur: 0.55 },
    { t: 42.65,              type: 'ding',      dur: 0.55 },
    { t: tTipki,             type: 'whoosh',    dur: 0.44 }
  );
}

// ---------------------------------------------------------------- FRAME
export function frame(t, ctx) {
  const cam = ctx.cam;
  const s = cp.apply(cam, t);

  // Vokal efekt haritası (gerçek voice.wav enerji analizine birebir kilitli!)
  const laughK   = clamp(Math.min((t - 13.15) / 0.14, (14.12 - t) / 0.18), 0, 1);  // [laughs] 13.20..14.05s
  const gaspK    = clamp(Math.min((t - 24.22) / 0.12, (24.88 - t) / 0.16), 0, 1);  // [gasps]  24.25..24.75s
  const curiousK = clamp(Math.min((t - 29.62) / 0.20, (31.85 - t) / 0.28), 0, 1);  // [curious] 29.62..31.80s
  const sarcasmK = clamp(Math.min((t - 39.80) / 0.22, (43.80 - t) / 0.28), 0, 1);  // [sarcastic] 39.86..43.80s
  const whisperK = clamp(Math.min((t - 48.95) / 0.22, (52.45 - t) / 0.65), 0, 1);  // [whispers] 49.02..53.55s (loopta yumuşakça çözülür!)

  // Özel duygu anlarında kesmesiz, çok ufak ve yumuşak mikro kamera yaklaşması (§4.6)
  // Not: loop dönüşü tamamlanırken (t > 51.6) microZoom 0'a iner ki son kare 0.00s ile birebir olsun!
  const microZoom = S(laughK) * 0.22 + S(gaspK) * 0.26 + S(curiousK) * 0.16 + S(sarcasmK) * 0.14 + S(whisperK) * 0.18;
  if (microZoom > 0.001) {
    const dir = new THREE.Vector3();
    cam.getWorldDirection(dir);
    cam.position.addScaledVector(dir, microZoom);
    cam.fov = Math.max(38, cam.fov - microZoom * 3.0);
    cam.updateProjectionMatrix();
  }

  // Aktif seti seç
  const x = cam.position.x;
  const active =
    x < 100 ? 'meydan' :
    x < 300 ? 'buro' :
    x < 500 ? 'avlu' :
    x < 700 ? 'carsi' :
    x < 900 ? 'studyo' : 'ofis';

  for (const [k, st] of Object.entries(sets)) st.g.visible = (k === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(ctx.env, t);
  const bk = blinkAt(t, 13, [2.16, 4.18, 11.22, 13.20, 17.12, 21.62, 24.25, 29.62, 39.86, 44.30, 49.02, 51.06], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: 19. YY DELHİ VALİLİK MEYDANI (0.00..4.18s & 51.06..53.786s KUSURSUZ LOOP!)
  if (active === 'meydan') {
    const isLoop = t > 48.0;
    // Son 1.4 sn içinde tüm değerler t=0.00 durumuna pürüzsüz harmanlanır -> sıfır titreme + piksel piksel aynı ilk/son kare!
    const loopZero = isLoop ? S(clamp((t - (DUR - 1.45)) / 1.25, 0, 1)) : 0;
    const damp = 1 - loopZero;

    // 4 adet 3B kobra canlı salınır ve dillerini çıkarır
    for (let i = 0; i < dyn.meydanCobras.length; i++) {
      const m = dyn.meydanCobras[i];
      const sw = Math.sin(t * 4.4 + i * 1.4) * damp;
      const sway0 = Math.sin(i * 1.4);
      m.cb.neck.rotation.z = mix(sw * 0.24, sway0 * 0.24, loopZero);
      m.cb.neck.rotation.y = mix(Math.cos(t * 3.1 + i) * 0.20, Math.cos(i) * 0.20, loopZero);
      m.cb.tongue.scale.z = 0.55 + 0.55 * Math.abs(Math.sin(t * 9.0 + i * 2.1)) * damp;
    }

    // Sol-arka: İngiliz Vali / Memur (ödül panosunun yanında gururlu — kadraj içinde tam!)
    cast.memur.show();
    cast.memur.place(-1.08, 0.0, -1.10, cam, [1, 1, 1], 0.86, 0);
    cast.memur.castFrom(keyPos);
    const mv = Math.sin(t * 2.6) * damp;
    cast.memur.draw({
      expr: 'proud', look: 0.26,
      armL: [-12, -88], armR: [28 + mv * 8, 66 + mv * 6],
      lean: 2.5 * damp,
      blink: isLoop && loopZero > 0.45 ? 0 : blinkAt(t, 23, [], FPS),
    });

    // Sağ-arka: Hintli Avcı (sarıklı, şaşkın/meraklı bakış — kadraj içinde tam!)
    cast.avci.show();
    cast.avci.place(1.06, 0.0, -0.96, cam, [1, 1, 1], 0.86, 0);
    cast.avci.castFrom(keyPos);
    const av = Math.cos(t * 3.2) * damp;
    cast.avci.draw({
      expr: 'surprised', look: -0.28,
      armL: [32 + av * 10, 74], armR: [18, -54],
      tilt: -3.5 * damp,
      blink: isLoop && loopZero > 0.45 ? 0 : blinkAt(t, 29, [], FPS),
    });

    // Ön-orta: Sabit Anlatıcı Maskot (0.00s referans jestiyle pürüzsüz harmanlama!)
    cast.mascot.show();
    const mgCur  = talkGesture(t, mouth, 4, [2, 1, 5, 3, 0], { whisper: isLoop ? whisperK * damp : 0 });
    const mgZero = talkGesture(0, 0,     4, [2, 1, 5, 3, 0]);
    const mg = isLoop ? {
      joint: {
        L: [mix(mgCur.joint.L[0], mgZero.joint.L[0], loopZero), mix(mgCur.joint.L[1], mgZero.joint.L[1], loopZero)],
        R: [mix(mgCur.joint.R[0], mgZero.joint.R[0], loopZero), mix(mgCur.joint.R[1], mgZero.joint.R[1], loopZero)],
      },
      legs: {
        L: [mix(mgCur.legs.L[0], mgZero.legs.L[0], loopZero), mix(mgCur.legs.L[1], mgZero.legs.L[1], loopZero)],
        R: [mix(mgCur.legs.R[0], mgZero.legs.R[0], loopZero), mix(mgCur.legs.R[1], mgZero.legs.R[1], loopZero)],
      },
      lean: mix(mgCur.lean, mgZero.lean, loopZero),
      tilt: mix(mgCur.tilt, mgZero.tilt, loopZero),
      bob:  mix(mgCur.bob,  mgZero.bob,  loopZero),
    } : mgCur;

    cast.mascot.place(0.0, 0.0, 0.38, cam, [1, 1, 1], 0.86, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: isLoop ? (loopZero > 0.4 ? 'surprised' : 'smug') : (t < 2.2 ? 'surprised' : 'excited' in { excited: 0 } ? 'grin' : 'surprised'),
      look: isLoop ? mix(0.0, -0.16, loopZero) : (t < 2.1 ? -0.16 : 0.16),
      ...mg,
      mouth: isLoop ? mouth * damp : mouth,
      blink: isLoop && loopZero > 0.45 ? 0 : bk,
    });
  }

  // ---- SET 2: 19. YY SÖMÜRGE ÖDÜL BÜROSU (4.18..13.98s & 21.62..24.92s FARKLI AÇI)
  if (active === 'buro') {
    const isCancel = t > 20.0;
    dyn.fan.rotation.y = t * 2.8;

    // Altın sikkeler 11.22s ("Başta plan tıkır tıkır işledi") anında ritmik zıplar!
    for (let i = 0; i < dyn.buroCoins.length; i++) {
      const hop = (!isCancel && t >= 11.15 && t < 13.4) ? Math.abs(Math.sin((t - 11.15) * 9.0 + i * 1.1)) * 0.14 : 0;
      dyn.buroCoins[i].position.y = 1.005 + hop;
    }

    // Kırmızı "ÖDÜL İPTAL!" damgası 23.52s'de çarpma animasyonuyla belirir!
    const stK = clamp((t - 23.50) / 0.24, 0, 1);
    dyn.cancelStamp.visible = isCancel && stK > 0.01;
    if (dyn.cancelStamp.visible) {
      const sc = mix(2.35, 1.0, S(stK));
      dyn.cancelStamp.scale.setScalar(sc);
    }

    // İngiliz Memur (masanın arkasında — iptal anında sola kayıp Maskotla çakışmadan net görünür!)
    cast.memur.show();
    cast.memur.place(isCancel ? 199.65 : 200.12, 0.0, -2.28, cam, [1, 1, 1], 0.94, 0);
    cast.memur.castFrom(keyPos);
    const stampSwing = isCancel ? Math.sin(clamp((t - 23.20) / 0.35, 0, 1) * Math.PI) : 0;
    cast.memur.draw({
      expr: isCancel ? 'angry' : (t > 11.2 ? 'proud' : 'focused'),
      look: isCancel ? 0.16 : -0.22,
      armL: [-14, -84],
      armR: isCancel ? [38 + stampSwing * 75, 45 - stampSwing * 65] : [26 + Math.sin(t * 3.5) * 8, -56],
      lean: isCancel ? 4 + stampSwing * 6 : 2,
      blink: blinkAt(t, 37, [23.50], FPS),
    });

    if (!isCancel) {
      // Hintli Avcı (masanın önünde kuyrukta — yürüyerek girer!)
      const walkIn = S(clamp((t - 4.30) / 1.35, 0, 1));
      const ax = mix(-1.85, -0.82, walkIn);
      const aStep = walkIn < 0.98 ? Math.sin(t * 8.5) : 0;
      cast.avci.show();
      cast.avci.place(200 + ax, 0.0, -0.82, cam, [1, 1, 1], 0.88, 0);
      cast.avci.castFrom(keyPos);
      cast.avci.draw({
        expr: t > 11.2 ? 'grin' : 'smile', look: 0.28,
        armL: [20 + aStep * 14, -52], armR: [28 - aStep * 12, 56],
        legs: walkIn < 0.98 ? { L: [16 * aStep, 16 * Math.max(0, aStep)], R: [-16 * aStep, 16 * Math.max(0, -aStep)] } : undefined,
        blink: blinkAt(t, 41, [], FPS),
      });

      // Hintli Kadın Gözlemci (sağda — turkuaz sari, kadraj içinde tam!)
      cast.hintKadin.show();
      cast.hintKadin.place(201.02, 0.0, -0.86, cam, [1, 1, 1], 0.88, 0);
      cast.hintKadin.castFrom(keyPos);
      cast.hintKadin.draw({
        expr: t > 11.2 ? 'smile' : 'surprised', look: -0.32,
        armL: [14, -76], armR: [22, 48 + Math.sin(t * 2.4) * 6],
        tilt: Math.sin(t * 2.0) * 2.5,
        blink: blinkAt(t, 45, [], FPS),
      });
    }

    // Sabit Anlatıcı Maskot ([laughs] 13.20..14.05s ve [gasps] 24.25..24.75s anlarında tam senkron!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 7, [1, 2, 5, 3, 0]);
    cast.mascot.place(isCancel ? 200.78 : 200.22, 0.0, 0.42, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: laughK > 0.2 ? 'laugh' : (gaspK > 0.2 ? 'surprised' : (isCancel ? 'worried' : 'smug')),
      laughMarks: laughK > 0.25,
      look: isCancel ? -0.18 : -0.14,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 3: GİZLİ HİNT AVLUSU / KOBRA ÇİFTLİĞİ (13.98..21.62s)
  if (active === 'avlu') {
    // Konuşma balonu ("EVDE YETİŞTİRELİM!" — 17.06..19.05s arasında belirip replik bitince temizce kapanır!)
    const tagIn  = backOut(clamp((t - 17.06) / 0.30, 0, 1));
    const tagOut = S(clamp((19.12 - t) / 0.28, 0, 1));
    const tagSc  = tagIn * tagOut;
    dyn.ideaTag.visible = tagSc > 0.02;
    if (dyn.ideaTag.visible) dyn.ideaTag.scale.setScalar(tagSc);

    // 8 kobra sepeti + içlerinden çıkıp salınan 3B kobralar + dönen altın sikkeler!
    for (const u of dyn.farmUnits) {
      const k = u.appearAt === 0 ? 1 : backOut(clamp((t - u.appearAt) / 0.42, 0, 1));
      u.unit.visible = k > 0.02;
      if (u.unit.visible) {
        u.unit.scale.setScalar(k);
        u.cb.neck.rotation.z = Math.sin(t * 4.8 + u.idx * 1.1) * 0.26;
        u.cb.neck.rotation.y = Math.cos(t * 3.2 + u.idx * 0.9) * 0.22;
        u.cb.tongue.scale.z = 0.5 + 0.6 * Math.abs(Math.sin(t * 8.5 + u.idx));
        u.coin.rotation.y = t * 3.4 + u.idx;
        u.coin.position.y = 0.92 + Math.sin(t * 3.8 + u.idx) * 0.07;
      }
    }

    // Uyanık Tüccar (Erkek — 17.12..18.82s repliğinde kendi ağzı konuşur!)
    const isQuote = t >= 17.08 && t <= 18.88;
    cast.tuccar.show();
    cast.tuccar.place(399.18, 0.0, -1.25, cam, [1, 1, 1], 0.90, 0);
    cast.tuccar.castFrom(keyPos);
    cast.tuccar.draw({
      expr: isQuote ? 'grin' : 'smug', look: 0.26,
      mouth: isQuote ? mouth : 0,
      armL: [22, -62], armR: [36 + Math.sin(t * 5.2) * 14, 72],
      lean: isQuote ? 5 : 2,
      blink: blinkAt(t, 51, [17.12], FPS),
    });

    // Tüccarın Ortağı (Kadın — safran sari, gülerek sepetlere bakıyor!)
    cast.ortakKadin.show();
    cast.ortakKadin.place(400.92, 0.0, -1.32, cam, [1, 1, 1], 0.88, 0);
    cast.ortakKadin.castFrom(keyPos);
    cast.ortakKadin.draw({
      expr: t > 18.8 ? 'laugh' : 'smile', look: -0.28,
      armL: [28 + Math.cos(t * 4.4) * 10, 62], armR: [16, -66],
      tilt: Math.sin(t * 3.0) * 3.5,
      blink: blinkAt(t, 55, [], FPS),
    });

    // Yardımcı Genç (sağ-arkada sepetlerle ilgileniyor)
    cast.yardimci.show();
    cast.yardimci.place(401.72, 0.0, -2.05, cam, [1, 1, 1], 0.84, 0);
    cast.yardimci.castFrom(keyPos);
    cast.yardimci.draw({
      expr: 'focused', look: -0.20,
      armL: [24, -44], armR: [24 + Math.sin(t * 4.0) * 8, -44],
      blink: blinkAt(t, 59, [], FPS),
    });

    // Sabit Anlatıcı Maskot (replik sırasında gülümseyip izler, geri kalanında anlatır!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 11, [3, 1, 2, 4, 0]);
    cast.mascot.place(400.12, 0.0, 0.45, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: laughK > 0.2 ? 'laugh' : (isQuote ? 'smug' : 'neutral'),
      laughMarks: laughK > 0.25,
      look: isQuote ? -0.28 : 0.10,
      ...mg,
      mouth: isQuote ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 4: DELHİ ÇARŞI SOKAĞI — YILAN BASKINI DORUĞU (24.92..29.62s)
  if (active === 'carsi') {
    const spread = S(clamp((t - 24.90) / 2.40, 0, 1));
    for (const sc of dyn.streetCobras) {
      const u = S(clamp((t - 24.85 - sc.idx * 0.10) / 1.45, 0, 1));
      const wig = Math.sin(t * 8.5 + sc.idx * 1.3) * 0.09 * (1 - u * 0.3);
      sc.cb.root.position.set(mix(sc.x0, sc.x1, u) + wig, 0, mix(sc.z0, sc.z1, u));
      sc.cb.root.rotation.y = Math.atan2(sc.x1 - sc.x0, sc.z1 - sc.z0) + wig * 2.2;
      sc.cb.neck.rotation.z = Math.sin(t * 6.5 + sc.idx) * 0.28;
      sc.cb.tongue.scale.z = 0.6 + 0.6 * Math.abs(Math.sin(t * 11 + sc.idx));
    }

    // Solda Uyanık Tüccar (omuz silkip yılanları salıyor — kadraj içinde tam!)
    cast.tuccar.show();
    cast.tuccar.place(599.04, 0.0, -1.52, cam, [1, 1, 1], 0.86, 0);
    cast.tuccar.castFrom(keyPos);
    cast.tuccar.draw({
      expr: 'neutral', look: 0.30,
      armL: [46, 56], armR: [46, 56],
      tilt: 5,
      blink: blinkAt(t, 63, [], FPS),
    });

    // Sağda Çarşı Esnafı Kadın (panikle kolları havada yana sıçrayarak kaçıyor!)
    const fleeX = mix(0.88, 1.46, spread);
    const runStep = Math.sin(t * 12.5);
    cast.esnafKadin.show();
    cast.esnafKadin.place(600 + fleeX, Math.abs(runStep) * 0.05, -1.18, cam, [1, 1, 1], 0.86, 0);
    cast.esnafKadin.castFrom(keyPos);
    cast.esnafKadin.draw({
      expr: 'surprised', look: -0.35,
      free: true,
      armL: [132 + runStep * 18, 22], armR: [132 - runStep * 18, 22],
      legs: { L: [20 * runStep, 22 * Math.max(0, runStep)], R: [-20 * runStep, 22 * Math.max(0, -runStep)] },
      lean: 6, sweat: true,
      blink: blinkAt(t, 67, [], FPS),
    });

    // Orta-sağda Çarşı Esnafı Erkek — GERÇEKÇİ ÇOK FAZLI DÜŞME ANİMASYONU (faintAt + roll & squash, §4.8)!
    const f = faintAt(t, 25.55, -1, 3);
    cast.esnafErkek.show();
    cast.esnafErkek.place(600.52, f ? f.lift + f.hop : 0.0, -1.48, cam, [1, 1, 1], 0.86, 0, f ? f.roll : 0, f ? f.squash : 1);
    cast.esnafErkek.castFrom(keyPos);
    if (f) {
      cast.esnafErkek.draw({ ...f, look: -0.20 });
    } else {
      cast.esnafErkek.draw({
        expr: 'surprised', look: -0.25, free: true,
        armL: [115, 25], armR: [115, 25], sweat: true,
        blink: blinkAt(t, 71, [], FPS),
      });
    }

    // Sabit Anlatıcı Maskot (ön-ortada şok/heyecanla anlatıyor)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 14, [5, 1, 2, 3, 0]);
    cast.mascot.place(599.92, 0.0, 0.56, cam, [1, 1, 1], 0.82, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'surprised', look: 0.08,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 5: PSİKOLOJİ & TEŞVİK STÜDYOSU (29.62..39.86s)
  if (active === 'studyo') {
    // 3B Terazi: 36.85s ("asıl amacı değil ödülü maksimize eder") anında ödül kefesi ağır basıp aşağı iner!
    const tipK = S(clamp((t - 36.80) / 0.85, 0, 1));
    const ang = mix(-0.04 + Math.sin(t * 2.4) * 0.04, -0.34, tipK);
    dyn.scaleArm.rotation.z = ang;
    dyn.panL.rotation.z = -ang;
    dyn.panR.rotation.z = -ang;

    // 3B Şema Panosu 32.15s'de ölçeklenerek vurgulanır
    const chPop = t >= 32.10 ? 0.94 + 0.06 * backOut(clamp((t - 32.10) / 0.45, 0, 1)) : 0.94;
    dyn.chartBoard.scale.setScalar(chPop);

    // İktisatçı Horst Siebert (sağda — kadraj içinde tam!)
    cast.siebert.show();
    cast.siebert.place(800.98, 0.0, -1.25, cam, [1, 1, 1], 0.88, 0);
    cast.siebert.castFrom(keyPos);
    cast.siebert.draw({
      expr: t > 36.8 ? 'focused' : 'smile', look: -0.30,
      armL: [28 + Math.sin(t * 2.8) * 8, 74], armR: [-12, -88],
      blink: blinkAt(t, 77, [], FPS),
    });

    // Sabit Anlatıcı Maskot ("Bakın, mesele..." anında [curious] ifadesiyle!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 17, [1, 2, 4, 3, 5, 0]);
    cast.mascot.place(800.12, 0.0, 0.48, cam, [1, 1, 1], 0.85, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: curiousK > 0.2 ? 'smug' : 'neutral',
      brow: curiousK > 0.2 ? 0.35 : 0,
      look: t > 32.2 && t < 36.8 ? 0.16 : -0.10,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 6: MODERN YAZILIM OFİSİ & ETKİLEŞİM SORUSU (39.86..51.06s)
  if (active === 'ofis') {
    // Kod satırları hızla akar + 3B Prim Kulesi yükselir!
    const codeLines = Math.floor(Math.max(0, (t - 39.80) * 6.5));
    redrawCode(dyn.codeScreen, codeLines);

    const barH = 0.95 + 1.48 * S(clamp((t - 40.20) / 3.10, 0, 1));
    dyn.meterBar.scale.y = barH;
    dyn.meterBar.position.y = 0.14 + barH * 0.5;
    dyn.meterLbl.position.y = 0.14 + barH + 0.36;

    // Modern Yazılımcı (Kadın — çılgınca gereksiz kod yazıyor!)
    const typeS = Math.sin(t * 18.0);
    cast.yazilimci.show();
    cast.yazilimci.place(999.22, 0.0, -0.86, cam, [1, 1, 1], 0.86, 0.06);
    cast.yazilimci.castFrom(keyPos);
    cast.yazilimci.draw({
      expr: 'grin', look: 0.22,
      armL: [22 + typeS * 10, -68 + typeS * 14],
      armR: [22 - typeS * 10, -68 - typeS * 14],
      lean: 5, tilt: typeS * 2.2,
      blink: blinkAt(t, 83, [], FPS),
    });

    // Maskot: 44.0..45.2s arası ayakları YERE BASARAK hafif yürüyüp merkez-sağa geçer;
    // 44.30..48.76s etkileşim sorusunu sorar; 49.02s'de [whispers] eller ağzın yanında fısıldar!
    const moveK = S(clamp((t - 43.85) / 1.35, 0, 1));
    const walkEnv = S(clamp((t - 43.85) / 0.25, 0, 1)) * S(clamp((45.20 - t) / 0.25, 0, 1));
    const sw = Math.sin((t - 43.85) * 7.2);
    const mx = mix(1000.28, 1000.32, moveK);
    const mz = mix(0.45, 0.36, moveK);

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 21, [2, 1, 4, 3, 5, 0], { whisper: whisperK });
    const wBlend = walkEnv * 0.65;
    const walkL = [18 - 20 * sw, -38 - 16 * Math.max(0, -sw)];
    const walkR = [18 + 20 * sw, -38 - 16 * Math.max(0, sw)];
    const finalJoint = {
      L: [mix(mg.joint.L[0], walkL[0], wBlend), mix(mg.joint.L[1], walkL[1], wBlend)],
      R: [mix(mg.joint.R[0], walkR[0], wBlend), mix(mg.joint.R[1], walkR[1], wBlend)],
    };
    const finalLegs = {
      L: [mix(mg.legs.L[0], 18 * sw, walkEnv), mix(mg.legs.L[1], 16 * Math.max(0, sw), walkEnv)],
      R: [mix(mg.legs.R[0], -18 * sw, walkEnv), mix(mg.legs.R[1], 16 * Math.max(0, -sw), walkEnv)],
    };

    cast.mascot.place(mx, 0.0, mz, cam, [1, 1, 1], 0.85, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: whisperK > 0.25 ? 'smug' : (t >= 44.20 ? 'smile' : 'smug'),
      lid: sarcasmK > 0.2 ? 0.26 : (whisperK > 0.25 ? 0.18 : 0),
      look: t >= 44.20 ? 0.0 : -0.22,
      joint: finalJoint,
      legs: finalLegs,
      lean: mg.lean,
      tilt: mg.tilt,
      bob: mg.bob,
      mouth,
      blink: bk,
    });
  }

  return {
    bloom: 0.24,
    sat: 1.09,
    contrast: 1.03,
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

  // Başlık & Üst bilgi etiketleri: ekran yüksekliğinin %17.8 bandında (§7.1)
  // 0.00s ve DUR karesinin BİREBİR aynı olması için başlık t=0.10s'de girer, CTA DUR-0.35s'de temizlenir!
  const topY = height * 0.178;
  pill(g, 'KOBRA ETKİSİ', width / 2, topY, width, ent(0.10, 0.25), ext(4.00), {
    bg: 'rgba(20, 38, 56, 0.90)', accent: '#f2be4c', size: 42,
  });
  pill(g, '19. YY · DELHİ', width / 2, topY, width, ent(4.40), ext(13.80), { accent: '#e8b648', size: 32 });
  pill(g, 'GİZLİ KOBRA ÇİFTLİKLERİ', width / 2, topY, width, ent(14.30), ext(21.40), { accent: '#52c484', size: 30 });
  pill(g, 'HORST SIEBERT · 2001', width / 2, topY, width, ent(32.10), ext(39.50), { accent: '#68b8e8', size: 30 });

  // Kapanış CTA (son 3.2 sn, loop kapanışından hemen önce söner ki son kare 0.00s ile piksel piksel aynı olsun!)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.6, 0.35), ext(DUR - 0.35, 0.30), {
    bg: 'rgba(20, 34, 54, 0.82)', accent: '#f2be4c', size: 28,
  });

  // @bakinmesele filigranı (%20 opaklık, safe zone dışında yavaş süzülme — u=0 ve u=2π birebir eşit!)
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
