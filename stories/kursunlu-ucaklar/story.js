// kursunlu-ucaklar — 1943 Kurşunlu Uçaklar & Abraham Wald (Hayatta Kalma Yanılgısı)
// MASTER-KURALLAR.md uyumlu:
//   - MASCOT_LOOK sabit anlatıcı (eklem jestli, fısıltı 32.4..35.7s & iç çekme 47.4..48.6s mimik+mikro kamera senkronu)
//   - 6 farklı mekan (HANGAR x=0, BRIEFING x=200, SRG x=400, SKY x=600, STAGE x=800, SHADOWS x=1000)
//   - 9 özgün karakter (Maskot + 8 dönem/modern kadın-erkek ayrışan yan karakter)
//   - 0 SERT KESME: tüm geçişler kesintisiz kamera hareketi (whip pan + motion blur, dolly, orbit, tilt)
//   - Tam Loop: 50.7..52.96s Hangar'a geri dönüp 0.0s açısı ve pozuyla birleşir
//   - ≤2 kelime safe-zone altyazı, %17.8 bandı başlık/üst bilgi, son 2.8 sn CTA, @bakinmesele gezinen filigran
import * as THREE from 'three';
import { stoneTex, woodTex, painted, flat } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { holedWall, vistaMat } from '/engine/src/vista.js';
import { beam } from '/engine/src/fx.js';

// 1943 Aydınlık & Canlı Alacakaranlık / Gökyüzü Panoraması (tam dikişsiz/seamless — sıfır dikey çizgi!)
function sky1943Tex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, '#2c5490');
  gr.addColorStop(0.48, '#4e7eb8');
  gr.addColorStop(0.80, '#84aed6');
  gr.addColorStop(1.0, '#4a648c');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  // Yumuşak bulut şeritleri (sol/sağ wrap-around çizim — sıfır seam!)
  g.fillStyle = 'rgba(235, 244, 255, 0.34)';
  for (let i = 0; i < 14; i++) {
    const x = (i * 173 + 40) % 1024, y = 70 + (i % 4) * 58, rx = 78 + (i % 3) * 24;
    for (const ox of [-1024, 0, 1024]) {
      g.beginPath(); g.ellipse(x + ox, y, rx, 18, 0, 0, Math.PI * 2); g.fill();
    }
  }
  // Ufukta dikişsiz periyodik tepeler (tam 2*PI katları: x=0 ve x=1024 birebir eşit!)
  g.fillStyle = '#3c567e';
  g.beginPath(); g.moveTo(0, 512);
  for (let x = 0; x <= 1024; x += 16) {
    const th = (x / 1024) * Math.PI * 2;
    g.lineTo(x, 388 + Math.sin(th * 2) * 16 + Math.cos(th * 4) * 9);
  }
  g.lineTo(1024, 512); g.closePath(); g.fill();
  // Uzak havaalanı pist ışıkları (dengeli aralık: 1024 / 16 = 64 px)
  g.fillStyle = '#ffe08a';
  for (let i = 0; i < 16; i++) {
    g.beginPath(); g.arc(i * 64 + 32, 428, 3.6, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export const NAME = 'kursunlu-ucaklar';
export const FPS = 30;
export let DUR = 52.964;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const V = (...a) => new THREE.Vector3(...a);

// 9 özgün karakter (Sabit Maskot + 8 yan karakter, §4.7)
export const LOOK = {
  mascot: MASCOT_LOOK,
  // 1943 Hangar Teknisyeni (Erkek): lacivert iş tulumu, kasket, bıyık
  teknisyen: {
    body: 'coat', cloth: '#3c5472', clothDark: '#26384e', sleeve: '#3c5472', shirt: '#d8d2c2',
    buttons: '#c6a45c', pocket: true, hat: 'kulah', hatColor: '#485266',
    mustache: '#3a2a22', shoe: '#282226', height: 1.66, headW: 262, headH: 246, neutralShadow: true,
  },
  // 1943 Kadın Veri Çizeri Mühendis (Kadın): zeytin-krem elbise, topuz, kırmızı saç bandı, kirpik+allık, kolye
  muhendis: {
    body: 'dress', cloth: '#54705e', clothDark: '#364a3e', bodice: '#425a4c', chemise: '#f4eee0',
    sleeve: '#54705e', hairStyle: 'bun', hairColor: '#3a261c', headband: '#c84848',
    lashes: true, blush: true, acc: ['necklace'], beadColor: '#f0e6d2',
    shoe: '#322422', height: 1.60, headW: 258, headH: 244, neutralShadow: true,
  },
  // 1943 Kıdemli General (Erkek): haki askerî üniforma, altın düğmeler, pos bıyık, kır saç
  general: {
    body: 'coat', cloth: '#5c6644', clothDark: '#3c442c', sleeve: '#5c6644', shirt: '#ebe4d2',
    tie: '#383e2a', buttons: '#e2c060', pocket: true,
    hairStyle: 'short', hairColor: '#767478', mustache: '#666468',
    shoe: '#26201c', height: 1.70, headW: 266, headH: 248, neutralShadow: true,
  },
  // 1943 Genç Subay (Erkek): koyu zeytin üniforma, kravat, kısa koyu saç
  subay: {
    body: 'coat', cloth: '#4a5a44', clothDark: '#303c2c', sleeve: '#4a5a44', shirt: '#ece6d8',
    tie: '#2c3426', buttons: '#d2b458', hairStyle: 'short', hairColor: '#30241e',
    shoe: '#26201e', height: 1.64, headW: 260, headH: 246, neutralShadow: true,
  },
  // 1943 Matematikçi Abraham Wald (Erkek): tüvit kahve ceket, bordo papyon, yuvarlak gözlük, kırçıllı saç
  wald: {
    body: 'coat', cloth: '#725842', clothDark: '#4c3a2a', sleeve: '#725842', shirt: '#f4f0e6',
    bowtie: '#9c323c', pocket: true, buttons: '#3c2c20',
    hairStyle: 'short', hairColor: '#585256', glasses: '#201a24',
    shoe: '#28201c', height: 1.68, headW: 264, headH: 248, neutralShadow: true,
  },
  // Günümüz Modern Başarı Konuşmacısı (Kadın): şık bordo-mürdüm blazer elbise, uzun saç, altın küpe, kirpik+allık
  konusmaci: {
    body: 'dress', cloth: '#9a3e54', clothDark: '#682838', bodice: '#782e42', chemise: '#f8f2ea',
    sleeve: '#9a3e54', hairStyle: 'long', hairColor: '#2c201e',
    lashes: true, blush: true, earring: '#f0c85c',
    shoe: '#281e24', height: 1.62, headW: 260, headH: 244, neutralShadow: true,
  },
  // Gölgedeki Kayıp Girişimci 1 (Erkek): soluk çelik-gri ceket, kıvırcık saç, kravat
  kayip1: {
    body: 'coat', cloth: '#445268', clothDark: '#2a3444', sleeve: '#445268', shirt: '#dce2ec',
    tie: '#323c4e', hairStyle: 'curly', hairColor: '#3a2c24',
    shoe: '#22242c', height: 1.64, headW: 260, headH: 246, neutralShadow: true,
  },
  // Gölgedeki Kayıp Girişimci 2 (Kadın): petrol elbise, hardal şal, topuz saç, kirpik
  kayip2: {
    body: 'dress', cloth: '#4a728c', clothDark: '#2e4a5e', bodice: '#3a5c72', chemise: '#f0ece4',
    sleeve: '#4a728c', hairStyle: 'bun', hairColor: '#523424',
    lashes: true, blush: true, acc: ['shawl'], shawl: '#c88c4c',
    shoe: '#282226', height: 1.58, headW: 258, headH: 244, neutralShadow: true,
  },
  // Kamera uzaklaşırken sol tarafa animasyonla eklenen 5 özgün öğrenci/girişimci karakteri!
  ogr1: {
    body: 'coat', cloth: '#5e7a68', clothDark: '#3c5244', sleeve: '#5e7a68', shirt: '#f2eee6',
    tie: '#384c42', hairStyle: 'short', hairColor: '#4a3222', glasses: '#262028',
    shoe: '#262226', height: 1.62, headW: 260, headH: 246, neutralShadow: true,
  },
  ogr2: {
    body: 'dress', cloth: '#965464', clothDark: '#663442', bodice: '#763e4e', chemise: '#f6f0e6',
    sleeve: '#965464', hairStyle: 'long', hairColor: '#36241e', headband: '#e2b858',
    lashes: true, blush: true, shoe: '#2a2224', height: 1.58, headW: 256, headH: 244, neutralShadow: true,
  },
  ogr3: {
    body: 'coat', cloth: '#8a6846', clothDark: '#5c442c', sleeve: '#8a6846', shirt: '#f0eae0',
    bowtie: '#485c7a', hairStyle: 'curly', hairColor: '#2c201c',
    shoe: '#26201c', height: 1.65, headW: 262, headH: 246, neutralShadow: true,
  },
  ogr4: {
    body: 'dress', cloth: '#546894', clothDark: '#364466', bodice: '#42547c', chemise: '#f4f0e8',
    sleeve: '#546894', hairStyle: 'bun', hairColor: '#663e24', earring: '#e8c460',
    lashes: true, blush: true, shoe: '#28242c', height: 1.56, headW: 256, headH: 242, neutralShadow: true,
  },
  ogr5: {
    body: 'coat', cloth: '#64547a', clothDark: '#423652', sleeve: '#64547a', shirt: '#eef0f4',
    tie: '#8c444c', hairStyle: 'short', hairColor: '#584434',
    shoe: '#24222a', height: 1.63, headW: 260, headH: 246, neutralShadow: true,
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

function ceilingLamp(scene, g, x, y, z, col = 0xffd286, intensity = 6.0, beamLen = 3.6) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.3, 8), flat('#2a2834'));
  cord.position.set(x, y + 0.65, z); g.add(cord);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.26, 20, 1, true), flat('#343c52'));
  sh.material.side = THREE.DoubleSide; sh.position.set(x, y, z); g.add(sh);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.10, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.9, 2.0, 0.78) })
  );
  bulb.position.set(x, y - 0.10, z); bulb.userData.noShadow = true; g.add(bulb);
  const pl = new THREE.PointLight(col, intensity, 0, 1.2);
  pl.position.set(x, y - 0.20, z); pl.castShadow = true;
  pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.0015;
  g.add(pl);
  const bm = beam(scene, [x, y - 0.14, z], [x, y - beamLen, z], { r0: 0.24, r1: 1.75, color: '#ffd488', strength: 0.16 });
  g.add(bm);
  return { light: pl, beam: bm, pos: V(x, y - 0.20, z) };
}

function deskLamp(x, y, z, colorHex = 0xffcf78, intensity = 5.4) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.21, 0.06, 14), flat('#3a4458'));
  base.position.y = 0.03; g.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.54, 10), flat('#c8a258'));
  stem.position.set(0, 0.29, 0); stem.rotation.z = -0.14; g.add(stem);
  const shadeM = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 18, 1, true), flat('#2f6a54'));
  shadeM.material.side = THREE.DoubleSide;
  shadeM.position.set(0.08, 0.54, 0); shadeM.rotation.z = -0.25; g.add(shadeM);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.8, 1.95, 0.72) })
  );
  bulb.position.set(0.10, 0.47, 0); bulb.userData.noShadow = true; g.add(bulb);
  const pl = new THREE.PointLight(colorHex, intensity, 0, 1.2);
  pl.position.set(0.12, 0.45, 0.12); pl.castShadow = true;
  pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.0015;
  g.add(pl);
  return { group: g, light: pl, bulbPos: V(x + 0.10, y + 0.47, z) };
}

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

// 1943 3B Bombardıman Uçağı (jenerik özgün tasarım — marka/logo yok, parlak alüminyum-gri gövde, net kurşun delikleri + dönen pervaneler)
function buildBomber({ scale = 1, showHoles = true, damagedEngine = false } = {}) {
  const g = new THREE.Group();
  const bodyM = flat('#8b9ba8');     // açık alüminyum-gri gövde (karanlıkta net okunur)
  const wingM = flat('#788998');
  const engM  = flat('#a8b6c4');     // parlak metalik motor
  const glassM = flat('#a4d0f4');    // kokpit camı
  const darkM = flat('#262834');

  // Ana gövde (silindir + burun konisi + kuyruk)
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 3.6, 16), bodyM);
  fuse.rotation.x = Math.PI / 2; g.add(fuse);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), glassM);
  nose.scale.set(1, 0.95, 1.35); nose.position.set(0, 0.02, 1.82); g.add(nose);
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.62), glassM);
  cockpit.position.set(0, 0.34, 1.05); g.add(cockpit);

  // Geniş kanatlar (kalınlık 0.14, merkez y=0.04 -> üst yüzey tam y=0.110)
  const wing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.02), wingM);
  wing.position.set(0, 0.04, 0.35); g.add(wing);

  // Kuyruk kanatçıkları (kalınlık 0.08, merkez y=0.12 -> üst yüzey tam y=0.160)
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.48), wingM);
  hTail.position.set(0, 0.12, -1.62); g.add(hTail);
  const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.56), wingM);
  vTail.position.set(0, 0.46, -1.58); g.add(vTail);

  // İki motor + pervaneler
  const props = [];
  for (const sx of [-1.25, 1.25]) {
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.88, 14), engM);
    nac.rotation.x = Math.PI / 2; nac.position.set(sx, 0.04, 0.80); g.add(nac);
    const hub = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 12), darkM);
    hub.rotation.x = Math.PI / 2; hub.position.set(sx, 0.04, 1.32); g.add(hub);
    const pr = new THREE.Group(); pr.position.set(sx, 0.04, 1.26);
    for (let a = 0; a < 3; a++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.74, 0.02), darkM);
      bl.rotation.z = (a * Math.PI * 2) / 3;
      pr.add(bl);
    }
    g.add(pr); props.push(pr);
  }

  // Kurşun delikleri: DOĞRUDAN kanat/gövde/kuyruk yüzeyine sıfır boşlukla yapışık (havada asılı kalmaz!)
  const holes = [];
  if (showHoles) {
    const holeM = new THREE.MeshBasicMaterial({ color: 0xe63232 });
    const ringM = new THREE.MeshBasicMaterial({ color: 0x261018 });
    // Kanat üst yüzeyi (tam y = 0.112)
    const wingPts = [
      [-2.35, 0.42], [-2.08, 0.18], [-1.85, 0.56], [-2.58, 0.26], [-1.62, 0.34],
      [1.75, 0.48], [2.12, 0.22], [2.42, 0.48], [2.62, 0.16], [1.92, 0.30],
      [-0.68, 0.26], [0.68, 0.48],
    ];
    for (const [hx, hz] of wingPts) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.008, 12), ringM);
      r.position.set(hx, 0.112, hz); r.userData.noShadow = true; g.add(r);
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.011, 12), holeM);
      d.position.set(hx, 0.113, hz); d.userData.noShadow = true; g.add(d);
      holes.push(d);
    }
    // Gövde üst yüzeyi (silindir yarıçapı z'ye göre konik: r(z) = 0.30 + (z/3.6)*0.12 -> tam yüzeyde!)
    for (const [hx, hz] of [[0.04, -0.35], [-0.06, -0.78], [0.05, -1.15]]) {
      const rad = 0.30 + (hz / 3.6) * 0.12;
      const hy = Math.sqrt(Math.max(0.01, rad * rad - hx * hx));
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.008, 12), ringM);
      r.position.set(hx, hy, hz); r.userData.noShadow = true; g.add(r);
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.011, 12), holeM);
      d.position.set(hx, hy + 0.002, hz); d.userData.noShadow = true; g.add(d);
      holes.push(d);
    }
    // Kuyruk üst yüzeyi (tam y = 0.162)
    for (const [hx, hz] of [[-0.52, -1.58], [0.58, -1.62]]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.008, 12), ringM);
      r.position.set(hx, 0.162, hz); r.userData.noShadow = true; g.add(r);
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.011, 12), holeM);
      d.position.set(hx, 0.163, hz); d.userData.noShadow = true; g.add(d);
      holes.push(d);
    }
  }

  // Hasarlı motor alevi + duman kuyruğu (başta KAPALI, vurulunca yavaş yavaş yanıp büyür!)
  let fire = null, smoke = [];
  if (damagedEngine) {
    fire = new THREE.Group(); fire.position.set(1.25, 0.08, 0.72);
    const fCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(3.2, 2.2, 0.55) })
    );
    fCore.scale.set(0.9, 1.0, 1.5); fCore.userData.noShadow = true; fire.add(fCore);
    const fOuter = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.95, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.9, 0.95, 0.20), transparent: true, opacity: 0.85 })
    );
    fOuter.rotation.x = -Math.PI / 2; fOuter.position.z = -0.45; fOuter.userData.noShadow = true; fire.add(fOuter);
    fire.visible = false;
    g.add(fire);

    // Duman kuyruğu (motorun arkasında yavaş yavaş büyüyen koyu-gri duman bulutları)
    const smM = new THREE.MeshBasicMaterial({ color: 0x3a404c, transparent: true, opacity: 0.72 });
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.16 + i * 0.055, 10, 8), smM.clone());
      sp.position.set(1.25, 0.10 + i * 0.07, 0.45 - i * 0.42);
      sp.userData.noShadow = true;
      sp.visible = false;
      g.add(sp);
      smoke.push(sp);
    }
  }

  g.scale.setScalar(scale);
  return { group: g, props, holes, fire, smoke, engineLocal: V(1.25, 0.04, 0.80) };
}

// ---------------------------------------------------------------- SET 1: 1943 HAVA ÜSSÜ HANGARI (x = 0)
function buildHangar(scene) {
  const g = new THREE.Group();
  // Aydınlık beton hangar zemini
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), painted(stoneTex({ base: '#6a7890', seam: '#505c72', rep: [4, 4] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);

  // Büyük açık hangar kapılı arka duvar + aydınlık 1943 gökyüzü/pist panoraması
  const wallMat = painted(stoneTex({ base: '#587092', seam: '#425674', rep: [1 / 2.0, 1 / 2.0] }));
  const backWall = holedWall(16, 7, [-3.6, 0.0, 3.6, 4.4], wallMat);
  backWall.position.set(0, 0, -4.2); g.add(backWall);

  const vista = new THREE.Mesh(new THREE.PlaneGeometry(14, 7.2), new THREE.MeshBasicMaterial({ map: sky1943Tex() }));
  vista.position.set(0, 2.5, -5.2); vista.userData.noShadow = true; g.add(vista);

  // Hangar kapı çerçevesi (+8 cm duvarın önünde, sıfır flicker)
  const frM = flat('#3c4860');
  for (const [px, py, bw, bh] of [[0, 4.46, 7.4, 0.18], [-3.66, 2.2, 0.18, 4.6], [3.66, 2.2, 0.18, 4.6]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.14), frM);
    b.position.set(px, py, -4.12); g.add(b);
  }

  // Hangar çelik çatı kirişleri + yan duvarlar
  for (const rz of [-2.8, -0.6, 1.6]) {
    const beamB = new THREE.Mesh(new THREE.BoxGeometry(12, 0.22, 0.22), flat('#445068'));
    beamB.position.set(0, 5.2, rz); g.add(beamB);
  }
  const sideL = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), flat('#4e6486'));
  sideL.rotation.y = Math.PI / 2; sideL.position.set(-6.5, 3.5, 0); g.add(sideL);
  const sideR = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), flat('#4e6486'));
  sideR.rotation.y = -Math.PI / 2; sideR.position.set(6.5, 3.5, 0); g.add(sideR);

  // Hangardaki 1943 Bombardıman Uçağı (hafif üstten bakan açı — kanat delikleri ve temiz motor pırıl pırıl görünür!)
  const bomber = buildBomber({ scale: 0.88, showHoles: true });
  bomber.group.position.set(0.20, 1.38, -1.65);
  bomber.group.rotation.set(0.28, -0.34, 0.03);
  g.add(bomber.group);
  dyn.hangarBomber = bomber;

  // Doğrudan sağ motorun etrafında hizalı zırh halkası + net "TEMİZ MOTOR ↓" etiketi (ne gösterdiği %100 belli!)
  const motorCallout = new THREE.Group();
  motorCallout.position.set(1.25, 0.04, 0.85);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.042, 12, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.5, 1.85, 0.42) })
  );
  ring.userData.noShadow = true;
  motorCallout.add(ring);
  const tag = makeBoard(1.08, 0.30, 360, 100, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(22, 30, 48, 0.92)';
    ctx.beginPath(); ctx.roundRect(6, 6, w - 12, h - 12, 16); ctx.fill();
    ctx.strokeStyle = '#ffd24c'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#ffd24c'; ctx.font = '900 32px "Segoe UI Black", Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('TEMİZ MOTOR ↓', w / 2, h / 2 + 2);
  });
  tag.mesh.position.set(-0.34, 0.66, 0.10);
  tag.mesh.rotation.set(-0.24, 0.34, 0);
  motorCallout.add(tag.mesh);
  bomber.group.add(motorCallout);
  dyn.hangarRing = motorCallout;

  // Hangar alet sandığı (sol ön)
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.62, 0.56), painted(woodTex({ base: '#946846', grain: '#6a482e', rep: [2, 1] })));
  crate.position.set(-2.4, 0.31, -0.8); g.add(crate);

  // Aydınlık hangar ışıkları (yüksek dolgu + güçlü sıcak spotlar)
  g.add(new THREE.HemisphereLight(0xc2dcff, 0x4e5a78, 1.35));
  const l1 = ceilingLamp(scene, g, -0.2, 4.6, -0.5, 0xffd896, 8.6, 4.5);
  ceilingLamp(scene, g, 1.4, 4.5, -1.4, 0xffd286, 7.2, 4.2);

  enableShadows(g);
  return { g, keyPos: l1.pos };
}

// ---------------------------------------------------------------- SET 2: ASKERÎ BRİFİNG ODASI (x = 200)
function buildBriefing(scene) {
  const g = new THREE.Group(); g.position.x = 200;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), painted(woodTex({ base: '#6e728a', grain: '#52566c', rep: [5, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6.5), painted(stoneTex({ base: '#5a7498', seam: '#445a78', rep: [5, 3] })));
  backWall.position.set(0, 3.25, -2.6); g.add(backWall);

  // Ahşap duvar lambri kuşağı (+5 cm önde)
  const dado = new THREE.Mesh(new THREE.BoxGeometry(14, 1.15, 0.08), painted(woodTex({ base: '#785842', grain: '#543c2c', rep: [6, 1] })));
  dado.position.set(0, 0.58, -2.55); g.add(dado);

  // Dev Uçak Hasar Haritası Panosu (+10 cm önde, dinamik çizimli!)
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.25, 0.12), flat('#5a3e2c'));
  boardFrame.position.set(0.0, 2.45, -2.50); g.add(boardFrame);
  dyn.mapBoard = makeBoard(3.25, 2.05, 800, 504, () => {});
  dyn.mapBoard.mesh.position.set(0.0, 2.45, -2.42); g.add(dyn.mapBoard.mesh);

  // Brifing Masası
  const table = woodTable(3.6, 0.84, 1.35, '#966848');
  table.position.set(0, 0, -0.55); g.add(table);

  // Masada zırh plakası (komutanın koyduğu metal plaka)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.44), flat('#98a8bc'));
  plate.position.set(-0.35, 0.92, -0.45); g.add(plate);
  dyn.armorPlate = plate;

  // Masa lambası + aydınlık tavan ışığı
  const dl = deskLamp(1.35, 0.88, -0.65, 0xffd688, 6.2);
  g.add(dl.group);
  g.add(new THREE.HemisphereLight(0xc2dcff, 0x4e5874, 1.25));
  const cl = ceilingLamp(scene, g, -0.2, 4.3, -0.5, 0xffd894, 7.2, 3.8);

  enableShadows(g);
  return { g, keyPos: cl.pos.clone().add(V(200, 0, 0)) };
}

function updateMapBoard(dotRatio, highlightEngine) {
  const b = dyn.mapBoard;
  const k = `${Math.round(dotRatio * 20)}_${highlightEngine ? 1 : 0}`;
  if (b.key === k) return;
  b.key = k;
  const { g, cw: w, ch: h } = b;
  g.fillStyle = '#ece4d2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#b4a890'; g.lineWidth = 2;
  for (let x = 40; x < w; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 40; y < h; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }

  // Alt başlık (üstteki %17.8 overlay etiketiyle çakışmaması için alta alındı!)
  g.fillStyle = '#242a3a'; g.font = '900 24px "Segoe UI Black", Arial'; g.textAlign = 'center';
  g.fillText('DÖNEN UÇAK HASAR HARİTASI', w / 2, h - 22);

  // Uçak üstten silüeti
  const cx = w / 2, cy = h / 2 - 4;
  g.fillStyle = '#c8d2dc'; g.strokeStyle = '#263042'; g.lineWidth = 6;
  // Gövde
  g.beginPath(); g.roundRect(cx - 28, cy - 155, 56, 310, 26); g.fill(); g.stroke();
  // Kanatlar
  g.beginPath(); g.roundRect(cx - 260, cy - 62, 520, 82, 22); g.fill(); g.stroke();
  // Kuyruk
  g.beginPath(); g.roundRect(cx - 105, cy + 102, 210, 44, 14); g.fill(); g.stroke();
  // İki motor (TEMİZ!)
  g.fillStyle = '#9aa8b8';
  for (const sx of [-115, 115]) {
    g.beginPath(); g.roundRect(cx + sx - 24, cy - 84, 48, 76, 12); g.fill(); g.stroke();
  }

  // Kırmızı kurşun deliği noktaları (kanatlarda ve gövdede yoğun, motorlarda 0!)
  const dots = [
    [-220, -25], [-195, -42], [-185, -8], [-235, -12], [-162, -30], [-172, 2],
    [175, -35], [202, -16], [228, -32], [240, -6], [190, 4], [162, -14],
    [-65, -22], [-50, 4], [55, -18], [68, 2], [-14, 30], [12, 48], [-8, 72], [14, 92],
    [-72, 120], [-48, 126], [56, 118], [78, 128], [-12, -110], [10, -96],
  ];
  const n = Math.floor(dots.length * clamp(dotRatio, 0, 1));
  g.fillStyle = '#d62828';
  for (let i = 0; i < n; i++) {
    const [dx, dy] = dots[i];
    g.beginPath(); g.arc(cx + dx, cy + dy, 9, 0, Math.PI * 2); g.fill();
  }

  // Motor temiz vurgusu
  if (highlightEngine) {
    g.strokeStyle = '#228858'; g.lineWidth = 6; g.setLineDash([10, 8]);
    for (const sx of [-115, 115]) {
      g.beginPath(); g.arc(cx + sx, cy - 46, 46, 0, Math.PI * 2); g.stroke();
    }
    g.setLineDash([]);
    g.fillStyle = '#1b6e46'; g.font = '900 22px "Segoe UI Black", Arial';
    g.fillText('MOTOR: 0 İSABET', cx, cy - 116);
  }
  b.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- SET 3: COLUMBIA ÜNİ. SRG ODASI (x = 400)
function buildSRG(scene) {
  const g = new THREE.Group(); g.position.x = 400;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), painted(woodTex({ base: '#78604c', grain: '#584434', rep: [5, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);

  const wallMat = painted(stoneTex({ base: '#5c7698', seam: '#465c78', rep: [1 / 1.8, 1 / 1.8] }));
  const backWall = holedWall(14, 6.5, [1.8, 1.3, 4.2, 3.8], wallMat);
  backWall.position.set(0, 0, -2.8); g.add(backWall);

  const vista = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 5.2), new THREE.MeshBasicMaterial({ map: sky1943Tex() }));
  vista.position.set(3.0, 2.5, -3.5); vista.userData.noShadow = true; g.add(vista);

  // Pencere kasası (+7 cm önde)
  const frM = flat('#3c465c');
  for (const [px, py, bw, bh] of [[3.0, 3.84, 2.52, 0.12], [3.0, 1.26, 2.52, 0.12], [1.76, 2.55, 0.12, 2.66], [4.24, 2.55, 0.12, 2.66]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.10), frM);
    b.position.set(px, py, -2.73); g.add(b);
  }

  // Dev Kara Tahta (+9 cm önde, ortalı — kesilmez!)
  const cbFrame = new THREE.Mesh(new THREE.BoxGeometry(3.40, 2.15, 0.12), flat('#6e4c32'));
  cbFrame.position.set(-0.20, 2.38, -2.71); g.add(cbFrame);
  dyn.chalkBoard = makeBoard(3.20, 1.95, 800, 480, () => {});
  dyn.chalkBoard.mesh.position.set(-0.20, 2.38, -2.63); g.add(dyn.chalkBoard.mesh);

  // Çalışma Masası + Masa Lambası (sol kenarda — Abraham Wald'ı kapatmaz!)
  const table = woodTable(2.4, 0.80, 1.05, '#966848');
  table.position.set(-0.4, 0, -0.75); g.add(table);
  const dl = deskLamp(-1.25, 0.84, -0.82, 0xffd688, 6.8);
  g.add(dl.group);

  g.add(new THREE.HemisphereLight(0xc2dcff, 0x4e5874, 1.25));
  const cl = ceilingLamp(scene, g, -0.3, 4.4, -0.5, 0xffd894, 6.8, 3.6);

  enableShadows(g);
  return { g, keyPos: cl.pos.clone().add(V(400, 0, 0)) };
}

function updateChalkBoard(crossK) {
  const b = dyn.chalkBoard;
  const k = String(Math.round(crossK * 20));
  if (b.key === k) return;
  b.key = k;
  const { g, cw: w, ch: h } = b;
  g.fillStyle = '#1f3430'; g.fillRect(0, 0, w, h);

  // Tebeşir formülleri (ortalı — üst overlay etiketiyle çakışmaz ve kenardan kesilmez!)
  g.fillStyle = '#b8d8c8'; g.font = '700 24px monospace'; g.textAlign = 'center';
  g.fillText('Kayıp Veri = N - Σ Ai', w / 2, 108);

  // Tebeşir uçak diyagramı (tam ortada)
  const cx = w / 2, cy = 278;
  g.strokeStyle = '#eef4ec'; g.lineWidth = 6;
  g.beginPath(); g.roundRect(cx - 22, cy - 115, 44, 225, 18); g.stroke();
  g.beginPath(); g.roundRect(cx - 175, cy - 42, 350, 62, 16); g.stroke();
  // Kanatlarda eski plan (kırmızı noktalar)
  g.fillStyle = '#e85858';
  for (const [dx, dy] of [[-140, -14], [-115, -24], [120, -18], [148, -8], [0, 58]]) {
    g.beginPath(); g.arc(cx + dx, cy + dy, 8, 0, Math.PI * 2); g.fill();
  }

  // Wald'ın "TAM TERSİ!" animasyonlu çarpı + motor zırh halkası!
  if (crossK > 0.02) {
    const c1 = clamp(crossK * 2, 0, 1);
    const c2 = clamp(crossK * 2 - 1, 0, 1);
    // Sol kanat üzerine büyük kırmızı çarpı
    g.strokeStyle = '#ff5252'; g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 172, cy - 60); g.lineTo(cx - 172 + 80 * c1, cy - 60 + 90 * c1); g.stroke();
    if (c2 > 0) {
      g.beginPath(); g.moveTo(cx - 92, cy - 60); g.lineTo(cx - 92 - 80 * c2, cy - 60 + 90 * c2); g.stroke();
    }
    // Motor üzerine parlak altın zırh halkası + "MOTORU ZIRHLA!" yazısı
    g.strokeStyle = '#ffd24c'; g.lineWidth = 10;
    g.beginPath(); g.arc(cx - 68, cy - 12, 32 * clamp(crossK * 1.4, 0, 1), 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx + 68, cy - 12, 32 * clamp(crossK * 1.4, 0, 1), 0, Math.PI * 2); g.stroke();
    if (crossK > 0.55) {
      g.fillStyle = '#ffd24c'; g.font = '900 34px "Segoe UI Black", Arial'; g.textAlign = 'center';
      g.fillText('MOTORU ZIRHLA!', w / 2, h - 32);
    }
  }
  b.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- SET 4: 1943 GECE GÖKYÜZÜ (x = 600)
function buildSky(scene) {
  const g = new THREE.Group(); g.position.x = 600;
  // 1943 Aydınlık Gökyüzü arka planı (normal UV — SIFIR dikey seam/titreyen çizgi!)
  const skyBg = new THREE.Mesh(new THREE.PlaneGeometry(36, 22), new THREE.MeshBasicMaterial({ map: sky1943Tex() }));
  skyBg.position.set(0, 2.4, -9.5); skyBg.userData.noShadow = true; g.add(skyBg);

  // Görünür ay (HDR parlak, bloom yapar)
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 20, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 2.35, 2.1) })
  );
  moon.position.set(-2.6, 5.2, -7.2); moon.userData.noShadow = true; g.add(moon);

  // Sıcak projektör ışık huzmeleri (aşağıdan gökyüzüne — sıcak/soğuk kontrastı!)
  g.add(beam(scene, [-3.8, -2.5, -5.5], [-0.4, 5.5, -4.5], { r0: 0.25, r1: 1.65, color: '#ffd080', strength: 0.17 }));
  g.add(beam(scene, [3.6, -2.5, -5.8], [0.8, 5.2, -4.5], { r0: 0.25, r1: 1.55, color: '#ffc470', strength: 0.15 }));

  // Bulut kümeleri (aydınlık ve ferah gökyüzü bulutları!)
  dyn.clouds = [];
  const clM = flat('#b2c8e8');
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.75 + j * 0.16, 12, 10), clM);
      s.scale.set(1.5, 0.55, 0.8); s.position.set((j - 1) * 0.85, (j % 2) * 0.18, 0);
      s.userData.noShadow = true; cg.add(s);
    }
    cg.position.set(-4.5 + i * 2.1, -0.3 + (i % 3) * 0.7, -3.5 - (i % 2) * 2.0);
    g.add(cg); dyn.clouds.push(cg);
  }

  // Uçak 1: Kanadı delikli ama sağlam eve dönen uçak (sol üst-arkada — düşen uçakla ASLA kesişmez!)
  const surv = buildBomber({ scale: 0.42, showHoles: true, damagedEngine: false });
  surv.group.position.set(-1.45, 2.85, -3.5);
  surv.group.rotation.set(0.14, 0.48, -0.06);
  g.add(surv.group);
  dyn.skySurv = surv;

  // Uçak 2: Motoru vurulup aşamalı yanarak düşen uçak (sağ önde, tamamen ayrı hat!)
  const fall = buildBomber({ scale: 0.50, showHoles: false, damagedEngine: true });
  fall.group.position.set(1.10, 2.45, -1.95);
  fall.group.rotation.set(0.14, -0.34, -0.04);
  g.add(fall.group);
  dyn.skyFall = fall;

  // Kırmızı hedef halkası + net "ÖLÜMCÜL MOTOR ↓" etiketi (kadraj içinde tam görünür!)
  const targetGroup = new THREE.Group();
  const targetRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.045, 12, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(3.0, 0.55, 0.40) })
  );
  targetRing.userData.noShadow = true;
  targetGroup.add(targetRing);
  const targetTag = makeBoard(1.10, 0.30, 384, 100, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(32, 16, 22, 0.92)';
    ctx.beginPath(); ctx.roundRect(6, 6, w - 12, h - 12, 16); ctx.fill();
    ctx.strokeStyle = '#ff5848'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#ff8070'; ctx.font = '900 30px "Segoe UI Black", Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ÖLÜMCÜL MOTOR ↓', w / 2, h / 2 + 2);
  });
  targetTag.mesh.position.set(-0.24, 0.56, 0.05);
  targetGroup.add(targetTag.mesh);
  g.add(targetGroup);
  dyn.skyTarget = targetGroup;

  // Maskotun bastığı aydınlık bulut platformu
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 0.25, 18), flat('#7e98be'));
  plat.position.set(0, -0.12, 0.6); g.add(plat);

  g.add(new THREE.HemisphereLight(0xd0e6ff, 0x586c92, 1.38));
  const dl = new THREE.DirectionalLight(0xffe0a0, 1.85);
  dl.position.set(-3, 5, 3); g.add(dl);

  return { g, keyPos: V(597, 5, 3) };
}

// ---------------------------------------------------------------- SET 5: MODERN KONFERANS SAHNESİ (x = 800)
function buildStage(scene) {
  const g = new THREE.Group(); g.position.x = 800;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), flat('#4a5c80'));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 3.8), painted(woodTex({ base: '#8e6648', grain: '#664830', rep: [4, 2] })));
  deck.position.set(0, 0.14, -1.2); g.add(deck);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), flat('#4c648c'));
  backWall.position.set(0, 3.5, -3.2); g.add(backWall);

  const scrFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.3, 0.12), flat('#2e384e'));
  scrFrame.position.set(0, 2.65, -3.10); g.add(scrFrame);
  const scr = makeBoard(4.2, 2.1, 800, 400, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#2a426c'); gr.addColorStop(1, '#44689c');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffd65c'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(90, 320); ctx.lineTo(250, 270); ctx.lineTo(420, 220); ctx.lineTo(690, 95); ctx.stroke();
    ctx.fillStyle = '#ffd65c'; ctx.beginPath(); ctx.arc(690, 95, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 40px "Segoe UI Black", Arial'; ctx.textAlign = 'center';
    ctx.fillText('BAŞARI HİKÂYESİ', w / 2, 355);
  });
  scr.mesh.position.set(0, 2.65, -3.02); g.add(scr.mesh);

  const pod = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.44), flat('#506284'));
  pod.position.set(0.95, 0.67, -0.82); g.add(pod);

  g.add(new THREE.HemisphereLight(0xc2dcff, 0x4c5878, 1.25));
  const sl = ceilingLamp(scene, g, 0.35, 4.8, -0.95, 0xffd88a, 8.2, 4.6);

  enableShadows(g);
  return { g, keyPos: sl.pos.clone().add(V(800, 0, 0)) };
}

// ---------------------------------------------------------------- SET 6: GÖLGEDEKİ KAYIPLAR KORİDORU (x = 1000)
function buildShadows(scene) {
  const g = new THREE.Group(); g.position.x = 1000;
  // Aydınlık serin gri-mavi koridor (karanlık değil — tüm eklenen öğrenciler pırıl pırıl seçilir!)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), painted(stoneTex({ base: '#7688a8', seam: '#5c6c88', rep: [4, 4] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 7), painted(stoneTex({ base: '#6a82a8', seam: '#52688a', rep: [5, 3] })));
  backWall.position.set(0, 3.5, -3.8); g.add(backWall);

  // Arkada sahne kapısından gelen sıcak ışık (sıcak/soğuk kontrastı)
  const doorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 2.45),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.85, 0.85) })
  );
  doorGlow.position.set(0.45, 1.25, -3.72); doorGlow.userData.noShadow = true; g.add(doorGlow);
  g.add(beam(scene, [0.45, 1.35, -3.65], [0.45, 0.1, 1.2], { r0: 0.45, r1: 2.1, color: '#ffd484', strength: 0.15 }));

  // Yere dağılmış boş dosyalar (batan girişimler simgesi)
  const papM = flat('#e2e8f2');
  for (const [px, pz, rot] of [[-1.6, -0.6, 0.3], [-1.0, -0.25, -0.5], [1.05, -0.5, 0.8], [-2.2, -0.95, -0.2]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.42), papM);
    p.position.set(px, 0.015, pz); p.rotation.y = rot; g.add(p);
  }

  g.add(new THREE.HemisphereLight(0xd4e8ff, 0x627292, 1.48));
  const dl = new THREE.DirectionalLight(0xe4f0ff, 0.95);
  dl.position.set(-1.5, 4.5, 4.5); g.add(dl);
  const pl = new THREE.PointLight(0xffd688, 7.6, 0, 1.2);
  pl.position.set(-0.4, 2.8, -1.8); pl.castShadow = true;
  pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.0015;
  g.add(pl);

  enableShadows(g);
  return { g, keyPos: V(999.6, 2.8, -1.8) };
}

// ---------------------------------------------------------------- SETUP
export function setup(ctx) {
  C = ctx;
  W = wordTimes(ctx.words);
  DUR = ctx.duration || 52.964;

  sets.hangar   = buildHangar(ctx.scene);
  sets.briefing = buildBriefing(ctx.scene);
  sets.srg      = buildSRG(ctx.scene);
  sets.sky      = buildSky(ctx.scene);
  sets.stage    = buildStage(ctx.scene);
  sets.shadows  = buildShadows(ctx.scene);
  for (const st of Object.values(sets)) ctx.scene.add(st.g);

  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  // Kelimeye sabitlenmiş kritik zamanlar (words.json üzerinden)
  const tNeden     = W('neden', 1);            // 2.12s (kanat -> motor geçişi)
  const tBakin     = W('Bakın,', 1);           // 5.77s (Hangar -> Brifing)
  const tMotorlar  = W('Motorlarsa', 1);       // 13.41s (şemada motora odak)
  const tKomutan   = W('Komutanlar', 1);       // 15.56s (Brifing masası yeni açı)
  const tSizce     = W('Sizce', 1);            // 18.93s (Maskot soru)
  const tAma       = W('Ama', 1);              // 21.41s (Brifing -> SRG Columbia)
  const tTam       = W('"Tam', 1);             // 25.37s ("Tam tersi!")
  const tCunku     = W('Çünkü', 1);            // 26.71s (SRG -> Gece Gökyüzü)
  const tMotorund  = W('motorundan', 1);       // 32.44s (Fısıltı başlangıcı!)
  const tYani      = W('Yani', 1);             // 35.83s (Fısıltı bitişi / ölümcül nokta)
  const tIste      = W('İşte', 1);             // 38.95s (Gökyüzü -> Modern Sahne)
  const tOkulu     = W('Okulu', 1);            // 45.62s (Sahne -> Gölge Koridoru)
  const tAyni      = W('aynı', 1);             // 47.71s (İç çekme -> batan binler)
  const tYoksa     = W('Yoksa', 1);            // 50.73s (Gölge -> Hangar LOOP!)

  // 0 SERT KESME! Her mekan değişimi 'whip' (motion blur'lu hızlı kaydırma), her sahne içi akıcı 'glide'!
  cp = new CamPath([
    // 1. HANGAR HOOK (0..5.77s) — 3 hızlı akıcı hareket: kanat delikleri -> motor -> Maskot geniş plan
    { t: 0.00,          pos: [-0.65, 1.55, 4.75],    look: [0.05, 1.18, -0.85],   fov: 46, creep: 0.24, drift: 0.08 },
    { t: tNeden - 0.15, pos: [0.45, 1.52, 4.45],     look: [-0.05, 1.14, -0.75],  fov: 45, move: 'glide', dur: 1.45, creep: 0.24 },
    { t: 3.75,          pos: [-0.25, 1.48, 4.95],    look: [0.05, 1.15, -0.55],   fov: 46, move: 'glide', dur: 1.15, creep: 0.22 },

    // 2. BRİFİNG ODASI — HASAR HARİTASI (5.77..15.56s)
    { t: tBakin - 0.10, pos: [199.45, 1.58, 5.15],   look: [200.0, 1.52, -1.6],   fov: 47, move: 'whip',  dur: 0.34, creep: 0.22, drift: 0.08 },
    { t: 10.20,         pos: [200.40, 1.72, 4.55],   look: [199.95, 1.65, -1.8],  fov: 45, move: 'glide', dur: 2.00, creep: 0.22 },
    { t: tMotorlar-0.1, pos: [199.65, 1.68, 4.65],   look: [200.0, 1.62, -1.8],   fov: 45, move: 'glide', dur: 1.15, creep: 0.24 },

    // 3. BRİFİNG MASASI — KOMUTANLAR & MASKOT SORU (15.56..21.41s)
    { t: tKomutan-0.15, pos: [199.25, 1.44, 5.05],   look: [200.10, 1.24, -0.75], fov: 47, move: 'glide', dur: 0.95, creep: 0.22 },
    { t: tSizce - 0.15, pos: [200.35, 1.40, 4.85],   look: [199.95, 1.22, -0.35], fov: 46, move: 'glide', dur: 1.05, creep: 0.24 },

    // 4. COLUMBIA ÜNİ. SRG — ABRAHAM WALD "TAM TERSİ!" (21.41..26.71s)
    { t: tAma - 0.12,   pos: [399.35, 1.54, 5.15],   look: [399.95, 1.46, -1.55], fov: 47, move: 'whip',  dur: 0.34, creep: 0.24, drift: 0.08 },
    { t: tTam - 0.30,   pos: [400.35, 1.58, 4.65],   look: [399.85, 1.52, -1.85], fov: 45, move: 'glide', dur: 0.85, creep: 0.26 },

    // 5. 1943 AYDINLIK GÖKYÜZÜ — DÖNEN vs. DÜŞEN UÇAK & FISILTI (26.71..38.95s)
    { t: tCunku - 0.12, pos: [599.35, 1.66, 5.15],   look: [599.95, 1.65, -2.0],  fov: 48, move: 'whip',  dur: 0.34, creep: 0.22, drift: 0.08 },
    { t: 30.20,         pos: [599.20, 1.72, 4.85],   look: [599.85, 1.72, -2.1],  fov: 46, move: 'glide', dur: 1.35, creep: 0.22 },
    { t: tMotorund-0.1, pos: [600.10, 1.44, 4.25],   look: [599.95, 1.38, 0.15],  fov: 44, move: 'glide', dur: 1.15, creep: 0.16 },
    { t: tYani - 0.12,  pos: [600.25, 1.68, 4.95],   look: [600.32, 1.68, -1.75], fov: 47, move: 'glide', dur: 1.05, creep: 0.22 },

    // 6. MODERN KONFERANS SAHNESİ — HAYATTA KALMA YANILGISI (38.95..45.62s)
    { t: tIste - 0.12,  pos: [799.35, 1.52, 5.15],   look: [800.05, 1.38, -1.1],  fov: 47, move: 'whip',  dur: 0.34, creep: 0.24, drift: 0.08 },
    { t: 42.10,         pos: [800.65, 1.48, 4.85],   look: [800.00, 1.36, -0.95], fov: 46, move: 'glide', dur: 1.85, creep: 0.22 },

    // 7. GÖLGEDEKİ KAYIPLAR KORİDORU — İÇ ÇEKME ORTASINA KADAR YAKIN 3'LÜ PLAN, SONRA YUMUŞAK GERİ ÇEKİLME (45.62..50.73s)
    { t: tOkulu - 0.12, pos: [1000.05, 1.38, 3.75],  look: [1000.05, 1.24, -0.85], fov: 44, move: 'whip',  dur: 0.52, creep: 0.14, drift: 0.03 },
    { t: 47.70,         pos: [1000.05, 1.38, 3.72],  look: [1000.05, 1.24, -0.85], fov: 44, move: 'glide', dur: 0.40, creep: 0.0,  drift: 0.0 },
    { t: 50.25,         pos: [999.25, 1.48, 5.85],   look: [999.20, 1.22, -1.30],  fov: 52, move: 'glide', dur: 2.45, creep: 0.0,  drift: 0.0 },

    // 8. LOOP DÖNÜŞÜ -> HANGAR (50.73..52.96s): 0.00s kadrajı ile BİREBİR aynı durum!
    { t: tYoksa - 0.12, pos: [-0.65, 1.55, 4.75],    look: [0.05, 1.18, -0.85],    fov: 46, move: 'whip',  dur: 0.52, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.24, drift: 0.08 });

  // Olaya bağlı ses efektleri (mix.py için)
  CUES.length = 0;
  CUES.push(
    { t: 0.05,            type: 'prop_hum',   dur: 4.8 },
    { t: tNeden,          type: 'ping',       dur: 0.55 },
    { t: tBakin - 0.10,   type: 'whoosh',     dur: 0.34 },
    { t: 10.60,           type: 'chalk_dots', dur: 1.8 },
    { t: tKomutan + 0.4,  type: 'slam',       dur: 0.55 },
    { t: tAma - 0.12,     type: 'whoosh',     dur: 0.34 },
    { t: tTam - 0.05,     type: 'cross_boom', dur: 0.85 },
    { t: tCunku - 0.12,   type: 'whoosh',     dur: 0.34 },
    { t: tMotorund,       type: 'plane_fall', dur: 2.8 },
    { t: tYani + 1.4,     type: 'target_lock',dur: 0.70 },
    { t: tIste - 0.12,    type: 'whoosh',     dur: 0.34 },
    { t: tIste + 0.3,     type: 'spotlight',  dur: 0.65 },
    { t: tOkulu - 0.12,   type: 'whoosh',     dur: 0.34 },
    { t: tYoksa - 0.12,   type: 'whoosh',     dur: 0.34 }
  );
}

// ---------------------------------------------------------------- FRAME
export function frame(t, ctx) {
  const cam = ctx.cam;
  const s = cp.apply(cam, t);

  // Vokal efekt haritası (gerçek voice.wav zamanlarına kilitli!)
  const tTam      = W('"Tam', 1);        // 25.37s
  const tMotorund = W('motorundan', 1);  // 32.44s
  const tYani     = W('Yani', 1);        // 35.83s
  const tDinleriz = W('dinleriz,', 1);   // 47.04s
  const tAyni     = W('aynı', 1);        // 47.71s

  // Fısıltı (32.44..35.66s) ve İç Çekme (47.35..48.65s) yoğunluk zarfları
  const whisperK = clamp(Math.min((t - (tMotorund - 0.15)) / 0.30, (tYani - 0.10 - t) / 0.30), 0, 1);
  const sighK    = clamp(Math.min((t - (tDinleriz + 0.30)) / 0.24, (tAyni + 0.90 - t) / 0.35), 0, 1);
  const exciteK  = clamp(Math.min((t - (tTam - 0.15)) / 0.18, (tTam + 1.0 - t) / 0.35), 0, 1);

  // Özel duygu anlarında kesmesiz, çok ufak ve yumuşak mikro kamera yaklaşması (§4.6)
  const microZoom = S(whisperK) * 0.32 + S(sighK) * 0.26 + S(exciteK) * 0.20;
  if (microZoom > 0.001) {
    const dir = new THREE.Vector3();
    cam.getWorldDirection(dir);
    cam.position.addScaledVector(dir, microZoom);
    cam.fov = Math.max(36, cam.fov - microZoom * 3.5);
    cam.updateProjectionMatrix();
  }

  // "Tam tersi!" anında hafif darbe titreşimi
  if (Math.abs(t - tTam) < 0.28) {
    const k = Math.exp(-Math.abs(t - tTam) * 14) * Math.sin(t * 52);
    cam.position.x += k * 0.04;
    cam.position.y += k * 0.03;
  }

  // Hangi set aktif?
  const x = cam.position.x;
  const active =
    x < 100 ? 'hangar' :
    x < 300 ? 'briefing' :
    x < 500 ? 'srg' :
    x < 700 ? 'sky' :
    x < 900 ? 'stage' : 'shadows';

  for (const [k, st] of Object.entries(sets)) st.g.visible = (k === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(ctx.env, t);
  const bk = blinkAt(t, 7, [2.1, 5.7, 15.5, 21.4, tTam, tMotorund, 38.9, tDinleriz, 50.7], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: HANGAR (0..5.77s & 50.73..52.96s LOOP)
  if (active === 'hangar') {
    const isLoop = t > 48.0;
    // Pervaneler yavaşça döner
    for (const pr of dyn.hangarBomber.props) pr.rotation.z = t * 5.2;
    // Temiz motor vurgu halkası yalnızca girişte (2.2..5.7s) görünür; loop kapanışında gizlidir (0.0s ile birebir aynı!)
    const rk = isLoop ? 0 : clamp((t - 2.2) / 0.5, 0, 1);
    dyn.hangarRing.visible = rk > 0.02;
    if (dyn.hangarRing.visible) {
      dyn.hangarRing.scale.setScalar(0.85 + 0.20 * backOut(rk) + Math.sin(t * 5) * 0.04);
    }

    // Sabit Anlatıcı Maskot (0.0s ve 52.9s aynı poz/ifade -> kusursuz loop!)
    cast.mascot.show();
    const mg = talkGesture(isLoop ? (t - 52.96) : t, mouth, 1, [2, 1, 3, 5, 0]);
    cast.mascot.place(-0.36, 0, 0.55, cam, [1, 1, 1], 0.86, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: isLoop ? 'smug' : (t > 2.2 ? 'smile' : 'smug'),
      look: 0.24,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 2: ASKERÎ BRİFİNG ODASI (5.77..21.41s)
  if (active === 'briefing') {
    const dotRatio = clamp((t - 7.5) / 5.2, 0.15, 1);
    const hlEng = t > 13.3;
    updateMapBoard(dotRatio, hlEng);

    const slamK = clamp((t - 16.3) / 0.35, 0, 1);
    dyn.armorPlate.position.y = 0.92 + (1 - backOut(slamK)) * 0.45;
    dyn.armorPlate.visible = t > 15.8;

    // 1943 Kadın Veri Çizeri Mühendis (panoya noktaları işliyor)
    cast.muhendis.show();
    cast.muhendis.place(199.15, 0, -1.45, cam, [1, 1, 1], 0.92, 0);
    cast.muhendis.castFrom(keyPos);
    cast.muhendis.draw({
      expr: t > 15.5 ? 'worried' : 'focused', look: 0.35,
      armL: [14, -46], armR: [34 + Math.sin(t * 4.5) * 8, -86],
      tilt: Math.sin(t * 2.2) * 3,
      blink: blinkAt(t, 17, [15.5], FPS),
    });

    // Kıdemli General & Genç Subay — IŞINLANMA YOK! 14.0..15.3s arasında sağdan YÜRÜYEREK girerler (§4.6)
    const cmdEnter = S(clamp((t - 14.0) / 1.35, 0, 1));
    if (cmdEnter > 0.005) {
      const walking = cmdEnter < 0.99;
      const stepG = walking ? Math.sin(t * 11.5) : 0;
      const stepS = walking ? Math.sin(t * 11.5 + 1.4) : 0;
      const gx = 203.15 + (200.38 - 203.15) * cmdEnter;
      const sx = 203.85 + (201.08 - 203.85) * cmdEnter;

      cast.general.show();
      cast.general.place(gx, Math.abs(stepG) * 0.04, -1.18, cam, [1, 1, 1], 0.94, 0);
      cast.general.castFrom(keyPos);
      cast.general.draw({
        expr: t > 17.0 ? 'proud' : 'angry', look: -0.25,
        armL: walking ? [16 + stepG * 16, -32] : [22, -62],
        armR: walking ? [16 - stepG * 16, -32] : [36 - slamK * 14, -78 + slamK * 20],
        legs: walking ? { L: [14 * stepG, 18 * Math.max(0, stepG)], R: [-14 * stepG, 18 * Math.max(0, -stepG)] } : undefined,
        mouth: (t >= 17.18 && t <= 18.67) ? mouth : 0,
        blink: blinkAt(t, 21, [17.18], FPS),
      });

      cast.subay.show();
      cast.subay.place(sx, Math.abs(stepS) * 0.04, -1.35, cam, [1, 1, 1], 0.90, 0);
      cast.subay.castFrom(keyPos);
      cast.subay.draw({
        expr: 'smile', look: -0.35,
        armL: walking ? [14 + stepS * 14, -28] : [14, -50],
        armR: walking ? [14 - stepS * 14, -28] : [18, -56],
        legs: walking ? { L: [14 * stepS, 18 * Math.max(0, stepS)], R: [-14 * stepS, 18 * Math.max(0, -stepS)] } : undefined,
        tilt: Math.sin(t * 3.0) * 4,
        blink: blinkAt(t, 25, [], FPS),
      });
    }

    // Sabit Anlatıcı Maskot (General "En çok vurulan yerleri zırhlayalım!" derken maskot ağzını kapatır!)
    const genSpeaks = t >= 17.18 && t <= 18.67;
    cast.mascot.show();
    const isSarc = t >= 17.0 && t <= 18.9;
    const isAsk  = t >= 18.9;
    const mg = talkGesture(t, genSpeaks ? 0 : mouth, 4, [1, 2, 5, 3, 0]);
    cast.mascot.place(199.85, 0, 0.55, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: isSarc ? 'smug' : (isAsk ? 'smile' : 'neutral'),
      look: isAsk ? 0.0 : 0.22,
      ...mg,
      mouth: genSpeaks ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 3: COLUMBIA ÜNİ. SRG — ABRAHAM WALD (21.41..26.71s)
  if (active === 'srg') {
    const standK = S(clamp((t - 23.6) / 0.85, 0, 1));
    const crossK = clamp((t - (tTam - 0.10)) / 0.55, 0, 1);
    updateChalkBoard(crossK);

    // Abraham Wald (sandalyeden kalkar, tahtaya çarpı atar ve "Tam tersi!" der)
    cast.wald.show();
    cast.wald.place(400.28, standK * 0.14, -1.38, cam, [1, 1, 1], 0.96, 0);
    cast.wald.castFrom(keyPos);
    cast.wald.draw({
      expr: t >= tTam - 0.1 ? 'angry' : 'focused',
      look: -0.28,
      armL: [20, -64],
      armR: t >= tTam - 0.1 ? [40, -96] : [26, -72],
      mouth: (t >= tTam && t <= tTam + 0.85) ? mouth : 0,
      tilt: (t >= tTam ? -4 : 0) + Math.sin(t * 2.5) * 2.5,
      blink: blinkAt(t, 31, [tTam], FPS),
    });

    // Sabit Anlatıcı Maskot (Profesör Abraham Wald "Tam tersi!" derken maskot ağzını kapatır!)
    const waldSpeaks = t >= tTam && t <= tTam + 0.85;
    cast.mascot.show();
    const mg = talkGesture(t, waldSpeaks ? 0 : mouth, 8, [5, 2, 1, 3, 0]);
    cast.mascot.place(399.58, 0, 0.52, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'focused',
      look: 0.28,
      ...mg,
      mouth: waldSpeaks ? 0 : mouth,
      blink: bk,
    });
  }

  // ---- SET 4: 1943 AYDINLIK GÖKYÜZÜ (26.71..38.95s)
  if (active === 'sky') {
    // Bulutlar kayar
    dyn.clouds.forEach((c, i) => { c.position.x = -4.8 + ((i * 2.1 + t * 0.35) % 11.5); });
    for (const pr of dyn.skySurv.props) pr.rotation.z = t * 14;

    // 1) Dönen sağlam uçak (sol üst-arkada güvenle uçup uzaklaşır — ikinci uçakla ASLA kesişmez!)
    const flyT = clamp((t - 26.7) / 12.2, 0, 1);
    dyn.skySurv.group.position.set(-1.55 + flyT * 0.45, 2.85 + Math.sin(t * 2.2) * 0.08, -3.55 - flyT * 0.65);

    // 2) Vurulup düşen uçak: 32.3s'ye kadar NORMAL uçar, sonra motor YAVAŞ YAVAŞ yanıp duman çıkarır ve yalpalayarak düşer!
    const burnK = clamp((t - (tMotorund - 0.15)) / 2.6, 0, 1);    // 0 -> 1 yavaş yanma ve alev büyümesi
    const fallK = S(clamp((t - (tMotorund + 0.35)) / 3.4, 0, 1)); // alev aldıktan sonra ivmelenen dalış
    const wobble = burnK > 0.01 ? Math.sin(t * 14) * 0.09 * burnK * (1 - fallK * 0.4) : 0;

    // Sol pervane döner, vurulan sağ pervane tekleyip yavaşlar
    dyn.skyFall.props[0].rotation.z = t * 13;
    dyn.skyFall.props[1].rotation.z = t * (13 * (1 - burnK * 0.82));

    dyn.skyFall.group.position.set(
      1.10 - fallK * 0.58 + wobble * 0.35,
      2.45 + Math.sin(t * 2.4) * 0.06 * (1 - fallK) - (fallK * fallK) * 0.82,
      -1.95 + fallK * 0.25
    );
    dyn.skyFall.group.rotation.set(
      0.14 + fallK * 0.38,
      -0.34 - fallK * 0.08,
      -0.04 - fallK * 0.34 + wobble
    );

    // Yavaş yavaş büyüyen motor alevi
    if (dyn.skyFall.fire) {
      dyn.skyFall.fire.visible = burnK > 0.03;
      const flk = 0.86 + Math.sin(t * 28) * 0.16;
      dyn.skyFall.fire.scale.setScalar(Math.max(0.01, S(burnK) * flk));
    }
    // Yavaş yavaş uzayan ve dalgalanan duman kuyruğu
    if (dyn.skyFall.smoke) {
      dyn.skyFall.smoke.forEach((sp, i) => {
        const sk = clamp((burnK * 1.45) - i * 0.15, 0, 1);
        sp.visible = sk > 0.02;
        if (sp.visible) {
          const drift = ((t * 2.4 + i * 0.35) % 1);
          sp.position.set(1.25 + Math.sin(t * 6 + i) * 0.08, 0.10 + i * 0.11 + drift * 0.08, 0.38 - i * 0.44 - drift * 0.25);
          sp.scale.setScalar(sk * (0.75 + drift * 0.45));
          sp.material.opacity = 0.65 * sk * (1 - i * 0.11);
        }
      });
    }

    // "Ölümcül noktaydı" kırmızı hedef kilidi + "ÖLÜMCÜL MOTOR ↓" (uçağın alevli motoruna tam kilitli ve kadraj ortasında!)
    const lockK = clamp((t - (tYani + 0.15)) / 0.42, 0, 1);
    dyn.skyTarget.visible = lockK > 0.02;
    if (dyn.skyTarget.visible) {
      dyn.skyFall.group.updateMatrixWorld(true);
      const engPos = dyn.skyFall.engineLocal.clone().applyMatrix4(dyn.skyFall.group.matrixWorld);
      engPos.x -= 600;
      dyn.skyTarget.position.copy(engPos).add(V(0, 0.04, 0.38));
      dyn.skyTarget.scale.setScalar(1.35 - 0.35 * backOut(lockK));
    }

    // Sabit Anlatıcı Maskot (32.4..35.6s fısıltı anında eller ağzın yanında!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 12, [1, 3, 2, 5, 0], { whisper: whisperK });
    cast.mascot.place(599.85, 0, 0.55, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: whisperK > 0.25 ? 'smug' : (t > tYani ? 'worried' : 'focused'),
      look: whisperK > 0.25 ? 0.04 : 0.22,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 5: MODERN KONFERANS SAHNESİ (38.95..45.62s)
  if (active === 'stage') {
    // Modern Kadın Konuşmacı (spot altında tam boy net görünür!)
    cast.konusmaci.show();
    cast.konusmaci.place(800.38, 0.28, -1.15, cam, [1, 1, 1], 0.94, 0);
    cast.konusmaci.castFrom(keyPos);
    cast.konusmaci.draw({
      expr: 'proud', look: -0.18,
      armL: [26 + Math.sin(t * 2.8) * 8, -70],
      armR: [34 + Math.cos(t * 2.8) * 8, -82],
      tilt: Math.sin(t * 2.2) * 3.5,
      blink: blinkAt(t, 41, [], FPS),
    });

    // Sabit Anlatıcı Maskot (y = 0.28 sahne platformunun tam üstünde — ayakları net görünür!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 16, [2, 1, 5, 3, 0]);
    cast.mascot.place(799.62, 0.28, 0.36, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'smug', look: 0.24,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 6: GÖLGEDEKİ KAYIPLAR KORİDORU (45.62..50.73s)
  // 45.6..47.7s: yalnızca soldaki (kayip1), ortadaki (mascot) ve sağdaki (kayip2) yakın planda.
  // 47.7s'de (iç çekmenin ortasında) kamera yumuşakça geri çekilirken yeni öğrenciler (ogr1..ogr5) sırayla sol tarafa girer!
  if (active === 'shadows') {
    const crowd = [
      { key: 'kayip1', x: 999.22, z: -1.05, t0: 45.60, sc: 0.92, look: 0.22, seed: 51 },
      { key: 'kayip2', x: 1000.88, z: -1.10, t0: 45.60, sc: 0.92, look: -0.22, seed: 55 },
      { key: 'ogr1',   x: 998.48, z: -1.45, t0: 47.75, sc: 0.90, look: 0.28, seed: 61 },
      { key: 'ogr2',   x: 997.85, z: -1.85, t0: 48.15, sc: 0.88, look: 0.30, seed: 65 },
      { key: 'ogr3',   x: 998.85, z: -2.25, t0: 48.55, sc: 0.86, look: 0.18, seed: 69 },
      { key: 'ogr4',   x: 997.25, z: -2.30, t0: 48.95, sc: 0.86, look: 0.32, seed: 73 },
      { key: 'ogr5',   x: 998.18, z: -2.75, t0: 49.35, sc: 0.84, look: 0.24, seed: 77 },
    ];
    for (const m of crowd) {
      const ek = clamp((t - m.t0) / 0.52, 0, 1);
      if (ek <= 0.01) continue;
      const pop = backOut(ek);
      const slideX = (1 - S(ek)) * -0.75; // soldan pürüzsüzce yürüyerek/kayarak girer (ışınlanma yok!)
      const walk = ek < 0.98 ? Math.sin(t * 10 + m.seed) : 0;
      const ch = cast[m.key];
      ch.show();
      ch.place(m.x + slideX, Math.abs(walk) * 0.04, m.z, cam, [1, 1, 1], m.sc * (0.25 + 0.75 * pop), 0);
      ch.castFrom(keyPos);
      ch.draw({
        expr: 'worried', look: m.look,
        armL: [10 + walk * 8, -28], armR: [10 - walk * 8, -28],
        legs: ek < 0.98 ? { L: [12 * walk, 14 * Math.max(0, walk)], R: [-12 * walk, 14 * Math.max(0, -walk)] } : undefined,
        tilt: (m.seed % 2 ? 4 : -4),
        blink: blinkAt(t, m.seed, [], FPS),
      });
    }

    // Sabit Anlatıcı Maskot (47.4..48.6s iç çekme anında omuz bırakma + göz kısma!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 20, [1, 4, 2, 0], { sigh: sighK });
    cast.mascot.place(1000.05, 0, 0.55, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: sighK > 0.25 ? 'worried' : 'neutral',
      look: 0.0,
      lid: sighK > 0.25 ? 0.35 : 0,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  return {
    bloom: 0.28,
    sat: 1.08,
    contrast: 1.03,
    vignette: 0.06,
    lift: [0.055, 0.060, 0.075],
    blur: s.moving > 0.12 ? 16 : 0,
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

  // Başlık ve üst bilgi etiketleri: ekran yüksekliğinin %17.8 bandında (MASTER-KURALLAR §7.1)
  const topY = height * 0.178;
  pill(g, 'NEDEN VURULMAYAN YER?', width / 2, topY, width, ent(0.0, 0.25), ext(5.3), {
    bg: 'rgba(22, 28, 46, 0.90)', accent: '#f2be52', size: 42,
  });
  pill(g, '1943 · ABD HAVA ÜSSÜ', width / 2, topY, width, ent(5.8), ext(13.2), { size: 30 });
  pill(g, 'ABRAHAM WALD · COLUMBIA SRG', width / 2, topY, width, ent(21.5), ext(26.5), { accent: '#e85a5a', size: 28 });
  pill(g, 'ÖLÜMCÜL KÖR NOKTA', width / 2, topY, width, ent(35.8), ext(38.8), { accent: '#ff6454', size: 32 });
  pill(g, 'HAYATTA KALMA YANILGISI', width / 2, topY, width, ent(39.1), ext(45.3), { accent: '#f2be52', size: 34 });

  // Kapanış CTA (son 2.8 sn, hafif ve kısa — loop'u bozmaz)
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
