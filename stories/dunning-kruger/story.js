// dunning-kruger — Dunning-Kruger Etkisi (1995 McArthur Wheeler + 1999 Cornell Üniversitesi Deneyi)
// MASTER-KURALLAR.md uyumlu:
//   - Sabit anlatıcı: MASCOT_LOOK (eklem eklem jest + vokal efekt senkronu: chuckles 11.28..11.86s, sarcastic 18.48..23.36s, gasps 26.96..27.70s)
//   - 6 farklı aydınlık mekan (meydan x=0, banka x=200, mutfak x=400, polis x=600, cornell x=800, grafik x=1000)
//   - 12 özgün karakter (Maskot + 11 farklı saç/kıyafet/aksesuarlı kadın-erkek yan karakter)
//   - 0 SERT KESME: tüm mekan geçişleri global reverse whip-in (camera.js), mekan içi akıcı glide
//   - Kusursuz Loop: 0.00 s ve son kare (DUR) kamera, ışık, sahne, karakter pozu ve overlay olarak BİREBİR aynı!
import * as THREE from 'three';
import { stoneTex, woodTex, painted, flat } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { beam } from '/engine/src/fx.js';

export const NAME = 'dunning-kruger';
export const FPS = 30;
export let DUR = 53.394;
export const CUES = [];

const S = smoother;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const backOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const V = (...a) => new THREE.Vector3(...a);

// Aydınlık, ferah gündüz gökyüzü arka planı (dikişsiz)
function brightSkyTex(topCol = '#5ca4e8', midCol = '#96ccf8', botCol = '#d8ecff', hillCol = '#6c9cc4') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, topCol);
  gr.addColorStop(0.55, midCol);
  gr.addColorStop(1.0, botCol);
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = 'rgba(255, 255, 255, 0.72)';
  for (let i = 0; i < 10; i++) {
    const x = (i * 197 + 60) % 1024, y = 65 + (i % 3) * 62, rx = 74 + (i % 3) * 26;
    for (const ox of [-1024, 0, 1024]) {
      g.beginPath(); g.ellipse(x + ox, y, rx, 22, 0, 0, Math.PI * 2); g.fill();
    }
  }
  g.fillStyle = hillCol;
  g.beginPath(); g.moveTo(0, 512);
  for (let x = 0; x <= 1024; x += 16) {
    const th = (x / 1024) * Math.PI * 2;
    g.lineTo(x, 412 + Math.sin(th * 2) * 14 + Math.cos(th * 3) * 8);
  }
  g.lineTo(1024, 512); g.closePath(); g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// 12 özgün karakter (Sabit Maskot + 11 yeni yan karakter, §4.7)
export const LOOK = {
  mascot: MASCOT_LOOK,
  // 1. Aşırı özgüvenli bağıran karakter (Erkek): kırmızı-mercan ceket, kıvırcık saç, sarı kravat, bere
  bagiran: {
    body: 'coat', cloth: '#c84b3e', clothDark: '#8c2e24', sleeve: '#c84b3e', shirt: '#fff6e4',
    tie: '#f0b83a', buttons: '#f4d272', pocket: true,
    hairStyle: 'curly', hairColor: '#3a2418', hat: 'beret', hatColor: '#e29e34',
    shoe: '#2a2224', height: 1.66, headW: 264, headH: 248, neutralShadow: true,
  },
  // 2. Düşünceli uzman (Kadın): petrol yeşili elbise, topuz saç, yuvarlak gözlük, krem şal, inci kolye, kirpik+allık
  uzman: {
    body: 'dress', cloth: '#2f6e78', clothDark: '#1e4a52', bodice: '#265c64', chemise: '#f8f4ea',
    sleeve: '#2f6e78', hairStyle: 'bun', hairColor: '#3c261c', glasses: '#221c26',
    lashes: true, blush: true, acc: ['shawl', 'necklace'], shawl: '#e2c998', beadColor: '#f6efe0',
    shoe: '#282226', height: 1.62, headW: 260, headH: 244, neutralShadow: true,
  },
  // 3. 1995 McArthur Wheeler (Erkek): 90'lar açık denim-mavi kot ceket, sarı tişört, dolgun bıyık, kısa koyu saç
  wheeler: {
    body: 'coat', cloth: '#4a76a8', clothDark: '#2e4e74', sleeve: '#4a76a8', shirt: '#f4dc7a',
    buttons: '#d8b454', pocket: true,
    hairStyle: 'short', hairColor: '#2e221c', mustache: '#32241c',
    shoe: '#2a2420', height: 1.68, headW: 266, headH: 248, neutralShadow: true,
  },
  // 4. 1995 Banka Veznedarı (Kadın): hardal-altın 90'lar elbise, uzun kestane saç, kırmızı saç bandı, altın küpe
  veznedar: {
    body: 'dress', cloth: '#c88c36', clothDark: '#8c5e1e', bodice: '#a87228', chemise: '#faf5ea',
    sleeve: '#c88c36', hairStyle: 'long', hairColor: '#4c2c1e', headband: '#c84242',
    lashes: true, blush: true, earring: '#f4cc56',
    shoe: '#2c221e', height: 1.60, headW: 258, headH: 244, neutralShadow: true,
  },
  // 5. 1995 Banka Müşterisi (Erkek): zeytin yeşili ceket, gözlük, omuz çantası, kır saç
  musteri: {
    body: 'coat', cloth: '#5e7854', clothDark: '#3c4e36', sleeve: '#5e7854', shirt: '#f0ece0',
    tie: '#7c4638', hairStyle: 'short', hairColor: '#787478', glasses: '#262028',
    acc: ['bag'], bagColor: '#865834',
    shoe: '#28221e', height: 1.64, headW: 260, headH: 246, neutralShadow: true,
  },
  // 6. 1995 Pittsburgh Polis Dedektifi (Erkek): açık mavi gömlek-ceket, lacivert kravat, kırçıllı saç, bıyık
  dedektif: {
    body: 'coat', cloth: '#6488b4', clothDark: '#3e5c82', sleeve: '#6488b4', shirt: '#f4f8fc',
    tie: '#243454', buttons: '#ecc458', pocket: true,
    hairStyle: 'short', hairColor: '#5c5860', mustache: '#4e4a52',
    shoe: '#22222a', height: 1.70, headW: 266, headH: 248, neutralShadow: true,
  },
  // 7. 1999 Prof. David Dunning (Erkek): sıcak kahve tüvit ceket, bordo papyon, gözlük, kır saç
  dunning: {
    body: 'coat', cloth: '#826246', clothDark: '#563e2a', sleeve: '#826246', shirt: '#f6f2e8',
    bowtie: '#9e343e', buttons: '#3e2c1e', pocket: true,
    hairStyle: 'short', hairColor: '#6c686e', glasses: '#201a24',
    shoe: '#2a201c', height: 1.68, headW: 264, headH: 248, neutralShadow: true,
  },
  // 8. 1999 Justin Kruger (Erkek): bordo-mürdüm akademik ceket, kıvırcık koyu saç, lacivert kravat
  kruger: {
    body: 'coat', cloth: '#6a4462', clothDark: '#462a40', sleeve: '#6a4462', shirt: '#f2eef4',
    tie: '#2e446c', buttons: '#d8b868',
    hairStyle: 'curly', hairColor: '#32241e',
    shoe: '#262026', height: 1.64, headW: 260, headH: 246, neutralShadow: true,
  },
  // 9. Cornell Öğrencisi 1 (Kadın): mercan elbise, örgülü saç, kurdele, inci kolye, kirpik+allık
  ogrKiz1: {
    body: 'dress', cloth: '#c85c6c', clothDark: '#8c3a46', bodice: '#a84858', chemise: '#faf2ec',
    sleeve: '#c85c6c', hairStyle: 'braid', hairColor: '#4a2e1e', ribbon: '#f0c450',
    lashes: true, blush: true, acc: ['necklace'], beadColor: '#f6e8c8',
    shoe: '#2c2224', height: 1.58, headW: 256, headH: 242, neutralShadow: true,
  },
  // 10. Cornell Öğrencisi 2 (Erkek): adaçayı yeşili ceket, kısa kumral saç, gözlük
  ogrErkek: {
    body: 'coat', cloth: '#4e8474', clothDark: '#30584c', sleeve: '#4e8474', shirt: '#f4f2ea',
    tie: '#c87c3e', hairStyle: 'short', hairColor: '#66482c', glasses: '#241e28',
    shoe: '#262224', height: 1.63, headW: 260, headH: 246, neutralShadow: true,
  },
  // 11. Cornell Öğrencisi 3 (Kadın): lavanta elbise, çift kuyruk saç, fular, kirpik+allık
  ogrKiz2: {
    body: 'dress', cloth: '#6e64a4', clothDark: '#484072', bodice: '#584e88', chemise: '#f6f4fa',
    sleeve: '#6e64a4', hairStyle: 'pigtails', hairColor: '#2c201e', ribbon: '#e87888',
    lashes: true, blush: true, acc: ['scarf'], scarf: '#f0b854',
    shoe: '#28242e', height: 1.56, headW: 256, headH: 242, neutralShadow: true,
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

function ceilingLamp(scene, g, x, y, z, col = 0xffe4a8, intensity = 5.2, beamLen = 3.6) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.2, 8), flat('#3a3c4e'));
  cord.position.set(x, y + 0.6, z); g.add(cord);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.24, 20, 1, true), flat('#445878'));
  sh.material.side = THREE.DoubleSide; sh.position.set(x, y, z); g.add(sh);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.10, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.6, 2.1, 1.1) })
  );
  bulb.position.set(x, y - 0.10, z); bulb.userData.noShadow = true; g.add(bulb);
  const pl = new THREE.PointLight(col, intensity, 0, 1.1);
  pl.position.set(x, y - 0.22, z); pl.castShadow = true;
  pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.0015;
  g.add(pl);
  const bm = beam(scene, [x, y - 0.14, z], [x, y - beamLen, z], { r0: 0.24, r1: 1.85, color: '#ffe6a8', strength: 0.14 });
  g.add(bm);
  return { light: pl, beam: bm, pos: V(x, y - 0.22, z) };
}

function woodTable(w, h, d, col = '#a2744c') {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), painted(woodTex({ base: col, grain: '#744e2e', rep: [2, 1] })));
  top.position.y = h; g.add(top);
  const legM = flat('#6c4a2e');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), legM);
    leg.position.set(sx * (w / 2 - 0.12), h / 2, sz * (d / 2 - 0.12)); g.add(leg);
  }
  return g;
}

// MASTER-KURALLAR §4.1: Whip-pan dönüşlerinde siyah boşluk olmaması için tam kapalı oda (yan, ön/arka ve tavan duvarları)
function encloseRoom(g, { w = 18, h = 7.5, d = 16, zBack = -3.6, cx = 0, sideCol = '#b8cde4', frontCol = '#c4d6ea', ceilCol = '#dce6f2' } = {}) {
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

// Karikatürize renkli oyuncak su tabancası (gerçek silah değil — turuncu/camgöbeği/sarı plastik + şeffaf su haznesi!)
function buildWaterGun() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.08), flat('#ff8234'));
  body.position.set(0.12, 0.02, 0); g.add(body);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.16, 12), flat('#ffe038'));
  barrel.rotation.z = -Math.PI / 2; barrel.position.set(0.34, 0.02, 0); g.add(barrel);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), flat('#ff4c38'));
  tip.position.set(0.42, 0.02, 0); g.add(tip);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.22, 14), flat('#58c8f4'));
  tank.rotation.z = Math.PI / 2; tank.position.set(0.11, 0.11, 0); g.add(tank);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.07), flat('#38b88c'));
  grip.position.set(-0.01, -0.07, 0); grip.rotation.z = 0.22; g.add(grip);
  return g;
}

// ---------------------------------------------------------------- SET 1: AYDINLIK BİLGİ MEYDANI (x = 0) — HOOK & LOOP KARESİ!
function buildMeydan(scene) {
  const g = new THREE.Group(); g.position.x = 0;

  // Parlak, ferah gündüz zemini ve 360° kesintisiz gökyüzü silindiri (whip-pan'da SIFIR siyah boşluk!)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(28, 28), painted(stoneTex({ base: '#d4dce8', seam: '#b2bfd4', rep: [8, 8] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);

  const skyDome = new THREE.Mesh(
    new THREE.CylinderGeometry(13.5, 13.5, 14, 28, 1, true),
    new THREE.MeshBasicMaterial({ map: brightSkyTex(), side: THREE.BackSide })
  );
  skyDome.position.set(0, 4.8, 0); skyDome.userData.noShadow = true; g.add(skyDome);
  const skyCap = new THREE.Mesh(new THREE.CircleGeometry(14, 24), new THREE.MeshBasicMaterial({ color: '#68aef0', side: THREE.DoubleSide }));
  skyCap.rotation.x = Math.PI / 2; skyCap.position.set(0, 11.5, 0); skyCap.userData.noShadow = true; g.add(skyCap);

  // Yan sütunlar ve korkuluk
  const colM = flat('#e8edf5');
  for (const sx of [-2.85, 2.85]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), colM);
    col.position.set(sx, 2.6, -2.9); g.add(col);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.18, 0.24), flat('#5a7ba8'));
  rail.position.set(0, 0.95, -2.95); g.add(rail);

  // Sol podyum: Özgüvenli Bağıran Karakter + Mikrofonlu Kürsü + Net Bağırma Balonu & Ses Yayları
  const pedL = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.22, 1.25), flat('#e87c64'));
  pedL.position.set(-0.96, 0.11, -1.05); g.add(pedL);

  const micStand = new THREE.Group(); micStand.position.set(-0.56, 0.22, -0.78);
  const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 14), flat('#38445c'));
  mBase.position.y = 0.02; micStand.add(mBase);
  const mPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.02, 10), flat('#4a5872'));
  mPole.position.y = 0.52; micStand.add(mPole);
  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), flat('#2c3448'));
  mHead.position.set(-0.04, 1.05, 0); micStand.add(mHead);
  g.add(micStand);

  // Bağırma konuşma balonu ("BEN BİLİRİM!") — net ve anlaşılır!
  const shoutTag = makeBoard(1.02, 0.46, 360, 160, (ctx, w, h) => {
    ctx.fillStyle = '#fff5e0';
    ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 22); ctx.fill();
    ctx.strokeStyle = '#e85234'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = '#d43820'; ctx.font = '900 40px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('BEN BİLİRİM!', w / 2, h / 2 + 2);
  });
  shoutTag.mesh.position.set(-0.76, 2.34, -0.82);
  g.add(shoutTag.mesh);
  dyn.shoutTag = shoutTag.mesh;

  // Ağzından sağa yayılan net sarı-turuncu ses dalgaları
  dyn.waves = [];
  for (let i = 0; i < 3; i++) {
    const wv = new THREE.Mesh(
      new THREE.TorusGeometry(0.10 + i * 0.075, 0.018, 8, 22, Math.PI * 0.65),
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.05, 0.30) })
    );
    wv.position.set(-0.62 + i * 0.09, 1.44, -0.76);
    wv.rotation.set(0, 0.10, -Math.PI * 0.325);
    wv.userData.noShadow = true;
    g.add(wv); dyn.waves.push(wv);
  }

  // Sağ podyum: Uzmanın Yanında Renkli Kitap Kuleleri + Havada Dönen Soru İşareti Levhası
  const pedR = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.22, 1.25), flat('#5a98b8'));
  pedR.position.set(0.96, 0.11, -1.05); g.add(pedR);

  const bookCols = ['#3c6ea8', '#d48c3e', '#4c8e6c', '#9c4c64', '#5c78a8'];
  for (let i = 0; i < 5; i++) {
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.42 - i * 0.02, 0.10, 0.32), flat(bookCols[i]));
    bk.position.set(1.28, 0.27 + i * 0.105, -0.78);
    bk.rotation.y = (i % 2 ? 0.16 : -0.12);
    g.add(bk);
  }
  const qBadge = makeBoard(0.62, 0.62, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 108, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3874a8'; ctx.lineWidth = 14; ctx.stroke();
    ctx.fillStyle = '#2c5a88'; ctx.font = '900 138px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', w / 2, h / 2 + 8);
  });
  qBadge.mesh.position.set(0.92, 2.34, -0.82);
  g.add(qBadge.mesh);
  dyn.qBadge = qBadge.mesh;

  // Güneş ışığı huzmesi + parlak aydınlatma
  g.add(beam(scene, [-1.4, 5.2, -3.5], [0.2, 0.1, 0.8], { r0: 0.65, r1: 2.8, color: '#fff0c4', strength: 0.13 }));
  g.add(new THREE.HemisphereLight(0xeef6ff, 0x8ea4c4, 1.65));
  const sun = new THREE.DirectionalLight(0xfff0cc, 1.85);
  sun.position.set(-2.5, 6.2, 4.5); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0012;
  g.add(sun);

  enableShadows(g);
  return { g, keyPos: V(-2.5, 6.2, 4.5) };
}

// ---------------------------------------------------------------- SET 2: 1995 PITTSBURGH AYDINLIK BANKA ŞUBESİ (x = 200)
function buildBanka(scene) {
  const g = new THREE.Group(); g.position.x = 200;

  // Ferah mermer zemin ve aydınlık açık mavi-krem banka duvarları
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), painted(stoneTex({ base: '#dce4ee', seam: '#b8c4d8', rep: [6, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.5), painted(stoneTex({ base: '#b8cde4', seam: '#96b0cc', rep: [6, 3] })));
  backW.position.set(0, 3.75, -3.6); g.add(backW);

  // Büyük gün ışığı penceresi (sol arkada — parlak gündüz!)
  const winBg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.4), new THREE.MeshBasicMaterial({ map: brightSkyTex() }));
  winBg.position.set(-2.2, 2.55, -3.52); winBg.userData.noShadow = true; g.add(winBg);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.14, 0.14), flat('#eef2f8'));
  winFrame.position.set(-2.2, 0.85, -3.45); g.add(winFrame);
  g.add(beam(scene, [-2.2, 3.5, -3.3], [-0.4, 0.2, 0.6], { r0: 0.7, r1: 2.5, color: '#fff2cc', strength: 0.14 }));

  // Banka Vezne Bankosu (sağda)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.08, 0.85), painted(woodTex({ base: '#9e7048', grain: '#724d2c', rep: [3, 1] })));
  counter.position.set(1.25, 0.54, -1.65); g.add(counter);
  const topMarble = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.08, 0.96), flat('#eef3f8'));
  topMarble.position.set(1.25, 1.12, -1.65); g.add(topMarble);

  // VEZNE Tabelası
  const sign = makeBoard(1.7, 0.44, 512, 130, (ctx, w, h) => {
    ctx.fillStyle = '#284a76';
    ctx.beginPath(); ctx.roundRect(6, 6, w - 12, h - 12, 16); ctx.fill();
    ctx.strokeStyle = '#f2c85c'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 46px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('BANKA VEZNESİ', w / 2, h / 2 + 2);
  });
  sign.mesh.position.set(1.25, 2.75, -3.48); g.add(sign.mesh);

  // 3B Güvenlik Kamerası (sol üstte, Wheeler'a dönüyor + yanıp sönen kırmızı REC ışığı!)
  const camG = new THREE.Group(); camG.position.set(-1.35, 3.25, -2.55);
  const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 10), flat('#3c4458'));
  mount.position.y = 0.22; camG.add(mount);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.58), flat('#e8eef5'));
  camG.add(camBody);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 14), flat('#202636'));
  lens.rotation.x = Math.PI / 2; lens.position.z = 0.34; camG.add(lens);
  const recLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(3.2, 0.35, 0.25) })
  );
  recLed.position.set(0.11, 0.07, 0.30); recLed.userData.noShadow = true; camG.add(recLed);
  g.add(camG);
  dyn.secCam = camG; dyn.secLed = recLed;

  // Görünmez Mürekkep Açıklama Panosu (13.4s'de animasyonla açılır!)
  const inkBoard = makeBoard(1.95, 1.25, 640, 410, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf4';
    ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 22); ctx.fill();
    ctx.strokeStyle = '#365a8c'; ctx.lineWidth = 10; ctx.stroke();
    // Sol: Limon
    ctx.fillStyle = '#f8d63a'; ctx.strokeStyle = '#8c6a10'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(145, 185, 64, 46, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a384c'; ctx.font = '900 32px "Segoe UI Black", Arial'; ctx.textAlign = 'center';
    ctx.fillText('LİMON SUYU', 145, 275);
    // Ok
    ctx.fillStyle = '#e06040'; ctx.font = '900 62px Arial'; ctx.fillText('→', 295, 200);
    // Sağ: Kâğıt (Görünmez Mürekkep)
    ctx.fillStyle = '#f4eed8'; ctx.strokeStyle = '#8e7c58'; ctx.lineWidth = 5;
    ctx.fillRect(375, 110, 185, 140); ctx.strokeRect(375, 110, 185, 140);
    ctx.strokeStyle = '#f0c438'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(400, 155); ctx.lineTo(535, 155); ctx.moveTo(400, 190); ctx.lineTo(510, 190); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#2a384c'; ctx.font = '900 28px "Segoe UI Black", Arial';
    ctx.fillText('GÖRÜNMEZ', 468, 295);
    ctx.fillText('MÜREKKEP', 468, 330);
    // Üst başlık
    ctx.fillStyle = '#d45238'; ctx.font = '900 30px "Segoe UI Black", Arial';
    ctx.fillText('WHEELER\'IN MANTIĞI:', w / 2, 62);
  });
  inkBoard.mesh.position.set(-0.55, 2.35, -2.45);
  inkBoard.mesh.visible = false;
  g.add(inkBoard.mesh);
  dyn.inkBoard = inkBoard.mesh;

  // Wheeler'ın banka görevlisine doğrulttuğu renkli oyuncak su tabancası!
  const waterGun = buildWaterGun();
  waterGun.position.set(-0.22, 0.90, -1.04);
  g.add(waterGun);
  dyn.waterGun = waterGun;

  encloseRoom(g, { w: 18, h: 7.5, d: 16, zBack: -3.6, sideCol: '#a6c0dc', frontCol: '#b2c8e0', ceilCol: '#d6e2f0' });
  g.add(new THREE.HemisphereLight(0xf0f7ff, 0x8ea6c6, 1.60));
  const lamp = ceilingLamp(scene, g, 0.2, 4.6, -1.2, 0xffe4a6, 5.8, 4.2);

  enableShadows(g);
  return { g, keyPos: lamp.pos.clone().add(V(200, 0, 0)) };
}

// ---------------------------------------------------------------- SET 3: 1995 AYDINLIK EV MUTFAĞI — FOTOĞRAF TESTİ (x = 400)
function buildMutfak(scene) {
  const g = new THREE.Group(); g.position.x = 400;

  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), painted(woodTex({ base: '#d4b084', grain: '#a8845a', rep: [4, 4] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  // Pastel nane-mavi aydınlık mutfak duvarı + tam kapalı oda
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), painted(stoneTex({ base: '#b8dcd8', seam: '#90bfb8', rep: [7, 4] })));
  backW.position.set(0, 3.5, -3.2); g.add(backW);
  encloseRoom(g, { w: 16, h: 7, d: 14, zBack: -3.2, sideCol: '#a4d0ca', frontCol: '#b0d8d2', ceilCol: '#d8ecea' });

  // Güneşli mutfak penceresi (sağ arkada)
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.3), new THREE.MeshBasicMaterial({ map: brightSkyTex('#68b4f0', '#a8dcff', '#e8f6ff') }));
  win.position.set(1.75, 2.55, -3.12); win.userData.noShadow = true; g.add(win);
  g.add(beam(scene, [1.75, 3.1, -3.0], [0.2, 0.6, 0.2], { r0: 0.55, r1: 2.2, color: '#fff4c8', strength: 0.14 }));

  // Mutfak Masası (geride z=-1.70, derinlik 0.86 -> Wheeler z=-0.32 ile SIFIR çakışma!)
  const tbl = woodTable(3.2, 0.88, 0.86, '#b88656');
  tbl.position.set(0, 0, -1.70); g.add(tbl);

  const lemM = flat('#f8d832');
  for (const [lx, lz, ry] of [[-0.95, -1.55, 0.3], [-0.72, -1.72, -0.5], [-0.82, -1.42, 0.9], [0.95, -1.55, 0.2]]) {
    const lm = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), lemM);
    lm.scale.set(1.35, 0.92, 0.92); lm.position.set(lx, 0.98, lz); lm.rotation.y = ry; g.add(lm);
  }
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.38, 14), flat('#f4e272'));
  jug.position.set(-1.15, 1.12, -1.78); g.add(jug);

  // Jenerik Şipşak Fotoğraf Makinesi (doğrudan Wheeler'a [-X, +Z] dönük!)
  const camBox = new THREE.Group(); camBox.position.set(0.28, 1.12, -1.38); camBox.rotation.y = -0.82;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.30), flat('#3a4254'));
  camBox.add(body);
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.10, 0.32), flat('#f2f4f8'));
  topCap.position.y = 0.20; camBox.add(topCap);
  const cLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.10, 16), flat('#1e222e'));
  cLens.rotation.x = Math.PI / 2; cLens.position.set(0, 0.02, 0.18); camBox.add(cLens);
  const flashBulb = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.08, 0.04),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.8, 2.7, 2.2) })
  );
  flashBulb.position.set(0.10, 0.20, 0.17); flashBulb.userData.noShadow = true; camBox.add(flashBulb);
  g.add(camBox);
  dyn.photoCam = camBox; dyn.flashBulb = flashBulb;

  // Boş Beyaz Şipşak Fotoğraf Kartı ("yüzü çıkmadı!" — 20.88s'de animasyonla çıkar!)
  const blankPhoto = makeBoard(1.14, 1.32, 360, 420, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 12); ctx.fill();
    ctx.strokeStyle = '#b4bfd0'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#e8edf4';
    ctx.fillRect(32, 32, w - 64, h - 135);
    ctx.strokeStyle = '#c4cedc'; ctx.lineWidth = 3; ctx.strokeRect(32, 32, w - 64, h - 135);
    ctx.fillStyle = '#8e9eb4'; ctx.font = '800 32px "Segoe UI Black", Arial'; ctx.textAlign = 'center';
    ctx.fillText('BOŞ KARE', w / 2, (h - 103) / 2 + 10);
    ctx.fillStyle = '#3c4c64'; ctx.font = '800 28px "Segoe UI Black", Arial';
    ctx.fillText('YÜZ YOK!', w / 2, h - 46);
  });
  blankPhoto.mesh.position.set(0.24, 2.18, -1.12);
  blankPhoto.mesh.visible = false;
  g.add(blankPhoto.mesh);
  dyn.blankPhoto = blankPhoto.mesh;

  g.add(new THREE.HemisphereLight(0xf2f8ff, 0x9ab0b8, 1.62));
  const lamp = ceilingLamp(scene, g, -0.3, 4.4, -1.0, 0xffe8b2, 5.4, 3.8);

  enableShadows(g);
  return { g, keyPos: lamp.pos.clone().add(V(400, 0, 0)) };
}

// ---------------------------------------------------------------- SET 4: 1995 AYDINLIK POLİS İNCELEME ODASI (x = 600)
function buildPolis(scene) {
  const g = new THREE.Group(); g.position.x = 600;

  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), painted(stoneTex({ base: '#cfd8e4', seam: '#aebbc8', rep: [5, 4] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), flat('#c6d6e8'));
  backW.position.set(0, 3.5, -3.2); g.add(backW);
  encloseRoom(g, { w: 16, h: 7, d: 14, zBack: -3.2, sideCol: '#b4c8de', frontCol: '#bed0e4', ceilCol: '#dce6f2' });

  // Aydınlık jaluzili pencere (sol arkada)
  const pWin = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: brightSkyTex() }));
  pWin.position.set(-2.05, 2.55, -3.12); pWin.userData.noShadow = true; g.add(pWin);

  // İnceleme Masası + Büyük 3B Monitör (Wheeler'ın Net Kamera Görüntüsü!)
  const tbl = woodTable(3.4, 0.86, 1.15, '#8c6848');
  tbl.position.set(0, 0, -1.25); g.add(tbl);

  const tvBox = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.50, 0.35), flat('#384458'));
  tvBox.position.set(0.05, 1.72, -1.42); g.add(tvBox);
  const tvScreen = makeBoard(2.02, 1.28, 640, 400, (ctx, w, h) => {
    // Güvenlik kamerası net görüntüsü (aydınlık mavi-krem banka içi + Wheeler silueti!)
    ctx.fillStyle = '#dce8f4'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#92a8c2'; ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 10) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    // Wheeler'ın kameradaki net yüzü (bembeyaz yumurta kafa + bıyık + limon damlaları + kot yaka!)
    ctx.fillStyle = '#4a76a8'; ctx.strokeStyle = '#2a1a2c'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(235, 270, 170, 130, 32); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(320, 195, 76, 70, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Kısa koyu saç
    ctx.fillStyle = '#2e221c';
    ctx.beginPath(); ctx.arc(320, 160, 74, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    // Gözler & Bıyık
    ctx.fillStyle = '#2a1a2c';
    ctx.beginPath(); ctx.arc(294, 192, 9, 0, Math.PI * 2); ctx.arc(346, 192, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(320, 224, 28, 8, 0, 0, Math.PI * 2); ctx.fill();
    // Sarı limon damlaları
    ctx.fillStyle = '#ffe032';
    for (const [dx, dy] of [[272, 212], [362, 206], [344, 238]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 8, 0, Math.PI * 2); ctx.fill();
    }
    // REC ● ve Tarih
    ctx.fillStyle = '#e83830';
    ctx.beginPath(); ctx.arc(46, 44, 13, 0, Math.PI * 2); ctx.fill();
    ctx.font = '900 32px "Segoe UI Black", Arial'; ctx.textAlign = 'left';
    ctx.fillText('REC · BANKA KAMERASI', 72, 55);
    ctx.fillStyle = '#283850'; ctx.font = '800 26px "Segoe UI Black", Arial';
    ctx.fillText('1995 · NET GÖRÜNTÜ', 34, h - 22);
  });
  tvScreen.mesh.position.set(0.05, 1.72, -1.23); g.add(tvScreen.mesh);

  // Şok konuşma balonu ("AMA LİMON SUYU SÜRMÜŞTÜM!") — kadraj içinde tam ortalı!
  const quoteTag = makeBoard(1.82, 0.48, 720, 190, (ctx, w, h) => {
    ctx.fillStyle = '#fff9e6';
    ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 26); ctx.fill();
    ctx.strokeStyle = '#e85a3c'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = '#c83424'; ctx.font = '900 36px "Segoe UI Black", Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('"AMA LİMON SUYU SÜRMÜŞTÜM!"', w / 2, h / 2 + 2);
  });
  quoteTag.mesh.position.set(0.02, 2.74, -1.18);
  quoteTag.mesh.visible = false;
  g.add(quoteTag.mesh);
  dyn.quoteTag = quoteTag.mesh;

  g.add(new THREE.HemisphereLight(0xf0f6ff, 0x8ea2be, 1.58));
  const lamp = ceilingLamp(scene, g, 0.1, 4.5, -1.1, 0xffe6aa, 5.6, 4.0);

  enableShadows(g);
  return { g, keyPos: lamp.pos.clone().add(V(600, 0, 0)) };
}

// ---------------------------------------------------------------- SET 5: 1999 CORNELL ÜNİVERSİTESİ AYDINLIK AMFİSİ (x = 800)
function buildCornell(scene) {
  const g = new THREE.Group(); g.position.x = 800;

  const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), painted(woodTex({ base: '#b88e60', grain: '#8c6842', rep: [5, 4] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.5), flat('#d8e2ee'));
  backW.position.set(0, 3.75, -3.5); g.add(backW);
  encloseRoom(g, { w: 18, h: 7.5, d: 16, zBack: -3.5, sideCol: '#c6d4e4', frontCol: '#d0dce9', ceilCol: '#e4ecf4' });

  // Geniş Üniversite Yazı Tahtası
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.2, 0.12), flat('#7e5636'));
  boardFrame.position.set(0, 2.55, -3.42); g.add(boardFrame);
  const chalkBoard = makeBoard(4.35, 1.98, 900, 410, (ctx, w, h) => {
    ctx.fillStyle = '#2c5446'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8f6ea'; ctx.font = '900 44px "Segoe UI Black", Arial'; ctx.textAlign = 'center';
    ctx.fillText('CORNELL ÜNİVERSİTESİ · 1999', w / 2, 76);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(90, 108); ctx.lineTo(w - 90, 108); ctx.stroke();
    ctx.fillStyle = '#ffe284'; ctx.font = '800 36px "Segoe UI Black", Arial';
    ctx.fillText('MANTIK  ·  DİLBİLGİSİ  ·  MİZAH TESTİ', w / 2, 178);
    ctx.fillStyle = '#d8f0e6'; ctx.font = '700 30px "Segoe UI", Arial';
    ctx.fillText('1) Testi çöz    2) Kendi başarını tahmin et', w / 2, 256);
    ctx.fillStyle = '#ffd068'; ctx.font = '900 34px "Segoe UI Black", Arial';
    ctx.fillText('DUNNING  &  KRUGER', w / 2, 342);
  });
  chalkBoard.mesh.position.set(0, 2.55, -3.34); g.add(chalkBoard.mesh);

  // Öğrenci Sıraları (ön/arka basamaklı ahşap sıralar + sınav kâğıtları!)
  const desk = woodTable(3.8, 0.78, 0.72, '#a67a4e');
  desk.position.set(0, 0, -0.85); g.add(desk);
  const papM = flat('#ffffff');
  for (const px of [-1.15, 0.0, 1.15]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.015, 0.46), papM);
    p.position.set(px, 0.835, -0.82); g.add(p);
  }

  g.add(beam(scene, [-2.6, 4.8, -2.5], [0.0, 0.3, 0.2], { r0: 0.7, r1: 2.6, color: '#fff2cc', strength: 0.13 }));
  g.add(new THREE.HemisphereLight(0xf0f6ff, 0x949ea8, 1.58));
  const lamp = ceilingLamp(scene, g, 0.0, 4.7, -1.2, 0xffe4a6, 5.6, 4.2);

  enableShadows(g);
  return { g, keyPos: lamp.pos.clone().add(V(800, 0, 0)) };
}

// ---------------------------------------------------------------- SET 6: AYDINLIK 3B VERİ & DUNNING-KRUGER EĞRİSİ SAHNESİ (x = 1000)
function buildGrafik(scene) {
  const g = new THREE.Group(); g.position.x = 1000;

  // Parlak, temiz açık mavi-beyaz veri stüdyosu
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), painted(stoneTex({ base: '#dce6f2', seam: '#bccbe0', rep: [6, 5] })));
  fl.rotation.x = -Math.PI / 2; g.add(fl);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(24, 8), flat('#cdddf0'));
  backW.position.set(1.5, 4.0, -3.8); g.add(backW);
  encloseRoom(g, { w: 24, h: 8, d: 16, zBack: -3.8, cx: 1.5, sideCol: '#bccfe6', frontCol: '#c6d8ec', ceilCol: '#e0eaf6' });

  // 3B Karşılaştırma Sütunları (Sol: GERÇEK %12 mavi, Sağ: TAHMİN %62 turuncu-altın!)
  const barBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.2), flat('#5a769c'));
  barBase.position.set(-0.35, 0.07, -1.55); g.add(barBase);

  const bar12 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.0, 0.62), flat('#3a7cc8'));
  bar12.position.set(-1.15, 0.14, -1.55); g.add(bar12);
  dyn.bar12 = bar12;

  const bar62 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.0, 0.62), flat('#f0783c'));
  bar62.position.set(0.45, 0.14, -1.55); g.add(bar62);
  dyn.bar62 = bar62;

  // Sütun üstü dinamik etiketler
  const lbl12 = makeBoard(1.08, 0.50, 320, 150, (ctx, w, h) => {
    ctx.fillStyle = '#24528a';
    ctx.beginPath(); ctx.roundRect(6, 6, w - 12, h - 12, 18); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 48px "Segoe UI Black", Arial'; ctx.textAlign = 'center';
    ctx.fillText('%12', w / 2, 66);
    ctx.fillStyle = '#b8d8ff'; ctx.font = '800 28px "Segoe UI Black", Arial';
    ctx.fillText('GERÇEK', w / 2, 118);
  });
  lbl12.mesh.position.set(-1.15, 1.25, -1.52); g.add(lbl12.mesh);
  dyn.lbl12 = lbl12.mesh;

  const lbl62 = makeBoard(1.08, 0.50, 320, 150, (ctx, w, h) => {
    ctx.fillStyle = '#c84820';
    ctx.beginPath(); ctx.roundRect(6, 6, w - 12, h - 12, 18); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 48px "Segoe UI Black", Arial'; ctx.textAlign = 'center';
    ctx.fillText('%62', w / 2, 66);
    ctx.fillStyle = '#ffe0b4'; ctx.font = '800 28px "Segoe UI Black", Arial';
    ctx.fillText('TAHMİN', w / 2, 118);
  });
  lbl62.mesh.position.set(0.45, 2.85, -1.52); g.add(lbl62.mesh);
  dyn.lbl62 = lbl62.mesh;

  // Sağ tarafta büyük canlı DUNNING-KRUGER EĞRİSİ Panosu (44.7s'de kamera buraya kayar!)
  const curveBoard = makeBoard(3.15, 1.98, 920, 570, () => {});
  curveBoard.mesh.position.set(3.15, 2.22, -2.55);
  g.add(curveBoard.mesh);
  dyn.curveBoard = curveBoard;

  g.add(new THREE.HemisphereLight(0xf4f9ff, 0x90a8c8, 1.65));
  // Tek kesintisiz yönlü tepe ışığı: yürüyüş boyunca gölge ASLA ışınlanmaz veya sıçramaz!
  const studioKey = new THREE.DirectionalLight(0xfff0cc, 1.85);
  studioKey.position.set(1.5, 6.2, 2.5);
  studioKey.castShadow = true;
  studioKey.shadow.mapSize.set(1024, 1024);
  studioKey.shadow.camera.left = -8; studioKey.shadow.camera.right = 8;
  studioKey.shadow.camera.top = 6; studioKey.shadow.camera.bottom = -6;
  studioKey.shadow.bias = -0.0012;
  g.add(studioKey);
  // Görsel tavan lambaları (gölge atmayan sıcak dolgu — ışınlanan gölge yok!)
  const lamp1 = ceilingLamp(scene, g, -0.35, 4.7, -1.2, 0xffe8b4, 2.4, 4.0);
  const lamp2 = ceilingLamp(scene, g, 3.25, 4.7, -1.2, 0xffe8b4, 2.4, 4.0);
  lamp1.light.castShadow = false;
  lamp2.light.castShadow = false;

  enableShadows(g);
  return { g, keyPos: V(1001.5, 6.2, 2.5) };
}

function redrawCurve(b, prog) {
  const k = Math.round(prog * 30);
  const key = 'c_' + k;
  if (b.key === key) return;
  b.key = key;
  const { g, cw: w, ch: h } = b;
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 26); g.fill();
  g.strokeStyle = '#3a6294'; g.lineWidth = 10; g.stroke();

  g.fillStyle = '#203654'; g.font = '900 38px "Segoe UI Black", Arial'; g.textAlign = 'center';
  g.fillText('DUNNING-KRUGER EĞRİSİ', w / 2, 66);

  // Eksenler
  g.strokeStyle = '#5c7292'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(95, 110); g.lineTo(95, 470); g.lineTo(845, 470); g.stroke();
  g.fillStyle = '#4c607c'; g.font = '800 24px "Segoe UI Black", Arial'; g.textAlign = 'left';
  g.fillText('ÖZGÜVEN ↑', 108, 128);
  g.textAlign = 'right';
  g.fillText('BİLGİ & DENEYİM →', 838, 514);

  // Eğri noktaları
  const pts = [
    [100, 455], [160, 260], [235, 175], [320, 265], [435, 405], [585, 345], [730, 260], [825, 225]
  ];
  const nShow = Math.max(2, Math.floor(2 + clamp(prog, 0, 1) * (pts.length - 2)));
  g.strokeStyle = '#e86438'; g.lineWidth = 14; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < nShow; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();

  // Zirve & Uzman etiketleri (çakışmasız!)
  if (prog > 0.35) {
    g.fillStyle = '#e84830'; g.beginPath(); g.arc(235, 175, 16, 0, Math.PI * 2); g.fill();
    g.font = '900 26px "Segoe UI Black", Arial'; g.textAlign = 'left';
    g.fillText('AZ BİLGİ · DEV ÖZGÜVEN', 262, 172);
  }
  if (prog > 0.72) {
    g.fillStyle = '#2c74a8'; g.beginPath(); g.arc(435, 405, 15, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(730, 260, 15, 0, Math.PI * 2); g.fill();
    g.textAlign = 'center';
    g.fillText('UZMAN TEMKİNLİLİĞİ', 695, 224);
  }
  b.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- SETUP
export function setup(ctx) {
  C = ctx;
  W = wordTimes(ctx.words);
  DUR = ctx.duration || 53.394;

  sets.meydan  = buildMeydan(ctx.scene);
  sets.banka   = buildBanka(ctx.scene);
  sets.mutfak  = buildMutfak(ctx.scene);
  sets.polis   = buildPolis(ctx.scene);
  sets.cornell = buildCornell(ctx.scene);
  sets.grafik  = buildGrafik(ctx.scene);

  for (const st of Object.values(sets)) ctx.scene.add(st.g);
  for (const [k, look] of Object.entries(LOOK)) {
    cast[k] = new Toon(look, ctx.scene);
    cast[k].hide();
  }

  // Kelimeye kilitlenmiş sahne zamanları (words.json üzerinden)
  const tUzmanlar  = W('uzmanlar', 1);      // 2.30s
  const tBakin     = W('Bakın,', 1);        // 4.86s  (Meydan -> Banka)
  const tMaske     = W('Maske', 1);         // 11.86s (Chuckles + kamera açısı)
  const tCunku1    = W('Çünkü', 1);         // 13.48s (Görünmez mürekkep panosu)
  const tHatta     = W('Hatta', 1);         // 18.48s (Banka -> Mutfak)
  const tYuzu      = W('yüzü', 1);          // 20.88s (Boş fotoğraf)
  const tPolis     = W('Polis', 1);         // 23.60s (Mutfak -> Polis Odası)
  const tAma       = W('"Ama', 1);          // 27.70s (Gasps + şok repliği)
  const tBu        = W('olayı', 1) - 0.12;  // 29.68s (Polis -> Cornell Amfisi — benzersiz kelime!)
  const tEn        = W('En', 1);            // 36.06s (Cornell -> 3B Veri & Eğri)
  const tCunku2    = W('Çünkü', 2);         // 41.36s (Az bilgi gözü kör eder)
  const tUzman2    = W('Uzmanlarsa', 1);    // 44.72s (Dunning-Kruger Eğrisi + Uzman)
  const tCevreniz  = W('Çevrenizde', 1);    // 48.58s (Maskot etkileşim sorusu)
  const tPeki      = W('Peki', 1);          // 51.08s (LOOP -> Meydan 0.00s!)

  // 0 SERT KESME! Tüm mekan geçişleri global reverse whip-in ('whip', dur 0.52), mekan içi akıcı 'glide'!
  cp = new CamPath([
    // 1. MEYDAN HOOK (0.00..4.86s) — 0.00s referans kadrajı!
    { t: 0.00,             pos: [-0.35, 1.52, 4.95],    look: [0.00, 1.24, -0.75],   fov: 46, creep: 0.22, drift: 0.07 },
    { t: tUzmanlar - 0.10, pos: [0.45, 1.50, 4.65],     look: [0.15, 1.24, -0.75],   fov: 45, move: 'glide', dur: 1.35, creep: 0.22 },

    // 2. 1995 BANKA ŞUBESİ (4.86..18.48s) — 3 farklı plan
    { t: tBakin - 0.08,    pos: [199.45, 1.54, 5.05],   look: [200.10, 1.32, -1.25], fov: 47, move: 'whip',  dur: 0.52, creep: 0.22, drift: 0.07 },
    { t: tMaske - 0.55,    pos: [200.45, 1.62, 4.55],   look: [199.75, 1.48, -1.45], fov: 45, move: 'glide', dur: 1.30, creep: 0.22 },
    { t: tCunku1 - 0.05,   pos: [199.30, 1.68, 4.70],   look: [199.65, 1.62, -1.95], fov: 46, move: 'glide', dur: 1.25, creep: 0.22 },

    // 3. 1995 EV MUTFAĞI — FOTOĞRAF TESTİ (18.48..23.60s)
    { t: tHatta - 0.08,    pos: [399.55, 1.56, 4.95],   look: [400.00, 1.40, -0.95], fov: 47, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.06 },
    { t: tYuzu - 0.15,     pos: [400.18, 1.60, 4.75],   look: [400.05, 1.50, -0.75], fov: 46, move: 'glide', dur: 1.05, creep: 0.18 },

    // 4. 1995 POLİS İNCELEME ODASI (23.60..29.68s)
    { t: tPolis - 0.08,    pos: [599.50, 1.58, 5.00],   look: [600.00, 1.46, -1.20], fov: 47, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.06 },
    { t: tAma - 0.45,      pos: [599.85, 1.56, 4.90],   look: [599.95, 1.52, -1.05], fov: 46, move: 'glide', dur: 0.95, creep: 0.18 },

    // 5. 1999 CORNELL AMFİSİ (29.68..36.06s)
    { t: tBu - 0.08,       pos: [799.55, 1.66, 5.45],   look: [800.00, 1.56, -1.65], fov: 48, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.06 },
    { t: 33.00,            pos: [800.45, 1.62, 5.20],   look: [800.00, 1.50, -1.45], fov: 47, move: 'glide', dur: 1.65, creep: 0.20 },

    // 6. 3B VERİ & DUNNING-KRUGER EĞRİSİ (36.06..51.08s) — 42.0s'den itibaren kamera Maskotla birlikte yürüyerek sağa kayar!
    { t: tEn - 0.08,       pos: [999.35, 1.58, 5.15],   look: [999.70, 1.48, -1.45], fov: 47, move: 'whip',  dur: 0.52, creep: 0.20, drift: 0.06 },
    { t: tCunku2 - 0.10,   pos: [1000.00, 1.48, 4.75],  look: [999.85, 1.40, -0.75], fov: 46, move: 'glide', dur: 1.15, creep: 0.16, drift: 0.04 },
    { t: 45.20,            pos: [1003.05, 1.58, 5.55],  look: [1003.15, 1.50, -1.85],fov: 48, move: 'glide', dur: 3.20, creep: 0.16, drift: 0.05 },
    { t: tCevreniz - 0.12, pos: [1003.25, 1.48, 4.95],  look: [1003.10, 1.42, -0.85],fov: 46, move: 'glide', dur: 1.05, creep: 0.14 },

    // 7. LOOP DÖNÜŞÜ -> MEYDAN ("geldi mi?" 51.08s'de tamamen bittikten sonra döner -> 0.00s kadrajı ile BİREBİR aynı!)
    { t: tPeki + 0.48,     pos: [-0.35, 1.52, 4.95],    look: [0.00, 1.24, -0.75],   fov: 46, move: 'whip',  dur: 0.48, creep: 0.0,  drift: 0.0 },
  ], { fps: FPS, creep: 0.22, drift: 0.07 });

  // Olaya bağlı ses efektleri (mix.py için)
  CUES.length = 0;
  CUES.push(
    { t: 0.08,             type: 'megaphone', dur: 1.2 },
    { t: tBakin - 0.08,    type: 'whoosh',    dur: 0.42 },
    { t: tBakin + 0.35,    type: 'bank_bell', dur: 0.65 },
    { t: tMaske - 0.30,    type: 'cam_whir',  dur: 0.90 },
    { t: tCunku1 + 0.10,   type: 'pop_card',  dur: 0.45 },
    { t: tHatta - 0.08,    type: 'whoosh',    dur: 0.42 },
    { t: W('çekip', 1),    type: 'shutter',   dur: 0.55 },
    { t: tYuzu,            type: 'pop_card',  dur: 0.45 },
    { t: tPolis - 0.08,    type: 'whoosh',    dur: 0.42 },
    { t: tPolis + 0.25,    type: 'tv_on',     dur: 0.65 },
    { t: tAma - 0.12,      type: 'shock_hit', dur: 0.70 },
    { t: tBu - 0.08,       type: 'whoosh',    dur: 0.42 },
    { t: tBu + 0.55,       type: 'papers',    dur: 1.40 },
    { t: tEn - 0.08,       type: 'whoosh',    dur: 0.42 },
    { t: W('%12\'de', 1),  type: 'bar_up',    dur: 0.55 },
    { t: W('%62\'de', 1),  type: 'bar_big',   dur: 0.75 },
    { t: tUzman2,          type: 'curve_draw',dur: 1.25 },
    { t: tPeki,            type: 'whoosh',    dur: 0.42 }
  );
}

// ---------------------------------------------------------------- FRAME
export function frame(t, ctx) {
  const cam = ctx.cam;
  const s = cp.apply(cam, t);

  // Vokal efekt haritası (gerçek voice.wav analizine birebir kilitli!)
  const tMaske = W('Maske', 1);     // 11.86s (chuckles: 11.28..11.86s)
  const tHatta = W('Hatta', 1);     // 18.48s (sarcastic: 18.48..23.36s)
  const tAma   = W('"Ama', 1);      // 27.70s (gasps: 26.96..27.70s + şok repliği 27.70..29.18s)
  const tCekip = W('çekip', 1);     // 19.78s (fotoğraf flaşı!)

  const chuckleK = clamp(Math.min((t - 11.15) / 0.18, (12.15 - t) / 0.25), 0, 1);
  const sarcasmK = clamp(Math.min((t - (tHatta - 0.10)) / 0.25, (23.30 - t) / 0.30), 0, 1);
  const gaspK    = clamp(Math.min((t - 26.85) / 0.18, (29.25 - t) / 0.30), 0, 1);

  // Özel duygu anlarında kesmesiz, çok ufak ve yumuşak mikro kamera yaklaşması (§4.6)
  const microZoom = S(chuckleK) * 0.24 + S(gaspK) * 0.28 + S(sarcasmK) * 0.14;
  if (microZoom > 0.001) {
    const dir = new THREE.Vector3();
    cam.getWorldDirection(dir);
    cam.position.addScaledVector(dir, microZoom);
    cam.fov = Math.max(38, cam.fov - microZoom * 3.2);
    cam.updateProjectionMatrix();
  }

  // "Ama limon suyu sürmüştüm!" şok anında hafif kamera sarsıntısı
  if (Math.abs(t - tAma) < 0.28) {
    const k = Math.exp(-Math.abs(t - tAma) * 14) * Math.sin(t * 50);
    cam.position.x += k * 0.035;
    cam.position.y += k * 0.025;
  }

  // Aktif seti seç
  const x = cam.position.x;
  const active =
    x < 100 ? 'meydan' :
    x < 300 ? 'banka' :
    x < 500 ? 'mutfak' :
    x < 700 ? 'polis' :
    x < 900 ? 'cornell' : 'grafik';

  for (const [k, st] of Object.entries(sets)) st.g.visible = (k === active);
  for (const c of Object.values(cast)) c.hide();

  const mouth = flap(ctx.env, t);
  const bk = blinkAt(t, 11, [2.3, 4.86, 11.28, 18.48, 23.6, 26.96, 29.68, 36.06, 44.72, 51.08], FPS);
  const keyPos = sets[active].keyPos;

  // ---- SET 1: AYDINLIK BİLGİ MEYDANI (0.00..4.86s & 51.08..53.394s LOOP — SIFIR TİTREME!)
  if (active === 'meydan') {
    const isLoop = t > 49.0;
    // Zamanı ASLA geriye sarmadan, değerleri t=0.00 durumuna pürüzsüz harmanla -> sıfır titreme + birebir aynı ilk/son kare!
    const loopZero = isLoop ? S(clamp((t - 52.05) / 1.15, 0, 1)) : 0;
    const damp = 1 - loopZero;

    // Bağırma balonu, soru işareti ve ses dalgaları
    dyn.shoutTag.position.y = 2.34 + Math.sin(t * 4.0) * 0.05 * damp;
    dyn.qBadge.position.y   = 2.34 + Math.sin(t * 2.6) * 0.07 * damp;
    for (let i = 0; i < dyn.waves.length; i++) {
      const ph0 = (i * 0.33) % 1;
      const phT = (t * 1.6 + i * 0.33) % 1;
      const sc = mix(0.75 + phT * 0.38, 0.75 + ph0 * 0.38, loopZero);
      const wx = mix(-0.62 + i * 0.09 + phT * 0.07, -0.62 + i * 0.09 + ph0 * 0.07, loopZero);
      dyn.waves[i].scale.setScalar(sc);
      dyn.waves[i].position.x = wx;
    }

    // Sol: Aşırı Özgüvenli Bağıran Karakter (mikrofon başında coşkulu bağırma!)
    cast.bagiran.show();
    cast.bagiran.place(-0.96, 0.22, -1.05, cam, [1, 1, 1], 0.88, 0);
    cast.bagiran.castFrom(keyPos);
    const yell = Math.sin(t * 6.5) * damp;
    cast.bagiran.draw({
      expr: 'proud', look: 0.25,
      mouth: (t < 2.2 || isLoop) ? 0.55 + 0.35 * Math.abs(yell) : 0.18,
      armL: [34 + yell * 14, 72 + yell * 12],
      armR: [28 - yell * 10, -76],
      lean: 4 + yell * 2.5, tilt: yell * 3,
      blink: isLoop && loopZero > 0.5 ? 0 : blinkAt(t, 21, [], FPS),
    });

    // Sağ: Düşünceli Kadın Uzman (çeneye yakın düşünceli poz + hafif baş eğimi)
    cast.uzman.show();
    cast.uzman.place(0.96, 0.22, -1.05, cam, [1, 1, 1], 0.88, 0);
    cast.uzman.castFrom(keyPos);
    const think = Math.sin(t * 2.1) * damp;
    cast.uzman.draw({
      expr: 'worried', look: -0.22,
      armL: [-14, -108 + think * 6],
      armR: [12, -46],
      tilt: -4.5 + think * 2,
      blink: isLoop && loopZero > 0.5 ? 0 : blinkAt(t, 31, [], FPS),
    });

    // Orta: Sabit Anlatıcı Maskot (0.00s referans jestiyle eklem bazında pürüzsüz harmanlama — SIFIR titreme!)
    cast.mascot.show();
    const mgCur  = talkGesture(t, mouth, 3, [0, 2, 1, 3, 0]);
    const mgZero = talkGesture(0, 0,     3, [0, 2, 1, 3, 0]);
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
    cast.mascot.place(0.0, 0.0, 0.42, cam, [1, 1, 1], 0.86, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'neutral', look: isLoop ? mix(0.0, -0.18, loopZero) : (t < 2.3 ? -0.18 : 0.18),
      ...mg,
      mouth: isLoop ? mouth * damp : mouth,
      blink: isLoop && loopZero > 0.5 ? 0 : bk,
    });
  }

  // ---- SET 2: 1995 PITTSBURGH AYDINLIK BANKA ŞUBESİ (4.86..18.48s)
  if (active === 'banka') {
    // Güvenlik kamerası Wheeler'ı takip eder + kırmızı LED yanıp söner
    dyn.secCam.rotation.y = 0.25 + Math.sin(t * 1.4) * 0.18;
    dyn.secCam.rotation.x = 0.26;
    dyn.secLed.visible = Math.floor(t * 3) % 2 === 0;

    // Görünmez Mürekkep Panosu (13.4s'de ölçeklenerek açılır!)
    const inkK = clamp((t - 13.35) / 0.42, 0, 1);
    dyn.inkBoard.visible = inkK > 0.02;
    if (dyn.inkBoard.visible) {
      const sc = backOut(inkK);
      dyn.inkBoard.scale.setScalar(sc);
    }

    // McArthur Wheeler (maskesiz, yüzünde limon suyu damlaları + görevliye doğrultulmuş oyuncak su tabancası!)
    const walkIn = S(clamp((t - 4.86) / 1.4, 0, 1));
    const wx = mix(-1.85, -0.62, walkIn);
    const wStep = walkIn < 0.98 ? Math.sin(t * 9) : 0;
    cast.wheeler.show();
    cast.wheeler.place(200 + wx, Math.abs(wStep) * 0.04, -1.15, cam, [1, 1, 1], 0.94, 0);
    cast.wheeler.castFrom(keyPos);
    cast.wheeler.draw({
      expr: 'smug', look: 0.25,
      armL: [24 + wStep * 14, -52],
      armR: [62, -16 + Math.sin(t * 3.2) * 4],
      legs: walkIn < 0.98 ? { L: [14 * wStep, 16 * Math.max(0, wStep)], R: [-14 * wStep, 16 * Math.max(0, -wStep)] } : undefined,
      lean: 3,
      blink: blinkAt(t, 41, [], FPS),
    });

    // Oyuncak su tabancası Wheeler'ın sağ el hizasında doğrudan görevliye (+X) dönük!
    dyn.waterGun.position.set(wx + 0.30, 0.88 + Math.abs(wStep) * 0.04 + Math.sin(t * 3.2) * 0.015, -1.04);
    dyn.waterGun.rotation.y = 0.22;

    // Banka Veznedarı (Kadın — bankonun arkasında elleri havada şaşkın!)
    cast.veznedar.show();
    cast.veznedar.place(200.95, 0.0, -2.05, cam, [1, 1, 1], 0.92, 0);
    cast.veznedar.castFrom(keyPos);
    cast.veznedar.draw({
      expr: 'surprised', look: -0.32,
      armL: [135, 18], armR: [135, 18], free: true,
      tilt: -4,
      blink: blinkAt(t, 45, [], FPS),
    });

    // Banka Müşterisi (sağda, şaşkın)
    cast.musteri.show();
    cast.musteri.place(201.42, 0.0, -0.75, cam, [1, 1, 1], 0.86, 0);
    cast.musteri.castFrom(keyPos);
    cast.musteri.draw({
      expr: 'surprised', look: -0.38,
      armL: [12, -62], armR: [20, 48],
      blink: blinkAt(t, 49, [], FPS),
    });

    // Sabit Anlatıcı Maskot (11.28..11.86s [chuckles] anında 'laugh' ifadesi!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 5, [1, 2, 5, 3, 0]);
    cast.mascot.place(200.28, 0.0, 0.48, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: chuckleK > 0.25 ? 'laugh' : 'smug',
      laughMarks: chuckleK > 0.25,
      look: -0.20,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 3: 1995 AYDINLIK EV MUTFAĞI (18.48..23.60s)
  if (active === 'mutfak') {
    // Fotoğraf makinesi çekim anında Wheeler'a (-0.82 rad) dönük, çekimde hafif zıplar + flaş parlar!
    const flAge = t - tCekip;
    const flK = (flAge >= 0 && flAge < 0.22) ? (1 - flAge / 0.22) : 0;
    dyn.photoCam.rotation.y = -0.82 + Math.sin(t * 2.2) * 0.04 - flK * 0.14;
    dyn.flashBulb.scale.setScalar(1 + flK * 3.5);

    // Boş Beyaz Fotoğraf ("yüzü çıkmadı!" — 20.88s'de animasyonla çıkar!)
    const pK = clamp((t - 20.65) / 0.42, 0, 1);
    dyn.blankPhoto.visible = pK > 0.02;
    if (dyn.blankPhoto.visible) {
      dyn.blankPhoto.scale.setScalar(backOut(pK));
      dyn.blankPhoto.rotation.z = Math.sin(t * 2.2) * 0.04;
    }

    // Wheeler (masanın tamamen önünde z=-0.32 -> SIFIR masa çakışması!)
    cast.wheeler.show();
    cast.wheeler.place(399.26, 0.0, -0.32, cam, [1, 1, 1], 0.88, 0);
    cast.wheeler.castFrom(keyPos);
    cast.wheeler.draw({
      expr: pK > 0.3 ? 'grin' : 'proud', look: 0.28,
      armL: [24, 52], armR: [32, 78 + Math.sin(t * 3.5) * 8],
      lean: 3,
      blink: blinkAt(t, 53, [], FPS),
    });

    // Maskot (alaycı / sarcastic bakış!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 8, [3, 1, 4, 2, 0]);
    cast.mascot.place(400.55, 0.0, 0.38, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'smug', look: -0.26, lid: sarcasmK > 0.2 ? 0.25 : 0,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 4: 1995 AYDINLIK POLİS İNCELEME ODASI (23.60..29.68s)
  if (active === 'polis') {
    const shockK = clamp((t - 26.85) / 0.25, 0, 1);
    dyn.quoteTag.visible = t >= 27.55;
    if (dyn.quoteTag.visible) {
      dyn.quoteTag.scale.setScalar(backOut(clamp((t - 27.55) / 0.30, 0, 1)));
    }

    // Polis Dedektifi (sağda, monitörü işaret ediyor)
    cast.dedektif.show();
    cast.dedektif.place(600.85, 0.0, -0.65, cam, [1, 1, 1], 0.88, 0);
    cast.dedektif.castFrom(keyPos);
    cast.dedektif.draw({
      expr: 'smug', look: -0.32,
      armL: [30, 74], armR: [-10, -82],
      blink: blinkAt(t, 57, [], FPS),
    });

    // Wheeler (solda — gasps anında şokla geriye sendeliyor + kollar havada!)
    const recoil = S(shockK) * 0.10;
    cast.wheeler.show();
    cast.wheeler.place(599.38 - recoil, 0.0, -0.45, cam, [1, 1, 1], 0.88, 0);
    cast.wheeler.castFrom(keyPos);
    cast.wheeler.draw({
      expr: shockK > 0.15 ? 'surprised' : 'worried',
      look: 0.28,
      mouth: (t >= 27.65 && t <= 29.20) ? mouth : 0,
      armL: [20 + shockK * 45, 50 + shockK * 45],
      armR: [20 + shockK * 45, 50 + shockK * 45],
      lean: -shockK * 8,
      sweat: shockK > 0.2,
      blink: blinkAt(t, 61, [26.96], FPS),
    });

    // Maskot (ön ortada — gasps anında şaşkın tepki!)
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 12, [2, 1, 5, 0]);
    cast.mascot.place(600.18, 0.0, 0.55, cam, [1, 1, 1], 0.82, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: gaspK > 0.25 ? 'surprised' : 'neutral',
      look: -0.14,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 5: 1999 CORNELL ÜNİVERSİTESİ AYDINLIK AMFİSİ (29.68..36.06s)
  if (active === 'cornell') {
    // Prof. David Dunning & Justin Kruger (tahta başında hafif yükseltilmiş kürsüde!)
    cast.dunning.show();
    cast.dunning.place(799.10, 0.22, -2.35, cam, [1, 1, 1], 0.92, 0);
    cast.dunning.castFrom(keyPos);
    cast.dunning.draw({
      expr: 'focused', look: 0.26,
      armL: [-12, -88], armR: [28 + Math.sin(t * 2.6) * 8, 72],
      blink: blinkAt(t, 67, [], FPS),
    });

    cast.kruger.show();
    cast.kruger.place(800.92, 0.22, -2.35, cam, [1, 1, 1], 0.90, 0);
    cast.kruger.castFrom(keyPos);
    cast.kruger.draw({
      expr: 'smile', look: -0.26,
      armL: [24 + Math.cos(t * 2.4) * 6, 58], armR: [-10, -86],
      blink: blinkAt(t, 71, [], FPS),
    });

    // 3 Farklı Öğrenci (sıralarda sınav çözüyorlar — eklem hareketli!)
    const students = [
      { key: 'ogrKiz1',  x: 798.92, seed: 75, look: 0.14 },
      { key: 'ogrErkek', x: 800.00, seed: 79, look: 0.00 },
      { key: 'ogrKiz2',  x: 801.08, seed: 83, look: -0.14 },
    ];
    for (const st of students) {
      const ch = cast[st.key];
      const w = Math.sin(t * 5.2 + st.seed);
      ch.show();
      ch.place(st.x, 0.0, -1.25, cam, [1, 1, 1], 0.84, 0.08);
      ch.castFrom(keyPos);
      ch.draw({
        expr: 'focused', look: st.look,
        armL: [14, -56], armR: [20 + w * 6, -68 + w * 10],
        tilt: w * 2.5,
        blink: blinkAt(t, st.seed, [], FPS),
      });
    }

    // Sabit Anlatıcı Maskot
    cast.mascot.show();
    const mg = talkGesture(t, mouth, 15, [1, 2, 3, 5, 0]);
    cast.mascot.place(800.05, 0.0, 0.58, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: 'neutral', look: 0.0,
      ...mg,
      mouth,
      blink: bk,
    });
  }

  // ---- SET 6: AYDINLIK 3B VERİ & DUNNING-KRUGER EĞRİSİ (36.06..51.08s)
  if (active === 'grafik') {
    // 3B Sütunlar tam kelimelerde yükselir: %12 (38.12s), %62 (39.64s)!
    const h12 = 0.15 + 0.62 * backOut(clamp((t - 37.85) / 0.55, 0, 1));
    const h62 = 0.15 + 1.82 * backOut(clamp((t - 39.45) / 0.65, 0, 1));
    dyn.bar12.scale.y = h12; dyn.bar12.position.y = 0.14 + h12 * 0.5;
    dyn.bar62.scale.y = h62; dyn.bar62.position.y = 0.14 + h62 * 0.5;
    dyn.lbl12.position.y = 0.14 + h12 + 0.34;
    dyn.lbl62.position.y = 0.14 + h62 + 0.34;

    // Eğri çizim animasyonu (44.5s'den itibaren)
    const cProg = clamp((t - 44.30) / 2.2, 0, 1);
    redrawCurve(dyn.curveBoard, cProg);

    // Sol tarafta (sütunlar önünde) bağıran karakter küçük referans; sağ tarafta (eğri önünde) Uzman!
    cast.bagiran.show();
    cast.bagiran.place(1000.45, 0.14 + h62 + 0.60, -1.55, cam, [1, 1, 1], 0.44, 0);
    cast.bagiran.castFrom(keyPos);
    cast.bagiran.draw({
      expr: 'proud', look: -0.15,
      armL: [42, 86], armR: [42, 86],
      blink: blinkAt(t, 87, [], FPS),
    });

    cast.uzman.show();
    cast.uzman.place(1003.90, 0.0, -1.05, cam, [1, 1, 1], 0.88, 0);
    cast.uzman.castFrom(keyPos);
    cast.uzman.draw({
      expr: 'worried', look: -0.25,
      armL: [-14, -106], armR: [14, -44],
      tilt: -4,
      blink: blinkAt(t, 91, [], FPS),
    });

    // Maskot: 42.00..45.20s arası ayakları YERE BASARAK (y=0.0, havada yüzme yok!) tam vücut yürüyüşle sağa yürür!
    const moveK = S(clamp((t - 42.00) / 3.20, 0, 1));
    const walkEnv = S(clamp((t - 42.00) / 0.35, 0, 1)) * S(clamp((45.20 - t) / 0.35, 0, 1));
    const stepPh = (t - 42.00) * 6.8;
    const sw = Math.sin(stepPh), cw = Math.cos(stepPh);

    const mx = mix(999.65, 1002.65, moveK);
    const mz = mix(0.42, 0.35, moveK);

    cast.mascot.show();
    const mg = talkGesture(t, mouth, 19, [2, 1, 4, 3, 5, 0]);
    const walkJointL = [18 - 22 * sw, -38 - 18 * Math.max(0, -sw)];
    const walkJointR = [18 + 22 * sw, -38 - 18 * Math.max(0, sw)];
    const wBlend = walkEnv * 0.72;
    const finalJoint = {
      L: [mix(mg.joint.L[0], walkJointL[0], wBlend), mix(mg.joint.L[1], walkJointL[1], wBlend)],
      R: [mix(mg.joint.R[0], walkJointR[0], wBlend), mix(mg.joint.R[1], walkJointR[1], wBlend)],
    };
    const finalLegs = {
      L: [mix(mg.legs.L[0], 20 * sw, walkEnv), mix(mg.legs.L[1], 18 * Math.max(0, sw), walkEnv)],
      R: [mix(mg.legs.R[0], -20 * sw, walkEnv), mix(mg.legs.R[1], 18 * Math.max(0, -sw), walkEnv)],
    };
    const baseLook = t >= 48.50 ? 0.0 : (moveK > 0.5 ? 0.16 : -0.12);

    // y = 0.0 sabit -> basan ayak her karede zemine ve gölgesine tam oturur!
    cast.mascot.place(mx, 0.0, mz, cam, [1, 1, 1], 0.84, 0);
    cast.mascot.castFrom(keyPos);
    cast.mascot.draw({
      expr: t >= 48.50 ? 'smile' : 'neutral',
      look: mix(baseLook, 0.34, walkEnv),
      joint: finalJoint,
      legs: finalLegs,
      lean: mix(mg.lean, 5.0 + 1.2 * Math.abs(sw), walkEnv),
      tilt: mix(mg.tilt, 2.8 * sw, walkEnv),
      bob: mix(mg.bob, 5.5 * Math.abs(sw), walkEnv),
      squash: 1 - 0.03 * Math.abs(cw) * walkEnv,
      mouth,
      blink: bk,
    });
  }

  // Aydınlık, canlı renk ayarı (karanlık yok!)
  const flashAdd = (active === 'mutfak' && t >= tCekip && t < tCekip + 0.16)
    ? (1 - (t - tCekip) / 0.16) * 0.45 : 0;

  return {
    bloom: 0.24,
    sat: 1.08,
    contrast: 1.03,
    vignette: 0.05,
    lift: [0.06, 0.065, 0.08],
    flash: flashAdd,
    blur: s.moving > 0.12 ? 16 : 0,
  };
}

// ---------------------------------------------------------------- EKRAN YAZILARI & @bakinmesele FİLİGRANI (§7)
function pill(g, text, x, y, W, enter, exit, { bg = 'rgba(22, 34, 58, 0.88)', fg = '#ffffff', accent = '#f2be4c', size = 34 } = {}) {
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
  // Not: 0.00s ve DUR karesinin BİREBİR aynı olması için başlık t=0.10s'de girer, CTA DUR-0.45s'de temizlenir!
  const topY = height * 0.178;
  pill(g, 'DUNNING-KRUGER ETKİSİ', width / 2, topY, width, ent(0.10, 0.25), ext(4.65), {
    bg: 'rgba(22, 34, 58, 0.90)', accent: '#f2be4c', size: 40,
  });
  pill(g, '1995 · PITTSBURGH', width / 2, topY, width, ent(5.10), ext(18.10), { size: 30 });
  pill(g, '1999 · CORNELL ÜNİVERSİTESİ', width / 2, topY, width, ent(30.00), ext(35.80), { accent: '#68b8e8', size: 28 });
  pill(g, 'GERÇEK %12 · TAHMİN %62', width / 2, topY, width, ent(37.80), ext(44.20), { accent: '#f0783c', size: 32 });

  // Kapanış CTA (hafif ve kısa; loop kapanışından hemen önce söner ki son kare 0.00s ile piksel piksel aynı olsun!)
  pill(g, 'Kaydet · Takip et · Arkadaşına gönder', width / 2, height * 0.805, width, ent(DUR - 3.6, 0.35), ext(DUR - 0.35, 0.30), {
    bg: 'rgba(22, 32, 54, 0.80)', accent: '#9ec0e8', size: 28,
  });

  // @bakinmesele filigranı (%20 opaklık, safe zone dışında yavaş süzülme — u=0 ve u=2π birebir eşit!)
  const sc = width / 1080;
  const u = (t / DUR) * Math.PI * 2;
  const wx = width * (0.5 + Math.sin(u) * 0.34);
  const wy = height * (0.252 + Math.cos(u * 2) * 0.032);
  g.save();
  g.globalAlpha = 0.20;
  g.font = `700 ${Math.round(28 * sc)}px "Segoe UI", "Arial", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#0f121a'; g.fillText('@bakinmesele', wx + 2 * sc, wy + 2 * sc);
  g.fillStyle = '#ffffff'; g.fillText('@bakinmesele', wx, wy);
  g.restore();
}
