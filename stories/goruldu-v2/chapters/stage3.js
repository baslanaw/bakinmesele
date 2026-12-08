// stage3.js — Görüldü v3 sahne motoru. SAHNE bazlı: oyuncular sahne boyunca kalıcıdır (ışınlanma yok), giriş/çıkış
// yürüyerek olur, oturanların koltuğu karakterin altına doğru yönde (kameraya dönük) kurulur, jestler eklem açılarıyla
// yumuşak geçişli oynar (MASTER §4.6; §16 "anlatılan ekranda yaşanır"). Kamera: mutlak zamanlı anahtarlar, bölgeler arası
// fiziksel kayma; telefon POV'u da kesme değil, kameranın omuz üstünden ekrana süzülmesiyle olur.
import * as THREE from 'three';
import { Toon, MASCOT_LOOK, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath } from '/engine/src/camera.js';
import { charScaleForFormat } from '/engine/src/aspect.js';
import { ZONES, ZS } from './zones.js';
import { PROPS, paintPhone, makePhone } from './props3.js';
import { SEATS } from './lib.js';

const V = (...a) => new THREE.Vector3(...a);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };

// ---- jest kütüphanesi: [sol kol, sağ kol] = [omuz açısı (aşağıdan, + dışa), dirsek bükümü]; osc = salınım ----
const IDLE = [[12, 8], [12, 8]];
export const GEST = {
  wave:     { R: [135, 20], osc: { R: [0, 28], f: 9 } },
  point:    { R: [86, 4] },
  pointL:   { L: [86, 4] },
  pointUp:  { R: [150, 10] },
  present:  { R: [58, 42] },
  presentL: { L: [58, 42] },
  explain:  { L: [38, 48], R: [38, 48], osc: { L: [6, 10], R: [-6, -10], f: 3.2 } },
  chest:    { R: [10, -128] },
  chest2:   { L: [10, -128], R: [14, -120] },
  head:     { L: [118, 96], R: [118, 96] },
  facepalm: { R: [100, 122] },
  temple:   { R: [96, 130] },
  think:    { R: [22, 162], L: [14, -96] },
  cross:    { L: [15, -100], R: [18, -96] },
  hips:     { L: [40, -110], R: [40, -110] },
  shrug:    { L: [55, 78], R: [55, 78] },
  raise:    { R: [168, 8] },
  clap:     { L: [18, -108], R: [18, -108], osc: { L: [0, 10], R: [0, 10], f: 11 } },
  cheer:    { L: [150, 14], R: [150, 14], osc: { L: [8, 0], R: [-8, 0], f: 7 } },
  stop:     { R: [70, 72] },
  weigh:    { L: [45, 58], R: [45, 58], osc: { L: [10, 0], R: [-10, 0], f: 2.4 } },
  sweep:    { R: [80, 20], osc: { R: [22, 0], f: 2.6 } },
  towel:    { R: [148, 24], osc: { R: [14, 36], f: 10 } },
  fist:     { R: [30, -60] },
  down:     { R: [70, 40], osc: { R: [8, 0], f: 4 } },
  thumb:    { R: [40, 90] },
  small:    { R: [30, 120] },
  slump:    { L: [4, 2], R: [4, 2] },
  hold:     { L: [16, -112], R: [16, -112] },           // iki el önde (kâğıt/dosya)
};
const GDUR = { wave: 1.8, clap: 1.8, cheer: 1.8, nod: 1.1, shake: 1.1, laugh: 1.6, sweat: 2.4, jump: 0.8 };

// ---- oturma: koltuk karakterin altına, sırtlığı arkada kameraya dönük kurulur ----
const SEAT = { chair: 0.46, stool: 0.5, bench: 0.46, sofa: 0.5, armchair: 0.46, bed: 0.52, none: 0.46 };
// koltuk merkezinin karakter kartına göre geri çekilmesi: oturağın ÖN kenarı kartın 3 cm arkasında kalır (§17.1)
const SEATBACK = { chair: 0.28, stool: 0.25, armchair: 0.34, sofa: 0.46 };

export function createStage3(ctx, SCENES, LOOKS, opts = {}) {
  const { scene } = ctx;
  const root = new THREE.Group(); scene.add(root);
  const locs = {}, anims = {};
  const hemi = new THREE.HemisphereLight('#fff2e0', '#c9bcb0', 3.0); scene.add(hemi);
  const key = new THREE.SpotLight('#ffe7b8', 9, 34, Math.PI / 2.2, 0.5, 1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04; key.shadow.radius = 3; scene.add(key); scene.add(key.target);
  const fill = new THREE.PointLight('#cfe0ff', 2.0, 18, 1); scene.add(fill);
  SEATS.off = true;
  ZONES.forEach((z, i) => { const g = new THREE.Group(); g.position.set(i * ZS, 0, 0); const c = {}; z.build(g, c); root.add(g); locs[z.id] = { g, c, x: i * ZS, idx: i }; if (c.anim) anims[z.id] = c.anim; });
  const zoneIds = ZONES.map((z) => z.id);
  const toons = { mascot: new Toon(MASCOT_LOOK, scene) };
  for (const [k, look] of Object.entries(LOOKS)) toons[k] = new Toon(look, scene);
  const arms = {}, armsR = {}; for (const k of Object.keys(toons)) { arms[k] = new Arm3D(scene, toons[k]); armsR[k] = new Arm3D(scene, toons[k]); }
  const POOL = [0, 1, 2, 3, 4, 5].map(() => { const phone = makePhone(); phone.visible = false; scene.add(phone); const gloves = [PROPS.glove.make(), PROPS.glove.make()]; gloves.forEach((g) => { g.visible = false; scene.add(g); }); return { phone, gloves }; });
  const limbs = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 8), new THREE.MeshBasicMaterial({ color: '#2a1a2c' })); m.layers.set(1); m.visible = false; scene.add(m); return m; });

  // ---- sahneler ----
  const scenes = SCENES.slice().sort((p, q) => p.a - q.a);
  for (let i = 0; i < scenes.length; i++) { const s = scenes[i]; s.i = i; s.ox = (locs[s.loc] || locs.bus).x; if (i + 1 < scenes.length) s.b = scenes[i + 1].a; s.events = (s.events || []).slice().sort((p, q) => p.t - q.t); }
  // sahne nesneleri (koltuklar + aksesuarlar) sahne kurulurken bir kez yaratılır
  for (const s of scenes) {
    s.objs = [];
    for (const c of s.cast || []) {
      if (c.sit && c.sit !== 'bed' && c.sit !== 'bench' && c.sit !== 'none' && c.sit !== 'given') {
        const m = PROPS['seat_' + c.sit].make(c.seatCol); m.position.set(s.ox + (c.zo || 0) * ZS + c.x, 0, c.z - (SEATBACK[c.sit] ?? 0.28)); m.visible = false; scene.add(m); s.objs.push({ m, p: { name: 'seat', t0: -1e9, t1: 1e9 } });
      }
    }
    for (const p of s.props || []) {
      const P = PROPS[p.name]; if (!P) { console.warn('prop yok', p.name); continue; }
      const m = P.make(p); m.visible = false; scene.add(m); s.objs.push({ m, p, P });
    }
  }
  // ---- kamera anahtarları ----
  const keys = [];
  scenes.forEach((s, si) => {
    (s.cams || []).forEach((c, j) => {
      const prev = si > 0 ? scenes[si - 1] : null;
      const zoneMove = j === 0 && prev && prev.loc !== s.loc;
      const arr = j === 0 ? s.a + (zoneMove ? 0.35 : 0.0) : c.t;
      const dur = c.dur ?? (zoneMove ? 0.75 : j === 0 ? 0.9 : 1.1);
      const v = c.c;
      keys.push({ t: Math.max(0, arr), pos: [v[0] + s.ox, v[1], v[2]], look: [v[3] + s.ox, v[4], v[5]], fov: v[6], move: keys.length ? 'glide' : undefined, dur, drift: c.drift ?? 0.018, pov: c.pov, povEnd: c.povEnd });
    });
  });
  keys.sort((p, q) => p.t - q.t);
  const camPath = new CamPath(keys, { fps: ctx.fps || 30, creep: 0.0, drift: 0.018 });
  const scale = opts.charScale ?? charScaleForFormat(1.0, ctx);   // dikey hikâyede dünya ölçeği korunur (opts.charScale = 1)

  // ---- karakter durumu (zaman T'de) ----
  function stateOf(s, c, T) {
    const id = c.id;
    let x = c.x, z = c.z, seated = !!c.sit, y = c.y ?? (c.sit ? (c.seatTop ?? SEAT[c.sit] ?? 0.46) - 0.46 : 0), e = c.e || 'neutral', flip = false;
    let walkK = 0, walking = false, walkPh = 0, sitDip = 0, phoneOn = false, ps = {}, look = c.look ?? null, talk = 0, gesture = null, gw = 0, extra = { nod: 0, shake: 0, sweat: 0, laugh: 0, jump: 0, lean: c.lean || 0 }, pose = null, gazeX = null, brow = 0, lid = c.lid || 0, roll = c.roll || 0, visible = c.hidden ? false : true;
    for (const ev of s.events) {
      if (ev.who !== id) continue; const te = T - ev.t; if (te < 0) break;
      switch (ev.act) {
        case 'walk': { const d = ev.dur || Math.max(0.8, Math.hypot((ev.x ?? x) - x, (ev.z ?? z) - z) / 1.25); const k = sm(te / d); const nx = ev.x ?? x, nz = ev.z ?? z; if (k < 1) { walking = true; walkPh = te * 7.5; flip = nx < x; } x = lerp(x, nx, k); z = lerp(z, nz, k); if (ev.show) visible = true; if (ev.hide && k >= 1) visible = false; break; }
        case 'slide': { const d = ev.dur || 2; const k = sm(te / d); x = lerp(x, ev.x ?? x, k); z = lerp(z, ev.z ?? z, k); if (ev.y !== undefined) y = lerp(y, ev.y, k); break; }
        case 'appear': visible = true; break;
        case 'vanish': visible = false; break;
        case 'sit': { const k = clamp(te / 0.45, 0, 1); sitDip = Math.sin(k * Math.PI) * 0.06; seated = k > 0.5; if (ev.y !== undefined) y = k > 0.5 ? ev.y : y; else if (k > 0.5) y = (ev.top ?? 0.46) - 0.46; break; }
        case 'stand': { const k = clamp(te / 0.45, 0, 1); sitDip = Math.sin(k * Math.PI) * 0.06; seated = k < 0.5; if (k >= 0.5) y = 0; break; }
        case 'expr': e = ev.e; break;
        case 'phone': phoneOn = true; ps = { ...ps, ...ev }; break;
        case 'phone_off': phoneOn = false; break;
        case 'look': look = ev.to; break;
        case 'gaze': if (te < (ev.dur || 3)) gazeX = Math.sin(te * (ev.f || 3.2)) * (ev.amp || 1); break;
        case 'brow': brow = te < (ev.dur || 2) ? (ev.v ?? 1) * sm(te / 0.3) * sm(((ev.dur || 2) - te) / 0.3) : 0; break;
        case 'lid': lid = ev.v; break;
        case 'lean': extra.lean = ev.v; break;
        case 'talk': if (te < ev.dur) talk = Math.max(talk, Math.abs(Math.sin(te * 15 + hash(id) * 6)) * (0.55 + 0.45 * Math.sin(te * 4.1)) * sm(te / 0.1) * sm((ev.dur - te) / 0.1)); break;
        case 'pose': if (te < (ev.dur || 3)) pose = ev.pose; break;
        case 'roll': { const d = ev.dur || 0; roll = d ? lerp(roll, ev.v, sm(te / d)) : ev.v; break; }
        case 'g': { const d = ev.dur || GDUR[ev.g] || 2.0; if (te < d + 0.35) { const w = sm(te / 0.3) * sm((d + 0.3 - te) / 0.35); if (w > gw || !gesture) { gesture = ev.g; gw = w; } } break; }
        default: { const d = ev.dur || GDUR[ev.act] || 1.5; if (te < d) {
          if (ev.act === 'nod') extra.nod = Math.sin(te * 9) * 7 * sm((d - te) / 0.3);
          if (ev.act === 'shake') extra.shake = Math.sin(te * 22) * 0.03 * sm((d - te) / 0.3);
          if (ev.act === 'sweat') extra.sweat = 1;
          if (ev.act === 'laugh') { extra.laugh = 0.9; e = 'laugh'; extra.nod += Math.abs(Math.sin(te * 13)) * -9; }
          if (ev.act === 'jump') extra.jump = Math.sin(clamp(te / 0.7, 0, 1) * Math.PI) * 0.35;
        } }
      }
    }
    return { x, z, y, seated, sitDip, e, flip, walking, walkPh, phoneOn, ps, look, talk, gesture, gw, extra, pose, gazeX, brow, lid, roll, visible };
  }

  const cur = {}; // ekran üstü bağlantı noktaları (overlay balonları için)
  function drawScene(s, T, cam, primary) {
    const ts = T - s.a;
    const phones = [];
    for (const c of s.cast || []) {
      const id = c.id; const st = stateOf(s, c, T);
      const Tn = toons[id]; if (!Tn) continue;
      if (!st.visible) { Tn.hide(); continue; }
      const wx = s.ox + (c.zo || 0) * ZS + st.x + st.extra.shake;
      Tn.show();
      Tn.place(wx, st.y + st.extra.jump - st.sitDip, st.z, cam, [1, 1, 1], scale * (c.scale || 1), 0, st.roll, 1);
      // bakış: hedef karakter / kamera / sayı
      let lk = 0.0;
      const tgt = st.look;
      if (typeof tgt === 'number') lk = tgt;
      else if (tgt === 'cam') lk = 0;
      else if (tgt && cur[tgt]) lk = cur[tgt].wx > wx ? 0.45 : -0.45;
      else { let best = null, bd = 1e9; for (const o2 of s.cast) { if (o2.id === id) continue; const p2 = cur[o2.id]; if (!p2 || p2.sid !== s.i) continue; const d2 = Math.abs(p2.wx - wx); if (d2 < bd) { bd = d2; best = p2; } } lk = best ? (best.wx > wx ? 0.32 : -0.32) : 0.12 * Math.sin(T * 0.4 + hash(id) * 9); }
      if (st.walking) lk = st.flip ? -0.6 : 0.6;
      const ph = hash(id) * 40;
      // kollar: idle + jest harmanı
      const G = st.gesture ? GEST[st.gesture] : null;
      const idleVar = [[10 + 5 * Math.sin(ph), 6 + 4 * Math.cos(ph)], [10 + 5 * Math.cos(ph * 1.3), 6 + 4 * Math.sin(ph)]];
      let aL = idleVar[0].slice(), aR = idleVar[1].slice();
      if (st.walking) { const sw = Math.sin(st.walkPh) * 16; aL = [10 + sw, 10]; aR = [10 - sw, 10]; }
      if (G) {
        const oscL = G.osc && G.osc.L ? G.osc.L : [0, 0], oscR = G.osc && G.osc.R ? G.osc.R : [0, 0], f = G.osc ? G.osc.f : 0, w = Math.sin(T * f);
        const tl = G.L ? [G.L[0] + oscL[0] * w, G.L[1] + oscL[1] * w] : aL, tr = G.R ? [G.R[0] + oscR[0] * w, G.R[1] + oscR[1] * w] : aR;
        aL = [lerp(aL[0], tl[0], st.gw), lerp(aL[1], tl[1], st.gw)]; aR = [lerp(aR[0], tr[0], st.gw), lerp(aR[1], tr[1], st.gw)];
      }
      const legs = st.walking ? { L: [Math.sin(st.walkPh) * 10, Math.max(0, Math.sin(st.walkPh)) * 34], R: [-Math.sin(st.walkPh) * 10, Math.max(0, -Math.sin(st.walkPh)) * 34] } : (st.seated ? undefined : { L: [0, Math.max(0, Math.sin(T * 0.7 + ph)) * 3], R: [0, 0] });
      const bob = (st.walking ? Math.abs(Math.sin(st.walkPh)) * -8 : Math.sin(T * 1.7 + ph) * 2.2) + st.extra.nod;
      const tilt = Math.sin(T * 0.83 + ph) * 1.8 + (st.e === 'worried' ? 3 : 0);
      const holds = st.phoneOn;
      const isM = id === 'mascot';
      const mouth = isM ? (opts.mascotTalk ? opts.mascotTalk(T) : 0) : st.talk;
      if (isM) {
        // maskot: eklem açılarıyla jest; jest yoksa konuşma vurgusuna göre değişen anlatım pozları (sabit poz yok)
        let joint = null;
        if (G) joint = { L: aL, R: aR };
        else if (st.walking) joint = { L: aL, R: aR };
        const cyc = ['explain', 'chest', 'react', 'explain', 'side', 'chest', 'pocket', 'explain'];
        const autoPose = cyc[Math.floor((T + ph) / 2.7) % cyc.length];
        Tn.draw({ mouth, blink: blinkAt(T, 3 + Math.round(ph), []), expr: st.e === 'neutral' ? 'smile' : st.e, look: lk, flip: false, tilt: tilt * 0.7, pose: st.pose || autoPose, gesture: Math.sin(T * 2.3) * Math.min(1, mouth * 3), joint, legs, bob, lean: st.extra.lean + Math.sin(T * 0.6 + ph) * 1.2, lit: 1 });
      } else {
        Tn.draw({ mouth, blink: blinkAt(T, 7 + Math.round(ph * 3), []), expr: st.e, look: lk, gazeX: st.gazeX ?? undefined, brow: st.brow, lid: st.lid, flip: false, tilt, armL: aL, armR: aR, free: true, noArmR: holds, noArmL: holds,
          lean: st.extra.lean + Math.sin(T * 0.55 + ph) * 1.4, seated: st.seated, legs, bob, sweat: st.extra.sweat, laughMarks: st.extra.laugh, lit: 1, shade: '#d6d0e4' });
      }
      Tn.castFrom(key.position.clone());
      const head = Tn.toWorld(0, 60), hand = Tn.hand(1) || head;
      cur[id] = { wx, z: st.z, sid: s.i, head, hand, handL: Tn.hand(-1) || head, Tn, st };
      if (holds) phones.push({ Tn, id, ps: st.ps, seated: st.seated });
    }
    for (const o of s.objs) {
      const { m, p, P } = o; const t0 = p.t0 ?? s.a, t1 = p.t1 ?? (s.b + 0.8);
      m.visible = T >= t0 - 0.0001 && T <= t1;
      if (!m.visible) continue;
      if (p.name !== 'seat') { m.position.set(s.ox + (p.zo || 0) * ZS + (p.x || 0), p.y || 0, p.z || 0); if (p.ry) m.rotation.y = p.ry; if (p.s) m.scale.setScalar(p.s); }
      if (P && P.anim) P.anim(m, p.abs ? T : T - t0, p, { cam, T, toons, cur, ox: s.ox, s });
    }
    return phones;
  }

  function frame(tLocal) {
    const T = tLocal;
    let si = 0; for (let i = 0; i < scenes.length; i++) if (T >= scenes[i].a) si = i;
    const s = scenes[si];
    camPath.apply(ctx.cam, tLocal);
    const cam = ctx.cam;
    // ışık: kameranın bulunduğu bölgelere göre harman
    { const u = clamp(cam.position.x / ZS, 0, ZONES.length - 1), i0 = Math.floor(u), i1 = Math.min(ZONES.length - 1, i0 + 1), k = u - i0;
      for (const [n, l] of Object.entries(locs)) l.g.visible = Math.abs(l.idx - u) < 0.95 || n === s.loc;   // yerleşik kamerada komşu bölge gizli: uzatma duvarları titremez (§17.8)
      const L0 = locs[zoneIds[i0]].c.light || {}, L1 = locs[zoneIds[i1]].c.light || L0;
      const mixc = (a, b, t) => new THREE.Color(a || '#ffffff').lerp(new THREE.Color(b || a || '#ffffff'), t);
      const kc = L0.key || ['#ffe7b8', 8], kc1 = L1.key || kc; key.color.copy(mixc(kc[0], kc1[0], k)); key.intensity = kc[1] + (kc1[1] - kc[1]) * k;
      const fc = L0.fill || ['#cfe0ff', 2], fc1 = L1.fill || fc; fill.color.copy(mixc(fc[0], fc1[0], k)); fill.intensity = fc[1] + (fc1[1] - fc[1]) * k;
      const am = L0.amb || ['#fff2e0', '#c9bcb0', 3], am1 = L1.amb || am; hemi.color.copy(mixc(am[0], am1[0], k)); hemi.groundColor.copy(mixc(am[1], am1[1], k)); hemi.intensity = am[2] + (am1[2] - am[2]) * k;
      const zx = Math.round(u) * ZS; key.position.set(zx + 1.8, 4.2, 4.6); key.target.position.set(zx, 1, 0); key.target.updateMatrixWorld();
      fill.position.set(zx - 2.5, 2.6, 2.4);
      for (const [n, fn] of Object.entries(anims)) if (locs[n].g.visible) fn(T); }
    for (const k of Object.keys(toons)) { toons[k].hide(); arms[k].hide(); armsR[k].hide(); }
    for (const sc of scenes) for (const o of sc.objs) o.m.visible = false;
    // komşu sahneler: bölge değişiminde eski/yeni sahnenin oyuncuları ve eşyaları kayma boyunca yerinde durur
    const list = [];
    const prev = scenes[si - 1], next = scenes[si + 1];
    if (next && next.loc !== s.loc && T > next.a - 1.0) list.push([next, next.a]);
    if (prev && prev.loc !== s.loc && T < s.a + 1.2) list.push([prev, prev.b - 0.001]);
    let phones = [];
    for (const [sc, tt] of list) phones = phones.concat(drawScene(sc, Math.min(T, tt) === T ? tt : tt, cam, false));
    phones = phones.concat(drawScene(s, T, cam, true));
    // telefon: POV anahtarı aktifse kamera telefon sahibinin gözünden ekrana süzülür
    for (const P of POOL) { P.phone.visible = false; P.gloves.forEach((m) => { m.visible = false; }); } limbs.forEach((m) => { m.visible = false; });
    const povW = povWeight(T);
    phones.forEach((ph, pi) => {
      if (pi >= POOL.length) return; const { phone, gloves } = POOL[pi];
      const { Tn, id, ps, seated } = ph; const isPov = povW.w > 0.001 && povW.id === id;
      if (isPov) {
        const f = V(-0.05, -0.78, 1).normalize();
        const eye = Tn.toWorld(0, 150, 0.15);
        const camPos0 = cam.position.clone(), q0 = cam.quaternion.clone(), fov0 = cam.fov;
        const tmp = new THREE.PerspectiveCamera(); tmp.position.copy(eye); tmp.lookAt(eye.clone().add(f));
        const w = sm(povW.w);
        cam.position.lerpVectors(camPos0, eye, w); cam.quaternion.copy(q0).slerp(tmp.quaternion, w); cam.fov = lerp(fov0, opts.povFov ?? 40, w); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        if (w > 0.6) {
          Tn.hide(); arms[id].hide(); armsR[id].hide();
          const right = V(1, 0, 0).applyQuaternion(tmp.quaternion), dn = V(0, -1, 0).applyQuaternion(tmp.quaternion), fw = f.clone();
          const pc = eye.clone().addScaledVector(fw, 0.5).addScaledVector(dn, 0.004 - (opts.povLift ?? 0));
          phone.visible = true; phone.position.copy(pc); phone.quaternion.copy(tmp.quaternion); phone.scale.setScalar(0.6); paintPhone(phone, ps, T);
          const tap = ps.typing ? Math.max(0, Math.sin(T * 14)) * 0.012 : 0;
          // POV tutuş (MASTER §17.13): avuçlar telefonun yan kenarlarını ARKADAN kavrar → dört parmak telefonun arkasında (görünmez),
          // yalnız başparmaklar soldan ve sağdan ekranın önüne gelir. Eldiven merkezi telefon düzleminin 3 cm arkasında.
          const hL = pc.clone().addScaledVector(right, -0.067).addScaledVector(dn, 0.082), hR = pc.clone().addScaledVector(right, 0.067).addScaledVector(dn, 0.082);
          const eL = eye.clone().addScaledVector(fw, 0.3).addScaledVector(right, -0.34).addScaledVector(dn, 0.42), eR = eye.clone().addScaledVector(fw, 0.3).addScaledVector(right, 0.34).addScaledVector(dn, 0.42);
          [[hL, eL, 1], [hR, eR, -1]].forEach(([h, e, sx], i) => { const gl = gloves[i]; gl.visible = true; gl.position.copy(h).addScaledVector(fw, 0.03); gl.quaternion.copy(tmp.quaternion); gl.scale.set(sx, 1, 1); const th = gl.userData.parts.thumb; th.position.set(0.016, 0.024, 0.047); th.rotation.set(0, 0, -0.85 - (i ? tap * 9 : 0)); th.scale.set(1, 0.78, 1); limbs[i].visible = true; const hh = h.clone().addScaledVector(dn, 0.03), mid = hh.clone().lerp(e, 0.5), len = hh.distanceTo(e); limbs[i].position.copy(mid); limbs[i].scale.set(1, len, 1); limbs[i].quaternion.setFromUnitVectors(V(0, 1, 0), e.clone().sub(hh).normalize()); });
          return;
        }
      }
      // üçüncü şahıs: telefon karakterin önünde, iki el telefonda (ekran ona dönük)
      const H = Tn.toWorld(0, 215, 0.05), F = Tn.toWorld(0, seated ? 640 : 560, 0.25).add(V(0, 0.04, 0));
      phone.visible = true; phone.position.copy(F); phone.lookAt(H); phone.scale.setScalar(1.0); phone.rotateX(-0.25); if (ps.spin) phone.rotateZ(Math.sin(T * 2.2) * 0.9); paintPhone(phone, ps, T);
      const fw = H.clone().sub(F).setY(0).normalize(), rt = V(0, 1, 0).cross(fw).normalize().multiplyScalar(-1);
      const hL = F.clone().addScaledVector(rt, -0.1).add(V(0, -0.05, 0)), hR = F.clone().addScaledVector(rt, 0.1).add(V(0, -0.05 + (ps.typing ? Math.max(0, Math.sin(T * 14)) * 0.01 : 0), 0));
      arms[id].set(-1, hL, { sag: 0.05 }); armsR[id].set(1, hR, { sag: 0.05 });
      gloves.forEach((gl, i) => { gl.visible = true; gl.position.copy(i ? hR : hL); gl.quaternion.copy(cam.quaternion); gl.scale.set(i ? -1 : 1, 1, 1); const th = gl.userData.parts.thumb; th.position.set(0.016, 0.034, 0.02); th.rotation.set(0, 0, -0.5); th.scale.set(1, 1, 1); });
    });
    // overlay için ekran koordinatları
    const anchors = {}; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);   // bu karenin kamerası (yoksa bir önceki kareye göre yansıtır → balon kayar)
    for (const [id, c] of Object.entries(cur)) { if (!toons[id].mesh.visible) continue; const hc = c.Tn.headC || { y: 200, rx: 138, ry: 129 }; const p = c.Tn.toWorld(0, hc.y).project(cam); if (p.z < 1) { const q = c.Tn.toWorld(hc.rx, hc.y).project(cam), q2 = c.Tn.toWorld(0, hc.y - hc.ry).project(cam); const R = Math.max(Math.hypot((q.x - p.x) / 2 * ctx.W, (q.y - p.y) / 2 * ctx.H), Math.hypot((q2.x - p.x) / 2 * ctx.W, (q2.y - p.y) / 2 * ctx.H)); anchors[id] = { x: (p.x + 1) / 2 * ctx.W, y: (1 - p.y) / 2 * ctx.H, R }; } }
    ctx.anchors = anchors; ctx.project = (wp, loc) => { const p = V(wp[0] + (loc ? locs[loc].x : 0), wp[1], wp[2]).project(cam); return { x: (p.x + 1) / 2 * ctx.W, y: (1 - p.y) / 2 * ctx.H, z: p.z }; };
    let blur = 0; { const a0 = camPath.at(Math.max(0, tLocal - 0.01)).pos, a1 = camPath.at(tLocal + 0.01).pos; const spd = a0.distanceTo(a1) / 0.02; blur = spd > 14 ? 22 : spd > 6 ? 10 : 0; if (povW.w > 0.04 && povW.w < 0.96) blur = 22; }
    return { focus: 5.2, coc: 0, sat: 1.06, lift: [0.07, 0.065, 0.08], tint: [1, 1, 1], bloom: 0.2, vignette: 0.14, captions: false, blur: blur || undefined };
  }
  // POV ağırlığı: kamera anahtarındaki pov alanı (kişi id) + [t, povEnd]
  const povs = keys.filter((k) => k.pov).map((k) => ({ id: k.pov, a: k.t, b: k.povEnd ?? k.t + 3 }));
  function povWeight(T) { for (const p of povs) { if (T >= p.a - 0.55 && T <= p.b + 0.55) { const w = Math.min(sm((T - (p.a - 0.55)) / 0.55), sm((p.b + 0.55 - T) / 0.55)); return { id: p.id, w }; } } return { id: null, w: 0 }; }
  return { frame, scenes, locs };
}
