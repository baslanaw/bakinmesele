// ch02.js — Bölüm 2: "Sızma" (üniversite ofisi -> grubun salonu -> üç gizli not köşesi)
// Çekim listesi kelimelere bağlıdır (voice/ch02_words.json, bölüm-yerel saniye):
//  0.0  Üç psikolog         üçü ofisten salona doğru sessizce yürür (3'lü orta plan)
//  2.7  Leon Festinger      Festinger orta plan + isim etiketi
//  3.9  Henry Riecken       Riecken orta plan
//  5.1  Stanley Schachter   Schachter orta plan
//  6.2  duyduğunda          üçlü, bakışırlar
//  8.1  düşündü:            maskot kameraya (soru) — pattern: mascot_direct_question
// 13.0  Bunu görmenin       üçü salona yürür
// 14.4  içeriden            salon: inananlar oturuyor, üçü yerleşir
// 16.1  Araştırmacılar      oturan üçlü orta plan
// 19.0  inanan biri gibi    Riecken yakın: inanıyormuş gibi (eller göğüste)
// 20.4  gruba katıldı       salon geniş: pasif kalırlar, sonra sessizce kalkıp ayrılırlar
// 25.0  banyoda,            banyo köşesi: Festinger gizli not (overhead_wide ile geriye açılır)
// 26.2  verandada           veranda: Riecken not alır
// 28.0  otel odalarında     otel: Schachter yatak kenarında yazar, defteri saklar
// 29.3  Bu ayrıntıyı        maskot kameraya, parmak kaldırır
// 33.8  Festinger'in merak  ofis: Festinger yazı tahtasının önünde
// 36.2  İnanç yanlış        tahta: İNANÇ ≠ KANIT
// 40.9  Cevabı              maskot + gece yarısı saati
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
  buildTable,
  buildLowChair,
  buildRug,
  addPendantLamp,
  makeChalkboardTex,
  makeNightWindowTex,
  makeNameplateTex,
  makePatternTex,
  makeClockTex,
  createCharacter,
  shot,
  ramp,
  lerp,
  pathAt,
  sitDip,
  makeNameLabel,
  writingPose,
  nodAt,
} from './shared.js';

export const LOOK = {
  festinger: LOOKS.festinger,
  riecken: LOOKS.riecken,
  schachter: LOOKS.schachter,
  believerWoman: LOOKS.believerWoman,
  believerMan: LOOKS.believerMan,
};

let inst = null;

// düzen (x ekseni boyunca): ofis | salon | üç not köşesi
const OFF = { board: -7.6, mascot: -10.2 };
const CHAIR_Z = -2.1;                    // minder önü z = CHAIR_Z + 0.03 + 0.30 = -1.77 ; kart 6 cm önde
const SEAT_Z = CHAIR_Z + 0.33 + 0.06;
const SEATS = { W: -1.0, M: 0.4, F: 1.7, R: 3.2, S: 4.7 };
const NOOK = { banyo: 5.8, veranda: 7.7, otel: 9.6 };
const NOOK_Z = -3.5;

function buildNooks(g) {
  const lights = [];
  const sconce = (x, y, z, col = '#ffdca4', inten = 3.2) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.9, 1.0) }));
    bulb.position.set(x, y, z); bulb.layers.set(1); g.add(bulb);
    const pl = new THREE.PointLight(col, inten, 9, 1); pl.position.set(x, y, z + 0.5); g.add(pl); lights.push(pl);
  };
  const panel = (x, w, h, tex) => {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.06), mat('#5a4a68'));
    fr.position.set(x, h / 2 + 0.07, -4.5); g.add(fr);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat('#ffffff', { map: tex }));
    p.position.set(x, h / 2 + 0.07, -4.46); g.add(p);
  };

  // ---- banyo: karolu duvar, yuvarlak ayna, lavabo, aplik
  const bx = NOOK.banyo;
  panel(bx, 1.9, 2.7, makePatternTex('tile', '#cfeef0', '#8fc4c9'));
  const mirFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 28), mat('#7a6a8a'));
  mirFrame.rotation.x = Math.PI / 2; mirFrame.position.set(bx, 1.95, -4.4); g.add(mirFrame);
  const mir = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 28), mat('#e6f6ff'));
  mir.rotation.x = Math.PI / 2; mir.position.set(bx, 1.95, -4.37); g.add(mir);
  const sinkTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 0.46), mat('#f4f1ec'));
  sinkTop.position.set(bx + 0.45, 0.9, -4.12); sinkTop.castShadow = true; g.add(sinkTop);
  const sinkLeg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.84, 0.2), mat('#dcd6cf'));
  sinkLeg.position.set(bx + 0.45, 0.42, -4.16); g.add(sinkLeg);
  const tap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.06), mat('#c9a96a'));
  tap.position.set(bx + 0.45, 1.05, -4.28); g.add(tap);
  const matB = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), mat('#5d93a8'));
  matB.rotation.x = -Math.PI / 2; matB.position.set(bx, 0.02, -3.7); matB.receiveShadow = true; g.add(matB);
  sconce(bx - 0.75, 2.2, -4.36);

  // ---- veranda: gece manzarası, korkuluk, fener
  const vx = NOOK.veranda;
  panel(vx, 1.9, 2.7, makeNightWindowTex());
  const floorV = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), mat('#8a6a50'));
  floorV.rotation.x = -Math.PI / 2; floorV.position.set(vx, 0.02, -3.75); floorV.receiveShadow = true; g.add(floorV);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 0.08), mat('#6b4d3a'));
  rail.position.set(vx, 1.0, -4.15); rail.castShadow = true; g.add(rail);
  for (let i = 0; i < 6; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.06), mat('#7d5c46'));
    post.position.set(vx - 0.85 + i * 0.34, 0.5, -4.15); g.add(post);
  }
  sconce(vx + 0.78, 2.1, -4.36, '#ffcf8a', 3.0);

  // ---- otel odası: çizgili duvar kâğıdı, yatak, komodin + lamba
  const hx = NOOK.otel;
  panel(hx, 1.9, 2.7, makePatternTex('stripe', '#e9d9b8', '#d8bd86'));
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.92), mat('#5a4a68'));
  bedBase.position.set(hx - 0.1, 0.1, -3.85); bedBase.castShadow = true; bedBase.receiveShadow = true; g.add(bedBase);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.15, 0.88), mat('#e6d6c0'));
  mattress.position.set(hx - 0.1, 0.285, -3.85); mattress.castShadow = true; mattress.receiveShadow = true; g.add(mattress);
  const headb = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.75, 0.08), mat('#7a4e44'));
  headb.position.set(hx - 0.1, 0.45, -4.34); headb.castShadow = true; g.add(headb);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.28), mat('#fff6e6'));
  pillow.position.set(hx - 0.1, 0.4, -4.1); g.add(pillow);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.36), mat('#8a5e44'));
  stand.position.set(hx + 0.82, 0.25, -4.2); stand.castShadow = true; g.add(stand);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.22, 10), mat('#4a3c58'));
  lampBase.position.set(hx + 0.82, 0.61, -4.2); g.add(lampBase);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 14, 1, true), mat('#f2c27a', { side: THREE.DoubleSide }));
  lampShade.position.set(hx + 0.82, 0.82, -4.2); g.add(lampShade);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.9, 1.0) }));
  lampBulb.position.set(hx + 0.82, 0.8, -4.2); lampBulb.layers.set(1); g.add(lampBulb);
  const lampPl = new THREE.PointLight('#ffd8a0', 3.2, 9, 1); lampPl.position.set(hx + 0.6, 1.0, -3.7); g.add(lampPl);
  return lights;
}

export function setup(ctx, chMeta) {
  const { scene } = ctx;
  const g = new THREE.Group();
  scene.add(g);

  // Palet: pal_amfi_hardal — aydınlık geniş oda (22 m): ofis | salon | not köşeleri
  buildClosedRoom(g, { w: 22, h: 5.6, d: 9.2, wall: '#e2e9f4', sideWall: '#cbd6e8', floor: '#c4a07a', ceil: '#f0f4fa' });
  // Duvarda boyalı şerit (süsleme)
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.22, 0.04), mat('#4a6482'));
  frieze.position.set(0, 1.25, -4.53); g.add(frieze);
  const frieze2 = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.08, 0.04), mat('#d49a3a'));
  frieze2.position.set(0, 1.42, -4.53); g.add(frieze2);

  // ---- OFİS: yazı tahtası, çalışma masası, kitaplık
  const boardW = 2.8, boardH = 1.55;
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.16, boardH + 0.16, 0.08), mat('#6a4a3a'));
  bFrame.position.set(OFF.board, 2.65, -4.46); g.add(bFrame);
  const bFace = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), mat('#ffffff', { map: makeChalkboardTex() }));
  bFace.position.set(OFF.board, 2.65, -4.40); g.add(bFace);
  buildTable(g, { x: OFF.board - 1.9, z: -3.3, w: 1.7, h: 0.76, d: 0.8, topCol: '#c08850', legCol: '#3a4a68' });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.4), mat('#7a5a44'));
  shelf.position.set(-10.2, 1.15, -4.3); shelf.castShadow = true; g.add(shelf);
  const bookCols = ['#c85d4b', '#4a6482', '#d49a3a', '#6a8f6a', '#8a5a8a'];
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 7; i++) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.28), mat(bookCols[(i + r * 2) % bookCols.length]));
      bk.position.set(-10.7 + i * 0.145, 0.38 + r * 0.55, -4.08); g.add(bk);
    }
  }

  // ---- SALON: pencere, alçak koltuk sırası, halı, saat
  const winX = -1.6;
  const wFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.9, 0.08), mat('#5a5a7a'));
  wFrame.position.set(winX, 2.7, -4.46); g.add(wFrame);
  const wPane = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.7), mat('#ffffff', { map: makeNightWindowTex() }));
  wPane.position.set(winX, 2.7, -4.40); g.add(wPane);
  buildRug(g, { x: 1.9, z: -1.6, w: 9.0, d: 2.8, col: '#a8665a', edge: '#e6b86a' });
  const seatCols = { W: '#5aa3b0', M: '#a08468', F: '#d8a252', R: '#5c9ab0', S: '#7d8cc0' };
  for (const k of Object.keys(SEATS)) buildLowChair(g, { x: SEATS[k], z: CHAIR_Z, seatTop: 0.36, seatCol: seatCols[k], frameCol: '#6a78ac' });
  const clockTex = [makeClockTex(11, 58, '23:58'), makeClockTex(11, 59, '23:59'), makeClockTex(12, 0, '00:00')];
  const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), mat('#ffffff', { map: clockTex[0] }));
  const clockFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.06), mat('#5a4a68'));
  clockFrame.position.set(2.6, 3.1, -4.46); g.add(clockFrame);
  clockFace.position.set(2.6, 3.1, -4.41); g.add(clockFace);

  const nookLights = buildNooks(g);

  // ---- aydınlatma
  addPendantLamp(g, -6.4, 3.96, -1.0, { shadeCol: '#d49a3a', cordLen: 1.64, col: '#ffe2aa', intensity: 5.0 });
  addPendantLamp(g, 1.2, 3.96, -1.2, { shadeCol: '#4a6482', cordLen: 1.64, col: '#ffdca4', intensity: 5.0 });
  const hemi = new THREE.HemisphereLight('#d2e2ff', '#8a96b8', 1.7);
  g.add(hemi);
  const key = new THREE.SpotLight('#ffe8bc', 6.6, 30, Math.PI / 2.5, 0.48, 1);
  key.position.set(0.5, 4.8, 2.8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  g.add(key);
  g.add(key.target);

  const mascot = createCharacter(MASCOT_LOOK, scene);
  const fest = createCharacter(LOOKS.festinger, scene);
  const riec = createCharacter(LOOKS.riecken, scene);
  const scha = createCharacter(LOOKS.schachter, scene);
  const bW = createCharacter(LOOKS.believerWoman, scene);
  const bM = createCharacter(LOOKS.believerMan, scene);
  const labels = {
    F: makeNameLabel(scene, makeNameplateTex('FESTINGER', 'PSİKOLOG', '#ffcb66')),
    R: makeNameLabel(scene, makeNameplateTex('RIECKEN', 'PSİKOLOG', '#9be3f0')),
    S: makeNameLabel(scene, makeNameplateTex('SCHACHTER', 'PSİKOLOG', '#ff9c8a')),
  };

  const mScale = charScaleForFormat(0.84, ctx);
  const pScale = charScaleForFormat(0.9, ctx);

  // ---- yollar (x, z) — her satır: o andaki konum; farklıysa yürür
  const PF = [
    { t: 0, x: -8.4, z: -0.9 }, { t: 2.8, x: -7.4, z: -0.9 }, { t: 9.9, x: -7.4, z: -0.9 }, { t: 15.8, x: SEATS.F, z: SEAT_Z },
    { t: 22.0, x: SEATS.F, z: SEAT_Z }, { t: 24.9, x: NOOK.banyo - 0.25, z: NOOK_Z }, { t: 31.0, x: NOOK.banyo - 0.25, z: NOOK_Z },
  ];
  const PR = [
    { t: 0, x: -7.0, z: -0.5 }, { t: 2.8, x: -5.4, z: -0.5 }, { t: 10.5, x: -5.4, z: -0.5 }, { t: 15.8, x: SEATS.R, z: SEAT_Z },
    { t: 22.6, x: SEATS.R, z: SEAT_Z }, { t: 26.1, x: NOOK.veranda - 0.15, z: NOOK_Z },
  ];
  const PS = [
    { t: 0, x: -5.6, z: -1.2 }, { t: 2.8, x: -3.4, z: -1.2 }, { t: 11.2, x: -3.4, z: -1.2 }, { t: 15.8, x: SEATS.S, z: SEAT_Z },
    { t: 23.3, x: SEATS.S, z: SEAT_Z }, { t: 27.2, x: NOOK.otel - 0.3, z: -3.29 },
  ];
  const SIT = { F: [15.8, 22.0], R: [15.8, 22.6], S: [15.8, 23.3] };   // oturma aralığı (başlangıç, kalkış)
  const S_BED = 27.2;                                                      // Schachter yatağa oturur

  const shots = [
    shot(0.0, [-6.4, 0.95, -0.9], { d: 4.8, az: 6, y: 1.5, fov: 38, creep: 0.05, drift: 0.05 }),
    shot(2.7, [-7.4, 1.2, -0.9], { d: 3.2, az: 10, y: 1.4, fov: 32, dur: 1.0, creep: 0.08, drift: 0.04 }),
    shot(3.9, [-5.4, 1.2, -0.5], { d: 3.2, az: -10, y: 1.4, fov: 32, dur: 0.9, creep: 0.08, drift: 0.04 }),
    shot(5.1, [-3.4, 1.2, -1.2], { d: 3.2, az: 8, y: 1.4, fov: 32, dur: 0.9, creep: 0.08, drift: 0.04 }),
    shot(6.2, [-5.4, 0.95, -0.9], { d: 4.7, az: -6, y: 1.5, fov: 36, dur: 1.1, creep: 0.06, drift: 0.05 }),
    shot(8.1, [OFF.mascot + 0.2, 1.1, -1.3], { d: 3.8, az: 20, y: 1.4, fov: 36, dur: 1.3, creep: 0.06, drift: 0.04 }),
    shot(13.0, [-1.8, 0.95, -1.2], { d: 4.5, az: -5, y: 1.5, fov: 36, dur: 1.3, creep: 0.06, drift: 0.05 }),
    shot(14.4, [1.7, 0.9, -1.8], { d: 5.6, az: 5, y: 1.5, fov: 38, dur: 1.2, creep: 0.05, drift: 0.05 }),
    shot(16.1, [3.2, 0.85, -1.8], { d: 3.9, az: -8, y: 1.3, fov: 34, dur: 1.1, creep: 0.07, drift: 0.04 }),
    shot(19.0, [SEATS.R, 0.85, -1.8], { d: 2.4, az: 12, y: 1.2, fov: 23, dur: 1.0, creep: 0.08, drift: 0.03 }),
    shot(20.4, [1.8, 0.85, -1.8], { d: 6.4, az: 0, y: 1.5, fov: 38, dur: 1.2, creep: 0.05, drift: 0.05 }),
    shot(25.0, [NOOK.banyo + 0.1, 1.1, NOOK_Z], { d: 2.7, az: 10, y: 1.5, fov: 30, dur: 1.5, creep: 0.05, drift: 0.04 }),
    shot(26.3, [NOOK.veranda, 1.1, NOOK_Z], { d: 2.7, az: -8, y: 1.5, fov: 30, dur: 1.1, creep: 0.05, drift: 0.04 }),
    shot(28.6, [NOOK.otel - 0.2, 0.95, -3.4], { d: 2.8, az: 0, y: 1.4, fov: 32, dur: 1.0, creep: 0.05, drift: 0.04 }),
    shot(29.3, [0.2, 1.05, -0.3], { d: 3.4, az: 6, y: 1.4, fov: 36, dur: 1.4, creep: 0.07, drift: 0.04 }),
    shot(33.8, [-6.6, 1.05, -3.1], { d: 3.2, az: 12, y: 1.4, fov: 32, dur: 1.3, creep: 0.06, drift: 0.04 }),
    shot(36.2, [-7.0, 1.75, -3.9], { d: 4.3, az: -8, y: 1.5, fov: 44, dur: 1.2, creep: 0.05, drift: 0.04 }),
    shot(40.8, [0.2, 1.0, -0.3], { d: 3.2, az: 6, y: 1.3, fov: 36, dur: 1.5, creep: 0.06, drift: 0.04 }),
    shot(41.9, [1.2, 2.1, -1.5], { d: 4.4, az: 4, y: 1.6, fov: 42, dur: 1.2, creep: 0.05, drift: 0.04 }),
  ];
  const camPath = new CamPath(
    shots.map((k) => camForFormat(k, ctx, { chestY: 1.05 })),
    { fps: ctx.fps || 30 }
  );
  const pis = chMeta?.pattern_interrupts || chMeta?.pattern_interrupt || [];
  const MASC_P2 = { x: 0.2, z: -0.3 };
  let clockIdx = 0;

  const walkArms = [10, 8];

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
      // ana ışık kameranın baktığı yere eşlik eder (22 m'lik oda)
      key.position.set(st.look.x + 0.8, 4.8, 2.8);
      key.target.position.set(st.look.x, 0, -1.5);
      key.target.updateMatrixWorld();

      // saat: gece yarısına yaklaşır
      const ci = tLocal >= 42.1 ? 2 : tLocal >= 41.3 ? 1 : 0;
      if (ci !== clockIdx) { clockIdx = ci; clockFace.material.map = clockTex[ci]; clockFace.material.needsUpdate = true; }

      const mouth = flap(ctx.env, tLocal);

      // ---------------- Festinger
      {
        const p = pathAt(tLocal, PF);
        const seated = tLocal >= SIT.F[0] && tLocal < SIT.F[1];
        const inBanyo = tLocal >= 24.9 && tLocal < 31.0;
        const hidden = tLocal >= 31.0 && tLocal < 32.0;                 // banyodan ofise geçiş (kamera maskotta, ikisi de kadraj dışı)
        const inOffice = tLocal >= 32.0;
        const wp = writingPose(tLocal, 1);
        let arms = { armL: [10, -60], armR: [-6, -78] };
        if (tLocal < 2.8) arms = { armL: walkArms, armR: walkArms };
        else if (tLocal < 9.9) arms = { armL: [12, -66], armR: [-8, -82], propL: 'clipboard' };
        else if (p.walking) arms = { armL: walkArms, armR: walkArms };
        else if (seated) arms = { armL: [-16, -78], armR: [-16, -78] };
        else if (inBanyo && tLocal >= 25.4) {
          // gizli not: yazar, 27.2'de omzunun üstünden bakar, 27.6'dan sonra tekrar yazar
          arms = tLocal > 27.0 && tLocal < 27.6 ? { armL: [-16, -78], armR: [-16, -78] } : wp;
        } else if (inOffice) arms = tLocal > 36.0 ? { armL: [-14, -80], armR: [34, -26] } : { armL: [-16, -78], armR: [-16, -78] };
        const dip = sitDip(tLocal, [SIT.F[0], SIT.F[1]]);
        let X = p.x, Z = p.z;
        if (inOffice) { X = -6.3; Z = -3.0; }
        fest.place(X, p.y + (seated ? 0.07 : 0), Z, ctx.cam, [1, 1, 1], pScale, 0, 0, dip);
        fest.castFrom(key.position);
        if (hidden) fest.hide(); else fest.show();
        const lookDir = tLocal >= 6.2 && tLocal < 8.1 ? 0.6 : inBanyo ? (tLocal > 26.8 && tLocal < 27.6 ? -0.65 : -0.15) : inOffice ? (tLocal > 36 ? 0.5 : -0.3) : seated ? -0.3 : 0.25;
        fest.draw({
          seated,
          legL: p.walking ? p.stepL : 0,
          legR: p.walking ? p.stepR : 0,
          ...arms,
          mouth: 0,
          blink: blinkAt(tLocal, 211, [2.0, 9.5, 22.0, 34.0]),
          expr: inBanyo && tLocal > 26.8 && tLocal < 27.6 ? 'surprised' : seated ? 'neutral' : 'focused',
          lid: seated && tLocal > 18.5 ? 0.45 : 0,
          look: lookDir,
          lookY: inOffice && tLocal < 36 ? -0.3 : 0,
          lit: 1,
          shade: '#d4cde0',
        });
        labels.F.set(X, 1.85, Z, ctx.cam, ramp(tLocal, 2.8, 3.1) * (1 - ramp(tLocal, 6.0, 6.3)));
      }

      // ---------------- Riecken
      {
        const p = pathAt(tLocal, PR);
        const seated = tLocal >= SIT.R[0] && tLocal < SIT.R[1];
        const onVeranda = tLocal >= 26.1;
        const wp = writingPose(tLocal + 0.7, 1.15);
        let arms = { armL: [10, -60], armR: [-6, -78] };
        if (tLocal < 2.8 || p.walking) arms = { armL: walkArms, armR: walkArms };
        else if (tLocal < 10.5) arms = { armL: [24, -48], armR: [24, -48] };                       // eller cepte
        else if (seated) arms = tLocal >= 18.6 ? { armL: [-16, -90 + Math.sin(tLocal * 1.5) * 3], armR: [-16, -90] } : { armL: [-16, -78], armR: [-16, -78] };
        else if (onVeranda) arms = wp;
        const dip = sitDip(tLocal, [SIT.R[0], SIT.R[1]]);
        const nodA = nodAt(tLocal, 19.4, 3, 1.4);
        riec.place(p.x, p.y + (seated ? 0.07 : 0), p.z, ctx.cam, [1, 1, 1], pScale, 0, 0, dip);
        riec.castFrom(key.position);
        riec.draw({
          seated,
          legL: p.walking ? p.stepL : 0,
          legR: p.walking ? p.stepR : 0,
          ...arms,
          mouth: 0,
          blink: blinkAt(tLocal, 223, [3.2, 12.1, 20.5, 31.0]),
          expr: seated && tLocal >= 18.6 ? 'smile' : 'neutral',
          lid: seated && tLocal >= 18.6 && tLocal < 20.8 ? 0.55 : 0,
          look: tLocal >= 6.2 && tLocal < 7.4 ? -0.6 : tLocal >= 7.4 && tLocal < 8.1 ? 0.6 : onVeranda ? (tLocal > 28 ? 0.3 : -0.2) : seated ? 0.1 : 0.2,
          lookY: seated ? nodA.lookY : 0,
          bob: seated ? nodA.bob : 0,
          lit: 1,
          shade: '#cdd4ec',
        });
        labels.R.set(p.x, 1.85, p.z, ctx.cam, ramp(tLocal, 3.9, 4.2) * (1 - ramp(tLocal, 6.0, 6.3)));
      }

      // ---------------- Schachter
      {
        const p = pathAt(tLocal, PS);
        const seatedRow = tLocal >= SIT.S[0] && tLocal < SIT.S[1];
        const onBed = tLocal >= S_BED;
        const seated = seatedRow || onBed;
        const wp = writingPose(tLocal + 1.3, 0.9);
        // defteri saklar: 28.9-29.4 arası defter göğse çekilir
        const hiding = tLocal >= 28.9 && tLocal < 31.0;
        let arms = { armL: [10, -60], armR: [-6, -78] };
        if (tLocal < 2.8 || p.walking) arms = { armL: walkArms, armR: walkArms };
        else if (tLocal < 11.2) arms = { armL: [-14, -80], armR: [-14, -84] };                    // kollar kavuşturulmuş gibi
        else if (seatedRow) arms = { armL: [-16, -78], armR: [-16, -78] };
        else if (onBed) arms = hiding ? { armL: [-16, -78], armR: [-16, -78] } : wp;
        const swaps = [SIT.S[0], SIT.S[1], S_BED];
        const dip = sitDip(tLocal, swaps);
        scha.place(p.x, p.y + (seated ? (onBed ? 0.0 : 0.07) : 0), p.z, ctx.cam, [1, 1, 1], pScale, 0, 0, dip);
        scha.castFrom(key.position);
        scha.draw({
          seated,
          legL: p.walking ? p.stepL : 0,
          legR: p.walking ? p.stepR : 0,
          ...arms,
          mouth: 0,
          blink: blinkAt(tLocal, 237, [4.5, 14.0, 24.5, 35.5]),
          expr: onBed && hiding ? 'smile' : 'focused',
          look: tLocal >= 6.2 && tLocal < 8.1 ? -0.6 : onBed ? (hiding ? -0.5 : 0.2) : seatedRow ? 0.25 : 0.3,
          lit: 1,
          shade: '#cdd4ec',
        });
        labels.S.set(p.x, 1.85, p.z, ctx.cam, ramp(tLocal, 5.1, 5.4) * (1 - ramp(tLocal, 6.0, 6.3)));
      }

      // ---------------- Grup üyeleri (oturanlar): kadın ve erkek
      {
        const nodW = nodAt(tLocal, 21.0, 2, 1.0);
        bW.place(SEATS.W, 0.07, SEAT_Z, ctx.cam, [1, 1, 1], pScale * 0.98, 0);
        bW.castFrom(key.position);
        bW.draw({
          seated: true,
          armL: [-16, -78], armR: [-16, -78],
          mouth: 0,
          blink: blinkAt(tLocal, 249, [17.0, 25.0, 33.5]),
          expr: 'neutral',
          lid: 0.4,
          look: 0.35,
          lookY: nodW.lookY,
          bob: nodW.bob,
          lit: 1,
          shade: '#d4cde0',
        });
        bM.place(SEATS.M, 0.07, SEAT_Z, ctx.cam, [1, 1, 1], pScale, 0);
        bM.castFrom(key.position);
        bM.draw({
          seated: true,
          armL: [-16, -80], armR: [-16, -80],
          mouth: 0,
          blink: blinkAt(tLocal, 259, [16.5, 24.0, 33.0]),
          expr: 'focused',
          lid: 0.35,
          look: -0.3,
          lit: 1,
          shade: '#cdd4ec',
        });
      }

      // ---------------- Maskot (anlatıcı): ofis köşesinde (8.1-13), sonra salonun önünde (29.3-)
      {
        const mg = talkGesture(tLocal, mouth, 202, [0, 2, 1, 5, 0]);
        let X, Z, walking = false, stepL = 0, stepR = 0, vis = false;
        if (tLocal >= 6.4 && tLocal < 13.1) {
          const u = pathAt(tLocal, [{ t: 6.4, x: -10.8, z: -1.3 }, { t: 7.9, x: OFF.mascot, z: -1.3 }]);
          X = u.x; Z = u.z; walking = u.walking; stepL = u.stepL; stepR = u.stepR; vis = true;
        } else if (tLocal >= 27.8) {
          const u = pathAt(tLocal, [{ t: 27.8, x: -1.6, z: MASC_P2.z }, { t: 29.2, x: MASC_P2.x, z: MASC_P2.z }]);
          X = u.x; Z = u.z; walking = u.walking; stepL = u.stepL; stepR = u.stepR; vis = true;
        }
        if (vis) {
          mascot.show();
          const q = tLocal >= 8.2 && tLocal < 13.0;
          let arms = {};
          if (tLocal >= 29.3 && tLocal < 31.0) arms = { armL: [-16, -78], armR: [38, -30 + Math.sin(tLocal * 3) * 3] };   // parmak/el kaldırır
          mascot.place(X, 0, Z, ctx.cam, [1, 1, 1], mScale, 0);
          mascot.castFrom(key.position);
          mascot.draw({
            ...mg,
            ...arms,
            legL: walking ? stepL : 0,
            legR: walking ? stepR : 0,
            mouth,
            blink: blinkAt(tLocal, 202, [1.5, 7.2, 16.4, 27.1, 37.8, 41.0]),
            expr: q ? (tLocal < 9.6 ? 'surprised' : 'worried') : tLocal >= 29.3 && tLocal < 33.0 ? 'focused' : tLocal >= 40.8 ? 'smug' : 'smile',
            look: tLocal < 13 ? 0.35 : 0.0,
            tilt: q ? 5 : 0,
            lit: 1,
            shade: '#cdd4ec',
          });
        } else mascot.hide();
      }

      return {
        focus: 5.5,
        coc: 0,
        sat: 1.06,
        lift: [0.06, 0.05, 0.095],
        tint: [1, 1, 1],
        bloom: 0.22,
        vignette: 0.16,
      };
    },
    dispose() {
      for (const l of Object.values(labels)) l.dispose();
      disposeToon(mascot, scene);
      disposeToon(fest, scene);
      disposeToon(riec, scene);
      disposeToon(scha, scene);
      disposeToon(bW, scene);
      disposeToon(bM, scene);
      disposeGroup(g, scene);
    },
  };
}

export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
