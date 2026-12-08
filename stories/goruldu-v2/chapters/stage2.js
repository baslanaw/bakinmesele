// stage.js — storyboard sürücülü sahneleme motoru (MASTER-KURALLAR §15).
// Cümle başına çekimler, çekim başına mekân + kamera + oyuncular + olaylar. Ekranda yazı yok.
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath } from '/engine/src/camera.js';
import { camForFormat, charScaleForFormat } from '/engine/src/aspect.js';
import { ZONES, ZS } from './zones.js';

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
// ---------------- kamera hazır ayarları ----------------
const CAMS = {
  wide: [0, 1.75, 5.6, 0, 1.45, -1, 40], mid: [0, 1.5, 3.9, 0, 1.3, 0, 36], close: [0.35, 1.45, 2.9, 0.2, 1.3, 0.5, 32], left: [-2.2, 1.55, 4.2, 0.4, 1.3, 0, 36], right: [2.2, 1.55, 4.2, -0.4, 1.3, 0, 36],
  low: [-1.2, 0.9, 3.8, 0.2, 1.3, 0, 38], over: [1.6, 1.9, 4.6, -0.2, 1.2, -0.5, 38], twoshot: [0, 1.45, 3.7, 0, 1.3, 0, 36],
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
  blocks: () => { const g = new THREE.Group(); const cols = ['#e2504a', '#4a8fe0', '#f2c14a', '#5cb85c']; g.userData.towers = [];
    cols.forEach((c, i) => { const t = new THREE.Group(); t.position.set(-0.75 + i * 0.5, 0.78, 0); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.22), lam(c)); b.position.y = 0.1 + k * 0.205; b.castShadow = true; t.add(b); } g.add(t); g.userData.towers.push(t); });
    const tb = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.8), lam('#a8744c')); tb.position.y = 0.72; tb.castShadow = true; g.add(tb);
    for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), lam('#3b2d26')); l.position.set(sx * 1.1, 0.35, 0); g.add(l); } return g; },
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
  if (st.toggle) { const on = st.toggle === 'on'; g.fillStyle = '#fff'; g.fillRect(0, 70, 256, 130); g.fillStyle = '#2a1f33'; g.font = '900 26px sans-serif'; g.textAlign = 'left'; g.fillText('Okundu bilgisi', 20, 120); g.fillStyle = on ? '#2f8cf0' : '#b8bdc9'; g.beginPath(); g.roundRect(160, 100, 76, 40, 20); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(on ? 216 : 180, 120, 16, 0, 7); g.fill(); g.fillStyle = '#5d6475'; g.font = '700 20px sans-serif'; g.fillText(on ? 'Açık' : 'Kapalı', 20, 170); ph.userData.tex.needsUpdate = true; return; }
  let y = 80; if (st.msg) y += bub(st.msg, y, true, st.ticks) + 14; if (st.reply) y += bub(st.reply, y, false) + 14;
  if (st.typing) { g.fillStyle = '#eef0f5'; g.strokeStyle = '#2a1f33'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(10, y, 80, 36, 18); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = '#aeb4c2'; g.beginPath(); g.arc(30 + i * 20, y + 18 - Math.abs(Math.sin(t * 5 + i * 0.8)) * 6, 5, 0, 7); g.fill(); } }
  if (st.time) { g.fillStyle = '#5d6475'; g.font = '900 34px sans-serif'; g.textAlign = 'center'; g.fillText(st.time, 128, 470); }
  ph.userData.tex.needsUpdate = true;
}
// ---------------- ana sahne ----------------
const GEST = { wave: 1.6, point: 2, chest: 2.2, head: 2.2, shrug: 1.2, clap: 1.8, laugh: 2, sweat: 2.5, nod: 1.2, shake: 1.2, jump: 0.7 };

export const ZONE_IDS = ZONES.map((z) => z.id);
export function createStage(ctx, ch, board, cast) {
  const { scene } = ctx;
  const root = new THREE.Group(); scene.add(root);
  const locs = {}, anims = {};
  const hemi = new THREE.HemisphereLight('#fff2e0', '#c9bcb0', 3.0); scene.add(hemi);
  const key = new THREE.SpotLight('#ffe7b8', 9, 34, Math.PI / 2.2, 0.5, 1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04; key.shadow.radius = 3; scene.add(key); scene.add(key.target);
  const fill = new THREE.PointLight('#cfe0ff', 2.0, 18, 1); scene.add(fill);
  ZONES.forEach((z, i) => { const g = new THREE.Group(); g.position.set(i * ZS, 0, 0); const c = {}; z.build(g, c); root.add(g); locs[z.id] = { g, c, x: i * ZS, idx: i, key }; if (c.anim) anims[z.id] = c.anim; });
  const zoneIds = ZONES.map((z) => z.id);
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
    const loc = locs[s.loc] || locs.bus, o = loc.x, seg = (s.b - s.a) / cams.length;
    cams.forEach((cn, j) => {
      let c = Array.isArray(cn) ? cn : (CAMS[cn] || CAMS.wide);
      if (cn === 'phone' && false) { const h = (s.cast || []).find((x) => (s.events || []).some((e) => e.who === x.id && e.act === 'phone')); const hx = h ? h.x : 0, hz = h ? h.z : 0.5; c = [hx + 0.6, 1.5, hz + 2.8, hx + 0.1, 1.45, hz + 0.2, 34]; }
      const first = si === 0 && j === 0;
      { const kf = camForFormat({ t: s.a + seg * j - ch.start, pos: [c[0], c[1], c[2]], look: [c[3], c[4], c[5]], fov: c[6], move: first ? undefined : 'glide', dur: (j === 0 && si > 0 && shots[si - 1].loc !== s.loc) ? 0.55 : Math.min(1.0, seg), creep: 0, drift: 0.02 }, ctx, { chestY: ctx.shortCam?.chestY ?? 1.05, shortDistanceScale: ctx.shortCam?.dist }); kf.pos = [kf.pos[0] + o, kf.pos[1], kf.pos[2]]; kf.look = [kf.look[0] + o, kf.look[1], kf.look[2]]; keys.push(kf); }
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
    const loc = locs[s.loc] || locs.bus, ox = loc.x;
    { const u = clamp(cam.position.x / ZS, 0, ZONES.length - 1), i0 = Math.floor(u), i1 = Math.min(ZONES.length - 1, i0 + 1), k = u - i0;
      for (const [n, l] of Object.entries(locs)) l.g.visible = Math.abs(l.idx - u) <= 1.6 || n === s.loc;
      const L0 = locs[zoneIds[i0]].c.light || {}, L1 = locs[zoneIds[i1]].c.light || L0;
      const mixc = (a, b, t) => new THREE.Color(a || '#ffffff').lerp(new THREE.Color(b || a || '#ffffff'), t);
      const kc = L0.key || ['#ffe7b8', 8], kc1 = L1.key || kc; key.color.copy(mixc(kc[0], kc1[0], k)); key.intensity = kc[1] + (kc1[1] - kc[1]) * k;
      const fc = L0.fill || ['#cfe0ff', 2], fc1 = L1.fill || fc; fill.color.copy(mixc(fc[0], fc1[0], k)); fill.intensity = fc[1] + (fc1[1] - fc[1]) * k;
      const am = L0.amb || ['#fff2e0', '#c9bcb0', 3], am1 = L1.amb || am; hemi.color.copy(mixc(am[0], am1[0], k)); hemi.groundColor.copy(mixc(am[1], am1[1], k)); hemi.intensity = am[2] + (am1[2] - am[2]) * k;
      const zx = Math.round(u) * ZS; key.position.set(zx + 1.8, 4.2, 4.6); key.target.position.set(zx, 1, 0); key.target.updateMatrixWorld();
      fill.position.set(zx - 2.5, 2.6, 2.4);
      for (const [n, fn] of Object.entries(anims)) if (locs[n].g.visible) fn(T); }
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
      let arms2 = {}, extra = { bob: 0, dx: 0, y: c.y || 0, sweat: 0, laugh: 0, lean: 0, scaleY: 1 };
      let hasPhone = I.phone, ps = { ...I.ps };
      if (I.glide && I.from) { const k = sm(ts / 0.8); x = I.from[0] + (I.x - I.from[0]) * k; z = I.from[1] + (I.z - I.from[1]) * k; if (k < 1) { extra.bob = Math.abs(Math.sin(ts * 9)) * -7; flip = I.x < I.from[0]; } }
      for (const ev of evs) {
        if (ev.who !== id) continue; const te = ts - (ev.t || 0); if (te < 0) continue;
        switch (ev.act) {
          case 'walk': { const k = sm(te / (ev.dur || 1.5)); x = I.x + ((ev.x ?? I.x) - I.x) * k; z = I.z + ((ev.z ?? I.z) - I.z) * k; if (k < 1) { extra.bob = Math.abs(Math.sin(te * 9)) * -7; } if (ev.x != null && ev.x < I.x) flip = true; else if (ev.x != null && ev.x > I.x) flip = false; break; }
          case 'expr': e = ev.e || e; break;
          case 'phone': hasPhone = true; ps = { ...ps, ...ev }; break;
          case 'phone_off': hasPhone = false; break;
          case 'sit': extra.seated = true; break;
          case 'stand': extra.seated = false; break;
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
      if (c.sit && extra.seated === undefined) extra.seated = true;
      cur[id] = [x + ox + (c.zo || 0) * ZS, z];
      const wx = x + ox + extra.dx + (c.zo || 0) * ZS;
      if (bots[id]) { const r = bots[id]; r.visible = true; r.position.set(wx, extra.y, z); r.rotation.y = Math.atan2(cam.position.x - wx, cam.position.z - z); r.scale.setScalar(1 + (e === 'surprised' ? 0.05 : 0)); r.position.y += Math.abs(Math.sin(T * 2 + x)) * 0.02; continue; }
      const Tn = toons[id]; if (!Tn) continue;
      Tn.show();
      Tn.place(wx, extra.y, z, cam, [1, 1, 1], scale, 0, c.roll || 0, extra.scaleY);
      const holds = hasPhone;
      let lookDir = flip ? -0.35 : 0.35;
      { let best = null, bd = 1e9; for (const o2 of s.cast || []) { if (o2.id === id) continue; const p2 = cur[o2.id] || [o2.x + ox, o2.z]; const d2 = Math.abs(p2[0] - (x + ox)); if (d2 < bd) { bd = d2; best = p2; } } if (best && !I.glide && !(extra.bob)) lookDir = best[0] > x + ox ? 0.35 : -0.35; }
      const ph = id.length * 1.7 + x;
      extra.bob += Math.sin(T * 1.8 + ph) * 2.5;
      Tn.draw({
        mouth: id === 'mascot' ? talking : 0, blink: blinkAt(T, 7 + id.length * 5 + Math.round(x * 3), []), expr: id === 'mascot' && e === 'neutral' ? 'smile' : e,
        look: lookDir, lookY: 0, flip: false, tilt: Math.sin(T * 0.9 + ph) * 1.6, armL: arms2.L || [14, 8], armR: arms2.R || [14, 8], noArmR: holds, noArmL: holds,
        lean: extra.lean, seated: !!extra.seated, bob: extra.bob, sweat: extra.sweat, laughMarks: extra.laugh, lit: 1, shade: '#d6d0e4',
      });
      Tn.castFrom(key.position.clone());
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
        if (ev.name === 'blocks') { m.scale.setScalar(1); m.userData.towers.forEach((t, i) => { const fall = clamp((te - (7.2 + i * 0.7)) / 0.9, 0, 1); t.rotation.z = -fall * 1.45 * (i % 2 ? -1 : 1); t.position.y = 0.78 - fall * 0.34; }); }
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
    let whipBlur = 0; { const a0 = camPath.at(Math.max(0, tLocal - 0.01)).pos, a1 = camPath.at(tLocal + 0.01).pos; const spd = a0.distanceTo(a1) / 0.02; whipBlur = spd > 14 ? 26 : spd > 5 ? 12 : 0; }
        return { focus: 5.2, coc: 0, sat: 1.06, lift: [0.07, 0.065, 0.08], tint: [1, 1, 1], bloom: 0.2, vignette: 0.16, captions: false, blur: whipBlur || undefined };
  }
  return { frame, dispose, shots };
}
