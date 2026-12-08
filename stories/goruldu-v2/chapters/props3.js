// props3.js — Görüldü v3 sahne nesneleri. Her nesne: make(p) -> Object3D, anim(m, tl, p, env) (tl = nesnenin yerel zamanı).
// Ekranlar/panolar canvas dokusudur ve kare kare boyanır (Cyberball, beyin, tarama, harita, sayaç). Yazılar Türkçe, sade.
import * as THREE from 'three';
import { drawBrainCached } from './brain.js';

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const INK = '#2a1f33', NAVY = '#1a1d4a', GOLD = '#ffcb66';
function box(g, w, h, d, x, y, z, col, cast = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof col === 'string' ? lam(col) : col); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; }
function cyl(g, r, h, x, y, z, col, o = {}) { const m = new THREE.Mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg || 18), typeof col === 'string' ? lam(col) : col); m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; g.add(m); return m; }
export { paintScreen };
export function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g, w, h }; return t; }
function screenMesh(w, h, tex) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); m.layers.set(1); return m; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function txt(g, s, x, y, fs, col = INK, al = 'center', wt = 900) { g.font = `${wt} ${fs}px "Segoe UI Black", "Arial Black", sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }

// ---------------- ekran boyacıları (Cyberball, beyin, tarama, ...) ----------------
function figure(g, x, y, col, s = 1, arms = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -40, 22, 21, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = col; rr(g, -18, -16, 36, 52, 14); g.fill(); g.stroke();
  g.lineWidth = 5; g.lineCap = 'round'; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 16, -6); g.lineTo(sx * (30 + arms * 8), 14 - arms * 30); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); g.arc(-7, -42, 3, 0, 7); g.arc(7, -42, 3, 0, 7); g.fill();
  g.restore();
}
export const SCREENS = {
  // Cyberball: üç figür, top atılıyor. p.exAt: bu saniyeden sonra top yalnız üstteki ikisi arasında. p.botAt: "BOT" damgası.
  cyber(g, W, H, t, p) {
    g.fillStyle = '#e9f2fb'; g.fillRect(0, 0, W, H); g.fillStyle = '#4a79a8'; g.fillRect(0, 0, W, 34); txt(g, 'CYBERBALL', 16, 18, 20, '#fff', 'left');
    const P = [[W * 0.2, H * 0.36], [W * 0.8, H * 0.36], [W * 0.5, H * 0.82]], cols = ['#c98a4a', '#6aa86a', '#3f7fc1'];
    const ex = p.exAt !== undefined && t >= p.exAt;
    const seq = ex ? [0, 1] : [0, 2, 1, 2, 0, 1, 2];
    const per = 1.15, n = seq.length, k0 = Math.floor(t / per), k = (t / per) % 1;
    const a = seq[k0 % n], b = seq[(k0 + 1) % n];
    P.forEach(([x, y], i) => figure(g, x, y, cols[i], 1.15, (i === 2 && ex) ? 1 : 0));
    // top
    const bx = P[a][0] + (P[b][0] - P[a][0]) * sm(k), by = P[a][1] + (P[b][1] - P[a][1]) * sm(k) - Math.sin(k * Math.PI) * 50 - 30;
    g.fillStyle = '#ffc84a'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(bx, by, 15, 0, 7); g.fill(); g.stroke();
    if (p.youLabel !== false) { g.fillStyle = '#3f7fc1'; rr(g, P[2][0] - 34, P[2][1] + 46, 68, 26, 10); g.fill(); txt(g, 'SEN', P[2][0], P[2][1] + 60, 17, '#fff'); }
    if (p.botAt !== undefined && t >= p.botAt && t < (p.botEnd ?? 1e9)) { const k2 = sm((t - p.botAt) / 0.35); for (const i of [0, 1]) { g.save(); g.translate(P[i][0], P[i][1] - 96); g.rotate(-0.14); g.scale(k2, k2); g.strokeStyle = '#e2504a'; g.lineWidth = 6; rr(g, -48, -20, 96, 40, 8); g.stroke(); txt(g, p.botTxt || 'BOT', 0, 2, p.botTxt ? 18 : 26, '#e2504a'); g.restore(); } }
    if (p.money) { const v = p.money(t); g.fillStyle = NAVY; rr(g, W - 190, 44, 176, 52, 12); g.fill(); txt(g, '₺ ' + v.toFixed(0), W - 102, 71, 28, GOLD); }
  },
  brain(g, W, H, t, p) {
    g.fillStyle = '#0f1630'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(120,200,255,.18)'; g.lineWidth = 1; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // gerçekçi orta-sagittal beyin (MASTER §17.14): ön singulat korteks gerçek yerinde yanar
    const sB = Math.min(W * 0.28, H * 0.42), cx = W * 0.5, cy = H * 0.5, rx = sB * 0.95, ry = sB * 0.7;
    const on = p.glow ? p.glow(t) : 0;
    g.fillStyle = 'rgba(0,0,0,0)'; const [ax, ay] = drawBrainCached(g, W, H, cx, cy, sB, { glow: Math.min(1, on * 1.2) });
    if (p.alarmRings) { const n = p.alarmRings(t); for (let i = 0; i < n; i++) { const k = ((t * 0.8 + i / Math.max(1, n)) % 1); g.strokeStyle = `rgba(255,${120 + i * 40},80,${1 - k})`; g.lineWidth = 5; g.beginPath(); g.arc(ax, ay, 20 + k * 120, 0, 7); g.stroke(); } }
    if (on > 0) { const gr = g.createRadialGradient(ax, ay, 0, ax, ay, 70); gr.addColorStop(0, `rgba(255,90,60,${on})`); gr.addColorStop(1, 'rgba(255,90,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(ax, ay, 70, 0, 7); g.fill(); g.fillStyle = `rgba(255,230,120,${on})`; g.beginPath(); g.arc(ax, ay, 16, 0, 7); g.fill(); }
    if (p.pain && p.pain(t) > 0) { const k = p.pain(t); g.strokeStyle = `rgba(255,200,80,${k})`; g.lineWidth = 6; g.setLineDash([12, 8]); g.beginPath(); g.ellipse(cx + rx * 0.05, cy - ry * 0.05, rx * 0.55, ry * 0.42, 0.2, 0, 7); g.stroke(); g.setLineDash([]); }
    if (p.label && t >= (p.labelAt || 0)) { const k = sm((t - (p.labelAt || 0)) / 0.4); g.globalAlpha = k; g.strokeStyle = GOLD; g.lineWidth = 4; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax - 60, H * 0.14 + 20); g.stroke(); g.fillStyle = NAVY; rr(g, 16, H * 0.06, W * 0.62, 46, 23); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke(); txt(g, p.label, 16 + W * 0.31, H * 0.06 + 24, 24, GOLD); g.globalAlpha = 1; }
    if (p.sub && t >= (p.subAt || 0)) { const k = sm((t - (p.subAt || 0)) / 0.4); g.globalAlpha = k; g.fillStyle = 'rgba(255,203,102,.95)'; rr(g, W * 0.18, H * 0.86, W * 0.64, 40, 20); g.fill(); txt(g, p.sub, W * 0.5, H * 0.86 + 21, 21, NAVY); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '700 16px sans-serif'; g.textAlign = 'left'; g.fillText('fMRI  · ' + (p.tag || 'CANLI'), 14, H - 16);
    if (p.rec !== false) { g.fillStyle = Math.sin(t * 6) > 0 ? '#ff4d4d' : 'rgba(255,77,77,.3)'; g.beginPath(); g.arc(W - 24, 24, 8, 0, 7); g.fill(); }
  },
  scans(g, W, H, t, p) { // çok sayıda tarama tek haritada birleşir, ardından ağrı ağı üstüne ✕
    g.fillStyle = '#0f1630'; g.fillRect(0, 0, W, H);
    const merge = sm((t - (p.mergeAt || 1)) / 1.6);
    for (let i = 0; i < 12; i++) { const gx = (i % 4) * W / 4 + W / 8, gy = Math.floor(i / 4) * H / 3 + H / 6; const x = gx + (W / 2 - gx) * merge, y = gy + (H / 2 - gy) * merge, s = 1 + merge * 2.2; g.globalAlpha = 1 - merge * 0.85 + (i === 0 ? merge * 0.85 : 0); g.fillStyle = '#f2b7c6'; g.beginPath(); g.ellipse(x, y, 34 * s, 24 * s, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,120,80,${0.3 + (i % 3) * 0.2})`; g.beginPath(); g.arc(x - 8 * s, y - 4 * s, 7 * s, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    if (p.xAt !== undefined && t > p.xAt) { const k = sm((t - p.xAt) / 0.4); g.strokeStyle = '#ff5a4a'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * .5 - 90 * k, H * .5 - 70 * k); g.lineTo(W * .5 + 90 * k, H * .5 + 70 * k); g.moveTo(W * .5 + 90 * k, H * .5 - 70 * k); g.lineTo(W * .5 - 90 * k, H * .5 + 70 * k); g.stroke(); txt(g, 'AĞRI AĞI TUTARLI YANMIYOR', W / 2, H * 0.9, 22, '#ffd6cf'); }
    txt(g, p.title || 'CYBERBALL TARAMALARI', W / 2, 26, 20, GOLD);
  },
  maps(g, W, H, t, p) { // tek harita ikiye ayrılır (fiziksel acı / sosyal reddedilme)
    g.fillStyle = '#0f1630'; g.fillRect(0, 0, W, H);
    const sp = sm((t - (p.splitAt || 0.8)) / 1.2);
    const draw = (x, col, pat, lab) => { g.fillStyle = '#f2b7c6'; g.beginPath(); g.ellipse(x, H * .52, W * .17, H * .27, 0, 0, 7); g.fill(); g.fillStyle = col; for (let i = 0; i < 26; i++) { const a = i * 2.39 + pat, r = 10 + (i * 37 % 60); g.globalAlpha = 0.85; g.fillRect(x + Math.cos(a) * r * 1.2 - 4, H * .5 + Math.sin(a) * r * 0.8 - 4, 8, 8); } g.globalAlpha = 1; if (lab) { g.fillStyle = NAVY; rr(g, x - 120, H * .84, 240, 38, 19); g.fill(); txt(g, lab, x, H * .84 + 20, 18, GOLD); } };
    if (sp < 0.02) draw(W / 2, '#ff7a4a', 0, null);
    else { draw(W / 2 - sp * W * 0.22, '#ff7a4a', 0, sp > 0.8 ? 'FİZİKSEL ACI' : null); draw(W / 2 + sp * W * 0.22, '#5ab0ff', 1.7, sp > 0.8 ? 'SOSYAL REDDEDİLME' : null); }
    txt(g, 'İNCE ÖRÜNTÜ', W / 2, 26, 20, GOLD);
  },
  graph(g, W, H, t, p) { // sıkıntı ile aktivite birlikte yükselir
    g.fillStyle = '#f4f7fb'; g.fillRect(0, 0, W, H); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(50, 30); g.lineTo(50, H - 50); g.lineTo(W - 30, H - 50); g.stroke();
    const k = sm(t / 2.6); const pts = (o) => { g.beginPath(); for (let i = 0; i <= 40 * k; i++) { const x = 50 + i / 40 * (W - 90), y = H - 60 - (i / 40) * (H - 130) * (0.9 + 0.1 * Math.sin(i * 0.7 + o)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
    g.lineWidth = 6; g.strokeStyle = '#e2504a'; pts(0); g.strokeStyle = '#3f7fc1'; pts(2);
    txt(g, 'sıkıntı', 70, 46, 20, '#e2504a', 'left', 800); txt(g, 'beyin aktivitesi', 70, 72, 20, '#3f7fc1', 'left', 800);
  },
  money(g, W, H, t, p) { // para sayacı: top geldikçe azalır, gelmeyince artar
    g.fillStyle = '#10301f'; g.fillRect(0, 0, W, H); const v = p.value ? p.value(t) : 0; txt(g, 'KASA', W / 2, H * .22, 30, '#bdf5c9'); txt(g, '₺ ' + Math.round(v), W / 2, H * .55, 76, GOLD);
    const d = p.delta ? p.delta(t) : 0; if (d) txt(g, (d > 0 ? '+' : '−') + '₺', W / 2, H * .85, 40, d > 0 ? '#7dff9a' : '#ff8a7a');
  },
  mouse(g, W, H, t, p) { // fare yakın planı (üstten): eldivenli el fareyi tutar, tıklar; freezeAt'tan sonra işaret parmağı HAVADA donar
    g.fillStyle = '#b8916a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(90,60,30,.16)'; g.lineWidth = 3; for (let i = -4; i < 12; i++) { g.beginPath(); g.moveTo(i * 80, 0); g.bezierCurveTo(i * 80 + 30, H * .3, i * 80 - 20, H * .7, i * 80 + 20, H); g.stroke(); }
    g.fillStyle = '#2f3b58'; rr(g, W * .1, -20, W * .8, H + 40, 30); g.fill();
    const fz = p.freezeAt ?? 1e9, frozen = t >= fz, cx = W * .44, cy = H * .54;
    const cyc = (t * 1.5) % 1, press = frozen ? 0 : (cyc < .18 ? Math.sin(cyc / .18 * Math.PI) : 0), lift = frozen ? sm((t - fz) / .25) : 0;
    g.lineJoin = 'round'; g.lineCap = 'round';
    // fare
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx + 10, cy + 16, 118, 172, 0, 0, 7); g.fill();
    g.fillStyle = '#eef1f6'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(cx, cy, 112, 168, 0, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy - 166); g.lineTo(cx, cy - 46); g.stroke(); g.beginPath(); g.moveTo(cx - 108, cy - 44); g.quadraticCurveTo(cx, cy - 22, cx + 108, cy - 44); g.stroke();
    g.fillStyle = press > .5 ? '#d7dce6' : '#eef1f6'; g.beginPath(); g.moveTo(cx - 4, cy - 160); g.lineTo(cx - 4, cy - 50); g.quadraticCurveTo(cx - 60, cy - 40, cx - 104, cy - 50); g.quadraticCurveTo(cx - 96, cy - 140, cx - 4, cy - 160); g.fill();
    g.fillStyle = '#8f98ab'; rr(g, cx - 10, cy - 150, 20, 46, 9); g.fill(); g.lineWidth = 4; g.stroke();
    if (press > .55) { g.strokeStyle = GOLD; g.lineWidth = 6; for (let i = 0; i < 3; i++) { const a = -2.5 + i * .45; g.beginPath(); g.moveTo(cx - 56 + Math.cos(a) * 92, cy - 120 + Math.sin(a) * 92); g.lineTo(cx - 56 + Math.cos(a) * 124, cy - 120 + Math.sin(a) * 124); g.stroke(); } }
    // kol (sağ alttan) + manşet
    g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = p.sleeve || '#d0a32c'; g.beginPath(); g.moveTo(cx + 40, H + 30); g.lineTo(cx + 30, cy + 150); g.lineTo(cx + 190, cy + 120); g.lineTo(cx + 250, H + 30); g.closePath(); g.fill(); g.stroke();
    const finger = (x, y, ang, w, len, sc = 1) => { g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, sc); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 7 / sc; g.beginPath(); g.roundRect(-w / 2, -len, w, len + 30, w / 2); g.fill(); g.stroke(); g.restore(); };
    // orta parmak (sağ tuş), yüzük + serçe (sağ yanda kıvrık), başparmak (sol yanda)
    finger(cx + 46, cy - 10, 0.05, 46, 128); finger(cx + 98, cy + 26, 0.42, 42, 96); finger(cx + 116, cy + 74, 0.85, 38, 70); finger(cx - 92, cy + 66, -1.05, 46, 86);
    // işaret parmağı: tıkta tuşa basar; donunca tuştan kalkar (kameraya yakınlaşır: büyür, gölgesi ayrılır)
    const ix = cx - 46, iy = cy - 12, sc = 1 + lift * .1 - press * .03;
    if (lift > 0) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(ix - 4, iy - 128, 26, 16, 0, 0, 7); g.fill(); }
    finger(ix - lift * 8, iy - lift * 22, -0.06, 48, 132, sc);
    // avuç (parmak köklerini örter) + eldiven dikişleri
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(cx + 8, cy + 74, 118, 92, -0.12, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(42,31,51,.4)'; g.lineWidth = 5; for (const dx of [-30, 8, 46]) { g.beginPath(); g.moveTo(cx + dx, cy + 40); g.lineTo(cx + dx + 4, cy + 96); g.stroke(); }
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(cx + 104, cy + 150, 84, 34, -0.3, 0, 7); g.fill(); g.stroke();
    if (frozen) { const k = sm((t - fz) / .4); g.globalAlpha = k;
      g.strokeStyle = '#7fd2ff'; g.lineWidth = 5; for (const [dx, dy, r] of [[-58, -176, 16], [46, -150, 12], [-10, -214, 13]]) { const x = ix + dx, y = cy + dy; for (let a = 0; a < 3; a++) { const an = a * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(an) * r, y - Math.sin(an) * r); g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); g.stroke(); } }
      g.fillStyle = NAVY; rr(g, W * .62, H * .06, 230, 54, 27); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); txt(g, 'TIK YOK', W * .62 + 115, H * .06 + 28, 30, GOLD); g.globalAlpha = 1; }
  },
  lab(g, W, H, t, p) { g.fillStyle = '#d9e6f2'; g.fillRect(0, 0, W, H); g.fillStyle = '#4a79a8'; g.fillRect(0, 0, W, 22); g.fillStyle = '#f5f8fb'; for (let i = 0; i < 5; i++) g.fillRect(20, 40 + i * 28, 120 + ((i * 53) % 90), 14); },
};
function screenProp(w, h, kind, res = [512, 320]) {
  const tex = canvasTex(res[0], res[1]); const m = screenMesh(w, h, tex); m.userData.tex = tex; m.userData.kind = kind; return m;
}
function paintScreen(tex, kind, t, p) { const { g, w, h } = tex.userData; g.setTransform(1, 0, 0, 1, 0, 0); (SCREENS[kind] || SCREENS.lab)(g, w, h, t, p); tex.needsUpdate = true; }

// ---------------- telefon ----------------
export function makePhone() {
  const grp = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.218, 0.408, 0.016), basic('#7d84a3')); rim.position.z = -0.001; rim.layers.set(1); grp.add(rim);   // arka yüzü gövdenin 4 mm önünde: yüzüstü dönünce z-fighting yok
  const cam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.006), basic('#2c3044')); cam.position.set(-0.058, 0.15, -0.0155); cam.layers.set(1); grp.add(cam);   // arka kamera modülü
  for (const [lx, ly] of [[-0.071, 0.163], [-0.045, 0.137]]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.011, 18), basic('#0d0f18')); l.position.set(lx, ly, -0.0186); l.rotation.y = Math.PI; l.layers.set(1); grp.add(l); }
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.4, 0.026), basic('#1e2132')); body.layers.set(1); grp.add(body);
  const spk = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.006), basic('#454a63')); spk.position.set(0, 0.185, 0.0135); spk.layers.set(1); grp.add(spk);
  const tex = canvasTex(256, 512); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.34), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = 0.014; scr.layers.set(1); grp.add(scr); grp.userData = { tex }; return grp;
}
function tick(g, x, y, col) { g.strokeStyle = col; g.lineWidth = 3.5; g.lineCap = 'round'; g.lineJoin = 'round'; for (const dx of [0, 10]) { g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + 5 + dx, y + 6); g.lineTo(x + 15 + dx, y - 7); g.stroke(); } }
// ps: { title, msgs:[{txt, own, ticks:'grey'|'blue'|'none'}], msg, ticks, reply, typing, keyboard, cursor, seen, time, toggle, lastseen, notif, blueAt }
export function paintPhone(ph, st0, T) {
  const st = {}; for (const [k, v] of Object.entries(st0 || {})) st[k] = typeof v === 'function' && k !== 'ps' ? v(T) : v;   // zamanla değişen alanlar (notif, peek, toggleK)
  const tex = ph.userData.tex, { g } = tex.userData; g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#e6efe9'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#1f8f78'; g.fillRect(0, 0, 256, 60);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(30, 32, 15, 0, 7); g.fill(); txt(g, st.title || 'Sohbet', 56, 30, 20, '#fff', 'left', 800);
  if (st.lastseen) txt(g, st.lastseen, 56, 50, 13, '#d8fff2', 'left', 700);
  if (st.toggle) { paintPrivacy(g, st, T); tex.needsUpdate = true; return; }
  if (st.notif !== undefined && st.lock) { paintLock(g, st, T); tex.needsUpdate = true; return; }
  const msgs = (st.msgs || []).slice();
  if (st.msg) msgs.push({ txt: st.msg, own: true, ticks: st.blueAt !== undefined ? (T >= st.blueAt ? 'blue' : 'grey') : st.ticks });
  if (st.reply) msgs.push({ txt: st.reply, own: false });
  let y = 78;
  for (const m of msgs) {
    g.font = '800 21px sans-serif'; const lines = []; let cur = '';
    for (const w of String(m.txt).split(' ')) { const test = cur ? cur + ' ' + w : w; if (cur && g.measureText(test).width > 168) { lines.push(cur); cur = w; } else cur = test; } lines.push(cur);
    const bw = Math.min(214, Math.max(...lines.map((l) => g.measureText(l).width)) + 58), bh = 22 + lines.length * 26, x = m.own ? 256 - bw - 10 : 10;
    g.fillStyle = m.own ? '#d9fdd3' : '#fff'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x, y, bw, bh, 14); g.fill(); g.stroke();
    g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, x + 14, y + 23 + i * 26));
    if (m.own && m.ticks && m.ticks !== 'none') tick(g, x + bw - 36, y + bh - 12, m.ticks === 'blue' ? '#2f8cf0' : '#aeb4c2');
    y += bh + 12;
  }
  if (st.seen) { g.fillStyle = 'rgba(31,143,120,.14)'; rr(g, 60, y, 136, 30, 15); g.fill(); txt(g, st.seen, 128, y + 16, 16, '#1f6f5c', 'center', 800); y += 42; }
  if (st.typing) { g.fillStyle = '#eef0f5'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, 10, y, 80, 36, 18); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = '#aeb4c2'; g.beginPath(); g.arc(30 + i * 20, y + 18 - Math.abs(Math.sin(T * 5 + i * 0.8)) * 6, 5, 0, 7); g.fill(); } }
  if (st.keyboard) { g.fillStyle = '#fff'; rr(g, 8, 300, 240, 44, 22); g.fill(); g.strokeStyle = '#c9ced8'; g.stroke(); if (st.cursor !== false && Math.sin(T * 7) > 0) { g.fillStyle = '#2f8cf0'; g.fillRect(24, 308, 3, 28); } if (st.draft) { g.save(); g.beginPath(); g.rect(20, 300, 220, 44); g.clip(); const dw = (g.font = '700 16px sans-serif', g.measureText(st.draft).width); txt(g, st.draft, Math.min(30, 230 - dw), 322, 16, INK, 'left', 700); g.restore(); }
    g.fillStyle = '#d5d9e0'; g.fillRect(0, 352, 256, 160); g.fillStyle = '#fff'; for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { rr(g, 6 + c * 27.5 + r * 6, 362 + r * 46, 23, 38, 5); g.fill(); } }
  if (st.time) txt(g, st.time, 128, st.keyboard ? 280 : 470, 30, '#5d6475');
  if (st.notif !== undefined) notifCard(g, 10, 74, 236, st, T, typeof st.notif === 'number' ? st.notif : 1);
  tex.needsUpdate = true;
}

// bildirim kartı (uygulama ikonu + gönderen + önizleme); k = görünürlük (0..1, yukarıdan kayar)
function notifCard(g, x, y, w, st, T, k) {
  if (k <= 0) return; const h = 92, yy = y - (1 - sm(k)) * (h + y + 10);
  g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.fillStyle = 'rgba(250,250,252,.97)'; rr(g, x, yy, w, h, 18); g.fill(); g.restore();
  g.fillStyle = '#25b46b'; rr(g, x + 12, yy + 12, 30, 30, 8); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x + 27, yy + 27, 8, 0.4, 5.9); g.stroke();
  txt(g, 'MESAJLAR', x + 50, yy + 22, 12, '#7a8194', 'left', 800); txt(g, 'şimdi', x + w - 12, yy + 22, 12, '#7a8194', 'right', 700);
  txt(g, st.notifFrom || 'Yeni mesaj', x + 50, yy + 44, 17, INK, 'left', 900);
  g.save(); g.beginPath(); g.rect(x + 12, yy + 54, w - 24, 34); g.clip(); txt(g, st.notifTxt || '...', x + 50, yy + 68, 14, '#4a5164', 'left', 700); g.restore();
}
// kilit ekranı + bildirimi YARIYA çekip gizlice okuma: p.notif = 0..1 kart iner, p.peek = 0..1 parmakla aşağı çekilen önizleme
function paintLock(g, st, T) {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2b3170'); gr.addColorStop(1, '#141634'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  txt(g, st.clock || '23:48', 128, 120, 56, '#ffffff', 'center', 800); txt(g, 'Salı, 9 Aralık', 128, 160, 15, '#c9d1e8', 'center', 700);
  const k = typeof st.notif === 'number' ? st.notif : 1; notifCard(g, 10, 196, 236, st, T, k);
  const pk = st.peek || 0;
  if (pk > 0) { // aşağı çekilen genişletilmiş önizleme: mesajın tamamı okunur, sohbet AÇILMAZ (görüldü düşmez)
    const y0 = 196 + 96, hh = 150 * sm(pk); g.save(); g.beginPath(); g.rect(10, y0, 236, hh); g.clip();
    g.fillStyle = 'rgba(250,250,252,.97)'; rr(g, 10, y0 - 18, 236, 168, 18); g.fill();
    g.font = '700 15px sans-serif'; const words = String(st.notifFull || st.notifTxt || '').split(' '); let line = '', yy = y0 + 18; for (const w of words) { const t2 = line ? line + ' ' + w : w; if (g.measureText(t2).width > 200 && line) { txt(g, line, 24, yy, 15, INK, 'left', 700); line = w; yy += 22; } else line = t2; } if (line) txt(g, line, 24, yy, 15, INK, 'left', 700);
    g.fillStyle = '#e8ecf3'; rr(g, 24, y0 + 112, 98, 26, 13); g.fill(); txt(g, 'Yanıtla', 73, y0 + 125, 12, '#5d6475', 'center', 800); g.fillStyle = '#e8ecf3'; rr(g, 132, y0 + 112, 100, 26, 13); g.fill(); txt(g, 'Okundu yap', 182, y0 + 125, 12, '#5d6475', 'center', 800);
    g.restore();
    // çeken parmak ipucu (yarıda durur)
    const fy = y0 + hh - 6; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(128, fy, 10, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, fy - 14); g.lineTo(128, fy - 40); g.stroke();
    if (pk > 0.9) { g.fillStyle = '#e2504a'; rr(g, 46, 470, 164, 28, 14); g.fill(); txt(g, 'sohbet açılmadı', 128, 484, 13, '#fff', 'center', 800); }
  }
  g.fillStyle = 'rgba(255,255,255,.7)'; rr(g, 88, 500, 80, 5, 3); g.fill();
}
// Ayarlar > Gizlilik: satırlar hizalı; anahtar satırın SAĞINDA, yazı solda ve kesilmez (MASTER §17.6)
function paintPrivacy(g, st, T) {
  g.fillStyle = '#f2f4f8'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#1f8f78'; g.fillRect(0, 0, 256, 60); txt(g, '‹  Gizlilik', 14, 31, 20, '#fff', 'left', 800);
  const on = st.toggle === 'on', kk = st.toggleK ?? (on ? 1 : 0);
  const rows = [['Son görülme', 'Kişilerim', null], ['Profil fotoğrafı', 'Herkes', null], ['Okundu bilgisi', null, kk]];
  rows.forEach(([a, b, sw], i) => { const y = 74 + i * 64, hl = sw !== null; g.fillStyle = hl ? '#ffffff' : '#fbfcfe'; g.fillRect(0, y, 256, 62); g.fillStyle = '#e3e7ee'; g.fillRect(14, y + 61, 242, 1);
    txt(g, a, 16, y + (hl ? 22 : 24), 16, INK, 'left', 800);
    if (b) txt(g, b, 16, y + 44, 13, '#7a8194', 'left', 700);
    else { txt(g, kk > 0.5 ? 'Açık' : 'Kapalı', 16, y + 44, 13, kk > 0.5 ? '#2f8cf0' : '#7a8194', 'left', 700);
      const sx = 190, sy = y + 18, c = new THREE.Color('#b8bdc9').lerp(new THREE.Color('#2f8cf0'), kk); g.fillStyle = '#' + c.getHexString(); rr(g, sx, sy, 50, 28, 14); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + 14 + kk * 22, sy + 14, 11, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1.5; g.stroke(); } });
  g.fillStyle = '#7a8194'; g.font = '700 12px sans-serif'; const note = 'Kapatırsan karşı tarafın okundu bilgisini de göremezsin.'; let line = '', yy = 290; for (const w of note.split(' ')) { const t2 = line ? line + ' ' + w : w; if (g.measureText(t2).width > 224 && line) { txt(g, line, 16, yy, 12, '#7a8194', 'left', 700); line = w; yy += 17; } else line = t2; } txt(g, line, 16, yy, 12, '#7a8194', 'left', 700);
}

// ---------------- yardımcı geometri ----------------
function glyphTex(ch, col) { const t = canvasTex(128, 128); const g = t.userData.g; g.font = '900 110px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = INK; g.strokeText(ch, 64, 70); g.fillStyle = col; g.fillText(ch, 64, 70); return t; }
function billboard(tex, w, h) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); m.layers.set(1); return m; }
function labelTex(text, bg = NAVY, fg = GOLD, w = 512, h = 128) { const t = canvasTex(w, h), g = t.userData.g; g.fillStyle = bg; rr(g, 6, 6, w - 12, h - 12, 22); g.fill(); g.strokeStyle = fg; g.lineWidth = 6; g.stroke(); let fs = 56; g.font = `900 ${fs}px "Segoe UI Black", sans-serif`; while (g.measureText(text).width > w - 50 && fs > 20) { fs -= 2; g.font = `900 ${fs}px "Segoe UI Black", sans-serif`; } txt(g, text, w / 2, h / 2 + 2, fs, fg); return t; }
function makeGlove(big = 1) {
  const grp = new THREE.Group(); const W = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), K = new THREE.MeshBasicMaterial({ color: '#1a1220', side: THREE.BackSide, toneMapped: false });
  const parts = {};
  const part = (name, geo, x, y, z, rx = 0, ry = 0, rz = 0) => { const pg = new THREE.Group(); pg.position.set(x, y, z); pg.rotation.set(rx, ry, rz); const a = new THREE.Mesh(geo, W), b = new THREE.Mesh(geo, K); [a, b].forEach((m) => { m.layers.set(1); }); b.scale.setScalar(1.18); pg.add(b); pg.add(a); grp.add(pg); parts[name] = pg; return pg; };
  part('palm', new THREE.SphereGeometry(0.034 * big, 14, 10).scale(1, 1.15, 0.7), 0, 0, 0);
  for (let i = 0; i < 4; i++) part('f' + i, new THREE.CapsuleGeometry(0.0085 * big, 0.036 * big, 4, 8), 0.034 * big, (0.03 - i * 0.019) * big, 0.006 * big, 0, 0, Math.PI / 2);
  part('thumb', new THREE.CapsuleGeometry(0.0095 * big, 0.034 * big, 4, 8), 0.016 * big, 0.034 * big, 0.02 * big, 0, 0, -0.5);
  grp.userData.parts = parts; return grp;
}

// ---------------- nesne kayıt defteri ----------------
export const PROPS = {
  glove: { make: () => makeGlove(1) },
  // --- koltuklar (karakterin altında, sırtlık arkada) ---
  seat_chair: { make: (col = '#8a4b3c') => { const g = new THREE.Group(); box(g, 0.56, 0.07, 0.5, 0, 0.425, 0, col); box(g, 0.56, 0.6, 0.07, 0, 0.76, -0.23, col); for (const [dx, dz] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]]) box(g, 0.05, 0.4, 0.05, dx, 0.2, dz, '#3b2d26'); return g; } },
  seat_stool: { make: (col = '#b0472c') => { const g = new THREE.Group(); cyl(g, 0.22, 0.06, 0, 0.47, 0, col); cyl(g, 0.03, 0.46, 0, 0.23, 0, '#3a2a22', { seg: 8 }); cyl(g, 0.16, 0.03, 0, 0.02, 0, '#3a2a22'); return g; } },
  seat_armchair: { make: (col = '#6a4fa0') => { const g = new THREE.Group(); box(g, 0.8, 0.36, 0.62, 0, 0.24, 0, col); box(g, 0.8, 0.6, 0.14, 0, 0.62, -0.26, col); for (const sx of [-1, 1]) box(g, 0.12, 0.3, 0.62, sx * 0.4, 0.52, 0, col); box(g, 0.56, 0.06, 0.46, 0, 0.44, 0.04, '#ffffff22' === col ? col : lam(new THREE.Color(col).offsetHSL(0, 0, 0.08))); return g; } },
  seat_sofa: { make: (col = '#2f6b72') => { const g = new THREE.Group(); const w = 2.4; box(g, w, 0.34, 0.86, 0, 0.27, 0, col); box(g, w, 0.62, 0.2, 0, 0.74, -0.34, col); for (const sx of [-1, 1]) box(g, 0.2, 0.32, 0.86, sx * (w / 2 - 0.1), 0.6, 0, col); for (const sx of [-0.5, 0.5]) box(g, w * 0.42, 0.06, 0.66, sx * w * 0.44, 0.47, 0.05, lam(new THREE.Color(col).offsetHSL(0, 0, 0.07))); return g; } },
  // --- masa / iş istasyonu ---
  desk: { make: (p) => { const g = new THREE.Group(); const w = p.w || 1.2, d = p.d || 0.7, h = p.h || 0.74; box(g, w, 0.06, d, 0, h, 0, p.col || '#c8ab83'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.06, h - 0.03, 0.06, sx * (w / 2 - 0.08), (h - 0.03) / 2, sz * (d / 2 - 0.08), '#3b2d26'); return g; } },
  monitor: { make: (p) => { const g = new THREE.Group(); const w = p.w || 0.62, h = p.h || 0.4; box(g, w + 0.06, h + 0.06, 0.05, 0, h / 2 + 0.14, 0, '#2d3140'); box(g, 0.05, 0.12, 0.05, 0, 0.07, -0.02, '#2d3140'); box(g, 0.26, 0.02, 0.18, 0, 0.01, 0, '#2d3140'); const s = screenProp(w, h, p.screen || 'lab', p.res); s.position.set(0, h / 2 + 0.14, 0.03); g.add(s); g.userData.scr = s; return g; },
    anim: (m, tl, p) => paintScreen(m.userData.scr.userData.tex, p.screen || 'lab', tl, p) },
  // dizüstü: kullanıcı +z tarafında (ry=PI ile kamera karşısındaki oturana döner; kameraya kapak sırtı), kapakta sade amblem; p.glow ekran ışığı yüze vurur
  laptop: { make: (p) => { const g = new THREE.Group(); box(g, 0.42, 0.025, 0.3, 0, 0.0125, 0, '#c9ced6'); const lid = new THREE.Group(); lid.position.set(0, 0.025, -0.14); lid.rotation.x = -0.25; g.add(lid); box(lid, 0.42, 0.28, 0.018, 0, 0.14, 0, '#b8bec8'); const s = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), basic(p.logo || '#ffcb66')); s.rotation.y = Math.PI; s.position.set(0, 0.15, -0.011); s.layers.set(1); lid.add(s); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.24), basic('#9fd0ff')); sc.position.set(0, 0.14, 0.011); sc.layers.set(1); lid.add(sc); return g; } },
  bigscreen: { make: (p) => { const g = new THREE.Group(); const w = p.w || 2.2, h = p.h || 1.3; box(g, w + 0.12, h + 0.12, 0.06, 0, 0, 0, '#22283a', false); const s = screenProp(w, h, p.screen, p.res || [768, 448]); s.position.z = 0.035; g.add(s); g.userData.scr = s; return g; },
    anim: (m, tl, p) => paintScreen(m.userData.scr.userData.tex, p.screen, tl, p) },
  // fare + büyük eldiven (yakın plan insert): tıklar, p.freezeAt'tan sonra parmak havada donar
  mousehand: { make: (p) => { const g = new THREE.Group(); const ms = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12).scale(0.75, 0.42, 1.1), lam('#e8ebf2')); ms.position.set(0, 0.03, 0); ms.castShadow = true; g.add(ms); box(g, 0.004, 0.02, 0.07, 0, 0.055, -0.03, '#9aa0ad', false);
      const pad = box(g, 0.34, 0.006, 0.3, 0, 0.003, 0, '#3b4a6a', false);
      const h = makeGlove(3.2); h.position.set(-0.02, 0.1, 0.06); h.rotation.set(-Math.PI / 2, 0, Math.PI / 2); g.add(h); g.userData.h = h;
      const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.36, 14), lam(p.sleeve || '#3f7fc1')); sl.rotation.x = Math.PI / 2; sl.position.set(-0.02, 0.1, 0.3); sl.castShadow = true; g.add(sl); return g; },
    anim: (m, tl, p) => { const h = m.userData.h, f = h.userData.parts.f0; const fz = p.freezeAt ?? 1e9; let lift; if (tl < fz) lift = Math.max(0, Math.sin(tl * (p.clickF || 4.5))) ** 8 * -0.5; else lift = -0.55 + Math.sin(tl * 30) * 0.015; f.rotation.y = lift; h.position.y = 0.1 + (tl > fz ? 0.01 : 0); } },
  // dört kule (aidiyet, kontrol, öz saygı, anlamlı varoluş); p.fallAt = [t,t,t,t]; p.showAt = etiket zamanları
  towers: { make: (p) => { const g = new THREE.Group(); const cols = ['#e2504a', '#4a8fe0', '#f2c14a', '#5cb85c'], L = p.labels || ['AİDİYET', 'KONTROL', 'ÖZ SAYGI', 'ANLAM']; g.userData.t = [];
      cols.forEach((c, i) => { const t = new THREE.Group(); t.position.set(-0.75 + i * 0.5, 0, 0); for (let k = 0; k < 5; k++) { const b = box(t, 0.24, 0.17, 0.24, 0, 0.085 + k * 0.175, 0, lam(c)); b.rotation.y = (k % 2) * 0.08; } const lab = billboard(labelTex(L[i], '#fffaf0', INK, 384, 96), 0.46, 0.115); lab.position.set(0, 1.08, 0); t.add(lab); t.userData.lab = lab; g.add(t); g.userData.t.push(t); }); return g; },
    anim: (m, tl, p, env) => { m.userData.t.forEach((t, i) => { const fa = (p.fallAt || [])[i] ?? 1e9;
      // her blok: önceden belirli bir yığın noktasına (yalnız kendi şeridinde, öne) düşer; üstteki önce düşer; küçük sekme
      t.children.forEach((b, k) => { if (b === t.userData.lab) return; const d0 = b.userData.d0 || (b.userData.d0 = { y: b.position.y, ry: b.rotation.y });
        const END = [[0, 0.085, 0, 0, 0.0], [-0.07, 0.085, 0.2, 0.0, 0.35], [0.08, 0.085, 0.22, 0.0, -0.5], [0.0, 0.255, 0.21, 0.0, 0.15], [0.03, 0.085, 0.4, 0.0, 0.9]][k];
        const dl = (4 - k) * 0.07, u = clamp((tl - fa - dl) / 0.48, 0, 1);
        if (k === 0 || u <= 0) { b.position.set(0, d0.y, 0); b.rotation.set(0, d0.ry, 0); return; }
        const fall = u * u, bounce = u > 0.82 ? Math.sin((u - 0.82) / 0.18 * Math.PI) * 0.025 : 0;
        b.position.set(END[0] * fall, d0.y + (END[1] - d0.y) * fall + bounce, END[2] * Math.min(1, u * 1.15));
        b.rotation.set(fall * (Math.PI / 2) * (k % 2 ? 1 : -1) * 0.98, d0.ry + END[4] * fall, fall * 0.12 * (k % 2 ? -1 : 1)); });
      const sa = (p.showAt || [])[i] ?? 0; t.userData.lab.visible = tl >= sa && tl < fa + 0.15; t.userData.lab.scale.setScalar(sm((tl - sa) / 0.3)); t.userData.lab.lookAt(env.cam.position); }); } },
  // anket kâğıdı: dört çubuk p.dropAt'te sertçe düşer
  paperbars: { make: (p) => { const g = new THREE.Group(); const tex = canvasTex(384, 512); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); m.rotation.x = -Math.PI / 2 + (p.tilt || 0.0); m.position.y = 0.005; m.layers.set(1); g.add(m); g.userData.tex = tex; return g; },
    anim: (m, tl, p) => { const { g } = m.userData.tex.userData; g.fillStyle = '#fffdf3'; g.fillRect(0, 0, 384, 512); txt(g, 'ANKET', 192, 40, 34, INK); const L = ['Aidiyet', 'Kontrol', 'Öz saygı', 'Anlam'], cols = ['#e2504a', '#4a8fe0', '#f2c14a', '#5cb85c']; const k = sm((tl - (p.dropAt || 1)) / 0.8); L.forEach((l, i) => { const x = 40 + i * 84, top = 140 + (1 - (0.9 - k * 0.7)) * 280; g.fillStyle = cols[i]; g.fillRect(x, top, 56, 430 - top); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x, top, 56, 430 - top); txt(g, l, x + 28, 462, 19, INK, 'center', 800); }); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(26, 120); g.lineTo(26, 432); g.lineTo(364, 432); g.stroke(); if (k > 0.5) { g.strokeStyle = '#e2504a'; g.lineWidth = 8; g.beginPath(); g.moveTo(300, 120); g.lineTo(330, 170); g.lineTo(350, 140); g.stroke(); } m.userData.tex.needsUpdate = true; } },
  // altın para kulesi: p.count(tl) adet
  coins: { make: (p) => { const g = new THREE.Group(); g.userData.c = []; for (let i = 0; i < 30; i++) { const c = cyl(g, 0.1, 0.025, ((i % 3) - 1) * 0.22, 0.0125 + Math.floor(i / 3) * 0.026, 0, '#ffc84a', { seg: 16 }); c.visible = false; g.userData.c.push(c); } return g; },
    anim: (m, tl, p) => { const n = Math.round(p.count ? p.count(tl) : 9); m.userData.c.forEach((c, i) => { c.visible = i < n; }); } },
  // tost makinesi: ekmek kararır, ince duman
  toaster: { make: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.22), lam('#c9ced6')); b.position.y = 0.11; b.castShadow = true; g.add(b); box(g, 0.3, 0.01, 0.04, 0, 0.225, -0.04, '#2d3140', false); box(g, 0.3, 0.01, 0.04, 0, 0.225, 0.04, '#2d3140', false); const t1 = box(g, 0.24, 0.12, 0.025, 0, 0.24, -0.04, '#d9a35a'); const t2 = box(g, 0.24, 0.12, 0.025, 0, 0.24, 0.04, '#d9a35a'); box(g, 0.03, 0.06, 0.03, 0.2, 0.15, 0, '#2d3140'); g.userData.t = [t1, t2];
      const sm0 = []; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 7) * 0.012, 12, 9), new THREE.MeshBasicMaterial({ color: '#c8c8d0', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false })); s.layers.set(1); g.add(s); sm0.push(s); } g.userData.sm = sm0; return g; },
    anim: (m, tl, p) => { const burn = sm((tl - (p.burnAt || 0)) / 3); m.userData.t.forEach((t) => t.material.color.set(new THREE.Color('#d9a35a').lerp(new THREE.Color('#3a2418'), burn))); const on = tl >= (p.smokeAt ?? 0.5); const rise = p.rise || 1.4; m.userData.sm.forEach((s, i) => { const u = ((tl * 0.35 + i / 14) % 1); s.visible = on; s.position.set(Math.sin(u * 6 + i) * 0.06 * (1 + u * 3), 0.3 + u * rise * (p.reach || 1.6), 0); s.scale.setScalar(0.6 + u * 2.4); s.material.opacity = 0.75 * (1 - u) * sm((tl - (p.smokeAt ?? 0.5)) / 0.8); }); } },
  // tavan yangın alarmı: kırmızı ışık + ses halkaları (p.at)
  alarm: { make: () => { const g = new THREE.Group(); cyl(g, 0.17, 0.06, 0, -0.03, 0, '#f4f4f0', { seg: 24 }); cyl(g, 0.12, 0.03, 0, -0.07, 0, '#e8e8e2', { seg: 24 }); const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), basic('#5a0d0d')); led.position.set(0.07, -0.08, 0.05); led.layers.set(1); g.add(led); g.userData.led = led;
      const rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 40), new THREE.MeshBasicMaterial({ color: '#ff4d3d', transparent: true, depthWrite: false, toneMapped: false })); r.layers.set(1); g.add(r); rings.push(r); } g.userData.r = rings; return g; },
    anim: (m, tl, p, env) => { const on = tl >= (p.at ?? 0) && tl <= (p.offAt ?? 1e9); const bl = on && Math.sin(tl * 16) > 0; m.userData.led.material.color.set(bl ? '#ff2a2a' : '#5a0d0d'); m.userData.led.scale.setScalar(bl ? 1.6 : 1); m.userData.r.forEach((r, i) => { const u = (tl * 1.6 + i / 3) % 1; r.visible = on; r.scale.setScalar(1 + u * 4); r.material.opacity = (1 - u) * 0.9; r.position.y = -0.08; r.lookAt(env.cam.position); }); } },
  // havlu: karakterin sağ eline bağlı, sallanır
  towel: { make: () => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.5, 4, 6), new THREE.MeshLambertMaterial({ color: '#e86a5a', side: THREE.DoubleSide })); t.position.y = -0.24; t.castShadow = true; g.add(t); g.userData.t = t; box(g, 0.33, 0.04, 0.02, 0, 0.0, 0, '#c9473a'); return g; },
    anim: (m, tl, p, env) => { const c = env.cur[p.who]; if (!c || !c.Tn.mesh.visible) { m.visible = false; return; } m.position.copy(c.hand); m.rotation.set(0, Math.atan2(env.cam.position.x - c.hand.x, env.cam.position.z - c.hand.z), Math.sin(tl * 10) * 0.6); } },
  // dosya yığını: p.who elinde, p.dropAt'ten sonra masada (p.dx,p.dy,p.dz)
  files: { make: () => { const g = new THREE.Group(); const cols = ['#e8b84a', '#4a8fe0', '#e2504a', '#f4efe3']; cols.forEach((c, i) => { const b = box(g, 0.34, 0.035, 0.26, (i % 2) * 0.02, i * 0.037, 0, c); b.rotation.y = (i - 1.5) * 0.06; }); return g; },
    anim: (m, tl, p, env) => { const c = env.cur[p.who]; if (tl < (p.dropAt ?? 1e9) && c && c.Tn.mesh.visible) { m.position.copy(c.hand).add(new THREE.Vector3(0, -0.02, 0.06)); m.rotation.set(0.3, 0, 0); } else { m.position.set(env.ox + p.dx, p.dy, p.dz); m.rotation.set(0, 0.2, 0); } } },
  // masadaki telefon (yüzü yukarı / yüzüstü); p.flipAt sonrası yüzüstü
  phoneTable: { make: (p) => { const ph = makePhone(); ph.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.add(ph); g.userData.ph = ph; return g; },
    anim: (m, tl, p, env) => { const ph = m.userData.ph; const f = p.flipAt !== undefined ? sm((tl - p.flipAt) / 0.5) : 0;
      ph.quaternion.setFromEuler(new THREE.Euler(0, p.rz || 0, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), f * Math.PI));
      ph.position.y = 0.014 + f * 0.009 + Math.sin(f * Math.PI) * 0.14 + (p.buzzAt !== undefined && tl > p.buzzAt && tl < p.buzzAt + 1.2 ? Math.abs(Math.sin(tl * 60)) * 0.006 : 0); ph.position.x = (p.buzzAt !== undefined && tl > p.buzzAt && tl < p.buzzAt + 1.2) ? Math.sin(tl * 70) * 0.006 : 0; paintPhone(ph, typeof p.ps === 'function' ? p.ps(tl) : (p.ps || {}), tl); } },
  // ince belli çay bardağı + tabak
  tea: { make: () => { const g = new THREE.Group(); cyl(g, 0.075, 0.012, 0, 0.006, 0, '#f4f0e8', { seg: 20 }); const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.034, 0.11, 16), new THREE.MeshLambertMaterial({ color: '#b5532a', transparent: true, opacity: 0.88 })); gl.position.y = 0.07; g.add(gl); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.03, 16), new THREE.MeshLambertMaterial({ color: '#c96a3a' })); w.position.y = 0.07; g.add(w); return g; } },
  coffee: { make: () => { const g = new THREE.Group(); cyl(g, 0.07, 0.012, 0, 0.006, 0, '#f4f0e8'); cyl(g, 0.05, 0.08, 0, 0.05, 0, '#ffffff', { r2: 0.055 }); const st = []; for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false })); s.layers.set(1); g.add(s); st.push(s); } g.userData.st = st; return g; },
    anim: (m, tl) => { m.userData.st.forEach((s, i) => { const u = (tl * 0.4 + i / 4) % 1; s.position.set(Math.sin(u * 7 + i) * 0.02, 0.1 + u * 0.25, 0); s.scale.setScalar(1 + u * 2); s.material.opacity = 0.45 * (1 - u); }); } },
  // büyük duvar saati; p.spin = [t0, t1, dakika] aralığında yelkovan hızla döner
  clock: { make: (p) => { const g = new THREE.Group(); const r = p.r || 0.5; const face = canvasTex(256, 256), c = face.userData.g; c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 122, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); c.lineTo(128 + Math.sin(a) * 116, 128 - Math.cos(a) * 116); c.lineWidth = i % 3 ? 4 : 9; c.stroke(); }
      box(g, r * 2 + 0.1, r * 2 + 0.1, 0.06, 0, 0, 0, '#3a2a22', false); const f = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: face, toneMapped: false })); f.position.z = 0.035; f.layers.set(1); g.add(f);
      const hand = (len, w, col) => { const pg = new THREE.Group(); pg.position.z = 0.06; const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.02), basic(col)); m.position.y = len / 2 - 0.03; m.layers.set(1); pg.add(m); g.add(pg); return pg; };
      g.userData.h = hand(r * 0.55, 0.06, INK); g.userData.m = hand(r * 0.82, 0.04, INK); g.userData.s = hand(r * 0.88, 0.015, '#d83a3a'); return g; },
    anim: (m, tl, p) => { const [a, b, mins] = p.spin || [0, 0, 0]; const base = p.min || 10; const k = sm((tl - a) / Math.max(0.01, b - a)); const mm = base + k * mins + tl / 60; m.userData.m.rotation.z = -mm / 60 * 6.283; m.userData.h.rotation.z = -((p.hour || 9) + mm / 60) / 12 * 6.283; m.userData.s.rotation.z = -tl * 6.283 / 3 * (k > 0 && k < 1 ? 8 : 1); } },
  // sahne içi pano (Kehanet tipi): p.draw = 'title' | 'list' ...; canvas 3B panoda
  board: { make: (p) => { const g = new THREE.Group(); const w = p.w || 1.6, h = p.h || 1.0; box(g, w + 0.1, h + 0.1, 0.05, 0, 0, 0, p.frame || '#3a2a22', false); const tex = canvasTex(p.res?.[0] || 640, p.res?.[1] || Math.round(640 * h / w)); const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.z = 0.03; s.layers.set(1); g.add(s); g.userData.tex = tex; if (p.stand) { box(g, 0.05, 1.2, 0.05, -w / 2 + 0.1, -h / 2 - 0.55, -0.05, '#3a2a22'); box(g, 0.05, 1.2, 0.05, w / 2 - 0.1, -h / 2 - 0.55, -0.05, '#3a2a22'); } return g; },
    anim: (m, tl, p) => { const tex = m.userData.tex, { g, w, h } = tex.userData; g.setTransform(1, 0, 0, 1, 0, 0); (BOARDS[p.draw] || SCREENS[p.draw] || BOARDS.title)(g, w, h, tl, p); tex.needsUpdate = true; } },
  robot: { make: (p) => { const g = new THREE.Group(); const c1 = p.c1 || '#9fb3c8', c2 = p.c2 || '#e2504a'; box(g, 0.6, 0.7, 0.4, 0, 0.75, 0, c1); box(g, 0.5, 0.42, 0.42, 0, 1.35, 0, c1); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), basic(c2)); e.position.set(sx * 0.12, 1.38, 0.22); g.add(e); box(g, 0.14, 0.5, 0.14, sx * 0.18, 0.25, 0, '#555d70'); const a = box(g, 0.12, 0.5, 0.12, sx * 0.4, 0.8, 0, '#555d70'); a.userData.arm = sx; } return g; },
    anim: (m, tl, p, env) => { m.rotation.y = Math.atan2(env.cam.position.x - m.position.x, env.cam.position.z - m.position.z) * 0.6; m.position.y = (p.y || 0) + Math.abs(Math.sin(tl * 2 + (p.x || 0))) * 0.02; } },
  heart: { make: () => { const t = canvasTex(128, 128), g = t.userData.g; g.fillStyle = '#e2504a'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(10, 70, 24, 20, 64, 46); g.bezierCurveTo(104, 20, 118, 70, 64, 108); g.fill(); g.stroke(); return billboard(t, 0.26, 0.26); },
    anim: (m, tl, p, env) => { m.lookAt(env.cam.position); m.scale.setScalar(sm(tl / 0.3) * (1 + 0.18 * Math.max(0, Math.sin(tl * 9))) * (p.s || 1)); } },
  // göğüste sıkışma: daralan halkalar
  squeeze: { make: () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 36), new THREE.MeshBasicMaterial({ color: '#ff5a4a', transparent: true, depthWrite: false, toneMapped: false })); r.layers.set(1); g.add(r); } return g; },
    anim: (m, tl, p, env) => { m.lookAt(env.cam.position); m.children.forEach((r, i) => { const u = (tl * 0.9 + i / 3) % 1; r.scale.setScalar(1.6 - u * 1.2); r.material.opacity = Math.sin(u * Math.PI) * 0.85; }); } },
  qmark: { make: () => billboard(glyphTex('?', '#8a63d2'), 0.26, 0.26), anim: (m, tl, p, env) => { m.lookAt(env.cam.position); m.scale.setScalar(sm(tl / 0.3) * (p.s || 1)); m.position.y += Math.sin(tl * 3) * 0.03; } },
  exclaim: { make: () => billboard(glyphTex('!', '#e2504a'), 0.26, 0.26), anim: (m, tl, p, env) => { m.lookAt(env.cam.position); m.scale.setScalar(sm(tl / 0.25) * (p.s || 1)); } },
  zzz: { make: () => billboard(glyphTex('…', '#5a6a8a'), 0.3, 0.3), anim: (m, tl, p, env) => { m.lookAt(env.cam.position); } },
  // bilgisayar başına takılan küçük ayna (fMRI) / yatak kayar
  mrbed: { make: () => { const g = new THREE.Group(); box(g, 0.7, 0.12, 2.2, 0, 0, 0, '#f4f7fb'); return g; } },
  // MR minderi: x ekseninde uzun, p.who'nun tabanına bağlı kayar (kişi masaya gömülmez, minderle birlikte tünele girer)
  mrpad: { make: () => { const g = new THREE.Group(); box(g, 2.0, 0.07, 0.62, 0, 0.035, 0, '#9cc9e4'); box(g, 0.36, 0.1, 0.5, -0.78, 0.12, 0, '#ffffff'); return g; },
    anim: (m, tl, p, env) => { const c = env.cur[p.who]; if (c && c.sid === env.s.i) m.position.x = env.ox + Math.min(p.x0 ?? 0.5, c.wx - env.ox + (p.dx ?? -0.92)); } },
  bus: { make: () => { const g = new THREE.Group(); box(g, 5.2, 1.9, 1.4, 0, 1.25, 0, '#e2504a'); box(g, 5.0, 0.7, 0.02, 0, 1.6, 0.71, lam('#a9d4ef')); for (const x of [-1.8, 1.8]) { const w = cyl(g, 0.32, 0.25, x, 0.32, 0.6, '#222', { rx: Math.PI / 2 }); } box(g, 5.2, 0.12, 1.42, 0, 0.3, 0, '#f2c14a'); return g; },
    anim: (m, tl, p, env) => { const k = tl < (p.stopAt || 2) ? 1 - sm(tl / (p.stopAt || 2)) : -sm((tl - (p.goAt || 5)) / 2.2); m.position.x = env.ox + (p.x || 0) + k * 9; } },
  rings: { make: () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.01, 6, 36), new THREE.MeshBasicMaterial({ color: p0col, transparent: true, depthWrite: false, toneMapped: false })); r.layers.set(1); g.add(r); } return g; },
    anim: (m, tl, p, env) => { m.lookAt(env.cam.position); m.children.forEach((r, i) => { const u = (tl * 1.2 + i / 3) % 1; r.scale.setScalar(1 + u * 3); r.material.opacity = (1 - u) * 0.8; r.material.color.set(p.col || '#ff4d3d'); }); } },
};
const p0col = '#ff4d3d';

// ---------------- sahne içi panolar ----------------
export const BOARDS = {
  title(g, W, H, t, p) { g.fillStyle = p.bg || '#1f4a3c'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 3; g.strokeRect(10, 10, W - 20, H - 20); if (p.kicker) txt(g, p.kicker, W / 2, H * 0.2, Math.round(H * 0.09), '#cfe8dc', 'center', 800); txt(g, p.title || '', W / 2, H * 0.45, Math.round(H * 0.17), '#fffaf0'); if (p.sub) txt(g, p.sub, W / 2, H * 0.7, Math.round(H * 0.1), GOLD, 'center', 900); },
  stat(g, W, H, t, p) { g.fillStyle = NAVY; g.fillRect(0, 0, W, H); const k = sm((t - (p.at || 0)) / 1.2); txt(g, p.kicker || '', W / 2, H * 0.16, Math.round(H * 0.08), '#c9d1e8', 'center', 800); txt(g, '%' + Math.round((p.value || 90) * k), W / 2, H * 0.45, Math.round(H * 0.3), GOLD); g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, W * 0.1, H * 0.7, W * 0.8, H * 0.08, H * 0.04); g.fill(); g.fillStyle = GOLD; rr(g, W * 0.1, H * 0.7, W * 0.8 * k * (p.value || 90) / 100, H * 0.08, H * 0.04); g.fill(); txt(g, p.label || '', W / 2, H * 0.88, Math.round(H * 0.075), '#fff', 'center', 800); },
  list(g, W, H, t, p) { g.fillStyle = p.bg || '#f6f1e6'; g.fillRect(0, 0, W, H); txt(g, p.title || '', W / 2, H * 0.12, Math.round(H * 0.09), INK); (p.items || []).forEach((it, i) => { const at = (p.at || [])[i] ?? i * 0.8; if (t < at) return; const k = sm((t - at) / 0.35), y = H * (0.28 + i * 0.17); g.globalAlpha = k; g.fillStyle = it.c || '#e2504a'; g.beginPath(); g.arc(W * 0.1, y, H * 0.035, 0, 7); g.fill(); txt(g, it.t, W * 0.16, y + 2, Math.round(H * 0.07), INK, 'left', 800); if (it.mark) txt(g, it.mark, W * 0.9, y + 2, Math.round(H * 0.08), it.mark === '✕' ? '#e2504a' : '#2f9a5a'); g.globalAlpha = 1; }); },
  map(g, W, H, t, p) { g.fillStyle = '#123'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b4a63'; for (const [x, y, rx, ry] of [[.22, .38, .12, .14], [.27, .68, .06, .13], [.5, .34, .08, .1], [.53, .6, .07, .13], [.7, .38, .16, .13], [.82, .7, .06, .05]]) { g.beginPath(); g.ellipse(x * W, y * H, rx * W, ry * H, 0, 0, 7); g.fill(); }
    const n = Math.min(62, Math.floor((t - (p.at || 0)) * 22)); let s = 7; for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const x = (0.1 + (s / 233280) * 0.82) * W; s = (s * 9301 + 49297) % 233280; const y = (0.22 + (s / 233280) * 0.6) * H; g.fillStyle = GOLD; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    const cnt = Math.min(1486, Math.round(sm((t - (p.at || 0)) / 2.6) * 1486)); g.fillStyle = NAVY; rr(g, W * 0.05, H * 0.84, W * 0.9, H * 0.13, H * 0.065); g.fill(); txt(g, `${n} ÜLKE · ${cnt.toLocaleString('tr-TR')} KİŞİ`, W / 2, H * 0.905, Math.round(H * 0.075), GOLD); },
  compare(g, W, H, t, p) { g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, W, H); const k = sm((t - (p.at || 0)) / 0.5); g.globalAlpha = k; [[p.a, p.am, '#e2504a', 0.27], [p.b, p.bm, '#2f9a5a', 0.73]].forEach(([s, mk, c, x]) => { g.fillStyle = c; rr(g, W * (x - 0.21), H * 0.18, W * 0.42, H * 0.64, 22); g.fill(); txt(g, s || '', W * x, H * 0.42, Math.round(H * 0.085), '#fff'); txt(g, mk || '', W * x, H * 0.64, Math.round(H * 0.16), '#fff'); }); g.globalAlpha = 1; },
};
