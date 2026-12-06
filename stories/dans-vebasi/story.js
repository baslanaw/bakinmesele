// dans-vebasi — 1518 Strasbourg Dans Vebası (Duygusal Bulaşma / Kitlesel Stres)
// MASTER-KURALLAR.md uyumlu: MASCOT_LOOK sabit anlatıcı (eklem jestli), 8 farklı dans stili, 16. yy kadın/erkek dönem kıyafetleri,
// saç/aksesuar çeşitliliği, karışık sıralı gerçekçi düşme/bayılma animasyonu, animasyonlu görsel etkiler, ≤2 kelime safe-zone altyazı,
// @bakinmesele düşük opaklıklı gezinen filigran, başlık + üst etiketler + son 2.5 sn CTA, seamless loop.
// Setler: MEYDAN (x=0), SOKAK (x=200), SAHNE (x=300), STUDYO (x=400)
import * as THREE from 'three';
import { stoneTex, woodTex, painted, flat } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { danceMove, talkGesture, playDrum, playLute, faintAt } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';

export const NAME = 'dans-vebasi';
export const FPS = 30;
export let DUR = 47.28;
export const CUES = [];

const S = smoother;
const ramp = (t, a, b) => S((t - a) / Math.max(0.001, b - a));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const V = (...a) => new THREE.Vector3(...a);

// 16. yy Strazburg karakter şeması: kadın/erkek ayrışan saç, başlık, dönem kıyafeti ve aksesuarlar (§4.7)
export const LOOK = {
  mascot: MASCOT_LOOK,
  // Frau Troffea (16. yy kadın): örgü saç, beyaz dönem başlığı (coif), bağcıklı bordo elbise, şal, kolye, kirpik + allık
  troffea: {
    body: 'dress', cloth: '#a8444a', clothDark: '#742b30', bodice: '#6d252b', chemise: '#f3ede0', hem: '#d9b478',
    sleeve: '#a8444a', apron: true, hairStyle: 'braid', hairColor: '#4e3322', ribbon: '#d9a441',
    hat: 'coif', hatColor: '#f5f0e4', lashes: true, blush: true, acc: ['shawl', 'necklace'], shawl: '#5c4b6e',
    shoe: '#3a2620', height: 1.62, headW: 264, headH: 248, neutralShadow: true,
  },
  // Kadın köylüler (her biri farklı saç, başlık, renk paleti ve aksesuar)
  kadin1: {
    body: 'dress', cloth: '#4a6b8c', clothDark: '#304760', bodice: '#2f4562', chemise: '#f4efe2',
    sleeve: '#4a6b8c', hairStyle: 'long', hairColor: '#7a4826', hat: 'kerchief', hatColor: '#c45248',
    lashes: true, blush: true, earring: '#e0b648', acc: ['necklace'], beadColor: '#e6c260',
    shoe: '#3c2a22', height: 1.59, headW: 260, headH: 246, neutralShadow: true,
  },
  kadin2: {
    body: 'dress', cloth: '#b8863c', clothDark: '#7e5a24', bodice: '#6e4522', chemise: '#f4efe0', hem: '#6e3a2c',
    sleeve: '#b8863c', apron: true, hairStyle: 'bun', hairColor: '#2e221e',
    lashes: true, blush: true, acc: ['shawl'], shawl: '#456e5c',
    shoe: '#38261e', height: 1.57, headW: 258, headH: 244, neutralShadow: true,
  },
  kadin3: {
    body: 'dress', cloth: '#547a5e', clothDark: '#36523d', bodice: '#3a5942', chemise: '#f2ece0',
    sleeve: '#547a5e', hairStyle: 'pigtails', hairColor: '#9c662e', ribbon: '#c84a40',
    lashes: true, blush: true, earring: true, acc: ['pouch'], pouchColor: '#7c4c2c',
    shoe: '#3a2820', height: 1.60, headW: 262, headH: 246, neutralShadow: true,
  },
  // Erkek köylüler (16. yy tunik, deri kemer/toka, çorap-pantolon hose, şapka, saç/sakal, aksesuar)
  erkek1: {
    body: 'tunic', cloth: '#587854', clothDark: '#3a5237', sleeve: '#587854', hose: '#5e5044', belt: '#4a301e',
    hairStyle: 'short', hairColor: '#4c3424', hat: 'straw', hatColor: '#d9b96c', hatBand: '#7a4228',
    beard: '#5a3d2a', beardLen: 0.58, mustache: '#4c3424', acc: ['pouch'],
    shoe: '#36241a', height: 1.67, neutralShadow: true,
  },
  erkek2: {
    body: 'tunic', cloth: '#9a5a42', clothDark: '#683b2a', sleeve: '#9a5a42', hose: '#444c62', belt: '#3e2a1c',
    hairStyle: 'curly', hairColor: '#3a2820', hat: 'beret', hatColor: '#5c3c4c',
    mustache: '#3a2820', acc: ['scarf'], scarf: '#c98838',
    shoe: '#2e201a', height: 1.65, neutralShadow: true,
  },
  erkek3: {
    body: 'tunic', cloth: '#506888', clothDark: '#35465e', sleeve: '#506888', hose: '#685848', belt: '#4c3220',
    hairStyle: 'short', hairColor: '#664a32', hat: 'kulah', hatColor: '#785438',
    acc: ['bag'], bagColor: '#7e4e2a',
    shoe: '#32221a', height: 1.64, neutralShadow: true,
  },
  erkek4: {
    body: 'tunic', cloth: '#8c6d44', clothDark: '#5e482c', sleeve: '#8c6d44', hose: '#4a4a54', belt: '#3e281a',
    hairStyle: 'bald', beard: '#7a726a', beardLen: 0.62, mustache: '#7a726a', acc: ['pouch'],
    shoe: '#2e201a', height: 1.68, neutralShadow: true,
  },
  // 16. yy Belediye yöneticileri (tüylü bere, altın yönetici zinciri, cübbe, sakal/bıyık)
  yonetici1: {
    body: 'robe', cloth: '#642e42', clothDark: '#421c2a', trim: '#e0aa3e', sash: '#2e3858', sleeve: '#642e42',
    hat: 'beret', hatColor: '#482230', feather: '#f2e8d4', beard: '#8c847c', beardLen: 0.64, mustache: '#8c847c',
    acc: ['chain'], shoe: '#261e22', height: 1.72, neutralShadow: true,
  },
  yonetici2: {
    body: 'robe', cloth: '#324e74', clothDark: '#20344e', trim: '#e0aa3e', buttons: '#e0b858', sleeve: '#324e74',
    hat: 'beret', hatColor: '#243854', feather: '#e0aa3e', mustache: '#4c3e36', hairStyle: 'short', hairColor: '#4c3e36',
    acc: ['chain'], shoe: '#221e24', height: 1.69, neutralShadow: true,
  },
  // 16. yy Sahne müzisyenleri (tüylü bere, çizgili tunik, hose, fular)
  muzisyen1: {
    body: 'tunic', cloth: '#b27434', clothDark: '#7a4d20', sleeve: '#b27434', hose: '#3e544c', pattern: 'stripes',
    hat: 'beret', hatColor: '#3f6a58', feather: '#e85a4a', hairStyle: 'curly', hairColor: '#4a3222',
    acc: ['scarf'], scarf: '#9a383a', shoe: '#32221a', height: 1.64, neutralShadow: true,
  },
  muzisyen2: {
    body: 'tunic', cloth: '#3f726c', clothDark: '#284c48', sleeve: '#3f726c', hose: '#5e463a',
    hat: 'beret', hatColor: '#8c3a3a', feather: '#f0c45a', hairStyle: 'short', hairColor: '#2e221c', mustache: true,
    acc: ['pouch'], shoe: '#30201a', height: 1.62, neutralShadow: true,
  },
  // Stüdyo duygusal bulaşma figürleri (farklı saçlarla sade nötr figürler)
  fig1: { body: 'tunic', cloth: '#5c6b8a', clothDark: '#3d4860', sleeve: '#5c6b8a', hose: '#444e66', hairStyle: 'short', hairColor: '#3c3234', height: 1.58, headW: 262, headH: 246, neutralShadow: true },
  fig2: { body: 'dress', cloth: '#687494', clothDark: '#475068', sleeve: '#687494', hairStyle: 'long', hairColor: '#4a3834', lashes: true, height: 1.56, headW: 260, headH: 244, neutralShadow: true },
  fig3: { body: 'tunic', cloth: '#7282a4', clothDark: '#4f5b76', sleeve: '#7282a4', hose: '#48526c', hairStyle: 'curly', hairColor: '#383034', height: 1.60, headW: 264, headH: 248, neutralShadow: true },
  fig4: { body: 'dress', cloth: '#5e6d8c', clothDark: '#3f4a62', sleeve: '#5e6d8c', hairStyle: 'bun', hairColor: '#3e3230', lashes: true, height: 1.56, headW: 260, headH: 244, neutralShadow: true },
  fig5: { body: 'tunic', cloth: '#647290', clothDark: '#444f66', sleeve: '#647290', hose: '#424c62', hairStyle: 'short', hairColor: '#4e423e', height: 1.58, headW: 262, headH: 246, neutralShadow: true },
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
    if (/Box|Cylinder|Cone|Dodecahedron/.test(o.geometry.type) && !o.userData.noShadow) o.castShadow = true;
  });
}

// 16. yy ahşap-karkas (fachwerk) bina cephesi (+6cm önde kirişler, sıfır z-fighting)
function timberHouse(w, h, d, wallCol, roofCol) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), painted(stoneTex({ base: wallCol, seam: '#a89f92', rep: [2, 2] })));
  body.position.y = h / 2;
  g.add(body);
  const beamM = flat('#4a3525');
  for (const y of [0.15, h * 0.48, h - 0.15]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.16, 0.12), beamM);
    b.position.set(0, y, d / 2 + 0.06);
    g.add(b);
  }
  for (const x of [-w * 0.45, 0, w * 0.45]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.12), beamM);
    b.position.set(x, h / 2, d / 2 + 0.06);
    g.add(b);
  }
  const winM = flat('#3a4864'), frameM = flat('#5c412c');
  for (const x of [-w * 0.24, w * 0.24]) {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.96, 0.10), frameM);
    fr.position.set(x, h * 0.68, d / 2 + 0.07);
    g.add(fr);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.06), winM);
    gl.position.set(x, h * 0.68, d / 2 + 0.12);
    g.add(gl);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.36, 4), flat(roofCol));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = h + h * 0.17;
  g.add(roof);
  return g;
}

function signBoard(title, sub, accent, bg = '#28324a') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 220;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.beginPath(); g.roundRect(10, 10, 492, 200, 24); g.fill();
  g.strokeStyle = accent; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 46px "Segoe UI Black", "Arial Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(title, 256, sub ? 88 : 112);
  if (sub) {
    g.fillStyle = '#cbd6ec'; g.font = '700 28px "Segoe UI", sans-serif';
    g.fillText(sub, 256, 150);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.75), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
}

// ---------------------------------------------------------------- SET A: 1518 STRAZBURG MEYDANI (x = 0)
function buildSquare(scene) {
  const g = new THREE.Group(); scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), painted(stoneTex({ base: '#9e978e', seam: '#6f6962', bw: 96, bh: 64, rep: [7, 7] })));
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const h1 = timberHouse(4.2, 5.4, 3.2, '#d8ccb8', '#46546e'); h1.position.set(-4.4, 0, -5.8); h1.rotation.y = 0.22; g.add(h1);
  const h2 = timberHouse(4.8, 6.2, 3.4, '#cfc2ac', '#7c453a'); h2.position.set(0.0, 0, -6.8); g.add(h2);
  const h3 = timberHouse(4.2, 5.2, 3.2, '#d5c9b6', '#43536b'); h3.position.set(4.5, 0, -5.6); h3.rotation.y = -0.24; g.add(h3);
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.55, 8), painted(stoneTex({ base: '#b8b2a8', rep: [2, 1] })));
  fBase.position.set(-2.9, 0.275, -2.5); g.add(fBase);
  const fCol = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.3, 8), flat('#9a958d'));
  fCol.position.set(-2.9, 1.1, -2.5); g.add(fCol);
  const bMat = painted(woodTex({ base: '#8a5d3b', grain: '#5e3c24' }));
  for (const [bx, bz] of [[2.9, -2.4], [3.4, -2.1]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.68, 12), bMat);
    b.position.set(bx, 0.34, bz); g.add(b);
  }
  const L = new THREE.Group();
  L.add(new THREE.HemisphereLight('#cfe0ff', '#9c9286', 1.65));
  const sunPos = V(5.5, 8.5, 5.0);
  const sun = new THREE.DirectionalLight('#ffe4bc', 2.35);
  sun.position.copy(sunPos); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  L.add(sun); scene.add(L);
  enableShadows(g);
  sets.square = { g, L, bg: '#9cb8d8', keyPos: sunPos };
}

// ---------------------------------------------------------------- SET B: DAR ORTAÇAĞ SOKAĞI (x = 200)
function buildAlley(scene) {
  const g = new THREE.Group(); g.position.x = 200; scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), painted(stoneTex({ base: '#a69e94', seam: '#756e66', bw: 90, bh: 60, rep: [5, 6] })));
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const leftW = timberHouse(8.5, 5.8, 2.2, '#d6cab6', '#48566e'); leftW.position.set(-3.5, 0, -1.2); leftW.rotation.y = Math.PI / 2; g.add(leftW);
  const rightW = timberHouse(8.5, 5.5, 2.2, '#ddd1be', '#7a4a3c'); rightW.position.set(3.5, 0, -1.2); rightW.rotation.y = -Math.PI / 2; g.add(rightW);
  const backW = timberHouse(5.4, 6.0, 2.6, '#d0c4b0', '#46546c'); backW.position.set(0, 0, -6.2); g.add(backW);
  const archL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.6, 0.65), painted(stoneTex({ base: '#bfb7ac', rep: [1, 2] }))); archL.position.set(-2.15, 1.8, -3.2); g.add(archL);
  const archR = archL.clone(); archR.position.x = 2.15; g.add(archR);
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.58, 0.68), painted(stoneTex({ base: '#bfb7ac', rep: [2, 1] }))); archTop.position.set(0, 3.85, -3.2); g.add(archTop);

  const L = new THREE.Group();
  L.add(new THREE.HemisphereLight('#d6e4ff', '#9c948e', 1.75));
  const sunPos = V(203.5, 8.0, 5.0);
  const sun = new THREE.DirectionalLight('#ffe2b4', 2.45);
  sun.position.copy(sunPos); sun.target.position.set(200, 0, -1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  L.add(sun); L.add(sun.target); scene.add(L);
  enableShadows(g);
  sets.alley = { g, L, bg: '#95b2d2', keyPos: sunPos };
}

// ---------------------------------------------------------------- SET C: BELEDİYE SAHNESİ (x = 300)
function buildStage(scene) {
  const g = new THREE.Group(); g.position.x = 300; scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), painted(stoneTex({ base: '#968f88', seam: '#6a645d', bw: 96, bh: 64, rep: [6, 6] })));
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const hall = new THREE.Mesh(new THREE.BoxGeometry(12, 6.4, 2.5), painted(stoneTex({ base: '#cfc4b2', seam: '#9e9588', rep: [5, 3] })));
  hall.position.set(0, 3.2, -5.4); g.add(hall);
  for (const fx of [-2.8, 2.8]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), flat('#4a3525'));
    pole.position.set(fx, 4.1, -4.05); g.add(pole);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.7, 0.04), flat('#8f343a'));
    flag.position.set(fx, 3.85, -4.0); g.add(flag);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.22, 0.06), flat('#d9a441'));
    band.position.set(fx, 3.85, -3.96); g.add(band);
  }
  const stageTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.52, 2.6), painted(woodTex({ base: '#9a6b42', grain: '#6c4728', rep: [3, 2] })));
  stageTop.position.set(0, 0.26, -2.2); g.add(stageTop);
  const postM = painted(woodTex({ base: '#6e4a2c', grain: '#4c321d' }));
  for (const px of [-2.2, 2.2]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.9, 0.14), postM);
    p.position.set(px, 1.7, -1.0); g.add(p);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.22, 0.18), postM);
  beam.position.set(0, 3.15, -1.0); g.add(beam);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.42, 16), flat('#8a3c32'));
  drum.position.set(-0.65, 0.88, -1.55); drum.rotation.z = 0.25; g.add(drum);
  const drumHead = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.44, 16), flat('#efe5cf'));
  drumHead.position.copy(drum.position); drumHead.rotation.copy(drum.rotation); g.add(drumHead);
  const lute = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.12, 16), flat('#b27a40'));
  lute.position.set(0.68, 0.92, -1.55); lute.rotation.x = Math.PI / 2; g.add(lute);
  const luteNeck = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.05), flat('#5a3920'));
  luteNeck.position.set(0.78, 1.18, -1.55); luteNeck.rotation.z = -0.35; g.add(luteNeck);

  const L = new THREE.Group();
  L.add(new THREE.HemisphereLight('#c6daf8', '#8c837c', 1.55));
  const sunPos = V(305.0, 8.0, 4.5);
  const sun = new THREE.DirectionalLight('#ffdfb2', 2.35);
  sun.position.copy(sunPos); sun.target.position.set(300, 0, -1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 25 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  L.add(sun); L.add(sun.target); scene.add(L);
  enableShadows(g);
  sets.stage = { g, L, bg: '#8ea8c6', keyPos: sunPos };
}

// ---------------------------------------------------------------- SET D: ZİHİN / PSİKOLOJİ STÜDYOSU (x = 400)
function buildStudio(scene) {
  const g = new THREE.Group(); g.position.x = 400; scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), painted(woodTex({ base: '#b29c84', grain: '#8c765f', rep: [4, 4] })));
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), painted(stoneTex({ base: '#6276a0', seam: '#4c5d82', rep: [5, 3] })));
  wall.position.set(0, 4, -3.6); g.add(wall);
  for (const sx of [-2.4, 2.4]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 7, 0.42), flat('#7488b4'));
    col.position.set(sx, 3.5, -3.2); g.add(col);
  }
  dyn.myth1 = signBoard('LANET?', 'Aziz Vitus Efsanesi', '#f0b84a', '#3a486b');
  dyn.myth1.position.set(0.32, 2.58, -1.65); g.add(dyn.myth1);
  dyn.myth2 = signBoard('ZEHİRLİ EKMEK?', 'Ergot Mantarı', '#f0b84a', '#3a486b');
  dyn.myth2.position.set(0.32, 1.82, -1.65); g.add(dyn.myth2);
  const makeX = () => {
    const xg = new THREE.Group();
    const xm = new THREE.MeshBasicMaterial({ color: '#e64c4c' });
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.10, 0.04), xm); a.rotation.z = 0.55;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.10, 0.04), xm); b.rotation.z = -0.55;
    xg.add(a, b); return xg;
  };
  dyn.x1 = makeX(); dyn.x1.position.set(0.32, 2.58, -1.55); g.add(dyn.x1);
  dyn.x2 = makeX(); dyn.x2.position.set(0.32, 1.82, -1.55); g.add(dyn.x2);

  dyn.stressCards = [
    signBoard('KITLIK', 'Ürün Kaybı', '#f0884a', '#4a3642'),
    signBoard('YOKSULLUK', 'Ağır Vergiler', '#f0b84a', '#4a4134'),
    signBoard('SALGINLAR', 'Ölüm Korkusu', '#e65862', '#4d323c'),
  ];
  const cardPos = [[0.28, 2.75], [0.28, 2.15], [0.28, 1.55]];
  dyn.stressCards.forEach((c, i) => {
    c.position.set(cardPos[i][0], cardPos[i][1], -1.65);
    c.scale.setScalar(0.68);
    g.add(c);
  });

  dyn.waves = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.34, 48),
      new THREE.MeshBasicMaterial({ color: '#f5cc74', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.position.set(0.35, 1.22, -1.25);
    ring.layers.set(1);
    g.add(ring);
    dyn.waves.push(ring);
  }

  const L = new THREE.Group();
  L.add(new THREE.HemisphereLight('#e6eeff', '#9c948e', 1.95));
  const sunPos = V(403.5, 6.0, 4.2);
  const sun = new THREE.DirectionalLight('#fff4e0', 2.35);
  sun.position.copy(sunPos); sun.target.position.set(400, 0, -1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  L.add(sun); L.add(sun.target); scene.add(L);
  enableShadows(g);
  sets.studio = { g, L, bg: '#46587a', keyPos: sunPos };
}

function buildCameraPath() {
  const tAlley  = W('Temmuz');
  const tCrowd  = W('Bir', 2);
  const tStage  = W('Peki', 1);
  const tFall   = W('Sonuç');
  const tStudio = W('Peki', 2);
  const tStress = W('Şehir', 2);
  const tBrain  = W('Beyin');
  const tLoop   = W('Sence');

  return new CamPath([
    { t: 0.0,           pos: [-0.22, 1.15, 4.35],  look: [0.0, 1.02, -0.4],   fov: 48, creep: 0.05, drift: 0 },
    { t: tAlley - 0.15, pos: [0.18, 1.12, 3.95],   look: [0.0, 1.02, -0.4],   fov: 46, move: 'glide', dur: tAlley - 0.15, creep: 0.05, drift: 0 },

    { t: tAlley,        pos: [199.75, 1.12, 4.35], look: [200.05, 0.98, -0.5],fov: 47, move: 'whip',  dur: 0.25, creep: 0.05, drift: 0 },
    { t: tCrowd - 0.15, pos: [200.22, 1.08, 3.65], look: [200.08, 0.98, -0.5],fov: 45, move: 'glide', dur: tCrowd - tAlley - 0.15, creep: 0.05, drift: 0 },

    { t: tCrowd,        pos: [-0.15, 1.18, 4.25],  look: [0.0, 1.02, -1.2],   fov: 48, move: 'whip',  dur: 0.25, creep: 0.04, drift: 0 },
    { t: tStage - 0.15, pos: [0.35, 1.38, 5.45],   look: [0.0, 1.04, -1.6],   fov: 50, move: 'glide', dur: tStage - tCrowd - 0.15, creep: 0.04, drift: 0 },

    { t: tStage,        pos: [299.65, 1.30, 5.15], look: [300.0, 1.12, -1.4], fov: 50, move: 'whip',  dur: 0.25, creep: 0.05, drift: 0 },
    { t: tFall,         pos: [300.25, 1.32, 4.75], look: [300.0, 1.08, -1.2], fov: 48, move: 'glide', dur: tFall - tStage, creep: 0.05, drift: 0 },
    { t: tStudio - 0.15,pos: [299.85, 1.48, 5.35], look: [300.0, 0.88, -0.9], fov: 50, move: 'glide', dur: tStudio - tFall - 0.15, creep: 0.04, drift: 0 },

    { t: tStudio,       pos: [399.78, 1.38, 4.75], look: [400.0, 1.38, -1.2], fov: 50, move: 'whip',  dur: 0.25, creep: 0.04, drift: 0 },
    { t: tStress,       pos: [400.18, 1.38, 4.55], look: [400.0, 1.42, -1.2], fov: 49, move: 'glide', dur: tStress - tStudio, creep: 0.04, drift: 0 },
    { t: tBrain,        pos: [399.85, 1.24, 4.85], look: [400.1, 1.12, -1.1], fov: 50, move: 'glide', dur: tBrain - tStress, creep: 0.04, drift: 0 },
    { t: tLoop - 0.15,  pos: [400.22, 1.20, 4.45], look: [400.12, 1.08, -1.1],fov: 48, move: 'glide', dur: tLoop - tBrain - 0.15, creep: 0.04, drift: 0 },

    { t: tLoop,         pos: [0.18, 1.12, 4.00],   look: [0.0, 1.02, -0.4],   fov: 46, move: 'whip',  dur: 0.25, creep: 0.04, drift: 0 },
    { t: DUR,           pos: [-0.22, 1.15, 4.35],  look: [0.0, 1.02, -0.4],   fov: 48, move: 'glide', dur: DUR - tLoop, creep: 0.04, drift: 0 },
  ], { fps: FPS, creep: 0.04, drift: 0 });
}

export async function setup(ctx) {
  C = ctx;
  W = wordTimes(ctx.words);
  DUR = ctx.words.length ? ctx.words[ctx.words.length - 1].end + 0.16 : 47.28;

  buildSquare(ctx.scene);
  buildAlley(ctx.scene);
  buildStage(ctx.scene);
  buildStudio(ctx.scene);

  // Karakterler (kadın + erkek karışık, her biri farklı tip)
  cast.mascot = new Toon(LOOK.mascot, ctx.scene);
  cast.troffea = new Toon(LOOK.troffea, ctx.scene);
  cast.crowd = [
    new Toon(LOOK.kadin1, ctx.scene),
    new Toon(LOOK.erkek1, ctx.scene),
    new Toon(LOOK.kadin2, ctx.scene),
    new Toon(LOOK.erkek2, ctx.scene),
    new Toon(LOOK.kadin3, ctx.scene),
    new Toon(LOOK.erkek3, ctx.scene),
    new Toon(LOOK.troffea, ctx.scene),
    new Toon(LOOK.erkek4, ctx.scene),
  ];
  cast.yon1 = new Toon(LOOK.yonetici1, ctx.scene);
  cast.yon2 = new Toon(LOOK.yonetici2, ctx.scene);
  cast.muz1 = new Toon(LOOK.muzisyen1, ctx.scene);
  cast.muz2 = new Toon(LOOK.muzisyen2, ctx.scene);
  cast.figs = [LOOK.fig1, LOOK.fig2, LOOK.fig3, LOOK.fig4, LOOK.fig5].map(L => new Toon(L, ctx.scene));

  cp = buildCameraPath();

  CUES.length = 0;
  CUES.push(
    { t: 0.0,               type: 'impact',  dur: 0.5 },
    { t: W('Temmuz') - 0.1, type: 'whoosh',  dur: 0.35 },
    { t: W('sessizce'),     type: 'steps',   dur: 4.5 },
    { t: W('Bir', 2) - 0.1, type: 'whoosh',  dur: 0.35 },
    { t: W('onlarca'),      type: 'crowd',   dur: 3.2 },
    { t: W('Peki', 1) - 0.1,type: 'whoosh',  dur: 0.35 },
    { t: W('sahne'),        type: 'wood',    dur: 0.5 },
    { t: W('müzisyen'),     type: 'drums',   dur: 1.5 },
    { t: W('Sonuç'),        type: 'boom',    dur: 1.1 },
    { t: W('Peki', 2) - 0.1,type: 'whoosh',  dur: 0.35 },
    { t: W('lanet'),        type: 'pop',     dur: 0.25 },
    { t: W('ekmek'),        type: 'pop',     dur: 0.25 },
    { t: W('Modern'),       type: 'strike',  dur: 0.35 },
    { t: W('kıtlık,'),      type: 'pop',     dur: 0.25 },
    { t: W('yoksulluk'),    type: 'pop',     dur: 0.25 },
    { t: W('salgınların'),  type: 'pop',     dur: 0.25 },
    { t: W('Beyin'),        type: 'pulse',   dur: 4.2 },
    { t: W('Sence') - 0.1,  type: 'whoosh',  dur: 0.35 },
  );
}

function hideAll() {
  cast.mascot.hide(); cast.troffea.hide();
  cast.crowd.forEach(c => c.hide());
  cast.yon1.hide(); cast.yon2.hide(); cast.muz1.hide(); cast.muz2.hide();
  cast.figs.forEach(f => f.hide());
}

export function frame(t, { cam, scene, env }) {
  const s = cp.apply(cam, t);
  const tAlley  = W('Temmuz');
  const tCrowd  = W('Bir', 2);
  const tStage  = W('Peki', 1);
  const tFall   = W('Sonuç');
  const tStudio = W('Peki', 2);
  const tModern = W('Modern');
  const tStress = W('Şehir', 2);
  const tBrain  = W('Beyin');
  const tLoop   = W('Sence');

  const active =
    cam.position.x < 100 ? 'square' :
    cam.position.x < 250 ? 'alley' :
    cam.position.x < 350 ? 'stage' : 'studio';

  for (const k of Object.keys(sets)) {
    const on = k === active;
    sets[k].g.visible = on;
    sets[k].L.visible = on;
  }
  scene.background = new THREE.Color(sets[active].bg);
  const keyPos = sets[active].keyPos;

  hideAll();

  const mouth = flap(env, t, FPS);
  const bk = blinkAt(t, 5, [tAlley, tCrowd, tStage, tFall, tStudio, tModern, tBrain, tLoop], FPS);

  // Sese bağlı vokal duygu eğrileri (0..1, kesmesiz yumuşak geçiş)
  const bell = (a, b, r = 0.35) => Math.min(ramp(t, a, a + r), 1 - ramp(t, b - r, b));
  // Fısıldama cümlesi ("Gülümsemiyordu... ediyordu.") Set B'nin sonuna kadar sürer; bitmeden geri ışınlanmaz
  const kWhisper = ramp(t, W('Gülümsemiyordu.') - 0.15, W('Gülümsemiyordu.') + 0.30);
  const kSarc    = bell(W('"Dans') - 0.08, W('deyip') + 0.18, 0.28);                // alaycı vurgu (doğal smug, laugh çakışması yok)
  const kSigh    = bell(W('tuttular.') + 0.35, W('Sonuç') + 0.55, 0.28);            // derin iç çekme

  // Kesmesiz, zıplamasız çok ufak mikro kamera yaklaşması (maskotun yüzüne doğru yumuşak zoom-in / zoom-out)
  const microFocus = (mx, my, mz, k, fovDrop = 6.0) => {
    if (k <= 0.001) return;
    cam.fov -= k * fovDrop;
    cam.position.x += (mx - cam.position.x) * k * 0.22;
    cam.position.y += (my - cam.position.y) * k * 0.18;
    cam.position.z += (mz + 2.4 - cam.position.z) * k * 0.20;
    cam.updateProjectionMatrix();
  };

  // ---------------- SET A: AÇILIŞ MEYDANI, BÜYÜYEN KALABALIK, LOOP
  if (active === 'square') {
    const isCrowd = t >= tCrowd && t < tStage;
    const isLoop = t >= tLoop;

    // Maskot: eklem eklem jest animasyonu (talkGesture)
    cast.mascot.show();
    const mx = isCrowd ? -0.58 : -0.34;
    const mz = isCrowd ? 0.45 : 0.35;
    const mg = talkGesture(t, mouth, isLoop ? 9 : isCrowd ? 3 : 1, isLoop ? [0, 1, 2, 0] : [1, 2, 5, 0, 3, 1]);
    cast.mascot.place(mx, 0, mz, cam, [1, 1, 1], 0.96, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: isLoop ? 'smug' : isCrowd ? 'focused' : 'neutral',
      look: isLoop ? 0.14 : 0.28,
      ...mg,
      mouth,
      blink: bk,
    });

    // Arka planda 8 farklı dans stiliyle gerçekten dans eden kadın/erkek köylüler!
    const positions = [
      [0.65, -1.15], [1.45, -1.65], [-1.35, -1.85], [0.15, -2.35],
      [2.15, -2.45], [-2.05, -2.65], [0.95, -3.15], [-0.85, -3.25],
    ];
    const styles = [0, 1, 2, 3, 4, 5, 6, 7];
    const count = isCrowd ? (t > W('yüzleri') ? 8 : 6) : 5;
    for (let i = 0; i < count; i++) {
      const c = cast.crowd[i];
      const [px, pz] = positions[i];
      const dm = danceMove(t, i + 1, styles[i], 1.0, 0.1);
      c.show();
      c.place(px, dm.hop, pz, cam, [1, 1, 1], 0.94, 0, 0, dm.squash);
      c.castFrom(keyPos);
      c.draw({
        expr: i % 3 === 0 ? 'worried' : (i % 3 === 1 ? 'focused' : 'neutral'),
        look: Math.sin(t * 2.2 + i) * 0.4,
        ...dm,
        blink: blinkAt(t, 10 + i, [], FPS),
      });
    }
  }

  // ---------------- SET B: DAR ORTAÇAĞ SOKAĞI (Frau Troffea tek başına dans ediyor)
  if (active === 'alley') {
    const tired = ramp(t, W('Gülümsemiyordu.'), W('ediyordu.'));
    // Frau Troffea: 16. yy kadın karakter, dönüş/etek savurma + yoruldukça kolları ağırlaşan gerçek dans!
    const dm = danceMove(t, 7, t < W('Gülümsemiyordu.') ? 2 : 3, 1.0, tired * 0.45);
    cast.troffea.show();
    cast.troffea.place(200.42, dm.hop, -0.75, cam, [1, 1, 1], 0.98, 0, 0, dm.squash);
    cast.troffea.castFrom(keyPos);
    cast.troffea.draw({
      expr: tired > 0.25 ? 'worried' : 'focused',
      look: Math.sin(t * 2.0) * 0.32,
      ...dm,
      sweat: tired > 0.25 ? 0.85 : 0,
      blink: blinkAt(t, 21, [], FPS),
    });

    cast.mascot.show();
    microFocus(199.48, 1.18, 0.38, kWhisper, 5.5);
    const mg = talkGesture(t, mouth, 4, [2, 0, 1, 4, 2], { whisper: kWhisper });
    cast.mascot.place(199.48, 0, 0.38, cam, [1, 1, 1], 0.94, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: kWhisper > 0.35 ? 'focused' : 'neutral',
      look: 0.36 + (0.14 - 0.36) * kWhisper,
      lid: kWhisper * 0.14,
      ...mg,
      mouth: mouth * (1 - 0.32 * kWhisper),
      blink: bk,
    });
  }

  // ---------------- SET C: BELEDİYE SAHNESİ & KARIŞIK SIRALI GERÇEKÇİ BAYILMA (§4.8)
  if (active === 'stage') {
    const isFall = t >= tFall;

    // Sahnede gerçekten davul ve lavta çalan 2 müzisyen!
    const d1 = playDrum(t, 1);
    cast.muz1.show();
    cast.muz1.place(299.2, 0.52, -2.05, cam, [1, 1, 1], 0.92, 0, 0, d1.squash);
    cast.muz1.castFrom(keyPos);
    cast.muz1.draw({ expr: 'smile', look: 0.2, ...d1, blink: blinkAt(t, 31, [], FPS) });

    const d2 = playLute(t, 2);
    cast.muz2.show();
    cast.muz2.place(300.85, 0.52, -2.05, cam, [1, 1, 1], 0.92, 0);
    cast.muz2.castFrom(keyPos);
    cast.muz2.draw({ expr: 'smile', look: -0.2, ...d2, blink: blinkAt(t, 32, [], FPS) });

    // 2 Belediye yöneticisi (kendi eklem hareketleriyle tepki veriyor)
    cast.yon1.show();
    const yg1 = isFall ? { armL: [34, 48], armR: [34, 48], free: true, tilt: -6 } : { armL: [-14, -76], armR: [38, -20] };
    cast.yon1.place(298.45, 0, -0.55, cam, [1, 1, 1], 0.95, 0);
    cast.yon1.castFrom(keyPos);
    cast.yon1.draw({ expr: isFall ? 'surprised' : 'proud', look: 0.35, ...yg1, blink: blinkAt(t, 33, [], FPS) });

    cast.yon2.show();
    const yg2 = isFall ? { armL: [28, 36], armR: [-14, -76], free: true, tilt: 5 } : { armL: [-16, -78], armR: [-16, -78] };
    cast.yon2.place(301.55, 0, -0.55, cam, [1, 1, 1], 0.95, 0);
    cast.yon2.castFrom(keyPos);
    cast.yon2.draw({ expr: isFall ? 'worried' : 'smug', look: -0.35, ...yg2, blink: blinkAt(t, 34, [], FPS) });

    // Sahne önünde 6 köylü: önce farklı dans stilleriyle dans ediyor, ardından KARIŞIK SIRAYLA gerçekçi bayılıyor!
    // [x, z, style, faintDelayFromTFall, fallDir (+1 sola / -1 sağa), seed]
    const dancers = [
      [299.15, -0.35, 0, 0.95,  1, 11],  // 3. düşen (sola)
      [299.95, -0.60, 3, 0.15, -1, 12],  // 1. düşen (sağa, "Sonuç felaket" anında başlar!)
      [300.78, -0.35, 1, 1.55,  1, 13],  // 5. düşen (sola)
      [299.55,  0.18, 4, 0.55,  1, 14],  // 2. düşen (sola)
      [300.42,  0.08, 7, 1.25, -1, 15],  // 4. düşen (sağa)
      [298.85,  0.05, 5, 1.90, -1, 16],  // 6. düşen (sağa)
    ];
    for (let i = 0; i < dancers.length; i++) {
      const [px, pz, st, fDelay, fDir, fSeed] = dancers[i];
      const c = cast.crowd[i];
      const dm = danceMove(t, fSeed, st, 1.0, isFall ? 0.35 : 0.05);
      const ft = isFall ? faintAt(t, tFall + fDelay, fDir, fSeed, dm) : null;
      c.show();
      if (ft) {
        c.place(px, ft.lift + ft.hop, pz, cam, [1, 1, 1], 0.91, 0, ft.roll, ft.squash);
        c.castFrom(keyPos);
        c.draw({ ...ft, look: fDir * 0.25 });
      } else {
        c.place(px, dm.hop, pz, cam, [1, 1, 1], 0.91, 0, 0, dm.squash);
        c.castFrom(keyPos);
        c.draw({ expr: 'worried', look: Math.sin(t * 2.5 + i) * 0.3, ...dm, sweat: 0.35, blink: blinkAt(t, 40 + i, [], FPS) });
      }
    }

    // Maskot ön sağda (doğal alaycı ifade + derin iç çekme + yumuşak mikro yaklaşma)
    cast.mascot.show();
    microFocus(300.62, 1.16, 1.05, Math.max(kSarc * 0.45, kSigh), 6.0);
    const mg = talkGesture(t, mouth, 7, isFall ? [0, 3, 0, 4] : [5, 1, 3, 2], { sigh: kSigh });
    cast.mascot.place(300.62, 0, 1.05, cam, [1, 1, 1], 0.92, 0);
    cast.mascot.castFrom(keyPos);
    const mExpr = kSigh > 0.25 ? 'worried'
                : isFall ? 'worried'
                : (t > W('müzisyen') ? 'surprised' : 'smug');
    cast.mascot.draw({
      expr: mExpr,
      look: -0.32 + 0.22 * kSigh + 0.12 * kSarc,
      ...mg,
      mouth: kSigh > 0.35 ? Math.max(mouth, 0.32 * kSigh) : mouth,
      blink: kSigh > 0.3 ? Math.max(bk, 0.85 * kSigh) : bk,
    });
  }

  // ---------------- SET D: ZİHİN / PSİKOLOJİ STÜDYOSU (animasyonlu görsel etkiler §4.6)
  if (active === 'studio') {
    const showMyths = t < tStress;
    const m1 = backOut(clamp((t - (W('lanet') - 0.08)) / 0.36, 0, 1));
    const m2 = backOut(clamp((t - (W('ekmek') - 0.08)) / 0.36, 0, 1));
    const xOn = backOut(clamp((t - (tModern - 0.08)) / 0.32, 0, 1));

    dyn.myth1.visible = showMyths && m1 > 0.02;
    dyn.myth1.scale.setScalar(Math.max(0.001, m1 * 0.9));
    dyn.myth1.rotation.z = (1 - Math.min(1, m1)) * -0.14;
    dyn.myth2.visible = showMyths && m2 > 0.02;
    dyn.myth2.scale.setScalar(Math.max(0.001, m2 * 0.9));
    dyn.myth2.rotation.z = (1 - Math.min(1, m2)) * 0.14;
    dyn.x1.visible = showMyths && xOn > 0.02; dyn.x1.scale.setScalar(Math.max(0.001, xOn));
    dyn.x2.visible = showMyths && xOn > 0.02; dyn.x2.scale.setScalar(Math.max(0.001, xOn));

    // 3 Stres kartı (yaylı fırlama animasyonu)
    const showStress = t >= tStress && t < tBrain + 0.35;
    const sTimes = [W('kıtlık,'), W('yoksulluk'), W('salgınların')];
    const baseY = [2.65, 2.05, 1.45];
    dyn.stressCards.forEach((card, i) => {
      const k = backOut(clamp((t - (sTimes[i] - 0.08)) / 0.34, 0, 1));
      card.visible = showStress && k > 0.02;
      card.scale.setScalar(Math.max(0.001, k * 0.72));
      card.position.y = baseY[i] - 0.32 + k * 0.32;
      card.rotation.z = (1 - Math.min(1, k)) * (i % 2 ? -0.12 : 0.12);
    });

    // Duygusal bulaşma animasyonu: ortadaki figürden yayılan dalga yanındakilere farklı dans stilleri bulaştırır!
    const showWave = t >= tBrain - 0.15;
    dyn.waves.forEach((ring, i) => {
      ring.visible = showWave;
      if (showWave) {
        const phase = ((t - tBrain) * 0.85 + i * 0.33) % 1;
        ring.scale.setScalar(0.6 + phase * 4.2);
        ring.material.opacity = (1 - phase) * 0.55;
      }
    });

    if (showWave) {
      const figX = [399.55, 399.95, 400.35, 400.75, 401.15];
      const figZ = [-1.45, -1.30, -1.20, -1.30, -1.45];
      const delays = [0.95, 0.48, 0.0, 0.48, 0.95];
      const fStyles = [4, 0, 3, 1, 2];
      for (let i = 0; i < 5; i++) {
        const f = cast.figs[i];
        const act = clamp((t - tBrain - delays[i]) / 0.45, 0, 1);
        const dm = danceMove(t, 20 + i, fStyles[i], act, 0);
        f.show();
        f.place(figX[i], dm.hop, figZ[i], cam, [1, 1, 1], 0.78, 0, 0, dm.squash);
        f.castFrom(keyPos);
        f.draw({
          expr: act > 0.35 ? 'worried' : 'neutral',
          ...dm,
          blink: blinkAt(t, 50 + i, [], FPS),
        });
      }
    }

    // Maskot ön solda eklem jestli anlatıyor
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 12, [1, 2, 5, 0, 1]);
    cast.mascot.place(399.48, 0, 0.65, cam, [1, 1, 1], 0.92, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t < tModern ? 'smug' : (t < tBrain ? 'focused' : 'neutral'),
      look: 0.34,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  return {
    bloom: 0,
    sat: 1.05,
    contrast: 1.04,
    vignette: 0.14,
    lift: [0.03, 0.032, 0.04],
    blur: s.moving > 0.15 ? 14 : 0,
  };
}

// ---------------------------------------------------------------- EKRAN YAZILARI & @bakinmesele FİLİGRANI (Animasyonlu §4.6, §7)
function pill(g, text, x, y, W, enter, exit, { bg = 'rgba(20, 26, 42, 0.84)', fg = '#ffffff', accent = '#e0aa3e', size = 34 } = {}) {
  const alpha = Math.min(clamp(enter, 0, 1), clamp(exit, 0, 1));
  if (alpha <= 0.01) return;
  const sc = W / 1080;
  const pop = 0.86 + 0.14 * backOut(clamp(enter, 0, 1));
  const slideY = (1 - clamp(enter, 0, 1)) * -22 * sc;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y + slideY);
  g.scale(pop, pop);
  g.font = `800 ${Math.round(size * sc)}px "Segoe UI Black", "Arial Black", sans-serif`;
  const tw = g.measureText(text).width;
  const padX = 34 * sc, h = (size + 28) * sc, bw = tw + padX * 2;
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(-bw / 2, -h / 2, bw, h, 18 * sc); g.fill();
  g.strokeStyle = accent; g.lineWidth = 3 * sc; g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 0, 1 * sc);
  g.restore();
}

export function overlay(g, t, { W: width, H: height }) {
  const ent = (a, r = 0.28) => (t - a) / r;
  const ext = (b, r = 0.24) => (b - t) / r;

  pill(g, '1518 DANS VEBASI', width / 2, height * 0.135, width, ent(0.0, 0.26), ext(2.9), {
    bg: 'rgba(22, 28, 46, 0.88)', accent: '#f0b84a', size: 46,
  });
  pill(g, 'STRAZBURG · TEMMUZ 1518', width / 2, height * 0.135, width, ent(5.5), ext(9.4), { size: 32 });
  pill(g, 'BELEDİYE SAHNESİ', width / 2, height * 0.135, width, ent(17.3), ext(22.8), { size: 32 });
  pill(g, 'KİTLESEL PSİKOJENİK HASTALIK', width / 2, height * 0.135, width, ent(30.4), ext(34.4), { size: 30 });

  // Kapanış CTA (son 2.5 sn, hafif animasyonlu giriş)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.795, width, ent(DUR - 2.6, 0.35), 1, {
    bg: 'rgba(20, 24, 38, 0.76)', accent: '#9fb4d8', size: 28,
  });

  // @bakinmesele filigranı (%20 opaklık, kenarlarda yavaş süzülme)
  const sc = width / 1080;
  const u = (t / DUR) * Math.PI * 2;
  const wx = width * (0.5 + Math.sin(u) * 0.34);
  const wy = height * (0.25 + Math.cos(u * 2) * 0.045);
  g.save();
  g.globalAlpha = 0.20;
  g.font = `700 ${Math.round(28 * sc)}px "Segoe UI", "Arial", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#0f121a'; g.fillText('@bakinmesele', wx + 2 * sc, wy + 2 * sc);
  g.fillStyle = '#ffffff'; g.fillText('@bakinmesele', wx, wy);
  g.restore();
}
