// ch01.js — Bölüm 1: "Kehanet" (1950'ler oturma odası, gece; sıcak lamba + mavi gece penceresi)
// Çekim listesi kelimelere bağlıdır (voice/ch01_words.json, bölüm-yerel saniye):
//  0.0  Dünya            mascot takvimin yanında, orta plan (hook)
//  1.5  1954'te          takvim yakın plan
//  3.7  Chicago'da       Dorothy orta plan (kanepede oturuyor)
//  6.4  mesajlar         Dorothy yakın plan: otomatik yazı (kalem kâğıda değer)
//  8.9  Clarion          Clarion panosu + mascot (geniş-orta)
// 14.0  sel              pano yakın plan: su yükselir
// 19.8  daire            pano sağ üst: uçan daire yaklaşır
// 23.4  grup             grup toplanır (3'lü geniş-orta)
// 27.7  ciddiye aldı     iki kişilik yakın: ciddi baş sallama
// 31.1  takvimdi         takvim, ikinci açı
// 32.5  Şimdi gülmek     mascot kameraya (orta)
// 38.6  asıl soru        pano başlığı yakın plan (00:00)
// 41.0  geçtiğinde       Dorothy bekleyiş yakın plan
// 42.6  Ve cevap         mascot orta-yakın, bilen gülümseme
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
  buildSofa,
  buildTable,
  buildRug,
  addPendantLamp,
  addFloorLamp,
  makeNightWindowTex,
  makeCalendarTex,
  createClarionBoard,
  walkApproach,
  createCharacter,
  shot,
  ramp,
  lerp,
  writingPose,
  nodAt,
} from './shared.js';

export const LOOK = {
  dorothy: LOOKS.dorothy,
  believerWoman: LOOKS.believerWoman,
  believerMan: LOOKS.believerMan,
};

let inst = null;

export function setup(ctx, chMeta) {
  const { scene } = ctx;
  const isLong = ctx.format === 'long';
  const g = new THREE.Group();
  scene.add(g);

  // Palet: pal_gece_kehribar — aydınlık, okunaklı oda (saf siyah yok)
  buildClosedRoom(g, {
    w: 13.8,
    h: 5.6,
    d: 9.2,
    wall: '#7d93cf',
    sideWall: '#8da2d8',
    floor: '#c09a72',
    ceil: '#e8eef9',
  });
  buildRug(g, { x: 0, z: -1.0, w: 4.2, d: 2.8, col: '#b8645c', edge: '#f0c27a' });

  // Kanepe (arka merkez) + sehpa (önde; oturan kişinin dizlerinden uzak)
  buildSofa(g, { x: 0, z: -2.15, fabric: '#7692d2', trim: '#5870b4', wood: '#7a5640', seatTop: 0.36 });
  buildTable(g, { x: 1.35, z: -0.55, w: 0.95, h: 0.50, d: 0.55, topCol: '#b8844e', legCol: '#3c4a78' });
  addFloorLamp(g, 3.7, -3.4, { h: 1.5 });

  // Sağ pencere
  const winW = 2.1, winH = 1.85, winX = 3.1, winZ = -4.46;
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.18, winH + 0.18, 0.08), mat('#5f5072'));
  winFrame.position.set(winX, 2.75, winZ);
  g.add(winFrame);
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), mat('#ffffff', { map: makeNightWindowTex() }));
  winPane.position.set(winX, 2.75, winZ + 0.05);
  g.add(winPane);

  // Sol duvar: 21 Aralık 1954 takvimi
  const calX = -2.95, calSize = 1.04, calY = 2.65;
  const calFrame = new THREE.Mesh(new THREE.BoxGeometry(calSize + 0.12, calSize + 0.12, 0.06), mat('#6a4654'));
  calFrame.position.set(calX, calY, -4.46);
  g.add(calFrame);
  const calFace = new THREE.Mesh(new THREE.PlaneGeometry(calSize, calSize), mat('#ffffff', { map: makeCalendarTex() }));
  calFace.position.set(calX, calY, -4.41);
  g.add(calFace);

  // Arka merkez pano: Clarion + uçan daire + sel (hareketli doku)
  const brdW = 2.55, brdH = 1.44, brdX = 0, brdY = 2.72;
  const brdFrame = new THREE.Mesh(new THREE.BoxGeometry(brdW + 0.16, brdH + 0.16, 0.08), mat('#44558c'));
  brdFrame.position.set(brdX, brdY, -4.46);
  g.add(brdFrame);
  const board = createClarionBoard();
  const brdFace = new THREE.Mesh(new THREE.PlaneGeometry(brdW, brdH), mat('#ffffff', { map: board.tex }));
  brdFace.position.set(brdX, brdY, -4.40);
  g.add(brdFace);

  // Aydınlatma: sıcak tavan lambası + zemin lambası + mavi pencere dolgusu + gölge ışığı
  addPendantLamp(g, 0, 3.92, -0.5, { shadeCol: '#f2b866', cordLen: 1.68, col: '#ffe1a4', intensity: 6.0 });
  const hemi = new THREE.HemisphereLight('#d2e2ff', '#8a96c0', 1.85);
  g.add(hemi);
  const wallFill = new THREE.PointLight('#e0eaff', 3.6, 16, 1);
  wallFill.position.set(0, 2.8, -2.0);
  g.add(wallFill);
  const nightRim = new THREE.PointLight('#8aaaf5', 2.6, 12, 1);
  nightRim.position.set(winX - 0.6, 3.0, -3.2);
  g.add(nightRim);
  const key = new THREE.SpotLight('#ffe4ad', 7.0, 28, Math.PI / 2.7, 0.45, 1);
  key.position.set(-1.5, 4.7, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  g.add(key);
  g.add(key.target);

  const mascot = createCharacter(MASCOT_LOOK, scene);
  const dorothy = createCharacter(LOOKS.dorothy, scene);
  const believerW = createCharacter(LOOKS.believerWoman, scene);
  const believerM = createCharacter(LOOKS.believerMan, scene);

  const mascotScale = charScaleForFormat(0.84, ctx);
  const dorothyScale = charScaleForFormat(0.9, ctx);
  const groupScale = charScaleForFormat(0.88, ctx);

  // Dorothy kanepenin ortasında oturur (oturma minderinin ön kenarından ~6 cm önde: minder önü z = -1.39)
  const DOR = { x: 0, z: -1.33 };
  const MASC = { x: -2.1, z0: -2.7, x1: -3.3, z1: -2.2, x2: -3.3, z2: -0.5 };
  const DOR_Y = 0.07;

  const shots = [
    shot(0.0, [-2.5, 1.6, -3.3], { d: 3.5, az: 15, y: 1.5, fov: 52, creep: 0.06, drift: 0.05 }),
    shot(1.5, [-2.95, 2.85, -4.4], { d: 3.2, az: -8, y: 2.7, fov: 30, dur: 1.1, creep: 0.08, drift: 0.04 }),
    shot(3.7, [0, 0.8, DOR.z], { d: 3.0, az: 14, y: 1.1, fov: 38, dur: 1.3, creep: 0.07, drift: 0.05 }),
    shot(6.4, [0.02, 0.85, DOR.z], { d: 2.2, az: -14, y: 1.05, fov: 32, dur: 1.0, creep: 0.08, drift: 0.03 }),
    shot(8.9, [-0.9, 1.7, -3.9], { d: 6.2, az: -4, y: 1.0, fov: 34, dur: 1.3, creep: 0.05, drift: 0.05 }),
    shot(14.0, [0, 2.55, -4.4], { d: 3.0, az: 8, y: 2.3, fov: 32, dur: 1.3, creep: 0.05, drift: 0.04 }),
    shot(19.8, [0.8, 2.2, -4.4], { d: 2.9, az: -12, y: 2.4, fov: 30, dur: 1.3, creep: 0.05, drift: 0.04 }),
    shot(23.4, [0.15, 0.95, -1.4], { d: 3.9, az: -6, y: 1.4, fov: 36, dur: 1.4, creep: 0.05, drift: 0.05 }),
    shot(27.7, [0, 1.1, -1.3], { d: 3.6, az: 12, y: 1.35, fov: 34, dur: 1.2, creep: 0.07, drift: 0.04 }),
    shot(31.1, [-2.95, 2.6, -4.4], { d: 2.7, az: 28, y: 2.2, fov: 30, dur: 1.0, creep: 0.08, drift: 0.04 }),
    shot(32.5, [MASC.x2, 1.05, MASC.z2], { d: 3.2, az: 40, y: 1.35, fov: 38, dur: 1.1, creep: 0.08, drift: 0.04 }),
    shot(38.6, [0, 3.0, -4.4], { d: 2.8, az: 0, y: 2.6, fov: 32, dur: 1.3, creep: 0.06, drift: 0.04 }),
    shot(41.0, [0, 1.0, DOR.z], { d: 2.3, az: -18, y: 1.3, fov: 28, dur: 1.1, creep: 0.08, drift: 0.03 }),
    shot(42.6, [MASC.x2, 1.2, MASC.z2], { d: 2.7, az: 25, y: 1.4, fov: 34, dur: 1.2, creep: 0.07, drift: 0.04 }),
  ];
  const camPath = new CamPath(
    shots.map((k) => camForFormat(k, ctx, { chestY: 1.05 })),
    { fps: ctx.fps || 30 }
  );

  const pis = chMeta?.pattern_interrupts || chMeta?.pattern_interrupt || [];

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

      // Pano animasyonu: sel 14.6'dan itibaren yükselir, daire 20.2'den itibaren yaklaşır
      board.update({ flood: 0.22 + 0.7 * ramp(tLocal, 14.4, 19.2), wave: tLocal * 2.2, saucer: ramp(tLocal, 20.2, 23.4) });

      // ---------------- Maskot (anlatıcı): takvimin yanında, sonra öne yürür
      const mouth = flap(ctx.env, tLocal);
      const mg = talkGesture(tLocal, mouth, 101, [0, 3, 2, 4, 1]);
      // 19.9-22.6: panonun yanından sol arkaya; 30.0-32.2: kameraya doğru öne (ikisi de kadrajın dışında)
      const mw1 = walkApproach(tLocal, 19.9, 2.7, MASC.x, MASC.x1, MASC.z0, MASC.z1);
      const mw2 = walkApproach(tLocal, 30.0, 2.2, MASC.x1, MASC.x2, MASC.z1, MASC.z2);
      const mWalk = tLocal >= 30.0 ? mw2 : mw1;
      const pointCal = tLocal < 3.0;
      const pointBoard = tLocal >= 9.0 && tLocal < 19.5;
      let mArms = {};
      if (pointCal) mArms = { armL: [40, -22], armR: [-16, -78] };
      else if (pointBoard) mArms = { armL: [-16, -78], armR: [38, -26 + Math.sin(tLocal * 2) * 4] };
      let mExpr = 'smile';
      if (tLocal >= 32.6 && tLocal < 34.2) mExpr = 'laugh';
      else if (tLocal >= 34.2 && tLocal < 38.5) mExpr = 'focused';
      else if (tLocal >= 38.5 && tLocal < 42.5) mExpr = 'worried';
      else if (tLocal >= 42.5) mExpr = 'smug';
      else if (tLocal >= 3.2 && tLocal < 3.7) mExpr = 'surprised';
      mascot.place(mWalk.x, mWalk.y, mWalk.z, ctx.cam, [1, 1, 1], mascotScale, 0);
      mascot.castFrom(key.position);
      mascot.draw({
        ...mg,
        ...mArms,
        legL: mWalk.walking ? mWalk.stepL : 0,
        legR: mWalk.walking ? mWalk.stepR : 0,
        mouth,
        blink: blinkAt(tLocal, 101, [1.4, 3.2, 11.8, 24.5, 34.2, 38.5]),
        expr: mExpr,
        look: pointCal ? -0.6 : pointBoard ? 0.5 : tLocal >= 32.5 ? 0.0 : 0.3,
        lit: 1,
        shade: '#cdd4ec',
      });

      // ---------------- Dorothy: kanepede oturur; 6.2'den itibaren otomatik yazı (kalem kâğıda değer)
      const writing = tLocal >= 6.2 && tLocal < 25.3 ? ramp(tLocal, 6.2, 6.9) : 0;
      const wp = writingPose(tLocal, 1);
      const rest = { armL: [10, -66], armR: [-4, -80], propL: 'clipboard', propR: 'pen' };
      const dArms = writing > 0.5 ? wp : rest;
      let dExpr = 'neutral';
      if (tLocal >= 3.7 && tLocal < 6.2) dExpr = 'proud';
      else if (tLocal >= 25.3 && tLocal < 31.0) dExpr = 'proud';
      else if (tLocal >= 31.0 && tLocal < 41.0) dExpr = 'focused';
      else if (tLocal >= 41.0) dExpr = 'worried';
      const trance = writing > 0.5;
      dorothy.place(DOR.x, DOR_Y, DOR.z, ctx.cam, [1, 1, 1], dorothyScale, 0);
      dorothy.castFrom(key.position);
      dorothy.draw({
        seated: true,
        ...dArms,
        mouth: 0,
        blink: blinkAt(tLocal, 113, [2.1, 6.2, 17.5, 25.3, 31.0, 41.0]),
        expr: dExpr,
        lid: trance ? 0.5 : 0,
        look: trance ? 0 : tLocal >= 25.3 && tLocal < 31 ? 0.45 : -0.1,
        lookY: trance ? 0.15 : tLocal >= 41 ? -0.35 : 0,
        tilt: trance ? Math.sin(tLocal * 1.3) * 2.5 : 0,
        lit: 1,
        shade: '#d4cde0',
      });

      // ---------------- Grup üyesi kadın: sağdan yürüyerek gelir (23.6-26.0), Dorothy'nin yanında durur, fısıldar, onaylar
      const bwIn = walkApproach(tLocal, 23.6, 2.5, 3.9, 1.5, -1.0, -1.45);
      const bwVisible = tLocal >= 23.5;
      const whisper = ramp(tLocal, 26.3, 26.8) * (1 - ramp(tLocal, 27.6, 27.9));
      const wMg = talkGesture(tLocal, 0, 127, [0, 1], { whisper });
      const wNod = nodAt(tLocal, 27.9, 2, 0.9);
      if (bwVisible) {
        believerW.show();
        believerW.place(bwIn.x, bwIn.y, bwIn.z, ctx.cam, [1, 1, 1], groupScale, 0);
        believerW.castFrom(key.position);
        believerW.draw({
          legL: bwIn.walking ? bwIn.stepL : 0,
          legR: bwIn.walking ? bwIn.stepR : 0,
          armL: bwIn.walking ? [10, 8] : wMg.armL,
          armR: bwIn.walking ? [10, 8] : wMg.armR,
          mouth: whisper > 0.3 ? 0.22 + 0.2 * Math.abs(Math.sin(tLocal * 9)) : 0,
          blink: blinkAt(tLocal, 127, [26.8, 30.4, 34.4]),
          expr: tLocal > 27.9 ? 'focused' : 'neutral',
          look: whisper > 0.3 ? 0.65 : -0.5,
          lookY: wNod.lookY,
          bob: wNod.bob,
          lit: 1,
          shade: '#d4cde0',
        });
      } else believerW.hide();

      // ---------------- Grup üyesi erkek: soldan yürüyerek gelir (24.4-27.0), başını sallar
      const bmIn = walkApproach(tLocal, 24.4, 2.6, -3.9, -1.5, -1.0, -1.45);
      const bmVisible = tLocal >= 24.3;
      const mNod = nodAt(tLocal, 28.4, 2, 0.9);
      const mListen = ramp(tLocal, 26.3, 26.8) * (1 - ramp(tLocal, 27.6, 27.9));
      if (bmVisible) {
        believerM.show();
        believerM.place(bmIn.x, bmIn.y, bmIn.z, ctx.cam, [1, 1, 1], groupScale, 0);
        believerM.castFrom(key.position);
        believerM.draw({
          legL: bmIn.walking ? bmIn.stepL : 0,
          legR: bmIn.walking ? bmIn.stepR : 0,
          armL: bmIn.walking ? [10, 8] : [-14, -80 + Math.sin(tLocal * 1.6) * 3],
          armR: bmIn.walking ? [10, 8] : [-14, -84],
          mouth: 0,
          blink: blinkAt(tLocal, 139, [27.0, 29.0, 38.0]),
          expr: mListen > 0.3 ? 'surprised' : 'focused',
          look: 0.5,
          lookY: mNod.lookY,
          bob: mNod.bob,
          lit: 1,
          shade: '#cdd4ec',
        });
      } else believerM.hide();

      return {
        focus: 5.5,
        coc: 0,
        sat: 1.08,
        lift: [0.065, 0.055, 0.1],
        tint: [1, 1, 1],
        bloom: 0.24,
        vignette: 0.16,
      };
    },
    dispose() {
      disposeToon(mascot, scene);
      disposeToon(dorothy, scene);
      disposeToon(believerW, scene);
      disposeToon(believerM, scene);
      disposeGroup(g, scene);
    },
  };
}

export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
