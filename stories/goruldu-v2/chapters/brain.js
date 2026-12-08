// brain.js — gerçekçi beyin (MASTER §17.14): 2B orta-sagittal kesit çizimi (fMRI ekranları) + 3B anatomik masa modeli.
// 2B: ön = sol. Serebrum silüeti, kıvrımlar (sulkus/girus), korpus kallozum, singulat girus, talamus, beyincik (arbor vitae), beyin sapı.
// 3B: iki yarıküre (orta yarık), 3B alanda üretilen kıvrım alanıyla hem doku hem yüzey kabartması, beyincik yaprakları, beyin sapı.
import * as THREE from 'three';

const INK = '#2a1f33';
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

// Catmull-Rom → kapalı yumuşak yol
function smoothPath(g, P, closed = true) {
  const n = P.length; g.moveTo(P[0][0], P[0][1]);
  const lim = closed ? n : n - 1;
  for (let i = 0; i < lim; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    const a = closed || i > 0 ? p0 : p1, d = closed || i < n - 2 ? p3 : p2;
    g.bezierCurveTo(p1[0] + (p2[0] - a[0]) / 6, p1[1] + (p2[1] - a[1]) / 6, p2[0] - (d[0] - p1[0]) / 6, p2[1] - (d[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}
// birim koordinat (u: -1 ön … +1 arka, v: aşağı +) → ekran
const CEREBRUM = [[-0.98, 0.04], [-0.95, -0.3], [-0.8, -0.55], [-0.52, -0.7], [-0.15, -0.76], [0.25, -0.73], [0.6, -0.6], [0.86, -0.36], [0.98, -0.08],
  [0.93, 0.14], [0.72, 0.2], [0.48, 0.2], [0.26, 0.27], [0.02, 0.36], [-0.24, 0.38], [-0.48, 0.3], [-0.7, 0.24], [-0.88, 0.2]];
const CC = { cx: -0.01, cy: 0.05, rx: 0.44, ry: 0.29 };   // korpus kallozum yayı (üst yarım elips)
const ccPt = (th, d = 0) => [CC.cx + (CC.rx + d) * Math.cos(th), CC.cy + (CC.ry + d * 0.78) * Math.sin(th)];

// ACC'nin ekran konumu (fMRI etiket/ışıma için)
export function brainACC(cx, cy, s) { const [u, v] = ccPt(Math.PI * 1.2, 0.11); return [cx + u * s, cy + v * s]; }

export function drawBrainSagittal(g, cx, cy, s, o = {}) {
  const T = (u, v) => [cx + u * s, cy + v * s];
  const lw = Math.max(2, s * 0.016);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  // --- beyin sapı (serebrumun arkasında) ---
  g.beginPath(); smoothPath(g, [T(0.12, 0.2), T(0.3, 0.22), T(0.36, 0.46), T(0.33, 0.72), T(0.2, 0.74), T(0.1, 0.5)]);
  let gr = g.createLinearGradient(cx + 0.1 * s, 0, cx + 0.36 * s, 0); gr.addColorStop(0, '#efc2b7'); gr.addColorStop(1, '#c98c85');
  g.fillStyle = gr; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  // pons şişkinliği
  g.beginPath(); smoothPath(g, [T(0.08, 0.34), T(0.2, 0.3), T(0.26, 0.42), T(0.2, 0.55), T(0.08, 0.5)]); g.fillStyle = '#e8b2a8'; g.fill(); g.lineWidth = lw * 0.7; g.stroke();
  // --- beyincik ---
  const cbx = 0.66, cby = 0.4, cbr = 0.31, cbv = 0.2;
  g.save(); g.translate(...T(cbx, cby)); g.rotate(-0.18);
  g.beginPath(); g.ellipse(0, 0, cbr * s, cbv * s, 0, 0, 7);
  gr = g.createRadialGradient(-cbr * s * 0.3, -cbv * s * 0.4, 2, 0, 0, cbr * s); gr.addColorStop(0, '#f3b9c5'); gr.addColorStop(1, '#c8758c');
  g.fillStyle = gr; g.fill();
  g.save(); g.clip();
  g.strokeStyle = 'rgba(122,40,70,.55)'; g.lineWidth = lw * 0.55;
  for (let i = -9; i <= 9; i++) { const y = i * cbv * s / 9.5; g.beginPath(); for (let x = -cbr * s; x <= cbr * s; x += 4) { const yy = y + Math.sin(x / (s * 0.05) + i) * s * 0.006 + (x * x) / (cbr * s) * 0.18; x === -cbr * s ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
  // arbor vitae (ak madde ağacı)
  g.strokeStyle = 'rgba(255,240,232,.9)'; g.lineWidth = lw * 1.1; const R = rnd(7);
  const branch = (x, y, a, len, d) => { if (d > 3) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; g.lineWidth = lw * (1.4 - d * 0.3); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + (R() - 0.5) * len * 0.3, (y + y2) / 2, x2, y2); g.stroke(); for (const da of [-0.55, 0, 0.55]) branch(x2, y2, a + da + (R() - 0.5) * 0.3, len * 0.62, d + 1); };
  for (const a of [-1.9, -1.2, -0.5, 0.25, 0.9]) branch(-cbr * s * 0.55, cbv * s * 0.2, a + Math.PI * 0.0, s * 0.09, 0);
  g.restore();
  g.beginPath(); g.ellipse(0, 0, cbr * s, cbv * s, 0, 0, 7); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  g.restore();
  // --- serebrum ---
  const outline = () => { g.beginPath(); smoothPath(g, CEREBRUM.map(([u, v]) => T(u, v))); };
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = s * 0.06; g.shadowOffsetY = s * 0.02;
  outline(); gr = g.createRadialGradient(cx - 0.25 * s, cy - 0.45 * s, s * 0.05, cx, cy - 0.1 * s, s * 1.05);
  gr.addColorStop(0, '#fbd2db'); gr.addColorStop(0.55, '#eea3b5'); gr.addColorStop(1, '#c9718a'); g.fillStyle = gr; g.fill(); g.restore();
  g.save(); outline(); g.clip();
  // kıvrımlar: piksel düzeyinde dolanan girus/sulkus alanı (koyu oluk + üst-sol kenar parlaklığı = kabartma)
  { const P2 = new Path2D(); smoothPath(P2, CEREBRUM.map(([u, v]) => T(u, v))); foldPass(g, cx, cy, s, lw, P2); }
  // singulat girus bandı + singulat oluk
  const arc = (d, a0 = Math.PI * 0.98, a1 = Math.PI * 2.02) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const [u, v] = ccPt(a0 + (a1 - a0) * i / 60, d); i ? g.lineTo(cx + u * s, cy + v * s) : g.moveTo(cx + u * s, cy + v * s); } };
  g.lineCap = 'butt';
  arc(0.11); g.strokeStyle = '#f2b0bf'; g.lineWidth = s * 0.14; g.stroke();
  arc(0.19); g.strokeStyle = 'rgba(120,34,64,.85)'; g.lineWidth = lw * 1.2; g.stroke();
  arc(0.045); g.strokeStyle = 'rgba(150,60,90,.5)'; g.lineWidth = lw * 0.8; g.stroke();
  // aktif bölge: ön singulat (ACC) bandı yanar
  const on = o.glow || 0;
  if (on > 0) { arc(0.11, Math.PI * 1.06, Math.PI * 1.36); g.strokeStyle = `rgba(255,120,60,${0.85 * on})`; g.lineWidth = s * 0.13; g.stroke(); arc(0.11, Math.PI * 1.1, Math.PI * 1.32); g.strokeStyle = `rgba(255,224,120,${0.8 * on})`; g.lineWidth = s * 0.05; g.stroke(); }
  g.lineCap = 'round';
  // korpus kallozum (krem C bandı) + genu kıvrımı + splenium
  arc(0, Math.PI * 1.0, Math.PI * 2.0); g.strokeStyle = '#f7ebe2'; g.lineWidth = s * 0.075; g.stroke(); g.strokeStyle = 'rgba(42,31,51,.55)'; g.lineWidth = lw * 0.6;
  arc(0.037, Math.PI, Math.PI * 2); g.stroke(); arc(-0.037, Math.PI, Math.PI * 2); g.stroke();
  g.beginPath(); smoothPath(g, [T(CC.cx - CC.rx, CC.cy), T(CC.cx - CC.rx + 0.03, CC.cy + 0.08), T(CC.cx - CC.rx + 0.12, CC.cy + 0.1)], false); g.strokeStyle = '#f7ebe2'; g.lineWidth = s * 0.06; g.stroke();
  g.beginPath(); g.ellipse(cx + (CC.cx + CC.rx - 0.01) * s, cy + (CC.cy + 0.02) * s, s * 0.06, s * 0.05, 0, 0, 7); g.fillStyle = '#f7ebe2'; g.fill(); g.strokeStyle = 'rgba(42,31,51,.55)'; g.lineWidth = lw * 0.6; g.stroke();
  // talamus
  g.beginPath(); g.ellipse(cx + 0.02 * s, cy + 0.15 * s, s * 0.17, s * 0.09, -0.08, 0, 7); gr = g.createRadialGradient(cx, cy + 0.12 * s, 2, cx, cy + 0.15 * s, s * 0.17); gr.addColorStop(0, '#f1c3c3'); gr.addColorStop(1, '#d38f99'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(42,31,51,.6)'; g.lineWidth = lw * 0.7; g.stroke();
  // hacim: üstten yumuşak ışık, alttan gölge
  gr = g.createLinearGradient(0, cy - 0.8 * s, 0, cy + 0.4 * s); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(90,20,50,.28)');
  g.fillStyle = gr; g.fillRect(cx - s, cy - s, 2 * s, 2 * s);
  g.restore();
  outline(); g.strokeStyle = INK; g.lineWidth = lw * 1.25; g.stroke();
  g.restore();
  return brainACC(cx, cy, s);
}


// 2B kıvrım alanı (birim koordinatta): alan değişkenli sinüs dokusu → dolanan, dallanan oluklar
function field2(u, v) {
  const uw = u + 0.07 * Math.sin(v * 9 + 1.3) + 0.03 * Math.sin(u * 19 + 0.4), vw = v + 0.07 * Math.sin(u * 8 + 0.4) + 0.03 * Math.sin(v * 17 + 2.2);
  return Math.sin(uw * 27 + 2.2 * Math.sin(vw * 6.5)) * Math.cos(vw * 25 + 1.8 * Math.sin(uw * 7.3)) + 0.45 * Math.sin((uw + vw) * 19 + 0.7);
}
function foldPass(g, cx, cy, s, lw, P2) {
  const x0 = Math.max(0, Math.floor(cx - 1.02 * s)), y0 = Math.max(0, Math.floor(cy - 0.8 * s)), w = Math.ceil(2.04 * s), h = Math.ceil(1.25 * s);
  const img = g.getImageData(x0, y0, w, h), d = img.data, e = 0.012;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (j * w + i) * 4; if (d[k + 3] < 250 || !g.isPointInPath(P2, x0 + i, y0 + j)) continue;
    const u = (x0 + i - cx) / s, v = (y0 + j - cy) / s;
    let wgt = 1;                                                  // korpus kallozum/singulat çevresi ve diensefalon pürüzsüz kalır
    const rho = Math.hypot((u - CC.cx) / CC.rx, (v - CC.cy) / CC.ry);
    if (v < CC.cy + 0.06) { const dd = (rho - 1) * 0.36; wgt = Math.min(1, Math.max(0, (dd - 0.2) / 0.05)); }
    else { wgt = Math.min(1, Math.max(0, (Math.abs(u) - 0.42) / 0.08)); }
    if (wgt <= 0) continue;
    const f = field2(u, v), a = Math.abs(f), dark = Math.max(0, 1 - a / 0.2) * wgt;
    const lit = Math.max(0, (field2(u - e, v - e) - f) * (f > 0 ? 1 : -1)) * 6 * wgt * (a < 0.5 ? 1 : 0.4);
    d[k] = d[k] * (1 - dark * 0.55) + 255 * Math.min(0.35, lit * 0.35); d[k + 1] = d[k + 1] * (1 - dark * 0.7) + 230 * Math.min(0.35, lit * 0.35); d[k + 2] = d[k + 2] * (1 - dark * 0.55) + 236 * Math.min(0.35, lit * 0.35);
  }
  g.putImageData(img, x0, y0);
}
// önbellekli çizim: statik beyin bir kez boyanır; ışıma her kare üstüne eklenir
const CACHE = {};
export function drawBrainCached(g, W, H, cx, cy, s, o = {}) {
  const key = [W, H, cx, cy, s].map(Math.round).join(':');
  let c = CACHE[key];
  if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; drawBrainSagittal(c.getContext('2d', { willReadFrequently: true }), cx, cy, s, {}); CACHE[key] = c; }
  g.drawImage(c, 0, 0);
  const on = o.glow || 0;
  if (on > 0) {
    g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'source-over';
    const arc = (dd, a0, a1) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const [u, v] = ccPt(a0 + (a1 - a0) * i / 40, dd); i ? g.lineTo(cx + u * s, cy + v * s) : g.moveTo(cx + u * s, cy + v * s); } };
    arc(0.11, Math.PI * 1.06, Math.PI * 1.36); g.strokeStyle = `rgba(255,110,55,${0.8 * on})`; g.lineWidth = s * 0.12; g.stroke();
    arc(0.11, Math.PI * 1.1, Math.PI * 1.32); g.strokeStyle = `rgba(255,226,120,${0.85 * on})`; g.lineWidth = s * 0.045; g.stroke();
    g.restore();
  }
  return brainACC(cx, cy, s);
}

// ---------------- 3B anatomik model ----------------
// kıvrım alanı (3B, dikişsiz): sıfır geçişleri dar ve dolanan oluklar (sulkus) verir
function foldField(x, y, z) {
  const f = 62;
  const w1 = Math.sin(x * 23 + z * 17) * 0.9, w2 = Math.sin(y * 21 - z * 19 + 1.7) * 0.9;
  return Math.sin((x * 0.8 + y * 0.35 + w2 * 0.07) * f + 0.3) * 0.55 + Math.sin((z * 0.9 - y * 0.42 + w1 * 0.07) * f * 0.92 + 1.1) * 0.55 + Math.sin((x * 0.4 - z * 0.6 + y * 0.7) * f * 1.13 + 2.3) * 0.45;
}
const HS = { x: 0.2, y: 0.26, z: 0.42 };
// Sylvius (lateral) yarığı: şakak lobunu ön-alttan arkaya-yukarı ayıran derin oluk (0..1)
function sylvian(p, side) {
  if (p.x * side < 0.06) return 0;
  const az = 0.3, ay = -0.085, bz = -0.13, by = 0.06, dz = bz - az, dy = by - ay, L2 = dz * dz + dy * dy;
  const t = Math.max(0, Math.min(1, ((p.z - az) * dz + (p.y - ay) * dy) / L2)), qz = az + dz * t, qy = ay + dy * t;
  const dist = Math.hypot(p.z - qz, p.y - qy); return Math.exp(-(dist * dist) / (2 * 0.011 * 0.011)) * Math.min(1, (p.x * side - 0.06) / 0.06);
}       // yarıküre yarı-eksenleri (m, ölçek öncesi): z = ön-arka
function shapeHemi(v, side) {                    // birim küre noktası → beyin yarıküresi (orta yüz düz, alt basık, ön dar, şakak lobu)
  let { x, y, z } = v;
  if (x * side < 0) x *= 0.22;                   // orta (medial) yüz düzleşir → iki yarıküre arası yarık
  if (y < 0) y *= 0.62 + 0.12 * Math.max(0, -z);   // alt yüz basık
  const front = Math.max(0, z);
  y *= 1 - 0.1 * front; x *= 1 - 0.12 * front * front;
  const temporal = Math.exp(-((z - 0.15) ** 2) / 0.12) * Math.max(0, -y) * Math.max(0, x * side);   // şakak lobu aşağı-yana şişer
  return new THREE.Vector3(x * HS.x + side * temporal * 0.03, y * HS.y - temporal * 0.05, z * HS.z);
}
function hemiTexture(side) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const img = g.createImageData(W, H); const d = img.data;
  const gyr = [242, 170, 185], sul = [138, 52, 82], hi = [255, 214, 222];
  const v = new THREE.Vector3(), rot = new THREE.Matrix4().makeRotationZ(Math.PI / 2);
  for (let j = 0; j < H; j++) { const th = j / H * Math.PI; for (let i = 0; i < W; i++) { const ph = i / W * Math.PI * 2;
    v.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)).applyMatrix4(rot);
    const p = shapeHemi(v, side), s = foldField(p.x, p.y, p.z), sy = sylvian(p, side), n = Math.min(1, Math.abs(s) / 0.42) * (1 - sy), e = Math.pow(n, 0.6);
    const lit = Math.max(0, Math.min(1, (s > 0 ? 1 : 0.7) * (n - 0.55) * 2.2)) * 0.35;
    const k = (j * W + i) * 4; for (let c3 = 0; c3 < 3; c3++) d[k + c3] = sul[c3] + (gyr[c3] - sul[c3]) * e + (hi[c3] - gyr[c3]) * lit; d[k + 3] = 255; } }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function makeBrain3D() {
  const grp = new THREE.Group(), outlineMat = new THREE.MeshBasicMaterial({ color: '#2a1f33', side: THREE.BackSide });
  const rot = new THREE.Matrix4().makeRotationZ(Math.PI / 2);
  for (const side of [-1, 1]) {
    const geo = new THREE.SphereGeometry(1, 220, 150); geo.applyMatrix4(rot);   // kutuplar orta yüze (görünmez) bakar
    const pos = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const p = shapeHemi(v.clone(), side); pos.setXYZ(i, p.x, p.y, p.z); }
    geo.computeVertexNormals();
    const nrm = geo.attributes.normal, nv = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); nv.fromBufferAttribute(nrm, i); const s = foldField(v.x, v.y, v.z), n = Math.min(1, Math.abs(s) / 0.42); const med = Math.max(0, 1 - Math.abs(v.x) / 0.03); v.addScaledVector(nv, (Math.pow(n, 0.6) - 0.75) * 0.011 * (1 - med) - sylvian(v, side) * 0.022); pos.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals(); geo.translate(side * 0.206, 0, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: hemiTexture(side) })); m.castShadow = true; grp.add(m);
    const ol = new THREE.Mesh(geo, outlineMat); ol.scale.setScalar(1.012); grp.add(ol);
  }
  // beyincik: yaprak (folia) çizgili, arka-altta
  { const geo = new THREE.SphereGeometry(1, 120, 80), pos = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const midIn = Math.exp(-(v.x * v.x) / 0.02) * 0.18; pos.setXYZ(i, v.x * 0.27, v.y * 0.1 * (1 - midIn), v.z * 0.14 * (1 - midIn * 0.5)); }
    geo.computeVertexNormals(); const nrm = geo.attributes.normal, nv = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); nv.fromBufferAttribute(nrm, i); v.addScaledVector(nv, (Math.abs(Math.sin(v.y * 190 + Math.sin(v.x * 30) * 0.6)) - 0.6) * 0.006); pos.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#d98aa0'); gr.addColorStop(1, '#b8647c'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(110,30,60,.7)'; g.lineWidth = 3; for (let y = 4; y < 256; y += 9) { g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 2); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: t })); m.position.set(0, -0.15, -0.27); m.rotation.x = 0.25; m.castShadow = true; grp.add(m);
    const ol = new THREE.Mesh(geo, outlineMat); ol.position.copy(m.position); ol.rotation.copy(m.rotation); ol.scale.setScalar(1.02); grp.add(ol); }
  // beyin sapı (pons + medulla): modeli taban üstünde taşır
  { const geo = new THREE.CylinderGeometry(0.05, 0.036, 0.16, 24); const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#e3a9a4' })); m.position.set(0, -0.2, -0.1); m.rotation.x = -0.25; grp.add(m);
    const ol = new THREE.Mesh(geo, outlineMat); ol.position.copy(m.position); ol.rotation.copy(m.rotation); ol.scale.setScalar(1.06); grp.add(ol);
    const pons = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), m.material); pons.scale.set(1, 0.9, 0.85); pons.position.set(0, -0.15, -0.065); grp.add(pons); }
  return grp;
}
