// ch03.js — Bölüm 3: "Gece" (canlı iki duvar saati: Saat 1 hızlı, Saat 2 10 dk geride; metal eşyalar; 04:45 mesajı)
// reel_ready: true -> hem yatay (long) hem dikey (short) kadraj, kelimeye sabitli plan değişimleri.
import * as THREE from 'three';
import { MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath } from '/engine/src/camera.js';

import { patternCameraMod } from '/engine/src/pattern_interrupts.js';
import {
  LOOKS,
  mat,
  disposeToon,
  disposeGroup,
  buildClosedRoom,
  buildChair,
  buildTable,
  addPendantLamp,
  makeMessageCardTex,
  walkApproach,
  createCharacter,
} from './shared.js';

export const LOOK = {
  dorothy: LOOKS.dorothy,
  believerMan: LOOKS.believerMan,
};

let inst = null;

// ---------------------------------------------------------------- küçük yardımcılar
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const ramp = (t, a, b) => ss((t - a) / Math.max(1e-4, b - a));
// a->b yükselir, c->d alçalır (kelime zamanlarına bağlı pencere)
const win = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const lerp = (a, b, k) => a + (b - a) * k;
const lerpArm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

// Kelime zamanları (voice/ch03_words.json, bölüm-yerel sn)
const W = {
  metal: 8.2, yarisini: 10.2, gece: 11.2, hala: 12.8, yirmiUcElliBes: 13.5, calDi: 17.8,
  ziyaretci: 18.4, gelmedi2: 19.5, dakikalar: 20.4, gecti: 21.2, saatDorde: 22.9, ag: 25.3, baslamisti: 25.7,
  sessizlik: 26.9, ve: 29.3, kirkBes: 30.8, yeni: 31.9, mesaj: 32.4, grubun: 33.5, dunya: 37.0, ama: 38.5, vazgec: 39.0, tersine: 40.5,
};

// Gerçek dakika (gece yarısından itibaren dk). Saat 1 hızlı, Saat 2 tam 10 dk geride (Festinger: 00:05 <-> 23:55).
const CLOCK_PTS = [
  [0.0, -14], [10.2, 0], [11.2, 5], [14.5, 5.6], [17.8, 10], [21.2, 12], [23.4, 235], [30.8, 285], [99, 285],
];
function clock1Minutes(t) {
  const P = CLOCK_PTS;
  if (t <= P[0][0]) return P[0][1];
  for (let i = 0; i + 1 < P.length; i++) {
    const [t0, m0] = P[i], [t1, m1] = P[i + 1];
    if (t <= t1) {
      const u = (t - t0) / (t1 - t0);
      return m1 - m0 > 100 ? lerp(m0, m1, ss(u)) : lerp(m0, m1, u);   // zaman atlaması yumuşak, normal akış doğrusal
    }
  }
  return P[P.length - 1][1];
}

// Animasyonlu saat dokusu: yalnızca gösterilen açı değiştiğinde yeniden çizilir (performans).
function makeLiveClock(label) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  let drawnKey = null;
  function draw(totalMin) {
    const key = Math.round(totalMin * 12);            // 5 sn'lik (0.5 derece) adım
    if (key === drawnKey) return;
    drawnKey = key;
    const m = key / 12;
    g.clearRect(0, 0, 512, 512);
    g.fillStyle = '#2c3258';
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#fbf6ec';
    g.beginPath(); g.arc(256, 236, 200, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffcb66'; g.lineWidth = 16; g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 - Math.PI / 2;
      const r0 = i % 3 === 0 ? 150 : 168, r1 = 184;
      g.strokeStyle = '#2d3258';
      g.lineWidth = i % 3 === 0 ? 11 : 6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * r0, 236 + Math.sin(a) * r0);
      g.lineTo(256 + Math.cos(a) * r1, 236 + Math.sin(a) * r1);
      g.stroke();
    }
    const mm = ((m % 720) + 720) % 720;
    const hAng = (mm / 720) * Math.PI * 2 - Math.PI / 2;
    const mAng = ((mm % 60) / 60) * Math.PI * 2 - Math.PI / 2;
    g.lineCap = 'round';
    g.strokeStyle = '#2b2448'; g.lineWidth = 17;
    g.beginPath(); g.moveTo(256, 236); g.lineTo(256 + Math.cos(hAng) * 98, 236 + Math.sin(hAng) * 98); g.stroke();
    g.strokeStyle = '#c4464e'; g.lineWidth = 11;
    g.beginPath(); g.moveTo(256, 236); g.lineTo(256 + Math.cos(mAng) * 150, 236 + Math.sin(mAng) * 150); g.stroke();
    g.fillStyle = '#2b2448';
    g.beginPath(); g.arc(256, 236, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffcb66';
    g.font = '900 54px "Segoe UI Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, 256, 468);
    tex.needsUpdate = true;
  }
  return { tex, draw };
}

// Mesaj panosu: mesaj gelene kadar boş / sönük (spoiler yok)
function makeBlankBoardTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#4a3f6e';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#6d5f96'; g.lineWidth = 8;
  g.strokeRect(12, 12, 488, 232);
  g.fillStyle = '#6d5f96';
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(216 + i * 40, 128, 7, 0, Math.PI * 2); g.fill(); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function glowTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,214,120,1)');
  gr.addColorStop(0.5, 'rgba(255,190,90,0.45)');
  gr.addColorStop(1, 'rgba(255,170,70,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function setup(ctx, chMeta) {
  const { scene } = ctx;
  const isLong = ctx.format === 'long';
  const g = new THREE.Group();
  scene.add(g);

  // Palet: pal_sinema_bordo (#8f3a4d, #5482b0, #f0c265, #edf0f7, #322e4f) — saf siyah yok
  buildClosedRoom(g, {
    w: 13.5, h: 5.6, d: 9.0,
    wall: '#7d62a0', sideWall: '#8d73aa', floor: '#a88c80', ceil: '#eae2f5',
  });

  // ------------------------------------------------ yerleşim (format başına)
  const LX = isLong
    ? { m: -2.55, d: -1.4, b: 1.6, tbl: 0.0, tw: 1.0 }
    : { m: -1.45, d: -0.88, b: 0.92, tbl: 0.0, tw: 0.62 };
  const chairZ = -1.42;

  // ------------------------------------------------ iki canlı duvar saati
  const clkOffsetX = isLong ? 1.9 : 0.62;
  const clkY = isLong ? 2.42 : 2.5;
  const clkSize = isLong ? 1.24 : 0.78;
  const clocks = [];
  for (const [sx, lbl] of [[-clkOffsetX, 'SAAT 1'], [clkOffsetX, 'SAAT 2']]) {
    const grp = new THREE.Group();
    grp.position.set(sx, clkY, -4.43);
    const cFrame = new THREE.Mesh(new THREE.BoxGeometry(clkSize + 0.14, clkSize + 0.14, 0.08), mat('#322e4f'));
    cFrame.position.z = -0.03;
    grp.add(cFrame);
    const live = makeLiveClock(lbl);
    const faceMat = new THREE.MeshBasicMaterial({ map: live.tex });
    const cFace = new THREE.Mesh(new THREE.PlaneGeometry(clkSize, clkSize), faceMat);
    cFace.position.z = 0.03;
    grp.add(cFace);
    g.add(grp);
    clocks.push({ grp, live, faceMat, x: sx });
  }
  // Saat 2 çalış halkaları (dalga animasyonu)
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const rm = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.2, 1.7, 0.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const ring = new THREE.Mesh(new THREE.RingGeometry(clkSize * 0.54, clkSize * 0.585, 48), rm);
    ring.position.set(clkOffsetX, clkY, -4.34);
    ring.visible = false;
    g.add(ring);
    rings.push({ ring, rm });
  }

  // ------------------------------------------------ 04:45 mesaj panosu (boş -> ışıkla belirir)
  const boardW = isLong ? 1.85 : 1.18, boardH = isLong ? 0.96 : 0.60, boardY = isLong ? 2.42 : 3.55;
  const msgFrame = new THREE.Mesh(new THREE.BoxGeometry(boardW, boardH, 0.07), mat('#4b3c68'));
  msgFrame.position.set(0, boardY, -4.46);
  g.add(msgFrame);
  const blankFace = new THREE.Mesh(new THREE.PlaneGeometry(boardW - 0.13, boardH - 0.12), new THREE.MeshBasicMaterial({ map: makeBlankBoardTex() }));
  blankFace.position.set(0, boardY, -4.415);
  g.add(blankFace);
  const msgMat = new THREE.MeshBasicMaterial({ map: makeMessageCardTex(), transparent: true, opacity: 0 });
  const msgFace = new THREE.Mesh(new THREE.PlaneGeometry(boardW - 0.13, boardH - 0.12), msgMat);
  msgFace.position.set(0, boardY, -4.385);
  msgFace.visible = false;
  g.add(msgFace);
  const haloMat = new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(boardW * 2.1, boardH * 2.6), haloMat);
  halo.position.set(0, boardY, -4.36);
  halo.visible = false;
  g.add(halo);

  // ------------------------------------------------ sandalye, sehpa, çıkarılmış metal eşyalar
  buildChair(g, { x: LX.b, z: chairZ, rotY: -0.18, seatCol: '#8f3a4d', frameCol: '#383258' });
  const tableZ = -1.25, tableTop = 0.54;
  buildTable(g, { x: LX.tbl, z: tableZ, w: LX.tw, h: tableTop, d: 0.62, topCol: '#a68278', legCol: '#322e4f' });
  const ty = tableTop + 0.013;
  const item = (geo, col, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(geo, mat(col));
    m.position.set(LX.tbl + x, y, tableZ + z);
    m.rotation.y = ry;
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const sc = isLong ? 1 : 0.8;
  item(new THREE.BoxGeometry(0.44 * sc, 0.025, 0.30), '#c2cee0', 0, ty + 0.0, 0.0);                    // tepsi
  item(new THREE.CylinderGeometry(0.062, 0.062, 0.02, 20), '#e6be6c', -0.13 * sc, ty + 0.023, 0.02);    // kol saati kasası
  item(new THREE.BoxGeometry(0.15 * sc, 0.012, 0.035), '#8f3a4d', -0.13 * sc, ty + 0.02, 0.02, 0.0);    // kayış
  item(new THREE.TorusGeometry(0.035, 0.009, 8, 18), '#b2c2d8', 0.12 * sc, ty + 0.02, -0.04).rotation.x = Math.PI / 2;   // anahtarlık halkası
  item(new THREE.BoxGeometry(0.095 * sc, 0.012, 0.022), '#b2c2d8', 0.17 * sc, ty + 0.02, 0.04, 0.5);    // anahtar
  item(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 14), '#f0c265', 0.02 * sc, ty + 0.02, -0.06);      // bozuk para
  item(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 14), '#e8d49a', 0.05 * sc, ty + 0.028, -0.07);
  item(new THREE.TorusGeometry(0.03, 0.007, 8, 16), '#f0c265', -0.01 * sc, ty + 0.02, 0.08).rotation.x = Math.PI / 2;   // yüzük

  // ------------------------------------------------ aydınlatma (parlak, okunaklı oda)
  const lampX = 0, lampZ = -0.2;
  addPendantLamp(g, lampX, 3.5, lampZ, { shadeCol: '#f0c265', cordLen: 2.1, col: '#ffe0a8', intensity: 5.2 });
  const hemi = new THREE.HemisphereLight('#c4d8ff', '#786694', 1.5);
  g.add(hemi);
  const wallFill = new THREE.PointLight('#e0d6ff', 3.0, 14, 1);
  wallFill.position.set(0, 2.7, -2.5);
  g.add(wallFill);
  const msgLight = new THREE.PointLight('#ffd478', 0.0, 10, 1);
  msgLight.position.set(0, 2.7, -3.4);
  g.add(msgLight);
  const key = new THREE.SpotLight('#ffe2ae', 6.5, 28, Math.PI / 2.7, 0.45, 1);
  key.position.set(-1.3, 4.6, 2.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  g.add(key);
  g.add(key.target);

  // Gözyaşları (Dorothy ağlarken yanaktan süzülen damlalar)
  const tears = [];
  for (let i = 0; i < 4; i++) {
    const tm = new THREE.MeshBasicMaterial({ color: '#a9dcff', transparent: true, opacity: 0, depthWrite: false });
    const tmesh = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), tm);
    tmesh.scale.set(1, 1.7, 1);
    tmesh.visible = false;
    scene.add(tmesh);
    tears.push({ tmesh, tm, side: i % 2 ? 1 : -1, off: i < 2 ? 0 : 0.5 });
  }
  const mascot = createCharacter(MASCOT_LOOK, scene);
  const dorothy = createCharacter(LOOKS.dorothy, scene);
  const believerM = createCharacter(LOOKS.believerMan, scene);
  // Aynı ölçek iki formatta da (mobilya ölçüsüyle tutarlı); dikeyde kadraj yakınlaşır
  const mScale = 0.84, dScale = 0.85, bScale = 0.83;

  // ------------------------------------------------ KAMERA: kelimeye sabitli planlar (yalnızca glide + creep)
  // key.t = o planın OTURDUĞU an (kelime zamanı); geçiş dur sn önce başlar.
  const LONG = [
    // A 0.0 kuruluş: maskot yürüyerek girer
    { t: 0.0, pos: [-0.45, 1.5, 4.7], look: [-0.45, 1.2, -0.8], fov: 33, creep: 0.10, drift: 0.05 },
    // B 5.6 "Uzaylılara engel olmasın": maskot + Dorothy orta plan
    { t: 5.6, pos: [-1.9, 1.2, 3.2], look: [-2.0, 1.0, -0.6], fov: 34, move: 'glide', dur: 1.5, creep: 0.10, drift: 0.03 },
    // C 8.2 "metal eşyalarını": eşyalar yakın plan
    { t: 8.2, pos: [0.0, 1.2, 1.7], look: [0.0, 0.62, -1.25], fov: 22, move: 'glide', dur: 1.3, creep: 0.12, drift: 0.0 },
    // D 10.4 "Gece yarısını": saatler üstte, grup yukarı bakar
    { t: 10.4, pos: [-0.5, 1.35, 4.6], look: [-0.5, 2.2, -1.0], fov: 42, move: 'glide', dur: 1.5, creep: 0.10, drift: 0.0 },
    // E 13.3 "23.55'i": iki saat yakın
    { t: 13.3, pos: [0.0, 2.3, 2.1], look: [0.0, 2.0, -4.4], fov: 36, move: 'glide', dur: 1.6, creep: 0.15, drift: 0.0 },
    // F 19.2 "yine gelmedi": inançlı adam
    { t: 20.2, pos: [1.5, 1.2, 3.0], look: [1.6, 0.85, -1.0], fov: 28, move: 'glide', dur: 1.5, creep: 0.10, drift: 0.0 },
    // G 22.5 "Saat dörde": zaman atlayan saatler + grup
    { t: 22.5, pos: [-0.9, 1.2, 4.4], look: [-0.4, 1.8, -1.6], fov: 38, move: 'glide', dur: 1.5, creep: 0.10, drift: 0.0 },
    // H 24.5 "ağlamaya": Dorothy yakın
    { t: 24.5, pos: [-0.6, 1.1, 2.7], look: [-0.7, 0.95, -0.55], fov: 30, move: 'glide', dur: 1.4, creep: 0.12, drift: 0.0 },
    // J 28.6 "04.45'te": mesaj panosuna yavaş itme
    { t: 28.6, pos: [0.0, 1.9, 2.6], look: [0.0, 2.35, -4.4], fov: 29, move: 'glide', dur: 1.5, creep: 0.30, drift: 0.0 },
    // K 32.6 "yeni bir mesaj": tepki, adam ayağa kalkar
    { t: 32.6, pos: [-0.3, 1.3, 4.3], look: [-0.5, 1.2, -1.0], fov: 36, move: 'glide', dur: 1.5, creep: 0.10, drift: 0.0 },
    // L 35.6 "Dünya bitmemişti": sağdan açılı
    { t: 35.6, pos: [2.0, 1.3, 4.0], look: [-0.8, 1.15, -0.8], fov: 38, move: 'glide', dur: 1.5, creep: 0.10, drift: 0.0 },
    // M 38.6 "vazgeçmedi": alt açı
    { t: 38.6, pos: [-0.5, 0.4, 4.4], look: [-0.5, 1.8, -0.8], fov: 44, move: 'glide', dur: 1.6, creep: 0.12, drift: 0.0 },
  ];
  const SHORT = [
    // A 0.0 kuruluş (lamba tamamen kadrajda)
    { t: 0.0, pos: [-0.2, 1.9, 5.4], look: [-0.25, 1.55, -0.8], fov: 50, creep: 0.08, drift: 0.0 },
    // B 3.4 maskot + Dorothy
    { t: 3.4, pos: [-1.15, 1.2, 3.3], look: [-1.15, 1.05, -0.5], fov: 42, move: 'glide', dur: 1.2, creep: 0.08, drift: 0.0 },
    // C 8.2 eşyalar yakın
    { t: 8.2, pos: [0.0, 1.15, 1.8], look: [0.0, 0.62, -1.25], fov: 34, move: 'glide', dur: 1.3, creep: 0.10, drift: 0.0 },
    // D 10.4 saatler yukarıda + grup
    { t: 10.4, pos: [-0.4, 1.5, 5.2], look: [-0.4, 2.3, -1.0], fov: 56, move: 'glide', dur: 1.4, creep: 0.08, drift: 0.0 },
    // E 13.3 iki saat yakın
    { t: 13.3, pos: [0.0, 1.9, 1.0], look: [0.0, 2.55, -4.4], fov: 47, move: 'glide', dur: 1.5, creep: 0.15, drift: 0.0 },
    // F 19.2 inançlı adam
    { t: 20.2, pos: [0.92, 1.1, 3.0], look: [0.92, 0.85, -1.0], fov: 38, move: 'glide', dur: 1.3, creep: 0.08, drift: 0.0 },
    // G 22.5 saat atlaması: saatler + Dorothy
    { t: 22.5, pos: [-0.4, 1.5, 5.0], look: [-0.4, 2.2, -1.5], fov: 54, move: 'glide', dur: 1.3, creep: 0.08, drift: 0.0 },
    // H 24.5 Dorothy yakın (maskot bu sırada kadraj dışına çekilir)
    { t: 24.5, pos: [-0.88, 1.05, 2.6], look: [-0.88, 0.98, -0.55], fov: 34, move: 'glide', dur: 1.2, creep: 0.10, drift: 0.0 },
    // J 28.6 mesaj panosu (lamba kadraj dışında)
    { t: 28.6, pos: [0.0, 2.0, 2.4], look: [0.0, 2.9, -4.4], fov: 32, move: 'glide', dur: 1.4, creep: 0.25, drift: 0.0 },
    // K 32.6 tepki
    { t: 32.6, pos: [-0.25, 1.3, 4.9], look: [-0.25, 1.25, -1.0], fov: 56, move: 'glide', dur: 1.3, creep: 0.08, drift: 0.0 },
    // L 35.6 ayağa kalkmış adam
    { t: 35.6, pos: [0.9, 1.2, 3.0], look: [0.9, 1.0, -1.0], fov: 40, move: 'glide', dur: 1.3, creep: 0.08, drift: 0.0 },
    // M 38.6 alt açı grup
    { t: 38.6, pos: [-0.2, 0.45, 3.9], look: [-0.2, 1.6, -0.8], fov: 56, move: 'glide', dur: 1.4, creep: 0.10, drift: 0.0 },
  ];
  const camPath = new CamPath(isLong ? LONG : SHORT, { fps: ctx.fps || 30 });
  const pis = chMeta?.pattern_interrupts || chMeta?.pattern_interrupt || [];

  const MX = LX.m, DX = LX.d, BX = LX.b;

  inst = {
    group: g,
    frame(tLocal) {
      camPath.apply(ctx.cam, tLocal);
      const pMod = patternCameraMod(pis, tLocal);
      if (pMod.fovDelta) {
        ctx.cam.position.x += pMod.posOffset[0];
        ctx.cam.position.y += pMod.posOffset[1];
        ctx.cam.position.z += pMod.posOffset[2];
        ctx.cam.fov += pMod.fovDelta;
        ctx.cam.updateProjectionMatrix();
      }

      // ---------------- saatler: akrep/yelkovan her kare akıcı; doku yalnızca açı değişince çizilir
      const m1 = clock1Minutes(tLocal);
      clocks[0].live.draw(m1);
      clocks[1].live.draw(m1 - 10);
      // Saat 2 çalış animasyonu (halkalar + titreme + parlama)
      const cu = tLocal - W.calDi;
      const chimeOn = cu >= 0 && cu < 2.2;
      const shake = chimeOn ? Math.sin(cu * 46) * 0.085 * Math.exp(-cu * 2.4) : 0;
      clocks[1].grp.rotation.z = shake;
      const flash = chimeOn ? Math.exp(-cu * 2.2) : 0;
      clocks[1].faceMat.color.setRGB(1 + 0.35 * flash, 1 + 0.3 * flash, 1 + 0.1 * flash);
      rings.forEach((r, i) => {
        const ru = cu - i * 0.42;
        const on = ru >= 0 && ru < 1.3;
        r.ring.visible = on;
        if (on) {
          const k = ru / 1.3;
          r.ring.scale.setScalar(1 + 0.75 * (1 - Math.pow(1 - k, 2)));
          r.rm.opacity = 0.85 * (1 - k) * (1 - k);
        }
      });

      // ---------------- 04.45 mesajı: önce boş pano, sonra ışık yükselir + ölçek yerleşir
      const lu = ramp(tLocal, W.kirkBes, W.kirkBes + 1.1);
      msgFace.visible = lu > 0.001;
      msgMat.opacity = lu;
      msgFace.scale.setScalar(0.9 + 0.1 * (1 - Math.pow(1 - lu, 3)));
      halo.visible = lu > 0.001;
      haloMat.opacity = 0.55 * lu * (1 - 0.35 * ramp(tLocal, W.kirkBes + 1.1, W.kirkBes + 3));
      msgLight.intensity = 0.2 + lu * 4.2;
      const msgActive = tLocal >= W.kirkBes;

      // ---------------- konuşma / mimik temelleri
      const mouth = flap(ctx.env, tLocal);
      const sighK = win(tLocal, 21.5, 22.0, 22.5, 23.0);
      const mg = talkGesture(tLocal, mouth, 303, [0, 4, 2, 5, 1], { sigh: sighK });
      const breathe = Math.sin(tLocal * 1.7) * 2;

      // ---------------- MASKOT: kenarda anlatıcı, grubun içine karışmaz
      const mEnter = walkApproach(tLocal, 0.0, 2.0, isLong ? MX - 2.4 : MX - 1.7, MX, -0.25, -0.25);
      if (!isLong) {                                   // dikey: Dorothy yakın planında maskot kadrajdan çekilir, sonra geri yürür
        const away = win(tLocal, 23.3, 24.3, 28.9, 29.9);
        const mv = away > 0.02 && away < 0.98;
        mEnter.x -= 1.0 * away;
        if (mv) { mEnter.walking = true; mEnter.stepL = Math.sin(tLocal * 8.5) * 26; mEnter.stepR = -mEnter.stepL; }
      }
      mascot.place(mEnter.x, mEnter.y, mEnter.z, ctx.cam, [1, 1, 1], mScale, 0);
      mascot.castFrom(key.position);
      const mExpr = sighK > 0.3 ? 'worried' : tLocal >= W.vazgec - 0.3 ? 'proud' : msgActive ? 'focused' : 'neutral';
      mascot.draw({
        ...mg,
        legL: mEnter.walking ? mEnter.stepL : 0,
        legR: mEnter.walking ? mEnter.stepR : 0,
        mouth,
        blink: blinkAt(tLocal, 303, [1.6, 8.8, 16.2, 24.4, 34.5]),
        expr: mExpr,
        look: 0.4,
        lit: 1,
        shade: '#cdd4ec',
      });

      // ---------------- DOROTHY
      const lookClock = win(tLocal, 10.4, 11.0, 13.0, 13.6) + win(tLocal, 16.8, 17.4, 18.6, 19.2) + win(tLocal, 22.2, 22.8, 23.6, 24.2);
      const lookBoard = ramp(tLocal, W.kirkBes - 0.2, W.kirkBes + 0.5) * (1 - ramp(tLocal, 34.5, 35.5));
      const dFace = win(tLocal, W.ag - 0.9, W.ag + 0.2, 28.4, 29.4);              // eller yüze
      const dCry = win(tLocal, W.ag - 0.9, W.ag + 0.3, 29.4, 30.5);                // ağlama süresi
      const dSob = Math.sin(tLocal * 7.2) * dCry;
      const dStartle = win(tLocal, W.calDi, W.calDi + 0.15, W.calDi + 1.0, W.calDi + 1.7);
      const dHope = ramp(tLocal, 34.0, 35.0);
      const dResolve = ramp(tLocal, W.ama - 0.2, W.vazgec);
      const dHoldChest = [14, -78 + Math.sin(tLocal * 2.0) * 6];
      let dArmL = dHoldChest, dArmR = [14, -76 + Math.cos(tLocal * 2.0) * 6];
      dArmL = lerpArm(dArmL, [75, -215 + dSob * 3], dFace);
      dArmR = lerpArm(dArmR, [75, -215 - dSob * 3], dFace);
      const dExcite = ramp(tLocal, W.kirkBes + 0.2, W.kirkBes + 1.0) * (1 - ramp(tLocal, 36.5, 37.5));
      dArmL = lerpArm(dArmL, [46, -108 + Math.sin(tLocal * 9) * 12], dExcite);
      dArmR = lerpArm(dArmR, [46, -108 - Math.sin(tLocal * 9) * 12], dExcite);
      dArmL = lerpArm(dArmL, [20, -100], dResolve);          // yumruk göğüste: kararlılık
      dArmR = lerpArm(dArmR, [20, -100], dResolve);
      dorothy.place(DX, Math.abs(Math.sin(tLocal * 9)) * 0.03 * dExcite, -0.55, ctx.cam, [1, 1, 1], dScale, 0);
      dorothy.castFrom(key.position);
      const dExpr = dCry > 0.4 || (tLocal > 19.5 && tLocal < 24.5) ? 'worried'
        : dStartle > 0.4 ? 'surprised'
        : msgActive && tLocal < 34 ? 'surprised'
        : tLocal >= 34 ? 'proud' : 'focused';
      dorothy.draw({
        free: true,
        mouth: 0,
        blink: dCry > 0.4 ? 1 : blinkAt(tLocal, 317, [2.4, 9.0, 19.0, 26.2, 36.0]),
        expr: dExpr,
        look: lerp(-0.1, 0.2, lookBoard),
        lookY: -1 * clamp(lookClock + lookBoard, 0, 1) + dFace * 0.6,
        armL: dArmL,
        armR: dArmR,
        tilt: -3 * clamp(lookClock + lookBoard, 0, 1) + dFace * 9 + dSob * 1.2 + dHope * 2,
        lean: -1.5 * lookClock + dFace * 2 + dSob * 0.8,
        bob: breathe * 0.4 + dFace * 14 + dSob * 2 + dStartle * -4,
        lit: 1,
        shade: '#d4cde0',
      });

      tears.forEach((tr) => {
        const u = (((tLocal * 0.9 + tr.off) % 1) + 1) % 1;
        const on = dCry > 0.5 && tLocal > W.ag - 0.2;
        tr.tmesh.visible = on;
        if (!on) return;
        const p3 = dorothy.toWorld(tr.side * 40, 205 + u * 95, 0.03);
        tr.tmesh.position.copy(p3);
        tr.tmesh.quaternion.copy(ctx.cam.quaternion);
        tr.tm.opacity = 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * dCry;
      });

      // ---------------- İNANÇLI ADAM: sandalyede oturur, sonra gerçekten ayağa kalkar
      const standT0 = W.yeni - 0.1, standT1 = standT0 + 1.1;
      const sU = ramp(tLocal, standT0, standT1);
      const standing = tLocal >= standT0;
      const bLookClock = win(tLocal, 10.8, 11.5, 14.6, 15.2) + win(tLocal, 17.0, 17.6, 18.4, 19.0) + win(tLocal, 22.4, 23.0, 23.8, 24.3);
      const bScan = win(tLocal, 19.3, 19.8, 21.0, 21.6);          // pencereye/kapıya bakınır
      const bChin = win(tLocal, 18.6, 19.4, 22.2, 22.8);          // el çenede: bekleyiş
      const bExcite = ramp(tLocal, standT1 - 0.2, standT1 + 0.4);
      let bArmL = [10, -40], bArmR = [12, -44];
      bArmL = lerpArm(bArmL, [14, -66], bLookClock);
      bArmR = lerpArm(bArmR, [26, -118], bChin);                  // el çeneye
      bArmL = lerpArm(bArmL, [16, -58], bChin);
      bArmL = lerpArm(bArmL, [44, -104 + Math.sin(tLocal * 8) * 12], bExcite * (1 - ramp(tLocal, 36.4, 37.4)));
      bArmR = lerpArm(bArmR, [44, -104 - Math.sin(tLocal * 8) * 12], bExcite * (1 - ramp(tLocal, 36.4, 37.4)));
      const resolveB = ramp(tLocal, W.ama - 0.2, W.vazgec);
      bArmL = lerpArm(bArmL, [18, -96], resolveB);
      bArmR = lerpArm(bArmR, [18, -96], resolveB);
      const bX = BX - 0.01;
      const bZ = standing ? lerp(-1.04, -0.8, ss(sU * 1.4)) : -1.04;
      const bBob = standing ? 78 * (1 - ss(sU)) : 0;
      const bLean = standing ? 14 * Math.sin(Math.PI * clamp(sU, 0, 1)) : 0;
      const bHop = standing && tLocal > standT1 + 0.2 ? Math.abs(Math.sin(tLocal * 8)) * 0.03 * bExcite * (1 - ramp(tLocal, 36.4, 37.4)) : 0;
      believerM.place(bX, bHop, bZ, ctx.cam, [1, 1, 1], bScale, 0);
      believerM.castFrom(key.position);
      believerM.draw({
        free: true,
        seated: !standing,
        mouth: 0,
        blink: blinkAt(tLocal, 331, [3.1, 12.2, 21.8, 30.5, 38.2]),
        expr: msgActive ? 'smile' : (tLocal > 19 && tLocal < 24) ? 'worried' : 'focused',
        look: lerp(-0.35, Math.sin(tLocal * 2.4) * 0.7, bScan),
        lookY: -1 * clamp(bLookClock, 0, 1),
        armL: bArmL,
        armR: bArmR,
        tilt: -3 * bLookClock + bChin * 3,
        lean: bLean - 1.2 * bLookClock,
        bob: bBob + breathe * 0.4,
        legs: standing ? undefined : { L: [0, 0], R: [0, 0] },
        lit: 1,
        shade: '#cdd4ec',
      });

      return {
        focus: 5.5,
        coc: 0,
        sat: 1.07,
        lift: [0.055, 0.045, 0.09],
        tint: [1, 1, 1],
        bloom: 0.25,
        vignette: 0.20,
      };
    },
    dispose() {
      tears.forEach((tr) => { scene.remove(tr.tmesh); tr.tmesh.geometry.dispose(); tr.tm.dispose(); });
      disposeToon(mascot, scene);
      disposeToon(dorothy, scene);
      disposeToon(believerM, scene);
      disposeGroup(g, scene);
    },
  };
}

export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
