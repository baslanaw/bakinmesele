// ch06.js — Bölüm 6: "Notlar" (arşiv/kütüphane: dosya kutuları & el yazılı açık defter -> grup özeti: 1/3 gözlemci yumuşak vurgulu -> 2025 arşiv kutusu ışıkla açılır -> iki akademisyen fikir ayrılığı -> final cevap: maskota sakin yavaş itme)
// Çekim listesi kelimelere bağlıdır (voice/ch06_words.json, bölüm-yerel saniye):
//  0.00  Peki ikinci bölümde   kütüphane arşiv masası: dosya kutuları, açık el yazılı defter, maskot soldan girer
//  5.34  Gizli gözlemciler     grup özeti (6 kişi: 4 inanan + 2 gözlemci = 1/3); 5.6 overhead_wide; 10.08 gözlemciler vurgulanır
// 13.80  "Yalnız değiliz."     grup orta-yakın: gözlemciler gizli not panosunu çıkarır, inananlar gülümser
// 20.00  2025'te               arşiv masası: 2025 kutusu ışık huzmesiyle açılır + el yazılı notlar yükselir (timeline_scale)
// 23.90  Bazı araştırmacılar   iki akademisyen kutunun iki yanında notları inceler
// 30.12  Başkaları bu iddiayı  iki akademisyen fikir ayrılığı: biri başını onaylayarak sallar, diğeri iki yana hayır sallar
// 34.38  bilişsel uyumsuzluk   arka panoda "ONLARCA DENEY · DOĞRULANDI" belirir
// 39.22  Yani cevap şu:        sakin kütüphane köşesi: maskot orta plan, dingin anlatım
// 45.78  o fikre verdiği       maskota çok yavaş, sakin itme (son cümlede neredeyse dingin ama hâlâ süzülen kadraj)
import * as THREE from 'three';
import { MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath } from '/engine/src/camera.js';
import { charScaleForFormat, camForFormat } from '/engine/src/aspect.js';
import { patternCameraMod } from '/engine/src/pattern_interrupts.js';
import { beam, glow } from '/engine/src/fx.js';
import {
  LOOKS,
  mat,
  disposeToon,
  disposeGroup,
  buildClosedRoom,
  buildLowChair,
  buildTable,
  buildRug,
  addPendantLamp,
  buildBookshelf,
  makeArchiveLabelTex,
  buildArchiveBox,
  makeSoftAuraTex,
  makeNameplateTex,
  makeNameLabel,
  walkApproach,
  createCharacter,
  shot,
  ramp,
  lerp,
  clamp01,
  win,
} from './shared.js';

const CH6_LOOKS = {
  believerWoman2: {
    body: 'dress',
    cloth: '#9e5d66',
    clothDark: '#6e3d44',
    bodice: '#8a4f58',
    chemise: '#f5efe6',
    sleeve: '#9e5d66',
    hem: '#e8b44c',
    hairStyle: 'braid',
    hairColor: '#4e382e',
    ribbon: '#2c6b58',
    lashes: true,
    blush: true,
    earring: '#e8b44c',
    shoe: '#2a2638',
    height: 1.60,
    headW: 250,
    headH: 236,
    neutralShadow: true,
  },
  scholarA: {
    body: 'dress',
    cloth: '#2c6b58',
    clothDark: '#1c483b',
    bodice: '#245848',
    chemise: '#f6f2ea',
    sleeve: '#2c6b58',
    hem: '#e8b44c',
    hairStyle: 'bun',
    hairColor: '#483832',
    glasses: '#2b2436',
    lashes: true,
    blush: true,
    acc: ['necklace'],
    beadColor: '#e8b44c',
    shoe: '#282638',
    height: 1.63,
    headW: 254,
    headH: 240,
    neutralShadow: true,
  },
  scholarB: {
    body: 'coat',
    cloth: '#4d78a6',
    clothDark: '#335274',
    sleeve: '#4d78a6',
    shirt: '#f4f2ec',
    bowtie: '#b85442',
    buttons: '#28405c',
    pocket: true,
    hose: '#2f3d56',
    hairStyle: 'short',
    hairColor: '#665b56',
    mustache: '#524944',
    shoe: '#282638',
    height: 1.69,
    headW: 262,
    headH: 246,
    neutralShadow: true,
  },
};

export const LOOK = {
  dorothy: LOOKS.dorothy,
  believerWoman: LOOKS.believerWoman,
  believerMan: LOOKS.believerMan,
  festinger: LOOKS.festinger,
  riecken: LOOKS.riecken,
  ...CH6_LOOKS,
};

let inst = null;

// Kelime zamanları (voice/ch06_words.json, bölüm-yerel sn)
const W = {
  peki: 0.0, ayrinti: 3.22, gizli: 5.34, gozlemciler: 5.74,
  ucte: 10.08, gozlemciydi: 11.34, yalniz: 13.80, inceleyen: 17.60,
  ikiBinYirmiBes: 20.0, notlari: 22.78, acildi: 23.20,
  bazi: 23.90, etkiledigini: 28.46,
  baskalari: 30.12, abartili: 31.24, tartisma: 32.58,
  ama: 34.22, deneyle: 37.62,
  yani: 39.22, insan: 40.24, cunku: 42.82, oFikre: 45.78, buYuzden: 48.90, enYuksek: 50.16,
};

// Açık el yazılı defter dokusu (iki sayfa, okunaklı Türkçe başlık + el yazısı çizgileri)
function makeOpenNotebookTex(title = 'GÖZLEM NOTLARI', date = 'ARALIK 1954') {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 512;
  const g = c.getContext('2d');
  // Deri kapak kenarı
  g.fillStyle = '#384863'; g.fillRect(0, 0, 768, 512);
  // İki krem sayfa
  g.fillStyle = '#f6f1e4';
  g.fillRect(22, 22, 356, 468);
  g.fillRect(390, 22, 356, 468);
  // Orta cilt gölgesi
  g.fillStyle = '#c8beaa'; g.fillRect(374, 22, 20, 468);
  // Defter çizgileri
  g.strokeStyle = '#cbd9e4'; g.lineWidth = 2;
  for (let y = 110; y <= 450; y += 36) {
    g.beginPath(); g.moveTo(42, y); g.lineTo(358, y); g.moveTo(410, y); g.lineTo(726, y); g.stroke();
  }
  // Sol sayfa başlık
  g.fillStyle = '#2c6b58';
  g.font = '900 32px "Segoe UI Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(title, 200, 66, 310);
  g.fillStyle = '#b85442';
  g.font = '800 28px "Segoe UI Black", sans-serif';
  g.fillText(date, 568, 66, 310);
  // El yazısı dalgalı satırlar
  g.strokeStyle = '#34425c'; g.lineWidth = 4.5; g.lineCap = 'round';
  for (const ox of [52, 420]) {
    for (let row = 0; row < 9; row++) {
      const y = 104 + row * 36;
      const len = 220 + ((row * 53) % 75);
      g.beginPath();
      for (let x = 0; x <= len; x += 14) {
        const yy = y + Math.sin(x * 0.25 + row * 1.7) * 5;
        if (x === 0) g.moveTo(ox + x, yy); else g.lineTo(ox + x, yy);
      }
      g.stroke();
    }
  }
  // Kırmızı daire işareti (vurgulu not)
  g.strokeStyle = '#c95f48'; g.lineWidth = 5;
  g.beginPath(); g.ellipse(540, 248, 86, 32, -0.06, 0, Math.PI * 2); g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Kütüphane araştırma panosu ("ONLARCA DENEY · DOĞRULANDI")
function createEvidenceSummaryBoard() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  let lastState = -1;

  function update(revealed) {
    const st = revealed ? 1 : 0;
    if (st === lastState) return;
    lastState = st;
    g.fillStyle = '#26443a'; g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = '#e8b44c'; g.lineWidth = 12; g.strokeRect(16, 16, 992, 480);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!revealed) {
      g.fillStyle = '#e8b44c';
      g.font = '900 58px "Segoe UI Black", sans-serif';
      g.fillText('ARŞİV KAYITLARI', 512, 175);
      g.fillStyle = '#dce9e4';
      g.font = '800 46px "Segoe UI Black", sans-serif';
      g.fillText('1954  ·  1956  ·  2025', 512, 290);
    } else {
      g.fillStyle = '#e8b44c';
      g.font = '900 66px "Segoe UI Black", sans-serif';
      g.fillText('BİLİŞSEL UYUMSUZLUK', 512, 130);
      g.fillStyle = '#7de2b8';
      g.font = '900 54px "Segoe UI Black", sans-serif';
      g.fillText('✓  ONLARCA DENEYLE DOĞRULANDI', 512, 276, 920);
      g.fillStyle = '#f2ede4';
      g.font = '800 38px "Segoe UI Black", sans-serif';
      g.fillText('TEK BİR HİKÂYEYE BAĞLI DEĞİL', 512, 386);
    }
    tex.needsUpdate = true;
  }
  update(false);
  return { tex, update };
}

export function setup(ctx, chMeta) {
  const { scene } = ctx;
  const g = new THREE.Group();
  scene.add(g);

  // Palet: pal_kutuphane_zumrut (#2c6b58, #e8b44c, #4d78a6, #f2ede4, #384863) — aydınlık 360° arşiv/kütüphane
  // Yüksek tavan (h=7.8) ve yeterli derinlik (d=12.4) -> 5.6 sn overhead_wide kamerayı yukarı-geriye çektiğinde duvar/tavan kesilmez!
  buildClosedRoom(g, {
    w: 38, h: 7.8, d: 12.4,
    wall: '#e6e0d2', sideWall: '#d6dfd8', floor: '#a88766', ceil: '#f2ede4',
  });
  // Zümrüt ahşap lambri şeridi (coplanar yok, oda sınırları içinde)
  const dado = new THREE.Mesh(new THREE.BoxGeometry(36.8, 1.15, 0.06), mat('#2c6b58'));
  dado.position.set(0, 0.58, -6.12); g.add(dado);
  const dadoTrim = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.09, 0.07), mat('#e8b44c'));
  dadoTrim.position.set(0, 1.20, -6.11); g.add(dadoTrim);

  // ------------------------------------------------ BÖLGE 1A: ARŞİV GİRİŞ MASASI (x: -6.8)
  const deskX = -6.8;
  buildBookshelf(g, { x: deskX - 1.4, z: -5.65, w: 2.1, h: 3.1, woodCol: '#6c4d36' });
  buildBookshelf(g, { x: deskX + 1.4, z: -5.65, w: 2.1, h: 3.1, woodCol: '#6c4d36' });
  buildTable(g, { x: deskX + 0.35, z: -1.75, w: 1.9, h: 0.76, d: 0.92, topCol: '#8c6242', legCol: '#384863' });
  buildArchiveBox(g, { x: deskX - 0.22, y: 0.76, z: -1.92, w: 0.50, h: 0.32, d: 0.38, labelTex: makeArchiveLabelTex('DOSYA', '1954') });
  buildArchiveBox(g, { x: deskX + 0.98, y: 0.76, z: -1.88, w: 0.48, h: 0.30, d: 0.36, labelTex: makeArchiveLabelTex('NOTLAR', 'GİZLİ') });
  // Masada açık el yazılı defter (eğimli stantta masa üstünün net üstünde)
  const nbTex = makeOpenNotebookTex('GÖZLEM NOTLARI', 'ARALIK 1954');
  const openNb = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.52), [
    mat('#384863'), mat('#384863'), new THREE.MeshBasicMaterial({ map: nbTex }), mat('#384863'), mat('#f2ede4'), mat('#f2ede4'),
  ]);
  openNb.position.set(deskX + 0.38, 0.89, -1.52);
  openNb.rotation.x = 0.42;
  g.add(openNb);
  addPendantLamp(g, deskX + 0.2, 4.4, -1.7, { shadeCol: '#2c6b58', cordLen: 3.4, col: '#ffe8b8', intensity: 5.4 });

  // ------------------------------------------------ BÖLGE 1B: GRUP ÖZETİ — 6 KİŞİ (2 GÖZLEMCİ = 1/3!) (x: -0.8)
  const grpX = -0.8;
  buildRug(g, { x: grpX, z: -2.0, w: 5.6, d: 3.2, col: '#2c6b58', edge: '#e8b44c' });
  buildBookshelf(g, { x: grpX - 2.1, z: -5.65, w: 2.1, h: 3.1, woodCol: '#6c4d36' });
  buildBookshelf(g, { x: grpX + 2.1, z: -5.65, w: 2.1, h: 3.1, woodCol: '#6c4d36' });
  addPendantLamp(g, grpX, 4.6, -1.9, { shadeCol: '#e8b44c', cordLen: 3.2, col: '#ffebc2', intensity: 5.8 });

  // 6 alçak koltuk (oturan herkes koltuk ön kenarından 6 cm önde!)
  const G_CHAIR_Z = -2.45;
  const G_POS = [
    { key: 'd',  x: grpX - 1.72, z: G_CHAIR_Z + 0.18, col: '#9e5d66' },
    { key: 'f',  x: grpX - 1.04, z: G_CHAIR_Z - 0.14, col: '#4d78a6' }, // GÖZLEMCİ 1
    { key: 'bw', x: grpX - 0.34, z: G_CHAIR_Z - 0.24, col: '#2c6b58' },
    { key: 'bm', x: grpX + 0.36, z: G_CHAIR_Z - 0.24, col: '#8a6c52' },
    { key: 'r',  x: grpX + 1.06, z: G_CHAIR_Z - 0.14, col: '#4d78a6' }, // GÖZLEMCİ 2
    { key: 'w2', x: grpX + 1.74, z: G_CHAIR_Z + 0.18, col: '#9e5d66' },
  ];
  for (const gp of G_POS) {
    buildLowChair(g, { x: gp.x, z: gp.z, seatTop: 0.36, seatCol: gp.col, frameCol: '#384863' });
  }

  // Gözlemci yumuşak vurgu konturu (aura kartları, katman 1) + etiketler
  const auraTex = makeSoftAuraTex('rgba(125,226,184,0.92)', 'rgba(125,226,184,0)');
  const obsAuras = [0, 1].map(() => {
    const am = new THREE.MeshBasicMaterial({ map: auraTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.80), am);
    mesh.layers.set(1); mesh.visible = false; scene.add(mesh);
    return { mesh, am };
  });
  const obsLabels = [
    makeNameLabel(scene, makeNameplateTex('GÖZLEMCİ', '1 / 3', '#7de2b8'), 0.92, 0.34),
    makeNameLabel(scene, makeNameplateTex('GÖZLEMCİ', '1 / 3', '#7de2b8'), 0.92, 0.34),
  ];

  // ------------------------------------------------ BÖLGE 2: 2025 ARŞİV KUTUSU & İKİ AKADEMİSYEN (x: +6.2)
  const arcX = 6.2;
  buildBookshelf(g, { x: arcX - 2.6, z: -5.65, w: 2.0, h: 3.1, woodCol: '#6c4d36' });
  buildBookshelf(g, { x: arcX + 2.6, z: -5.65, w: 2.0, h: 3.1, woodCol: '#6c4d36' });
  // Arka araştırma panosu (timeline_scale üst bandının altında, kadraj içinde kalacak yükseklikte)
  const sumBoard = createEvidenceSummaryBoard();
  const sbFrame = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.48, 0.08), mat('#384863'));
  sbFrame.position.set(arcX, 1.50, -5.98); g.add(sbFrame);
  const sbFace = new THREE.Mesh(new THREE.PlaneGeometry(2.68, 1.32), new THREE.MeshBasicMaterial({ map: sumBoard.tex }));
  sbFace.position.set(arcX, 1.50, -5.92); g.add(sbFace);

  // Merkez arşiv masası + açılan 2025 kutusu + yan kutular
  buildTable(g, { x: arcX, z: -2.0, w: 2.2, h: 0.76, d: 1.0, topCol: '#8c6242', legCol: '#384863' });
  buildArchiveBox(g, { x: arcX - 0.78, y: 0.76, z: -2.18, w: 0.46, h: 0.28, d: 0.34, labelTex: makeArchiveLabelTex('1954', 'SAHA') });
  buildArchiveBox(g, { x: arcX + 0.78, y: 0.76, z: -2.18, w: 0.46, h: 0.28, d: 0.34, labelTex: makeArchiveLabelTex('1956', 'KİTAP') });
  const box2025 = buildArchiveBox(g, {
    x: arcX, y: 0.76, z: -1.90, w: 0.68, h: 0.40, d: 0.48,
    boxCol: '#e4d6b8', lidCol: '#d4be90', labelTex: makeArchiveLabelTex('ARŞİV', '2025'),
  });
  // Kutunun içinden yükselen açık not defteri + altın ışık huzmesi
  const risingNb = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.46), new THREE.MeshBasicMaterial({ map: nbTex }));
  risingNb.position.set(arcX, 1.02, -1.88);
  risingNb.layers.set(1); risingNb.visible = false; g.add(risingNb);
  const boxBeam = beam(g, [arcX, 1.12, -1.90], [arcX, 3.15, -1.90], { r0: 0.22, r1: 0.95, color: '#ffe494', strength: 0.0 });
  boxBeam.visible = false;
  const boxGlow = glow(g, [arcX, 1.22, -1.88], '#ffe699', 1.15, 0.85);
  boxGlow.visible = false;
  const boxLight = new THREE.PointLight('#ffe08c', 0, 10, 1);
  boxLight.position.set(arcX, 1.45, -1.65); g.add(boxLight);
  addPendantLamp(g, arcX, 4.55, -1.8, { shadeCol: '#2c6b58', cordLen: 3.25, col: '#ffebc2', intensity: 5.5 });

  // ------------------------------------------------ BÖLGE 3: SAKİN FİNAL KÖŞESİ (x: +12.6)
  const finX = 12.6;
  buildBookshelf(g, { x: finX - 1.85, z: -5.65, w: 2.0, h: 3.2, woodCol: '#6c4d36' });
  buildBookshelf(g, { x: finX + 1.85, z: -5.65, w: 2.0, h: 3.2, woodCol: '#6c4d36' });
  buildRug(g, { x: finX, z: -1.6, w: 4.2, d: 2.8, col: '#2c6b58', edge: '#e8b44c' });
  buildTable(g, { x: finX + 1.45, z: -2.0, w: 0.88, h: 0.68, d: 0.56, topCol: '#8c6242', legCol: '#384863' });
  const finNb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.035, 0.38), [
    mat('#384863'), mat('#384863'), new THREE.MeshBasicMaterial({ map: nbTex }), mat('#384863'), mat('#f2ede4'), mat('#f2ede4'),
  ]);
  finNb.position.set(finX + 1.45, 0.72, -1.96); finNb.rotation.y = -0.25; g.add(finNb);
  addPendantLamp(g, finX, 4.25, -1.35, { shadeCol: '#e8b44c', cordLen: 3.55, col: '#ffe8ba', intensity: 5.6 });

  // ------------------------------------------------ AYDINLATMA
  const hemi = new THREE.HemisphereLight('#e4f0ec', '#8c9690', 1.75);
  g.add(hemi);
  const key = new THREE.SpotLight('#ffebd0', 6.8, 34, Math.PI / 2.4, 0.46, 1);
  key.position.set(deskX + 1.0, 5.4, 3.0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  g.add(key);
  g.add(key.target);

  // ------------------------------------------------ KARAKTERLER
  const mascot = createCharacter(MASCOT_LOOK, scene);
  const dorothy = createCharacter(LOOKS.dorothy, scene);
  const bW = createCharacter(LOOKS.believerWoman, scene);
  const bM = createCharacter(LOOKS.believerMan, scene);
  const bW2 = createCharacter(CH6_LOOKS.believerWoman2, scene);
  const fest = createCharacter(LOOKS.festinger, scene);
  const riec = createCharacter(LOOKS.riecken, scene);
  const scholarA = createCharacter(CH6_LOOKS.scholarA, scene);
  const scholarB = createCharacter(CH6_LOOKS.scholarB, scene);

  const mScale = charScaleForFormat(0.86, ctx);
  const pScale = charScaleForFormat(0.88, ctx);

  // ------------------------------------------------ KAMERA PLANLARI (yalnızca glide + creep; finalde neredeyse dingin ama hâlâ süzülen itme)
  const shots = [
    // Sahne 1 (0.0 - 19.6 sn, 3 açı): Arşiv masası -> grup özeti (1/3 gözlemci vurgulu) -> gözlemciler orta-yakın
    shot(0.0,   [deskX - 0.25, 0.94, -1.60], { d: 4.25, az: 5, y: 1.38, fov: 38, dur: 0.1, creep: 0.06, drift: 0.02 }),
    shot(5.34,  [grpX, 0.92, -2.15],         { d: 4.25, az: 0, y: 1.38, fov: 39, dur: 1.3, creep: 0.05, drift: 0.03 }),
    shot(13.80, [grpX, 0.90, -2.15],         { d: 4.10, az: -4, y: 1.34, fov: 38, dur: 1.3, creep: 0.06, drift: 0.02 }),
    // Sahne 2 (19.6 - 39.2 sn, 4 açı): 2025 arşiv kutusu ışıkla açılır -> iki akademisyen inceler -> fikir ayrılığı -> deney panosu
    shot(20.00, [arcX, 1.48, -1.90],         { d: 4.75, az: 3, y: 1.35, fov: 42, dur: 1.3, creep: 0.06, drift: 0.02 }),
    shot(23.90, [arcX, 1.18, -1.90],         { d: 4.75, az: -5, y: 1.40, fov: 39, dur: 0.9, creep: 0.06, drift: 0.02 }),
    shot(30.12, [arcX, 1.15, -2.00],         { d: 4.55, az: 7, y: 1.42, fov: 38, dur: 1.3, creep: 0.06, drift: 0.02 }),
    shot(34.38, [arcX, 1.22, -2.30],         { d: 4.85, az: -4, y: 1.46, fov: 39, dur: 1.3, creep: 0.06, drift: 0.02 }),
    // Sahne 3 (39.2 - 53.68 sn, 2 açı): Final cevap — maskota sakin, dingin yavaş itme (kamera hâlâ hafifçe süzülür!)
    shot(39.22, [finX, 0.90, -1.20],         { d: 3.65, az: 3, y: 1.24, fov: 35, dur: 1.4, creep: 0.045, drift: 0.015 }),
    shot(45.78, [finX, 0.84, -1.20],         { d: 3.15, az: 0, y: 1.18, fov: 34, dur: 2.8, creep: 0.032, drift: 0.008 }),
  ];
  const camPath = new CamPath(
    shots.map((k) => camForFormat(k, ctx, { chestY: 1.05 })),
    { fps: ctx.fps || 30 }
  );
  const pis = chMeta?.pattern_interrupts || chMeta?.pattern_interrupt || [];

  inst = {
    group: g,
    frame(tLocal) {
      const st = camPath.at(tLocal);
      camPath.apply(ctx.cam, tLocal);
      const pMod = patternCameraMod(pis, tLocal);
      if (pMod.fovDelta) {
        ctx.cam.position.x += pMod.posOffset[0];
        ctx.cam.position.y += pMod.posOffset[1];
        ctx.cam.position.z += pMod.posOffset[2];
        ctx.cam.fov += pMod.fovDelta;
        ctx.cam.updateProjectionMatrix();
      }
      key.position.set(st.look.x + 0.9, 5.4, 3.0);
      key.target.position.set(st.look.x, 0, -2.0);
      key.target.updateMatrixWorld();

      const mouth = flap(ctx.env, tLocal);

      // ---------------- GRUP ÖZETİ (4 inanan + 2 gözlemci = 1/3 yumuşak vurgulu; t=0'dan itibaren oturur, pop-in yok)
      if (tLocal < 20.6) {
        const hlK = ramp(tLocal, W.gizli - 0.1, W.gozlemciler + 0.6);
        const strongHl = 0.55 * hlK + 0.45 * ramp(tLocal, W.ucte - 0.2, W.gozlemciydi + 0.2);
        const notesOut = ramp(tLocal, W.yalniz - 0.2, W.yalniz + 0.8);
        const obsRim = strongHl > 0.02 ? { color: '#7de2b8', a: 0.44 * strongHl, w: 0.54 } : null;

        const seatFor = (k) => {
          const gp = G_POS.find((p) => p.key === k);
          return { x: gp.x, z: gp.z + 0.33 + 0.06 };
        };

        // 4 İnanan (normal, vurgusuz)
        const sD = seatFor('d');
        dorothy.show(); dorothy.place(sD.x, 0.07, sD.z, ctx.cam, [1, 1, 1], pScale * 0.96, 0); dorothy.castFrom(key.position);
        dorothy.draw({ seated: true, armL: [-14, -76], armR: [18, -74], mouth: 0, blink: blinkAt(tLocal, 601, [7.2, 14.4]), expr: 'smile', look: 0.35, lit: 1, shade: '#d4cde0' });

        const sBW = seatFor('bw');
        bW.show(); bW.place(sBW.x, 0.07, sBW.z, ctx.cam, [1, 1, 1], pScale * 0.95, 0); bW.castFrom(key.position);
        bW.draw({ seated: true, armL: [-16, -78], armR: [-16, -78], mouth: 0, blink: blinkAt(tLocal, 603, [8.1, 15.2]), expr: 'smile', look: 0.1, lit: 1, shade: '#d4cde0' });

        const sBM = seatFor('bm');
        bM.show(); bM.place(sBM.x, 0.07, sBM.z, ctx.cam, [1, 1, 1], pScale * 0.96, 0); bM.castFrom(key.position);
        bM.draw({ seated: true, armL: [-14, -76], armR: [20, -80], mouth: 0, blink: blinkAt(tLocal, 605, [6.5, 13.8]), expr: 'proud', look: -0.15, lit: 1, shade: '#cdd4ec' });

        const sW2 = seatFor('w2');
        bW2.show(); bW2.place(sW2.x, 0.07, sW2.z, ctx.cam, [1, 1, 1], pScale * 0.95, 0); bW2.castFrom(key.position);
        bW2.draw({ seated: true, armL: [18, -76], armR: [-14, -76], mouth: 0, blink: blinkAt(tLocal, 607, [9.0, 16.0]), expr: 'smile', look: -0.35, lit: 1, shade: '#d4cde0' });

        // 2 Gözlemci (Festinger & Riecken = 6 kişide 2 kişi = tam 1/3!) — yumuşak vurgu konturu + gizli not
        const sF = seatFor('f');
        fest.show(); fest.place(sF.x, 0.07, sF.z, ctx.cam, [1, 1, 1], pScale * 0.96, 0); fest.castFrom(key.position);
        fest.draw({
          seated: true,
          armL: notesOut > 0.3 ? [12, -70] : [-16, -78],
          armR: notesOut > 0.3 ? [-6, -84 + Math.sin(tLocal * 8) * 4] : [-16, -78],
          propL: notesOut > 0.3 ? 'clipboard' : undefined,
          propR: notesOut > 0.3 ? 'pen' : undefined,
          mouth: 0, blink: blinkAt(tLocal, 611, [7.8, 14.9]),
          expr: 'focused', look: 0.25, rim: obsRim, lit: 1, shade: '#cdd4ec',
        });

        const sR = seatFor('r');
        riec.show(); riec.place(sR.x, 0.07, sR.z, ctx.cam, [1, 1, 1], pScale * 0.96, 0); riec.castFrom(key.position);
        riec.draw({
          seated: true,
          armL: notesOut > 0.3 ? [12, -70] : [-16, -78],
          armR: notesOut > 0.3 ? [-6, -84 + Math.cos(tLocal * 8) * 4] : [-16, -78],
          propL: notesOut > 0.3 ? 'clipboard' : undefined,
          propR: notesOut > 0.3 ? 'pen' : undefined,
          mouth: 0, blink: blinkAt(tLocal, 613, [8.6, 15.5]),
          expr: 'focused', look: -0.25, rim: obsRim, lit: 1, shade: '#cdd4ec',
        });

        // Yumuşak parlak dış kontur aurası + etiket (gözlemcilerin hemen arkasında)
        const pulse = 0.94 + Math.sin(tLocal * 4.5) * 0.06;
        [sF, sR].forEach((sp, idx) => {
          const oa = obsAuras[idx];
          oa.mesh.visible = strongHl > 0.02;
          if (oa.mesh.visible) {
            oa.mesh.position.set(sp.x, 0.88, sp.z - 0.07);
            oa.mesh.quaternion.copy(ctx.cam.quaternion);
            oa.mesh.scale.setScalar(pulse * (0.85 + 0.15 * strongHl));
            oa.am.opacity = 0.88 * strongHl;
          }
          obsLabels[idx].set(sp.x, 1.82, sp.z, ctx.cam, ramp(tLocal, W.ucte - 0.1, W.ucte + 0.45) * (1 - ramp(tLocal, 18.8, 19.5)));
        });
      } else {
        dorothy.hide(); bW.hide(); bM.hide(); bW2.hide(); fest.hide(); riec.hide();
        obsAuras.forEach((oa) => { oa.mesh.visible = false; });
        obsLabels.forEach((ol) => ol.set(0, -10, 0, ctx.cam, 0));
      }

      // ---------------- SAHNE 2: 2025 ARŞİV KUTUSU AÇILIŞI + İKİ AKADEMİSYEN FİKİR AYRILIĞI (18.5 - 39.6 sn)
      const openU = ramp(tLocal, W.ikiBinYirmiBes - 0.1, W.ikiBinYirmiBes + 1.5);
      const openEase = 1 - Math.pow(1 - openU, 3);
      box2025.lidPivot.rotation.x = -openEase * 1.92; // Kapak geriye doğru açılır (~110 derece)
      const lightU = openEase * (1 - ramp(tLocal, 34.0, 36.0));
      boxBeam.visible = lightU > 0.02 && tLocal < 39.5;
      boxGlow.visible = lightU > 0.02 && tLocal < 39.5;
      boxLight.intensity = 5.2 * lightU;
      if (boxBeam.visible) {
        boxBeam.material.uniforms.uStrength.value = 0.46 * lightU;
        boxBeam.material.uniforms.uT.value = tLocal;
        boxGlow.scale.setScalar(0.8 + 0.45 * lightU + Math.sin(tLocal * 3.5) * 0.06);
      }
      risingNb.visible = openEase > 0.15 && tLocal < 39.5;
      if (risingNb.visible) {
        risingNb.position.set(arcX, 1.15 + openEase * 0.42 + Math.sin(tLocal * 2.4) * 0.03, -1.86);
        risingNb.quaternion.copy(ctx.cam.quaternion);
        risingNb.scale.setScalar(0.5 + 0.5 * openEase);
      }
      sumBoard.update(tLocal >= W.ama + 0.2);

      if (tLocal >= 20.0 && tLocal < 39.2) {
        const disagreeK = win(tLocal, W.baskalari - 0.2, W.baskalari + 0.4, W.ama - 0.1, W.ama + 0.5);
        // Akademisyen A (sol): kutudaki notlara dayanarak iddiayı savunur -> başını onaylayarak sallar (nods!)
        const aw = walkApproach(tLocal, 20.0, 2.2, arcX - 5.2, arcX - 1.50, -1.85, -1.85);
        const nodWave = Math.sin(tLocal * 6.5) * (0.45 + 0.55 * disagreeK);
        scholarA.show();
        scholarA.place(aw.x, aw.y, aw.z, ctx.cam, [1, 1, 1], pScale, 0);
        scholarA.castFrom(key.position);
        scholarA.draw({
          legL: aw.walking ? aw.stepL : 0, legR: aw.walking ? aw.stepR : 0,
          armL: aw.walking ? [10, 8] : [14, -74],
          armR: aw.walking ? [10, 8] : [36, -68 + nodWave * 14],
          propL: aw.walking ? undefined : 'clipboard',
          mouth: tLocal >= W.bazi && tLocal < W.baskalari ? 0.25 + 0.45 * Math.abs(Math.sin(tLocal * 7)) : 0,
          blink: blinkAt(tLocal, 621, [25.5, 31.8, 36.2]),
          expr: tLocal >= W.ama ? 'smile' : 'focused',
          look: 0.5,
          lookY: tLocal >= W.bazi ? nodWave * 0.42 : 0,
          bob: tLocal >= W.bazi ? nodWave * 7 : 0,
          lit: 1, shade: '#d4cde0',
        });

        // Akademisyen B (sağ): iddiayı abartılı bulur -> başını kararlılıkla iki yana sallar (shakes head!)
        const bw = walkApproach(tLocal, 20.1, 2.2, arcX + 3.6, arcX + 1.50, -1.85, -1.85);
        const shakeWave = Math.sin(tLocal * 9.5) * disagreeK;
        scholarB.show();
        scholarB.place(bw.x, bw.y, bw.z, ctx.cam, [1, 1, 1], pScale, 0);
        scholarB.castFrom(key.position);
        scholarB.draw({
          legL: bw.walking ? bw.stepL : 0, legR: bw.walking ? bw.stepR : 0,
          armL: bw.walking ? [10, 8] : (disagreeK > 0.2 ? [34, -82 + shakeWave * 14] : [-14, -76]),
          armR: bw.walking ? [10, 8] : (disagreeK > 0.2 ? [24, -64 - shakeWave * 10] : [20, -60]),
          mouth: disagreeK > 0.25 ? 0.22 + 0.42 * Math.abs(Math.sin(tLocal * 6.8 + 1)) : 0,
          blink: blinkAt(tLocal, 623, [26.2, 32.0, 36.8]),
          expr: disagreeK > 0.25 ? 'angry' : tLocal >= W.ama ? 'neutral' : 'focused',
          look: disagreeK > 0.15 ? -0.15 + shakeWave * 0.62 : -0.5,
          tilt: shakeWave * 5.0,
          lit: 1, shade: '#cdd4ec',
        });
      } else {
        scholarA.hide();
        scholarB.hide();
      }

      // ---------------- MASKOT (girişte arşiv masasının yanında -> finalde sakin kütüphane köşesinde doğrudan cevap)
      const calm = tLocal >= 38.0;
      const mg = talkGesture(tLocal, mouth, 606, calm ? [0, 2, 0, 1, 0] : [0, 3, 1, 4, 2]);
      if (tLocal < 5.0) {
        const mw = walkApproach(tLocal, 0.0, 1.4, deskX - 2.1, deskX - 1.05, -1.45, -1.45);
        mascot.show();
        mascot.place(mw.x, mw.y, mw.z, ctx.cam, [1, 1, 1], mScale, 0);
        mascot.castFrom(key.position);
        mascot.draw({
          ...mg,
          legL: mw.walking ? mw.stepL : 0, legR: mw.walking ? mw.stepR : 0,
          mouth, blink: blinkAt(tLocal, 606, [1.8, 4.2]),
          expr: 'smug', look: 0.35, lit: 1, shade: '#cdd4ec',
        });
      } else if (tLocal >= 37.2) {
        const mw = walkApproach(tLocal, 37.6, 1.4, finX - 1.8, finX, -1.15, -1.15);
        const lastLine = tLocal >= W.buYuzden - 0.1;
        const quietPause = win(tLocal, 48.4, 48.7, 49.0, 49.3);
        mascot.show();
        mascot.place(mw.x, mw.y, mw.z, ctx.cam, [1, 1, 1], mScale, 0);
        mascot.castFrom(key.position);
        mascot.draw({
          ...mg,
          // Son cümlede eller sakin ve ölçülü
          ...(lastLine ? { armL: [-14, -76 + Math.sin(tLocal * 2.2) * 3], armR: [18, -68 + Math.cos(tLocal * 2.2) * 4] } : {}),
          legL: mw.walking ? mw.stepL : 0, legR: mw.walking ? mw.stepR : 0,
          mouth,
          blink: blinkAt(tLocal, 606, [39.5, 44.2, 48.7, 52.0]),
          expr: lastLine ? 'smug' : quietPause > 0.3 ? 'neutral' : 'focused',
          look: 0.0,
          tilt: lastLine ? 2.5 : 0,
          lit: 1, shade: '#cdd4ec',
        });
      } else {
        mascot.hide();
      }

      return {
        focus: 5.5,
        coc: 0,
        sat: 1.05,
        lift: [0.05, 0.055, 0.085],
        tint: [1, 1, 1],
        bloom: 0.24,
        vignette: calm ? 0.20 : 0.16,
      };
    },
    dispose() {
      obsAuras.forEach((oa) => { scene.remove(oa.mesh); oa.mesh.geometry.dispose(); oa.am.dispose(); });
      obsLabels.forEach((ol) => ol.dispose());
      disposeToon(mascot, scene);
      disposeToon(dorothy, scene);
      disposeToon(bW, scene);
      disposeToon(bM, scene);
      disposeToon(bW2, scene);
      disposeToon(fest, scene);
      disposeToon(riec, scene);
      disposeToon(scholarA, scene);
      disposeToon(scholarB, scene);
      disposeGroup(g, scene);
    },
  };
}

export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
