// pratfall-etkisi — 1966 Elliot Aronson Pratfall Etkisi (Kusurlu Olma Çekiciliği)
// MASTER-KURALLAR.md uyumlu: MASCOT_LOOK sabit anlatıcı (eklem jestli, fısıltı/gülme/panik mimik+mikro kamera senkronu),
// 6 farklı mekan, 8 özgün karakter (kadın/erkek ayrışan 1960'lar + modern kafe), 0 sert kesme (tamamen akıcı kamera hareketi),
// animasyonlu görsel etkiler (dökülen kahve damlaları, ses dalgaları, skor tabelası, çakılan grafik, kırılan cam duvar),
// ≤2 kelime safe-zone altyazı, %17-19 bandı başlık/üst bilgi, son 2.5 sn CTA, @bakinmesele gezinen filigran.
// Setler: STUDIO (x=0), LAB (x=200), LISTEN (x=400), QUIZ (x=600), CORRIDOR (x=800), CAFE (x=1000)
import * as THREE from 'three';
import { stoneTex, woodTex, painted, flat } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { holedWall, vistaMat, nightCityTex } from '/engine/src/vista.js';
import { beam, glow } from '/engine/src/fx.js';

export const NAME = 'pratfall-etkisi';
export const FPS = 30;
export let DUR = 54.62;
export const CUES = [];

const S = smoother;
const ramp = (t, a, b) => S((t - a) / Math.max(0.001, b - a));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const V = (...a) => new THREE.Vector3(...a);

// 8 karakter: Sabit Maskot + 7 özgün yan karakter (1960'lar üniversite + modern kafe, §4.7)
export const LOOK = {
  mascot: MASCOT_LOOK,
  // 1966 Yetkin Aday (Erkek): tüvit kahve ceket, beyaz gömlek, bordo papyon, kalın gözlük, düzgün kısa saç
  yetkin: {
    body: 'coat', cloth: '#6d5742', clothDark: '#4a392a', sleeve: '#6d5742', shirt: '#f5f2eb',
    bowtie: '#a6343c', pocket: true, buttons: '#3e2e22',
    hairStyle: 'short', hairColor: '#3a2a20', glasses: '#221c24',
    shoe: '#2c201a', height: 1.66, headW: 262, headH: 246, neutralShadow: true,
  },
  // Soğuk/Ulaşılmaz "Kusursuz" Figür (Erkek): çelik-lacivert kusursuz takım, gümüş kravat
  kusursuz: {
    body: 'coat', cloth: '#384b68', clothDark: '#233146', sleeve: '#384b68', shirt: '#f4f8ff',
    tie: '#8ea4c4', pocket: true, buttons: '#202c3e',
    hairStyle: 'short', hairColor: '#26242c',
    shoe: '#1e222c', height: 1.68, headW: 260, headH: 246, neutralShadow: true,
  },
  // 1966 Ortalama Aday (Erkek): kiremit/hardal kazak, gevşek lacivert kravat, kıvırcık saç
  ortalama: {
    body: 'coat', cloth: '#a66d3f', clothDark: '#724828', sleeve: '#a66d3f', shirt: '#f2ece0',
    tie: '#465878', hairStyle: 'curly', hairColor: '#4c3424',
    shoe: '#36261c', height: 1.63, headW: 262, headH: 248, neutralShadow: true,
  },
  // 1966 Psikolog Elliot Aronson (Erkek): yelekli koyu gri-lacivert ceket, bordo kravat, kalın gözlük, kır bıyık
  aronson: {
    body: 'coat', cloth: '#3d4a5e', clothDark: '#273140', sleeve: '#3d4a5e', shirt: '#f4f0e6',
    tie: '#7a303a', buttons: '#d4b468', pocket: true,
    hairStyle: 'short', hairColor: '#6c6668', mustache: '#6c6668', glasses: '#1c1820',
    shoe: '#242026', height: 1.70, headW: 264, headH: 248, neutralShadow: true,
  },
  // 1966 Kadın Dinleyici Öğrenci: bordo-gül yakalı elbise, topuz saç, kirpik+allık, inci kolye, stüdyo kulaklığı
  kadin1: {
    body: 'dress', cloth: '#a44854', clothDark: '#702e38', bodice: '#7a303c', chemise: '#f6f0e4',
    sleeve: '#a44854', hairStyle: 'bun', hairColor: '#342420',
    lashes: true, blush: true, acc: ['necklace'], beadColor: '#f2ead8', headphones: '#30384a',
    shoe: '#382424', height: 1.59, headW: 258, headH: 244, neutralShadow: true,
  },
  // 1966 Erkek Dinleyici Öğrenci: orman yeşili kolej ceketi, kısa saç, stüdyo kulaklığı
  erkek1: {
    body: 'coat', cloth: '#3c665a', clothDark: '#26443c', sleeve: '#3c665a', shirt: '#f2eee4',
    buttons: '#e0c678', hairStyle: 'short', hairColor: '#5c3e26', headphones: '#30384a',
    shoe: '#2c221c', height: 1.65, headW: 262, headH: 246, neutralShadow: true,
  },
  // Kadın Karakter 2 (Koridor & Kafe): petrol-mavi elbise, uzun dalgalı saç, kırmızı saç bandı, küpe, hardal şal
  kadin2: {
    body: 'dress', cloth: '#426e86', clothDark: '#2a4a5c', bodice: '#305468', chemise: '#f5efe2',
    sleeve: '#426e86', hairStyle: 'long', hairColor: '#6a3e22', headband: '#cc4c4c',
    lashes: true, blush: true, earring: '#e6be58', acc: ['shawl'], shawl: '#c88642',
    shoe: '#362620', height: 1.60, headW: 260, headH: 245, neutralShadow: true,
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
    if (/Box|Cylinder|Cone|Sphere/.test(o.geometry.type) && !o.userData.noShadow) o.castShadow = true;
  });
}

// Dinamik canvas tablosu oluşturucu (kara tahta, skor tabelası, poster)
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

// 1966 Masa Lambası (sıcak HDR ampul + gölge + koni ışık)
function deskLamp(x, y, z, colorHex = 0xffcf78, intensity = 5.5) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.06, 16), flat('#3a4458'));
  base.position.y = 0.03; g.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.56, 10), flat('#c8a258'));
  stem.position.set(0, 0.30, 0); stem.rotation.z = -0.14; g.add(stem);
  const shadeM = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 18, 1, true), flat('#2f6a54'));
  shadeM.material.side = THREE.DoubleSide;
  shadeM.position.set(0.08, 0.56, 0); shadeM.rotation.z = -0.25; g.add(shadeM);
  // HDR ampul (yalnızca bu bloom yapar!)
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.8, 1.95, 0.72) })
  );
  bulb.position.set(0.10, 0.49, 0); bulb.userData.noShadow = true; g.add(bulb);
  const pl = new THREE.PointLight(colorHex, intensity, 0, 1.2);
  pl.position.set(0.12, 0.46, 0.12); pl.castShadow = true;
  pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.0015;
  g.add(pl);
  return { group: g, light: pl, bulbPos: V(x + 0.10, y + 0.49, z) };
}

// Tavan Sarkıt Lambası
function ceilingLamp(scene, g, x, y, z, col = 0xffd286, intensity = 6.2, beamLen = 3.2) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.2, 8), flat('#2a2834'));
  cord.position.set(x, y + 0.6, z); g.add(cord);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 20, 1, true), flat('#343c52'));
  sh.material.side = THREE.DoubleSide; sh.position.set(x, y, z); g.add(sh);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.9, 2.0, 0.78) })
  );
  bulb.position.set(x, y - 0.09, z); bulb.userData.noShadow = true; g.add(bulb);
  const pl = new THREE.PointLight(col, intensity, 0, 1.2);
  pl.position.set(x, y - 0.18, z); pl.castShadow = true;
  pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.0015;
  g.add(pl);
  const bm = beam(scene, [x, y - 0.12, z], [x, y - beamLen, z], { r0: 0.22, r1: 1.55, color: '#ffd488', strength: 0.16 });
  g.add(bm);
  return { light: pl, beam: bm, pos: V(x, y - 0.18, z) };
}

// Ahşap Masa
function woodTable(w, h, d, col = '#7a5236') {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), painted(woodTex({ base: col, grain: '#523420', rep: [2, 1] })));
  top.position.y = h; g.add(top);
  const legM = flat('#4a3020');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), legM);
    leg.position.set(sx * (w / 2 - 0.12), h / 2, sz * (d / 2 - 0.12)); g.add(leg);
  }
  return g;
}

// ---------------------------------------------------------------- SET 1: 1966 KAYIT STÜDYOSU (x = 0)
function buildStudio(scene) {
  const g = new THREE.Group();
  // Soğuk petrol-lacivert zemin ve duvarlar (sıcak masa lambasıyla güçlü sıcak/soğuk kontrastı)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), painted(woodTex({ base: '#4a4e64', grain: '#34384c', rep: [5, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);

  // Pencere delikli arka duvar + akşam kampüs panoraması (vistaMat)
  const wallMat = painted(stoneTex({ base: '#3e5472', seam: '#2e405a', rep: [1 / 1.8, 1 / 1.8] }));
  const backWall = holedWall(12, 6, [1.2, 1.4, 3.6, 3.6], wallMat);
  backWall.position.set(0, 0, -2.8); g.add(backWall);

  const vista = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.5), vistaMat(nightCityTex(), { yaw: 0.25, az: 1.4, el: [-0.2, 0.6] }));
  vista.position.set(2.4, 2.5, -3.4); vista.userData.noShadow = true; g.add(vista);

  // Pencere kasası (+7 cm duvarın önünde, sıfır flicker)
  const frM = flat('#2c3244');
  for (const [px, py, bw, bh] of [[2.4, 3.64, 2.52, 0.12], [2.4, 1.36, 2.52, 0.12], [1.16, 2.5, 0.12, 2.38], [3.64, 2.5, 0.12, 2.38], [2.4, 2.5, 0.08, 2.24]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.10), frM);
    b.position.set(px, py, -2.73); g.add(b);
  }

  // Akustik duvar panelleri (duvarın 6 cm önünde, geometrik desen)
  const panM = flat('#4e688a'), panRim = flat('#2a364c');
  for (let i = 0; i < 4; i++) {
    const px = -3.4 + i * 1.1;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.15, 0.06), panRim);
    rim.position.set(px, 2.35, -2.75); g.add(rim);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.82, 2.02, 0.08), panM);
    p.position.set(px, 2.35, -2.72); g.add(p);
  }
  // "KAYIT / ON AIR" kırmızı ışıklı tabela (+8 cm önde)
  const onAirBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.12), flat('#242634'));
  onAirBox.position.set(-1.7, 3.85, -2.70); g.add(onAirBox);
  const onAirBoard = makeBoard(1.04, 0.26, 256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#a82830'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff0d8'; ctx.font = '900 34px "Segoe UI Black", Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('● KAYIT', w / 2, h / 2 + 2);
  });
  onAirBoard.mesh.position.set(-1.7, 3.85, -2.62); g.add(onAirBoard.mesh);

  // Yan duvarlar
  const sideL = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), flat('#344864'));
  sideL.rotation.y = Math.PI / 2; sideL.position.set(-5.2, 3, 0); g.add(sideL);
  const sideR = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), flat('#344864'));
  sideR.rotation.y = -Math.PI / 2; sideR.position.set(5.2, 3, 0); g.add(sideR);

  // Stüdyo Masası
  const table = woodTable(3.2, 0.82, 1.25, '#8a5d3b');
  table.position.set(-0.2, 0, -0.55); g.add(table);

  // 1966 Makaralı Teyp (dönen 2 bobin!)
  const tape = new THREE.Group(); tape.position.set(-1.15, 0.87, -0.65);
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.36), flat('#383e4e'));
  tBody.position.y = 0.22; tape.add(tBody);
  const tFace = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.04), flat('#d6ccb8'));
  tFace.position.set(0, 0.22, 0.18); tape.add(tFace);
  dyn.reels = [];
  for (const sx of [-0.18, 0.18]) {
    const reel = new THREE.Group(); reel.position.set(sx, 0.28, 0.22);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 18), flat('#2a2632'));
    disc.rotation.x = Math.PI / 2; reel.add(disc);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.04), flat('#e0c078'));
    reel.add(spoke);
    const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.04), flat('#e0c078'));
    reel.add(spoke2);
    tape.add(reel); dyn.reels.push(reel);
  }
  g.add(tape);

  // Klasik Stüdyo Mikrofonu
  const mic = new THREE.Group(); mic.position.set(-0.25, 0.87, -0.35);
  const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 14), flat('#2e3240'));
  mBase.position.y = 0.02; mic.add(mBase);
  const mRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), flat('#b8c0d0'));
  mRod.position.y = 0.20; mic.add(mRod);
  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), flat('#c8d0dc'));
  mHead.scale.set(0.85, 1.25, 0.85); mHead.position.y = 0.42; mic.add(mHead);
  g.add(mic);

  // Devrilen Sandalye (sakarlık sahnesinde geriye kayar!)
  const chair = new THREE.Group(); chair.position.set(-0.55, 0, -1.25);
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.07, 0.52), flat('#6c442c'));
  cSeat.position.y = 0.48; chair.add(cSeat);
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.07), flat('#6c442c'));
  cBack.position.set(0, 0.78, -0.23); chair.add(cBack);
  for (const sx of [-0.22, 0.22]) for (const sz of [-0.21, 0.21]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.48, 0.055), flat('#4a2e1e'));
    l.position.set(sx, 0.24, sz); chair.add(l);
  }
  g.add(chair); dyn.studioChair = chair;

  // 3B Kahve Kupası + Dökülen Kahve Damlaları (Hook ve Sakarlık anı için!)
  const cup = new THREE.Group(); cup.position.set(-0.08, 0.94, -0.25);
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.14, 16), flat('#f4eee0'));
  cup.add(cupBody);
  const cupTop = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.060, 0.015, 16), flat('#4a2814'));
  cupTop.position.y = 0.066; cup.add(cupTop);
  g.add(cup); dyn.studioCup = cup;

  dyn.coffeeDrops = [];
  const dropMat = flat('#542c14');
  for (let i = 0; i < 14; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.032 + (i % 3) * 0.012, 10, 8), dropMat);
    d.userData.noShadow = true; d.visible = false;
    g.add(d); dyn.coffeeDrops.push(d);
  }

  // Sıcak Masa Lambası (ana ışık kaynağı — sağ kenarda, karakter yüzünü kapatmaz) + soğuk dolgu
  const lamp = deskLamp(1.52, 0.86, -0.58, 0xffcc76, 7.2);
  g.add(lamp.group);
  const hemi = new THREE.HemisphereLight(0x9ab8ea, 0x383450, 1.15);
  g.add(hemi);
  // Sağdaki kusursuz figür için soğuk rim spotu
  const coolSpot = new THREE.PointLight(0x88b8f8, 3.8, 9, 1.3);
  coolSpot.position.set(1.5, 2.2, 0.9); g.add(coolSpot);

  enableShadows(g);
  g.userData.keyPos = lamp.bulbPos.clone();
  scene.add(g);
  return g;
}

// ---------------------------------------------------------------- SET 2: 1966 PSİKOLOJİ LABORATUVARI (x = 200)
function buildLab(scene) {
  const g = new THREE.Group(); g.position.x = 200;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), painted(woodTex({ base: '#584e5a', grain: '#3c3442', rep: [5, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 6.5), painted(stoneTex({ base: '#3d5868', seam: '#2e4452', rep: [4, 2] })));
  back.position.set(0, 3.25, -2.6); g.add(back);

  // Ahşap lambri şeridi (+5 cm önde)
  const dado = new THREE.Mesh(new THREE.BoxGeometry(12, 1.1, 0.08), flat('#5a4236'));
  dado.position.set(0, 0.55, -2.55); g.add(dado);

  // Büyük Kara Tahta (+8 cm önde, ferah boyut — üst etiketle çakışmaz)
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.45, 1.82, 0.10), flat('#6e4a30'));
  frame.position.set(0, 2.08, -2.52); g.add(frame);
  const board = makeBoard(3.25, 1.62, 830, 420, (ctx, w, h) => {
    ctx.fillStyle = '#223836'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(240,235,215,0.25)'; ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = '#f5ecd8'; ctx.font = '900 58px "Segoe UI Black", Arial'; ctx.textAlign = 'center';
    ctx.fillText('1966 · MINNESOTA', w / 2, 92);
    ctx.fillStyle = '#f0c458'; ctx.font = '800 40px "Segoe UI Black", Arial';
    ctx.fillText('ELLIOT ARONSON DENEYİ', w / 2, 162);
    ctx.fillStyle = '#b4d0dc'; ctx.font = '700 30px "Segoe UI", Arial';
    ctx.fillText('Yetkinlik + Ufak Hata = ?', w / 2, 245);
  });
  board.mesh.position.set(0, 2.08, -2.44); g.add(board.mesh);
  dyn.labBoard = board;

  // 3B Canlı Çubuk Grafikler (Laboratuvar doruk sahnesi için: Yetkin ↑ yeşil, Ortalama ↓ kırmızı!)
  const barGroup = new THREE.Group(); barGroup.position.set(0, 0.05, -1.35);
  const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.0, 0.42), flat('#4eb074'));
  bar1.position.set(-0.62, 0.5, 0); barGroup.add(bar1);
  const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.0, 0.42), flat('#d44c4c'));
  bar2.position.set(0.62, 0.5, 0); barGroup.add(bar2);
  barGroup.visible = false;
  g.add(barGroup);
  dyn.barGroup = barGroup; dyn.barYetkin = bar1; dyn.barOrtalama = bar2;

  // Animasyonlu kırmızı çarpı (Ortalama aday çakıldığında vurur)
  const cross = new THREE.Group(); cross.position.set(0.62, 1.48, -0.95);
  const crM = new THREE.MeshBasicMaterial({ color: '#ff4848' });
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.06), crM); c1.rotation.z = Math.PI / 4;
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.06), crM); c2.rotation.z = -Math.PI / 4;
  cross.add(c1, c2); cross.visible = false; g.add(cross); dyn.labCross = cross;

  // Sol tarafta 1960'lar kitaplık
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.7, 0.5), flat('#5a3e2c'));
  shelf.position.set(-3.1, 1.35, -2.15); g.add(shelf);
  const bCols = ['#a84648', '#466a8a', '#c89844', '#4e7a5a', '#6e4e7c'];
  for (let row = 0; row < 4; row++) {
    for (let k = 0; k < 5; k++) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34 + (k % 2) * 0.06, 0.32), flat(bCols[(row + k) % bCols.length]));
      bk.position.set(-3.45 + k * 0.17, 0.55 + row * 0.62, -2.02); g.add(bk);
    }
  }

  const cl = ceilingLamp(scene, g, 0, 3.85, -0.35, 0xffd284, 7.6, 3.6);
  g.add(new THREE.HemisphereLight(0x98bee8, 0x38344c, 1.12));
  enableShadows(g);
  g.userData.keyPos = cl.pos.clone().add(V(200, 0, 0));
  scene.add(g);
  return g;
}

// ---------------------------------------------------------------- SET 3: DİNLEME ODASI (x = 400)
function buildListen(scene) {
  const g = new THREE.Group(); g.position.x = 400;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), painted(woodTex({ base: '#4c4658', grain: '#342e40', rep: [5, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 6.5), painted(stoneTex({ base: '#3c5070', seam: '#2b3b54', rep: [4, 2] })));
  back.position.set(0, 3.25, -2.6); g.add(back);

  // Kabartmalı duvar çerçeveleri (+6 cm önde)
  for (const px of [-2.2, 0, 2.2]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 0.07), flat('#2c3c56'));
    f.position.set(px, 2.45, -2.54); g.add(f);
    const inn = new THREE.Mesh(new THREE.BoxGeometry(1.34, 1.74, 0.09), flat('#4d6488'));
    inn.position.set(px, 2.45, -2.51); g.add(inn);
  }

  // Uzun Dinleme Masası
  const table = woodTable(3.6, 0.80, 1.2, '#7d563a');
  table.position.set(0, 0, -0.35); g.add(table);

  // 1966 Ahşap Hoparlör (masanın ortasında)
  const spk = new THREE.Group(); spk.position.set(0, 0.85, -0.42);
  const sBox = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.56, 0.42), flat('#5a3a26'));
  sBox.position.y = 0.28; spk.add(sBox);
  const sGrill = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.04), flat('#cbb896'));
  sGrill.position.set(0, 0.28, 0.21); spk.add(sGrill);
  g.add(spk);

  // Ses Dalgası Halkaları (hoparlörden ince, zarif yayılım)
  dyn.soundWaves = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.162, 28),
      new THREE.MeshBasicMaterial({ color: '#ffd884', transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    ring.position.set(0, 1.15, -0.15); ring.userData.noShadow = true;
    g.add(ring); dyn.soundWaves.push(ring);
  }

  // Oylama Kağıtları (masada)
  for (const px of [-0.95, 0.95]) {
    const pap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.54), new THREE.MeshBasicMaterial({ color: '#f6f1e4' }));
    pap.position.set(px, 0.855, -0.15); pap.rotation.y = px < 0 ? 0.12 : -0.14; g.add(pap);
  }

  // Puan Yükseliş Panosu (ters köşe anında yaylı çıkar!)
  const scorePop = makeBoard(1.9, 0.84, 480, 220, (ctx, w, h) => {
    ctx.fillStyle = '#1e2c3e'; ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 26); ctx.fill();
    ctx.strokeStyle = '#58d48c'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#58d48c'; ctx.font = '900 66px "Segoe UI Black", Arial'; ctx.textAlign = 'center';
    ctx.fillText('▲ SAMİMİYET', w / 2, 102);
    ctx.fillStyle = '#fff2d2'; ctx.font = '800 40px "Segoe UI Black", Arial';
    ctx.fillText('★ ★ ★ ★ ★', w / 2, 174);
  });
  scorePop.mesh.position.set(0, 2.28, -0.55); scorePop.mesh.visible = false;
  g.add(scorePop.mesh); dyn.scorePop = scorePop.mesh;

  const cl = ceilingLamp(scene, g, 0, 3.85, -0.2, 0xffd082, 7.6, 3.5);
  g.add(new THREE.HemisphereLight(0x9abcea, 0x36324c, 1.15));
  enableShadows(g);
  g.userData.keyPos = cl.pos.clone().add(V(400, 0, 0));
  scene.add(g);
  return g;
}

// ---------------------------------------------------------------- SET 4: BİLGİ YARIŞMASI KÜRSÜSÜ (x = 600)
function buildQuiz(scene) {
  const g = new THREE.Group(); g.position.x = 600;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), painted(woodTex({ base: '#3d344a', grain: '#2a2434', rep: [4, 4] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 6.5), flat('#2c3a58'));
  back.position.set(0, 3.25, -2.8); g.add(back);

  // Pilili sahne perdesi (bordo & lacivert dönüşümlü kabartmalı sütunlar, +8 cm önde)
  for (let i = -5; i <= 5; i++) {
    const col = i % 2 === 0 ? '#5c2c3c' : '#3a2234';
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 6.2, 10), flat(col));
    fold.scale.set(1, 1, 0.35); fold.position.set(i * 0.72, 3.1, -2.65); g.add(fold);
  }

  // Yarışma Kürsüsü (önde)
  const pod = new THREE.Group(); pod.position.set(0, 0, -0.45);
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 0.65), flat('#5a3e2c'));
  pBody.position.y = 0.525; pod.add(pBody);
  const pTrim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.10, 0.72), flat('#d4a64a'));
  pTrim.position.y = 1.04; pod.add(pTrim);
  // Kürsü mikrofonu
  const pmic = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.30, 8), flat('#c8d0dc'));
  pmic.position.set(0.28, 1.22, 0.12); pmic.rotation.z = 0.25; pod.add(pmic);
  g.add(pod);

  // Büyük Işıklı Skor Tabelası (+14 cm önde, %92 / %30 — üst etiketle çakışmayan konum!)
  const sFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.98, 0.14), flat('#242a3a'));
  sFrame.position.set(0.15, 2.38, -2.15); g.add(sFrame);
  const scoreBoard = makeBoard(1.98, 0.84, 512, 220, () => {});
  scoreBoard.mesh.position.set(0.15, 2.38, -2.06); g.add(scoreBoard.mesh);
  dyn.quizBoard = scoreBoard;

  // Tepe Spot Işığı (görünen ışık kaynağı + koni hüzme)
  const cl = ceilingLamp(scene, g, 0, 4.15, -0.35, 0xffd68a, 8.2, 4.0);
  g.add(new THREE.HemisphereLight(0x98b4e8, 0x342c46, 1.12));
  enableShadows(g);
  g.userData.keyPos = cl.pos.clone().add(V(600, 0, 0));
  scene.add(g);
  return g;
}

// ---------------------------------------------------------------- SET 5: SOĞUK MERMER KORİDOR & CAM DUVAR (x = 800)
function buildCorridor(scene) {
  const g = new THREE.Group(); g.position.x = 800;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), painted(stoneTex({ base: '#465874', seam: '#32425a', rep: [4, 4] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 6.5), painted(stoneTex({ base: '#384c6c', seam: '#2a3a54', rep: [4, 2] })));
  back.position.set(0, 3.25, -2.8); g.add(back);

  // Mermer Sütunlar
  for (const sx of [-2.8, -1.4, 1.4, 2.8]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 4.8, 14), flat('#62789a'));
    col.position.set(sx, 2.4, -2.2); g.add(col);
  }

  // Kırılacak 3B Yarı Saydam Buzlu Cam Duvar (arkasındaki karakterler net görünür!)
  dyn.glassPieces = [];
  const glassGroup = new THREE.Group(); glassGroup.position.set(0, 0, -0.38);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 0.58, 0.04),
        new THREE.MeshBasicMaterial({ color: '#a8dcff', transparent: true, opacity: 0.30, depthWrite: false })
      );
      const bx = (c - 1) * 0.69, by = 0.42 + r * 0.60;
      m.position.set(bx, by, 0);
      m.layers.set(1);
      m.userData = { bx, by, vx: (c - 1) * 1.45 + ((r % 2) - 0.5) * 0.8, vy: 0.85 + r * 0.45, vz: 0.7 + (c % 2) * 0.5, rx: (r + 1) * 1.6, ry: (c - 1) * 2.1, noShadow: true };
      glassGroup.add(m);
      dyn.glassPieces.push(m);
    }
  }
  g.add(glassGroup); dyn.glassGroup = glassGroup;

  // Soğuktan sıcağa dönüşen ana ışık!
  const cl = ceilingLamp(scene, g, 0, 3.95, -0.2, 0xa8d4ff, 7.4, 3.8);
  dyn.corridorLight = cl.light;
  dyn.corridorHemi = new THREE.HemisphereLight(0x9ac6f4, 0x323856, 1.15);
  g.add(dyn.corridorHemi);
  enableShadows(g);
  g.userData.keyPos = cl.pos.clone().add(V(800, 0, 0));
  scene.add(g);
  return g;
}

// ---------------------------------------------------------------- SET 6: SICAK KAFE MASASI (x = 1000)
function buildCafe(scene) {
  const g = new THREE.Group(); g.position.x = 1000;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), painted(woodTex({ base: '#5a4438', grain: '#3e2e26', rep: [5, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 6.5), painted(stoneTex({ base: '#3d506a', seam: '#2e3e54', rep: [4, 2] })));
  back.position.set(0, 3.25, -2.6); g.add(back);

  // Kafe ahşap panelleri + menü tahtası (+7 cm önde)
  const dado = new THREE.Mesh(new THREE.BoxGeometry(12, 1.15, 0.08), flat('#684632'));
  dado.position.set(0, 0.57, -2.54); g.add(dado);
  const menu = makeBoard(1.9, 1.15, 420, 260, (ctx, w, h) => {
    ctx.fillStyle = '#242a36'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e0aa4e'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#f8ecd4'; ctx.font = '900 44px "Segoe UI Black", Arial'; ctx.textAlign = 'center';
    ctx.fillText('☕ KAHVE', w / 2, 90);
    ctx.fillStyle = '#d4b47c'; ctx.font = '700 30px "Segoe UI", Arial';
    ctx.fillText('Sıcak & Samimi', w / 2, 165);
  });
  menu.mesh.position.set(-1.55, 2.35, -2.48); g.add(menu.mesh);

  // Sağda pencere (sıcak-soğuk dengesi)
  const winF = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.9, 0.08), flat('#4a3428'));
  winF.position.set(1.65, 2.35, -2.52); g.add(winF);
  const winG = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.68, 0.06), new THREE.MeshBasicMaterial({ color: '#3b5882' }));
  winG.position.set(1.65, 2.35, -2.47); g.add(winG);

  // Yuvarlak Kafe Masası + 2 Kahve Fincanı
  const cTop = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.08, 22), painted(woodTex({ base: '#8c5c3a', grain: '#5e3c24', rep: [2, 2] })));
  cTop.position.set(0, 0.80, -0.55); g.add(cTop);
  const cPed = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.78, 14), flat('#34323c'));
  cPed.position.set(0, 0.39, -0.55); g.add(cPed);

  for (const sx of [-0.30, 0.30]) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.12, 14), flat('#f4eee0'));
    f.position.set(sx, 0.90, -0.48); g.add(f);
  }

  const cl = ceilingLamp(scene, g, 0, 3.65, -0.45, 0xffce7c, 7.8, 3.4);
  g.add(new THREE.HemisphereLight(0x98b8ea, 0x42343a, 1.15));
  enableShadows(g);
  g.userData.keyPos = cl.pos.clone().add(V(1000, 0, 0));
  scene.add(g);
  return g;
}

// Skor tabelasını güncelle (%92 veya %30)
function updateQuizBoard(mode, progress) {
  const b = dyn.quizBoard;
  const key = `${mode}_${Math.round(progress * 20)}`;
  if (b.key === key) return;
  b.key = key;
  const { g: ctx, cw: w, ch: h } = b;
  ctx.fillStyle = '#182030'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = mode === '92' ? '#58d48c' : '#e05252'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
  const val = mode === '92' ? Math.round(progress * 92) : Math.round(progress * 30);
  ctx.fillStyle = mode === '92' ? '#68e89c' : '#ff6868';
  ctx.font = '900 112px "Segoe UI Black", Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`%${val}`, w / 2, h / 2 - 12);
  ctx.fillStyle = '#e8eef8'; ctx.font = '800 32px "Segoe UI Black", Arial';
  ctx.fillText(mode === '92' ? '✓  ✓  ✓  ✓  ✓  DOĞRU' : '✗  ✗  ✗  ORTALAMA', w / 2, h - 38);
  b.tex.needsUpdate = true;
}

// Laboratuvar kara tahtasını güncelle (başlangıç: 1966 / son: Pratfall Etkisi)
function updateLabBoard(mode) {
  const b = dyn.labBoard;
  if (b.key === mode) return;
  b.key = mode;
  const { g: ctx, cw: w, ch: h } = b;
  ctx.fillStyle = '#223836'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(240,235,215,0.28)'; ctx.lineWidth = 4; ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.textAlign = 'center';
  if (mode === 'intro') {
    ctx.fillStyle = '#f5ecd8'; ctx.font = '900 58px "Segoe UI Black", Arial';
    ctx.fillText('1966 · MINNESOTA', w / 2, 95);
    ctx.fillStyle = '#f0c458'; ctx.font = '800 42px "Segoe UI Black", Arial';
    ctx.fillText('ELLIOT ARONSON DENEYİ', w / 2, 175);
    ctx.fillStyle = '#b4d0dc'; ctx.font = '700 34px "Segoe UI", Arial';
    ctx.fillText('Kusursuzluk mu, Samimiyet mi?', w / 2, 265);
  } else {
    ctx.fillStyle = '#f0c458'; ctx.font = '900 62px "Segoe UI Black", Arial';
    ctx.fillText('PRATFALL ETKİSİ', w / 2, 96);
    ctx.fillStyle = '#68e89c'; ctx.font = '800 36px "Segoe UI Black", Arial';
    ctx.fillText('YETKİN (%92) + HATA  ▲', w / 2, 185);
    ctx.fillStyle = '#ff6c6c'; ctx.font = '800 36px "Segoe UI Black", Arial';
    ctx.fillText('ORTALAMA (%30) + HATA  ▼', w / 2, 255);
  }
  b.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- SETUP
export function setup(ctx) {
  C = ctx;
  W = wordTimes(ctx.words);
  DUR = ctx.duration || 54.62;

  sets.studio   = buildStudio(ctx.scene);
  sets.lab      = buildLab(ctx.scene);
  sets.listen   = buildListen(ctx.scene);
  sets.quiz     = buildQuiz(ctx.scene);
  sets.corridor = buildCorridor(ctx.scene);
  sets.cafe     = buildCafe(ctx.scene);

  for (const k of Object.keys(LOOK)) cast[k] = new Toon(LOOK[k], ctx.scene);

  // Önemli kelime zamanları (gerçek Whisper hizalaması!)
  const tKusursuz1 = W('kusursuz', 1);      // ~1.88
  const tNeden     = W('neden', 1);         // ~3.28
  const tBakin     = W('Bakın,', 1);        // ~5.10
  const tElliot    = W('Elliot', 1);        // ~7.62
  const tOgrenci   = W('Öğrencilere', 1);   // ~10.54
  const tSes       = W('ses', 1);           // ~12.78
  const tIlk       = W('İlk', 1);           // ~14.46
  const tYuzde1    = W('yüzde', 1);         // ~17.22
  const tKayit     = W('Kayıt', 1);         // ~19.08
  const tEyvah     = W('"Eyvah,', 1);       // ~22.50
  const tHerkes    = W('Herkes', 1);        // ~25.10
  const tTam       = W('Tam', 2);           // ~27.36 ([laughs] anı!)
  const tDinleyici = W('Dinleyiciler,', 1); // ~29.00
  const tAma       = W('Ama', 1);           // ~33.00 ([whispers] anı!)
  const tSorularin = W('Soruların', 2);     // ~34.80
  const tOrtalama  = W('ortalama', 1);      // ~37.04
  const tPuanDibe  = W('puanı', 2);         // ~38.88
  const tPratfall  = W('İşte', 1);          // ~40.50
  const tDuvar     = W('Kusursuzluk', 1);   // ~42.62
  const tHata      = W('ufak', 1);          // ~46.12
  const tSen       = W('Sen', 1);           // ~50.06
  const tSakarlik  = W('sakarlık', 1);      // ~52.52

  // 0 SERT KESME! 23 anahtar kare — her geçiş glide veya whip pan (motion blur), karakterler asla kenardan kesilmez
  cp = new CamPath([
    // 1) Mekan 1 — Stüdyo (Hook: kahve döken aday → kusursuz aday → geniş)
    { t: 0.00,             pos: [-0.65, 1.42, 4.45], look: [-0.15, 1.18, -0.35], fov: 45, creep: 0.28, drift: 0.10 },
    { t: tKusursuz1 + 0.1, pos: [0.85, 1.44, 4.55],  look: [0.40, 1.20, -0.30],  fov: 44, move: 'glide', dur: 0.95, creep: 0.26 },
    { t: tNeden + 0.15,    pos: [0.05, 1.54, 5.15],  look: [0.05, 1.20, -0.25],  fov: 46, move: 'glide', dur: 1.05, creep: 0.24 },
    // 2) Mekan 2 — Laboratuvar (1966 Elliot Aronson)
    { t: tBakin,           pos: [199.35, 1.48, 5.05], look: [200.0, 1.32, -0.65], fov: 45, move: 'whip', dur: 0.34, creep: 0.24, drift: 0.09 },
    { t: tElliot + 0.2,    pos: [200.65, 1.46, 4.35], look: [200.05, 1.32, -0.75], fov: 42, move: 'glide', dur: 1.40, creep: 0.26 },
    // 3) Mekan 3 — Dinleme Odası (Kulaklıklı öğrenciler)
    { t: tOgrenci,         pos: [399.15, 1.52, 5.15], look: [400.0, 1.18, -0.45], fov: 45, move: 'whip', dur: 0.34, creep: 0.24, drift: 0.09 },
    { t: tSes,             pos: [400.85, 1.46, 4.45], look: [400.0, 1.18, -0.45], fov: 43, move: 'glide', dur: 1.45, creep: 0.26 },
    // 4) Mekan 4 — Bilgi Yarışması Kürsüsü (%92 Yetkin Aday)
    { t: tIlk,             pos: [599.40, 1.44, 5.15], look: [600.0, 1.38, -0.80], fov: 45, move: 'whip', dur: 0.34, creep: 0.24, drift: 0.09 },
    { t: tYuzde1 + 0.1,    pos: [600.55, 1.52, 4.30], look: [600.05, 1.46, -0.90], fov: 42, move: 'glide', dur: 1.25, creep: 0.28 },
    // 5) Mekan 1 (Yan Dinamik Açı) — Stüdyo Sakarlık & Kahve Dökülme Anı
    { t: tKayit,           pos: [1.85, 1.48, 4.10],   look: [-0.20, 1.16, -0.45], fov: 45, move: 'whip', dur: 0.34, creep: 0.26, drift: 0.09 },
    { t: tEyvah + 0.15,    pos: [0.85, 1.38, 3.35],   look: [-0.25, 1.18, -0.40], fov: 41, move: 'glide', dur: 0.72, creep: 0.30 },
    // 6) Mekan 3 (Üst-Çapraz Yeni Açı) — Ters Köşe & [laughs] Mikro Yaklaşma
    { t: tHerkes,          pos: [400.95, 1.72, 4.95], look: [400.0, 1.20, -0.40], fov: 45, move: 'whip', dur: 0.34, creep: 0.22, drift: 0.08 },
    { t: tTam + 0.20,      pos: [400.15, 1.42, 3.65], look: [400.0, 1.24, 0.20],  fov: 42, move: 'glide', dur: 0.65, creep: 0.20, drift: 0.05 },
    { t: tDinleyici + 0.6, pos: [399.20, 1.50, 4.90], look: [400.0, 1.28, -0.45], fov: 45, move: 'glide', dur: 1.15, creep: 0.24, drift: 0.08 },
    // 7) Fısıltı ([whispers]) — Maskota yumuşak mikro zoom-in (tam ortada, net ve aydınlık!)
    { t: tAma + 0.18,      pos: [400.0, 1.36, 3.10],  look: [400.0, 1.24, 0.65],  fov: 40, move: 'glide', dur: 0.58, creep: 0.18, drift: 0.03 },
    // 8) Mekan 4 (Sağ-Sol Yeni Açı) — Ortalama Aday (%30)
    { t: tSorularin,       pos: [600.85, 1.46, 5.15], look: [600.0, 1.36, -0.80], fov: 45, move: 'whip', dur: 0.34, creep: 0.26, drift: 0.09 },
    { t: tOrtalama + 0.2,  pos: [599.55, 1.42, 4.35], look: [600.0, 1.34, -0.75], fov: 42, move: 'glide', dur: 1.15, creep: 0.28 },
    // 9) Mekan 2 (Geniş Grafik Açısı) — Puan Çakılması & Pratfall Etkisi
    { t: tPuanDibe - 0.1,  pos: [199.25, 1.52, 5.15], look: [200.0, 1.32, -0.95], fov: 46, move: 'whip', dur: 0.34, creep: 0.24, drift: 0.08 },
    { t: tPratfall + 0.3,  pos: [200.55, 1.48, 4.35], look: [200.0, 1.42, -1.05], fov: 43, move: 'glide', dur: 1.15, creep: 0.26 },
    // 10) Mekan 5 — Soğuk Mermer Koridor & Cam Duvar Kırılması
    { t: tDuvar,           pos: [799.10, 1.48, 5.15], look: [800.0, 1.24, -0.35], fov: 45, move: 'whip', dur: 0.34, creep: 0.24, drift: 0.09 },
    { t: tHata + 0.4,      pos: [800.85, 1.44, 4.35], look: [800.0, 1.24, -0.35], fov: 43, move: 'glide', dur: 1.45, creep: 0.26 },
    // 11) Mekan 6 — Sıcak Kafe Masası (Final Etkileşim Sorusu)
    { t: tSen,             pos: [999.35, 1.46, 5.15], look: [1000.0, 1.24, -0.25], fov: 45, move: 'whip', dur: 0.34, creep: 0.22, drift: 0.08 },
    { t: tSakarlik + 0.3,  pos: [1000.35, 1.42, 4.40], look: [1000.0, 1.24, 0.10], fov: 42, move: 'glide', dur: 1.50, creep: 0.20, drift: 0.06 },
  ], { fps: FPS, creep: 0.24, drift: 0.09 });

  // Olay anlarında kamera darbesi (kick)
  cp.kick(0.60, 0.7);               // Hook kahve sıçraması
  cp.kick(tEyvah + 0.12, 1.15);     // "Eyvah, yeni takımıma kahve döktüm!"
  cp.kick(tPuanDibe + 0.45, 0.95);  // Puanın dibe çakılması
  cp.kick(W('yıkar,', 1), 1.05);    // Cam duvarın kırılması

  // Ses efektleri (stories/pratfall-etkisi/audio/mix.py tarafından tüketilir)
  CUES.length = 0;
  CUES.push(
    { t: 0.45, type: 'splash', dur: 0.9 },
    { t: tBakin - 0.18, type: 'whoosh', dur: 0.34 },
    { t: tBakin + 0.10, type: 'tape_click', dur: 0.25 },
    { t: tOgrenci - 0.18, type: 'whoosh', dur: 0.34 },
    { t: tOgrenci + 0.20, type: 'tape_click', dur: 0.30 },
    { t: tIlk - 0.18, type: 'whoosh', dur: 0.34 },
    { t: tIlk + 0.65, type: 'ding', dur: 0.45 },
    { t: tYuzde1, type: 'ding', dur: 0.55 },
    { t: tYuzde1 + 0.55, type: 'ding', dur: 0.65 },
    { t: tKayit - 0.18, type: 'whoosh', dur: 0.34 },
    { t: W('sandalye', 1) + 0.1, type: 'chair', dur: 0.85 },
    { t: tEyvah + 0.05, type: 'splash', dur: 1.05 },
    { t: tHerkes - 0.18, type: 'whoosh', dur: 0.34 },
    { t: tTam + 0.25, type: 'chime_up', dur: 0.95 },
    { t: tSorularin - 0.18, type: 'whoosh', dur: 0.34 },
    { t: W('otuzunu', 1), type: 'buzzer', dur: 0.70 },
    { t: tPuanDibe - 0.18, type: 'whoosh', dur: 0.34 },
    { t: tPuanDibe + 0.35, type: 'drop_thud', dur: 0.90 },
    { t: tDuvar - 0.18, type: 'whoosh', dur: 0.34 },
    { t: W('soğuk', 1), type: 'ice_shimmer', dur: 1.2 },
    { t: W('yıkar,', 1) - 0.05, type: 'glass_break', dur: 1.1 },
    { t: tSen - 0.18, type: 'whoosh', dur: 0.34 },
    { t: tSen + 0.35, type: 'cup_clink', dur: 0.55 },
  );
}

// ---------------------------------------------------------------- FRAME
export function frame(t, ctx) {
  const cam = ctx.cam;
  const s = cp.apply(cam, t);
  const cx = cam.position.x;

  // Yalnızca aktif seti görünür yap
  const active =
    cx < 100 ? 'studio' :
    cx < 300 ? 'lab' :
    cx < 500 ? 'listen' :
    cx < 700 ? 'quiz' :
    cx < 900 ? 'corridor' : 'cafe';

  for (const [k, g] of Object.entries(sets)) g.visible = (k === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(ctx.env, t);
  const bk = blinkAt(t, 7, [5.1, 10.5, 14.5, 19.1, 25.1, 27.4, 33.0, 34.8, 38.9, 42.6, 50.1], FPS);
  const keyPos = sets[active].userData.keyPos;

  // Vokal efekt zamanları (MASTER-KURALLAR §4.6: ses-mimik-jest senkronu)
  const tEyvah     = W('"Eyvah,', 1);
  const tHerkes    = W('Herkes', 1);
  const tTam       = W('Tam', 2);
  const tDinleyici = W('Dinleyiciler,', 1);
  const tAma       = W('Ama', 1);
  const tSorularin = W('Soruların', 2);
  const tPuanDibe  = W('puanı', 2);
  const tHata      = W('ufak', 1);
  const tYikar     = W('yıkar,', 1);
  const tSen       = W('Sen', 1);

  const isLaugh   = t >= tTam - 0.10 && t < tDinleyici + 0.15;
  const whisperK  = t >= tAma - 0.15 && t < tSorularin + 0.05
    ? Math.min(ramp(t, tAma - 0.15, tAma + 0.20), 1 - ramp(t, tSorularin - 0.25, tSorularin + 0.05))
    : 0;

  // ---- SET 1: STÜDYO (0..5.1s Hook & 19.0..25.1s Sakarlık Anı)
  if (active === 'studio') {
    // Makaralı teyp bobinleri döner
    for (const r of dyn.reels) r.rotation.z = -t * 3.8;

    const isHook = t < 10.0;
    const spillStart = isHook ? 0.35 : tEyvah - 0.12;
    const sp = clamp((t - spillStart) / 0.85, 0, 1);

    // Sandalye geriye kayar
    const chairSlide = isHook ? 0 : ramp(t, W('sandalye', 1), W('bağırdı:', 1));
    dyn.studioChair.position.set(-0.55 - chairSlide * 0.45, 0, -1.25 - chairSlide * 0.38);
    dyn.studioChair.rotation.y = chairSlide * 0.38;

    // Kupa devrilme açısı
    dyn.studioCup.rotation.z = -sp * 1.15;
    dyn.studioCup.position.y = 0.94 + Math.sin(sp * Math.PI) * 0.12;

    // 3B kahve damlaları fışkırır
    dyn.coffeeDrops.forEach((d, i) => {
      const u = clamp((t - spillStart - (i % 4) * 0.04) / 0.72, 0, 1);
      d.visible = u > 0.01 && u < 0.99;
      if (d.visible) {
        const ang = (i / 14) * Math.PI * 1.3 - 0.4;
        d.position.set(
          -0.08 - 0.15 - Math.cos(ang) * u * 0.55,
          0.98 + Math.sin(u * Math.PI) * (0.32 + (i % 3) * 0.09) - u * u * 0.45,
          -0.25 + Math.sin(ang) * u * 0.35
        );
      }
    });

    // Yetkin Aday (kahve dökülen!)
    cast.yetkin.show();
    const panic = sp > 0.05;
    cast.yetkin.place(-0.58, 0, -0.95, cam, [1, 1, 1], 0.96, 0);
    cast.yetkin.castFrom(keyPos);
    cast.yetkin.draw({
      expr: panic ? 'surprised' : 'proud',
      look: 0.22,
      free: panic,
      armL: panic ? [108 + Math.sin(t * 14) * 14, 34] : [18, -56],
      armR: panic ? [112 - Math.sin(t * 14) * 14, 28] : [22, -62],
      propR: panic ? null : 'mug',
      coffeeStain: sp,
      mouth: (!isHook && t >= tEyvah && t < tHerkes) ? mouth : 0,
      sweat: panic ? 0.9 : 0,
      blink: blinkAt(t, 11, [spillStart], FPS),
    });

    // Kusursuz figür (yalnızca Hook'ta kıyas için sağda)
    if (isHook) {
      cast.kusursuz.show();
      cast.kusursuz.place(0.95, 0, -0.92, cam, [0.92, 0.96, 1.04], 0.98, 0);
      cast.kusursuz.castFrom(keyPos);
      cast.kusursuz.draw({
        expr: 'smug', look: -0.24, pose: 'chest',
        blink: blinkAt(t, 15, [], FPS),
      });
    }

    // Maskot ön planda eklem jestli anlatıyor (kenardan kesilmeyecek ölçek)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 2, [0, 2, 1, 5, 3]);
    cast.mascot.place(isHook ? 0.16 : 0.62, 0, 0.52, cam, [1, 1, 1], 0.82, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: isHook ? 'neutral' : (t >= tEyvah ? 'surprised' : 'focused'),
      look: isHook ? -0.18 : -0.45,
      ...mg,
      mouth: (!isHook && t >= tEyvah && t < tHerkes) ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 2: LABORATUVAR (5.1..10.5s Aronson & 38.8..42.6s Grafik Çakılması)
  if (active === 'lab') {
    const isIntro = t < 20.0;
    updateLabBoard(isIntro ? 'intro' : 'result');

    // Elliot Aronson (not panosuyla)
    cast.aronson.show();
    cast.aronson.place(isIntro ? 200.45 : 201.35, 0, -0.75, cam, [1, 1, 1], 0.98, 0);
    cast.aronson.castFrom(keyPos);
    cast.aronson.draw({
      expr: isIntro ? 'focused' : 'proud',
      look: -0.28,
      armL: [14, -44],
      armR: [20, -68],
      propR: 'clipboard',
      blink: blinkAt(t, 21, [], FPS),
    });

    // Sonuç sahnesinde 3B çubuk grafikler (Yetkin yukarıda, Ortalama dibe çakılır!)
    dyn.barGroup.visible = !isIntro;
    if (!isIntro) {
      const kUp = backOut(clamp((t - (tPuanDibe - 0.1)) / 0.55, 0, 1));
      const drop = clamp((t - (tPuanDibe + 0.15)) / 0.55, 0, 1);
      const h1 = 0.2 + 1.95 * kUp;
      const h2 = Math.max(0.18, 1.45 - 1.25 * S(drop));
      dyn.barYetkin.scale.y = h1; dyn.barYetkin.position.y = h1 / 2;
      dyn.barOrtalama.scale.y = h2; dyn.barOrtalama.position.y = h2 / 2;

      const xPop = backOut(clamp((t - (tPuanDibe + 0.42)) / 0.30, 0, 1));
      dyn.labCross.visible = xPop > 0.02;
      dyn.labCross.scale.setScalar(Math.max(0.001, xPop));
    } else {
      dyn.labCross.visible = false;
    }

    // Maskot sol önde
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 5, [2, 1, 4, 5, 0]);
    cast.mascot.place(199.38, 0, 0.52, cam, [1, 1, 1], 0.90, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: isIntro ? 'smug' : 'focused',
      look: 0.32,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 3: DİNLEME ODASI (10.5..14.4s & 25.1..34.8s Ters Köşe + Fısıltı)
  if (active === 'listen') {
    const isSecond = t > 20.0;
    const isHappy  = isSecond && t >= tTam;

    // Hoparlörden çıkan zarif ses dalgası halkaları
    dyn.soundWaves.forEach((ring, i) => {
      const ph = ((t * 1.35 + i * 0.33) % 1);
      ring.scale.setScalar(0.5 + ph * 1.65);
      ring.material.opacity = (1 - ph) * 0.48;
    });

    // Kadın Öğrenci 1 (sol) ve Erkek Öğrenci (sağ) kulaklıklı dinleyiciler
    cast.kadin1.show();
    cast.kadin1.place(399.22, 0, -0.92, cam, [1, 1, 1], 0.90, 0);
    cast.kadin1.castFrom(keyPos);
    cast.kadin1.draw({
      expr: !isSecond ? 'focused' : (isHappy ? 'grin' : 'surprised'),
      look: 0.25,
      armL: isHappy ? [28, -72] : [14, -52],
      armR: isHappy ? [26, -68] : [18, -62],
      propR: isHappy ? null : 'pen',
      tilt: Math.sin(t * 2.2) * 3.5,
      blink: blinkAt(t, 31, [tTam], FPS),
    });

    cast.erkek1.show();
    cast.erkek1.place(400.78, 0, -0.92, cam, [1, 1, 1], 0.92, 0);
    cast.erkek1.castFrom(keyPos);
    cast.erkek1.draw({
      expr: !isSecond ? 'focused' : (isHappy ? 'laugh' : 'worried'),
      look: -0.25,
      armL: isHappy ? [30, -76] : [16, -54],
      armR: isHappy ? [26, -66] : [14, -50],
      tilt: -Math.sin(t * 2.0 + 1) * 3.2,
      blink: blinkAt(t, 35, [tTam], FPS),
    });

    // Ters köşe puan yükselişi pop-up kartı
    const popK = isHappy ? backOut(clamp((t - (tTam + 0.15)) / 0.36, 0, 1)) : 0;
    dyn.scorePop.visible = isHappy && t < tAma - 0.1 && popK > 0.02;
    if (dyn.scorePop.visible) {
      dyn.scorePop.scale.setScalar(Math.max(0.001, popK));
      dyn.scorePop.position.y = 2.22 + Math.sin(t * 4) * 0.04;
    }

    // Maskot (gülme ve fısıltı anlarında tam ortada, net ve senkron!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 8, [1, 3, 2, 5, 0], { whisper: whisperK });
    const mx = isSecond ? 400.0 : 399.85;
    cast.mascot.place(mx, 0, 0.65, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: whisperK > 0.25 ? 'smug' : (isLaugh ? 'laugh' : (isHappy ? 'smile' : 'neutral')),
      look: isSecond ? (t >= tAma - 0.2 ? 0.04 : 0.0) : 0.18,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 4: BİLGİ YARIŞMASI KÜRSÜSÜ (14.4..19.0s Yetkin %92 & 34.8..38.8s Ortalama %30)
  if (active === 'quiz') {
    const isGenius = t < 25.0;
    if (isGenius) {
      const p92 = clamp((t - W('İlk', 1)) / 3.1, 0.1, 1);
      updateQuizBoard('92', p92);
      cast.yetkin.show();
      cast.yetkin.place(600.25, 0, -0.95, cam, [1, 1, 1], 0.94, 0);
      cast.yetkin.castFrom(keyPos);
      cast.yetkin.draw({
        expr: 'proud', look: 0.10,
        armL: [18, -68], armR: [32, -82],
        tilt: Math.sin(t * 3.2) * 3,
        blink: blinkAt(t, 41, [], FPS),
      });
    } else {
      const p30 = clamp((t - tSorularin) / 1.8, 0.1, 1);
      updateQuizBoard('30', p30);
      const sp2 = clamp((t - W('kahve', 4)) / 0.55, 0, 1);
      cast.ortalama.show();
      cast.ortalama.place(600.25, 0, -0.95, cam, [1, 1, 1], 0.92, 0);
      cast.ortalama.castFrom(keyPos);
      cast.ortalama.draw({
        expr: sp2 > 0.1 ? 'surprised' : 'worried',
        look: -0.15,
        free: sp2 > 0.1,
        armL: sp2 > 0.1 ? [102, 24] : [16, -42],
        armR: sp2 > 0.1 ? [106, 20] : [22, -52],
        propR: sp2 > 0.25 ? null : 'mug',
        mugTilt: sp2 * 85,
        coffeeStain: sp2,
        sweat: 0.95,
        blink: blinkAt(t, 45, [W('kahve', 4)], FPS),
      });
    }

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 12, [2, 1, 5, 0, 3]);
    cast.mascot.place(599.45, 0, 0.52, cam, [1, 1, 1], 0.80, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: isGenius ? 'smug' : 'worried',
      look: 0.28,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 5: SOĞUK MERMER KORİDOR & CAM DUVAR (42.6..50.0s)
  if (active === 'corridor') {
    const brk = clamp((t - (tYikar - 0.12)) / 1.35, 0, 1);
    const warmK = S(clamp((t - (tYikar - 0.15)) / 1.2, 0, 1));
    // Işık soğuk maviden sıcak altına yumuşakça döner!
    dyn.corridorLight.color.setHex(0x98c4f8).lerp(new THREE.Color(0xffd082), warmK);

    // Cam duvar parçaları kırılıp uçar!
    dyn.glassPieces.forEach((m) => {
      const u = m.userData;
      const e = brk * brk;
      m.position.set(u.bx + u.vx * e * 1.4, Math.max(0.08, u.by + u.vy * brk - 2.4 * e), u.vz * e * 1.5);
      m.rotation.set(u.rx * brk, u.ry * brk, u.rx * 0.5 * brk);
      m.material.opacity = Math.max(0, 0.30 * (1 - brk * 1.15));
      m.visible = brk < 0.92;
    });

    // Cam arkasındaki Kusursuz Figür → duvar yıkılınca gülümseyip insana dönüşür!
    cast.kusursuz.show();
    cast.kusursuz.place(799.25, 0, -1.05, cam, [1, 1, 1], 0.98, 0);
    cast.kusursuz.castFrom(keyPos);
    cast.kusursuz.draw({
      expr: warmK > 0.35 ? 'smile' : 'smug',
      look: 0.25,
      armL: warmK > 0.35 ? [20, -48] : [-12, -74],
      armR: warmK > 0.35 ? [26, -58] : [-12, -74],
      blink: blinkAt(t, 51, [tYikar], FPS),
    });

    // Ön tarafta Kadın Karakter 2 (mesafeli → duvar yıkılınca sıcak gülümseme!)
    cast.kadin2.show();
    cast.kadin2.place(800.78, 0, -0.78, cam, [1, 1, 1], 0.96, 0);
    cast.kadin2.castFrom(keyPos);
    cast.kadin2.draw({
      expr: warmK > 0.35 ? 'grin' : 'neutral',
      look: -0.28,
      armL: warmK > 0.35 ? [24, -62] : [10, -40],
      armR: warmK > 0.35 ? [24, -62] : [10, -40],
      blink: blinkAt(t, 54, [tYikar], FPS),
    });

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 16, [1, 2, 5, 3, 0]);
    cast.mascot.place(799.55, 0, 0.62, cam, [1, 1, 1], 0.88, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: warmK > 0.35 ? 'smile' : 'focused',
      look: 0.22,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 6: SICAK KAFE MASASI (50.0..54.62s Final Soru)
  if (active === 'cafe') {
    // Kadın Karakter 2 & Yetkin Aday sıcak sohbet
    cast.kadin2.show();
    cast.kadin2.place(999.18, 0, -0.92, cam, [1, 1, 1], 0.94, 0);
    cast.kadin2.castFrom(keyPos);
    cast.kadin2.draw({
      expr: 'grin', look: 0.32,
      armL: [18, -56], armR: [24, -64],
      tilt: Math.sin(t * 2.5) * 4,
      blink: blinkAt(t, 61, [], FPS),
    });

    cast.yetkin.show();
    cast.yetkin.place(1000.82, 0, -0.92, cam, [1, 1, 1], 0.95, 0);
    cast.yetkin.castFrom(keyPos);
    cast.yetkin.draw({
      expr: 'laugh', look: -0.32,
      armL: [24, -64], armR: [18, -56],
      coffeeStain: 0.55,
      tilt: -Math.sin(t * 2.5) * 3.5,
      blink: blinkAt(t, 64, [], FPS),
    });

    // Maskot tam ön planda izleyiciye soruyu sorar (arka plandaki karakterler net görünür)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 20, [1, 5, 2, 1]);
    cast.mascot.place(1000.0, 0, 0.52, cam, [1, 1, 1], 0.82, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'smile', look: 0.0,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  return {
    bloom: 0.32,
    sat: 1.06,
    contrast: 1.05,
    vignette: 0.15,
    lift: [0.028, 0.030, 0.042],
    blur: s.moving > 0.15 ? 16 : 0,
  };
}

// ---------------------------------------------------------------- EKRAN YAZILARI & @bakinmesele FİLİGRANI (§7)
function pill(g, text, x, y, W, enter, exit, { bg = 'rgba(20, 26, 42, 0.86)', fg = '#ffffff', accent = '#e8b44c', size = 34 } = {}) {
  const alpha = Math.min(clamp(enter, 0, 1), clamp(exit, 0, 1));
  if (alpha <= 0.01) return;
  const sc = W / 1080;
  const pop = 0.86 + 0.14 * backOut(clamp(enter, 0, 1));
  const slideY = (1 - clamp(enter, 0, 1)) * -20 * sc;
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

  // Başlık ve üst bilgi etiketleri: ekran yüksekliğinin %17.8 bandında (MASTER-KURALLAR §7.1!)
  const topY = height * 0.178;
  pill(g, 'PRATFALL ETKİSİ', width / 2, topY, width, ent(0.0, 0.25), ext(4.6), {
    bg: 'rgba(22, 28, 46, 0.90)', accent: '#f2be52', size: 46,
  });
  pill(g, '1966 · ELLIOT ARONSON DENEYİ', width / 2, topY, width, ent(5.2), ext(10.2), { size: 30 });
  pill(g, 'YETKİN ADAY · %92 DOĞRU', width / 2, topY, width, ent(14.6), ext(18.8), { accent: '#58d48c', size: 30 });
  pill(g, 'ORTALAMA ADAY · %30 DOĞRU', width / 2, topY, width, ent(35.0), ext(38.7), { accent: '#e85a5a', size: 30 });
  pill(g, 'PRATFALL ETKİSİ', width / 2, topY, width, ent(40.6), ext(45.2), { accent: '#f2be52', size: 36 });

  // Kapanış CTA (son 2.8 sn, hafif ve kısa)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 2.8, 0.35), 1, {
    bg: 'rgba(20, 24, 38, 0.78)', accent: '#9fb4d8', size: 28,
  });

  // @bakinmesele filigranı (%20 opaklık, safe zone dışında yavaş süzülme)
  const sc = width / 1080;
  const u = (t / DUR) * Math.PI * 2;
  const wx = width * (0.5 + Math.sin(u) * 0.34);
  const wy = height * (0.255 + Math.cos(u * 2) * 0.035);
  g.save();
  g.globalAlpha = 0.20;
  g.font = `700 ${Math.round(28 * sc)}px "Segoe UI", "Arial", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#0f121a'; g.fillText('@bakinmesele', wx + 2 * sc, wy + 2 * sc);
  g.fillStyle = '#ffffff'; g.fillText('@bakinmesele', wx, wy);
  g.restore();
}
