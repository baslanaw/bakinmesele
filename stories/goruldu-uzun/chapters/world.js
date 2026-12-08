// world.js — "Görüldü" videosu için çok planlı 3D sahne motoru.
// Her bölüm: kendi mekânı (bus, lab, amfi, ofis, salon, kafe, vapur) + sesteki ana bağlı kamera kesmeleri
// (shot) + oyuncular (hero, diğerleri, anlatıcı maskot) + dünyadaki ekranlar (duvar TV'si, telefon).
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath } from '/engine/src/camera.js';
import { camForFormat, charScaleForFormat } from '/engine/src/aspect.js';
import { S as ILLUS } from './illus.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const V = (...a) => new THREE.Vector3(...a);
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });

// ---------- küçük yardımcılar ----------
function mk(g, geo, mat, x, y, z, cast = false) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m;
}
const box = (g, w, h, d, x, y, z, c, cast = true) => mk(g, new THREE.BoxGeometry(w, h, d), lam(c), x, y, z, cast);
const cyl = (g, r, h, x, y, z, c, seg = 14, cast = true) => mk(g, new THREE.CylinderGeometry(r, r, h, seg), lam(c), x, y, z, cast);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { c, g };
  return t;
}

// skyline şeridi (otobüs/kafe/vapur penceresi)
function skylineTex(day = '#bcd8f0', bld = ['#8aa6c9', '#d98c6a', '#a9b7cf', '#c9a58a']) {
  return canvasTex(1024, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, day); gr.addColorStop(1, '#f4ecd6');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let x = 0, i = 0;
    while (x < w) { const bw = 70 + (i * 37) % 90, bh = 90 + (i * 53) % 120; g.fillStyle = bld[i % bld.length]; g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = 'rgba(255,244,200,0.8)'; for (let k = 0; k < 3; k++) for (let j = 0; j < Math.floor(bh / 40); j++) g.fillRect(x + 10 + k * 22, h - bh + 10 + j * 36, 12, 18);
      x += bw + 6; i++; }
  });
}

// ---------- ekranlar: illus.js sahnelerini dünyaya yansıtır ----------
function makeScreen(w, h) {
  const geo = new THREE.PlaneGeometry(w, h);
  const tex = canvasTex(1400, 500, (g) => { g.fillStyle = '#111'; g.fillRect(0, 0, 1400, 500); });
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  m.layers.set(1);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, h + 0.2, 0.08), lam('#2b2d42'));
  const grp = new THREE.Group(); grp.add(frame); m.position.z = 0.05; grp.add(m);
  grp.userData = { tex };
  return grp;
}
function paintScreen(scr, name, t) {
  const tex = scr.userData.tex, { g } = tex.userData, fn = ILLUS[name];
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff6e4'; g.fillRect(0, 0, 1400, 500);
  if (fn) { g.scale(5, 5); fn(g, 280, t); }
  g.restore(); tex.needsUpdate = true;
}

// ---------- telefon (3B) ----------
function makePhone() {
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.38, 0.025), lam('#2b2d42')));
  const tex = canvasTex(256, 512, () => {});
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.34), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  scr.position.z = 0.014; scr.layers.set(1); grp.add(scr);
  grp.userData = { tex };
  return grp;
}
function paintPhone(ph, st, t) {
  const { g } = ph.userData.tex.userData; g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#e6efe9'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#1f8f78'; g.fillRect(0, 0, 256, 60);
  g.fillStyle = '#fff'; g.font = '900 24px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(st.who || 'Görüldü', 18, 32);
  const bub = (txt, y, own, ticks) => {
    g.font = '800 20px sans-serif';
    const lines = []; let cur = '';
    for (const w of String(txt).split(' ')) { const test = cur ? cur + ' ' + w : w; if (cur && g.measureText(test).width > 170) { lines.push(cur); cur = w; } else cur = test; }
    lines.push(cur);
    const bw = 200, bh = 22 + lines.length * 26, x = own ? 256 - bw - 10 : 10;
    g.fillStyle = own ? '#d9fdd3' : '#fff'; g.strokeStyle = '#2a1f33'; g.lineWidth = 2.5;
    g.beginPath(); g.roundRect(x, y, bw, bh, 14); g.fill(); g.stroke();
    g.fillStyle = '#2a1f33'; lines.forEach((l, i) => g.fillText(l, x + 14, y + 24 + i * 26));
    if (ticks) { g.strokeStyle = ticks === 'blue' ? '#2f8cf0' : '#aeb4c2'; g.lineWidth = 3.5; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const dx of [0, 10]) { g.beginPath(); g.moveTo(x + bw - 40 + dx, y + bh - 14); g.lineTo(x + bw - 35 + dx, y + bh - 8); g.lineTo(x + bw - 25 + dx, y + bh - 21); g.stroke(); } }
    return bh;
  };
  let y = 80;
  if (st.msg) y += bub(st.msg, y, true, st.blueAt != null ? (t >= st.blueAt ? 'blue' : 'grey') : (st.ticks || null)) + 14;
  if (st.reply) y += bub(st.reply, y, false) + 14;
  if (st.typing) { g.fillStyle = '#eef0f5'; g.strokeStyle = '#2a1f33'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(10, y, 80, 36, 18); g.fill(); g.stroke();
    for (let i = 0; i < 3; i++) { g.fillStyle = '#aeb4c2'; g.beginPath(); g.arc(30 + i * 20, y + 18 - Math.abs(Math.sin(t * 5 + i * 0.8)) * 6, 5, 0, 7); g.fill(); } }
  if (st.time) { g.fillStyle = '#5d6475'; g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.fillText(st.time, 128, 470); }
  ph.userData.tex.needsUpdate = true;
}

// ---------- mekânlar ----------
function room(g, o) {
  const w = o.w || 10, d = o.d || 7, h = o.h || 3.6;
  box(g, w, 0.1, d, 0, -0.05, 0, o.floor, false);
  box(g, w, 0.1, d, 0, h + 0.05, 0, o.ceil || '#eef2f8', false);
  if (!o.noBack) box(g, w, h, 0.1, 0, h / 2, -d / 2, o.wall, false);
  box(g, 0.1, h, d, -w / 2, h / 2, 0, o.side || o.wall, false);
  box(g, 0.1, h, d, w / 2, h / 2, 0, o.side || o.wall, false);
  box(g, w, 0.1, 0.12, 0, 0.05, -d / 2 + 0.06, o.trim || '#6b5a66', false);
}
function window3(g, tex, x, y, z, w, h, ry = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); m.layers.set(1); m.position.z = 0.06; grp.add(m);
  grp.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.06), lam('#6b5a66')));
  g.add(grp); return grp;
}

const SETS = {
  bus(g, o) {
    room(g, { ...o, wall: '#e2eaf4', side: '#d3deec', floor: '#7a8396', w: 10, d: 7 });
    o.sky = skylineTex(); o.sky.wrapS = THREE.RepeatWrapping; o.sky.repeat.set(0.5, 1);
    for (const sx of [-1, 1]) window3(g, o.sky, sx * 4.94, 1.9, 0.2, 5.5, 1.1, -sx * Math.PI / 2);
    for (const sx of [-1, 1]) for (const z of [-2.3, -0.7, 0.9]) { box(g, 0.9, 0.45, 0.8, sx * 4.1, 0.35, z, '#e08a3c'); box(g, 0.14, 0.9, 0.8, sx * 4.55, 0.95, z, '#d27a2e'); }
    mk(g, new THREE.CylinderGeometry(0.04, 0.04, 9.6, 8).rotateZ(Math.PI / 2), lam('#c9ced9'), 0, 2.85, -0.8);
    for (const x of [-2.2, 0.2, 2.6]) cyl(g, 0.04, 3.5, x, 1.75, -0.9, '#c9ced9', 8);
    for (const x of [-3.2, -1, 1.2, 3.4]) box(g, 0.22, 0.34, 0.04, x, 2.85, -0.8, '#ffd24a', false);
    return { tv: { p: [0, 2.35, -3.38], w: 3.6, h: 1.29 } };
  },
  lab(g, o) {
    room(g, { ...o, wall: '#e8eef4', side: '#dde6ee', floor: '#b8c0cc', w: 12, d: 8 });
    for (const x of [-4, -2, 2, 4]) { box(g, 1.5, 0.08, 0.8, x, 0.78, -1.4, '#f4f4f6'); cyl(g, 0.05, 0.78, x - 0.6, 0.39, -1.4, '#9aa3b5', 8); cyl(g, 0.05, 0.78, x + 0.6, 0.39, -1.4, '#9aa3b5', 8);
      box(g, 0.7, 0.45, 0.04, x, 1.18, -1.6, '#2b2d42'); box(g, 0.1, 0.2, 0.1, x, 0.92, -1.6, '#6b7280'); }
    box(g, 0.08, 1.6, 0.7, -3, 0.8, -1.4, '#c9d8e8', false); box(g, 0.08, 1.6, 0.7, 3, 0.8, -1.4, '#c9d8e8', false);
    box(g, 11, 0.08, 0.08, 0, 3.2, -3.9, '#7aa0c8', false);
    return { tv: { p: [0, 2.35, -3.9], w: 4.4, h: 1.57 } };
  },
  amfi(g, o) {
    room(g, { ...o, wall: '#e6dcc0', side: '#d6c9a6', floor: '#a88a68', w: 12, d: 9 });
    box(g, 9, 0.18, 2.0, 0, 0.09, -2.4, '#b8956a', false); for (const z of [3.1, 4.1]) { box(g, 9, 0.45, 0.7, 0, 0.22, z, '#b8956a'); box(g, 9, 0.5, 0.12, 0, 0.7, z + 0.3, '#8a6a46', false); }
    box(g, 1.2, 1.1, 0.6, 3.4, 0.64, -2.6, '#7a5a3a'); box(g, 0.5, 0.04, 0.4, 3.4, 1.2, -2.6, '#1f1f28');
    box(g, 11, 0.1, 0.1, 0, 3.5, -4.4, '#7a5a3a', false);
    return { tv: { p: [0, 2.2, -4.42], w: 5.2, h: 1.86 } };
  },
  ofis(g, o) {
    room(g, { ...o, wall: '#dfe7ee', side: '#d1dce6', floor: '#8d9bab', w: 11, d: 7 });
    for (const x of [-3.2, -0.2, 2.8]) { box(g, 2.2, 0.08, 1.0, x, 0.76, -1.6, '#f3f0ea'); box(g, 0.08, 0.76, 0.9, x - 1, 0.38, -1.6, '#7b8798'); box(g, 0.08, 0.76, 0.9, x + 1, 0.38, -1.6, '#7b8798');
      box(g, 0.8, 0.5, 0.04, x, 1.18, -1.95, '#2b2d42'); box(g, 0.1, 0.18, 0.1, x, 0.9, -1.95, '#6b7280'); }
    box(g, 0.1, 2.5, 1.1, 5.44, 1.25, 1.4, '#8d775f'); box(g, 0.05, 2.3, 0.9, 5.36, 1.2, 1.4, '#6a5742', false);
    box(g, 1.0, 0.04, 0.05, 5.36, 2.6, 1.4, '#ffd24a', false);
    for (const x of [-4.4, 4]) { cyl(g, 0.16, 0.5, x, 0.25, 2.6, '#6a8f6a'); mk(g, new THREE.SphereGeometry(0.4, 10, 8), lam('#4f8f58'), x, 0.85, 2.6, true); }
    return { tv: { p: [0, 2.35, -3.42], w: 4.0, h: 1.43 } };
  },
  salon(g, o) {
    room(g, { ...o, wall: '#efe0cc', side: '#e4d0b8', floor: '#b88c64', w: 10, d: 7 });
    box(g, 3.2, 0.5, 1.0, -0.2, 0.25, 0.4, '#c0583e'); box(g, 3.2, 0.7, 0.25, -0.2, 0.75, -0.0, '#a84a34'); box(g, 0.25, 0.7, 1.0, -1.8, 0.45, 0.4, '#a84a34'); box(g, 0.25, 0.7, 1.0, 1.4, 0.45, 0.4, '#a84a34');
    cyl(g, 1.6, 0.04, 0, 0.02, 1.6, '#e0a07a', 36, false);
    box(g, 4.6, 0.5, 0.6, 0, 0.25, -3.1, '#7a5a3a'); box(g, 0.8, 1.6, 0.8, -4.2, 0.8, -2.8, '#9a7248'); cyl(g, 0.12, 1.6, 4.0, 0.8, -2.4, '#6b5a66', 8);
    mk(g, new THREE.SphereGeometry(0.28, 10, 8), lam('#ffe6a8', { emissive: '#ffcf70' }), 4.0, 1.75, -2.4);
    return { tv: { p: [0, 1.9, -3.38], w: 3.9, h: 1.39 } };
  },
  kafe(g, o) {
    room(g, { ...o, wall: '#f1e2cd', side: '#e8d4b8', floor: '#9b7b5a', w: 10, d: 7 });
    o.sky = skylineTex('#cfe5f5', ['#d9b49a', '#b8c4d8', '#e6c9a8']); o.sky.wrapS = THREE.RepeatWrapping; o.sky.repeat.set(0.5, 1);
    window3(g, o.sky, -4.94, 1.8, 0, 5, 1.7, Math.PI / 2);
    box(g, 0.9, 1.0, 5.4, 4.2, 0.5, -0.4, '#6a4a32'); box(g, 1.0, 0.08, 5.5, 4.2, 1.04, -0.4, '#d8b88e');
    for (const [x, z] of [[-1.4, 0.4], [1.2, -0.8], [-2.6, -1.6]]) { cyl(g, 0.5, 0.06, x, 0.78, z, '#f3e7d0'); cyl(g, 0.05, 0.78, x, 0.39, z, '#7a5a3a', 8); cyl(g, 0.34, 0.06, x, 0.02, z, '#5b4636', 14, false);
      cyl(g, 0.07, 0.1, x + 0.12, 0.86, z, '#fff'); cyl(g, 0.07, 0.1, x - 0.14, 0.86, z + 0.06, '#c9884a'); }
    for (const [x, z] of [[-1.4, 1.2], [-2.4, 0.4], [0.4, -0.8], [2.0, -0.8]]) { cyl(g, 0.2, 0.05, x, 0.5, z, '#a85c3a'); cyl(g, 0.03, 0.5, x, 0.25, z, '#444', 6); }
    return { tv: { p: [0, 2.15, -3.38], w: 3.6, h: 1.29 } };
  },
  vapur(g, o) {
    room(g, { ...o, wall: '#9cc8e4', floor: '#a07a52', w: 12, d: 8, noBack: true, side: '#9cc8e4' });
    o.sky = skylineTex('#a8d4f0', ['#d9a88a', '#c8d4e6', '#b8946a', '#e6d2a8']); o.sky.wrapS = THREE.RepeatWrapping; o.sky.repeat.set(0.5, 1);
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 9), new THREE.MeshBasicMaterial({ map: o.sky, toneMapped: false })); sky.layers.set(1); sky.position.set(0, 4, -14); g.add(sky);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshBasicMaterial({ color: '#2a8fb8', toneMapped: false })); sea.layers.set(1); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.8, -8); g.add(sea);
    mk(g, new THREE.BoxGeometry(12, 0.08, 0.08), lam('#f3f0ea'), 0, 1.2, -3.6); mk(g, new THREE.BoxGeometry(12, 0.08, 0.08), lam('#f3f0ea'), 0, 0.7, -3.6);
    for (let i = -5; i <= 5; i++) cyl(g, 0.03, 1.2, i * 1.1, 0.6, -3.6, '#f3f0ea', 6);
    box(g, 2.6, 0.45, 0.6, -2.6, 0.22, 1.2, '#e8eef4'); box(g, 2.6, 0.7, 0.14, -2.6, 0.75, 1.55, '#d6dee8');
    cyl(g, 0.3, 0.45, 3.2, 0.22, -1.8, '#e8eef4'); cyl(g, 0.3, 0.45, 3.8, 0.22, 0.2, '#e8eef4');
    return { tv: { p: [0, 2.2, -3.0], w: 3.8, h: 1.36, board: true } };
  },
};

// ---------- oyuncular ----------
const HERO = { body: 'dress', cloth: '#5d8c78', clothDark: '#3f6354', bodice: '#4d7866', chemise: '#fff8f0', sleeve: '#5d8c78', hem: '#f6d884', hairStyle: 'long', hairColor: '#533528', lashes: true, blush: true, earring: '#f4ce66', shoe: '#2c2228', height: 1.64, headW: 256, headH: 242, neutralShadow: true };
const OTHER_F = { ...HERO, cloth: '#8c5a7c', clothDark: '#6a3f5c', bodice: '#7a4d6a', sleeve: '#8c5a7c', hem: '#e0b8d0', hairColor: '#2d2a35', height: 1.58 };
const OTHER_M = { cloth: '#4d6b8c', hat: null, mustache: true, hair: '#3a2a24', height: 1.74 };
export const LOOKS = { hero: HERO, otherF: OTHER_F, otherM: OTHER_M };

// ---------- ana oluşturucu ----------
export function createWorld(ctx, ch, spec) {
  const { scene } = ctx;
  const g = new THREE.Group(); scene.add(g);
  const o = { ...spec.palette };
  const info = SETS[spec.set](g, o);

  g.add(new THREE.HemisphereLight(spec.palette.hemi || '#fff2e0', '#c9bcb0', 3.6));
  const key = new THREE.SpotLight(spec.palette.key || '#ffe7b8', 9, 30, Math.PI / 2.4, 0.5, 1);
  key.position.set(1.8, 4.4, 4.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); g.add(key); g.add(key.target);
  const fill = new THREE.PointLight(spec.palette.fill || '#cfe0ff', 2.4, 16, 1); fill.position.set(-2.5, 2.8, 2.0); g.add(fill);

  const tvScreen = makeScreen(info.tv.w, info.tv.h);
  tvScreen.position.set(...info.tv.p); g.add(tvScreen);
  if (info.tv.board) { for (const sx of [-1, 1]) cyl(g, 0.06, 2.2, sx * (info.tv.w / 2 + 0.2), 1.1, info.tv.p[2], '#6b5a66', 8); }

  const phone = makePhone(); phone.visible = false; scene.add(phone);

  // oyuncular
  const cast = { mascot: new Toon(MASCOT_LOOK, scene) };
  const arms = {};
  for (const k of spec.cast) { cast[k] = new Toon(LOOKS[k] || spec.looks?.[k], scene); }
  for (const k of Object.keys(cast)) arms[k] = new Arm3D(scene, cast[k]);

  // kamera
  const shots = spec.shots;
  const keys = shots.map((s, i) => {
    const [px, py, pz, lx, ly, lz, fov] = s.cam;
    return camForFormat({ t: s.t, pos: [px, py, pz], look: [lx, ly, lz], fov, move: i === 0 ? undefined : 'cut', creep: s.creep ?? 0.12, drift: s.drift ?? 0.05 }, ctx, { chestY: 1.05 });
  });
  const camPath = new CamPath(keys, { fps: ctx.fps || 30 });
  const scale = charScaleForFormat(1.0, ctx);

  const dur = ch ? ch.end - ch.start : 60;
  return {
    group: g,
    frame(tLocal) {
      const s = shots.reduce((a, b) => (tLocal >= b.t ? b : a), shots[0]);
      const ts = tLocal - s.t;
      camPath.apply(ctx.cam, tLocal);
      if (o.sky) o.sky.offset.x = (tLocal * 0.12) % 1;
      const cam = ctx.cam;
      const tGlobal = (ctx.chapter !== null && ctx.chapter !== undefined) ? tLocal : tLocal + (ch?.start || 0);
      const talking = flap(ctx.env, tGlobal);

      // TV
      tvScreen.visible = !!s.tv;
      if (s.tv) paintScreen(tvScreen, s.tv, ts);

      // oyuncuları gizle, sonra shot'taki kadarını göster
      for (const k of Object.keys(cast)) { cast[k].hide(); arms[k].hide(); }
      phone.visible = false;
      key.target.position.set(0, 1, 0);
      const tint = [1, 1, 1];
      let phoneHold = null;
      for (const c of s.cast) {
        const [who, x, z, a = {}] = c;
        const T = cast[who]; if (!T) continue;
        T.show();
        const anim = typeof a.anim === 'function' ? a.anim(ts) : {};
        const ax = x + (anim.dx || 0), az = z + (anim.dz || 0);
        T.place(ax, anim.y || 0, az, cam, tint, scale * (a.scale || 1), a.pitch || 0);
        const isTalk = a.talk ? talking : 0;
        const holdsPhone = !!(s.phone && s.phone.who === who);
        T.draw({
          mouth: isTalk, blink: blinkAt(tLocal, 11 + who.length * 3 + Math.round(x * 3), []), expr: anim.expr || a.e || 'neutral',
          look: a.look ?? 0.3, lookY: anim.lookY ?? a.lookY ?? 0, brow: a.brow || 0, tilt: (a.tilt || 0) + (anim.tilt || 0),
          armL: anim.armL || a.armL || [14, 8], armR: anim.armR || a.armR || [14, 8], propL: a.propL, propR: a.propR,
          noArmR: holdsPhone, lean: anim.lean ?? a.lean ?? 0, bob: anim.bob || 0, sweat: a.sweat || 0, laughMarks: a.laugh || 0,
          lit: 1, shade: '#d6d0e4', flip: a.flip || false,
        });
        T.castFrom(key.position);
        if (holdsPhone) phoneHold = T;
      }
      if (phoneHold) {
        const h = phoneHold.toWorld(s.phone.dx ?? 56, s.phone.dy ?? 470, s.phone.lift ?? 0.22);
        phone.visible = true; phone.position.copy(h);
        phone.lookAt(cam.position); phone.scale.setScalar(s.phone.scale || 1);
        paintPhone(phone, s.phone, ts);
        arms[s.phone.who].set(1, h.clone().add(V(0, -0.1, 0)), { sag: 0.05, tint });
      }
      return { focus: 5.2, coc: 0, sat: 1.06, lift: [0.07, 0.065, 0.08], tint: [1, 1, 1], bloom: 0.2, vignette: 0.16, captions: true };
    },
    dispose() {
      for (const k of Object.keys(cast)) {
        const m = cast[k];
        for (const obj of [m.mesh, m.shadow, m.caster]) {
          if (!obj) continue;
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) { if (obj.material.map) obj.material.map.dispose(); obj.material.dispose(); }
          scene.remove(obj);
        }
        if (Array.isArray(scene.userData.shadowOnly)) scene.userData.shadowOnly = scene.userData.shadowOnly.filter((c) => c !== m.caster);
        if (arms[k]) { scene.remove(arms[k].tube); scene.remove(arms[k].dot); arms[k].tube.geometry.dispose(); }
      }
      scene.remove(phone);
      g.traverse((x) => { if (x.geometry) x.geometry.dispose(); const ms = Array.isArray(x.material) ? x.material : [x.material]; for (const m of ms) { if (!m) continue; if (m.map) m.map.dispose(); m.dispose(); } });
      scene.remove(g);
    },
    anim(t) { if (o.sky) o.sky.offset.x = (t * 0.12) % 1; },
  };
}
