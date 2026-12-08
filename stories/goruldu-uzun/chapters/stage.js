// stage.js — storyboard sürücülü sahneleme motoru (MASTER-KURALLAR §15).
// Cümle başına çekimler, çekim başına mekân + kamera + oyuncular + olaylar. Ekranda yazı yok.
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath } from '/engine/src/camera.js';
import { camForFormat, charScaleForFormat } from '/engine/src/aspect.js';

const V = (...a) => new THREE.Vector3(...a);
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

// ---------------- kadro tasarımı (her video tamamen farklı: seed videoya özel) ----------------
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
const take = (r, a) => a.splice(Math.floor(r() * a.length), 1)[0];

export function designCast(seed) {
  const r = rng(seed);
  const cloth = ['#c4503c', '#2f7f8c', '#d0a32c', '#6a4fa0', '#3c7a4e', '#b8467a', '#3d5f9e', '#e07a2e', '#7a8c2a', '#a0483a', '#2c6e6a', '#8a5a9a'];
  const hairs = ['#2a2018', '#6b3a1e', '#d9a441', '#a33a2a', '#1b1b24', '#8a8a92', '#4a2a3a', '#c97a3c'];
  const female = ['long', 'braid', 'bun', 'pigtails'], male = ['short', 'curly', 'bald'];
  const L = {};
  const dressy = (extra) => ({ body: 'dress', cloth: take(r, cloth), lashes: true, blush: true, earring: r() < 0.5 ? '#f4ce66' : false, shoe: '#2c2228', hairStyle: pick(r, female), hairColor: pick(r, hairs), hem: '#f6d884', chemise: '#fff8f0', ...extra });
  const suited = (extra) => ({ cloth: take(r, cloth), hairStyle: pick(r, male), hairColor: pick(r, hairs), hair: pick(r, hairs), mustache: r() < 0.4 ? '#2a1c18' : false, ...extra });
  L.elif = dressy({ height: 1.62, headW: 252 + Math.floor(r() * 18), headH: 238 + Math.floor(r() * 14), glasses: r() < 0.5 ? '#2a222c' : false, scarf: r() < 0.5 ? pick(r, cloth) : undefined });
  const c = suited({ height: 1.76, tie: r() < 0.5 ? pick(r, cloth) : false, glasses: r() < 0.4 ? '#3a2a22' : false, beard: r() < 0.35 ? '#3a2a22' : false, beardLen: 0.3 });
  c.sleeve = undefined; L.can = c;
  L.anne = dressy({ height: 1.56, hairStyle: pick(r, ['bun', 'braid']), hairColor: '#b8b8c0', hat: r() < 0.5 ? 'kerchief' : undefined, hatColor: pick(r, cloth), glasses: '#5a3a3a', headW: 262, headH: 244 });
  L.patron = suited({ height: 1.82, tie: pick(r, cloth), hairStyle: 'bald', mustache: '#2a1c18', glasses: r() < 0.5 ? '#222' : false, headW: 270, headH: 250, bodyW: 200 });
  L.williams = suited({ height: 1.72, hairStyle: 'curly', beard: '#6a6a72', beardLen: 0.45, glasses: '#2a222c', overJacket: { col: '#8c5e38', dark: '#5a3a20', lapel: '#a8764a' } });
  L.ogr1 = suited({ height: 1.7, headphones: r() < 0.6 ? '#343c4e' : false, hairStyle: pick(r, ['short', 'curly']), cloth: take(r, cloth) });
  L.ogr2 = dressy({ height: 1.6, hairStyle: pick(r, ['pigtails', 'bun']), headband: r() < 0.6 ? '#d85a5a' : false, earring: false });
  L.arkadas = suited({ height: 1.68, hairStyle: 'curly', glasses: r() < 0.5 ? '#2a222c' : false, bowtie: r() < 0.4 ? pick(r, cloth) : false });
  for (let i = 1; i <= 9; i++) {
    const f = r() < 0.5;
    L['x' + i] = f ? dressy({ cloth: pick(r, cloth), height: 1.55 + r() * 0.12, hairStyle: pick(r, female), hairColor: pick(r, hairs), glasses: r() < 0.3 ? '#2a222c' : false, headband: r() < 0.25 ? '#d85a5a' : false })
      : suited({ cloth: pick(r, cloth), height: 1.64 + r() * 0.16, hairStyle: pick(r, male), hairColor: pick(r, hairs), hair: pick(r, hairs), tie: r() < 0.3 ? pick(r, cloth) : false, beard: r() < 0.25 ? '#3a2a22' : false, beardLen: 0.3, hat: r() < 0.2 ? 'kulah' : undefined, hatColor: pick(r, cloth), headphones: r() < 0.25 ? '#343c4e' : false });
  }
  for (const k of Object.keys(L)) for (const kk of Object.keys(L[k])) if (L[k][kk] === undefined || L[k][kk] === false) delete L[k][kk];
  const bots = { bot1: ['#9fb3c8', '#e2504a'], bot2: ['#c8b89a', '#35b27a'] };
  return { looks: L, bots, summary: Object.fromEntries(Object.entries(L).map(([k, v]) => [k, `${v.body || 'coat'}/${v.cloth}/${v.hairStyle}/${v.hairColor || v.hair}`])) };
}

// ---------------- yardımcılar ----------------
function mk(g, geo, mat, x, y, z, cast = false) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; }
const box = (g, w, h, d, x, y, z, c, cast = true) => mk(g, new THREE.BoxGeometry(w, h, d), lam(c), x, y, z, cast);
const cyl = (g, r, h, x, y, z, c, seg = 14, cast = true) => mk(g, new THREE.CylinderGeometry(r, r, h, seg), lam(c), x, y, z, cast);
const ball3 = (g, r, x, y, z, c, cast = true) => mk(g, new THREE.SphereGeometry(r, 14, 10), lam(c), x, y, z, cast);
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, g }; return t; }
function skyline(day = '#bcd8f0', bld = ['#8aa6c9', '#d98c6a', '#a9b7cf', '#c9a58a']) {
  const t = canvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, day); gr.addColorStop(1, '#f4ecd6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let x = 0, i = 0; while (x < w) { const bw = 70 + (i * 37) % 90, bh = 90 + (i * 53) % 120; g.fillStyle = bld[i % bld.length]; g.fillRect(x, h - bh, bw, bh); g.fillStyle = 'rgba(255,244,200,0.8)'; for (let k = 0; k < 3; k++) for (let j = 0; j < Math.floor(bh / 40); j++) g.fillRect(x + 10 + k * 22, h - bh + 10 + j * 36, 12, 18); x += bw + 6; i++; } });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(0.5, 1); return t;
}
function planeBasic(w, h, tex, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); m.layers.set(1); m.position.set(x, y, z); m.rotation.y = ry; return m; }
function decal(g, w, h, x, y, z, c, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.layers.set(1); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; }
function rug(g, r, x, z, c) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.layers.set(1); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, z); g.add(m); return m; }
function room(g, o) {
  const w = o.w || 10, d = o.d || 7, h = o.h || 3.6;
  box(g, w, 0.1, d, 0, -0.05, 0, o.floor, false);
  if (!o.open) box(g, w, 0.1, d, 0, h + 0.05, 0, o.ceil || '#f2f4f8', false);
  box(g, w, h, 0.1, 0, h / 2, -d / 2, o.wall, false);
  if (!o.noSides) { box(g, 0.1, h, d, -w / 2, h / 2, 0, o.side || o.wall, false); box(g, 0.1, h, d, w / 2, h / 2, 0, o.side || o.wall, false); }
}
function windowAt(g, tex, x, y, z, w, h, ry = 0) { const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; grp.add(planeBasic(w, h, tex, 0, 0, 0)); g.add(grp); }

const LOCS = {
  bus_inside(g, ctx) {
    room(g, { wall: '#e2eaf4', side: '#d3deec', floor: '#7a8396' });
    ctx.sky = skyline(); for (const sx of [-1, 1]) windowAt(g, ctx.sky, sx * 4.9, 1.9, 0.2, 5.5, 1.1, -sx * Math.PI / 2);
    for (const sx of [-1, 1]) for (const z of [-2.3, -0.7, 0.9]) { box(g, 0.9, 0.45, 0.8, sx * 4.1, 0.35, z, '#e08a3c'); box(g, 0.14, 0.9, 0.8, sx * 4.55, 0.95, z, '#d27a2e'); }
    mk(g, new THREE.CylinderGeometry(0.04, 0.04, 9.6, 8).rotateZ(Math.PI / 2), lam('#c9ced9'), 0, 2.85, -0.8);
    for (const x of [-2.2, 0.2, 2.6]) cyl(g, 0.04, 3.5, x, 1.75, -0.9, '#c9ced9', 8);
    const straps = [];
    for (const x of [-3.6, -2.4, -1.2, 1.2, 2.4, 3.6]) { const sg = new THREE.Group(); sg.position.set(x, 2.85, -0.8); const lp = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 12), lam('#2b2d42')); lp.position.y = -0.55; const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), lam('#2b2d42')); ln.position.y = -0.27; sg.add(lp); sg.add(ln); g.add(sg); straps.push(sg); }
    decal(g, 2.6, 0.55, -2.4, 2.3, -3.42, '#e2504a'); decal(g, 2.0, 0.55, 1.4, 2.3, -3.42, '#4a8fe0'); decal(g, 4.4, 0.18, 0, 3.1, -3.42, '#ffd24a');
    decal(g, 1.3, 2.4, 3.9, 1.2, -3.42, '#9aa8bc'); decal(g, 0.06, 2.2, 3.9, 1.2, -3.41, '#555d70');
    ctx.anim = (T) => { straps.forEach((sg, i) => { sg.rotation.z = Math.sin(T * 1.7 + i) * 0.12; }); };
  },
  street(g, ctx) {
    room(g, { wall: '#bcd8f0', floor: '#6e7480', open: true, noSides: true, w: 16, d: 9, h: 6 });
    box(g, 16, 0.12, 2.2, 0, 0.0, -2.9, '#c9c4b8', false); box(g, 16, 0.02, 0.15, 0, 0.02, 0.6, '#f3efe0', false);
    for (let i = 0; i < 6; i++) box(g, 2.2 + (i % 3) * 0.6, 3 + (i * 7) % 3, 1.6, -7 + i * 2.8, 2, -4.2, ['#d98c6a', '#9fb3c8', '#c9a58a', '#a9b7cf'][i % 4]);
    box(g, 2.4, 0.12, 1.2, 3.2, 2.4, -2.4, '#e2504a'); box(g, 0.1, 2.4, 0.1, 2.2, 1.2, -2.0, '#9aa3b5'); box(g, 0.1, 2.4, 0.1, 4.2, 1.2, -2.0, '#9aa3b5'); box(g, 2.2, 0.6, 0.5, 3.2, 0.5, -2.6, '#555d70');
    cyl(g, 0.07, 3.6, -3.0, 1.8, -1.9, '#4a4a58', 8); box(g, 0.6, 0.18, 0.18, -3.0, 3.5, -1.9, '#ffe9a0', false);
    const cars = [];
    [['#e2504a', 0], ['#4a8fe0', 6], ['#f2c14a', 11]].forEach(([col, off], i) => { const cg = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.8), lam(col)); b.position.y = 0.45; b.castShadow = true; cg.add(b); const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.7), lam('#dfe6ee')); t2.position.set(-0.1, 0.9, 0); cg.add(t2); for (const wx of [-0.5, 0.5]) for (const wz of [-0.4, 0.4]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 10).rotateX(Math.PI / 2), lam('#222')); w.position.set(wx, 0.16, wz); cg.add(w); } cg.userData.off = off; cg.position.z = 3.6 + (i % 2) * 0.6; g.add(cg); cars.push(cg); });
    box(g, 16, 0.02, 0.1, 0, 0.02, 3.0, '#f3efe0', false);
    ctx.anim = (T) => { cars.forEach((cg, i) => { cg.position.x = ((T * (2.4 + i * 0.5) + cg.userData.off * 3) % 24) - 12; }); };
  },
  park(g) {
    room(g, { wall: '#bde0f2', floor: '#6fae5a', open: true, noSides: true, w: 18, d: 10, h: 6 });
    box(g, 18, 0.02, 1.4, 0, 0.02, 0.8, '#d9c9a0', false);
    for (const [x, z] of [[-5, -3], [-2.5, -3.6], [3.5, -3.2], [6, -2.6], [-6.5, -1.6]]) { cyl(g, 0.18, 1.8, x, 0.9, z, '#7a5a3a', 8); ball3(g, 1.0, x, 2.4, z, '#4f9a4a'); }
    box(g, 2.2, 0.14, 0.6, 1.6, 0.52, -1.4, '#a9743c'); box(g, 2.2, 0.55, 0.1, 1.6, 0.85, -1.7, '#a9743c'); box(g, 0.12, 0.5, 0.5, 0.65, 0.25, -1.4, '#555'); box(g, 0.12, 0.5, 0.5, 2.55, 0.25, -1.4, '#555');
  },
  hallway(g) {
    room(g, { wall: '#efe4d2', side: '#e4d6c0', floor: '#a88a68', w: 8, d: 7 });
    decal(g, 1.4, 2.6, 2.2, 1.3, -3.42, '#8d775f'); decal(g, 0.1, 0.1, 1.65, 1.2, -3.41, '#e0b648');
    box(g, 1.6, 0.5, 0.5, -2.6, 0.25, -3.1, '#7a5a3a'); for (let i = 0; i < 4; i++) cyl(g, 0.03, 0.2, -3.2 + i * 0.4, 1.8, -3.4, '#777', 6, false);
    rug(g, 1.2, 0, 0.5, '#c0583e');
  },
  bedroom(g, ctx) {
    room(g, { wall: '#e8def2', side: '#ddd0ea', floor: '#b09070', w: 10, d: 7 });
    ctx.sky = skyline('#b8cfe8'); windowAt(g, ctx.sky, -4.9, 1.9, -0.6, 2.4, 1.5, Math.PI / 2);
    box(g, 2.4, 0.4, 3.0, 1.6, 0.25, -1.6, '#8a6a46'); box(g, 2.3, 0.3, 2.9, 1.6, 0.55, -1.6, '#f4f1ea'); box(g, 2.3, 0.22, 1.5, 1.6, 0.76, -2.2, '#a6c4de'); box(g, 0.8, 0.14, 0.5, 1.6, 0.8, -2.9, '#fff');
    box(g, 0.7, 0.6, 0.6, 3.3, 0.3, -2.8, '#8a6a46'); ball3(g, 0.2, 3.3, 0.85, -2.8, '#ffe6a8', false);
    rug(g, 1.4, -1.2, 0.6, '#d9a0a0');
  },
  living_room(g) {
    room(g, { wall: '#efe0cc', side: '#e4d0b8', floor: '#b88c64' });
    box(g, 3.2, 0.5, 1.0, -0.2, 0.25, -0.6, '#c0583e'); box(g, 3.2, 0.7, 0.25, -0.2, 0.75, -1.05, '#a84a34'); box(g, 0.25, 0.7, 1.0, -1.8, 0.45, -0.6, '#a84a34'); box(g, 0.25, 0.7, 1.0, 1.4, 0.45, -0.6, '#a84a34');
    rug(g, 1.6, 0, 1.2, '#e0a07a');
    box(g, 4.0, 0.5, 0.6, 0, 0.25, -3.1, '#7a5a3a'); box(g, 0.9, 1.6, 0.6, -3.9, 0.8, -2.8, '#9a7248'); cyl(g, 0.12, 1.6, 4.0, 0.8, -2.4, '#6b5a66', 8); ball3(g, 0.28, 4.0, 1.75, -2.4, '#ffe6a8', false);
    decal(g, 1.4, 0.9, 0, 2.2, -3.42, '#8ec1d6');
  },
  kitchen(g) {
    room(g, { wall: '#f4ead2', side: '#ecdfc2', floor: '#b8a58a' });
    box(g, 6, 0.9, 0.7, -1, 0.45, -3.0, '#f1ede4'); box(g, 6, 0.06, 0.8, -1, 0.93, -3.0, '#8a7a6a'); box(g, 1.0, 2.2, 0.8, 3.6, 1.1, -3.0, '#dfe6ee');
    box(g, 1.7, 0.08, 1.1, 0, 0.76, 0.6, '#a9743c'); for (const x of [-0.7, 0.7]) cyl(g, 0.2, 0.05, x, 0.5, 1.5, '#a85c3a'); cyl(g, 0.07, 0.1, 0.4, 0.84, 0.6, '#fff'); rug(g, 0.5, 0, 0.9, '#d9b87a');
    decal(g, 1.6, 1.0, -3.0, 2.2, -3.42, '#c9d8e8');
  },
  office(g) {
    room(g, { wall: '#dfe7ee', side: '#d1dce6', floor: '#8d9bab', w: 11 });
    for (const x of [-3.2, -0.2, 2.8]) { box(g, 2.2, 0.08, 1.0, x, 0.76, -1.6, '#f3f0ea'); box(g, 0.08, 0.76, 0.9, x - 1, 0.38, -1.6, '#7b8798'); box(g, 0.08, 0.76, 0.9, x + 1, 0.38, -1.6, '#7b8798'); box(g, 0.8, 0.5, 0.04, x, 1.18, -1.95, '#2b2d42'); box(g, 0.1, 0.18, 0.1, x, 0.9, -1.95, '#6b7280'); cyl(g, 0.28, 0.06, x, 0.5, -0.6, '#44506a'); }
    decal(g, 1.1, 2.5, 5.42, 1.25, 1.4, '#8d775f', -Math.PI / 2); for (const x of [-4.4, 4]) { cyl(g, 0.16, 0.5, x, 0.25, 2.6, '#6a8f6a'); ball3(g, 0.4, x, 0.85, 2.6, '#4f8f58'); }
    decal(g, 4.4, 1.2, 0, 2.5, -3.42, '#c9d8e8');
  },
  lab(g) {
    room(g, { wall: '#e8eef4', side: '#dde6ee', floor: '#b8c0cc', w: 12, d: 8 });
    for (const x of [-4, -2, 2, 4]) { box(g, 1.5, 0.08, 0.8, x, 0.78, -1.4, '#f4f4f6'); cyl(g, 0.05, 0.78, x - 0.6, 0.39, -1.4, '#9aa3b5', 8); cyl(g, 0.05, 0.78, x + 0.6, 0.39, -1.4, '#9aa3b5', 8); box(g, 0.7, 0.45, 0.04, x, 1.18, -1.6, '#2b2d42'); box(g, 0.1, 0.2, 0.1, x, 0.92, -1.6, '#6b7280'); }
    box(g, 0.08, 1.6, 0.7, -3, 0.8, -1.4, '#c9d8e8', false); box(g, 0.08, 1.6, 0.7, 3, 0.8, -1.4, '#c9d8e8', false);
  },
  lecture(g) {
    room(g, { wall: '#e6dcc0', side: '#d6c9a6', floor: '#a88a68', w: 12, d: 9 });
    box(g, 9, 0.18, 2.0, 0, 0.09, -2.4, '#b8956a', false); for (const z of [3.1, 4.1]) { box(g, 9, 0.45, 0.7, 0, 0.22, z, '#b8956a'); box(g, 9, 0.5, 0.12, 0, 0.7, z + 0.3, '#8a6a46', false); }
    box(g, 1.2, 1.1, 0.6, 3.4, 0.64, -2.6, '#7a5a3a'); box(g, 0.5, 0.04, 0.4, 3.4, 1.2, -2.6, '#1f1f28'); decal(g, 5, 2.2, 0, 2.2, -4.42, '#f6f3ea');
  },
  cafe(g, ctx) {
    room(g, { wall: '#f1e2cd', side: '#e8d4b8', floor: '#9b7b5a' });
    ctx.sky = skyline('#cfe5f5', ['#d9b49a', '#b8c4d8', '#e6c9a8']); windowAt(g, ctx.sky, -4.9, 1.8, 0, 5, 1.7, Math.PI / 2);
    box(g, 0.9, 1.0, 5.4, 4.2, 0.5, -0.4, '#6a4a32'); box(g, 1.0, 0.08, 5.5, 4.2, 1.04, -0.4, '#d8b88e');
    for (const [x, z] of [[-1.4, 0.4], [1.2, -0.8], [-2.6, -1.6]]) { cyl(g, 0.5, 0.06, x, 0.78, z, '#f3e7d0'); cyl(g, 0.05, 0.78, x, 0.39, z, '#7a5a3a', 8); cyl(g, 0.07, 0.1, x + 0.12, 0.86, z, '#fff'); cyl(g, 0.07, 0.1, x - 0.14, 0.86, z + 0.06, '#c9884a'); }
    for (const [x, z] of [[-1.4, 1.2], [-2.4, 0.4], [0.4, -0.8], [2.0, -0.8]]) { cyl(g, 0.2, 0.05, x, 0.5, z, '#a85c3a'); cyl(g, 0.03, 0.5, x, 0.25, z, '#444', 6); }
  },
  ferry(g, ctx) {
    room(g, { wall: '#9cc8e4', floor: '#a07a52', w: 12, d: 8, open: true, noSides: true });
    ctx.sky = skyline('#a8d4f0', ['#d9a88a', '#c8d4e6', '#b8946a', '#e6d2a8']);
    g.add(planeBasic(40, 9, ctx.sky, 0, 4, -14)); const sea = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshBasicMaterial({ color: '#2a8fb8', toneMapped: false })); sea.layers.set(1); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.8, -8); g.add(sea);
    mk(g, new THREE.BoxGeometry(12, 0.08, 0.08), lam('#f3f0ea'), 0, 1.2, -3.6); mk(g, new THREE.BoxGeometry(12, 0.08, 0.08), lam('#f3f0ea'), 0, 0.7, -3.6); for (let i = -5; i <= 5; i++) cyl(g, 0.03, 1.2, i * 1.1, 0.6, -3.6, '#f3f0ea', 6);
    box(g, 2.6, 0.45, 0.6, -2.6, 0.22, 1.2, '#e8eef4'); box(g, 2.6, 0.7, 0.14, -2.6, 0.75, 1.55, '#d6dee8'); cyl(g, 0.3, 0.45, 3.2, 0.22, -1.8, '#e8eef4');
  },
};

// ---------------- oda zenginleştirme (tamamı düz katman/decal + az sayıda kalın kutu: titreme yok) ----------------
const flatY = (g, w, d, x, y, z, c, up = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.layers.set(1); m.rotation.x = up ? -Math.PI / 2 : Math.PI / 2; m.position.set(x, y, z); g.add(m); return m; };
const pic = (g, x, y, z, w, h, c1, c2, ry = 0) => { decal(g, w + 0.14, h + 0.14, x, y, z, '#3a2a30', ry); decal(g, w, h, x, y, z + 0.005 * (ry ? 0 : 1), c1, ry); decal(g, w * 0.7, h * 0.35, x, y - h * 0.18, z + 0.01 * (ry ? 0 : 1), c2, ry); };
const books = (g, x, y, z, n, ry = 0) => { const cols = ['#d9534f', '#4a8fe0', '#f2c14a', '#5cb85c', '#8e5bd1', '#e08a3c', '#3aa3a0']; for (let i = 0; i < n; i++) decal(g, 0.07, 0.26 + (i % 3) * 0.03, x + i * 0.085 * (ry ? 0 : 1), y, z + i * 0.085 * (ry ? 1 : 0), cols[i % cols.length], ry); };
const plant = (g, x, z, s = 1) => { cyl(g, 0.17 * s, 0.35 * s, x, 0.18 * s, z, '#b5653a'); for (let i = 0; i < 5; i++) ball3(g, 0.2 * s, x + Math.cos(i * 1.3) * 0.16 * s, 0.55 * s + i * 0.09 * s, z + Math.sin(i * 1.3) * 0.12 * s, i % 2 ? '#4f9a4a' : '#6cb35a'); };
const lampPost = (g, x, z, h = 3.4) => { cyl(g, 0.06, h, x, h / 2, z, '#3d4150', 8); ball3(g, 0.22, x, h + 0.1, z, '#ffe9a0', false); };
const cloud = (g, x, y, z, s = 1) => { for (const [dx, r] of [[-0.8, 0.6], [0, 0.85], [0.9, 0.6]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r * s, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); m.layers.set(1); m.position.set(x + dx * s, y, z); g.add(m); } };
const winDecor = (g, x, y, z, w, h, ry) => { decal(g, w + 0.2, h + 0.2, x, y, z, '#fff', ry); };
const ENRICH = {
  bus_inside(g) {
    flatY(g, 9.6, 0.5, 0, 0.03, 2.3, '#f2c14a', true); flatY(g, 9.6, 0.08, 0, 0.032, 1.9, '#e8e8e8', true);
    for (const x of [-3, 0, 3]) flatY(g, 1.6, 0.25, x, 3.57, 0.2, '#fffbe0');
    for (const sx of [-1, 1]) { decal(g, 1.0, 0.7, sx * 4.92, 2.9, -1.8, '#4a8fe0', -sx * Math.PI / 2); decal(g, 1.0, 0.7, sx * 4.92, 2.9, 2.0, '#e2504a', -sx * Math.PI / 2); }
    for (const x of [-3, 3]) { box(g, 0.6, 0.35, 0.06, x, 1.55, -3.35, '#2b2d42', false); decal(g, 0.46, 0.22, x, 1.55, -3.31, '#9fe0b8'); }
    box(g, 0.5, 0.9, 0.5, 4.5, 0.45, 3.0, '#8a93a8'); cyl(g, 0.045, 3.4, -4.6, 1.7, 3.0, '#c9ced9', 8);
  },
  street(g) {
    for (let i = -7; i <= 7; i += 2) flatY(g, 0.9, 0.3, i, 0.031, 1.0, '#f3efe0', true);
    for (let i = 0; i < 6; i++) { const bx = -7 + i * 2.8, bw = 2.2 + (i % 3) * 0.6; for (let r = 0; r < 3; r++) for (let c = 0; c < Math.floor(bw / 0.7); c++) decal(g, 0.38, 0.5, bx - bw / 2 + 0.45 + c * 0.7, 1.4 + r * 1.0, -3.39, (r + c + i) % 3 === 0 ? '#ffe9a0' : '#8fb4d8'); }
    decal(g, 1.2, 0.6, -5.6, 1.0, -3.38, '#e2504a'); decal(g, 2.0, 0.14, -5.6, 1.4, -3.37, '#fff');
    lampPost(g, 6.0, -1.8); lampPost(g, -6.4, -1.8); plant(g, -1.8, -1.8, 1.4); plant(g, 6.8, 0.2, 1.1);
    box(g, 0.5, 0.7, 0.4, 0.8, 0.35, -1.9, '#4f9a6a'); cloud(g, -5, 6, -14, 1.6); cloud(g, 6, 7.4, -14, 1.2);
  },
  park(g) {
    flatY(g, 18, 0.12, 0, 0.032, 0.1, '#c9b78a', true);
    for (let i = 0; i < 18; i++) ball3(g, 0.07, -7 + (i * 0.83) % 14, 0.08, -2 + ((i * 53) % 40) / 10 - (i % 2) * 0.5, ['#e2504a', '#f2c14a', '#fff', '#c07ad0'][i % 4], false);
    rug(g, 1.5, -4.5, -0.6, '#4f8fb8'); lampPost(g, -1.0, -2.6, 3.0); lampPost(g, 5.2, -1.2, 3.0);
    box(g, 0.14, 0.9, 0.14, 7.4, 0.45, 1.2, '#8a6a46'); box(g, 0.14, 0.9, 0.14, 7.4, 0.45, -0.6, '#8a6a46'); box(g, 0.06, 0.08, 1.8, 7.4, 0.8, 0.3, '#8a6a46');
    cloud(g, -5, 6.5, -16, 1.8); cloud(g, 5, 7.5, -16, 1.4); for (const [x, y] of [[-2, 5], [1.5, 4.4]]) { decal(g, 0.4, 0.04, x, y, -15.9, '#334'); }
    box(g, 0.5, 0.8, 0.5, 2.9, 0.4, -0.4, '#6a7fa0');
  },
  cafe(g) {
    flatY(g, 4.6, 0.12, 0, 0.032, 2.4, '#7a5a3a', true); rug(g, 1.1, 0.2, 0.2, '#d9a07a');
    for (const x of [-2.6, -0.8, 1.0, 2.8]) { cyl(g, 0.01, 1.0, x, 3.1, -0.6, '#2b2d42', 6, false); ball3(g, 0.22, x, 2.55, -0.6, '#ffd27a', false); }
    for (const [x, y] of [[-3.3, 2.1], [-1.6, 2.3], [0.6, 2.0], [2.4, 2.4]]) pic(g, x, y, -3.4, 0.7, 0.55, ['#9ec8e0', '#e8b88a', '#a8d0a0', '#d8a0b8'][Math.abs(x) % 4 | 0], '#fff4d8');
    box(g, 1.0, 0.45, 0.6, 4.2, 1.3, -1.6, '#cfd6e0'); cyl(g, 0.12, 0.3, 4.2, 1.7, -1.6, '#444', 10); for (let i = 0; i < 4; i++) cyl(g, 0.07, 0.1, 4.0 + i * 0.12, 1.14, 0.8, '#fff');
    plant(g, -4.3, -2.8, 1.5); plant(g, 4.4, 2.8, 1.2); box(g, 1.4, 0.7, 0.5, -3.4, 0.35, -3.0, '#6a4a32'); books(g, -3.8, 1.0, -2.74, 8);
  },
  bedroom(g) {
    flatY(g, 10, 0.08, 0, 3.58, 0, '#f6f3ee'); pic(g, -2.4, 2.4, -3.4, 0.9, 0.7, '#e6b8c8', '#fff'); pic(g, -3.7, 2.1, -3.4, 0.6, 0.8, '#a8c8e6', '#fff4d8'); pic(g, 0.4, 2.4, -3.4, 1.4, 0.7, '#cfe0b8', '#fff');
    box(g, 1.4, 2.4, 0.7, -4.2, 1.2, -2.6, '#c7a679'); decal(g, 0.04, 2.0, -3.5, 1.2, -2.22, '#8a6a46'); box(g, 2.0, 0.08, 0.8, -1.6, 0.74, -2.6, '#f3f0ea', false); box(g, 0.1, 0.74, 0.7, -2.5, 0.37, -2.6, '#8a6a46'); box(g, 0.1, 0.74, 0.7, -0.7, 0.37, -2.6, '#8a6a46'); box(g, 0.6, 0.04, 0.4, -1.6, 0.8, -2.6, '#2b2d42'); box(g, 0.6, 0.4, 0.04, -1.6, 1.0, -2.85, '#2b2d42');
    decal(g, 0.8, 2.0, -4.92, 1.9, 0.95, '#d9a0a0', Math.PI / 2); decal(g, 0.8, 2.0, -4.92, 1.9, -2.15, '#d9a0a0', Math.PI / 2);
    plant(g, 4.2, -1.0, 1.3); ball3(g, 0.3, 0.2, 0.9, -2.9, '#f4a0b0'); for (let i = 0; i < 6; i++) decal(g, 0.07, 0.24, 3.0 + i * 0.09, 1.7, -3.4, ['#d9534f', '#4a8fe0', '#f2c14a'][i % 3]);
    box(g, 1.3, 0.05, 0.3, 3.45, 1.55, -3.3, '#8a6a46', false);
  },
  living_room(g) {
    flatY(g, 11, 0.08, 0, 3.58, 0, '#fbf6ee'); box(g, 0.6, 0.3, 0.3, -1.2, 0.62, -0.6, '#f2c14a'); box(g, 0.6, 0.3, 0.3, 0.8, 0.62, -0.6, '#4a8fe0');
    box(g, 1.8, 0.4, 0.9, 0, 0.2, 1.7, '#7a5a3a'); cyl(g, 0.1, 0.12, -0.3, 0.46, 1.7, '#fff'); cyl(g, 0.12, 0.05, 0.4, 0.43, 1.7, '#c9884a');
    box(g, 1.4, 2.4, 0.45, 4.3, 1.2, -3.0, '#9a7248'); for (let r = 0; r < 4; r++) books(g, 3.8, 0.5 + r * 0.55, -2.76, 6);
    pic(g, -2.6, 2.2, -3.4, 1.1, 0.8, '#d9b8e0', '#fff'); pic(g, 2.6, 2.3, -3.4, 0.8, 1.0, '#e0c8a0', '#fff4d8'); pic(g, -4.0, 2.0, -3.4, 0.6, 0.6, '#a8d8c8', '#fff');
    decal(g, 0.9, 2.6, 4.92, 1.5, -0.4, '#e2c8a0', -Math.PI / 2); decal(g, 0.9, 2.6, 4.92, 1.5, 1.6, '#e2c8a0', -Math.PI / 2); plant(g, -4.5, 1.0, 1.5); plant(g, 4.4, 2.6, 1.2);
    cyl(g, 0.3, 0.02, 0.2, 3.0, -1.0, '#fff', 20, false); decal(g, 0.9, 0.9, -4.92, 1.9, -0.4, '#f6f3ea', Math.PI / 2);
  },
  office(g) {
    flatY(g, 9, 3.2, 0, 0.032, 0.8, '#7f8fb0', true);
    for (const x of [-4, -1.5, 1.5, 4]) flatY(g, 1.6, 0.25, x, 3.58, 0.2, '#ffffff');
    for (const x of [-3.2, -0.2, 2.8]) { box(g, 0.3, 0.02, 0.4, x - 0.7, 0.81, -1.6, '#fff', false); box(g, 0.28, 0.02, 0.2, x + 0.7, 0.81, -1.4, '#f2c14a', false); cyl(g, 0.06, 0.1, x + 0.5, 0.86, -1.7, '#d9534f', 10); }
    box(g, 0.5, 1.2, 0.5, 5.1, 0.6, -2.4, '#dfe6ee'); cyl(g, 0.22, 0.4, 5.1, 1.4, -2.4, '#8fc4e8'); box(g, 0.9, 0.9, 0.7, -5.0, 0.45, -2.6, '#cfd6e0'); box(g, 1.8, 1.8, 0.4, 3.0, 0.9, -3.0, '#b8a58a'); for (let r = 0; r < 3; r++) books(g, 2.4, 0.5 + r * 0.55, -2.76, 6);
    plant(g, -5.2, 0.6, 1.4); decal(g, 1.6, 1.0, -3.3, 2.0, -3.41, '#f6f3ea');
  },
  lab(g) {
    for (const x of [-4, -1.5, 1.5, 4]) flatY(g, 1.6, 0.25, x, 3.58, 0.2, '#ffffff');
    for (const x of [-4, -2, 2, 4]) { cyl(g, 0.22, 0.05, x, 0.52, -0.5, '#44506a'); cyl(g, 0.03, 0.5, x, 0.25, -0.5, '#666', 6); box(g, 0.35, 0.02, 0.2, x, 0.81, -1.1, '#d9e4f0', false); }
    for (const x of [-5.4, 5.4]) { box(g, 0.5, 2.0, 1.6, x, 1.0, -2.6, '#c9d8e8'); for (let r = 0; r < 4; r++) decal(g, 0.4, 0.28, x, 0.3 + r * 0.45, -1.78, ['#e2504a', '#4a8fe0', '#f2c14a', '#5cb85c'][r], 0); }
    decal(g, 1.8, 1.2, -1.2, 2.2, -3.9, '#cfe0f0'); decal(g, 1.8, 1.2, 1.4, 2.2, -3.9, '#f0e0c8'); decal(g, 2.4, 1.4, 0.1, 2.2, -3.91, '#fff');
    flatY(g, 6, 0.06, 0, 0.032, 1.0, '#f2c14a', true); plant(g, -5.4, 1.4, 1.4); plant(g, 5.4, 1.4, 1.4);
    pic(g, -4.0, 2.4, -3.9, 1.0, 0.7, '#cfe0b8', '#fff'); pic(g, 4.0, 2.4, -3.9, 1.0, 0.7, '#e0c8f0', '#fff');
  },
};

// ---------------- ek mekânlar (çeşitlilik) ----------------
const deskSet = (g, x, z, c = '#b8956a') => { box(g, 1.0, 0.06, 0.6, x, 0.72, z, c); box(g, 0.06, 0.72, 0.5, x - 0.45, 0.36, z, '#7b8798'); box(g, 0.06, 0.72, 0.5, x + 0.45, 0.36, z, '#7b8798'); box(g, 0.4, 0.05, 0.4, x, 0.45, z + 0.65, '#d9a05a'); box(g, 0.4, 0.4, 0.05, x, 0.68, z + 0.85, '#d9a05a'); };
const shelf = (g, x, z, w, h, rows, ry = 0) => { box(g, w, h, 0.4, x, h / 2, z, '#8a6a46'); for (let r = 0; r < rows; r++) books(g, x - w / 2 + 0.12, 0.35 + r * (h / rows), z + 0.205, Math.floor(w / 0.085) - 2); };
const NEWLOCS = {
  classroom(g, ctx) {
    room(g, { wall: '#f1ead2', side: '#e6dcc0', floor: '#b8956a', w: 11, d: 8 });
    for (const x of [-3.6, -1.2, 1.2, 3.6]) for (const z of [-1.8, 0.0]) deskSet(g, x, z - 0.8, '#c9a26a');
    box(g, 2.0, 0.8, 0.8, 0, 0.4, -3.1, '#8a6a46'); decal(g, 4.4, 1.3, 0, 2.2, -3.92, '#2f5a4a'); decal(g, 4.6, 0.08, 0, 1.5, -3.9, '#8a6a46');
    flatY(g, 8, 0.1, 0, 0.032, 2.2, '#d9b56a', true); pic(g, -4.2, 2.3, -3.92, 1.0, 0.8, '#f2c14a', '#fff'); pic(g, 4.2, 2.3, -3.92, 1.0, 0.8, '#7ab8e0', '#fff'); plant(g, -5.0, -3.0, 1.4);
    ctx.sky = skyline('#cfe5f5'); windowAt(g, ctx.sky, 5.45, 1.9, 0, 5.0, 1.6, -Math.PI / 2);
  },
  hospital(g) {
    room(g, { wall: '#e2f1ec', side: '#d4e8e1', floor: '#c9d8d4', w: 10, d: 7 });
    for (const x of [-3.5, -2.5, -1.5, -0.5]) { box(g, 0.8, 0.4, 0.7, x, 0.22, -1.8, '#4a8fb8'); box(g, 0.8, 0.55, 0.1, x, 0.65, -2.1, '#3a7aa0'); }
    box(g, 3.0, 1.0, 0.8, 3.0, 0.5, -2.8, '#f3f6f6'); box(g, 3.1, 0.08, 0.9, 3.0, 1.04, -2.8, '#9ab8b0');
    decal(g, 0.7, 0.7, 0, 2.4, -3.42, '#e2504a'); decal(g, 0.4, 0.14, 0, 2.4, -3.41, '#fff'); decal(g, 0.14, 0.4, 0, 2.4, -3.41, '#fff');
    plant(g, -4.5, -3.0, 1.5); plant(g, 4.4, 1.4, 1.2); flatY(g, 10, 0.15, 0, 0.032, 1.6, '#8fc4b8', true); for (const x of [-3, 3]) flatY(g, 1.6, 0.25, x, 3.58, 0.2, '#ffffff'); pic(g, -2.2, 2.2, -3.42, 1.0, 0.7, '#b8d8c8', '#fff');
  },
  station(g, ctx) {
    room(g, { wall: '#d8dfe8', side: '#cdd5df', floor: '#9aa3b0', w: 14, d: 8, noSides: true });
    flatY(g, 14, 0.3, 0, 0.034, 1.6, '#f2c14a', true); box(g, 14, 0.3, 2.2, 0, -0.15, 3.6, '#3a3d4a', false);
    for (const x of [-5, -1.7, 1.7, 5]) { box(g, 0.4, 3.4, 0.4, x, 1.7, -1.4, '#7b8798'); }
    box(g, 14, 0.4, 0.5, 0, 3.4, -1.4, '#5a6478'); for (const x of [-4, 0, 4]) { box(g, 1.6, 0.5, 0.06, x, 2.9, -1.2, '#2b2d42', false); decal(g, 1.3, 0.28, x, 2.9, -1.16, '#9fe0b8'); }
    for (const x of [-3, 3.2]) { box(g, 1.6, 0.1, 0.5, x, 0.5, -2.6, '#8a6a46'); box(g, 0.1, 0.5, 0.4, x - 0.7, 0.25, -2.6, '#555'); box(g, 0.1, 0.5, 0.4, x + 0.7, 0.25, -2.6, '#555'); }
    box(g, 10, 2.2, 1.2, 0, 1.1, -5.4, '#e8edf2'); for (const x of [-3.6, -1.2, 1.2, 3.6]) decal(g, 1.3, 1.0, x, 1.5, -4.79, '#9ec8e0'); decal(g, 10, 0.3, 0, 0.8, -4.78, '#e2504a');
  },
  elevator(g) {
    room(g, { wall: '#c6ccd6', side: '#bcc3cf', floor: '#7a8396', w: 3.6, d: 3.4, h: 3.2 });
    decal(g, 1.8, 1.8, 0, 1.4, -1.68, '#e8eef6'); decal(g, 0.4, 1.0, 1.4, 1.2, -1.68, '#3a3d4a'); for (let i = 0; i < 4; i++) decal(g, 0.12, 0.12, 1.4, 0.9 + i * 0.22, -1.67, i === 2 ? '#ffd24a' : '#e8e8e8');
    box(g, 3.6, 0.08, 0.1, 0, 1.0, -1.7, '#9aa3b5', false); decal(g, 0.9, 0.3, 0, 2.9, -1.68, '#2b2d42'); decal(g, 0.5, 0.18, 0, 2.9, -1.67, '#ff6a4a'); flatY(g, 1.6, 1.6, 0, 3.15, 0, '#fffbe0');
  },
  rooftop(g, ctx) {
    room(g, { wall: '#bcd8f0', floor: '#8b8f9a', open: true, noSides: true, w: 14, d: 8, h: 6 }); ctx.dome = '#b5d6f2';
    box(g, 14, 0.9, 0.3, 0, 0.45, -3.6, '#a6acb8'); box(g, 14, 0.12, 0.4, 0, 0.95, -3.6, '#c9ced9');
    ctx.sky = skyline('#a8d4f0', ['#8aa6c9', '#d98c6a', '#a9b7cf', '#c9a58a']); g.add(planeBasic(30, 7, ctx.sky, 0, 3.4, -9));
    cyl(g, 0.9, 1.6, 4.4, 0.8, -2.2, '#9a7a5a'); box(g, 1.4, 0.8, 0.9, -4.4, 0.4, -2.4, '#cfd6e0'); cyl(g, 0.3, 0.1, -4.4, 0.85, -2.4, '#8a93a8');
    for (let i = 0; i < 9; i++) { cyl(g, 0.01, 0.01, -4 + i, 3.1 - Math.sin(i * 0.7) * 0.15, -2.0, '#333', 4, false); ball3(g, 0.1, -4 + i, 3.0 - Math.sin(i * 0.7) * 0.15, -2.0, '#ffe08a', false); }
    cloud(g, -3, 6, -12, 1.6); cloud(g, 5, 7, -12, 1.2); plant(g, -1.0, -2.6, 1.3); rug(g, 1.6, 0.0, 0.8, '#c9a07a');
  },
  library(g) {
    room(g, { wall: '#e6d8c2', side: '#d9c9ae', floor: '#9a7a58', w: 11, d: 7 });
    for (const x of [-3.6, -1.2, 1.2, 3.6]) shelf(g, x, -3.0, 2.0, 2.6, 4);
    for (const x of [-2.2, 2.2]) { box(g, 2.0, 0.08, 0.9, x, 0.75, 0.2, '#b8956a'); for (const dx of [-0.8, 0.8]) box(g, 0.08, 0.75, 0.8, x + dx, 0.37, 0.2, '#7a5a3a'); cyl(g, 0.1, 0.4, x - 0.5, 0.97, 0.1, '#2e8a5a', 8); box(g, 0.5, 0.04, 0.35, x + 0.3, 0.82, 0.3, '#f6f3ea', false); }
    rug(g, 2.4, 0, 0.4, '#a86a5a'); plant(g, -5.0, 1.5, 1.4); flatY(g, 8, 0.1, 0, 3.58, 0, '#fff4d8'); pic(g, 0, 3.0, -3.42, 1.2, 0.5, '#d9b88a', '#fff');
  },
  restaurant(g, ctx) {
    room(g, { wall: '#e8cfc0', side: '#dcc0ae', floor: '#6e4a3a', w: 11, d: 7 });
    for (const [x, z] of [[-3.2, -0.4], [0, 0.6], [3.2, -0.4], [-1.6, -2.0], [1.8, -2.0]]) { cyl(g, 0.55, 0.06, x, 0.78, z, '#fff4e4'); cyl(g, 0.06, 0.78, x, 0.39, z, '#5a3a2a', 8); cyl(g, 0.18, 0.03, x - 0.2, 0.83, z + 0.1, '#fff'); cyl(g, 0.18, 0.03, x + 0.2, 0.83, z - 0.1, '#fff'); cyl(g, 0.05, 0.22, x, 0.95, z, '#e2504a', 8); }
    for (const x of [-3, 0, 3]) { cyl(g, 0.01, 1.0, x, 3.1, -0.4, '#2b2d42', 6, false); ball3(g, 0.24, x, 2.55, -0.4, '#ffb85a', false); }
    box(g, 4.0, 1.0, 0.7, 3.0, 0.5, -3.0, '#5a3a2a'); for (let i = 0; i < 6; i++) cyl(g, 0.05, 0.3, 1.8 + i * 0.4, 1.15, -3.0, ['#e2504a', '#2e8a5a', '#f2c14a'][i % 3], 8);
    decal(g, 2.2, 1.4, -3.4, 2.0, -3.42, '#c9d8a8'); pic(g, -1.0, 2.3, -3.42, 0.9, 0.7, '#e0a88a', '#fff'); rug(g, 1.4, -0.4, 0.8, '#a84a34'); plant(g, -4.8, -2.6, 1.4);
  },
  gym(g) {
    room(g, { wall: '#dfe3ea', side: '#d2d8e2', floor: '#4a505e', w: 12, d: 8 });
    for (const x of [-4, -2.2]) { box(g, 0.7, 0.9, 1.6, x, 0.45, -1.6, '#2b2d42'); box(g, 0.1, 1.2, 0.1, x, 1.5, -2.2, '#5a6478'); box(g, 0.6, 0.06, 0.4, x, 1.1, -1.9, '#3a3d4a'); }
    box(g, 2.4, 1.2, 0.4, 3.6, 0.6, -3.2, '#5a6478'); for (let i = 0; i < 5; i++) { cyl(g, 0.12 + i * 0.015, 0.2, 2.8 + i * 0.4, 1.3, -3.2, '#2b2d42', 10); }
    flatY(g, 5, 3, 0.5, 0.034, 0.4, '#3a8fb8', true); decal(g, 5.0, 1.8, 0, 1.6, -3.92, '#cfe0f0'); decal(g, 4.6, 0.2, 0, 3.0, -3.9, '#e2504a'); for (const x of [-4, 0, 4]) flatY(g, 1.6, 0.25, x, 3.58, 0.2, '#ffffff'); plant(g, 5.2, 1.6, 1.3);
  },
  market(g) {
    room(g, { wall: '#f4f0e0', side: '#eae4d0', floor: '#c9c4b8', w: 11, d: 7 });
    for (const x of [-3.2, 0, 3.2]) { box(g, 2.2, 1.7, 0.5, x, 0.85, -2.2, '#d9dee6'); for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) ball3(g, 0.09, x - 0.9 + i * 0.3, 0.3 + r * 0.42, -1.92, ['#e2504a', '#f2c14a', '#5cb85c', '#4a8fe0'][(i + r) % 4], false); }
    box(g, 0.9, 0.6, 0.6, 1.6, 0.5, 0.8, '#b8c0cc'); box(g, 0.9, 0.05, 0.6, 1.6, 0.85, 0.8, '#9aa3b5'); cyl(g, 0.04, 0.5, 1.2, 0.25, 0.5, '#9aa3b5', 6);
    box(g, 2.0, 0.9, 0.8, -4.2, 0.45, 1.6, '#6a8f6a'); for (let i = 0; i < 5; i++) ball3(g, 0.14, -4.8 + i * 0.3, 1.0, 1.6, ['#e2504a', '#f2a14a'][i % 2]); flatY(g, 8, 0.2, 0, 3.58, 0.2, '#fffbe0'); decal(g, 4, 0.5, 0, 2.9, -3.42, '#e2504a');
  },
  airport(g, ctx) {
    room(g, { wall: '#dbe6f0', side: '#cfdbe8', floor: '#b8c0cc', w: 13, d: 8 });
    ctx.sky = skyline('#a8d4f0', ['#cdd6e0', '#b8c4d8']); g.add(planeBasic(9, 3.2, ctx.sky, 0, 2.2, -3.8));
    box(g, 3.6, 0.6, 1.4, 0, 0.4, -5.0, '#e8edf2', false); decal(g, 2.6, 0.5, 0, 0.5, -4.29, '#e2504a');
    for (const x of [-4, -3, -2, 2, 3, 4]) { box(g, 0.8, 0.4, 0.7, x, 0.22, -2.2, '#4a5870'); box(g, 0.8, 0.5, 0.1, x, 0.65, -2.5, '#3a4860'); }
    for (const [x, z] of [[-1.4, 0.4], [1.6, 0.8]]) { box(g, 0.6, 0.9, 0.25, x, 0.5, z, '#d9534f'); box(g, 0.2, 0.05, 0.08, x, 1.05, z, '#333'); }
    box(g, 2.2, 0.5, 0.06, 3.8, 2.9, -3.4, '#2b2d42', false); decal(g, 1.9, 0.3, 3.8, 2.9, -3.36, '#9fe0b8'); for (const x of [-4, 0, 4]) flatY(g, 1.6, 0.25, x, 3.58, 0.2, '#ffffff'); plant(g, -5.4, -1.6, 1.4);
  },
  bakery(g) {
    room(g, { wall: '#f6e2c8', side: '#ecd4b4', floor: '#c9a47a', w: 9, d: 6.5 });
    box(g, 4.4, 1.0, 0.9, 0, 0.5, -1.6, '#f3ede0'); box(g, 4.5, 0.08, 1.0, 0, 1.04, -1.6, '#b88a5a'); decal(g, 4.2, 0.6, 0, 0.9, -1.14, '#cfe6f0');
    for (let i = 0; i < 9; i++) ball3(g, 0.13, -1.8 + i * 0.45, 0.82, -1.55, ['#c98a4a', '#e0a060', '#b8743a'][i % 3]);
    box(g, 4.0, 2.4, 0.4, 0, 1.2, -3.0, '#a0724a'); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) ball3(g, 0.13, -1.5 + i * 0.6, 0.6 + r * 0.7, -2.75, ['#d9a05a', '#c07a3a'][(i + r) % 2]);
    box(g, 1.0, 1.0, 0.6, -3.6, 0.5, -2.6, '#cfd6e0'); decal(g, 2.2, 0.5, 0, 2.7, -3.22, '#e2504a'); for (const x of [-2.6, 0, 2.6]) { cyl(g, 0.01, 1.0, x, 3.1, 0.0, '#2b2d42', 6, false); ball3(g, 0.22, x, 2.6, 0.0, '#ffd27a', false); } plant(g, 3.8, -2.4, 1.4); rug(g, 1.2, 0, 1.4, '#e0a07a');
  },
  meeting(g, ctx) {
    room(g, { wall: '#e4e8ee', side: '#d6dce6', floor: '#6a5a4a', w: 11, d: 7 });
    box(g, 5.2, 0.1, 1.8, 0, 0.76, -0.8, '#8a6a4a'); box(g, 0.2, 0.76, 1.4, -2.3, 0.38, -0.8, '#5a4a3a'); box(g, 0.2, 0.76, 1.4, 2.3, 0.38, -0.8, '#5a4a3a');
    for (const x of [-2.0, -0.7, 0.7, 2.0]) for (const z of [-2.0, 0.5]) { cyl(g, 0.28, 0.12, x, 0.5, z, '#2b2d42', 10); box(g, 0.45, 0.5, 0.08, x, 0.8, z + (z < 0 ? -0.25 : 0.25), '#2b2d42'); }
    ctx.sky = skyline('#cfe5f5'); windowAt(g, ctx.sky, 0, 1.9, -3.42, 5.6, 1.5, 0); for (let i = 0; i < 4; i++) cyl(g, 0.05, 0.12, -1.6 + i * 1.0, 0.86, -0.8, '#fff', 10); for (const x of [-4, 0, 4]) flatY(g, 1.6, 0.25, x, 3.58, 0.2, '#ffffff'); plant(g, -4.8, -2.8, 1.4);
  },
  balcony(g, ctx) {
    room(g, { wall: '#2a3050', floor: '#6a5a4a', open: true, noSides: true, w: 9, d: 6, h: 5 }); ctx.dome = '#202850';
    box(g, 9, 0.9, 0.12, 0, 0.45, -2.6, '#8a8fa0'); for (let i = -4; i <= 4; i++) box(g, 0.05, 0.9, 0.05, i, 0.45, -2.6, '#c9ced9');
    ctx.sky = skyline('#1c2448', ['#34406a', '#4a5588', '#2c3560']); g.add(planeBasic(26, 5, ctx.sky, 0, 2.6, -8));
    ball3(g, 0.7, 4, 5.5, -9, '#f4f0d0', false); for (let i = 0; i < 24; i++) decal(g, 0.06, 0.06, -11 + (i * 37) % 22, 4 + (i * 13) % 5, -8.5, '#fff4c0'); plant(g, -3.2, -2.0, 1.5); box(g, 0.8, 0.5, 0.8, 2.6, 0.25, -0.8, '#a0724a'); rug(g, 1.4, 0, 0.6, '#5a4a7a');
  },
};
Object.assign(LOCS, NEWLOCS);
const LOC_NAMES = Object.keys(LOCS);

// ---------------- kamera hazır ayarları ----------------
const CAMS = {
  wide: [0, 1.6, 6.2, 0, 1.5, -2, 46], left: [-3.4, 1.6, 5.6, 0.6, 1.4, -1.5, 46], right: [3.4, 1.6, 5.6, -0.6, 1.4, -1.5, 46],
  close: [0.5, 1.5, 5.0, 0.4, 1.25, 0.5, 40], low: [-1.6, 1.3, 5.4, 0.4, 1.3, -1, 46], over: [2.4, 1.8, 5.4, -0.4, 1.3, -1.5, 46],
  twoshot: [0, 1.5, 5.2, 0, 1.3, 0, 42],
};

// ---------------- nesneler ----------------
function glyphTex(ch, col) { return canvasTex(128, 128, (g) => { g.font = '900 110px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#2a1f33'; g.strokeText(ch, 64, 70); g.fillStyle = col; g.fillText(ch, 64, 70); }); }
function heartTex() { return canvasTex(128, 128, (g) => { g.fillStyle = '#e2504a'; g.strokeStyle = '#2a1f33'; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(10, 70, 24, 20, 64, 46); g.bezierCurveTo(104, 20, 118, 70, 64, 108); g.fill(); g.stroke(); }); }
function brainTex() { return canvasTex(256, 200, (g) => { g.fillStyle = '#f7b6c6'; g.strokeStyle = '#2a1f33'; g.lineWidth = 8; g.beginPath(); g.ellipse(128, 100, 100, 74, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(120,40,70,.5)'; g.lineWidth = 6; for (const [a, b, c, d] of [[50, 70, 110, 50], [140, 50, 200, 80], [60, 120, 120, 100], [150, 110, 200, 125], [128, 60, 128, 150]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, (b + d) / 2 - 20, c, d); g.stroke(); } }); }
const PROP_MAKERS = {
  ball: () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), lam('#ffc84a')); m.castShadow = true; return m; },
  bell: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10, 0, 6.29, 0, 1.9), lam('#ffc84a')); b.castShadow = true; g.add(b); const cl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), lam('#e2504a')); cl.position.set(0, -0.2, 0); g.add(cl); return g; },
  clock: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 24).rotateX(Math.PI / 2), lam('#fff'))); const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.02), lam('#e2504a')); h1.position.z = 0.05; const piv = new THREE.Group(); piv.add(h1); h1.position.y = 0.14; g.add(piv); g.userData.hand = piv; return g; },
  coins: () => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16), lam('#ffc84a')); c.position.y = i * 0.045; c.castShadow = true; g.add(c); } return g; },
  paper: () => new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.4), lam('#fffdf3')),
  cup: () => new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 12), lam('#fff')),
  bag: () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.14), lam('#c4503c')); m.castShadow = true; return m; },
  heart: () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: heartTex(), transparent: true, toneMapped: false })); m.layers.set(1); return m; },
  qmark: () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: glyphTex('?', '#8a63d2'), transparent: true, toneMapped: false })); m.layers.set(1); return m; },
  exclaim: () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: glyphTex('!', '#e2504a'), transparent: true, toneMapped: false })); m.layers.set(1); return m; },
  brain: () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), new THREE.MeshBasicMaterial({ map: brainTex(), transparent: true, toneMapped: false })); m.layers.set(1); return m; },
  fire: () => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(3, 1.4, 0.3) })); m.layers.set(1); return m; },
  smoke: () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12 + i * 0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#8a8a95', transparent: true, opacity: 0.55 })); s.layers.set(1); s.position.y = i * 0.2; g.add(s); } return g; },
  toast: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 16), lam('#fff'))); const t = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.3), lam('#3a2c27')); t.position.y = 0.05; g.add(t); return g; },
  door: () => { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 0.08), lam('#8d775f')); d.position.set(0.5, 1.1, 0); g.add(d); g.userData.leaf = g; return g; },
};
function makeRobot(c1, c2) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.4), lam(c1)); b.position.y = 0.75; b.castShadow = true; g.add(b);
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.42), lam(c1)); h.position.y = 1.35; h.castShadow = true; g.add(h);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: c2 })); e.position.set(sx * 0.12, 1.38, 0.22); g.add(e); const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), lam('#555d70')); l.position.set(sx * 0.18, 0.25, 0); g.add(l); const a = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), lam('#555d70')); a.position.set(sx * 0.4, 0.8, 0); g.add(a); }
  const an = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), lam('#555d70')); an.position.y = 1.7; g.add(an); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: c2 })); bl.position.y = 1.88; g.add(bl);
  return g;
}
// telefon
function makePhone() {
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.38, 0.025), lam('#2b2d42')));
  const tex = canvasTex(256, 512, () => {}); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.34), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = 0.014; scr.layers.set(1); grp.add(scr); grp.userData = { tex }; return grp;
}
function paintPhone(ph, st, t) {
  const { g } = ph.userData.tex.userData; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e6efe9'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#1f8f78'; g.fillRect(0, 0, 256, 60);
  g.textAlign = 'left'; g.textBaseline = 'middle';
  const bub = (txt, y, own, ticks) => {
    g.font = '800 22px sans-serif'; const lines = []; let cur = '';
    for (const w of String(txt).split(' ')) { const test = cur ? cur + ' ' + w : w; if (cur && g.measureText(test).width > 170) { lines.push(cur); cur = w; } else cur = test; } lines.push(cur);
    const bw = 200, bh = 24 + lines.length * 28, x = own ? 256 - bw - 10 : 10;
    g.fillStyle = own ? '#d9fdd3' : '#fff'; g.strokeStyle = '#2a1f33'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x, y, bw, bh, 14); g.fill(); g.stroke();
    g.fillStyle = '#2a1f33'; lines.forEach((l, i) => g.fillText(l, x + 14, y + 26 + i * 28));
    if (ticks && ticks !== 'none') { g.strokeStyle = ticks === 'blue' ? '#2f8cf0' : '#aeb4c2'; g.lineWidth = 3.5; g.lineCap = 'round'; g.lineJoin = 'round'; for (const dx of [0, 10]) { g.beginPath(); g.moveTo(x + bw - 40 + dx, y + bh - 14); g.lineTo(x + bw - 35 + dx, y + bh - 8); g.lineTo(x + bw - 25 + dx, y + bh - 21); g.stroke(); } }
    return bh;
  };
  let y = 80; if (st.msg) y += bub(st.msg, y, true, st.ticks) + 14; if (st.reply) y += bub(st.reply, y, false) + 14;
  if (st.typing) { g.fillStyle = '#eef0f5'; g.strokeStyle = '#2a1f33'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(10, y, 80, 36, 18); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = '#aeb4c2'; g.beginPath(); g.arc(30 + i * 20, y + 18 - Math.abs(Math.sin(t * 5 + i * 0.8)) * 6, 5, 0, 7); g.fill(); } }
  if (st.time) { g.fillStyle = '#5d6475'; g.font = '900 34px sans-serif'; g.textAlign = 'center'; g.fillText(st.time, 128, 470); }
  ph.userData.tex.needsUpdate = true;
}

// ---------------- ana sahne ----------------
const GEST = { wave: 1.6, point: 2, chest: 2.2, head: 2.2, shrug: 1.2, clap: 1.8, laugh: 2, sweat: 2.5, nod: 1.2, shake: 1.2, jump: 0.7 };

export function createStage(ctx, ch, board, cast) {
  const { scene } = ctx;
  const root = new THREE.Group(); scene.add(root);
  const locs = {}, skyOf = {}, anims = {};
  LOC_NAMES.forEach((n, i) => {
    const g = new THREE.Group(); g.position.set(i * 60, 0, 0);
    const c = {}; LOCS[n](g, c); if (ENRICH[n]) ENRICH[n](g, c); skyOf[n] = c.sky; if (c.anim) anims[n] = c.anim;
    g.add(new THREE.HemisphereLight('#fff2e0', '#c9bcb0', 3.4));
    const key = new THREE.SpotLight('#ffe7b8', 9, 30, Math.PI / 2.4, 0.5, 1); key.position.set(1.8, 4.4, 4.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04; key.shadow.radius = 3; g.add(key); key.target.position.set(0, 1, 0); g.add(key.target);
    const fill = new THREE.PointLight('#cfe0ff', 2.4, 16, 1); fill.position.set(-2.5, 2.8, 2.0); g.add(fill);
    { const out = ['street', 'park', 'ferry', 'rooftop', 'balcony', 'station'].includes(n);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(45, 24, 16), new THREE.MeshBasicMaterial({ color: c.dome || (out ? '#bcd8f0' : '#efe6d8'), side: THREE.BackSide, toneMapped: false })); dome.layers.set(1); dome.position.set(0, 0, 0); g.add(dome);
      if (out) { const gr = new THREE.Mesh(new THREE.CircleGeometry(44, 40), new THREE.MeshBasicMaterial({ color: n === 'park' ? '#6fae5a' : n === 'ferry' ? '#5c93b8' : n === 'rooftop' ? '#8b8f9a' : n === 'balcony' ? '#6a5a4a' : n === 'station' ? '#3a3d4a' : '#6e7480', toneMapped: false })); gr.layers.set(1); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.02; g.add(gr); } }
    g.visible = false; root.add(g); locs[n] = { g, key, x: i * 60 };
  });
  const toons = { mascot: new Toon(MASCOT_LOOK, scene) };
  for (const [k, look] of Object.entries(cast.looks)) toons[k] = new Toon(look, scene);
  const arms = {}, armsR = {}; for (const k of Object.keys(toons)) { arms[k] = new Arm3D(scene, toons[k]); armsR[k] = new Arm3D(scene, toons[k]); }
  const bots = {}; for (const [k, [c1, c2]] of Object.entries(cast.bots)) { bots[k] = makeRobot(c1, c2); bots[k].visible = false; scene.add(bots[k]); }
  const phone = makePhone(); phone.visible = false; scene.add(phone);
  const makeHand = () => {
    const grp = new THREE.Group(); const W = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), K = new THREE.MeshBasicMaterial({ color: '#1a1220', side: THREE.BackSide, toneMapped: false });
    const part = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => { const a = new THREE.Mesh(geo, W), b = new THREE.Mesh(geo, K); [a, b].forEach((m) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.layers.set(1); }); b.scale.setScalar(1.18); grp.add(b); grp.add(a); };
    part(new THREE.SphereGeometry(0.034, 14, 10).scale(1, 1.15, 0.7), 0, 0, 0);
    for (let i = 0; i < 4; i++) part(new THREE.CapsuleGeometry(0.0085, 0.036, 4, 8), 0.034, 0.03 - i * 0.019, 0.006, 0, 0, Math.PI / 2);
    part(new THREE.CapsuleGeometry(0.0095, 0.034, 4, 8), 0.016, 0.034, 0.02, 0, 0, -0.5);
    grp.visible = false; scene.add(grp); return grp;
  };
  const gloves = [makeHand(), makeHand()];
  const limbs = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 8), new THREE.MeshBasicMaterial({ color: '#2a1a2c' })); m.layers.set(1); m.visible = false; scene.add(m); return m; });

  const props = {}; // havuz
  const getProp = (name, idx) => { const k = name + idx; if (!props[k]) { const m = PROP_MAKERS[name](); m.visible = false; scene.add(m); props[k] = m; } return props[k]; };

  // çekimleri zamanla (v2: mutlak a/b ve cams dizisi; v1: cümle başına eşit bölünen çekimler)
  const explicit = Array.isArray(board) && board.length && board[0].a !== undefined;
  const shots = [];
  if (explicit) { for (const sh of board) if (sh.b > ch.start && sh.a < ch.end) shots.push({ ...sh }); }
  else {
    for (const s of board.filter((x) => x.end > ch.start && x.start < ch.end)) {
      const n = s.shots.length;
      s.shots.forEach((sh, i) => { shots.push({ ...sh, a: s.start + (s.end - s.start) * i / n, b: s.start + (s.end - s.start) * (i + 1) / n, sent: s.i }); });
    }
  }
  shots.sort((p, q) => p.a - q.a);
  if (shots.length) { shots[0].a = ch.start; shots[shots.length - 1].b = ch.end + 5; for (let i = 1; i < shots.length; i++) shots[i].a = shots[i - 1].b; }
  const keys = [];
  shots.forEach((s, si) => {
    const cams = s.cams || [s.cam];
    const loc = locs[s.loc] || locs.street, o = loc.x, seg = (s.b - s.a) / cams.length;
    cams.forEach((cn, j) => {
      let c = CAMS[cn] || CAMS.wide;
      if (cn === 'phone' && false) { const h = (s.cast || []).find((x) => (s.events || []).some((e) => e.who === x.id && e.act === 'phone')); const hx = h ? h.x : 0, hz = h ? h.z : 0.5; c = [hx + 0.6, 1.5, hz + 2.8, hx + 0.1, 1.45, hz + 0.2, 34]; }
      const first = si === 0 && j === 0;
      { const kf = camForFormat({ t: s.a + seg * j - ch.start, pos: [c[0], c[1], c[2]], look: [c[3], c[4], c[5]], fov: c[6], move: first ? undefined : (j === 0 ? 'cut' : 'glide'), dur: seg, creep: 0, drift: 0 }, ctx, { chestY: ctx.shortCam?.chestY ?? 1.05, shortDistanceScale: ctx.shortCam?.dist }); kf.pos = [kf.pos[0] + o, kf.pos[1], kf.pos[2]]; kf.look = [kf.look[0] + o, kf.look[1], kf.look[2]]; keys.push(kf); }
    });
  });
  // süreklilik: aynı mekândaki ardışık çekimlerde oyuncular ışınlanmaz (kısa yürüme ile gelir), telefon taşınır
  { let prev = null;
    for (const sh of shots) {
      const init = {}, evs0 = (sh.events || []).slice().sort((p, q) => (p.t || 0) - (q.t || 0));
      for (const c of sh.cast || []) {
        const pc = prev && prev.loc === sh.loc ? prev.state[c.id] : null;
        const i = { x: c.x ?? 0, z: c.z ?? 0.5, glide: 0, from: null, phone: false, ps: {} };
        if (pc) { i.from = [pc.x, pc.z]; i.glide = (Math.abs(pc.x - i.x) + Math.abs(pc.z - i.z)) > 0.15 ? 1 : 0; i.phone = pc.phone; i.ps = pc.ps; }
        else if (prev && prev.loc === sh.loc && c.id !== 'mascot' && !String(c.id).startsWith('bot')) { i.from = [i.x >= 0 ? 6 : -6, i.z]; i.glide = 1; }
        init[c.id] = i;
      }
      const state = {};
      for (const c of sh.cast || []) {
        const i = init[c.id]; let x = i.x, z = i.z, phone = i.phone, ps = { ...i.ps };
        for (const ev of evs0) { if (ev.who !== c.id) continue; if (ev.act === 'walk') { x = ev.x ?? x; z = ev.z ?? z; } if (ev.act === 'phone') { phone = true; ps = { ...ps, ...ev }; } if (ev.act === 'phone_off') phone = false; }
        state[c.id] = { x, z, phone, ps };
      }
      sh.init = init; prev = { loc: sh.loc, state };
    } }
  const camPath = new CamPath(keys, { fps: ctx.fps || 30 });
  const scale = charScaleForFormat(1.0, ctx);

  function dispose() {
    for (const k of Object.keys(toons)) {
      const m = toons[k];
      for (const obj of [m.mesh, m.shadow, m.caster]) { if (!obj) continue; if (obj.geometry) obj.geometry.dispose(); if (obj.material) { if (obj.material.map) obj.material.map.dispose(); obj.material.dispose(); } scene.remove(obj); }
      if (Array.isArray(scene.userData.shadowOnly)) scene.userData.shadowOnly = scene.userData.shadowOnly.filter((c) => c !== m.caster);
      scene.remove(arms[k].tube); scene.remove(arms[k].dot);
    }
    for (const r of Object.values(bots)) scene.remove(r);
    for (const p of Object.values(props)) scene.remove(p);
    scene.remove(phone);
    root.traverse((x) => { if (x.geometry) x.geometry.dispose(); const ms = Array.isArray(x.material) ? x.material : [x.material]; for (const m of ms) { if (m) { if (m.map) m.map.dispose(); m.dispose(); } } });
    scene.remove(root);
  }

  function frame(tLocal) {
    const T = tLocal + ch.start;
    let si = 0; for (let i = 0; i < shots.length; i++) if (T >= shots[i].a) si = i;
    const s = shots[si]; const ts = T - s.a;
    camPath.apply(ctx.cam, tLocal);
    const cam = ctx.cam;
    const tG = (ctx.chapter !== null && ctx.chapter !== undefined) ? tLocal : T;
    const talking = flap(ctx.env, tG);
    const loc = locs[s.loc] || locs.street, ox = loc.x;
    for (const [n, l] of Object.entries(locs)) l.g.visible = n === s.loc || (!locs[s.loc] && n === 'street');
    const sky = skyOf[s.loc]; if (sky) sky.offset.x = (T * 0.12) % 1;
    if (anims[s.loc]) anims[s.loc](T);
    if (s.loc === 'bus_inside') { cam.position.x += Math.sin(T * 1.7) * 0.025; cam.rotateZ(Math.sin(T * 1.3) * 0.004); }
    for (const k of Object.keys(toons)) { toons[k].hide(); arms[k].hide(); armsR[k].hide(); }
    for (const r of Object.values(bots)) r.visible = false;
    phone.visible = false; for (const p of Object.values(props)) p.visible = false;
    const used = {};
    let phoneHolder = null, phoneState = null;
    const cur = {}; // karakter anlık konumları (throw için)
    const evs = (s.events || []).slice().sort((p, q) => (p.t || 0) - (q.t || 0));
    for (const c of s.cast || []) {
      const id = c.id; const I = (s.init && s.init[id]) || { x: c.x ?? 0, z: c.z ?? 0.5, glide: 0, phone: false, ps: {} };
      let x = I.x, z = I.z, e = c.e || 'neutral', flip = !!c.flip;
      let arms2 = {}, extra = { bob: 0, dx: 0, y: 0, sweat: 0, laugh: 0, lean: 0, scaleY: 1 };
      let hasPhone = I.phone, ps = { ...I.ps };
      if (I.glide && I.from) { const k = sm(ts / 0.8); x = I.from[0] + (I.x - I.from[0]) * k; z = I.from[1] + (I.z - I.from[1]) * k; if (k < 1) { extra.bob = Math.abs(Math.sin(ts * 9)) * -7; flip = I.x < I.from[0]; } }
      for (const ev of evs) {
        if (ev.who !== id) continue; const te = ts - (ev.t || 0); if (te < 0) continue;
        switch (ev.act) {
          case 'walk': { const k = sm(te / (ev.dur || 1.5)); x = I.x + ((ev.x ?? I.x) - I.x) * k; z = I.z + ((ev.z ?? I.z) - I.z) * k; if (k < 1) { extra.bob = Math.abs(Math.sin(te * 9)) * -7; } if (ev.x != null && ev.x < I.x) flip = true; else if (ev.x != null && ev.x > I.x) flip = false; break; }
          case 'expr': e = ev.e || e; break;
          case 'phone': hasPhone = true; ps = { ...ps, ...ev }; break;
          case 'phone_off': hasPhone = false; break;
          case 'sit': extra.scaleY = 0.78; extra.y = 0.2; break;
          case 'stand': extra.scaleY = 1; extra.y = 0; break;
          default: if (GEST[ev.act] && te < GEST[ev.act]) {
            const w = Math.sin(te * 9);
            if (ev.act === 'wave') arms2.R = [150 + w * 18, -18]; if (ev.act === 'point') { const d = ev.dir ?? 1; if (d >= 0) arms2.R = [118, -8]; else arms2.L = [118, -8]; if (d === 0) { arms2.R = [118, -8]; } }
            if (ev.act === 'chest') { arms2.L = [92, 10]; arms2.R = [92, 10]; }
            if (ev.act === 'head') { arms2.L = [152, 28]; arms2.R = [152, 28]; e = 'worried'; extra.dx = Math.sin(te * 22) * 0.02; }
            if (ev.act === 'shrug') { arms2.L = [60, 60]; arms2.R = [60, 60]; extra.bob = -6; }
            if (ev.act === 'clap') { const sp = 70 + Math.abs(w) * 20; arms2.L = [sp, 4]; arms2.R = [sp, 4]; }
            if (ev.act === 'laugh') { e = 'laugh'; extra.laugh = 0.9; extra.bob = Math.abs(Math.sin(te * 13)) * -10; }
            if (ev.act === 'sweat') extra.sweat = 1;
            if (ev.act === 'nod') extra.bob = Math.sin(te * 9) * 7;
            if (ev.act === 'shake') extra.dx = Math.sin(te * 24) * 0.035;
            if (ev.act === 'jump') extra.y = Math.sin(clamp(te / 0.7, 0, 1) * Math.PI) * 0.45;
          }
          if (ev.act === 'throw' && te < (ev.dur || 0.9) + 0.3) arms2.R = [150, -12];
        }
      }
      if (c.sit) { extra.scaleY = 0.78; extra.y = 0.2; }
      cur[id] = [x + ox, z];
      const wx = x + ox + extra.dx;
      if (bots[id]) { const r = bots[id]; r.visible = true; r.position.set(wx, extra.y, z); r.rotation.y = Math.atan2(cam.position.x - wx, cam.position.z - z); r.scale.setScalar(1 + (e === 'surprised' ? 0.05 : 0)); r.position.y += Math.abs(Math.sin(T * 2 + x)) * 0.02; continue; }
      const Tn = toons[id]; if (!Tn) continue;
      Tn.show();
      Tn.place(wx, extra.y, z, cam, [1, 1, 1], scale, 0, 0, extra.scaleY);
      const holds = hasPhone;
      let lookDir = flip ? -0.35 : 0.35;
      { let best = null, bd = 1e9; for (const o2 of s.cast || []) { if (o2.id === id) continue; const p2 = cur[o2.id] || [o2.x + ox, o2.z]; const d2 = Math.abs(p2[0] - (x + ox)); if (d2 < bd) { bd = d2; best = p2; } } if (best && !I.glide && !(extra.bob)) lookDir = best[0] > x + ox ? 0.35 : -0.35; }
      const ph = id.length * 1.7 + x;
      extra.bob += Math.sin(T * 1.8 + ph) * 2.5;
      Tn.draw({
        mouth: id === 'mascot' ? talking : 0, blink: blinkAt(T, 7 + id.length * 5 + Math.round(x * 3), []), expr: id === 'mascot' && e === 'neutral' ? 'smile' : e,
        look: lookDir, lookY: 0, flip: false, tilt: Math.sin(T * 0.9 + ph) * 1.6, armL: arms2.L || [14, 8], armR: arms2.R || [14, 8], noArmR: holds, noArmL: holds,
        lean: extra.lean, bob: extra.bob, sweat: extra.sweat, laughMarks: extra.laugh, lit: 1, shade: '#d6d0e4',
      });
      Tn.castFrom(loc.key.position.clone().add(V(ox, 0, 0)));
      if (holds) { phoneHolder = Tn; phoneState = ps; phoneState.who = id; }
    }
    const camName = (s.cams || [s.cam])[Math.min((s.cams || [s.cam]).length - 1, Math.floor((T - s.a) / ((s.b - s.a) / (s.cams || [s.cam]).length)))];
    gloves.forEach((m) => { m.visible = false; }); limbs.forEach((m) => { m.visible = false; });
    if (phoneHolder) {
      const Th = phoneHolder, id2 = phoneState.who;
      if (camName === 'pov') {
        // birinci şahıs: kamera kahramanın gözünde, telefon ekranı bize dönük, iki el + kol aşağıdan girer
        Th.hide(); arms[id2].hide(); armsR[id2].hide();
        const hp = Th.mesh.position, f = V(0.12, -0.2, -1).normalize();
        cam.position.set(hp.x, 1.5, hp.z - 0.1); cam.lookAt(cam.position.clone().add(f)); cam.fov = 40; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        const right = V(1, 0, 0), dn = V(0, -1, 0), tapb = 0;
        const pc = cam.position.clone().addScaledVector(f, 0.7).addScaledVector(dn, 0.16);
        phone.visible = true; phone.position.copy(pc); phone.lookAt(cam.position); phone.scale.setScalar(0.8); paintPhone(phone, phoneState, ts);
        const hL = pc.clone().addScaledVector(right, -0.085).addScaledVector(dn, 0.03), hR = pc.clone().addScaledVector(right, 0.085).addScaledVector(dn, 0.03 + tapb * 3);
        const eL = cam.position.clone().addScaledVector(f, 0.3).addScaledVector(right, -0.34).addScaledVector(dn, 0.42), eR = cam.position.clone().addScaledVector(f, 0.3).addScaledVector(right, 0.34).addScaledVector(dn, 0.42);
        [[hL, eL, 1], [hR, eR, -1]].forEach(([h, e, sx], i) => { const gl = gloves[i]; gl.visible = true; gl.position.copy(h).addScaledVector(f, -0.02); gl.quaternion.copy(cam.quaternion); gl.scale.set(sx, 1, 1); limbs[i].visible = true; const hh = h.clone().addScaledVector(dn, 0.03), mid = hh.clone().lerp(e, 0.5), len = hh.distanceTo(e); limbs[i].position.copy(mid); limbs[i].scale.set(1, len, 1); limbs[i].quaternion.setFromUnitVectors(V(0, 1, 0), e.clone().sub(hh).normalize()); });
      } else {
        // üçüncü şahıs: telefon karakterin yüzüne doğru tutulur (ekran ona bakar, biz arkasını görürüz), iki el telefonda
        const H = Th.toWorld(0, 215, 0.05), F = Th.toWorld(0, 560, 0.25).add(V(0, 0.04, 0));
        phone.visible = true; phone.position.copy(F); phone.lookAt(H); phone.scale.setScalar(1.0); phone.rotateX(-0.25); paintPhone(phone, phoneState, ts);
        const fw = H.clone().sub(F).setY(0).normalize(), rt = V(0, 1, 0).cross(fw).normalize().multiplyScalar(-1);
        const hL = F.clone().addScaledVector(rt, -0.1).add(V(0, -0.05, 0)), hR = F.clone().addScaledVector(rt, 0.1).add(V(0, -0.05, 0));
        arms[id2].set(-1, hL, { sag: 0.05 });
        gloves.forEach((gl, i) => { gl.visible = true; gl.position.copy(i ? hR : hL); gl.quaternion.copy(cam.quaternion); gl.scale.set(i ? -1 : 1, 1, 1); });
        armsR[id2].set(1, hR, { sag: 0.05 });
      }
    }
    // nesneler ve top
    for (const ev of evs) {
      const te = ts - (ev.t || 0); if (te < 0) continue;
      if (ev.act === 'prop' && PROP_MAKERS[ev.name]) {
        const dur = ev.dur || 2; if (te > dur) continue;
        const n = used[ev.name] = (used[ev.name] || 0) + 1; const m = getProp(ev.name, n);
        m.visible = true; const p = V((ev.x || 0) + ox, ev.y ?? 1, ev.z || 0);
        const pop = Math.min(1, te / 0.25), out = Math.min(1, (dur - te) / 0.25); const gl = ['heart', 'qmark', 'exclaim'].includes(ev.name) ? 0.6 : 1; m.scale.setScalar(Math.max(0.01, Math.min(pop, out)) * (ev.s || 1) * gl);
        if (ev.name === 'bell') { m.rotation.z = Math.sin(te * 28) * 0.25; }
        if (ev.name === 'heart') { m.scale.multiplyScalar(1 + 0.15 * Math.sin(te * 12)); m.lookAt(cam.position); p.y += 0.15; }
        if (ev.name === 'qmark' || ev.name === 'exclaim' || ev.name === 'brain') { m.lookAt(cam.position); p.y += Math.sin(te * 3) * 0.04; }
        if (ev.name === 'clock') { m.lookAt(cam.position); m.userData.hand.rotation.z = -te * 3; }
        if (ev.name === 'fire') { m.scale.y *= 1 + 0.18 * Math.sin(te * 20); }
        if (ev.name === 'smoke') { m.position.y = 0; m.children.forEach((c, i) => { c.position.y = ((te * 0.5 + i * 0.25) % 1) * 1.0; c.material.opacity = 0.55 * (1 - ((te * 0.5 + i * 0.25) % 1)); }); }
        if (ev.name === 'door') { m.rotation.y = -sm(te / 1.0) * 1.6; m.lookAt(cam.position.x, p.y, cam.position.z); m.rotation.y -= sm(te / 1.0) * 1.2; }
        m.position.copy(p);
      }
      if (ev.act === 'throw') {
        const dur = ev.dur || 0.9; if (te > dur + 0.1) continue;
        const a = cur[ev.who], b = cur[ev.to]; if (!a || !b) continue;
        const n = used.ball = (used.ball || 0) + 1; const m = getProp('ball', n + 5);
        const k = clamp(te / dur, 0, 1); m.visible = true; m.scale.setScalar(1);
        m.position.set(a[0] + (b[0] - a[0]) * k, 1.3 + Math.sin(k * Math.PI) * 0.5, a[1] + (b[1] - a[1]) * k + 0.25);
      }
    }
    let whipBlur = 0;
    { // mekân geçişi: reels'taki düz yatay whip-pan + hareket bulanıklığı (dönme yok)
      const TW = 0.24, nx = shots[si + 1], pv = shots[si - 1];
      let k = 0, sgn = 1;
      if (pv && pv.loc !== s.loc && (T - s.a) < TW) { k = 1 - (T - s.a) / TW; sgn = -1; }
      else if (nx && nx.loc !== s.loc && (nx.a - T) < TW) { k = 1 - (nx.a - T) / TW; sgn = 1; }
      if (k > 0) { cam.rotateY(sgn * (k * k) * 0.95); cam.updateMatrixWorld(true); whipBlur = 24; }
    }
    return { focus: 5.2, coc: 0, sat: 1.06, lift: [0.07, 0.065, 0.08], tint: [1, 1, 1], bloom: 0.2, vignette: 0.16, captions: true, blur: whipBlur || undefined };
  }
  return { frame, dispose, shots };
}
