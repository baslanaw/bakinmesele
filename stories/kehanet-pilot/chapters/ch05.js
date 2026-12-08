// ch05.js — Bölüm 5: "Uyumsuzluk" (1950'ler amfisi: kara tahtada "BİLİŞSEL UYUMSUZLUK" -> soyut "kafa içi": çatışan iki düşünce balonu + devrilen terazi -> eşyalarını/kutularını dağıtan inanan -> "Haklıydık" çemberi -> batan yatırım kartı + maskot kameraya)
// Çekim listesi kelimelere bağlıdır (voice/ch05_words.json, bölüm-yerel saniye):
//  0.00  Festinger'in cevabı   1950'ler amfisi geniş-orta: öğretim üyesi kara tahtaya yürür, maskot soldan girer
//  4.00  Bilişsel uyumsuzluk   tahta orta-yakın: "BİLİŞSEL UYUMSUZLUK" tebeşirle yazılır
//  8.38  iki düşünce           amfi yan-geniş açı: üst boşlukta mini_diagram, altta öğretim üyesi + öğrenciler
// 12.98  Mesela:               soyut kafa içi: iki büyük düşünce balonu ("Her şeyimi..." / "Bu inanç...") çatışır + terazi
// 19.00  Bu gerilimden         terazi yakın-orta: önce sola ("inancı bırak"), sonra sağa ("gerçeği yorumla") devrilir
// 26.48  Bu gruptaki bazı      inanan adam işini/eşyalarını kutularla komşuya uzatır
// 33.34  Geri dönmek           inanan adam boş ellerle durur ("Hepsi boşunaydı.")
// 37.66  Üstelik yalnız        4 kişilik grup çemberi: "Haklıydık." diyerek birbirine baş sallar
// 43.84  Ve kendini ikna       çember açılı orta plan: başkalarını ikna jestleri
// 49.38  Tanıdık geldi mi?     maskot doğrudan kameraya (mascot_direct_question)
// 51.40  yatırımdan            maskot + modern-nötr jenerik düşen yatırım grafiği kartı
import * as THREE from 'three';
import { MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath } from '/engine/src/camera.js';
import { charScaleForFormat, camForFormat } from '/engine/src/aspect.js';
import { patternCameraMod } from '/engine/src/pattern_interrupts.js';
import {
  LOOKS,
  mat,
  disposeToon,
  disposeGroup,
  buildClosedRoom,
  buildLowChair,
  buildTable,
  addPendantLamp,
  walkApproach,
  createCharacter,
  shot,
  ramp,
  lerp,
  clamp01,
  win,
  lerpArm,
  nodAt,
} from './shared.js';

// Jenerik 1950'ler amfi öğretim üyesi (gerçek kişi benzerliği YOK), öğrenciler, komşu ve 4. grup üyesi
const CH5_LOOKS = {
  lecturer: {
    body: 'coat',
    cloth: '#587498',
    clothDark: '#3b506c',
    sleeve: '#587498',
    shirt: '#f4f6fa',
    bowtie: '#c95f48',
    buttons: '#2f4058',
    pocket: true,
    hose: '#34425c',
    hairStyle: 'short',
    hairColor: '#56473d',
    shoe: '#2a2a3c',
    height: 1.70,
    headW: 262,
    headH: 246,
    neutralShadow: true,
  },
  student1: {
    body: 'dress',
    cloth: '#6ca684',
    clothDark: '#47755a',
    bodice: '#5a9271',
    chemise: '#f5f2ea',
    sleeve: '#6ca684',
    hem: '#e8c06a',
    hairStyle: 'braid',
    hairColor: '#5b3e2e',
    ribbon: '#c95f48',
    lashes: true,
    blush: true,
    shoe: '#2a2638',
    height: 1.58,
    headW: 248,
    headH: 234,
    neutralShadow: true,
  },
  student2: {
    body: 'coat',
    cloth: '#7c6a5a',
    clothDark: '#54473c',
    sleeve: '#7c6a5a',
    shirt: '#eef2f6',
    tie: '#457fb8',
    hose: '#333d54',
    hairStyle: 'curly',
    hairColor: '#3f322a',
    glasses: '#2b2436',
    shoe: '#282638',
    height: 1.65,
    headW: 258,
    headH: 242,
    neutralShadow: true,
  },
  neighbor: {
    body: 'dress',
    cloth: '#c97856',
    clothDark: '#8e5138',
    bodice: '#b56848',
    chemise: '#f6f0e6',
    sleeve: '#c97856',
    hem: '#f0c86e',
    hairStyle: 'bun',
    hairColor: '#5c4636',
    lashes: true,
    blush: true,
    acc: ['scarf'],
    scarf: '#457fb8',
    shoe: '#2a2638',
    height: 1.61,
    headW: 252,
    headH: 238,
    neutralShadow: true,
  },
  believerWoman2: {
    body: 'dress',
    cloth: '#78629a',
    clothDark: '#52406e',
    bodice: '#685388',
    chemise: '#f5f0ea',
    sleeve: '#78629a',
    hem: '#e8b86a',
    hairStyle: 'pigtails',
    hairColor: '#48352c',
    ribbon: '#6ca684',
    lashes: true,
    blush: true,
    earring: '#f0c46c',
    shoe: '#2a2638',
    height: 1.60,
    headW: 250,
    headH: 236,
    neutralShadow: true,
  },
};

export const LOOK = {
  dorothy: LOOKS.dorothy,
  believerWoman: LOOKS.believerWoman,
  believerMan: LOOKS.believerMan,
  ...CH5_LOOKS,
};

let inst = null;

// Kelime zamanları (voice/ch05_words.json, bölüm-yerel sn)
const W = {
  festinger: 0.0, kavrama: 2.26, bilissel: 4.0, uyumsuzluk: 4.48,
  kafamizda: 6.64, catisan: 7.86, iki: 8.38, gerilim: 10.94,
  mesela: 12.98, herSeyimi: 13.48, buInanc: 15.80,
  gerilimden: 19.0, ikiYolu: 20.46, birakirsin: 22.20, yeniden: 23.70,
  gruptaki: 26.48, isini: 27.88, esyalarini: 29.10, baglarini: 30.86,
  geriDonmek: 33.34, bosunaydi: 34.0,
  ustelik: 37.66, yalniz: 38.16, birbirlerine: 39.52, hakliydik: 40.20,
  kendini: 43.84, baskalarini: 46.56,
  tanidik: 49.38, batan: 50.20, yatirimdan: 50.92, buSefer: 53.34, iste: 55.88,
};

// Canlı tebeşir tahtası: progress 0..1 ile "BİLİŞSEL UYUMSUZLUK" yazılır
function createLectureBoard() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 576;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  let lastP = -1;

  function update(p) {
    const step = Math.round(clamp01(p) * 32);
    if (step === lastP) return;
    lastP = step;
    const u = step / 32;

    g.fillStyle = '#275248';
    g.fillRect(0, 0, 1024, 576);
    g.strokeStyle = 'rgba(240,245,250,0.22)'; g.lineWidth = 6;
    g.strokeRect(22, 22, 980, 532);

    g.fillStyle = '#a8dec8';
    g.font = '800 40px "Segoe UI Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('SOSYAL PSİKOLOJİ', 512, 86);

    // Kademeli yazı maskesi (soldan sağa yazılıyor gibi)
    const u1 = clamp01(u * 2.0);
    const u2 = clamp01((u - 0.45) * 2.0);

    g.save();
    g.beginPath(); g.rect(60, 140, 904 * u1, 140); g.clip();
    g.fillStyle = '#ffffff';
    g.font = '900 98px "Segoe UI Black", sans-serif';
    g.fillText('BİLİŞSEL', 512, 212);
    g.restore();

    g.save();
    g.beginPath(); g.rect(40, 275, 944 * u2, 140); g.clip();
    g.fillStyle = '#ffd16e';
    g.font = '900 94px "Segoe UI Black", sans-serif';
    g.fillText('UYUMSUZLUK', 512, 344);
    g.restore();

    if (u2 > 0.7) {
      const ul = clamp01((u2 - 0.7) / 0.3);
      g.strokeStyle = '#c95f48'; g.lineWidth = 12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(170, 424); g.lineTo(170 + 684 * ul, 424); g.stroke();
      g.fillStyle = '#eef5fa';
      g.font = '800 44px "Segoe UI Black", sans-serif';
      g.fillText('İNANÇ  ↔  GERÇEK', 512, 488);
    }
    tex.needsUpdate = true;
  }
  update(0);
  return { tex, update };
}

// Düşünce balonu dokusu (kalın mürdüm kontur, büyük Türkçe yazı)
function makeThoughtBubbleTex(line1, line2, accentCol) {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 420;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 768, 420);
  // Bulut gövdesi
  g.fillStyle = '#f8fafc';
  g.strokeStyle = '#2a1a2c'; g.lineWidth = 14;
  g.beginPath(); g.roundRect(24, 24, 720, 326, 68); g.fill(); g.stroke();
  // Üst renk şeridi
  g.fillStyle = accentCol;
  g.beginPath(); g.roundRect(56, 48, 656, 22, 11); g.fill();
  // Alt düşünce halkaları
  g.fillStyle = '#f8fafc'; g.strokeStyle = '#2a1a2c'; g.lineWidth = 10;
  g.beginPath(); g.arc(384, 376, 22, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.arc(384, 408, 12, 0, Math.PI * 2); g.fill(); g.stroke();
  // Yazı
  g.fillStyle = '#242e48';
  g.font = '900 54px "Segoe UI Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(line1, 384, 154, 660);
  g.fillStyle = accentCol;
  g.font = '900 56px "Segoe UI Black", sans-serif';
  g.fillText(line2, 384, 246, 660);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// "HAKLIYDIK!" konuşma hapı dokusu
function makeQuotePillTex(text, bg = '#f4f8fc', border = '#457fb8') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 176;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 176);
  g.fillStyle = bg; g.strokeStyle = border; g.lineWidth = 10;
  g.beginPath(); g.roundRect(14, 14, 484, 120, 56); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(230, 134); g.lineTo(256, 168); g.lineTo(282, 134); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#24304c';
  g.font = '900 56px "Segoe UI Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 76, 440);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Modern-nötr jenerik yatırım grafiği (düşen çizgi + "BU SEFER OLACAK" umut oku, marka yok!)
function createStockChartCard() {
  const c = document.createElement('canvas');
  c.width = 960; c.height = 680;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  let lastKey = '';

  function update(dropP, hopeP) {
    const k = `${Math.round(clamp01(dropP) * 30)}|${Math.round(clamp01(hopeP) * 15)}`;
    if (k === lastKey) return;
    lastKey = k;
    const dp = clamp01(dropP), hp = clamp01(hopeP);

    g.fillStyle = '#f4f7fb';
    g.fillRect(0, 0, 960, 680);
    g.strokeStyle = '#34466b'; g.lineWidth = 14;
    g.strokeRect(16, 16, 928, 648);

    // Başlık
    g.fillStyle = '#34466b';
    g.fillRect(34, 34, 892, 102);
    g.fillStyle = '#ffffff';
    g.font = '900 54px "Segoe UI Black", sans-serif';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('YATIRIM GRAFİĞİ', 68, 86);
    g.fillStyle = '#f08b78';
    g.textAlign = 'right';
    g.fillText('▼ DÜŞÜŞ', 892, 86);

    // Izgara
    g.strokeStyle = '#d3dfec'; g.lineWidth = 3;
    for (let y = 190; y <= 550; y += 72) {
      g.beginPath(); g.moveTo(76, y); g.lineTo(884, y); g.stroke();
    }
    for (let x = 76; x <= 884; x += 134) {
      g.beginPath(); g.moveTo(x, 180); g.lineTo(x, 560); g.stroke();
    }

    // Düşen çizgi verisi (jenerik, marka yok)
    const pts = [
      [96, 224], [190, 250], [270, 232], [355, 310],
      [430, 294], [520, 398], [600, 382], [690, 492], [770, 536],
    ];
    const segs = pts.length - 1;
    const upto = dp * segs;
    g.strokeStyle = '#c95f48'; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    let ex = pts[0][0], ey = pts[0][1];
    for (let i = 0; i < segs; i++) {
      const f = clamp01(upto - i);
      if (f <= 0) break;
      ex = lerp(pts[i][0], pts[i + 1][0], f);
      ey = lerp(pts[i][1], pts[i + 1][1], f);
      g.lineTo(ex, ey);
    }
    g.stroke();
    // Son nokta dairesi
    g.fillStyle = '#c95f48';
    g.beginPath(); g.arc(ex, ey, 16, 0, Math.PI * 2); g.fill();

    // "BU SEFER OLACAK" kesikli umut oku (53.3 sn'de çıkar)
    if (hp > 0.02) {
      g.save();
      g.globalAlpha = hp;
      g.strokeStyle = '#457fb8'; g.lineWidth = 10; g.setLineDash([18, 14]);
      const hx = lerp(770, 868, hp), hy = lerp(536, 300, hp);
      g.beginPath(); g.moveTo(770, 536); g.lineTo(hx, hy); g.stroke();
      g.setLineDash([]);
      // Kutu etiketi
      g.fillStyle = '#457fb8';
      g.beginPath(); g.roundRect(450, 174, 420, 76, 20); g.fill();
      g.fillStyle = '#ffffff';
      g.font = '900 36px "Segoe UI Black", sans-serif';
      g.textAlign = 'center';
      g.fillText('“BU SEFER OLACAK!”', 660, 214, 390);
      g.restore();
    }

    // Alt açıklama
    g.fillStyle = '#536785';
    g.font = '800 32px "Segoe UI Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('KAYIP BÜYÜDÜKÇE VAZGEÇMEK ZORLAŞIR', 480, 614, 860);
    tex.needsUpdate = true;
  }
  update(0.15, 0);
  return { tex, update };
}

// 3B Terazi (taban + direk + dönen kol + iki asılı kefe, sıfır coplanar)
function buildBalanceScale(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  // Kaide
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.65), mat('#34466b'));
  ped.position.set(0, 0.36, 0); ped.castShadow = true; grp.add(ped);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.12, 18), mat('#e8b44c'));
  base.position.set(0, 0.78, 0); grp.add(base);
  // Direk
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.38, 12), mat('#e8b44c'));
  post.position.set(0, 1.48, 0); post.castShadow = true; grp.add(post);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), mat('#f4c86a'));
  finial.position.set(0, 2.22, 0); grp.add(finial);

  // Dönen terazi kolu
  const beamGrp = new THREE.Group();
  beamGrp.position.set(0, 2.12, 0);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.08), mat('#e8b44c'));
  beamGrp.add(arm);
  grp.add(beamGrp);

  // İki kefe (dik durmaları için kendi pivotlarına bağlı)
  const makePan = (sx, col) => {
    const pan = new THREE.Group();
    pan.position.set(sx, 0, 0);
    for (const dx of [-0.14, 0.14]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.66, 6), mat('#d4a84e'));
      rod.position.set(dx * 0.5, -0.33, 0);
      rod.rotation.z = dx > 0 ? 0.18 : -0.18;
      pan.add(rod);
    }
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.10, 20), mat(col));
    dish.position.set(0, -0.66, 0); dish.castShadow = true; pan.add(dish);
    beamGrp.add(pan);
    return pan;
  };
  const panL = makePan(-1.02, '#c95f48');
  const panR = makePan(1.02, '#457fb8');
  g.add(grp);
  return {
    grp,
    setTilt(angle) {
      beamGrp.rotation.z = angle;
      panL.rotation.z = -angle;
      panR.rotation.z = -angle;
    },
  };
}

// 3B Karton kutu (eşya dağıtma sahnesi, jenerik/markasız)
function buildBoxProp(g, { x = 0, y = 0, z = 0, s = 0.42, col = '#cfa470' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const box = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.82, s * 0.85), mat(col));
  box.position.y = s * 0.41; box.castShadow = true; box.receiveShadow = true; grp.add(box);
  const tape = new THREE.Mesh(new THREE.BoxGeometry(s + 0.015, 0.045, 0.09), mat('#e8d4ad'));
  tape.position.y = s * 0.82 + 0.024; grp.add(tape);
  g.add(grp);
  return grp;
}

export function setup(ctx, chMeta) {
  const { scene } = ctx;
  const g = new THREE.Group();
  scene.add(g);

  // Palet: pal_laboratuvar_gok (#457fb8, #c95f48, #6ca684, #f0f5fa, #34466b) — aydınlık 360° kapalı uzun salon
  buildClosedRoom(g, {
    w: 50, h: 6.8, d: 11.0,
    wall: '#dce9f6', sideWall: '#c6daf0', floor: '#b89e82', ceil: '#f0f5fa',
  });
  // Duvar süs bandı (tüm oda boyunca, z-fighting yok)
  const band1 = new THREE.Mesh(new THREE.BoxGeometry(49.2, 0.95, 0.05), mat('#457fb8'));
  band1.position.set(0, 0.50, -5.42); g.add(band1);
  const band2 = new THREE.Mesh(new THREE.BoxGeometry(49.2, 0.09, 0.06), mat('#c95f48'));
  band2.position.set(0, 1.04, -5.41); g.add(band2);

  // ------------------------------------------------ BÖLGE 1: 1950'LER AMFİ (x: -13.0)
  const lecX = -13.0;
  const board = createLectureBoard();
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.86, 0.09), mat('#6f4e37'));
  bFrame.position.set(lecX, 1.56, -5.36); g.add(bFrame);
  const bFace = new THREE.Mesh(new THREE.PlaneGeometry(3.06, 1.68), new THREE.MeshBasicMaterial({ map: board.tex }));
  bFace.position.set(lecX, 1.56, -5.29); g.add(bFace);
  // Kürsü masası (öğretim üyesinin sol-yanında)
  buildTable(g, { x: lecX - 2.15, z: -2.9, w: 1.15, h: 0.88, d: 0.68, topCol: '#9b6c48', legCol: '#34466b' });
  // İki öğrenci sırası / koltuğu (oturan öğrenciler koltuktan 6 cm önde)
  const STU_CHAIR_Z = -2.05;
  const STU_SEAT_Z = STU_CHAIR_Z + 0.33 + 0.06;
  buildLowChair(g, { x: lecX - 1.35, z: STU_CHAIR_Z, seatTop: 0.36, seatCol: '#457fb8', frameCol: '#34466b' });
  buildLowChair(g, { x: lecX + 1.35, z: STU_CHAIR_Z, seatTop: 0.36, seatCol: '#6ca684', frameCol: '#34466b' });
  addPendantLamp(g, lecX, 4.6, -2.0, { shadeCol: '#457fb8', cordLen: 2.2, col: '#fff0d0', intensity: 5.4 });

  // ------------------------------------------------ BÖLGE 2: SOYUT "KAFA İÇİ" (x: -3.5)
  const mindX = -3.5;
  // Zihin fon panosu (parlak gök-lacivert çerçeve, saf siyah yok)
  const mindBg = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.8, 0.10), mat('#34466b'));
  mindBg.position.set(mindX, 2.55, -5.34); g.add(mindBg);
  const mindRing = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.88, 48), new THREE.MeshBasicMaterial({ color: '#6ca684', side: THREE.DoubleSide }));
  mindRing.position.set(mindX, 2.35, -5.25); g.add(mindRing);
  const mindRing2 = new THREE.Mesh(new THREE.RingGeometry(2.35, 2.45, 48), new THREE.MeshBasicMaterial({ color: '#457fb8', side: THREE.DoubleSide }));
  mindRing2.position.set(mindX, 2.35, -5.24); g.add(mindRing2);
  addPendantLamp(g, mindX, 4.65, -1.8, { shadeCol: '#6ca684', cordLen: 2.15, col: '#e8f6ff', intensity: 5.6 });

  const scale3D = buildBalanceScale(g, mindX + 1.00, -2.25);
  // İki büyük çatışan düşünce balonu
  const bubLTex = makeThoughtBubbleTex('“HER ŞEYİMİ BU', 'İNANCA VERDİM.”', '#c95f48');
  const bubRTex = makeThoughtBubbleTex('“BU İNANÇ', 'YANLIŞ ÇIKTI.”', '#457fb8');
  const bubL = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.96), new THREE.MeshBasicMaterial({ map: bubLTex, transparent: true }));
  bubL.position.set(mindX - 1.22, 1.98, -2.85); bubL.layers.set(1); bubL.visible = false; g.add(bubL);
  const bubR = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.96), new THREE.MeshBasicMaterial({ map: bubRTex, transparent: true }));
  bubR.position.set(mindX + 1.22, 1.98, -2.85); bubR.layers.set(1); bubR.visible = false; g.add(bubR);
  // Çatışma şimşek/kıvılcım işareti (iki balonun ortasında)
  const sparkGrp = new THREE.Group();
  sparkGrp.position.set(mindX, 1.98, -2.75);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.02), new THREE.MeshBasicMaterial({ color: '#ffd16e' }));
    sp.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0);
    sp.rotation.z = a;
    sp.layers.set(1);
    sparkGrp.add(sp);
  }
  sparkGrp.visible = false;
  g.add(sparkGrp);

  // ------------------------------------------------ BÖLGE 3A: EŞYALARI DAĞITMA (x: +3.6)
  const boxX = 3.6;
  buildTable(g, { x: boxX - 1.75, z: -2.4, w: 1.25, h: 0.72, d: 0.72, topCol: '#9b6c48', legCol: '#34466b' });
  buildBoxProp(g, { x: boxX - 1.85, y: 0.72, z: -2.35, s: 0.44, col: '#cfa470' });
  buildBoxProp(g, { x: boxX - 1.55, y: 0.0, z: -1.75, s: 0.48, col: '#c49862' });
  buildBoxProp(g, { x: boxX + 1.95, y: 0.0, z: -2.1, s: 0.46, col: '#cfa470' });
  buildBoxProp(g, { x: boxX + 1.95, y: 0.41, z: -2.1, s: 0.38, col: '#d8b07e' });
  const carriedBox = buildBoxProp(g, { x: boxX, y: 0.78, z: -1.65, s: 0.42, col: '#d6a96e' });
  addPendantLamp(g, boxX, 4.5, -1.8, { shadeCol: '#c95f48', cordLen: 2.3, col: '#ffe8c4', intensity: 5.2 });

  // ------------------------------------------------ BÖLGE 3B: "HAKLIYDIK" ÇEMBERİ (x: +11.2)
  const circX = 11.2;
  const circRug = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.03, 36), mat('#6ca684'));
  circRug.position.set(circX, 0.015, -2.0); circRug.receiveShadow = true; g.add(circRug);
  addPendantLamp(g, circX, 4.5, -1.9, { shadeCol: '#6ca684', cordLen: 2.3, col: '#ffe8c0', intensity: 5.5 });
  const quoteTex = makeQuotePillTex('“HAKLIYDIK!”', '#f6f9fd', '#457fb8');
  const quotePills = [];
  for (let i = 0; i < 3; i++) {
    const pm = new THREE.MeshBasicMaterial({ map: quoteTex, transparent: true, opacity: 0, depthWrite: false });
    const pill = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.41), pm);
    pill.layers.set(1); pill.visible = false; g.add(pill);
    quotePills.push({ pill, pm });
  }

  // ------------------------------------------------ BÖLGE 4: YATIRIM KARTI + MASKOT (x: +18.6)
  const endX = 18.6;
  const chart = createStockChartCard();
  const chartGrp = new THREE.Group();
  chartGrp.position.set(endX + 1.18, 1.44, -2.25);
  const cFrame = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.64, 0.09), mat('#34466b'));
  cFrame.position.z = -0.05; chartGrp.add(cFrame);
  const cFace = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 1.50), new THREE.MeshBasicMaterial({ map: chart.tex }));
  cFace.position.z = 0.01; chartGrp.add(cFace);
  // Şövale ayakları (tabanı tam y = 0'da)
  for (const sx of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.46, 0.08), mat('#34466b'));
    leg.position.set(sx, -0.73, -0.06); chartGrp.add(leg);
  }
  g.add(chartGrp);
  addPendantLamp(g, endX + 0.3, 4.5, -1.6, { shadeCol: '#457fb8', cordLen: 2.3, col: '#fff2d8', intensity: 5.6 });

  // ------------------------------------------------ AYDINLATMA
  const hemi = new THREE.HemisphereLight('#dceeff', '#8c9cb8', 1.75);
  g.add(hemi);
  const key = new THREE.SpotLight('#ffebd0', 6.8, 34, Math.PI / 2.4, 0.46, 1);
  key.position.set(lecX + 1.0, 5.2, 3.0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  g.add(key);
  g.add(key.target);

  // ------------------------------------------------ KARAKTERLER
  const mascot = createCharacter(MASCOT_LOOK, scene);
  const lecturer = createCharacter(CH5_LOOKS.lecturer, scene);
  const stu1 = createCharacter(CH5_LOOKS.student1, scene);
  const stu2 = createCharacter(CH5_LOOKS.student2, scene);
  const believerM = createCharacter(LOOKS.believerMan, scene);
  const neighbor = createCharacter(CH5_LOOKS.neighbor, scene);
  const dorothy = createCharacter(LOOKS.dorothy, scene);
  const believerW = createCharacter(LOOKS.believerWoman, scene);
  const believerW2 = createCharacter(CH5_LOOKS.believerWoman2, scene);

  const mScale = charScaleForFormat(0.86, ctx);
  const pScale = charScaleForFormat(0.88, ctx);

  // ------------------------------------------------ KAMERA PLANLARI (yalnızca glide + creep, her sahne 8-20 sn)
  const shots = [
    // Sahne 1 (0.0 - 12.9 sn, 3 açı): 1950'ler amfisi + kara tahta
    shot(0.0,   [lecX - 0.35, 0.94, -2.5],  { d: 5.05, az: 3, y: 1.32, fov: 39, dur: 0.1, creep: 0.06, drift: 0.02 }),
    shot(4.00,  [lecX + 0.35, 1.00, -3.3],  { d: 4.95, az: -4, y: 1.32, fov: 39, dur: 1.3, creep: 0.06, drift: 0.02 }),
    shot(8.38,  [lecX + 0.05, 1.64, -2.6],  { d: 5.30, az: -7, y: 1.26, fov: 43, dur: 1.2, creep: 0.06, drift: 0.02 }),
    // Sahne 2 (12.9 - 26.4 sn, 2 açı): Soyut "kafa içi" — çatışan balonlar + terazi
    shot(12.98, [mindX, 1.22, -2.30],       { d: 4.85, az: 3, y: 1.38, fov: 41, dur: 1.3, creep: 0.06, drift: 0.02 }),
    shot(19.00, [mindX + 0.25, 1.20, -2.20],{ d: 4.65, az: -6, y: 1.38, fov: 40, dur: 1.3, creep: 0.07, drift: 0.02 }),
    // Sahne 3a (26.4 - 37.6 sn, 2 açı): İşini bırakmış, eşyalarını dağıtmış
    shot(26.48, [boxX + 0.10, 0.92, -1.75], { d: 4.45, az: 5, y: 1.28, fov: 37, dur: 1.3, creep: 0.06, drift: 0.03 }),
    shot(33.34, [boxX - 0.55, 0.88, -1.75], { d: 3.45, az: -8, y: 1.18, fov: 35, dur: 1.3, creep: 0.07, drift: 0.02 }),
    // Sahne 3b (37.6 - 49.3 sn, 2 açı): "Haklıydık" çemberi
    shot(37.66, [circX + 0.10, 1.14, -2.0], { d: 5.05, az: 0, y: 1.44, fov: 39, dur: 1.3, creep: 0.06, drift: 0.02 }),
    shot(43.84, [circX + 0.15, 0.96, -2.0], { d: 4.35, az: 11, y: 1.32, fov: 37, dur: 1.3, creep: 0.07, drift: 0.02 }),
    // Sahne 4 (49.3 - 58.63 sn, 2 açı): Maskot kameraya ("Tanıdık geldi mi?") + Yatırım grafiği kartı
    shot(49.38, [endX + 0.25, 0.96, -1.70], { d: 4.65, az: 1, y: 1.26, fov: 38, dur: 1.3, creep: 0.06, drift: 0.02 }),
    shot(51.40, [endX + 0.45, 0.98, -1.85], { d: 4.85, az: -4, y: 1.30, fov: 38, dur: 1.4, creep: 0.06, drift: 0.02 }),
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
      key.position.set(st.look.x + 1.0, 5.2, 3.0);
      key.target.position.set(st.look.x, 0, -2.0);
      key.target.updateMatrixWorld();

      const mouth = flap(ctx.env, tLocal);

      // ---------------- SAHNE 1: AMFİ + KARA TAHTA (0 - 13.0 sn)
      const writeU = ramp(tLocal, 2.8, 5.6);
      board.update(writeU);
      if (tLocal < 13.0) {
        const lw = walkApproach(tLocal, 0.0, 1.5, lecX - 2.0, lecX + 0.85, -3.35, -3.35);
        const writing = tLocal >= 2.6 && tLocal <= 5.8;
        lecturer.show();
        lecturer.place(lw.x, lw.y, lw.z, ctx.cam, [1, 1, 1], pScale, 0);
        lecturer.castFrom(key.position);
        lecturer.draw({
          legL: lw.walking ? lw.stepL : 0,
          legR: lw.walking ? lw.stepR : 0,
          armL: writing ? [36, -98 + Math.sin(tLocal * 12) * 8] : [14, -68],
          armR: writing ? [-14, -76] : [26, -62],
          propL: writing ? 'pen' : undefined,
          mouth: 0,
          blink: blinkAt(tLocal, 501, [2.2, 6.4, 10.5]),
          expr: writing ? 'focused' : 'smile',
          look: writing ? -0.6 : -0.15,
          lit: 1,
          shade: '#cdd4ec',
        });

        stu1.show();
        stu1.place(lecX - 1.35, 0.07, STU_SEAT_Z, ctx.cam, [1, 1, 1], pScale * 0.94, 0);
        stu1.castFrom(key.position);
        stu1.draw({
          seated: true,
          armL: [10, -72], armR: [-6, -84 + Math.sin(tLocal * 7) * 4],
          propL: 'clipboard', propR: 'pen',
          mouth: 0, blink: blinkAt(tLocal, 503, [3.0, 8.2]),
          expr: 'focused', look: 0.25, lit: 1, shade: '#d4cde0',
        });

        stu2.show();
        stu2.place(lecX + 1.35, 0.07, STU_SEAT_Z, ctx.cam, [1, 1, 1], pScale * 0.96, 0);
        stu2.castFrom(key.position);
        stu2.draw({
          seated: true,
          armL: [-14, -78], armR: [22, -104],
          mouth: 0, blink: blinkAt(tLocal, 507, [4.5, 9.8]),
          expr: tLocal > 4.4 ? 'surprised' : 'neutral', look: -0.35, lit: 1, shade: '#cdd4ec',
        });
      } else {
        lecturer.hide(); stu1.hide(); stu2.hide();
      }

      // ---------------- SAHNE 2: SOYUT "KAFA İÇİ" BALONLAR + TERAZİ (11.8 - 26.2 sn)
      const b1 = ramp(tLocal, W.herSeyimi - 0.2, W.herSeyimi + 0.55);
      const b2 = ramp(tLocal, W.buInanc - 0.2, W.buInanc + 0.55);
      const clash = b1 * b2 * (1 - ramp(tLocal, 24.8, 25.8));
      const wobble = clash * Math.sin(tLocal * 13) * 0.06;
      bubL.visible = b1 > 0.01 && tLocal < 26.8;
      bubR.visible = b2 > 0.01 && tLocal < 26.8;
      if (bubL.visible) {
        const sc = 0.2 + 0.8 * (1 - Math.pow(1 - b1, 3));
        bubL.scale.setScalar(sc);
        bubL.position.set(mindX - 1.22 + clash * 0.10 + wobble, 1.98, -2.85);
        bubL.rotation.z = -0.04 + wobble * 0.5;
      }
      if (bubR.visible) {
        const sc = 0.2 + 0.8 * (1 - Math.pow(1 - b2, 3));
        bubR.scale.setScalar(sc);
        bubR.position.set(mindX + 1.22 - clash * 0.10 - wobble, 1.98, -2.85);
        bubR.rotation.z = 0.04 - wobble * 0.5;
      }
      sparkGrp.visible = clash > 0.25 && tLocal < 26.2;
      if (sparkGrp.visible) {
        sparkGrp.rotation.z = tLocal * 2.2;
        sparkGrp.scale.setScalar(0.85 + Math.sin(tLocal * 18) * 0.2);
      }
      // Terazi eğimi: çatışmada sallanır -> 22.2 sola ("inancı bırak") -> 23.7 sağa ("gerçeği yeniden yorumla")
      const tipL = win(tLocal, W.birakirsin - 0.2, W.birakirsin + 0.45, W.yeniden - 0.2, W.yeniden + 0.25);
      const tipR = ramp(tLocal, W.yeniden - 0.1, W.yeniden + 0.65);
      const tensionOsc = Math.sin(tLocal * 5.2) * 0.12 * clash * (1 - tipL) * (1 - tipR);
      scale3D.setTilt(tensionOsc + tipL * 0.34 - tipR * 0.38);

      // ---------------- BELIEVER MAN (Sahne 2'de düşünen -> Sahne 3a'da kutu dağıtan -> Sahne 3b'de çember)
      if (tLocal >= 11.4 && tLocal < 25.0) {
        // Kafa içi sahnesinin altında sol-alt taraftan yürüyerek gelir (pop-in yok)
        const bmMind = walkApproach(tLocal, 11.4, 1.4, mindX - 3.6, mindX - 1.00, -1.95, -1.95);
        believerM.show();
        believerM.place(bmMind.x, bmMind.y, bmMind.z, ctx.cam, [1, 1, 1], pScale, 0);
        believerM.castFrom(key.position);
        const glance = b2 > 0.3 ? Math.sin(tLocal * 3.6) * 0.65 : -0.45;
        believerM.draw({
          legL: bmMind.walking ? bmMind.stepL : 0,
          legR: bmMind.walking ? bmMind.stepR : 0,
          armL: bmMind.walking ? [10, 8] : [24, -104 + Math.sin(tLocal * 4) * 6],
          armR: bmMind.walking ? [10, 8] : [24, -104 - Math.sin(tLocal * 4) * 6],
          mouth: 0, blink: blinkAt(tLocal, 511, [14.5, 19.2, 23.0]),
          expr: tLocal > 15.8 ? 'worried' : 'focused',
          look: glance, lookY: -0.45, sweat: clash * 0.9,
          lit: 1, shade: '#cdd4ec',
        });
      } else if (tLocal >= 25.0 && tLocal < 37.2) {
        // Sahne 3a: Kafa içi sahnesinden yürüyerek gelir -> kutuyu komşuya verir -> 33.3'te boş ellerle durur
        const bwEnter = walkApproach(tLocal, 25.0, 1.6, mindX - 0.6, boxX - 0.65, -1.75, -1.75);
        const handOut = ramp(tLocal, 27.6, 30.2);
        const dropStack = ramp(tLocal, 30.2, 31.8);
        const handCycle = win(tLocal, 27.4, 28.0, 32.0, 32.8);
        const slump = ramp(tLocal, W.geriDonmek - 0.2, W.bosunaydi + 0.2);
        believerM.show();
        believerM.place(bwEnter.x, bwEnter.y, bwEnter.z, ctx.cam, [1, 1, 1], pScale, 0);
        believerM.castFrom(key.position);
        believerM.draw({
          legL: bwEnter.walking ? bwEnter.stepL : 0,
          legR: bwEnter.walking ? bwEnter.stepR : 0,
          armL: bwEnter.walking ? [10, 8] : lerpArm([14, -56], [28, -74], handCycle * (1 - slump)),
          armR: bwEnter.walking ? [10, 8] : lerpArm([14, -52], [38, -68 + handOut * 14], handCycle * (1 - slump)),
          mouth: 0, blink: blinkAt(tLocal, 513, [28.4, 33.8]),
          expr: slump > 0.3 ? 'worried' : 'neutral',
          look: slump > 0.3 ? -0.1 : 0.5,
          lookY: slump * 0.45,
          tilt: slump * -7,
          bob: slump * 10,
          lit: 1, shade: '#cdd4ec',
        });
        // Komşu karakter yürüyerek gelir, kutuları alır ve 32.2'de sağa yürüyerek çıkar
        const nwIn = walkApproach(tLocal, 25.8, 1.4, boxX + 2.6, boxX + 0.90, -1.75, -1.75);
        const nwOut = walkApproach(tLocal, 32.1, 1.2, boxX + 0.90, boxX + 3.0, -1.75, -1.75);
        const nw = tLocal >= 32.1 ? nwOut : nwIn;
        if (tLocal < 33.3) {
          neighbor.show();
          neighbor.place(nw.x, nw.y, nw.z, ctx.cam, [1, 1, 1], pScale * 0.96, 0);
          neighbor.castFrom(key.position);
          neighbor.draw({
            legL: nw.walking ? nw.stepL : 0, legR: nw.walking ? nw.stepR : 0,
            armL: nw.walking ? [10, 8] : [32, -74],
            armR: nw.walking ? [10, 8] : [18, -64],
            mouth: 0, blink: blinkAt(tLocal, 517, [29.0]),
            expr: 'surprised', look: tLocal >= 32.1 ? 0.55 : -0.55, lit: 1, shade: '#d4cde0',
          });
        } else {
          neighbor.hide();
        }
        // El değiştiren kutu: önce inanan -> komşu -> sağdaki yığının üstüne iner (havada kaybolmaz)
        carriedBox.visible = tLocal >= 27.2;
        if (carriedBox.visible) {
          const cx = handOut < 1
            ? lerp(boxX - 0.18, boxX + 0.48, handOut)
            : lerp(boxX + 0.48, boxX + 1.95, dropStack);
          const cy = handOut < 1
            ? 0.72 + Math.sin(handOut * Math.PI) * 0.08
            : lerp(0.72, 0.72, dropStack) + Math.sin(dropStack * Math.PI) * 0.06;
          const cz = handOut < 1 ? -1.72 : lerp(-1.72, -2.10, dropStack);
          carriedBox.position.set(cx, cy, cz);
        }
      } else if (tLocal >= 37.2 && tLocal < 48.6) {
        neighbor.hide();
        carriedBox.visible = false;
        // Sahne 3b: "Haklıydık" çemberi (4 kişi birbirine bakıp coşkuyla baş sallar)
        const bmWalk = walkApproach(tLocal, 37.2, 1.0, circX + 2.2, circX + 0.45, -2.30, -2.30);
        const nodPhase = tLocal >= W.birbirlerine - 0.2 ? Math.sin(tLocal * 7.2) : 0;
        const nod1 = nodAt(tLocal, 40.2, 4, 2.2);
        believerM.show();
        believerM.place(bmWalk.x, bmWalk.y, bmWalk.z, ctx.cam, [1, 1, 1], pScale, 0);
        believerM.castFrom(key.position);
        believerM.draw({
          legL: bmWalk.walking ? bmWalk.stepL : 0,
          legR: bmWalk.walking ? bmWalk.stepR : 0,
          armL: bmWalk.walking ? [10, 8] : [26, -84 + nodPhase * 10],
          armR: bmWalk.walking ? [10, 8] : [22, -74 - nodPhase * 8],
          mouth: tLocal >= 40.2 && tLocal < 43.0 ? 0.3 + 0.4 * Math.abs(Math.sin(tLocal * 7)) : 0,
          blink: blinkAt(tLocal, 519, [39.5, 45.0]),
          expr: 'proud', look: -0.45,
          lookY: nod1.lookY || nodPhase * 0.25, bob: nod1.bob || nodPhase * 4,
          lit: 1, shade: '#cdd4ec',
        });
      } else {
        believerM.hide();
        neighbor.hide();
        carriedBox.visible = false;
      }

      // ---------------- ÇEMBERİN DİĞER 3 ÜYESİ (Dorothy, BelieverW, BelieverW2)
      if (tLocal >= 36.2 && tLocal < 49.0) {
        const active = ramp(tLocal, 39.4, 40.2);
        const nD = Math.sin(tLocal * 6.8 + 0.6) * active;
        const nW = Math.sin(tLocal * 7.4 + 1.5) * active;
        const nW2 = Math.sin(tLocal * 6.4 + 2.4) * active;

        dorothy.show();
        dorothy.place(circX - 1.40, 0, -1.75, ctx.cam, [1, 1, 1], pScale, 0);
        dorothy.castFrom(key.position);
        dorothy.draw({
          armL: [18, -78], armR: [34, -84 + nD * 14],
          mouth: tLocal >= 40.0 && tLocal < 46.5 ? 0.25 + 0.45 * Math.abs(Math.sin(tLocal * 6.5)) : 0,
          blink: blinkAt(tLocal, 521, [38.8, 44.2]),
          expr: 'proud', look: 0.55, lookY: nD * 0.35, bob: nD * 6,
          lit: 1, shade: '#d4cde0',
        });

        believerW.show();
        believerW.place(circX - 0.50, 0, -2.35, ctx.cam, [1, 1, 1], pScale * 0.98, 0);
        believerW.castFrom(key.position);
        believerW.draw({
          armL: [24, -86 + nW * 12], armR: [24, -86 - nW * 12],
          mouth: tLocal >= 40.5 && tLocal < 44.5 ? 0.3 + 0.4 * Math.abs(Math.sin(tLocal * 7.2 + 1)) : 0,
          blink: blinkAt(tLocal, 523, [40.0, 45.8]),
          expr: 'smile', look: 0.35, lookY: nW * 0.38, bob: nW * 6,
          lit: 1, shade: '#d4cde0',
        });

        believerW2.show();
        believerW2.place(circX + 1.35, 0, -1.75, ctx.cam, [1, 1, 1], pScale * 0.96, 0);
        believerW2.castFrom(key.position);
        believerW2.draw({
          armL: [32, -88 + nW2 * 14], armR: [16, -74],
          mouth: tLocal >= 41.0 && tLocal < 47.0 ? 0.25 + 0.4 * Math.abs(Math.sin(tLocal * 6.8 + 2)) : 0,
          blink: blinkAt(tLocal, 527, [39.2, 46.2]),
          expr: 'grin', look: -0.55, lookY: nW2 * 0.36, bob: nW2 * 6,
          lit: 1, shade: '#d4cde0',
        });

        // "HAKLIYDIK!" konuşma hapları (40.0-43.5 arası sağ-üst kartı örtmemek için sol/ortada başlar, sağdaki 43.6'da çıkar)
        const pillSpecs = [
          { x: circX - 1.40, y: 1.66, z: -1.75, t0: 40.0, t1: 43.2 },
          { x: circX - 0.50, y: 1.72, z: -2.35, t0: 41.0, t1: 44.4 },
          { x: circX + 0.55, y: 1.72, z: -2.30, t0: 43.6, t1: 46.6 },
        ];
        quotePills.forEach((qp, idx) => {
          const ps = pillSpecs[idx];
          const visK = win(tLocal, ps.t0, ps.t0 + 0.35, ps.t1, ps.t1 + 0.4);
          qp.pill.visible = visK > 0.02;
          if (!qp.pill.visible) return;
          qp.pill.position.set(ps.x, ps.y + Math.sin(tLocal * 4 + idx) * 0.04, ps.z + 0.15);
          qp.pill.quaternion.copy(ctx.cam.quaternion);
          qp.pill.scale.setScalar(0.75 + 0.25 * visK);
          qp.pm.opacity = visK;
        });
      } else {
        dorothy.hide(); believerW.hide(); believerW2.hide();
        quotePills.forEach((qp) => { qp.pill.visible = false; });
      }

      // ---------------- SAHNE 4: YATIRIM GRAFİĞİ KARTI (49.3 - 58.63 sn)
      chart.update(
        0.15 + 0.85 * ramp(tLocal, W.batan - 0.1, W.buSefer + 0.5),
        ramp(tLocal, W.buSefer - 0.1, W.buSefer + 0.65)
      );

      // ---------------- MASKOT (anlatıcı: amfi sol kenarda -> finalde kameraya doğrudan)
      const mg = talkGesture(tLocal, mouth, 505, [0, 3, 1, 5, 2]);
      if (tLocal < 3.6) {
        const mwIn = walkApproach(tLocal, 0.0, 1.2, lecX - 3.0, lecX - 2.10, -1.95, -1.95);
        const exitU = clamp01((tLocal - 2.3) / 1.0);
        const mx = tLocal >= 2.3 ? lerp(lecX - 2.10, lecX - 4.2, exitU * exitU * (3 - 2 * exitU)) : mwIn.x;
        const walking = mwIn.walking || (tLocal >= 2.3 && exitU > 0.02 && exitU < 0.98);
        const stPh = tLocal * 8.5;
        mascot.show();
        mascot.place(mx, walking ? Math.abs(Math.sin(stPh)) * 0.035 : 0, -1.95, ctx.cam, [1, 1, 1], mScale, 0);
        mascot.castFrom(key.position);
        mascot.draw({
          ...mg,
          legL: walking ? Math.sin(stPh) * 26 : 0,
          legR: walking ? -Math.sin(stPh) * 26 : 0,
          mouth, blink: blinkAt(tLocal, 505, [2.0]),
          expr: tLocal > 2.2 ? 'focused' : 'smile',
          look: tLocal >= 2.3 ? -0.5 : 0.4, lit: 1, shade: '#cdd4ec',
        });
      } else if (tLocal >= 47.6) {
        const mw = walkApproach(tLocal, 47.8, 1.3, endX - 2.3, endX - 0.10, -1.55, -1.55);
        const qOn = tLocal >= W.tanidik - 0.3 && tLocal < W.yatirimdan + 0.6;
        const endKnow = tLocal >= W.iste - 0.3;
        mascot.show();
        mascot.place(mw.x, mw.y, mw.z, ctx.cam, [1, 1, 1], mScale, 0);
        mascot.castFrom(key.position);
        mascot.draw({
          ...mg,
          legL: mw.walking ? mw.stepL : 0, legR: mw.walking ? mw.stepR : 0,
          mouth, blink: blinkAt(tLocal, 505, [49.1, 53.0, 56.2]),
          expr: qOn ? 'focused' : endKnow ? 'smug' : 'smile',
          brow: qOn ? 0.45 : 0,
          look: tLocal > 51.2 && tLocal < 55.2 ? 0.35 : 0.0,
          tilt: qOn ? 5 : 0,
          lit: 1, shade: '#cdd4ec',
        });
      } else {
        mascot.hide();
      }

      return {
        focus: 5.5,
        coc: 0,
        sat: 1.06,
        lift: [0.055, 0.055, 0.09],
        tint: [1, 1, 1],
        bloom: 0.22,
        vignette: 0.16,
      };
    },
    dispose() {
      disposeToon(mascot, scene);
      disposeToon(lecturer, scene);
      disposeToon(stu1, scene);
      disposeToon(stu2, scene);
      disposeToon(believerM, scene);
      disposeToon(neighbor, scene);
      disposeToon(dorothy, scene);
      disposeToon(believerW, scene);
      disposeToon(believerW2, scene);
      disposeGroup(g, scene);
    },
  };
}

export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
