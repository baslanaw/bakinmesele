// lib.js — Görüldü v2 premium mekân kütüphanesi (Kehanet seviyesi detay: dokulu zemin/duvar, süpürgelik, pervaz,
// çerçeveli pencere/perde, lamba, raflar, bitkiler). Kurallar: ince/örtüşen geometri yok, tüm parçalar >= 3 cm kalın, coplanar yok.
import * as THREE from 'three';

export const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
export const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const R = (a, b) => a + Math.random() * (b - a);

export function tex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  t.userData = { c, g }; return t;
}
// seeded rng so textures are identical across runs
function mulberry(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- dokular ----
export function woodTex(base = '#b98b5e', line = '#8e6540', rep = [5, 3]) {
  return tex(512, 512, (g, w, h) => { const r = mulberry(7); const n = 8; for (let i = 0; i < n; i++) { const y = i * h / n; g.fillStyle = base; g.fillRect(0, y, w, h / n); g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.07})`; g.fillRect(0, y, w, h / n); for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(90,50,20,${0.05 + r() * 0.08})`; g.fillRect(r() * w, y + r() * h / n, 40 + r() * 140, 2); } g.fillStyle = line; g.fillRect(0, y, w, 3); const j = r() * w; g.fillRect(j, y, 3, h / n); } }, rep);
}
export function tileTex(a = '#e9eef0', b = '#cfd9dd', rep = [8, 4], n = 4) {
  return tex(256, 256, (g, w, h) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = 'rgba(60,70,80,.35)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } }, rep);
}
export function stripeTex(a, b, rep = [10, 1], vertical = true) {
  return tex(128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; if (vertical) { g.fillRect(0, 0, w / 4, h); } else g.fillRect(0, 0, w, h / 4); }, rep);
}
export function plasterTex(base = '#e8dccb', rep = [4, 2]) {
  return tex(256, 256, (g, w, h) => { const r = mulberry(11); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() < .6 ? '255,255,255' : '120,100,80'},${0.015 + r() * 0.025})`; g.beginPath(); g.arc(r() * w, r() * h, 14 + r() * 30, 0, 7); g.fill(); } }, rep);
}
export function carpetTex(a = '#7a3e48', b = '#8d4c57', rep = [6, 3]) {
  return tex(128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); const r = mulberry(3); for (let i = 0; i < 700; i++) { g.fillStyle = r() < .5 ? b : 'rgba(0,0,0,.12)'; g.fillRect(r() * w, r() * h, 3, 3); } }, rep);
}
// pencere gökyüzü: kind = day | night | rain | dusk
export function skyTex(kind = 'day', w = 512, h = 384) {
  return tex(w, h, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    const P = { day: ['#8fcdf2', '#e6f4ff'], night: ['#10163a', '#2b3a78'], rain: ['#7f93a8', '#c3ccd6'], dusk: ['#f08a5d', '#ffd8a0'] }[kind] || ['#8fcdf2', '#e6f4ff'];
    gr.addColorStop(0, P[0]); gr.addColorStop(1, P[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = mulberry(kind.length * 17);
    if (kind === 'night') for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,230,${0.4 + r() * 0.6})`; g.fillRect(r() * w, r() * h * 0.6, 2, 2); }
    // şehir silueti
    let x = -10; while (x < w) { const bw = 40 + r() * 60, bh = 70 + r() * 150; g.fillStyle = kind === 'night' ? '#0b1030' : kind === 'dusk' ? '#6c4a5e' : kind === 'rain' ? '#7a8798' : '#a6b9d3'; g.fillRect(x, h - bh, bw, bh); if (kind === 'night' || kind === 'dusk') { g.fillStyle = 'rgba(255,224,140,.9)'; for (let yy = h - bh + 10; yy < h - 14; yy += 24) for (let xx = x + 8; xx < x + bw - 12; xx += 18) if (r() < .45) g.fillRect(xx, yy, 8, 12); } x += bw + 4; }
    if (kind === 'rain') { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; for (let i = 0; i < 160; i++) { const xx = r() * w, yy = r() * h; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - 6, yy + 28); g.stroke(); } }
  });
}
export function artTex(kind = 0) {
  const P = [['#e8a15c', '#3b6ea5', '#f4e3c1'], ['#d46a6a', '#f2d16b', '#2f5d62'], ['#6aa57a', '#f4efe3', '#3a2a50'], ['#8a63d2', '#f6c85f', '#2b3a55']][kind % 4];
  return tex(256, 192, (g, w, h) => { g.fillStyle = P[2]; g.fillRect(0, 0, w, h); g.fillStyle = P[0]; g.beginPath(); g.arc(w * .3, h * .45, h * .32, 0, 7); g.fill(); g.fillStyle = P[1]; g.fillRect(w * .5, h * .25, w * .38, h * .5); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h * .78, w, h * .22); });
}

// ---- temel kutu/silindir ----
export function B(g, w, h, d, x, y, z, col, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.mat || (o.map ? lam('#ffffff', { map: o.map }) : lam(col)));
  m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; g.add(m); return m;
}
export function C(g, r, h, x, y, z, col, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg || 16), o.mat || lam(col)); m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true;
  if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; g.add(m); return m;
}
export function S(g, r, x, y, z, col, o = {}) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), o.mat || lam(col)); m.position.set(x, y, z); if (o.sy) m.scale.y = o.sy; m.castShadow = o.cast !== false; g.add(m); return m; }
export function glow(g, r, x, y, z, rgb = [3, 2.3, 1.2]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...rgb), toneMapped: false })); m.layers.set(1); m.position.set(x, y, z); g.add(m); return m; }
export function plane(g, w, h, x, y, z, mat, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.layer1) m.layers.set(1); g.add(m); return m; }
export function flat(g, w, d, x, y, z, col, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), o.map ? new THREE.MeshBasicMaterial({ map: o.map, toneMapped: false }) : basic(col)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.layers.set(1); g.add(m); return m; }

// ---- kabuk: arka duvar + zemin + tavan, süpürgelik, kuşak (dado) ve alt şerit; kamera -z'ye bakar ----
export function shell(g, o) {
  const w0 = o.w || 16, d = o.d || 9, h = o.h || 4.2, el = o.extL || 0, er = o.extR || 0, w = w0 + el + er, cx = (er - el) / 2;
  const rep = (t) => { if (t && (el || er)) { t = t.clone(); t.needsUpdate = true; t.repeat.x = t.repeat.x * w / w0; } return t; };
  // Uzatmalı kabuk (extL/extR) komşu bölgeyle AYNI düzlemde üst üste biner -> z-çakışması/titreme. Uzatmalı kabuğu
  // milimetrik geri/aşağı/yukarı itiyoruz: çakışma bölgesinde komşunun kendi duvarı kazanır, titreme olmaz (MASTER §17.8).
  const ex = (el || er) ? 1 : 0, zb = -0.06 * ex, yf = -0.012 * ex, yc = 0.012 * ex;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), o.floorTex ? lam('#ffffff', { map: rep(o.floorTex) }) : lam(o.floor || '#b08a62'));
  floor.rotation.x = -Math.PI / 2; floor.position.set(cx, yf, 0); floor.receiveShadow = true; g.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lam(o.ceil || '#f4ede4')); ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, h + yc, 0); g.add(ceil);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.wallTex ? lam('#ffffff', { map: rep(o.wallTex) }) : lam(o.wall || '#e8dccb')); wall.position.set(cx, h / 2, -d / 2 + zb); wall.receiveShadow = true; g.add(wall);
  if (o.dado) { B(g, w, o.dadoH || 1.05, 0.08, cx, (o.dadoH || 1.05) / 2, -d / 2 + 0.06 + zb, o.dado, { cast: false }); B(g, w, 0.07, 0.11, cx, (o.dadoH || 1.05) + 0.03, -d / 2 + 0.07 + zb, o.trim || '#f4ead8', { cast: false }); }
  B(g, w, 0.16, 0.07, cx, 0.08, -d / 2 + 0.055 + zb, o.base || '#f4ead8', { cast: false });
  B(g, w, 0.14, 0.14, cx, h - 0.07, -d / 2 + 0.08 + zb, o.crown || '#f6efe2', { cast: false });
  return { w, d, h };
}

// ---- mobilya ----
export const SEATS = { off: false };
export function sofa(g, x, z, col = '#4e638e', o = {}) {
  if (SEATS.off) return;
  const w = o.w || 2.3, tr = '#2c3550';
  B(g, w, 0.42, 0.92, x, 0.34, z, col); B(g, w, 0.62, 0.22, x, 0.82, z - 0.36, col);
  B(g, 0.22, 0.58, 0.92, x - w / 2 + 0.11, 0.55, z, col); B(g, 0.22, 0.58, 0.92, x + w / 2 - 0.11, 0.55, z, col);
  for (const sx of [-1, 1]) B(g, 0.07, 0.12, 0.07, x + sx * (w / 2 - 0.15), 0.06, z + 0.34, '#3c2a22'), B(g, 0.07, 0.12, 0.07, x + sx * (w / 2 - 0.15), 0.06, z - 0.34, '#3c2a22');
  for (const sx of [-0.5, 0.5]) B(g, w * 0.4, 0.14, 0.7, x + sx * w * 0.42, 0.62, z + 0.04, tr === col ? '#fff' : o.cushion || '#5b74a3');
}
export function chair(g, x, z, col = '#8a4b3c', o = {}) {
  if (SEATS.off) return new THREE.Group();
  const ry = o.ry || 0; const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
  B(grp, 0.62, 0.08, 0.62, 0, 0.46, 0, col); B(grp, 0.62, 0.62, 0.08, 0, 0.82, -0.28, col);
  for (const [dx, dz] of [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]]) B(grp, 0.06, 0.44, 0.06, dx, 0.22, dz, o.leg || '#4a3426');
  return grp;
}
export function table(g, x, z, w = 1.6, d = 0.9, h = 0.74, col = '#a8744c', leg = '#3b2d26', o = {}) {
  B(g, w, 0.07, d, x, h, z, col, o.top ? { map: o.top } : {});
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, 0.08, h - 0.04, 0.08, x + sx * (w / 2 - 0.1), (h - 0.04) / 2, z + sz * (d / 2 - 0.1), leg);
}
export function shelf(g, x, z, w = 2.0, h = 2.4, rows = 4, col = '#7b5638') {
  B(g, w, h, 0.4, x, h / 2, z, col);
  const cols = ['#d9534f', '#4a8fe0', '#f2c14a', '#5cb85c', '#8e5bd1', '#e8844a', '#3d7f8c'];
  for (let r = 0; r < rows; r++) { const y = 0.3 + r * (h - 0.4) / rows; B(g, w - 0.12, 0.06, 0.34, x, y, z + 0.04, '#5f432b'); let bx = x - w / 2 + 0.16, i = 0; while (bx < x + w / 2 - 0.2) { const bw = 0.09 + (i * 7 % 5) * 0.015, bh = 0.26 + (i * 13 % 4) * 0.05; B(g, bw, bh, 0.24, bx, y + 0.03 + bh / 2, z + 0.06, cols[(i + r) % cols.length], { cast: false }); bx += bw + 0.012; i++; } }
}
export function plant(g, x, z, s = 1, col = '#4f9a4a') {
  C(g, 0.2 * s, 0.38 * s, x, 0.19 * s, z, '#b5653a', { r2: 0.16 * s }); C(g, 0.17 * s, 0.05, x, 0.4 * s, z, '#4a3224');
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, l = new THREE.Mesh(new THREE.SphereGeometry(0.2 * s, 12, 10), lam(col)); l.scale.set(0.7, 1.7, 0.4); l.position.set(x + Math.cos(a) * 0.18 * s, 0.75 * s, z + Math.sin(a) * 0.18 * s); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); l.castShadow = true; g.add(l); }
}
export function floorLamp(g, x, z, shade = '#f2c277', h = 1.7) { C(g, 0.16, 0.05, x, 0.03, z, '#3a2f2a'); C(g, 0.025, h, x, h / 2, z, '#3a2f2a', { seg: 8 }); C(g, 0.26, 0.32, x, h + 0.08, z, shade, { r2: 0.17, seg: 18 }); glow(g, 0.09, x, h + 0.06, z); }
export function pendant(g, x, y, z, shade = '#e6b25c') { C(g, 0.012, 1.3, x, y + 0.65, z, '#2a2420', { seg: 6 }); C(g, 0.34, 0.26, x, y - 0.02, z, shade, { r2: 0.1, seg: 22 }); glow(g, 0.11, x, y - 0.1, z); }
export function frameArt(g, x, y, z, w, h, kind = 0, frame = '#3a2a22') { B(g, w + 0.14, h + 0.14, 0.06, x, y, z, frame, { cast: false }); plane(g, w, h, x, y, z + 0.04, new THREE.MeshBasicMaterial({ map: artTex(kind), toneMapped: false })); }
export function windowFrame(g, x, y, z, w, h, kind = 'day', o = {}) {
  const t = skyTex(kind); B(g, w + 0.2, h + 0.2, 0.08, x, y, z, o.frame || '#f6efe2', { cast: false });
  plane(g, w, h, x, y, z + 0.06, new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), { layer1: true });
  B(g, 0.07, h, 0.06, x, y, z + 0.1, o.frame || '#f6efe2', { cast: false }); B(g, w, 0.07, 0.06, x, y, z + 0.1, o.frame || '#f6efe2', { cast: false });
  B(g, w + 0.34, 0.07, 0.14, x, y - h / 2 - 0.13, z + 0.07, o.frame || '#f6efe2', { cast: false });          // denizlik
  if (o.curtain) for (const sx of [-1, 1]) { const c = B(g, 0.38, h + 0.3, 0.1, x + sx * (w / 2 + 0.28), y, z + 0.12, o.curtain, { cast: false }); c.userData.k = sx; }
  return t;
}
export function wallClock(g, x, y, z, hour = 10, min = 10, r = 0.42) {
  const t = tex(256, 256, (c) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = '#2a1f33'; c.lineWidth = 8; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); c.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); c.lineWidth = i % 3 ? 4 : 8; c.stroke(); } });
  B(g, r * 2 + 0.1, r * 2 + 0.1, 0.06, x, y, z, '#3a2a22', { cast: false });
  const f = plane(g, r * 2, r * 2, x, y, z + 0.04, new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), { layer1: true });
  const hand = (len, w, col) => { const grp = new THREE.Group(); grp.position.set(x, y, z + 0.08); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.03), basic(col)); m.position.y = len / 2 - 0.02; m.layers.set(1); grp.add(m); g.add(grp); return grp; };
  const hh = hand(r * 0.55, 0.05, '#2a1f33'), mh = hand(r * 0.82, 0.035, '#2a1f33'), sh = hand(r * 0.88, 0.015, '#d83a3a');
  hh.rotation.z = -((hour % 12) + min / 60) / 12 * 6.283; mh.rotation.z = -min / 60 * 6.283;
  return { set(T) { sh.rotation.z = -T * 6.283 / 3; mh.rotation.z = -((min + T / 20) / 60) * 6.283; } };
}
export function rugFlat(g, w, d, x, z, a = '#a85a52', b = '#e8b86a') { flat(g, w, d, x, 0.03, z, b); flat(g, w - 0.24, d - 0.24, x, 0.035, z, a); }
export function mug(g, x, y, z, col = '#ffffff', steam = false) { C(g, 0.06, 0.1, x, y + 0.05, z, col, { r2: 0.05, seg: 14 }); B(g, 0.03, 0.05, 0.03, x + 0.085, y + 0.05, z, col, { cast: false }); }
export function monitor(g, x, y, z, screenTex, o = {}) {
  const w = o.w || 0.9, h = o.h || 0.55;
  B(g, w + 0.1, h + 0.1, 0.07, x, y + h / 2 + 0.12, z, '#2d3140'); C(g, 0.035, 0.12, x, y + 0.07, z - 0.02, '#2d3140', { seg: 8 }); B(g, 0.34, 0.03, 0.22, x, y + 0.015, z, '#2d3140');
  return plane(g, w, h, x, y + h / 2 + 0.12, z + 0.045, new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }), { layer1: true });
}
