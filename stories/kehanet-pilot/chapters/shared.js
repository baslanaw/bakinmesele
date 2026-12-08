// shared.js — "Kehanet" pilot bölümü için özgün karakterler, 360° kapalı aydınlık 3B mekanlar,
// sıfır coplanar mobilya, el/kol kilidi ve Canvas2D dokular (saf siyah #000 yok).
import * as THREE from 'three';
import { Toon } from '/engine/src/toon.js';

export const LOOKS = {
  // Dorothy Martin — 1950'ler ev sahibi, gül-bordo elbise, şal, topuz gümüş-kumral saç, küpe, kirpik/allık
  dorothy: {
    body: 'dress',
    cloth: '#a84f64',
    clothDark: '#733242',
    bodice: '#944357',
    chemise: '#f7f1ea',
    sleeve: '#a84f64',
    hem: '#e8b86a',
    hairStyle: 'bun',
    hairColor: '#6f656e',
    lashes: true,
    blush: true,
    earring: '#f4d47c',
    acc: ['shawl'],
    shawl: '#3b4e7a',
    shoe: '#2a2234',
    height: 1.63,
    headW: 258,
    headH: 242,
    neutralShadow: true,
  },
  // Grup Üyesi Kadın — petrol-teal elbise, uzun koyu kestane saç, küpe
  believerWoman: {
    body: 'dress',
    cloth: '#3b7f8c',
    clothDark: '#265863',
    bodice: '#326d78',
    chemise: '#f5efe6',
    sleeve: '#3b7f8c',
    hem: '#f0c46c',
    hairStyle: 'long',
    hairColor: '#4c342e',
    lashes: true,
    blush: true,
    earring: '#f0c46c',
    shoe: '#262436',
    height: 1.61,
    headW: 254,
    headH: 238,
    neutralShadow: true,
  },
  // Grup Üyesi Erkek — sıcak kahve-gri ceket, ince bıyık (sakalsız), şapka yok
  believerMan: {
    body: 'coat',
    cloth: '#6c5a4c',
    clothDark: '#473a30',
    sleeve: '#6c5a4c',
    shirt: '#eef2f6',
    tie: '#9e4640',
    buttons: '#382d26',
    pocket: true,
    hose: '#2f384e',
    hairStyle: 'short',
    hairColor: '#3a2d28',
    mustache: '#2d2320',
    shoe: '#282638',
    height: 1.68,
    headW: 266,
    headH: 248,
    neutralShadow: true,
  },
  // Leon Festinger — 1950'ler psikolog (hardal-tüvit ceket, gözlük, kıvırcık saç)
  festinger: {
    body: 'coat',
    cloth: '#b8823c',
    clothDark: '#825a24',
    sleeve: '#b8823c',
    shirt: '#f4f6fa',
    tie: '#344c7a',
    buttons: '#593d18',
    pocket: true,
    hose: '#2e384c',
    hairStyle: 'curly',
    hairColor: '#332824',
    glasses: '#2c2538',
    shoe: '#272638',
    height: 1.70,
    headW: 266,
    headH: 248,
    neutralShadow: true,
  },
  // Henry Riecken — ikinci psikolog (petrol-mavi ceket, kısa saç)
  riecken: {
    body: 'coat',
    cloth: '#3d6e82',
    clothDark: '#264b5a',
    sleeve: '#3d6e82',
    shirt: '#eef3f8',
    tie: '#b85c48',
    buttons: '#223e4a',
    hose: '#303b52',
    hairStyle: 'short',
    hairColor: '#5c4432',
    shoe: '#29293b',
    height: 1.68,
    headW: 262,
    headH: 246,
    neutralShadow: true,
  },
  // Stanley Schachter — üçüncü psikolog (slate-lacivert ceket, kel/beret yok, temiz yüz, gözlük)
  schachter: {
    body: 'coat',
    cloth: '#4d5b86',
    clothDark: '#313c5e',
    sleeve: '#4d5b86',
    shirt: '#f6f3ec',
    tie: '#c9883a',
    buttons: '#2a3350',
    hose: '#2a3248',
    hairStyle: 'bald',
    hairColor: '#483b36',
    glasses: '#2b2436',
    shoe: '#282638',
    height: 1.67,
    headW: 264,
    headH: 246,
    neutralShadow: true,
  },
};

export function mat(col, extra = {}) {
  return new THREE.MeshLambertMaterial({ color: col, ...extra });
}

export function disposeToon(toon, scene) {
  if (!toon) return;
  for (const obj of [toon.mesh, toon.shadow, toon.caster]) {
    if (!obj) continue;
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (obj.material.map) obj.material.map.dispose();
      obj.material.dispose();
    }
    scene.remove(obj);
  }
  if (Array.isArray(scene.userData.shadowOnly)) {
    scene.userData.shadowOnly = scene.userData.shadowOnly.filter((c) => c !== toon.caster);
  }
}

export function disposeGroup(g, scene) {
  if (!g) return;
  g.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) {
      if (!m) continue;
      if (m.map) m.map.dispose();
      m.dispose();
    }
  });
  scene.remove(g);
}

/**
 * 360° tam kapalı aydınlık oda (duvarlar/tavan aynı renk değil; saf siyah #000 yok).
 */
export function buildClosedRoom(g, { w = 13.5, h = 5.6, d = 9.0, wall, sideWall, floor, ceil }) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(floor));
  fl.rotation.x = -Math.PI / 2;
  fl.receiveShadow = true;
  g.add(fl);

  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(ceil));
  cl.rotation.x = Math.PI / 2;
  cl.position.y = h;
  g.add(cl);

  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(wall));
  back.position.set(0, h / 2, -d / 2);
  back.receiveShadow = true;
  g.add(back);

  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(wall));
  front.rotation.y = Math.PI;
  front.position.set(0, h / 2, d / 2);
  g.add(front);

  const left = new THREE.Mesh(new THREE.PlaneGeometry(d, h), mat(sideWall));
  left.rotation.y = Math.PI / 2;
  left.position.set(-w / 2, h / 2, 0);
  left.receiveShadow = true;
  g.add(left);

  const right = new THREE.Mesh(new THREE.PlaneGeometry(d, h), mat(sideWall));
  right.rotation.y = -Math.PI / 2;
  right.position.set(w / 2, h / 2, 0);
  right.receiveShadow = true;
  g.add(right);

  // Süpürgelik (z-fighting önlemek için duvardan 0.04 m önde)
  const baseMat = mat('#364166');
  const sbBack = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, 0.14, 0.04), baseMat);
  sbBack.position.set(0, 0.07, -d / 2 + 0.03);
  g.add(sbBack);
}

/**
 * Sıfır coplanar kanepe: minder, sırtlık, kolçaklar ve ayaklar birbirinden >= 3 cm ayrık.
 */
export function buildSofa(g, { x = 0, z = -1.65, rotY = 0, fabric = '#4e638e', trim = '#344168', wood = '#6f4e3a', seatTop = 0.53 } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  grp.scale.y = seatTop / 0.53;   // alçak koltuk: oturan kart minderin üstüne gerçekten oturur

  // 4 ayak (y: 0 -> 0.16)
  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.30, 0.30]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.16, 0.10), mat(wood));
      leg.position.set(sx, 0.08, sz);
      leg.castShadow = true;
      grp.add(leg);
    }
  }
  // Taban kasası (y: 0.16 -> 0.34)
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.18, 0.78), mat(trim));
  base.position.set(0, 0.25, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  grp.add(base);

  // Oturma minderi (y: 0.37 -> 0.53, tabandan 3 cm yukarıda, arkadan 4 cm önde)
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.16, 0.62), mat(fabric));
  seat.position.set(0, 0.45, 0.05);
  seat.castShadow = true;
  seat.receiveShadow = true;
  grp.add(seat);

  // Sırtlık (minderin 4 cm arkasında)
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.56, 0.16), mat(trim));
  back.position.set(0, 0.70, -0.35);
  back.castShadow = true;
  grp.add(back);

  // İki kolçak (minderden X ekseninde 4 cm dışarıda)
  for (const sx of [-0.98, 0.98]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.74), mat(fabric));
    arm.position.set(sx, 0.55, 0);
    arm.castShadow = true;
    grp.add(arm);
  }

  g.add(grp);
  return grp;
}

/**
 * Sıfır coplanar tekli koltuk / sandalye (ayaklar y=0, minder ve sırtlık ayrık).
 */
export function buildChair(g, { x = 0, z = 0, rotY = 0, seatCol = '#7a4f5e', frameCol = '#4a3c58' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  for (const sx of [-0.28, 0.28]) {
    for (const sz of [-0.26, 0.26]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), mat(frameCol));
      leg.position.set(sx, 0.21, sz);
      leg.castShadow = true;
      grp.add(leg);
    }
  }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 0.62), mat(seatCol));
  seat.position.set(0, 0.47, 0.03);
  seat.castShadow = true;
  seat.receiveShadow = true;
  grp.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.52, 0.09), mat(seatCol));
  back.position.set(0, 0.78, -0.31);
  back.castShadow = true;
  grp.add(back);

  g.add(grp);
  return grp;
}

/**
 * Sıfır coplanar sehpa / çalışma masası.
 */
export function buildTable(g, { x = 0, z = -1.2, w = 1.6, h = 0.74, d = 0.85, topCol = '#9b6c48', legCol = '#3b486b' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  const topH = 0.09;
  const legH = h - topH - 0.02;
  for (const sx of [-w * 0.40, w * 0.40]) {
    for (const sz of [-d * 0.36, d * 0.36]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, legH, 0.08), mat(legCol));
      leg.position.set(sx, legH / 2, sz);
      leg.castShadow = true;
      grp.add(leg);
    }
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, topH, d), mat(topCol));
  top.position.set(0, h - topH / 2, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  grp.add(top);
  g.add(grp);
  return grp;
}

export function addPendantLamp(g, x, y, z, { shadeCol = '#e6b25c', cordLen = 1.65, col = '#ffe0a2', intensity = 5.4 } = {}) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, cordLen, 8), mat('#333e63'));
  cord.position.set(x, y + cordLen / 2, z);
  g.add(cord);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.30, 16, 1, true), mat(shadeCol, { side: THREE.DoubleSide }));
  shade.position.set(x, y, z);
  g.add(shade);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.3, 1.85, 1.0) })
  );
  bulb.position.set(x, y - 0.14, z);
  bulb.layers.set(1);
  g.add(bulb);

  const pl = new THREE.PointLight(col, intensity, 16, 1);
  pl.position.set(x, y - 0.32, z);
  g.add(pl);
}

// ---------------------------------------------------------------- CANVAS2D DOKULAR
export function makeNightWindowTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#1e2c5c');
  gr.addColorStop(0.6, '#2b407c');
  gr.addColorStop(1, '#3b5496');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  for (const [sx, sy, sr] of [[70, 68, 3], [150, 92, 2.5], [240, 56, 3.2], [410, 74, 3], [440, 148, 2.5], [110, 185, 2.5], [310, 140, 2.8]]) {
    g.fillStyle = '#fff5cf';
    g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#fff1be';
  g.beginPath(); g.arc(365, 118, 34, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#25386e';
  g.beginPath(); g.arc(380, 108, 29, 0, Math.PI * 2); g.fill();

  g.fillStyle = '#223160';
  for (const [bx, by, bw, bh] of [[18, 340, 96, 172], [120, 365, 86, 147], [218, 320, 105, 192], [336, 352, 82, 160], [424, 332, 80, 180]]) {
    g.fillRect(bx, by, bw, bh);
  }
  g.fillStyle = '#ffd584';
  for (const [wx, wy] of [[42, 368], [76, 405], [148, 392], [248, 355], [282, 392], [364, 385], [452, 368]]) {
    g.fillRect(wx, wy, 14, 18);
  }
  g.strokeStyle = '#9bb2da';
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(256, 0); g.lineTo(256, 512);
  g.moveTo(0, 256); g.lineTo(512, 256);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function makeCalendarTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#f8f3ea';
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#b94442';
  g.fillRect(0, 0, 512, 132);
  g.fillStyle = '#ffffff';
  g.font = '900 54px "Segoe UI Black", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('ARALIK 1954', 256, 68);
  g.fillStyle = '#262b4c';
  g.font = '900 220px "Segoe UI Black", sans-serif';
  g.fillText('21', 256, 290);
  g.strokeStyle = '#c8423f';
  g.lineWidth = 12;
  g.beginPath(); g.arc(256, 286, 132, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#4c3e5e';
  g.font = '900 52px "Segoe UI Black", sans-serif';
  g.fillText('KEHANET GÜNÜ', 256, 456, 480);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Clarion panosu (1024x576). draw(g, p): p.flood 0..1 (sel yükselir), p.wave faz, p.saucer 0..1 (daire belirir/yaklaşır)
function paintClarionBoard(g, p = {}) {
  const W = 1024, H = 576;
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#2a3f7c'); gr.addColorStop(1, '#41528f');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#ffcb66'; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, H - 20);
  // başlık
  g.fillStyle = '#ffcb66'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 84px "Segoe UI Black", sans-serif';
  g.fillText('CLARION', 512, 70);
  g.fillStyle = '#ffffff';
  g.font = '900 54px "Segoe UI Black", sans-serif';
  g.fillText('00:00  KURTARIŞ', 512, 146);
  // Clarion gezegeni
  g.fillStyle = '#f2b866'; g.beginPath(); g.arc(170, 290, 70, 0, 6.29); g.fill();
  g.strokeStyle = '#ffdf9a'; g.lineWidth = 10;
  g.beginPath(); g.ellipse(170, 290, 116, 28, -0.25, 0, 6.29); g.stroke();
  // uçan daire (sağ üst), p.saucer ile yaklaşır
  const sp = p.saucer ?? 0, sx = 760 - 40 * sp, sy = 300 - 36 * sp + Math.sin((p.wave || 0) * 0.7) * 6, sc = 1 + 0.18 * sp;
  g.save(); g.translate(sx, sy); g.scale(sc, sc);
  g.fillStyle = '#9be3f0'; g.beginPath(); g.ellipse(0, 0, 112, 32, 0, 0, 6.29); g.fill();
  g.fillStyle = '#edf5ff'; g.beginPath(); g.arc(0, -10, 46, Math.PI, 0); g.fill();
  g.strokeStyle = '#2a3f7c'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 112, 32, 0, 0, 6.29); g.stroke();
  if (sp > 0.05) {                          // ışık huzmesi
    g.fillStyle = `rgba(255,240,170,${0.45 * sp})`;
    g.beginPath(); g.moveTo(-50, 24); g.lineTo(50, 24); g.lineTo(96, 150); g.lineTo(-96, 150); g.closePath(); g.fill();
  }
  g.restore();
  // sel: alttan yükselen dalga
  const fl = p.flood ?? 0.25, base = 520 - 140 * fl, ph = p.wave || 0;
  g.fillStyle = 'rgba(80,200,226,0.92)';
  g.beginPath(); g.moveTo(24, 552);
  for (let x = 24; x <= 1000; x += 16) g.lineTo(x, base + Math.sin(x * 0.03 + ph) * 14);
  g.lineTo(1000, 552); g.closePath(); g.fill();
  g.strokeStyle = '#d8f8ff'; g.lineWidth = 6; g.beginPath();
  for (let x = 24; x <= 1000; x += 16) { const y = base + Math.sin(x * 0.03 + ph) * 14; if (x === 24) g.moveTo(x, y); else g.lineTo(x, y); }
  g.stroke();
}

export function makeClarionBoardTex() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 576;
  paintClarionBoard(c.getContext('2d'), { flood: 0.25 });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Hareketli pano: update(p) yalnızca değer değişince yeniden çizer
export function createClarionBoard() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 576;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  let key = '';
  const update = (p) => {
    const k = [Math.round((p.flood ?? 0) * 60), Math.round((p.wave || 0) * 8), Math.round((p.saucer ?? 0) * 40)].join('|');
    if (k === key) return; key = k;
    paintClarionBoard(g, p); tex.needsUpdate = true;
  };
  update({ flood: 0.25 });
  return { tex, update };
}

export function makeChalkboardTex() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 576;
  const g = c.getContext('2d');
  g.fillStyle = '#2d5c4e';
  g.fillRect(0, 0, 1024, 576);
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = 6;
  g.strokeRect(24, 24, 976, 528);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#f6f2e8';
  g.font = '900 96px "Segoe UI Black", sans-serif';
  g.fillText('İNANÇ ≠ KANIT', 512, 150);
  g.strokeStyle = '#ffcb66'; g.lineWidth = 10;
  g.beginPath(); g.moveTo(180, 250); g.lineTo(844, 250); g.stroke();
  g.fillStyle = '#a8e8d8';
  g.font = '900 64px "Segoe UI Black", sans-serif';
  g.fillText('GİZLİ GÖZLEM', 512, 360);
  g.fillStyle = '#ffcb66';
  g.font = '900 56px "Segoe UI Black", sans-serif';
  g.fillText('1954', 512, 470);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// İsim plakası (ch02: üç psikolog)
export function makeNameplateTex(name, sub, col = '#ffcb66') {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 288;
  const g = c.getContext('2d');
  g.fillStyle = '#26335e'; g.fillRect(0, 0, 768, 288);
  g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(12, 12, 744, 264);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffffff';
  g.font = '900 96px "Segoe UI Black", sans-serif';
  g.fillText(name, 384, 120, 700);
  g.fillStyle = col;
  g.font = '900 56px "Segoe UI Black", sans-serif';
  g.fillText(sub, 384, 216, 700);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Genel boyalı panel (karo / duvar kağıdı vb.)
export function makePatternTex(kind = 'tile', a = '#bfe3e6', b = '#8fc4c9') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = b;
  if (kind === 'tile') {
    g.lineWidth = 6;
    for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  } else if (kind === 'stripe') {
    g.fillStyle = b;
    for (let i = 0; i < 512; i += 64) g.fillRect(i, 0, 32, 512);
  } else if (kind === 'wood') {
    g.lineWidth = 6;
    for (let i = 0; i <= 512; i += 48) { g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function makeClockTex(hour, minute, digitalLabel) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  // Dış zemin koyu lacivert (saf siyah yok)
  g.fillStyle = '#2c3258';
  g.fillRect(0, 0, 512, 512);

  // Aydınlık krem saat kadranı
  g.fillStyle = '#fbf6ec';
  g.beginPath(); g.arc(256, 224, 178, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffcb66';
  g.lineWidth = 14;
  g.stroke();

  // Kadran işaretleri
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    const r0 = i % 3 === 0 ? 140 : 152;
    const r1 = 166;
    g.strokeStyle = '#2d3258';
    g.lineWidth = i % 3 === 0 ? 9 : 5;
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * r0, 224 + Math.sin(a) * r0);
    g.lineTo(256 + Math.cos(a) * r1, 224 + Math.sin(a) * r1);
    g.stroke();
  }

  // Akrep (kısa kalın)
  const hAngle = (((hour % 12) + minute / 60) * Math.PI) / 6 - Math.PI / 2;
  g.strokeStyle = '#2b2448';
  g.lineWidth = 14;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(256, 224);
  g.lineTo(256 + Math.cos(hAngle) * 92, 224 + Math.sin(hAngle) * 92);
  g.stroke();

  // Yelkovan (uzun kırmızı-bordo)
  const mAngle = (minute * Math.PI) / 30 - Math.PI / 2;
  g.strokeStyle = '#c4464e';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(256, 224);
  g.lineTo(256 + Math.cos(mAngle) * 138, 224 + Math.sin(mAngle) * 138);
  g.stroke();

  g.fillStyle = '#2b2448';
  g.beginPath(); g.arc(256, 224, 12, 0, Math.PI * 2); g.fill();

  // Alt bant dijital okunuş
  g.fillStyle = '#ffcb66';
  g.font = '900 64px "Segoe UI Black", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(digitalLabel, 256, 456);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function makeMessageCardTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#332952';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#ffcb66';
  g.lineWidth = 8;
  g.strokeRect(12, 12, 488, 232);
  g.fillStyle = '#ffcb66';
  g.font = '900 44px "Segoe UI Black", sans-serif';
  g.textAlign = 'center';
  g.fillText('04:45 · YENİ MESAJ', 256, 98);
  g.fillStyle = '#f5f2ff';
  g.font = '800 30px "Segoe UI Black", sans-serif';
  g.fillText('“IŞIK DÜNYAYI KURTARDI”', 256, 174);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/**
 * Yumuşak giriş yürüyüş / kayma pozisyonu ve adım hareketi.
 */
export function walkApproach(tLocal, enterStart, enterDur, fromX, toX, fromZ, toZ) {
  const u = Math.max(0, Math.min(1, (tLocal - enterStart) / Math.max(0.2, enterDur)));
  const s = u * u * (3 - 2 * u);
  const x = fromX + (toX - fromX) * s;
  const z = fromZ + (toZ - fromZ) * s;
  const walking = u > 0.02 && u < 0.98;
  const stepPhase = tLocal * 8.5;
  const stepL = walking ? Math.sin(stepPhase) * 26 : 0;
  const stepR = walking ? -Math.sin(stepPhase) * 26 : 0;
  const yHop = walking ? Math.abs(Math.sin(stepPhase)) * 0.04 : 0;
  return { u, s, x, z, y: yHop, stepL, stepR, walking };
}

export function createCharacter(look, scene) {
  return new Toon(look, scene);
}

// ---------------------------------------------------------------- ÇEKİM / HAREKET YARDIMCILARI (ch01, ch02)
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth01 = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
// 0 -> 1 arası yumuşak geçiş (t0..t1)
export const ramp = (t, t0, t1) => smooth01((t - t0) / Math.max(1e-3, t1 - t0));

/**
 * Çekim anahtarı: kamera `target` noktasına `d` metre uzaktan, `az` derece yaw (0 = +z'den bakış, + = sağdan),
 * y yüksekliği `y` (verilmezse hedef + 0.25). t anı = çekimin OTURDUĞU an (glide `dur` sn önce başlar).
 */
export function shot(t, target, { d = 3, az = 0, y, fov = 36, dur = 1.3, creep = 0.07, drift = 0.04, move = 'glide' } = {}) {
  const a = (az * Math.PI) / 180;
  const cy = y ?? target[1] + 0.25;
  return {
    t,
    pos: [target[0] + Math.sin(a) * d, cy, target[2] + Math.cos(a) * d],
    look: [...target],
    fov,
    move,
    dur,
    creep,
    drift,
  };
}

/**
 * Yazı yazma duruşu (otomatik yazı / gizli not): sol elde tahta (clipboard), sağ elde kalem; kalem ucu kâğıda değer.
 * İkisi de aynı kartta çizildiği için el gerçekten kâğıda değer. speed = yazma hızı (0 = durur).
 */
export function writingPose(t, speed = 1) {
  const w = t * 9 * speed;
  return {
    armL: [10, -70],
    armR: [-5 + 2.5 * Math.sin(w * 0.55), -85 + 4.5 * Math.sin(w)],
    propL: 'clipboard',
    propR: 'pen',
  };
}

// Kısa baş sallama (onay): lookY ve küçük bob
export function nodAt(t, t0, n = 2, dur = 0.9) {
  const u = (t - t0) / dur;
  if (u < 0 || u > 1) return { lookY: 0, bob: 0 };
  const s = Math.sin(u * Math.PI * 2 * n) * Math.sin(u * Math.PI);
  return { lookY: -0.45 * s, bob: 5 * s };
}

export function addFloorLamp(g, x, z, { h = 1.55, shadeCol = '#f2b866', col = '#ffd896', intensity = 3.2 } = {}) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, h, 8), mat('#4a3a58'));
  pole.position.set(x, h / 2, z);
  g.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 16), mat('#4a3a58'));
  base.position.set(x, 0.03, z);
  g.add(base);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.36, 18, 1, true), mat(shadeCol, { side: THREE.DoubleSide }));
  shade.position.set(x, h + 0.08, z);
  g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.9, 1.0) }));
  bulb.position.set(x, h + 0.04, z);
  bulb.layers.set(1);
  g.add(bulb);
  const pl = new THREE.PointLight(col, intensity, 12, 1);
  pl.position.set(x, h + 0.1, z + 0.2);
  g.add(pl);
}

// Halı (zeminden 2 cm yukarıda, titreme yok)
export function buildRug(g, { x = 0, z = -1, w = 3.6, d = 2.4, col = '#a85a52', edge = '#e8b86a' } = {}) {
  const e = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.18, d + 0.18), mat(edge));
  e.rotation.x = -Math.PI / 2; e.position.set(x, 0.015, z); e.receiveShadow = true; g.add(e);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(col));
  r.rotation.x = -Math.PI / 2; r.position.set(x, 0.03, z); r.receiveShadow = true; g.add(r);
}

// Duvara asılı çerçeveli panel (çerçeve + yüz birbirinden ayrık)
export function buildPlaque(g, { x, y, z = -4.46, w, h, tex, frame = '#4a3c58' }) {
  const f = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), mat(frame));
  f.position.set(x, y, z); g.add(f);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat('#ffffff', { map: tex }));
  p.position.set(x, y, z + 0.05); g.add(p);
  return p;
}

/**
 * Alçak tekli koltuk (oturma yüzü seatTop; varsayılan 0.36 m). seated:true kartlar için: kalça minder hizasında.
 * Arka ayrık, kolçaklar minderden 3 cm dışarıda (coplanar yok). Öne bakar (+z).
 */
export function buildLowChair(g, { x = 0, z = 0, rotY = 0, seatTop = 0.36, seatCol = '#8c4b58', frameCol = '#3c4566' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.74, seatTop - 0.1, 0.66), mat(frameCol));
  base.position.set(0, (seatTop - 0.1) / 2, 0);
  base.castShadow = true; base.receiveShadow = true;
  grp.add(base);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.6), mat(seatCol));
  seat.position.set(0, seatTop - 0.05 + 0.03, 0.03);
  seat.castShadow = true; seat.receiveShadow = true;
  grp.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.5, 0.1), mat(seatCol));
  back.position.set(0, seatTop + 0.28, -0.34);
  back.castShadow = true;
  grp.add(back);
  for (const sx of [-0.4, 0.4]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.58), mat(frameCol));
    arm.position.set(sx, seatTop + 0.1, -0.02);
    arm.castShadow = true;
    grp.add(arm);
  }
  g.add(grp);
  return grp;
}

/**
 * Parça parça yol: pts = [{ t, x, z }] (zamana göre sıralı). İki nokta arasında yer değişiyorsa karakter yürür
 * (yumuşak başlar/biter), aynı yerdeyse durur. Dönen: { x, z, y, walking, stepL, stepR, dir }
 */
export function pathAt(t, pts) {
  let i = 0;
  while (i + 1 < pts.length && pts[i + 1].t <= t) i++;
  const a = pts[i], b = pts[i + 1];
  let x = a.x, z = a.z, walking = false, dir = 0;
  if (b && (b.x !== a.x || b.z !== a.z) && t >= a.t) {
    const u = clamp01((t - a.t) / Math.max(0.2, b.t - a.t));
    const s = u * u * (3 - 2 * u);
    x = lerp(a.x, b.x, s); z = lerp(a.z, b.z, s);
    walking = u > 0.02 && u < 0.98;
    dir = Math.sign(b.x - a.x);
  }
  const ph = t * 8.0;
  const k = walking ? 1 : 0;
  return { x, z, y: walking ? Math.abs(Math.sin(ph)) * 0.035 : 0, walking, stepL: k * Math.sin(ph) * 24, stepR: -k * Math.sin(ph) * 24, dir };
}

// Oturma/kalkma geçişinde kısa çömelme (poz değişimini yumuşatır): dönen değer scaleY
export function sitDip(t, swapTimes) {
  let d = 0;
  for (const ts of swapTimes) {
    const u = (t - (ts - 0.2)) / 0.4;
    if (u > 0 && u < 1) d = Math.max(d, Math.sin(u * Math.PI));
  }
  return 1 - 0.1 * d;
}

// Kameraya bakan isim etiketi (katman 1: dünya mürekkebi yok). show 0..1 ile büyür/küçülür.
export function makeNameLabel(scene, tex, w = 1.0, h = 0.375) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.layers.set(1);
  m.visible = false;
  scene.add(m);
  return {
    mesh: m,
    set(x, y, z, cam, show) {
      m.visible = show > 0.01;
      if (!m.visible) return;
      m.position.set(x, y, z);
      m.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), 0);
      const e = show < 1 ? 1 + 1.7 * Math.pow(show - 1, 3) + 1.4 * Math.pow(show - 1, 2) : 1;
      m.scale.setScalar(Math.max(0.01, e));
    },
    dispose() { scene.remove(m); m.geometry.dispose(); m.material.dispose(); },
  };
}

// ---------------------------------------------------------------- ch04-ch06 YARDIMCILARI (mevcut ihraclar değişmez)

export const win = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
export const lerpArm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

/**
 * 1950'ler çevirmeli telefon (masa üstüne oturur, coplanar yok, y = taban yüksekliği).
 * Dönen: { grp, handset, setLifted(k) } — ahize k=0..1 ile yana/yukarı kalkar (kameraya uzanmaz).
 */
export function buildRotaryPhone(g, { x = 0, y = 0.74, z = -1.2, bodyCol = '#353e58', dialCol = '#f2ede4', side = 1 } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);

  // Taban
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.07, 0.24), mat(bodyCol));
  base.position.set(0, 0.035, 0);
  base.castShadow = true;
  grp.add(base);

  // Eğimli gövde
  const mid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.18), mat(bodyCol));
  mid.position.set(0, 0.125, -0.01);
  mid.castShadow = true;
  grp.add(mid);

  // Çevirme diski (gövdenin ön yüzünden 3 cm önde)
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.02, 20), mat(dialCol));
  dial.rotation.x = Math.PI / 2 - 0.35;
  dial.position.set(0, 0.12, 0.10);
  grp.add(dial);

  // Çatal destekleri
  for (const sx of [-0.07, 0.07]) {
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.04), mat('#2a3148'));
    fork.position.set(sx, 0.20, -0.02);
    grp.add(fork);
  }

  // Ahize grubu
  const handset = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.042, 0.046), mat(bodyCol));
  handset.add(bar);
  for (const sx of [-0.12, 0.12]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.052, 14), mat('#2c344d'));
    cup.position.set(sx, -0.028, 0);
    handset.add(cup);
  }
  handset.position.set(0, 0.24, -0.02);
  grp.add(handset);

  g.add(grp);
  return {
    grp,
    handset,
    setLifted(k, t = 0) {
      const u = clamp01(k);
      handset.position.set(side * 0.24 * u, 0.24 + 0.44 * u + Math.sin(t * 4) * 0.01 * u, -0.02);
      handset.rotation.z = side * (1.28 * u);
    },
  };
}

/**
 * Markasız jenerik gazete yığını (1950'ler).
 */
export function makeNewspaperTex(headline = 'GAZETE', sub = 'SON DAKİKA') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#efe9dc';
  g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#3a4258';
  g.lineWidth = 8;
  g.strokeRect(12, 12, 488, 360);
  g.fillStyle = '#2d354c';
  g.fillRect(28, 28, 456, 68);
  g.fillStyle = '#f8f4ea';
  g.font = '900 44px "Segoe UI Black", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(headline, 256, 63, 430);
  g.fillStyle = '#b84640';
  g.font = '900 32px "Segoe UI Black", sans-serif';
  g.fillText(sub, 256, 134, 430);
  g.fillStyle = '#6c768e';
  for (let row = 0; row < 5; row++) {
    g.fillRect(36, 174 + row * 34, 200, 14);
    g.fillRect(274, 174 + row * 34, 200, 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function buildNewspaperStack(g, { x = 0, y = 0.74, z = -1.2, count = 5, tex } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const paperTex = tex || makeNewspaperTex('GAZETE', 'GÜNLÜK HABERLER');
  const sideMat = mat('#ddd5c4');
  const topMat = new THREE.MeshBasicMaterial({ map: paperTex });
  for (let i = 0; i < count; i++) {
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.026, 0.30),
      [sideMat, sideMat, i === count - 1 ? topMat : sideMat, sideMat, sideMat, sideMat]
    );
    sheet.position.set(((i % 2) - 0.5) * 0.018, 0.015 + i * 0.030, ((i % 3) - 1) * 0.01);
    sheet.rotation.y = (i - count / 2) * 0.07;
    sheet.castShadow = true;
    grp.add(sheet);
  }
  g.add(grp);
  return grp;
}

/**
 * Sokak lambası (görünür HDR ampul + sıcak nokta ışık, gece sahneleri aydınlık okunaklı).
 */
export function addStreetLamp(g, x, z, { h = 3.7, col = '#ffd88e', intensity = 6.2 } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.36, 12), mat('#3a485e'));
  base.position.y = 0.18; grp.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, h, 10), mat('#43536b'));
  pole.position.y = h / 2 + 0.20; pole.castShadow = true; grp.add(pole);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.22, 12), mat('#38465c'));
  cap.position.y = h + 0.42; grp.add(cap);
  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 14, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.95, 1.1) })
  );
  glass.position.y = h + 0.22;
  glass.layers.set(1);
  grp.add(glass);
  const pl = new THREE.PointLight(col, intensity, 18, 1);
  pl.position.set(0, h + 0.12, 0.25);
  grp.add(pl);
  g.add(grp);
  return { grp, pl };
}

/**
 * Yumuşak radyal parıltı / vurgu halkası dokusu (gözlemci vurgusu veya ışık halesi için).
 */
export function makeSoftAuraTex(innerCol = 'rgba(125,226,184,0.85)', outerCol = 'rgba(125,226,184,0)') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  // Yumurta-siluet yumuşak dış kontur parıltısı
  g.save();
  g.shadowColor = innerCol;
  g.shadowBlur = 32;
  g.strokeStyle = innerCol;
  g.lineWidth = 18;
  g.beginPath();
  g.ellipse(128, 130, 74, 72, 0, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.roundRect(62, 200, 132, 250, 56);
  g.stroke();
  g.restore();
  const gr = g.createRadialGradient(128, 256, 30, 128, 256, 130);
  gr.addColorStop(0, outerCol);
  gr.addColorStop(0.7, innerCol.replace(/[\d.]+\)$/, '0.22)'));
  gr.addColorStop(1, outerCol);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/**
 * Kitaplık (sıfır coplanar, raflar ve renkli kitap sıraları).
 */
export function buildBookshelf(g, { x = 0, z = -4.2, w = 1.9, h = 2.8, d = 0.44, woodCol = '#6b4d38', bookPalette } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  const cols = bookPalette || ['#2c6b58', '#e8b44c', '#4d78a6', '#b85c4c', '#5b4c7a'];
  // Arka pano
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), mat('#4b3628'));
  back.position.set(0, h / 2, -d / 2 + 0.025);
  grp.add(back);
  // İki yan dikme (arka panonun önünde)
  for (const sx of [-w / 2 + 0.04, w / 2 - 0.04]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, d - 0.06), mat(woodCol));
    side.position.set(sx, h / 2, 0.03);
    side.castShadow = true;
    grp.add(side);
  }
  // Raflar + kitaplar
  const rows = 5;
  for (let r = 0; r <= rows; r++) {
    const ry = 0.12 + r * ((h - 0.24) / rows);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.05, d - 0.10), mat(woodCol));
    shelf.position.set(0, ry, 0.03);
    grp.add(shelf);
    if (r < rows) {
      const nBooks = Math.floor((w - 0.28) / 0.13);
      for (let i = 0; i < nBooks; i++) {
        const bh = 0.28 + ((i * 7 + r * 3) % 4) * 0.035;
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.095, bh, 0.24),
          mat(cols[(i + r * 2) % cols.length])
        );
        bk.position.set(-w / 2 + 0.20 + i * 0.13, ry + 0.03 + bh / 2, 0.05);
        grp.add(bk);
      }
    }
  }
  g.add(grp);
  return grp;
}

/**
 * Arşiv kutusu (etiketli, kapak ayrı — ch06).
 */
export function makeArchiveLabelTex(title = 'ARŞİV', sub = '1954') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#2c6b58'; g.lineWidth = 8; g.strokeRect(8, 8, 240, 112);
  g.fillStyle = '#26344a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 42px "Segoe UI Black", sans-serif';
  g.fillText(title, 128, 48, 220);
  g.fillStyle = '#b85442';
  g.font = '900 34px "Segoe UI Black", sans-serif';
  g.fillText(sub, 128, 92, 220);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function buildArchiveBox(g, { x = 0, y = 0, z = 0, w = 0.56, h = 0.36, d = 0.42, boxCol = '#d9ccb2', lidCol = '#cbb998', labelTex } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(boxCol));
  body.position.set(0, h / 2, 0);
  body.castShadow = true; body.receiveShadow = true;
  grp.add(body);
  // Kapak menteşe grubu (arka kenardan açılır)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, h + 0.015, -d / 2);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.06, d + 0.05), mat(lidCol));
  lid.position.set(0, 0.03, d / 2);
  lid.castShadow = true;
  lidPivot.add(lid);
  grp.add(lidPivot);
  if (labelTex) {
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.58, h * 0.48), new THREE.MeshBasicMaterial({ map: labelTex }));
    lbl.position.set(0, h * 0.52, d / 2 + 0.012);
    grp.add(lbl);
  }
  g.add(grp);
  return { grp, lidPivot };
}

