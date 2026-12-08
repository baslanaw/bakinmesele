// zones.js — Görüldü v2 mekânları. Her bölge 16 m genişlikte, tek uzun salonda yan yana (kamera bölgeler arasında fiziksel kayar).
// build(g, c): c.anim(T) opsiyonel; c.light = { key, fill, amb, ground } bölge ışık kimliği.
import * as THREE from 'three';
import { lam, basic, tex, B, C, S, glow, plane, flat, shell, sofa, chair, table, shelf, plant, floorLamp, pendant, frameArt, windowFrame, wallClock, rugFlat, mug, monitor, woodTex, tileTex, stripeTex, plasterTex, carpetTex, skyTex, artTex } from './lib.js';

import * as Z2 from './zones2.js';
export const ZS = 16;

// ---------- 0: yağmurlu sabah otobüsü ----------
function bus(g, c) {
  shell(g, { extL: 9, floorTex: tileTex('#8a93a6', '#7a8397', [10, 3], 4), wall: '#d8e1ed', ceil: '#e6ebf2', dado: '#3d5a8a', dadoH: 0.9, trim: '#f2c14a', base: '#2f3442', crown: '#c4ccd8', h: 3.5, d: 9 });
  const sky = windowFrame(g, -4.6, 1.95, -4.4, 3.4, 1.15, 'rain', { frame: '#e9eef5' }); windowFrame(g, 0, 1.95, -4.4, 3.4, 1.15, 'rain', { frame: '#e9eef5' }); windowFrame(g, 4.6, 1.95, -4.4, 3.4, 1.15, 'rain', { frame: '#e9eef5' });
  // sıralar: yan duvara dayalı mavi vinil banklar
  for (const x of [-5.8, -3.0, 2.0, 5.2]) { B(g, 2.2, 0.16, 0.7, x, 0.48, -3.95, '#2f6fb0'); B(g, 2.2, 0.75, 0.14, x, 1.0, -4.34, '#2a62a0'); B(g, 2.2, 0.38, 0.5, x, 0.19, -3.95, '#3b4252'); B(g, 0.06, 0.5, 0.06, x - 1.0, 0.25, -3.7, '#9aa3b5'); B(g, 0.06, 0.5, 0.06, x + 1.0, 0.25, -3.7, '#9aa3b5'); }
  // tavan: bağlantı çubuğu, tutamaklar, ışık şeritleri
  C(g, 0.035, 15.6, 0, 3.05, -1.2, '#c9ced9', { rz: Math.PI / 2, seg: 10, cast: false });
  for (const x of [-6, -3.5, -1, 1.5, 4, 6.5]) { C(g, 0.035, 3.05, x, 1.5, -1.0, '#c9ced9', { seg: 10, cast: false }); }
  const straps = []; for (const x of [-5, -2.2, 0.8, 3.3, 5.8]) { const sg = new THREE.Group(); sg.position.set(x, 3.05, -1.2); const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), lam('#23252f')); ln.position.y = -0.25; const lp = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 14), lam('#23252f')); lp.position.y = -0.58; sg.add(ln); sg.add(lp); g.add(sg); straps.push(sg); }
  for (const x of [-5.5, -1.5, 2.5, 6.0]) { B(g, 2.4, 0.08, 0.3, x, 3.42, -2.4, '#fff7e0', { cast: false }); glow(g, 0.05, x, 3.4, -2.3, [2.6, 2.5, 2.2]); }
  // reklam şeritleri pencerelerin üstünde (yazısız renk bloklar + şekiller)
  for (const [x, col] of [[-5.5, '#e2504a'], [-1.5, '#f2c14a'], [2.5, '#3fa37c'], [6, '#8a63d2']]) { B(g, 2.5, 0.42, 0.05, x, 2.95, -4.43, col, { cast: false }); }
  // sağdaki kapı
  B(g, 1.3, 2.5, 0.08, 7.3, 1.25, -4.42, '#8fb8d8', { cast: false }); B(g, 0.06, 2.5, 0.1, 7.3, 1.25, -4.38, '#1f2430', { cast: false });
  c.light = { key: ['#dbe9ff', 7.0], fill: ['#ffe9c0', 2.4], amb: ['#e8f0fa', '#9aa4b8', 3.6] };
  c.anim = (T) => { straps.forEach((sg, i) => { sg.rotation.z = Math.sin(T * 1.7 + i) * 0.1; }); sky.offset.x = (T * 0.03) % 1; };
}

// ---------- 1: üniversite bilgisayar laboratuvarı ----------
function lab(g, c) {
  shell(g, { floorTex: woodTex('#a99274', '#7d6a50', [8, 4]), wallTex: plasterTex('#e9e3d6', [5, 2]), ceil: '#f3f0ea', dado: '#4d7a74', dadoH: 1.0, trim: '#f5ecd8', base: '#3c3830', crown: '#f1ead9', h: 4.2 });
  windowFrame(g, -5.4, 2.4, -4.4, 2.6, 1.7, 'day', { curtain: '#c96a4a' }); windowFrame(g, 5.4, 2.4, -4.4, 2.6, 1.7, 'day', { curtain: '#c96a4a' });
  frameArt(g, -1.8, 2.55, -4.4, 1.05, 0.75, 1); frameArt(g, 1.9, 2.55, -4.4, 1.05, 0.75, 2);
  // sıra masalar + monitörler (ortadaki Cyberball ekranı)
  const screens = [];
  for (const [x, z] of [[-4.8, -3.4], [-2.4, -3.4], [2.4, -3.4], [4.8, -3.4]]) { table(g, x, z, 1.6, 0.8, 0.74, '#c8ab83', '#40372f'); const st = tex(256, 160, (gg, w, h) => { gg.fillStyle = '#d9e6f2'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#4a79a8'; gg.fillRect(0, 0, w, 20); gg.fillStyle = '#f5f8fb'; gg.fillRect(20, 40, 150, 14); gg.fillRect(20, 66, 110, 14); gg.fillRect(20, 92, 170, 14); }); monitor(g, x, 0.78, z, st, { w: 0.7, h: 0.42 }); chair(g, x, z + 0.8, '#3c5a7c', { ry: Math.PI }); }
  // merkez: Cyberball oyun ekranı (animasyonlu)
  const cb = tex(512, 320, () => {}); c.cb = cb;
  table(g, 0.4, -2.3, 3.4, 0.95, 0.75, '#d1b48a', '#40372f'); monitor(g, -0.5, 0.79, -2.45, cb, { w: 1.5, h: 0.92 }); chair(g, 1.7, -1.8, '#3c5a7c');
  c.paintCB = (T, tossTo) => {
    const gg = cb.userData.g; gg.fillStyle = '#e8f1fa'; gg.fillRect(0, 0, 512, 320);
    const P = [[256, 250], [80, 80], [432, 80]], cols = ['#3f7fc1', '#c98a4a', '#6aa86a'];
    P.forEach(([x, y], i) => { gg.fillStyle = cols[i]; gg.beginPath(); gg.arc(x, y - 20, 22, 0, 7); gg.fill(); gg.fillRect(x - 20, y, 40, 50); });
    const a = Math.floor(T * 1.2) % 3, b = tossTo ?? ((a + 1) % 3), k = (T * 1.2) % 1;
    const bx = P[a][0] + (P[b][0] - P[a][0]) * k, by = P[a][1] + (P[b][1] - P[a][1]) * k - Math.sin(k * 3.14) * 40;
    gg.fillStyle = '#ffc84a'; gg.strokeStyle = '#2a1f33'; gg.lineWidth = 4; gg.beginPath(); gg.arc(bx, by, 14, 0, 7); gg.fill(); gg.stroke();
    cb.needsUpdate = true;
  };
  c.paintCB(0);
  c.anim = (T) => { const ex = T >= 66.8; const gg = cb.userData.g; gg.fillStyle = '#e8f1fa'; gg.fillRect(0, 0, 512, 320); const Pp = [[256, 250], [80, 80], [432, 80]], cols = ['#3f7fc1', '#c98a4a', '#6aa86a']; Pp.forEach(([x, y], i) => { gg.fillStyle = cols[i]; gg.beginPath(); gg.arc(x, y - 20, 22, 0, 7); gg.fill(); gg.fillRect(x - 20, y, 40, 50); }); const seq = ex ? [1, 2] : [0, 1, 2], n = seq.length, ph = T * 1.1, a = seq[Math.floor(ph) % n], b = seq[(Math.floor(ph) + 1) % n], k = ph % 1; const bx = Pp[a][0] + (Pp[b][0] - Pp[a][0]) * k, by = Pp[a][1] + (Pp[b][1] - Pp[a][1]) * k - Math.sin(k * 3.14) * 40; gg.fillStyle = '#ffc84a'; gg.strokeStyle = '#2a1f33'; gg.lineWidth = 4; gg.beginPath(); gg.arc(bx, by - 20, 14, 0, 7); gg.fill(); gg.stroke(); cb.needsUpdate = true; };
  shelf(g, -7.0, -3.9, 1.6, 2.3, 4); shelf(g, 7.0, -3.9, 1.6, 2.3, 4); plant(g, -6.1, -3.2, 1.2); plant(g, 6.1, -3.2, 1.2);
  for (const x of [-5, -1.7, 1.7, 5]) { B(g, 1.6, 0.06, 0.28, x, 3.98, -1, '#fff', { cast: false }); glow(g, 0.05, x, 3.95, -1, [2.6, 2.6, 2.5]); }
  wallClock(g, 0, 3.4, -4.4, 9, 30, 0.34);
  rugFlat(g, 4.2, 2.2, 0, 0.3, '#4d7a74', '#e8d9b0');
  c.light = { key: ['#fff3d8', 7.0], fill: ['#cfe0ff', 1.6], amb: ['#fff6e6', '#a39682', 3.0] };
}

// ---------- 2: fMRI odası ----------
function mri(g, c) {
  shell(g, { floorTex: tileTex('#dfe6ea', '#c3ced4', [10, 3], 4), wall: '#cfe3e6', ceil: '#eef5f6', dado: '#4c93a0', dadoH: 1.1, trim: '#f2f8f8', base: '#516873', crown: '#e3eef0', h: 4.4 });
  // dev tarayıcı: tünel ekseni x boyunca; hasta masası tünele doğru kayar (kamera önden görür, hasta gövdeye girerek gizlenir)
  B(g, 1.9, 3.1, 2.7, -2.4, 1.55, -1.7, '#eef2f5'); B(g, 1.94, 0.22, 2.74, -2.4, 3.0, -1.7, '#4c93a0'); B(g, 1.94, 0.22, 2.74, -2.4, 0.12, -1.7, '#4c93a0');
  const tun = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.12, 20, 44), lam('#dfe7ea')); tun.rotation.y = Math.PI / 2; tun.position.set(-1.43, 1.22, -1.7); g.add(tun);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.64, 40), lam('#2b3b44')); hole.rotation.y = Math.PI / 2; hole.position.set(-1.435, 1.22, -1.7); g.add(hole);
  glow(g, 0.06, -1.43, 2.35, -0.9, [0.4, 2.8, 1.4]); glow(g, 0.06, -1.43, 2.15, -0.9, [2.8, 0.6, 0.4]);
  B(g, 2.9, 0.14, 0.72, 0.05, 0.93, -1.7, '#f6f8fa'); B(g, 0.42, 0.86, 0.46, 0.95, 0.43, -1.7, '#8fa2ad'); B(g, 2.9, 0.04, 0.74, 0.05, 0.84, -1.7, '#3d6f86');
  // kontrol odası camı + monitör duvarı (sağ)
  B(g, 5.2, 2.6, 0.18, 5.3, 1.9, -3.6, '#59707b'); plane(g, 4.6, 1.9, 5.3, 2.0, -3.48, new THREE.MeshBasicMaterial({ color: '#9cc7d3', transparent: true, opacity: 0.55, toneMapped: false }), { layer1: true });
  table(g, 5.3, -2.4, 3.2, 0.9, 0.78, '#e6eaed', '#475a65');
  const br = tex(512, 320, () => {}); c.brain = br;
  c.paintBrain = (T, lit) => { const gg = br.userData.g; gg.fillStyle = '#0c1a26'; gg.fillRect(0, 0, 512, 320); gg.strokeStyle = '#2f6b86'; gg.lineWidth = 3; gg.beginPath(); gg.ellipse(256, 170, 170, 120, 0, 0, 7); gg.stroke();
    for (let i = 0; i < 8; i++) { gg.beginPath(); gg.arc(256, 170, 20 + i * 16, 3.6, 5.8); gg.stroke(); }
    const p = lit ? 0.6 + 0.4 * Math.sin(T * 6) : 0.15; const rg = gg.createRadialGradient(300, 110, 4, 300, 110, 56); rg.addColorStop(0, `rgba(255,${Math.round(90 + 90 * p)},40,${0.95 * p})`); rg.addColorStop(1, 'rgba(255,80,40,0)'); gg.fillStyle = rg; gg.fillRect(180, 20, 260, 180); br.needsUpdate = true; };
  c.paintBrain(0, false);
  const m2 = tex(256, 160, (gg, w, h) => { gg.fillStyle = '#102a3a'; gg.fillRect(0, 0, w, h); gg.strokeStyle = '#5fd0e0'; gg.lineWidth = 3; gg.beginPath(); for (let x = 0; x < w; x += 4) gg.lineTo(x, 80 + Math.sin(x * .09) * 30); gg.stroke(); }); 
  
  for (const x of [-4.5, 1.5, 6, 3.0]) { B(g, 1.5, 0.06, 0.3, x, 4.3, -1.5, '#fff', { cast: false }); glow(g, 0.05, x, 4.27, -1.5, [2.2, 2.7, 2.8]); }
  plant(g, -7.0, -3.4, 1.1); frameArt(g, -5.2, 2.7, -4.4, 1.2, 0.85, 3);
  c.light = { key: ['#e8f6ff', 6.0], fill: ['#7fd2e8', 2.0], amb: ['#e8f4f6', '#8aa3ab', 2.8] };
}

export const ZONES = [
  { id: 'bus', build: bus }, { id: 'lab', build: lab }, { id: 'mri', build: mri },
  { id: 'kitchen', build: Z2.kitchen }, { id: 'study', build: Z2.study }, { id: 'office', build: Z2.office }, { id: 'living', build: Z2.living },
  { id: 'clock', build: Z2.clockroom }, { id: 'dinner', build: Z2.dinner }, { id: 'cafe', build: Z2.cafe }, { id: 'bedroom', build: Z2.bedroom },
  { id: 'group', build: Z2.group }, { id: 'work', build: Z2.work }, { id: 'balcony', build: Z2.balcony }, { id: 'stop', build: Z2.stop }, { id: 'studio', build: Z2.studio },
];
