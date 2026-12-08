// ch01.js — "kehanet-reel" bağımsız dikey Short (1080x1920, ~36.99 sn, kusursuz loop).
// 4 tam kapalı 3B oda (X = 0, 200, 400, 600), kelimeye sabitli 9 beat, whip pan + reverse whip-in,
// sıfır siyah boşluk, görünür ışık kaynakları, eklem animasyonu ve t=0 ↔ t=36.9 birebir loop.
import * as THREE from 'three';
import { MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath } from '/engine/src/camera.js';
import {
  LOOKS,
  mat,
  disposeToon,
  disposeGroup,
  buildClosedRoom,
  buildSofa,
  buildChair,
  buildTable,
  buildRug,
  addFloorLamp,
  makeNightWindowTex,
  makeCalendarTex,
  createClarionBoard,
  makeMessageCardTex,
  createCharacter,
  clamp01,
  lerp,
  smooth01,
  ramp,
} from '/stories/kehanet-pilot/chapters/shared.js';
import {
  makeWordLookup,
  win,
  lerpArm,
  writingArms,
  makeLiveClock,
  makeBlankBoardTex,
  makeGlowTex,
  addWallDado,
  makeMorningWindowTex,
  makeNewspaperTex,
  buildRotaryPhone,
  buildNewspaperStack,
  buildBalanceScale,
  drawConceptBadge,
  applyVerticalCam,
} from './helpers.js';

export const LOOK = {
  dorothy: LOOKS.dorothy,
  believerWoman: LOOKS.believerWoman,
  believerMan: LOOKS.believerMan,
};

const SET0_X = 0;    // Bekleme Odası (Beat 1, 4, 5, 6, 9)
const SET1_X = 200;  // 1954 Chicago Oturma Odası (Beat 2, 3)
const SET2_X = 400;  // Ertesi Sabah Telefon / Basın Odası (Beat 7)
const SET3_X = 600;  // Psikoloji Stüdyosu / Terazi (Beat 8)

// Beat 1 (t=0.0) ve Beat 9 (t=36.9) için BİREBİR başlangıç/bitiş kamerası
const FRAME0_CAM = {
  pos: [-0.02, 1.54, 4.10],
  look: [-0.02, 1.50, -1.0],
  fov: 52,
};

// Kelime zamanlarından ses efektlerini (CUES) üretir — story.js setup() çağırır
export function buildCues(words = []) {
  const { W, Wend } = makeWordLookup(words);
  const tChime1 = W('gelmedi');
  const t1954 = W('1954');
  const tBuyuk = W('büyük');
  const tUcan = W('uçan');
  const tGece2 = W('gece', 1);
  const tDaire2 = W('daire', 1);
  const tSaat4 = W('Saat');
  const tKalemi = W('kalemi');
  const tMesaj = W('mesaj');
  const tErtesi = W('Ertesi');
  const tGazete = W('gazeteleri');
  const tPsikolog = W('Psikolog');
  const tBilissel = W('bilişsel');
  const tGercegi = W('gerçeği');
  const tTipki = W('Tıpkı');

  const r2 = (x) => Number(Math.max(0, x).toFixed(2));
  return [
    // Beat 1: yavaş saat 00:00'ı çalar
    { t: r2(tChime1), type: 'lock', dur: 0.7 },
    // Beat 2: oturma odasına whip pan
    { t: r2(t1954 - 0.38), type: 'whoosh', dur: 0.48 },
    // Beat 3: sel dalgası yükselir + uçan daire parıltısı
    { t: r2(tBuyuk), type: 'rise', dur: r2(tUcan - tBuyuk) },
    { t: r2(tUcan), type: 'shimmer', dur: 1.6 },
    // Beat 4: bekleme odasına whip pan + Saat 2 00:00 çalışı
    { t: r2(tGece2 - 0.36), type: 'whoosh', dur: 0.48 },
    { t: r2(tDaire2), type: 'lock', dur: 0.75 },
    // Beat 5: saat dörtte sessizlik / ağlama vurgusu
    { t: r2(tSaat4), type: 'cut', dur: 0.35 },
    // Beat 6: kalem kâğıtta + 04:45 mesaj panosu ışıkla açılır
    { t: r2(tKalemi), type: 'pen', dur: r2(tMesaj - tKalemi) },
    { t: r2(tMesaj), type: 'shimmer', dur: 2.1 },
    // Beat 7: sabah odasına whip pan + çevirmeli telefon zili (çift çalış)
    { t: r2(tErtesi - 0.36), type: 'whoosh', dur: 0.48 },
    { t: r2(tErtesi + 0.25), type: 'lock', dur: 0.45 },
    { t: r2(tGazete + 0.15), type: 'lock', dur: 0.45 },
    // Beat 8: psikoloji stüdyosuna whip + kavram vurgusu + terazi ağır basar
    { t: r2(tPsikolog - 0.36), type: 'whoosh', dur: 0.48 },
    { t: r2(tBilissel), type: 'boom', dur: 0.9 },
    { t: r2(tGercegi), type: 'boom', dur: 0.85 },
    // Beat 9: bekleme odasına dönüş whip (loop)
    { t: r2(tTipki - 0.12), type: 'whoosh', dur: 0.48 },
  ].sort((a, b) => a.t - b.t);
}


// Whip pan sırasında kamera yan duvara döner: yan duvarlar boş kalmasın diye dekor
function addSideDecor(g, w, cols) {
  const [frameCol, artCol, shelfCol] = cols;
  for (const sx of [-1, 1]) {
    const x = sx * (w / 2 - 0.05);
    for (const [z, pw, ph, py] of [[-3.3, 1.5, 1.1, 2.0], [-1.7, 1.3, 1.6, 1.9], [-0.1, 1.5, 1.1, 2.0]]) {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.04, ph + 0.16, pw + 0.16), mat(frameCol));
      fr.position.set(x - sx * 0.01, py, z);
      g.add(fr);
      const art = new THREE.Mesh(new THREE.BoxGeometry(0.03, ph, pw), mat(artCol));
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, ph * 0.5, pw * 0.7), mat('#f2e2b8'));
      stripe.position.set(x - sx * 0.075, py, z);
      g.add(stripe);
      art.position.set(x - sx * 0.05, py, z);
      g.add(art);
    }
    // alçak raf + kitaplar
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 3.2), mat(shelfCol));
    shelf.position.set(x - sx * 0.28, 0.45, -2.5);
    g.add(shelf);
    const cs = ['#d8736c', '#e8c06c', '#6fa8d8', '#8fc88f'];
    for (let i = 0; i < 8; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3 + (i % 3) * 0.06, 0.26), mat(cs[i % 4]));
      b.position.set(x - sx * 0.28, 0.9 + 0.17, -3.8 + i * 0.4);
      g.add(b);
    }
  }
}

let inst = null;

export function setup(ctx) {
  const { scene } = ctx;
  const { W, Wend } = makeWordLookup(ctx.words || []);

  // Tüm kesme, kamera ve animasyon anları words.json kelimelerine sabitli
  const T = {
    chime1: W('gelmedi'),
    zafer: W('zafer'),
    y1954: W('1954'),
    dorothy1: W('Dorothy'),
    buyuk: W('büyük'),
    sel: W('sel'),
    ucan: W('uçan'),
    kurtaracaktiEnd: Wend('kurtaracaktı'),
    gece2: W('gece', 1),
    daire2: W('daire', 1),
    gelmedi2End: Wend('gelmedi', 1),
    saat4: W('Saat'),
    agla: W('ağlıyordu'),
    ama: W('Ama'),
    t0445: W("04.45'te"),
    kalemi: W('kalemi'),
    yeni: W('yeni'),
    mesaj: W('mesaj'),
    isigi: W('ışığı'),
    ertesi: W('Ertesi'),
    aradilar: W('aradılar'),
    psikolog: W('Psikolog'),
    festinger: W('Festinger'),
    bilissel: W('bilişsel'),
    gercek: W('Gerçek'),
    catisinca: W('çatışınca'),
    inanci: W('inancı'),
    gercegi: W('gerçeği'),
    egerizEnd: Wend('eğeriz'),
    tipki: W('Tıpkı'),
    gibiEnd: Wend('gibi'),
  };

  // ================================================================
  // SET 0 (X = 0): BEKLEME ODASI (Beat 1, 4, 5, 6, 9)
  // ================================================================
  const set0 = new THREE.Group();
  set0.position.x = SET0_X;
  scene.add(set0);

  buildClosedRoom(set0, {
    w: 13.5, h: 5.6, d: 9.0,
    wall: '#7b64a4', sideWall: '#8d75b2', floor: '#b09282', ceil: '#ece4f7',
  });
  addWallDado(set0, { w: 13.5, d: 9.0, y: 1.05, col: '#5a487c', trimCol: '#e4be72' });
  buildRug(set0, { x: 0, z: -1.0, w: 3.4, d: 2.3, col: '#a85258', edge: '#ecc072' });

  // İki canlı duvar saati (Saat 1 sol, Saat 2 sağ — ikisi de kadrajda bütün!)
  const clkOffsetX = 0.56;
  const clkY = 2.52;
  const clkSize = 0.84;
  const clocks = [];
  for (const [sx, lbl] of [[-clkOffsetX, 'SAAT 1'], [clkOffsetX, 'SAAT 2']]) {
    const grp = new THREE.Group();
    grp.position.set(sx, clkY, -4.40);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(clkSize + 0.14, clkSize + 0.14, 0.08), mat('#322e4f'));
    frame.position.z = -0.04;
    grp.add(frame);
    const live = makeLiveClock(lbl);
    const faceMat = new THREE.MeshBasicMaterial({ map: live.tex });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(clkSize, clkSize), faceMat);
    face.position.z = 0.025;
    grp.add(face);
    set0.add(grp);
    clocks.push({ grp, live, faceMat });
  }

  // Saat 2 çalış halkaları (genişleyen altın dalga)
  const chimeRings = [];
  for (let i = 0; i < 3; i++) {
    const rm = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(2.3, 1.75, 0.65),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(clkSize * 0.54, clkSize * 0.60, 48), rm);
    ring.position.set(clkOffsetX, clkY, -4.32);
    ring.layers.set(1);
    ring.visible = false;
    set0.add(ring);
    chimeRings.push({ ring, rm });
  }

  // 04:45 Mesaj Panosu (saatlerin üstünde; t=0 ve t=36.9'da boş/sönük)
  const msgW = 1.54, msgH = 0.80, msgY = 3.48;
  const msgFrame = new THREE.Mesh(new THREE.BoxGeometry(msgW, msgH, 0.07), mat('#4b3c68'));
  msgFrame.position.set(0, msgY, -4.43);
  set0.add(msgFrame);
  const blankFace = new THREE.Mesh(
    new THREE.PlaneGeometry(msgW - 0.12, msgH - 0.10),
    new THREE.MeshBasicMaterial({ map: makeBlankBoardTex() })
  );
  blankFace.position.set(0, msgY, -4.385);
  set0.add(blankFace);
  const msgMat = new THREE.MeshBasicMaterial({ map: makeMessageCardTex(), transparent: true, opacity: 0 });
  const msgFace = new THREE.Mesh(new THREE.PlaneGeometry(msgW - 0.12, msgH - 0.10), msgMat);
  msgFace.position.set(0, msgY, -4.355);
  msgFace.visible = false;
  set0.add(msgFace);
  const msgHaloMat = new THREE.MeshBasicMaterial({
    map: makeGlowTex(255, 214, 120),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const msgHalo = new THREE.Mesh(new THREE.PlaneGeometry(msgW * 2.1, msgH * 2.6), msgHaloMat);
  msgHalo.position.set(0, msgY, -4.33);
  msgHalo.layers.set(1);
  msgHalo.visible = false;
  set0.add(msgHalo);

  // Mobilyalar (sıfır coplanar): sandalye + sehpa + çıkarılmış metal eşyalar
  buildChair(set0, { x: 0.74, z: -1.44, rotY: -0.18, seatCol: '#8f3a4d', frameCol: '#383258' });
  buildTable(set0, { x: 0.0, z: -1.35, w: 0.72, h: 0.52, d: 0.54, topCol: '#a68278', legCol: '#322e4f' });
  const trayY = 0.535;
  const addMetal = (geo, col, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(geo, mat(col));
    m.position.set(x, y, -1.35 + z);
    m.rotation.y = ry;
    m.castShadow = true;
    set0.add(m);
    return m;
  };
  addMetal(new THREE.BoxGeometry(0.36, 0.022, 0.24), '#c4d0e4', 0, trayY, 0);
  addMetal(new THREE.CylinderGeometry(0.052, 0.052, 0.018, 18), '#e8c06c', -0.10, trayY + 0.02, 0.02);
  addMetal(new THREE.TorusGeometry(0.028, 0.008, 8, 16), '#b8c8de', 0.10, trayY + 0.018, -0.03).rotation.x = Math.PI / 2;
  addMetal(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 14), '#f0c265', 0.01, trayY + 0.016, 0.05);

  // Aydınlatma Set 0: görünür tavan lambası (kameradan uzak z=-1.65, y=4.15) + köşe lambası + gölge spotu
  // tavan lambası kadraj dışında kalsın: yalnızca ışığı (görünmez) tutuyoruz; köşe lambası kadraj dışında
  { const pl0 = new THREE.PointLight('#ffe0a8', 5.4, 16, 1); pl0.position.set(0, 3.86, -1.65); set0.add(pl0); }
  addFloorLamp(set0, -3.85, -3.45, { h: 1.55, shadeCol: '#f2b866', col: '#ffd896', intensity: 3.0 });
  const hemi0 = new THREE.HemisphereLight('#c8dcff', '#7c6a98', 1.48);
  set0.add(hemi0);
  const fill0 = new THREE.PointLight('#e2d8ff', 2.8, 14, 1);
  fill0.position.set(0, 2.75, -2.4);
  set0.add(fill0);
  const msgLight = new THREE.PointLight('#ffd478', 0.0, 10, 1);
  msgLight.position.set(0, 3.2, -3.2);
  set0.add(msgLight);
  const key0 = new THREE.SpotLight('#ffe2ae', 6.8, 28, Math.PI / 2.6, 0.45, 1);
  key0.position.set(-1.3, 4.7, 2.5);
  key0.target.position.set(0, 0.8, -1.2);
  key0.castShadow = true;
  key0.shadow.mapSize.set(1024, 1024);
  set0.add(key0);
  set0.add(key0.target);

  addSideDecor(set0, 13.5, ['#e4be72', '#5a487c', '#6a4a82']);

  // Set 0 gözyaşları (Beat 5 — Dorothy ağlarken)
  const tears = [];
  for (let i = 0; i < 4; i++) {
    const tm = new THREE.MeshBasicMaterial({ color: '#a8dcff', transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.015, 12), tm);
    mesh.scale.set(1, 1.75, 1);
    mesh.layers.set(1);
    mesh.visible = false;
    scene.add(mesh);
    tears.push({ mesh, tm, side: i % 2 ? 1 : -1, off: i < 2 ? 0 : 0.5 });
  }

  // ================================================================
  // SET 1 (X = 200): 1954 CHICAGO OTURMA ODASI (Beat 2, 3)
  // ================================================================
  const set1 = new THREE.Group();
  set1.position.x = SET1_X;
  scene.add(set1);

  buildClosedRoom(set1, {
    w: 13.8, h: 5.6, d: 9.2,
    wall: '#7088ca', sideWall: '#8197d6', floor: '#bc966e', ceil: '#e6eefb',
  });
  addWallDado(set1, { w: 13.8, d: 9.2, y: 1.0, col: '#4f629a', trimCol: '#e4be72' });
  buildRug(set1, { x: -0.05, z: -1.1, w: 3.6, d: 2.4, col: '#b8645c', edge: '#f0c27a' });
  buildSofa(set1, { x: -0.05, z: -1.85, fabric: '#7692d2', trim: '#5870b4', wood: '#7a5640', seatTop: 0.36 });
  buildTable(set1, { x: 2.15, z: -0.65, w: 0.85, h: 0.48, d: 0.50, topCol: '#b8844e', legCol: '#3c4a78' });

  // Büyük Takvim "21 ARALIK 1954" (sol) + Chicago Gece Penceresi (sağ) — ikisi yan yana kadrajda
  const calSize = 1.08, calX = -0.64, calY = 2.48;
  const calFrame = new THREE.Mesh(new THREE.BoxGeometry(calSize + 0.12, calSize + 0.12, 0.06), mat('#6a4654'));
  calFrame.position.set(calX, calY, -4.46);
  set1.add(calFrame);
  const calFace = new THREE.Mesh(
    new THREE.PlaneGeometry(calSize, calSize),
    new THREE.MeshBasicMaterial({ map: makeCalendarTex() })
  );
  calFace.position.set(calX, calY, -4.40);
  set1.add(calFace);

  const winW = 1.32, winH = 1.48, winX = 0.68, winY = 2.48;
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.16, winH + 0.16, 0.08), mat('#5d4e74'));
  winFrame.position.set(winX, winY, -4.46);
  set1.add(winFrame);
  const winPane = new THREE.Mesh(
    new THREE.PlaneGeometry(winW, winH),
    new THREE.MeshBasicMaterial({ map: makeNightWindowTex() })
  );
  winPane.position.set(winX, winY, -4.40);
  set1.add(winPane);

  addSideDecor(set1, 13.8, ['#e4be72', '#4f629a', '#5a4a6a']);

  // Clarion Panosu (sol tarafta ayrı açı — sel dalgası + uçan daire animasyonu)
  const brdW = 2.24, brdH = 1.26, brdX = -3.60, brdY = 2.24;
  const brdFrame = new THREE.Mesh(new THREE.BoxGeometry(brdW + 0.16, brdH + 0.16, 0.08), mat('#44558c'));
  brdFrame.position.set(brdX, brdY, -4.46);
  set1.add(brdFrame);
  const clarionBoard = createClarionBoard();
  const brdFace = new THREE.Mesh(
    new THREE.PlaneGeometry(brdW, brdH),
    new THREE.MeshBasicMaterial({ map: clarionBoard.tex })
  );
  brdFace.position.set(brdX, brdY, -4.39);
  set1.add(brdFace);

  // Aydınlatma Set 1: tavan ve köşe lambaları kadraj dışında kalsın + pencereden soğuk mavi gece ışığı
  { const pl1 = new THREE.PointLight('#ffe1a4', 5.8, 16, 1); pl1.position.set(0, 3.85, -1.2); set1.add(pl1); }
  addFloorLamp(set1, 3.20, -3.2, { h: 1.52, shadeCol: '#f2b866', col: '#ffd896', intensity: 3.4 });
  addFloorLamp(set1, -5.60, -3.3, { h: 1.52, shadeCol: '#f2b866', col: '#ffd896', intensity: 3.2 });
  const hemi1 = new THREE.HemisphereLight('#cde0ff', '#8692be', 1.65);
  set1.add(hemi1);
  const nightRim1 = new THREE.PointLight('#84a6f8', 3.0, 12, 1);
  nightRim1.position.set(winX, 2.7, -3.0);
  set1.add(nightRim1);
  const key1 = new THREE.SpotLight('#ffe4ad', 6.8, 28, Math.PI / 2.6, 0.45, 1);
  key1.position.set(-1.5, 4.7, 2.5);
  key1.target.position.set(0, 0.8, -1.5);
  key1.castShadow = true;
  key1.shadow.mapSize.set(1024, 1024);
  set1.add(key1);
  set1.add(key1.target);

  // ================================================================
  // SET 2 (X = 400): ERTESİ SABAH — TELEFON & GAZETE ODASI (Beat 7)
  // ================================================================
  const set2 = new THREE.Group();
  set2.position.x = SET2_X;
  scene.add(set2);

  buildClosedRoom(set2, {
    w: 13.5, h: 5.6, d: 9.0,
    wall: '#8ec4b8', sideWall: '#a0cfc4', floor: '#c8a67c', ceil: '#f2f7f4',
  });
  addWallDado(set2, { w: 13.5, d: 9.0, y: 1.0, col: '#639b92', trimCol: '#f0d286' });
  buildRug(set2, { x: 0, z: -1.35, w: 3.6, d: 2.2, col: '#c97c5d', edge: '#f5dca0' });

  addSideDecor(set2, 13.5, ['#f0d286', '#639b92', '#7a6a4e']);

  // Sabah Güneşli Pencere (sağ) + Jenerik Gazete Panosu (sol) — ikisi de kadrajda bütün!
  const mWinW = 1.48, mWinH = 1.52, mWinX = 0.42, mWinY = 2.66;
  const mWinFrame = new THREE.Mesh(new THREE.BoxGeometry(mWinW + 0.16, mWinH + 0.16, 0.08), mat('#5e7286'));
  mWinFrame.position.set(mWinX, mWinY, -4.46);
  set2.add(mWinFrame);
  const mWinPane = new THREE.Mesh(
    new THREE.PlaneGeometry(mWinW, mWinH),
    new THREE.MeshBasicMaterial({ map: makeMorningWindowTex() })
  );
  mWinPane.position.set(mWinX, mWinY, -4.40);
  set2.add(mWinPane);

  // Jenerik gazete manşet panosu (markasız, pencerenin solunda tam kadrajda)
  const pressFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.84, 0.06), mat('#4b5c74'));
  pressFrame.position.set(-0.98, 2.58, -4.46);
  set2.add(pressFrame);
  const pressFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.94, 0.72),
    new THREE.MeshBasicMaterial({ map: makeNewspaperTex('DÜNYA KURTULDU!', 'GÜNLÜK HABER') })
  );
  pressFace.position.set(-0.98, 2.58, -4.40);
  set2.add(pressFace);

  // Uzun basın masası + 2 çevirmeli telefon + 2 jenerik gazete yığını
  buildTable(set2, { x: 0, z: -1.30, w: 2.30, h: 0.72, d: 0.72, topCol: '#b68356', legCol: '#455b70' });
  const phoneL = buildRotaryPhone(set2, { x: -0.52, y: 0.72, z: -1.14, rotY: 0.22, bodyCol: '#2e385c' });
  const phoneR = buildRotaryPhone(set2, { x: 0.52, y: 0.72, z: -1.14, rotY: -0.22, bodyCol: '#8f3f4c' });
  buildNewspaperStack(set2, { x: 0.0, y: 0.72, z: -1.24, rotY: 0.08, count: 5, headline: 'DÜNYA KURTULDU!', masthead: 'SABAH BÜLTENİ' });
  buildNewspaperStack(set2, { x: -0.94, y: 0.72, z: -1.36, rotY: -0.24, count: 4, headline: 'GECE YARISI MESAJI', masthead: 'GÜNLÜK HABER' });

  // Aydınlatma Set 2: parlak sabah güneşi + kadraj dışı tavan ışığı
  { const pl2 = new THREE.PointLight('#fff2cc', 4.8, 16, 1); pl2.position.set(0, 3.90, -1.35); set2.add(pl2); }
  const hemi2 = new THREE.HemisphereLight('#eef8ff', '#a8b89e', 1.75);
  set2.add(hemi2);
  const sunFill2 = new THREE.PointLight('#fff0c4', 4.0, 16, 1);
  sunFill2.position.set(0.4, 3.0, -2.5);
  set2.add(sunFill2);
  const key2 = new THREE.SpotLight('#fff0c8', 6.8, 28, Math.PI / 2.5, 0.45, 1);
  key2.position.set(1.5, 4.8, 2.4);
  key2.target.position.set(0, 0.8, -1.5);
  key2.castShadow = true;
  key2.shadow.mapSize.set(1024, 1024);
  set2.add(key2);
  set2.add(key2.target);

  // ================================================================
  // SET 3 (X = 600): PSİKOLOJİ STÜDYOSU — MASKOT + TERAZİ (Beat 8)
  // ================================================================
  const set3 = new THREE.Group();
  set3.position.x = SET3_X;
  scene.add(set3);

  buildClosedRoom(set3, {
    w: 13.5, h: 5.6, d: 9.0,
    wall: '#526ca8', sideWall: '#637db8', floor: '#a0adc8', ceil: '#e6eefb',
  });
  addWallDado(set3, { w: 13.5, d: 9.0, y: 1.0, col: '#3a4f84', trimCol: '#f0c46c' });
  buildRug(set3, { x: 0, z: -1.0, w: 3.6, d: 2.4, col: '#4a5c90', edge: '#f0c46c' });

  // Arka duvarda dekoratif çerçeveli paneller (boş duvar olmasın; duvardan 4 cm önde, tam kadrajda)
  for (const px of [-0.66, 0.66]) {
    const pan = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.48, 0.04), mat('#435b94'));
    pan.position.set(px, 2.55, -4.44);
    set3.add(pan);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.56, 0.025), mat('#d9b66a'));
    rim.position.set(px, 2.55, -4.47);
    set3.add(rim);
  }

  addSideDecor(set3, 13.5, ['#f0c46c', '#3a4f84', '#4a4a6a']);

  // Terazi kaidesi (masa) + 3B İNANÇ / KANIT terazisi (iki kefe de tam kadrajda!)
  buildTable(set3, { x: 0.42, z: -1.12, w: 0.86, h: 0.74, d: 0.64, topCol: '#8b6548', legCol: '#313d63' });
  const scale3d = buildBalanceScale(set3, { x: 0.42, y: 0.74, z: -1.12, scale: 0.64 });

  // Aydınlatma Set 3: kadraj dışı sıcak tavan/köşe ışığı + akademik soğuk mavi dolgu + gölge spotu
  { const pl3 = new THREE.PointLight('#ffe4ad', 5.8, 16, 1); pl3.position.set(0, 3.85, -1.1); set3.add(pl3); }
  addFloorLamp(set3, -3.8, -3.2, { h: 1.55, shadeCol: '#f0c265', col: '#ffdc9a', intensity: 3.2 });
  const hemi3 = new THREE.HemisphereLight('#d4e4ff', '#7484b4', 1.6);
  set3.add(hemi3);
  const fill3 = new THREE.PointLight('#d8e6ff', 3.0, 14, 1);
  fill3.position.set(0.3, 2.6, -2.5);
  set3.add(fill3);
  const key3 = new THREE.SpotLight('#ffe5b0', 6.8, 28, Math.PI / 2.6, 0.45, 1);
  key3.position.set(-1.4, 4.7, 2.5);
  key3.target.position.set(0, 0.8, -1.0);
  key3.castShadow = true;
  key3.shadow.mapSize.set(1024, 1024);
  set3.add(key3);
  set3.add(key3.target);

  // ================================================================
  // KARAKTERLER (her sette yalnızca görünür olanlar aktif)
  // ================================================================
  const dorothy = createCharacter(LOOKS.dorothy, scene);
  const believerW = createCharacter(LOOKS.believerWoman, scene);
  const believerM = createCharacter(LOOKS.believerMan, scene);
  const mascot = createCharacter(MASCOT_LOOK, scene);

  // ================================================================
  // KAMERA YOLU (9 Beat, her 3–4 sn'de yeni mekan veya yeni açı, t=0 === t=36.9)
  // ================================================================
  const whipDur = 0.48;
  const loopArriveT = Math.min(35.62, T.tipki + 0.38);
  const loopEndT = 36.90;

  const camKeys = [
    // Beat 1a (0.00): Frame-0 başlangıç (t=0'da tam FRAME0_CAM; K1 t0=0.00 ile hemen push-in başlar!)
    { t: 0.00, pos: [...FRAME0_CAM.pos], look: [...FRAME0_CAM.look], fov: FRAME0_CAM.fov, creep: 0.12, drift: 0.03 },
    // Beat 1b (zafer): hızlı push-in grup + çalan saate (tüm 3 karakter kadrajda tam!)
    { t: T.zafer, pos: [0.02, 1.54, 3.65], look: [0.02, 1.54, -1.0], fov: 50, move: 'glide', dur: T.zafer, creep: 0.12, drift: 0.02 },

    // Beat 2a (1954): Whip pan -> Oturma Odası (Takvim + Chicago Gece Penceresi + Dorothy + Kanepe bütün!)
    { t: T.y1954, pos: [SET1_X + 0.02, 1.54, 4.05], look: [SET1_X - 0.02, 1.48, -1.5], fov: 51, move: 'whip', dur: whipDur, creep: 0.10, drift: 0.02 },
    // Beat 2b (Dorothy): Takvim + kanepe + Dorothy açı değişimi (hiçbir kenardan kesilmez)
    { t: T.dorothy1, pos: [SET1_X - 0.12, 1.48, 3.85], look: [SET1_X - 0.04, 1.46, -1.6], fov: 51, move: 'glide', dur: 1.25, creep: 0.08, drift: -0.02 },

    // Beat 3a (büyük): Clarion Panosu (yükselen sel dalgası, tam çerçeve)
    { t: T.buyuk, pos: [SET1_X - 3.60, 2.16, 1.15], look: [SET1_X - 3.60, 2.16, -4.40], fov: 50, move: 'glide', dur: 1.05, creep: 0.08, drift: 0.02 },
    // Beat 3b (uçan): Clarion sağ açı (uçan daire + ışık huzmesi, çerçeve temiz)
    { t: T.ucan, pos: [SET1_X - 3.52, 2.20, 1.08], look: [SET1_X - 3.58, 2.18, -4.40], fov: 49, move: 'glide', dur: 1.15, creep: 0.06, drift: -0.02 },

    // Beat 4 (Gece yarısı geçti): Whip pan -> Bekleme Odası, İki Saat Yakın (Dorothy alttan kesilmez, saatler tam kadrajda!)
    { t: T.gece2, pos: [SET0_X + 0.0, 2.72, 0.72], look: [SET0_X + 0.0, 2.66, -4.40], fov: 50, move: 'whip', dur: whipDur, creep: 0.05, drift: 0.015 },

    // Beat 5 (Saat dörtte): Temiz kesme -> Dorothy yakın (ağlıyor, sandalye/saatler/pano kadrajda bütün!)
    { t: T.saat4 - 0.14, pos: [SET0_X - 0.02, 1.48, 3.80], look: [SET0_X + 0.0, 1.46, -1.00], fov: 51, move: 'cut', creep: 0.06, drift: 0.015 },

    // Beat 6a (04.45'te): 3/4 açı — Dorothy kalemi alıp kâğıda yazıyor (saatler, pano, sandalye kadrajda bütün!)
    { t: T.t0445, pos: [SET0_X - 0.10, 1.46, 3.74], look: [SET0_X + 0.0, 1.44, -1.00], fov: 51, move: 'glide', dur: 0.85, creep: 0.06, drift: -0.015 },
    // Beat 6b (mesaj): Yukarı + push-in — 04:45 Mesaj Panosu ışıkla açılıyor (iki saat de tam kadrajda!)
    { t: T.mesaj, pos: [SET0_X + 0.0, 2.74, 1.15], look: [SET0_X + 0.0, 3.04, -4.42], fov: 48, move: 'glide', dur: 0.60, creep: 0.05, drift: 0.015 },

    // Beat 7 (Ertesi gün): Whip pan -> Sabah Odası (çevirmeli telefonlar + jenerik gazeteler + masa tam kadrajda)
    { t: T.ertesi, pos: [SET2_X + 0.02, 1.52, 3.92], look: [SET2_X + 0.0, 1.38, -1.55], fov: 51, move: 'whip', dur: whipDur, creep: 0.06, drift: 0.02 },

    // Beat 8a (Psikolog): Whip pan -> Psikoloji Stüdyosu (Maskot + İNANÇ & KANIT terazisi %100 kadrajda!)
    { t: T.psikolog, pos: [SET3_X - 0.04, 1.48, 4.46], look: [SET3_X - 0.02, 1.38, -1.05], fov: 52, move: 'whip', dur: whipDur, creep: 0.04, drift: 0.01 },
    // Beat 8b (Gerçek): Yarım daire glide — Maskot eli ve iki kefe %100 temiz boşlukla kadrajda
    { t: T.gercek, pos: [SET3_X + 0.02, 1.48, 4.58], look: [SET3_X - 0.02, 1.38, -1.05], fov: 52, move: 'glide', dur: 1.35, creep: 0.03, drift: -0.01 },

    // Beat 9 (Tıpkı o gece olduğu gibi:): Whip pan -> Bekleme Odası ve t=36.90'da BİREBİR Frame-0!
    { t: loopArriveT, pos: [SET0_X + 0.18, 1.60, 4.65], look: [SET0_X - 0.02, 1.54, -1.0], fov: 54, move: 'whip', dur: whipDur, creep: 0.0, drift: 0.0 },
    { t: loopEndT, pos: [...FRAME0_CAM.pos], look: [...FRAME0_CAM.look], fov: FRAME0_CAM.fov, move: 'glide', dur: Number((loopEndT - loopArriveT).toFixed(3)), creep: 0.0, drift: 0.0 },
  ];

  const camPath = new CamPath(camKeys, { fps: ctx.fps || 30 });
  // Saat çanı ve bilişsel uyumsuzluk vurgusunda hafif kamera sarsıntısı
  camPath.kick(T.chime1, 0.65);
  camPath.kick(T.daire2, 0.55);
  camPath.kick(T.bilissel, 0.7);

  // Set 0 saat dakikası (Saat 1 gerçek, Saat 2 = Saat 1 - 10 dk)
  function set0Clock1Min(t) {
    // Beat 9 (loop dönüşü): t=36.90'da tam 9.2 dk -> Saat 2 = 23:59.2 (t=0.00 ile BİREBİR!)
    if (t >= T.tipki - 0.2) {
      const u = clamp01((t - loopArriveT) / Math.max(0.1, loopEndT - loopArriveT));
      return lerp(8.4, 9.2, smooth01(u));
    }
    // Beat 1: t=0.00'da Saat 1 = 00:09.2 (Saat 2 = 23:59.2) -> chime1'de Saat 2 = 00:00 (Saat 1 = 00:10)
    if (t < T.y1954) {
      return lerp(9.2, 10.0, ramp(t, 0.0, T.chime1)) + 0.4 * ramp(t, T.chime1, T.y1954);
    }
    // Beat 4: Saat 1 = 00:05 -> 00:10, Saat 2 = 23:55 -> 00:00 (Daire anında tam 00:00!)
    if (t < T.saat4 - 0.5) {
      return lerp(5.0, 10.0, clamp01((t - T.gece2) / Math.max(0.2, T.daire2 - T.gece2)));
    }
    // Beat 5: 04:00'a hızlı ileri sarma
    if (t < T.ama) {
      return lerp(10.0, 240.0, ramp(t, T.saat4 - 0.5, T.saat4 + 0.7));
    }
    // Beat 6: 04:45'e ilerler
    return lerp(240.0, 285.0, ramp(t, T.ama, T.t0445 + 0.6));
  }

  // Frame-0 (ve Loop sonu) için ortak karakter pozları (t=0 ve t=36.9'da phase=0 -> piksel-birebir!)
  function drawWaitingRoomGroup(t, keyPos, isLoopReturn) {
    // phase: Beat 1'de t=0 -> 0; Beat 9'da t=36.90 -> 0 (sinüs zarfı ile pürüzsüz sıfırlanır)
    const loopEnv = isLoopReturn
      ? Math.sin(Math.PI * clamp01((t - loopArriveT) / Math.max(0.1, loopEndT - loopArriveT)))
      : 1;
    const isBeat1 = t < T.y1954;
    const isBeat4 = !isLoopReturn && t >= T.gece2 - 0.48 && t < T.saat4 - 0.14;
    if (isBeat4) {
      dorothy.hide();
      believerW.hide();
      believerM.hide();
      tears.forEach((tr) => { tr.mesh.visible = false; });
      return;
    }
    const isBeat5 = t >= T.saat4 - 0.5 && t < T.ama;
    const isBeat6Write = t >= T.ama && t < T.mesaj - 0.35;
    const isBeat6Board = t >= T.mesaj - 0.35 && t < T.ertesi;

    const dCry = isLoopReturn ? 0 : win(t, T.saat4 - 0.45, T.saat4 + 0.15, T.ama - 0.20, T.ama + 0.08);
    const dWrite = isLoopReturn ? 0 : win(t, T.ama - 0.05, T.t0445 + 0.02, T.mesaj - 0.22, T.mesaj + 0.15);
    const dCelebrate = isLoopReturn ? 0 : ramp(t, T.mesaj + 0.15, T.isigi);

    // Beat 1 çalış tepkisi (t=0'da 0, chime1'de 1, loop'ta 0)
    const chimeReact = isBeat1 ? win(t, T.chime1, T.chime1 + 0.2, T.zafer + 0.8, T.y1954) : 0;
    const breathe = isLoopReturn ? Math.sin(t * 2.2) * 1.4 * loopEnv : Math.sin(t * 2.2) * 1.4;

    // ---- DOROTHY (Set 0)
    let dArmL = [14, -76];
    let dArmR = [14, -76];
    let dPropL, dPropR;
    let dExpr = 'focused';
    let dBlink = isLoopReturn ? 0 : (t < 0.05 ? 0 : blinkAt(t, 317, [T.chime1, T.saat4, T.t0445, T.mesaj]));
    let dLook = 0.22;
    let dLookY = -0.82; // Saat 2'ye yukarı bakıyor
    let dTilt = -2.5;
    let dBob = isBeat1 && t < 0.05 ? 0 : breathe * 0.5;
    let dY = 0;

    if (isBeat1) {
      dArmL = lerpArm(dArmL, [26, -104 + Math.sin(t * 6) * 4], chimeReact);
      dArmR = lerpArm(dArmR, [26, -104 - Math.sin(t * 6) * 4], chimeReact);
      if (chimeReact > 0.35) dExpr = t >= T.zafer - 0.1 ? 'proud' : 'surprised';
      dBob += chimeReact * -3;
    } else if (!isLoopReturn) {
      if (dCry > 0.02) {
        const sob = Math.sin(t * 7.5) * dCry;
        dArmL = lerpArm(dArmL, [72, -212 + sob * 3], dCry);
        dArmR = lerpArm(dArmR, [72, -212 - sob * 3], dCry);
        dExpr = 'worried';
        dBlink = dCry > 0.35 ? 1 : dBlink; // göz kapakları kapalı/düşük
        dLook = 0.0;
        dLookY = lerp(-0.4, 0.55, dCry);
        dTilt = lerp(-2, 8, dCry) + sob * 1.2;
        dBob = 12 * dCry + sob * 2;
      }
      if (dWrite > 0.02) {
        const wa = writingArms(t, 1.15);
        const armK = clamp01(dWrite / 0.75);
        dArmL = lerpArm(dArmL, wa.armL, armK);
        dArmR = lerpArm(dArmR, wa.armR, armK);
        if (dWrite > 0.75) {
          dPropL = wa.propL;
          dPropR = wa.propR;
        }
        dExpr = 'focused';
        dLook = -0.15;
        dLookY = 0.22;
        dTilt = Math.sin(t * 1.8) * 2.0;
        dBob = 2 * dWrite;
      }
      if (isBeat6Board && dCelebrate > 0.05) {
        dArmL = lerpArm(dArmL, [44, -108 + Math.sin(t * 8.5) * 10], dCelebrate);
        dArmR = lerpArm(dArmR, [44, -108 - Math.sin(t * 8.5) * 10], dCelebrate);
        dExpr = 'proud';
        dLook = 0.1;
        dLookY = -0.85;
        dY = Math.abs(Math.sin(t * 8.5)) * 0.025 * dCelebrate;
      }
    }

    dorothy.show();
    dorothy.place(SET0_X - 0.02, dY, -0.78, ctx.cam, [1, 1, 1], 1.06, 0);
    dorothy.castFrom(keyPos);
    dorothy.draw({
      free: !dPropL,
      mouth: 0,
      blink: dBlink,
      expr: dExpr,
      lid: isBeat5 ? 0.55 : 0,
      look: dLook,
      lookY: dLookY,
      armL: dArmL,
      armR: dArmR,
      propL: dPropL,
      propR: dPropR,
      tilt: dTilt,
      bob: dBob,
      lit: 1,
      shade: '#d4cde0',
    });

    // Gözyaşları (yalnızca Beat 5 ağlama anında)
    tears.forEach((tr) => {
      const on = dCry > 0.45 && !isLoopReturn;
      tr.mesh.visible = on;
      if (!on) return;
      const u = (((t * 0.95 + tr.off) % 1) + 1) % 1;
      const p3 = dorothy.toWorld(tr.side * 40, 205 + u * 92, 0.03);
      tr.mesh.position.copy(p3);
      tr.mesh.quaternion.copy(ctx.cam.quaternion);
      tr.tm.opacity = 0.88 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * dCry;
    });

    // ---- GRUP ÜYESİ KADIN (Set 0 — Beat 5 & Beat 6 boyunca gizli ki geçişlerde alt kenardan başı görünmesin)
    const bwHide = isBeat5 || isBeat6Write || isBeat6Board;
    if (bwHide) {
      believerW.hide();
    } else {
      believerW.show();
      const bwY = isBeat6Board ? Math.abs(Math.sin(t * 8.2)) * 0.025 * dCelebrate : 0;
      believerW.place(SET0_X - 0.74, bwY, -1.06, ctx.cam, [1, 1, 1], 1.03, 0);
      believerW.castFrom(keyPos);
      const bwArmL = isBeat1
        ? lerpArm([12, -66], [30, -96], chimeReact)
        : isBeat6Board
        ? lerpArm([12, -66], [42, -104 + Math.sin(t * 8) * 10], dCelebrate)
        : [12, -66];
      const bwArmR = isBeat1
        ? lerpArm([16, -74], [32, -100], chimeReact)
        : isBeat6Board
        ? lerpArm([16, -74], [42, -104 - Math.sin(t * 8) * 10], dCelebrate)
        : [16, -74];
      believerW.draw({
        free: true,
        mouth: 0,
        blink: isLoopReturn || t < 0.05 ? 0 : blinkAt(t, 127, [T.chime1 + 0.1, T.mesaj]),
        expr: isBeat6Board && dCelebrate > 0.3 ? 'smile' : chimeReact > 0.4 ? 'surprised' : 'focused',
        look: 0.48,
        lookY: -0.82,
        armL: bwArmL,
        armR: bwArmR,
        tilt: -2.2,
        bob: isLoopReturn || t < 0.05 ? 0 : breathe * 0.45,
        lit: 1,
        shade: '#d4cde0',
      });
    }

    // ---- GRUP ÜYESİ ERKEK (Set 0 — sağda sandalyede oturur; Beat 5 & Beat 6 boyunca gizli)
    if (bwHide) {
      believerM.hide();
    } else {
      believerM.show();
      const standing = isBeat6Board && dCelebrate > 0.35;
      const bmZ = standing ? -0.92 : -1.06;
      const bmY = standing ? Math.abs(Math.sin(t * 8.0)) * 0.025 * dCelebrate : 0;
      believerM.place(SET0_X + 0.74, bmY, bmZ, ctx.cam, [1, 1, 1], 1.03, 0);
      believerM.castFrom(keyPos);
      const bmArmL = isBeat1
        ? lerpArm([12, -52], [24, -92], chimeReact)
        : standing
        ? [44, -104 + Math.sin(t * 8.0) * 10]
        : [12, -52];
      const bmArmR = isBeat1
        ? lerpArm([14, -56], [26, -96], chimeReact)
        : standing
        ? [44, -104 - Math.sin(t * 8.0) * 10]
        : [14, -56];
      believerM.draw({
        free: true,
        seated: !standing,
        mouth: 0,
        blink: isLoopReturn || t < 0.05 ? 0 : blinkAt(t, 331, [T.chime1 + 0.15, T.mesaj + 0.1]),
        expr: standing ? 'smile' : chimeReact > 0.4 ? 'surprised' : 'focused',
        look: -0.25,
        lookY: -0.84,
        armL: bmArmL,
        armR: bmArmR,
        tilt: -2.5,
        bob: isLoopReturn || t < 0.05 ? 0 : breathe * 0.4,
        legs: standing ? undefined : { L: [0, 0], R: [0, 0] },
        lit: 1,
        shade: '#cdd4ec',
      });
    }
  }

  inst = {
    group: set0,
    frame(tLocal) {
      const camState = applyVerticalCam(camPath, ctx.cam, tLocal);
      const cx = ctx.cam.position.x;

      const inSet0 = Math.abs(cx - SET0_X) < 55;
      const inSet1 = Math.abs(cx - SET1_X) < 55;
      const inSet2 = Math.abs(cx - SET2_X) < 55;
      const inSet3 = Math.abs(cx - SET3_X) < 55;

      set0.visible = inSet0;
      set1.visible = inSet1;
      set2.visible = inSet2;
      set3.visible = inSet3;

      const isLoopReturn = tLocal >= T.tipki - 0.15;

      // -------------------------------- SET 0 GÜNCELLEME
      if (inSet0) {
        mascot.hide();

        // İki canlı duvar saati
        const m1 = set0Clock1Min(tLocal);
        clocks[0].live.draw(m1);
        clocks[1].live.draw(m1 - 10);

        // Saat 2 çalış animasyonu (Beat 1 chime1 VE Beat 4 daire2; loop'ta ve t=0'da kapalı!)
        let cu = -1;
        if (!isLoopReturn) {
          if (tLocal >= T.chime1 && tLocal < T.chime1 + 2.0) cu = tLocal - T.chime1;
          else if (tLocal >= T.daire2 && tLocal < T.daire2 + 1.8) cu = tLocal - T.daire2;
        }
        const chimeOn = cu >= 0;
        clocks[1].grp.rotation.z = chimeOn ? Math.sin(cu * 46) * 0.08 * Math.exp(-cu * 2.5) : 0;
        const flash = chimeOn ? Math.exp(-cu * 2.3) : 0;
        clocks[1].faceMat.color.setRGB(1 + 0.35 * flash, 1 + 0.28 * flash, 1 + 0.1 * flash);
        chimeRings.forEach((r, i) => {
          const ru = cu - i * 0.36;
          const on = chimeOn && ru >= 0 && ru < 1.15;
          r.ring.visible = on;
          if (on) {
            const k = ru / 1.15;
            r.ring.scale.setScalar(1 + 0.78 * (1 - Math.pow(1 - k, 2)));
            r.rm.opacity = 0.85 * (1 - k) * (1 - k);
          }
        });

        // 04:45 Mesaj Panosu (yalnızca Beat 6b'de ışıkla açılır; Beat 1, 4, 5 ve 9'da boş!)
        const lu = !isLoopReturn && tLocal >= T.mesaj - 0.15 ? ramp(tLocal, T.mesaj - 0.15, T.mesaj + 0.85) : 0;
        msgFace.visible = lu > 0.001;
        msgMat.opacity = lu;
        msgFace.scale.setScalar(0.9 + 0.1 * (1 - Math.pow(1 - lu, 3)));
        msgHalo.visible = lu > 0.001;
        msgHaloMat.opacity = 0.58 * lu * (1 - 0.25 * ramp(tLocal, T.isigi, T.ertesi));
        msgLight.intensity = lu * 4.4;

        const keyWorld0 = new THREE.Vector3(SET0_X - 1.3, 4.7, 2.5);
        drawWaitingRoomGroup(tLocal, keyWorld0, isLoopReturn);
      } else {
        tears.forEach((tr) => { tr.mesh.visible = false; });
      }

      // -------------------------------- SET 1 GÜNCELLEME (1954 Chicago + Clarion Panosu)
      if (inSet1) {
        mascot.hide();
        believerW.hide();
        believerM.hide();

        // Clarion panosu: önce yükselen sel dalgası, sonra uçan daire + ışık huzmesi
        const floodLvl = 0.18 + 0.74 * ramp(tLocal, T.buyuk - 0.2, T.ucan + 0.4);
        const saucerLvl = ramp(tLocal, T.ucan - 0.1, T.kurtaracaktiEnd - 0.2);
        clarionBoard.update({ flood: floodLvl, wave: tLocal * 2.8, saucer: saucerLvl });

        // Dorothy kanepede oturuyor (Beat 2)
        dorothy.show();
        dorothy.place(SET1_X - 0.05, 0.06, -1.42, ctx.cam, [1, 1, 1], 1.06, 0);
        dorothy.castFrom(new THREE.Vector3(SET1_X - 1.5, 4.7, 2.5));
        const writingNow = tLocal >= T.dorothy1 - 0.2;
        const wp = writingArms(tLocal, writingNow ? 0.9 : 0);
        dorothy.draw({
          seated: true,
          ...wp,
          mouth: 0,
          blink: blinkAt(tLocal, 113, [T.y1954 + 0.6, T.dorothy1 + 0.4]),
          expr: writingNow ? 'focused' : 'proud',
          look: writingNow ? -0.1 : -0.35,
          lookY: writingNow ? 0.15 : -0.45,
          tilt: writingNow ? Math.sin(tLocal * 1.6) * 2.2 : -1.5,
          lit: 1,
          shade: '#d4cde0',
        });
      }

      // -------------------------------- SET 2 GÜNCELLEME (Ertesi Sabah: Telefon & Gazeteler)
      if (inSet2) {
        mascot.hide();
        const keyWorld2 = new THREE.Vector3(SET2_X + 1.5, 4.8, 2.4);

        // Telefon ahizeleri titrer + altın zil dalgaları yayılır
        const ringAge = Math.max(0, tLocal - T.ertesi);
        for (const [idx, ph] of [[0, phoneL], [1, phoneR]]) {
          const vib = Math.sin(tLocal * 38 + idx * 2) * 0.07;
          ph.handset.position.y = 0.265 + Math.abs(Math.sin(tLocal * 14 + idx)) * 0.03;
          ph.handset.rotation.z = vib;
          ph.ringWaves.forEach((rw, ri) => {
            const u = (((ringAge * 1.45 + ri * 0.5 + idx * 0.25) % 1) + 1) % 1;
            rw.mesh.visible = true;
            rw.mesh.scale.setScalar(1 + u * 0.95);
            rw.mesh.quaternion.copy(ctx.cam.quaternion);
            rw.mat.opacity = 0.85 * (1 - u) * (1 - u);
          });
        }

        // 3 karakter masa arkasında heyecanla telefon görüşmesi / jest yapıyor (z = -1.80 -> sıfır kesişme)
        const talkA = 0.22 + 0.28 * Math.abs(Math.sin(tLocal * 11));
        const talkB = 0.18 + 0.26 * Math.abs(Math.sin(tLocal * 9.5 + 1.4));

        dorothy.show();
        dorothy.place(SET2_X + 0.0, Math.abs(Math.sin(tLocal * 7.5)) * 0.02, -1.80, ctx.cam, [1, 1, 1], 1.05, 0);
        dorothy.castFrom(keyWorld2);
        dorothy.draw({
          free: true,
          mouth: talkA,
          blink: blinkAt(tLocal, 211, [T.ertesi + 0.8]),
          expr: 'proud',
          look: -0.15,
          armL: [34, -138 + Math.sin(tLocal * 6) * 5], // sol el kulağa yakın (telefon)
          armR: [30, -72 + Math.sin(tLocal * 8) * 14], // sağ el heyecanlı jest
          tilt: Math.sin(tLocal * 4.2) * 3.5,
          lit: 1,
          shade: '#d4cde0',
        });

        believerW.show();
        believerW.place(SET2_X - 0.68, Math.abs(Math.sin(tLocal * 6.8 + 1)) * 0.02, -1.84, ctx.cam, [1, 1, 1], 1.03, 0);
        believerW.castFrom(keyWorld2);
        believerW.draw({
          free: true,
          mouth: talkB,
          blink: blinkAt(tLocal, 223, [T.aradilar]),
          expr: 'smile',
          look: 0.35,
          armL: [26, -78 + Math.cos(tLocal * 7.5) * 12],
          armR: [36, -142 + Math.sin(tLocal * 5.5) * 4], // sağ el kulağa yakın
          tilt: -Math.sin(tLocal * 3.8) * 3.0,
          lit: 1,
          shade: '#d4cde0',
        });

        believerM.show();
        believerM.place(SET2_X + 0.68, Math.abs(Math.sin(tLocal * 7.2 + 2)) * 0.02, -1.84, ctx.cam, [1, 1, 1], 1.03, 0);
        believerM.castFrom(keyWorld2);
        believerM.draw({
          free: true,
          mouth: talkB * 0.9,
          blink: blinkAt(tLocal, 239, [T.ertesi + 1.1]),
          expr: 'smile',
          look: -0.35,
          armL: [36, -142 + Math.cos(tLocal * 6) * 4],
          armR: [28, -76 + Math.sin(tLocal * 8.2) * 14],
          tilt: Math.sin(tLocal * 4.5) * 3.0,
          lit: 1,
          shade: '#cdd4ec',
        });
      }

      // -------------------------------- SET 3 GÜNCELLEME (Maskot + Terazi)
      if (inSet3) {
        dorothy.hide();
        believerW.hide();
        believerM.hide();

        const keyWorld3 = new THREE.Vector3(SET3_X - 1.4, 4.7, 2.5);
        const mouth = flap(ctx.env, tLocal);
        const mg = talkGesture(tLocal, mouth, 809, [2, 1, 5, 0, 3, 2]);

        // Terazi animasyonu: çatışınca sallanır -> inancı değil, gerçeği eğeriz anında İNANÇ ağır basar!
        const wobble = win(tLocal, T.catisinca - 0.1, T.catisinca + 0.25, T.inanci - 0.1, T.inanci + 0.2) *
          Math.sin((tLocal - T.catisinca) * 12) * 0.10;
        const tip = ramp(tLocal, T.inanci - 0.1, T.gercegi + 0.45);
        const tiltRad = 0.04 * Math.sin(tLocal * 1.8) * (1 - tip) + wobble + tip * 0.34;
        scale3d.setTilt(tiltRad, tip);

        // Maskot kameraya anlatır (lacivert takım, referansla birebir)
        let mExpr = 'focused';
        if (tLocal >= T.bilissel && tLocal < T.gercek) mExpr = 'surprised';
        else if (tLocal >= T.inanci) mExpr = 'smug';
        else if (tLocal < T.festinger) mExpr = 'smile';

        mascot.show();
        mascot.place(SET3_X - 0.48, 0, -0.95, ctx.cam, [1, 1, 1], 0.94, 0);
        mascot.castFrom(keyWorld3);
        mascot.draw({
          ...mg,
          mouth,
          blink: blinkAt(tLocal, 809, [T.bilissel, T.gercek, T.inanci]),
          expr: mExpr,
          look: tLocal >= T.inanci ? 0.28 : 0.06,
          lit: 1,
          shade: '#c6bfce',
        });
      }

      // Whip pan karelerinde motion blur = 16
      const blur = camState.moving > 0.06 ? 16 : 0;

      // Renk derecelendirmesi (Set 0'da t=0 ve t=36.9 birebir aynı!)
      if (inSet2) {
        return { focus: 5.5, coc: 0, sat: 1.08, lift: [0.055, 0.06, 0.065], tint: [1, 1, 1], bloom: 0.22, vignette: 0.14, blur };
      }
      if (inSet3) {
        return { focus: 5.5, coc: 0, sat: 1.07, lift: [0.05, 0.055, 0.095], tint: [1, 1, 1], bloom: 0.24, vignette: 0.16, blur };
      }
      if (inSet1) {
        return { focus: 5.5, coc: 0, sat: 1.08, lift: [0.06, 0.055, 0.10], tint: [1, 1, 1], bloom: 0.24, vignette: 0.16, blur };
      }
      return { focus: 5.5, coc: 0, sat: 1.07, lift: [0.055, 0.045, 0.09], tint: [1, 1, 1], bloom: 0.25, vignette: 0.18, blur };
    },
    overlay(g, tLocal) {
      // Beat 8: "BİLİŞSEL UYUMSUZLUK" animasyonlu kavram etiketi (Loop'tan önce temiz kapanır!)
      drawConceptBadge(
        g,
        'BİLİŞSEL UYUMSUZLUK',
        'İNANÇ  ≠  KANIT',
        tLocal,
        T.bilissel - 0.05,
        T.tipki - 0.15,
        ctx
      );
    },
    dispose() {
      tears.forEach((tr) => {
        scene.remove(tr.mesh);
        tr.mesh.geometry.dispose();
        tr.tm.dispose();
      });
      disposeToon(dorothy, scene);
      disposeToon(believerW, scene);
      disposeToon(believerM, scene);
      disposeToon(mascot, scene);
      disposeGroup(set0, scene);
      disposeGroup(set1, scene);
      disposeGroup(set2, scene);
      disposeGroup(set3, scene);
    },
  };
}

export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function overlay(g, tLocal, ctx) { return inst.overlay(g, tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
