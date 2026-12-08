// outro_scene.js — uzun video outro "bölümü" (chapter modülü). Maskot solda, sağ taraf end-screen slotlarına ayrılmış.
// Kullanım (story.js loaders): outro: () => import('/engine/src/outro_scene.js')
// chapters.json son girdi:
//   { "id":"outro","title":"Sıradaki Mesele","start":S,"end":S+20,"set_id":"...","palette_id":"...","outro":{ question, title, ... } }
// Sahne sakin tutulur (slotlar okunabilsin): ışıklı krem stüdyo, büyük pencere, halı, yavaş kamera süzülmesi.
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, flap, blinkAt } from './toon.js';
import { talkGesture } from './motion.js';
import { CamPath } from './camera.js';
import { camForFormat, charScaleForFormat } from './aspect.js';
import { renderOutro } from './outro.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;

function skyTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 320);
  gr.addColorStop(0, '#9fd3ff'); gr.addColorStop(0.65, '#d9efff'); gr.addColorStop(1, '#fff1cf');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 320);
  g.fillStyle = 'rgba(255,255,255,0.85)';
  [[90, 90, 60], [150, 100, 44], [330, 70, 52], [390, 82, 38], [260, 150, 40]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace; return tex;
}

let st = null;

export function setup(ctx, ch) {
  const { scene } = ctx;
  const cfg = { wall: '#fbeede', sideWall: '#f2dcc2', floor: '#e9c9a2', ceil: '#fff8ee', rug: '#f2a98a', accent: '#d98b5f', trim: '#3f7ca6', ...(ch?.outro?.scene || {}) };
  const g = new THREE.Group(); scene.add(g);
  const mat = (col, extra = {}) => new THREE.MeshLambertMaterial({ color: col, ...extra });
  const w = 16, h = 5.6, d = 9;

  const add = (geo, m, x, y, z, rx = 0, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); g.add(o); return o; };
  add(new THREE.PlaneGeometry(w, d), mat(cfg.floor), 0, 0, 0, -Math.PI / 2).receiveShadow = true;
  add(new THREE.PlaneGeometry(w, d), mat(cfg.ceil), 0, h, 0, Math.PI / 2);
  add(new THREE.PlaneGeometry(w, h), mat(cfg.wall), 0, h / 2, -d / 2).receiveShadow = true;
  add(new THREE.PlaneGeometry(w, h), mat(cfg.wall), 0, h / 2, d / 2, 0, Math.PI);
  add(new THREE.PlaneGeometry(d, h), mat(cfg.sideWall), -w / 2, h / 2, 0, 0, Math.PI / 2);
  add(new THREE.PlaneGeometry(d, h), mat(cfg.sideWall), w / 2, h / 2, 0, 0, -Math.PI / 2);

  // büyük pencere (arka duvar, sağ-orta) — çerçeve ayrık, coplanar yok
  const wx = -2.3, wy = 2.7, bz = -d / 2;
  add(new THREE.BoxGeometry(4.5, 2.7, 0.10), mat('#7a5a4a'), wx, wy, bz + 0.06);
  add(new THREE.PlaneGeometry(4.2, 2.4), new THREE.MeshBasicMaterial({ map: skyTexture() }), wx, wy, bz + 0.13);
  add(new THREE.BoxGeometry(0.08, 2.4, 0.06), mat('#7a5a4a'), wx, wy, bz + 0.16);
  add(new THREE.BoxGeometry(4.2, 0.08, 0.06), mat('#7a5a4a'), wx, wy, bz + 0.17);
  // halı (maskotun altında) ve alçak raf
  const rug = add(new THREE.CylinderGeometry(1.7, 1.7, 0.03, 40), mat(cfg.rug), -1.0, 0.02, 0.2); rug.receiveShadow = true;
  
  const lampCord = add(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 8), mat('#6b5a66'), -1.0, 4.75, -0.5);
  add(new THREE.ConeGeometry(0.42, 0.32, 16, 1, true), mat(cfg.trim, { side: THREE.DoubleSide }), -1.0, 3.95, -0.5);
  const bulb = add(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.9, 1.0) }), -1.0, 3.80, -0.5);
  bulb.layers.set(1);
  void lampCord;

  g.add(new THREE.HemisphereLight('#fff6ea', '#e6d2bc', 2.6));
  const fill = new THREE.PointLight('#fff1dc', 3.2, 16, 1); fill.position.set(1.5, 3.4, 1.5); g.add(fill);
  const wallL = new THREE.PointLight('#fffaf0', 3.0, 14, 1); wallL.position.set(2.5, 3.0, -2.6); g.add(wallL);
  const key = new THREE.SpotLight('#ffe7b8', 6.2, 26, Math.PI / 2.6, 0.5, 1);
  key.position.set(1.2, 4.6, 3.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key); g.add(key.target);

  const mascot = new Toon(MASCOT_LOOK, scene);
  const dur = Number(ch ? ch.end - ch.start : 20);
  const keys = [
    { t: 0, pos: [1.15, 1.48, 5.5], look: [1.55, 1.18, -0.4], fov: 44, creep: 0.10, drift: 0.08 },
    { t: dur * 0.5, pos: [1.35, 1.50, 5.3], look: [1.55, 1.18, -0.4], fov: 43, move: 'glide', dur: dur * 0.5, creep: 0.08 },
    { t: dur, pos: [1.20, 1.47, 5.45], look: [1.55, 1.18, -0.4], fov: 43.6, move: 'glide', dur: dur * 0.5, creep: 0.08 },
  ];
  const camPath = new CamPath(keys.map((k) => camForFormat(k, ctx, { chestY: 1.05 })), { fps: ctx.fps || 30 });
  st = { group: g, mascot, key, camPath, cfg: ch?.outro || {}, ch, scale: charScaleForFormat(1.12, ctx), scene };
}

export function frame(tLocal, ctx, ch) {
  const s = st;
  s.camPath.apply(ctx.cam, tLocal);
  const tGlobal = (ctx.chapter !== null && ctx.chapter !== undefined) ? tLocal : tLocal + (ch?.start || 0);
  const mouth = flap(ctx.env, tGlobal);
  const mg = talkGesture(tLocal, mouth, 11, [0, 2, 1, 5, 0]);

  // 0–2.2 sn el sallama, sonra slotlara doğru işaret; kollar kameraya uzatılmaz (§4.3)
  const wave = 1 - smooth((tLocal - 2.0) / 0.6);
  const point = smooth((tLocal - 1.6) / 0.8);
  const w = Math.sin(tLocal * 7.5);
  const armWave = [128 + 12 * w, 30 + 22 * w];
  const armPoint = [88 + 3 * Math.sin(tLocal * 2.2), 8];
  const armR = [mix(armPoint[0], armWave[0], wave), mix(armPoint[1], armWave[1], wave)];
  const armL = point > 0.5 ? mg.armL : [14, -40];

  s.mascot.place(-1.0, 0, -0.1, ctx.cam, [1, 1, 1], s.scale, 0);
  s.mascot.castFrom(s.key.position);
  s.mascot.draw({
    ...mg,
    armR,
    armL,
    mouth,
    blink: blinkAt(tLocal, 777, [1.1, 2.6]),
    expr: tLocal < 2.0 ? 'smile' : 'smug',
    look: 0.55,
    lit: 1,
    shade: '#e6dcd0',
  });
  return { focus: 5.5, coc: 0, sat: 1.05, lift: [0.10, 0.085, 0.09], tint: [1, 1, 1], bloom: 0.22, vignette: 0.14, captions: s.cfg.captions === true };
}

export function overlay(g, tLocal, ctx) {
  renderOutro(g, tLocal, ctx, st?.cfg || {});
}

export function dispose(ctx) {
  if (!st) return;
  const { scene } = ctx;
  const m = st.mascot;
  for (const obj of [m.mesh, m.shadow, m.caster]) {
    if (!obj) continue;
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) { if (obj.material.map) obj.material.map.dispose(); obj.material.dispose(); }
    scene.remove(obj);
  }
  if (Array.isArray(scene.userData.shadowOnly)) scene.userData.shadowOnly = scene.userData.shadowOnly.filter((c) => c !== m.caster);
  st.group.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const x of ms) { if (!x) continue; if (x.map) x.map.dispose(); x.dispose(); }
  });
  scene.remove(st.group);
  st = null;
}
