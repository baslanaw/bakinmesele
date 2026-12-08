// toon.js — flat egg-head characters drawn in Canvas 2D, shown as camera-facing cards in the 3D world.
// Design space: x from the centre line, y from 0 (above the head) to 1000 (the soles). The canvas is wider and
// taller than the figure (768 x 1184 design units) so tall hats and props held at arm's length never clip.
// Measured on the reference close-ups (STIL_KITABI §5):
//   head   wider than tall (h / w ≈ 0.93), NOT an ellipse: a slightly pointed crown, a fuller jaw that narrows to the chin,
//          a bulge on the side the face is turned to. Pure white, a soft lavender crescent (x0.89) at the far edge only
//   line   plum, ≈ 5 % of the head's width on average, about 3 times heavier underneath / away from the light than on top
//   eye    the lower HALF of a dark disc hanging from a straight lid line (the deadpan look), 0.28 head widths apart
//   face   slides toward where the character looks (3/4 turn); the eye on that side gets narrower
//   body   a pill narrower than the head, stick limbs as thick as the outline, mitten hands, 3.5 heads tall
// (analiz/karakter.md has the numbers and where each one comes from.)
import * as THREE from 'three';

export const PLUM = '#2a1a2c';
export const MASCOT_INK = '#1b0d1e';
const CW = 768, CH = 1184, TOP = 160, SOLE = 1000;   // TOP = head-room above design y = 0
const RES = 1.5;                                      // canvas pixels per design unit (close-ups stay crisp)
const OUT = 13;                                       // outline width of hats, beards, props
const THIN = 7.5, HEAVY = 10.5;                       // head / body outline: THIN all round, up to THIN + HEAVY on the heavy side
const LIMB = 13;                                      // arm / leg width
const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// MASTER-KURALLAR §4.3 (El/Kol Kilidi) & §4.4 (Gölge/Parıltı Kısıtı) — kalıcı şema kısıtları
export const ARM_LOCK = Object.freeze({
  enabled: true,
  allowArm3D: false,                                  // kameraya/nesneye uzanan 3B tüp kol yasak
  allowDetailedFingers: false,                        // detaylı parmak animasyonu yok
  allowCameraReach: false,                            // eller kameraya doğru uzatılmaz
  upperLen: 104,                                      // kısa ve orantılı üst kol
  lowerLen: 96,                                       // kısa ve orantılı ön kol
  a1Range: [-35, 42],                                 // omuz açısı güvenli aralığı
  a2Range: [-115, 65],                                // dirsek açısı güvenli aralığı
  poses: Object.freeze(['chest', 'side', 'point', 'explain', 'react', 'pocket']),
});

export const SHADOW_RULES = Object.freeze({
  neutralColor: '26,26,30',                           // mor parıltı yok: nötr yumuşak zemin gölgesi
  opacity: 0.26,
  allowPurpleGlow: false,
  allowRimGlowOnMascot: false,
});

// MASTER-KURALLAR §4.2: Sabit anlatıcı maskot şeması (maskot-on-seffaf.png ile birebir)
export const MASCOT_LOOK = Object.freeze({
  id: 'bakinmesele-mascot',
  role: 'narrator',
  body: 'mascot',
  locked: true,                                       // görünüm hiçbir videoda değişmez
  headW: 368,
  headH: 360,
  bodyW: 384,
  cloth: '#586796',                                   // WebGL linear çıkışta referans orta lacivertini verir
  clothDark: '#3b466b',                               // gölge kat/kıvrım tonu
  clothLight: '#6b7cb0',                              // üst omuz/kıvrım vurgusu
  lapel: '#6475a8',                                   // ceket yakası
  shirt: '#ffffff',
  tie: '#414c74',                                     // referanstaki koyu lacivert kravat
  glove: '#ffffff',
  gloveShade: '#e3e0ea',
  shoe: '#2d344c',
  shoeHighlight: '#4c577a',
  mustache: '#241924',
  nose: true,
  shade: '#c6bfce',                                   // referans sol kenar gölgesi (nötr-serin)
  height: 1.72,
  neutralShadow: true,
  armLock: ARM_LOCK,
  shadowRules: SHADOW_RULES,
});

export const LOOKS = { mascot: MASCOT_LOOK }; // filled by stories: name -> look

function shade(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }
function blurOn(g, px) { g.filter = `blur(${px * RES}px)`; }

// The head's contour: a superellipse whose crown (n < 2) is a little pointed and whose jaw (n > 2) is fuller,
// tapered toward the chin (egg) and bulging toward the side the face looks at (asym). v = the character's own variation.
function headPath(g, w, h, asym = 0, v = {}) {
  const a = w / 2, b = h / 2 * (v.r || 1), egg = v.egg ?? -.11, nT = v.nT ?? 1.75, nB = v.nB ?? 2.3, N = 72, P = [];
  for (let i = 0; i < N; i++) {
    const t = i / N * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t), n = sn < 0 ? nT : nB;
    let X = Math.sign(c) * Math.abs(c) ** (2 / n); const Y = Math.sign(sn) * Math.abs(sn) ** (2 / n);
    X *= (1 + egg * Y) * (1 + asym * X * (.55 + .45 * Y));           // the bulge sits at cheek and jaw, not at the crown
    P.push([a * X, b * Y]);
  }
  g.beginPath();
  for (let i = 0; i <= N; i++) { const p = P[i % N], q = P[(i + 1) % N], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; i ? g.quadraticCurveTo(p[0], p[1], m[0], m[1]) : g.moveTo(m[0], m[1]); }
  g.closePath();
}
// A thick-and-thin outline. The reference line is about three times heavier underneath and on the side away from the light
// than on top. under() lays a plum copy of the shape, pushed that way, BEHIND the fill; ink() then draws the thin line.
function under(g, path, lit, k = 1) {
  g.save(); g.translate(-lit * HEAVY * .55 * k, HEAVY * .83 * k);
  g.fillStyle = PLUM; g.strokeStyle = PLUM; g.lineWidth = THIN; g.lineJoin = 'round'; path(); g.fill(); g.stroke(); g.restore();
}
function ink(g, path) { g.strokeStyle = PLUM; g.lineWidth = THIN; g.lineJoin = 'round'; path(); g.stroke(); }
function variation(look) {                 // every character's head differs a little (seeded by its look)
  let hsh = 7; for (const ch of JSON.stringify(look)) hsh = (hsh * 31 + ch.charCodeAt(0)) % 9973;
  const r = k => ((hsh * (k + 3) * 7919) % 1000) / 1000 - .5;
  return { egg: -.11 + r(1) * .06, nT: 1.75 + r(2) * .24, nB: 2.3 + r(3) * .24, r: 1 + r(4) * .05 };
}

// Soft cel shading: fill the shape with the shade colour, then lay the lit colour over it as one big blurred
// ellipse pushed toward the light (lit: -1 = light from the left, 1 = from the right) and upward. What is left
// of the shade hugs the far edge and the underside, as on the reference heads.
function shaded(g, path, bounds, base, dark, { lit = -1, blur = 14, push = .1, lift = .07, grow = 1 } = {}) {
  path(); g.save(); g.clip();
  g.fillStyle = dark; g.fill();
  blurOn(g, blur); g.fillStyle = base;
  const b = bounds;
  g.beginPath(); g.ellipse(b.cx + lit * b.w * push, b.cy - b.h * lift, b.w * .5 * grow, b.h * .5 * grow, 0, 0, 6.29); g.fill();
  g.filter = 'none'; g.restore();
}
// Light from a lamp: a warm wash on the lit edge, inside the current path.
function rimLight(g, path, bounds, rim, lit) {
  if (!rim || !rim.a) return;
  path(); g.save(); g.clip();
  const b = bounds, x0 = b.cx + lit * b.w * .5, x1 = b.cx + lit * b.w * (.5 - (rim.w ?? .42));
  const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, rim.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = rim.a; g.fillStyle = gr; g.fillRect(b.cx - b.w, b.cy - b.h, b.w * 2, b.h * 2);
  g.restore();
}

function limb(g, x0, y0, a1, a2, l1, l2, w, side) {
  // a1: upper angle from straight down (deg, + = away from body), a2: bend at the joint
  const s = side;
  const x1 = x0 + Math.sin(a1 * D2R) * l1 * s, y1 = y0 + Math.cos(a1 * D2R) * l1;
  const a = a1 + a2;
  const x2 = x1 + Math.sin(a * D2R) * l2 * s, y2 = y1 + Math.cos(a * D2R) * l2;
  g.strokeStyle = PLUM; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke();
  return [x2, y2, a * s];
}
function mitten(g, x, y, s) {            // a round hand with a thumb nub on the body side
  g.fillStyle = PLUM; g.beginPath(); g.arc(x, y, 17, 0, 6.29); g.fill();
  g.beginPath(); g.arc(x - s * 11, y - 13, 8.5, 0, 6.29); g.fill();
}

// ---------- props held in a hand (drawn in design units around the hand point) ----------
const PROPS = {
  brush(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(-.5 * s); g.fillStyle = '#9a6a3a'; g.strokeStyle = PLUM; g.lineWidth = 6;
    g.beginPath(); g.roundRect(-6, -70, 12, 90, 5); g.fill(); g.stroke(); g.fillStyle = '#f2e6c8'; g.beginPath(); g.roundRect(-14, -112, 28, 46, 8); g.fill(); g.stroke(); g.restore(); },
  trowel(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(.9 * s); g.fillStyle = '#7a5a3a'; g.strokeStyle = PLUM; g.lineWidth = 6;
    g.beginPath(); g.roundRect(-6, -8, 12, 40, 5); g.fill(); g.stroke(); g.fillStyle = '#b8bcc8'; g.beginPath(); g.moveTo(-22, 30); g.lineTo(22, 30); g.lineTo(0, 86); g.closePath(); g.fill(); g.stroke(); g.restore(); },
  lantern(g, x, y) { g.save(); g.translate(x, y); g.strokeStyle = PLUM; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 22); g.stroke();
    const gr = g.createRadialGradient(0, 70, 4, 0, 70, 46); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(1, '#f2a43a');
    g.fillStyle = gr; g.beginPath(); g.roundRect(-30, 22, 60, 90, 14); g.fill(); g.stroke();
    g.fillStyle = '#5a3a28'; g.beginPath(); g.roundRect(-36, 14, 72, 14, 6); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-36, 108, 72, 14, 6); g.fill(); g.stroke(); g.restore(); },
  scroll(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(-.35 * s); g.fillStyle = '#f1e2bd'; g.strokeStyle = PLUM; g.lineWidth = 6;
    g.beginPath(); g.roundRect(-14, -60, 28, 120, 12); g.fill(); g.stroke(); g.fillStyle = '#b8323a'; g.fillRect(-14, -4, 28, 9); g.restore(); },
  pen(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(-.7 * s); g.strokeStyle = PLUM; g.lineWidth = 5; g.fillStyle = '#c99a5a';
    g.beginPath(); g.moveTo(-5, -60); g.lineTo(5, -60); g.lineTo(3, 24); g.lineTo(0, 34); g.lineTo(-3, 24); g.closePath(); g.fill(); g.stroke(); g.restore(); },
  spoon(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(.2 * s); g.strokeStyle = PLUM; g.lineWidth = 6; g.fillStyle = '#a8763e';
    g.beginPath(); g.roundRect(-5, -10, 10, 80, 5); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, 84, 16, 22, 0, 0, 6.29); g.fill(); g.stroke(); g.restore(); },
  mug(g, x, y, s, p) { g.save(); g.translate(x + s * 16, y - 4); g.rotate((p?.mugTilt || 0) * D2R * s);
    g.strokeStyle = PLUM; g.lineWidth = 6; g.fillStyle = '#f5eee0';
    g.beginPath(); g.arc(s * 22, 2, 13, -1.3, 1.3, s < 0); g.stroke();
    g.beginPath(); g.roundRect(-20, -24, 40, 48, 8); g.fill(); g.stroke();
    g.fillStyle = '#4e2c18'; g.beginPath(); g.ellipse(0, -18, 16, 5, 0, 0, 6.29); g.fill(); g.restore(); },
  clipboard(g, x, y, s) { g.save(); g.translate(x + s * 14, y - 10); g.rotate(-.18 * s);
    g.strokeStyle = PLUM; g.lineWidth = 6; g.fillStyle = '#8b5e3c';
    g.beginPath(); g.roundRect(-34, -52, 68, 92, 8); g.fill(); g.stroke();
    g.fillStyle = '#faf6ec'; g.beginPath(); g.roundRect(-26, -40, 52, 72, 4); g.fill(); g.stroke();
    g.fillStyle = '#c8a65a'; g.beginPath(); g.roundRect(-14, -58, 28, 16, 5); g.fill(); g.stroke();
    g.strokeStyle = '#6c7a96'; g.lineWidth = 3.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-18, -22 + i * 14); g.lineTo(18, -22 + i * 14); g.stroke(); } g.restore(); },
  partyHorn(g, x, y, s) { g.save(); g.translate(x + s * 8, y - 6); g.rotate(-.42 * s);
    g.strokeStyle = PLUM; g.lineWidth = 6; g.lineJoin = 'round';
    g.fillStyle = '#f2c44c'; g.beginPath(); g.moveTo(0, 12); g.lineTo(-22, -62); g.lineTo(22, -62); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#d93848'; g.beginPath(); g.moveTo(-10, -20); g.lineTo(-16, -40); g.lineTo(16, -40); g.lineTo(10, -20); g.closePath(); g.fill();
    g.strokeStyle = PLUM; g.lineWidth = 5; g.beginPath(); g.moveTo(-22, -62); g.lineTo(22, -62); g.stroke();
    g.fillStyle = '#fff5d6'; g.beginPath(); g.ellipse(0, -62, 22, 7, 0, 0, 6.29); g.fill(); g.stroke(); g.restore(); },
  sparkler(g, x, y, s, p) { g.save(); g.translate(x + s * 6, y - 8); g.rotate(-.25 * s);
    g.strokeStyle = PLUM; g.lineWidth = 5.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 18); g.lineTo(0, -76); g.stroke();
    const tw = (p?.sparkPhase || 0);
    g.strokeStyle = '#ffd85c'; g.lineWidth = 4.5;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + tw, r1 = 10, r2 = 24 + (k % 2) * 10;
      g.beginPath(); g.moveTo(Math.cos(a) * r1, -78 + Math.sin(a) * r1); g.lineTo(Math.cos(a) * r2, -78 + Math.sin(a) * r2); g.stroke();
    }
    g.fillStyle = '#fff8d4'; g.beginPath(); g.arc(0, -78, 10, 0, 6.29); g.fill(); g.restore(); },
};

// ---------- era clothing, hair, accessories, jointed sleeves (MASTER-KURALLAR §4.6 - §4.8) ----------
const hairCol = L => L.hairColor || (typeof L.hair === 'string' ? L.hair : '#3a2a24');

// An arm in a coloured sleeve, bent through its elbow (the curve passes THROUGH the joint, not beside it).
function sleeveLimb(g, x0, y0, a1, a2, l1, l2, w, side, col) {
  const x1 = x0 + Math.sin(a1 * D2R) * l1 * side, y1 = y0 + Math.cos(a1 * D2R) * l1;
  const a = a1 + a2;
  const x2 = x1 + Math.sin(a * D2R) * l2 * side, y2 = y1 + Math.cos(a * D2R) * l2;
  const qx = 2 * x1 - (x0 + x2) / 2, qy = 2 * y1 - (y0 + y2) / 2;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const path = () => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(qx, qy, x2, y2); };
  g.strokeStyle = PLUM; g.lineWidth = w + 9; path(); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; path(); g.stroke();
  g.strokeStyle = shade(col, .7); g.lineWidth = 5; g.beginPath();        // a fold at the elbow
  g.moveTo(x1 - side * 9, y1 - 8); g.quadraticCurveTo(x1 - side * 13, y1 + 2, x1 - side * 6, y1 + 10); g.stroke();
  return [x2, y2, a * side];
}
function handWhite(g, x, y, s) {
  g.fillStyle = '#ffffff'; g.strokeStyle = PLUM; g.lineWidth = 6.5;
  g.beginPath(); g.arc(x, y, 16, 0, 6.29); g.fill(); g.stroke();
  g.beginPath(); g.arc(x - s * 11, y - 12, 8, 0, 6.29); g.fill(); g.stroke();
}

// Hair behind the head: long hair, braids, pigtails, a top-knot, curls peeking out round the crown.
function hairBack(g, w, h, L, lit) {
  const st = L.hairStyle; if (!st || st === 'bald' || st === 'short') return;
  const col = hairCol(L), dk = shade(col, .6);
  g.lineJoin = 'round'; g.lineCap = 'round';
  const blob = (path, b) => { shaded(g, path, b, col, dk, { lit, blur: 10, push: .12, lift: .08 }); g.strokeStyle = PLUM; g.lineWidth = 7; path(); g.stroke(); };
  const ball = (x, y, rx, ry, rot = 0) => blob(() => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 6.29); }, { cx: x, cy: y, w: rx * 2.2, h: ry * 2.2 });
  if (st === 'long') {
    // İki yandan omuzlara inen dalgalı uzun kadın saçı (çene altında sakal gibi toplanmaz)
    for (const s of [-1, 1]) {
      blob(() => {
        g.beginPath();
        g.moveTo(s * w * .38, -h * .28);
        g.bezierCurveTo(s * w * .68, -h * .02, s * w * .66, h * .58, s * w * .52, h * .98);
        g.quadraticCurveTo(s * w * .36, h * 1.06, s * w * .26, h * .84);
        g.bezierCurveTo(s * w * .34, h * .52, s * w * .36, h * .18, s * w * .34, -h * .12);
        g.closePath();
      }, { cx: s * w * .48, cy: h * .42, w: w * .44, h: h * 1.35 });
    }
  } else if (st === 'braid' || st === 'pigtails') {
    const n = st === 'braid' ? 6 : 4, len = st === 'braid' ? h * .98 : h * .56, rx = w * (st === 'braid' ? .064 : .08), ry = h * (st === 'braid' ? .108 : .125);
    for (const s of [-1, 1]) {
      for (let k = 0; k < n; k++) {
        const u = k / (n - 1);
        ball(s * (w * .52 + w * .05 * Math.sin(u * 2.4)), h * .1 + u * len, rx * (1 - .3 * u), ry, s * (k % 2 ? .4 : -.4));
      }
      g.fillStyle = L.ribbon || '#c4483c'; g.strokeStyle = PLUM; g.lineWidth = 5;
      g.beginPath(); g.ellipse(s * (w * .52 + w * .05 * Math.sin(2.4)), h * .1 + len + ry * .8, rx * .9, ry * .35, 0, 0, 6.29); g.fill(); g.stroke();
    }
  } else if (st === 'bun') {
    ball(-w * .02, -h * .56, w * .17, w * .15);
    g.strokeStyle = shade(col, .5); g.lineWidth = 4; g.beginPath(); g.arc(-w * .02, -h * .56, w * .1, .4, 2.6); g.stroke();
  } else if (st === 'curly') {
    for (let a = -165; a <= -15; a += 15) ball(Math.cos(a * D2R) * w * .5, Math.sin(a * D2R) * h * .5 - 4, w * .075, w * .075);
  }
}
// Hair on the head: a cap with a hairline high enough to leave the brows clear (brows sit at -0.27 head heights).
function hairFront(g, hp, w, h, L, lit) {
  const st = L.hairStyle; if (!st || st === 'bald') return;
  const col = hairCol(L), dk = shade(col, .6), male = st === 'short' || st === 'curly';
  const ys = male ? -.1 : .1, yc = male ? -.4 : -.38;
  g.save(); hp(); g.clip();
  const cap = () => { g.beginPath(); g.moveTo(-w * .62, -h * .75); g.lineTo(w * .62, -h * .75); g.lineTo(w * .62, h * ys);
    g.quadraticCurveTo(w * .3, h * (yc - .12), 0, h * yc); g.quadraticCurveTo(-w * .3, h * (yc - .12), -w * .62, h * ys); g.closePath(); };
  shaded(g, cap, { cx: 0, cy: -h * .3, w: w * 1.2, h: h * .9 }, col, dk, { lit, blur: 10, push: .1, lift: .06 });
  g.strokeStyle = shade(col, .45); g.lineWidth = 3.4; g.lineCap = 'round';                 // strands
  for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(k * w * .06, -h * .62); g.quadraticCurveTo(k * w * .1, -h * .5, k * w * .13, h * (yc + .04 + Math.abs(k) * .04)); g.stroke(); }
  if (!male) { g.strokeStyle = PLUM; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -h * .74); g.lineTo(0, h * yc); g.stroke(); }   // a centre parting
  g.strokeStyle = PLUM; g.lineWidth = 6; cap(); g.stroke();
  g.restore();
}
// Hats for characters: coif, kerchief, straw hat, beret, plus festive New Year's hats (santa, party, tiara). Returns true when it drew one.
function hat2(g, kind, w, h, look, lit) {
  if (!['coif', 'kerchief', 'straw', 'beret', 'santa', 'party', 'tiara'].includes(kind)) return false;
  g.strokeStyle = PLUM; g.lineWidth = OUT - 3; g.lineJoin = 'round'; g.lineCap = 'round';
  const col = look.hatColor || (kind === 'coif' ? '#f3efe6' : kind === 'kerchief' ? '#b84a4a' : kind === 'straw' ? '#d8b86a' : kind === 'santa' ? '#d4303e' : kind === 'party' ? '#2c8c9e' : '#6d3a3a');
  const dk = kind === 'coif' ? '#cfc8dc' : shade(col, .66);
  if (kind === 'santa') {
    // Yılbaşı Noel Baba şapkası: kaşların üstünde (-0.42h), sağa kıvrılan ponponlu kırmızı keçe + beyaz kürklü şerit
    const cone = () => {
      g.beginPath();
      g.moveTo(-w * .46, -h * .40);
      g.bezierCurveTo(-w * .36, -h * .98, w * .22, -h * 1.06, w * .56, -h * .58);
      g.quadraticCurveTo(w * .34, -h * .64, w * .44, -h * .40);
      g.closePath();
    };
    shaded(g, cone, { cx: w * .04, cy: -h * .68, w: w * 1.05, h: h * .68 }, col, dk, { lit, blur: 10, push: .12, lift: .1 });
    g.strokeStyle = PLUM; g.lineWidth = OUT - 3; cone(); g.stroke();
    // Ponpon
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w * .57, -h * .56, w * .125, 0, 6.29); g.fill(); g.stroke();
    // Alt beyaz peluş şerit + küçük altın yıldız
    const cuff = () => { g.beginPath(); g.roundRect(-w * .51, -h * .50, w * 1.02, h * .15, h * .075); };
    shaded(g, cuff, { cx: 0, cy: -h * .42, w: w * 1.04, h: h * .16 }, '#ffffff', '#dcd6e8', { lit, blur: 6, push: .1, lift: .1 });
    g.strokeStyle = PLUM; g.lineWidth = OUT - 3; cuff(); g.stroke();
    return true;
  }
  if (kind === 'party') {
    // Çizgili yılbaşı koni parti şapkası (kaşların üstünde, altın ponponlu)
    g.save(); g.translate(0, -h * .44); g.rotate((look.hatTilt ?? -.12));
    const cone = () => {
      g.beginPath();
      g.moveTo(-w * .36, 0);
      g.lineTo(0, -h * .62);
      g.lineTo(w * .36, 0);
      g.quadraticCurveTo(0, h * .08, -w * .36, 0);
      g.closePath();
    };
    shaded(g, cone, { cx: 0, cy: -h * .30, w: w * .76, h: h * .66 }, col, dk, { lit, blur: 9, push: .12, lift: .08 });
    g.save(); cone(); g.clip();
    g.fillStyle = look.hatStripe || '#f6ca4c';
    for (let k = -2; k <= 3; k++) {
      g.beginPath();
      g.moveTo(-w * .5, -h * .12 * k + 10);
      g.lineTo(w * .5, -h * .12 * k - 24);
      g.lineTo(w * .5, -h * .12 * k - 10);
      g.lineTo(-w * .5, -h * .12 * k + 24);
      g.closePath(); g.fill();
    }
    g.restore();
    g.strokeStyle = PLUM; g.lineWidth = OUT - 3.5; cone(); g.stroke();
    // Taban fırfır topları + tepe altın ponpon
    g.fillStyle = look.hatPom || '#f8d258';
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * w * .105, h * .01, w * .055, 0, 6.29); g.fill(); g.stroke(); }
    g.fillStyle = '#fff5d0'; g.beginPath(); g.arc(0, -h * .64, w * .10, 0, 6.29); g.fill(); g.stroke();
    g.restore();
    return true;
  }
  if (kind === 'tiara') {
    // Altın yıldızlı yılbaşı tacı (kadın karakterler için, kaş üstünde net!)
    g.save(); g.translate(0, -h * .42);
    g.strokeStyle = PLUM; g.lineWidth = 12; g.beginPath(); g.arc(0, h * .34, w * .48, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    g.strokeStyle = '#f4c648'; g.lineWidth = 6; g.beginPath(); g.arc(0, h * .34, w * .48, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    const drawStar = (sx, sy, r) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? r : r * .46;
        i ? g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr) : g.moveTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
      }
      g.closePath(); g.fillStyle = '#ffe066'; g.fill(); g.strokeStyle = PLUM; g.lineWidth = 5; g.stroke();
    };
    // İki yaylı yıldız + orta büyük yıldız
    for (const s of [-1, 1]) {
      g.strokeStyle = PLUM; g.lineWidth = 5; g.beginPath();
      g.moveTo(s * w * .22, -h * .08); g.quadraticCurveTo(s * w * .34, -h * .28, s * w * .30, -h * .38); g.stroke();
      drawStar(s * w * .30, -h * .40, w * .10);
    }
    drawStar(0, -h * .22, w * .125);
    g.restore();
    return true;
  }
  if (kind === 'coif' || kind === 'kerchief') {
    const cap = () => { g.beginPath(); g.moveTo(-w * .54, -h * .02); g.bezierCurveTo(-w * .64, -h * .8, w * .64, -h * .8, w * .54, -h * .02); g.quadraticCurveTo(0, -h * .74, -w * .54, -h * .02); g.closePath(); };
    if (kind === 'kerchief') {                                              // the knot and the two tails at one side
      const k = look.knot || 1; g.fillStyle = col;
      for (const [dx, dy] of [[.3, .12], [.22, .02]]) { g.beginPath(); g.moveTo(k * w * .44, -h * .08); g.lineTo(k * w * (.44 + dx), h * dy + h * .1); g.lineTo(k * w * .5, h * .06); g.closePath(); g.fill(); g.stroke(); }
    }
    shaded(g, cap, { cx: 0, cy: -h * .5, w: w * 1.2, h: h * .5 }, col, dk, { lit, blur: 9, push: .1, lift: .1 });
    g.save(); cap(); g.clip();
    if (kind === 'kerchief') { g.fillStyle = shade(col, 1.35); for (let i = -4; i <= 4; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(i * w * .12 + (j % 2) * w * .06, -h * (.5 + j * .08), 4.4, 0, 6.29); g.fill(); } }
    else { g.strokeStyle = '#b9b1c8'; g.lineWidth = 3.4; g.setLineDash([8, 7]); g.beginPath(); g.quadraticCurveTo(0, 0, 0, 0); g.moveTo(-w * .5, -h * .16); g.quadraticCurveTo(0, -h * .66, w * .5, -h * .16); g.stroke(); g.setLineDash([]); }
    g.restore();
    g.strokeStyle = PLUM; g.lineWidth = OUT - 3; cap(); g.stroke();
  } else if (kind === 'straw') {
    g.fillStyle = col; g.beginPath(); g.ellipse(0, -h * .47, w * .8, h * .11, 0, 0, 6.29); g.fill(); g.stroke();
    const crown = () => { g.beginPath(); g.moveTo(-w * .34, -h * .49); g.bezierCurveTo(-w * .36, -h * .98, w * .36, -h * .98, w * .34, -h * .49); g.closePath(); };
    shaded(g, crown, { cx: 0, cy: -h * .72, w: w * .7, h: h * .5 }, col, dk, { lit, blur: 9, push: .12, lift: .1 });
    g.strokeStyle = PLUM; crown(); g.stroke();
    g.fillStyle = look.hatBand || '#7a4a2a'; g.beginPath(); g.roundRect(-w * .34, -h * .6, w * .68, h * .09, 6); g.fill(); g.stroke();
    g.strokeStyle = shade(col, .6); g.lineWidth = 2.6; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * w * .2, -h * .47 - h * .05); g.lineTo(i * w * .3, -h * .47 + h * .06); g.stroke(); }
  } else {                                                                  // beret, tilted, with a stalk (and a feather)
    g.save(); g.translate(w * .08, -h * .5); g.rotate(.15);
    if (look.feather) { g.fillStyle = look.feather; g.beginPath(); g.moveTo(w * .26, -h * .05); g.quadraticCurveTo(w * .66, -h * .42, w * .5, h * .06); g.quadraticCurveTo(w * .42, -h * .16, w * .26, -h * .05); g.fill(); g.stroke(); }
    const bp = () => { g.beginPath(); g.ellipse(0, 0, w * .5, h * .14, 0, 0, 6.29); };
    shaded(g, bp, { cx: 0, cy: 0, w: w, h: h * .3 }, col, dk, { lit, blur: 8, push: .12, lift: .12 });
    g.strokeStyle = PLUM; bp(); g.stroke(); g.fillStyle = dk; g.beginPath(); g.arc(0, -h * .13, 7, 0, 6.29); g.fill(); g.stroke();
    g.restore();
  }
  return true;
}
// Bodice, lacing and skirt folds of a woman's dress (drawn inside the clipped body path).
function dressDetails(g, L, cx, top, bot, bwid, tw) {
  g.lineJoin = 'round';
  g.fillStyle = L.chemise || '#f1ebdc'; g.strokeStyle = PLUM; g.lineWidth = 4.5;
  g.beginPath(); g.moveTo(cx - tw * .34, top); g.lineTo(cx + tw * .34, top); g.lineTo(cx + tw * .22, top + 58); g.lineTo(cx - tw * .22, top + 58); g.closePath(); g.fill(); g.stroke();
  const bod = L.bodice || shade(L.cloth || '#9a4448', .8);
  g.fillStyle = bod; g.beginPath(); g.moveTo(cx - tw * .46, top + 22); g.lineTo(cx - tw * .22, top + 58); g.lineTo(cx + tw * .22, top + 58); g.lineTo(cx + tw * .46, top + 22);
  g.lineTo(cx + bwid * .46, top + 170); g.lineTo(cx, top + 208); g.lineTo(cx - bwid * .46, top + 170); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = L.lace || '#efe3c4'; g.lineWidth = 3.6; g.lineCap = 'round';
  for (let y = top + 62; y < top + 190; y += 24) { g.beginPath(); g.moveTo(cx - 20, y); g.lineTo(cx + 20, y + 14); g.moveTo(cx + 20, y); g.lineTo(cx - 20, y + 14); g.stroke(); }
  g.strokeStyle = shade(L.cloth || '#9a4448', .72); g.lineWidth = 3.4; g.globalAlpha = .7;
  for (const k of [-.36, -.16, .04, .24, .4]) { g.beginPath(); g.moveTo(cx + bwid * k * .35, top + 214); g.quadraticCurveTo(cx + bwid * k * .6, (top + bot) / 2, cx + bwid * k * .9, bot - 8); g.stroke(); }
  g.globalAlpha = 1;
  if (L.hem) { g.fillStyle = L.hem; g.fillRect(cx - bwid, bot - 40, bwid * 2, 13); g.strokeStyle = shade(L.hem, .6); g.lineWidth = 3; g.strokeRect(cx - bwid, bot - 40, bwid * 2, 13); }
}
// A man's tunic: a leather belt with a buckle, a laced collar.
function tunicDetails(g, L, cx, top, bot, bwid, tw) {
  g.fillStyle = L.chemise || '#efe7d4'; g.strokeStyle = PLUM; g.lineWidth = 4.2; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - tw * .3, top); g.lineTo(cx + tw * .3, top); g.lineTo(cx, top + 62); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = shade(L.cloth || '#547352', .55); g.lineWidth = 3; for (let y = top + 18; y < top + 54; y += 14) { g.beginPath(); g.moveTo(cx - 10, y); g.lineTo(cx + 10, y + 7); g.stroke(); }
  const by = top + 170, belt = L.belt || '#4a3220';
  g.fillStyle = belt; g.fillRect(cx - bwid, by, bwid * 2, 24); g.strokeStyle = PLUM; g.lineWidth = 3.4; g.strokeRect(cx - bwid, by, bwid * 2, 24);
  g.fillStyle = L.buckle || '#d9a441'; g.beginPath(); g.roundRect(cx - 16, by - 3, 32, 30, 5); g.fill(); g.stroke();
  g.fillStyle = belt; g.beginPath(); g.roundRect(cx - 7, by + 6, 14, 12, 3); g.fill();
}
// Accessories: necklace, chain, shawl, scarf, belt pouch, shoulder bag (L.acc is a list of names).
function accessories(g, L, cx, top, bwid, tw, before) {
  const acc = L.acc || []; g.lineJoin = 'round'; g.lineCap = 'round';
  if (before && acc.includes('shawl')) {
    const c = L.shawl || '#8a6a9a'; g.fillStyle = c; g.strokeStyle = PLUM; g.lineWidth = 5;
    g.beginPath(); g.moveTo(cx - bwid * .62, top + 6); g.quadraticCurveTo(cx - bwid * .4, top + 120, cx, top + 150); g.quadraticCurveTo(cx + bwid * .4, top + 120, cx + bwid * .62, top + 6);
    g.quadraticCurveTo(cx, top + 52, cx - bwid * .62, top + 6); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = shade(c, 1.4); g.lineWidth = 3; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(cx + k * 18, top + 108 - Math.abs(k) * 12); g.lineTo(cx + k * 18, top + 124 - Math.abs(k) * 12); g.stroke(); }
  }
  if (before && acc.includes('scarf')) {
    g.fillStyle = L.scarf || '#c8503c'; g.strokeStyle = PLUM; g.lineWidth = 5;
    g.beginPath(); g.ellipse(cx, top + 20, tw * .42, 20, 0, 0, 6.29); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(cx + 20, top + 30); g.lineTo(cx + 44, top + 96); g.lineTo(cx + 20, top + 90); g.closePath(); g.fill(); g.stroke();
  }
  if (before && acc.includes('bag')) {
    g.strokeStyle = PLUM; g.lineWidth = 17; g.beginPath(); g.moveTo(cx + tw * .4, top + 6); g.lineTo(cx - bwid * .42, top + 216); g.stroke();
    g.strokeStyle = L.bagColor || '#8a5a34'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx + tw * .4, top + 6); g.lineTo(cx - bwid * .42, top + 216); g.stroke();
    g.fillStyle = L.bagColor || '#8a5a34'; g.strokeStyle = PLUM; g.lineWidth = 5; g.beginPath(); g.roundRect(cx - bwid * .58, top + 206, 58, 50, 8); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(cx - bwid * .58, top + 224); g.lineTo(cx - bwid * .58 + 58, top + 224); g.stroke();
  }
  if (!before && acc.includes('necklace')) {
    g.fillStyle = L.beadColor || '#d9a441'; g.strokeStyle = PLUM; g.lineWidth = 3;
    for (let k = 0; k <= 8; k++) { const u = k / 8, x = cx + (u - .5) * tw * .62, y = top + 38 + Math.sin(u * Math.PI) * 38; g.beginPath(); g.arc(x, y, 7, 0, 6.29); g.fill(); g.stroke(); }
  }
  if (!before && acc.includes('chain')) {
    g.fillStyle = '#e0b648'; g.strokeStyle = PLUM; g.lineWidth = 3;
    for (let k = 0; k <= 10; k++) { const u = k / 10, x = cx + (u - .5) * tw * .8, y = top + 34 + (1 - Math.abs(u - .5) * 2) * 78; g.beginPath(); g.ellipse(x, y, 6, 4.5, (u - .5) * -1.2, 0, 6.29); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(cx, top + 120, 12, 0, 6.29); g.fill(); g.stroke();
  }
  if (!before && acc.includes('pouch')) {
    const px = cx + bwid * .4, py = top + 214;
    g.strokeStyle = PLUM; g.lineWidth = 11; g.beginPath(); g.moveTo(px - 24, top + 184); g.lineTo(px + 2, py); g.stroke();
    g.fillStyle = L.pouchColor || '#7a4a2a'; g.lineWidth = 5; g.beginPath(); g.roundRect(px - 22, py, 46, 52, 11); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(px - 22, py + 17); g.quadraticCurveTo(px, py + 30, px + 24, py + 17); g.stroke();
  }
}

// ---------- hats ----------
function hat(g, kind, w, h, look, lit) {
  if (hat2(g, kind, w, h, look, lit)) return;
  g.strokeStyle = PLUM; g.lineWidth = OUT - 1; g.lineJoin = 'round'; g.lineCap = 'round';
  if (kind === 'sarik' || kind === 'sarik-big') {     // wrapped white turban around a red felt crown
    const big = kind === 'sarik-big', tw = w * (big ? 1.12 : .98), th = h * (big ? .66 : .46), y0 = -h * .4, cy = y0 - th * .42;
    g.fillStyle = '#c23a40'; g.beginPath(); g.ellipse(0, cy - th * .5, tw * .2, th * .26, 0, 0, 6.29); g.fill(); g.stroke();
    g.fillStyle = '#e25a56'; g.beginPath(); g.ellipse(lit * tw * .05, cy - th * .58, tw * .09, th * .09, 0, 0, 6.29); g.fill();
    const wrap = () => { g.beginPath(); g.ellipse(0, cy, tw / 2, th * .58, 0, 0, 6.29); };
    shaded(g, wrap, { cx: 0, cy, w: tw, h: th * 1.16 }, '#ffffff', look.hatShade || '#cfc8dc', { lit, blur: 16, push: .11, lift: .1 });
    g.save(); wrap(); g.clip();
    g.strokeStyle = '#6f6488'; g.lineWidth = 4.2;                             // the cloth is wound from both sides and crosses at the front (thin dark lines: drawn, not shaded)
    const n = big ? 4 : 3;
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
      const yy = cy + th * (.52 - k * (big ? .27 : .34));
      g.beginPath(); g.moveTo(s * tw * .56, yy - th * .34); g.quadraticCurveTo(s * tw * .3, yy - th * .3, s * tw * .03 * (k % 2 ? 1 : -1), yy); g.stroke();
    }
    g.restore();
    g.strokeStyle = PLUM; g.lineWidth = OUT - 1; wrap(); g.stroke();
  } else if (kind === 'kulah') {                       // short felt cap of a builder
    const col = look.hatColor || '#8a5a3a';
    const cap = () => { g.beginPath(); g.moveTo(-w * .44, -h * .4); g.quadraticCurveTo(-w * .4, -h * .92, 0, -h * .94); g.quadraticCurveTo(w * .4, -h * .92, w * .44, -h * .4); g.closePath(); };
    shaded(g, cap, { cx: 0, cy: -h * .67, w: w * .88, h: h * .54 }, shade(col, 1.12), shade(col, .7), { lit, blur: 12, push: .14, lift: .12 });
    g.strokeStyle = PLUM; cap(); g.stroke();
    g.fillStyle = shade(col, .62); g.beginPath(); g.roundRect(-w * .48, -h * .47, w * .96, h * .11, 12); g.fill(); g.stroke();
    g.strokeStyle = shade(col, 1.35); g.lineWidth = 3; g.setLineDash([9, 9]); g.beginPath(); g.moveTo(-w * .42, -h * .415); g.lineTo(w * .42, -h * .415); g.stroke(); g.setLineDash([]);
  } else if (kind === 'cook') {                        // a toque: puffy top, straight band
    const o = -h * .1;
    const puff = () => { g.beginPath(); g.moveTo(-w * .3, o - h * .5); g.bezierCurveTo(-w * .62, o - h * .62, -w * .46, o - h * 1.12, -w * .12, o - h * .98);
      g.bezierCurveTo(-w * .04, o - h * 1.2, w * .22, o - h * 1.18, w * .2, o - h * .98); g.bezierCurveTo(w * .5, o - h * 1.1, w * .6, o - h * .62, w * .3, o - h * .5); g.closePath(); };
    shaded(g, puff, { cx: 0, cy: o - h * .82, w: w * .96, h: h * .62 }, '#ffffff', '#d2ccdc', { lit, blur: 12, push: .12, lift: .1 });
    g.strokeStyle = PLUM; puff(); g.stroke();
    g.fillStyle = '#f6f3ee'; g.beginPath(); g.roundRect(-w * .33, o - h * .56, w * .66, h * .24, 10); g.fill(); g.stroke();
    g.strokeStyle = '#8f86a6'; g.lineWidth = 3.6; for (const x of [-.16, 0, .16]) { g.beginPath(); g.moveTo(w * x, o - h * .52); g.lineTo(w * x, o - h * .36); g.stroke(); }
  }
}

// ---------- face ----------
//   lid 0..1 how far the lid bar sits into the eye · lt lid tilt (rad, + = inner end down)
//   by brow height (× head h, from the face centre) · bt brow tilt (+ = inner end down) · bc how arched
const EXPR = {
  neutral:   { eye: 'lid', lid: .30, lt: 0,    by: -.27, bt: 0,    bc: .5,  mouth: 'flat' },
  smile:     { eye: 'lid', lid: .22, lt: -.03, by: -.29, bt: -.06, bc: .9,  mouth: 'smile' },
  smug:      { eye: 'lid', lid: .47, lt: -.03, by: -.26, bt: -.04, bc: .6,  mouth: 'smirk', browUp: 1 },
  focused:   { eye: 'lid', lid: .40, lt: .10,  by: -.21, bt: .17,  bc: .3,  mouth: 'flat' },
  angry:     { eye: 'lid', lid: .38, lt: .24,  by: -.18, bt: .38,  bc: .2,  mouth: 'frown' },
  proud:     { eye: 'lid', lid: .36, lt: -.05, by: -.3,  bt: -.1,  bc: .9,  mouth: 'smile' },
  surprised: { eye: 'round', r: .108, by: -.37, bt: -.06, bc: 1.3, mouth: 'o' },
  worried:   { eye: 'round', r: .09, by: -.33, bt: -.34, bc: .4,  mouth: 'wavy' },
  laugh:     { eye: 'arc',  by: -.3,  bt: -.12, bc: 1.0, mouth: 'grin' },
  grin:      { eye: 'oval', by: -.33, bt: -.08, bc: 1.0, mouth: 'grin' },
};
function face(g, w, h, f, L) {
  const E = EXPR[f.expr] || EXPR.neutral;
  const turn = clamp(f.look || 0, -1, 1), tv = clamp(f.lookY || 0, -1, 1);
  const fx = turn * w * .1, fy = tv * h * .045 + (L.hat ? h * .035 : 0);                              // the face slides on the head
  const gx = (f.gazeX ?? turn) * w * .014, gy = (f.gazeY ?? tv) * w * .012;  // and the pupils a little more
  const lw = w * .038, ey = fy - h * .045, bk = f.blink || 0, shut = bk > .75, half = bk > .25 && !shut;   // a blink: half, shut, shut, half
  if (L.eyeMask) {
    // Banka soyguncusu domino göz maskesi (göz delikleri beyaz, gözler ve kaşlar net görünür)
    g.save();
    g.fillStyle = typeof L.eyeMask === 'string' ? L.eyeMask : '#1c1a24';
    g.strokeStyle = PLUM; g.lineWidth = lw * .7;
    const mw = w * .44, mh = h * .14;
    g.beginPath();
    g.moveTo(fx - mw, ey - mh * .45);
    g.quadraticCurveTo(fx - mw * .45, ey - mh * 1.15, fx, ey - mh * .42);
    g.quadraticCurveTo(fx + mw * .45, ey - mh * 1.15, fx + mw, ey - mh * .45);
    g.quadraticCurveTo(fx + mw * 1.04, ey + mh * .85, fx + mw * .45, ey + mh * .82);
    g.quadraticCurveTo(fx, ey + mh * .28, fx - mw * .45, ey + mh * .82);
    g.quadraticCurveTo(fx - mw * 1.04, ey + mh * .85, fx - mw, ey - mh * .45);
    g.closePath();
    g.fill(); g.stroke();
    // Beyaz göz açıklıkları
    g.fillStyle = '#ffffff';
    for (const s of [-1, 1]) {
      const far = Math.max(0, s * turn), q = 1 - .2 * far;
      const ex = fx + s * w * (.14 - .02 * far);
      g.beginPath(); g.ellipse(ex, ey, w * .105 * q, h * .078, 0, 0, 6.29); g.fill();
    }
    g.restore();
  }
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = PLUM; g.fillStyle = PLUM;
  for (const s of [-1, 1]) {
    const far = Math.max(0, s * turn), q = 1 - .2 * far;                     // the eye he turns toward is squeezed
    const x = fx + s * w * (.14 - .02 * far);                               // eyes 0.28 head widths apart
    // brow: a tapered brush stroke
    const up = E.browUp && s === (turn < 0 ? -1 : 1) ? 1 : 0;
    const by = fy + h * (E.by - .06 * up) + (f.brow || 0) * h * -.04, bl = w * .09 * q, bt = E.bt * (up ? -.5 : 1);
    const xi = x - s * bl, xo = x + s * bl, yi = by + bt * bl * 1.1, yo = by - bt * bl * .5;
    const cxm = (xi + xo) / 2, cym = (yi + yo) / 2 - w * .024 * (E.bc + up * .8);
    const Q = t => [(1 - t) * (1 - t) * xi + 2 * t * (1 - t) * cxm + t * t * xo, (1 - t) * (1 - t) * yi + 2 * t * (1 - t) * cym + t * t * yo];
    g.strokeStyle = PLUM; g.lineWidth = lw * .75; g.beginPath(); g.moveTo(xi, yi); g.quadraticCurveTo(cxm, cym, xo, yo); g.stroke();
    g.lineWidth = lw * 1.3; g.beginPath(); for (let k = 0; k <= 6; k++) { const p = Q(.12 + k * .11); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
    // eye
    if (shut || E.eye === 'lid') {
      const lid = clamp((E.lid == null ? .3 : E.lid) + (f.lid || 0) + (half ? .38 : 0), 0, .95);
      const rx = w * .066 * q, ry = w * (.125 - .1 * lid), hl = w * .086 * q;      // the lid line is wider than the disc
      g.save(); g.translate(x, ey - w * .03); g.rotate(-s * (E.lt || 0));
      if (shut) { g.lineWidth = lw; g.beginPath(); g.moveTo(-hl, w * .03); g.quadraticCurveTo(0, w * .055, hl, w * .03); g.stroke(); }
      else {
        g.save(); g.beginPath(); g.rect(-rx * 3, 0, rx * 6, ry * 3); g.clip();
        g.beginPath(); g.ellipse(gx * q * 1.4, gy * .5, rx, ry, 0, 0, 6.29); g.fill(); g.restore();   // the lower half of a disc
        g.lineWidth = lw; g.beginPath(); g.moveTo(-hl, 0); g.lineTo(hl, 0); g.stroke();
      }
      if (L.lashes) {                                                        // long lashes sweep up and out from the outer corner
        g.strokeStyle = PLUM; g.lineWidth = lw * .55; g.lineCap = 'round';
        for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(s * (hl - 2 - k * 2), -1 - k); g.quadraticCurveTo(s * (hl + 7 + k * 3), -7 - k * 6, s * (hl + 11 + k * 3), -15 - k * 8); g.stroke(); }
      }
      g.restore();
    } else if (E.eye === 'round') {                                           // wide open: two white discs that touch
      const r = w * E.r * (1 - .1 * far), xr = fx + s * r * .98 + turn * w * .01;
      g.fillStyle = '#ffffff'; g.lineWidth = lw * .8; g.beginPath(); g.arc(xr, ey, r, 0, 6.29); g.fill(); g.stroke();
      g.fillStyle = PLUM; g.beginPath(); g.arc(xr + gx * 1.8, ey + gy * 1.8 + w * .004, w * .03, 0, 6.29); g.fill();
    } else if (E.eye === 'arc') {                                             // squeezed shut by a laugh
      g.lineWidth = lw; g.beginPath(); g.moveTo(x - w * .062 * q, ey + w * .014); g.quadraticCurveTo(x, ey - w * .07, x + w * .062 * q, ey + w * .014); g.stroke();
    } else {                                                                  // tall open ovals
      g.beginPath(); g.ellipse(x + gx, ey + gy, w * .046 * q, w * .074, 0, 0, 6.29); g.fill();
    }
  }
  // mouth
  if (L.blush) { g.save(); g.fillStyle = 'rgba(232,118,128,.34)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * w * .27, fy + h * .1, w * .06, w * .036, 0, 0, 6.29); g.fill(); } g.restore(); }
  const mx = fx + turn * w * .03, my = fy + h * .2, m = clamp(f.mouth || 0, 0, 1), sg = turn < 0 ? -1 : 1;
  g.strokeStyle = PLUM; g.lineWidth = lw * .95;
  const kind = E.mouth;
  if (kind === 'grin') {
    const k = .55 + .45 * Math.max(m, f.expr === 'laugh' ? .5 : .3), mw = w * .135, mh = w * .13 * k;
    const shp = () => { g.beginPath(); g.moveTo(mx - mw, my - w * .03); g.lineTo(mx + mw, my - w * .03); g.quadraticCurveTo(mx + mw * .92, my + mh, mx, my + mh); g.quadraticCurveTo(mx - mw * .92, my + mh, mx - mw, my - w * .03); g.closePath(); };
    shp(); g.fillStyle = '#5a1f2e'; g.fill();
    g.save(); shp(); g.clip();
    g.fillStyle = '#e06a74'; g.beginPath(); g.ellipse(mx, my + mh * 1.05, mw * .6, mh * .5, 0, 0, 6.29); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(mx - mw, my - w * .04, mw * 2, w * .058);
    g.lineWidth = lw * .45; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(mx + i * mw * .36, my - w * .04); g.lineTo(mx + i * mw * .36, my + w * .018); g.stroke(); }
    g.beginPath(); g.moveTo(mx - mw, my + w * .018); g.lineTo(mx + mw, my + w * .018); g.stroke();
    g.restore(); g.lineWidth = lw * .95; shp(); g.stroke();
  } else if (m > .08 || kind === 'o') {
    const k = kind === 'o' ? Math.max(.75, m) : m;
    g.fillStyle = '#5a1f2e';
    g.beginPath(); g.ellipse(mx, my + w * .012, w * (.04 + k * .022), w * (.016 + k * .05), 0, 0, 6.29); g.fill(); g.stroke();
    if (k > .45) { g.save(); g.clip(); g.fillStyle = '#e06a74'; g.beginPath(); g.ellipse(mx, my + w * (.03 + k * .05), w * .045, w * .034, 0, 0, 6.29); g.fill(); g.restore(); }
  } else {
    g.beginPath();
    if (kind === 'smile') { g.moveTo(mx - w * .075, my - w * .012); g.quadraticCurveTo(mx, my + w * .06, mx + w * .075, my - w * .012); }
    else if (kind === 'smirk') { g.moveTo(mx - sg * w * .035, my + w * .012); g.quadraticCurveTo(mx + sg * w * .04, my + w * .05, mx + sg * w * .088, my - w * .028);
      g.moveTo(mx + sg * w * .075, my - w * .046); g.lineTo(mx + sg * w * .104, my - w * .012); }
    else if (kind === 'frown') { g.moveTo(mx - w * .058, my + w * .022); g.quadraticCurveTo(mx, my - w * .036, mx + w * .058, my + w * .022); }
    else if (kind === 'wavy') { g.moveTo(mx - w * .062, my); g.quadraticCurveTo(mx - w * .03, my - w * .034, mx, my); g.quadraticCurveTo(mx + w * .03, my + w * .034, mx + w * .062, my); }
    else { g.moveTo(mx - sg * w * .052, my + w * .01); g.quadraticCurveTo(mx - sg * w * .01, my - w * .022, mx + sg * w * .052, my + w * .002); }
    g.stroke();
  }
  if (L.glasses) {
    const gCol = typeof L.glasses === 'string' ? L.glasses : '#2a222c';
    const r = w * .128, gy0 = ey + w * .01;
    g.save(); g.strokeStyle = gCol; g.lineWidth = lw * 1.1;
    g.fillStyle = 'rgba(210, 232, 255, 0.16)';
    for (const s of [-1, 1]) {
      const far = Math.max(0, s * turn), q = 1 - .18 * far;
      const gx0 = fx + s * w * (.145 - .02 * far);
      g.beginPath(); g.roundRect(gx0 - r * q, gy0 - r * .76, r * 2 * q, r * 1.48, r * .42); g.fill(); g.stroke();
    }
    g.beginPath(); g.moveTo(fx - w * .025, gy0 - r * .1); g.lineTo(fx + w * .025, gy0 - r * .1); g.stroke();
    g.restore();
  }
  if (L.mustache) {                                                           // two lobes that sweep out and curl up
    const col = L.mustache === true ? (L.hair || '#2e2026') : L.mustache, y = my - h * .085;
    g.fillStyle = col; g.strokeStyle = PLUM; g.lineWidth = lw * .5;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(mx, y - w * .014);
      g.bezierCurveTo(mx + s * w * .06, y - w * .05, mx + s * w * .13, y - w * .02, mx + s * w * .158, y - w * .046);
      g.bezierCurveTo(mx + s * w * .15, y + w * .034, mx + s * w * .06, y + w * .042, mx, y + w * .016);
      g.closePath(); g.fill(); g.stroke();
    }
  }
  if (f.partyBlow > 0.02) {
    drawPartyBlower(g, mx, my + 2, f.blowDir ?? (turn < 0 ? -1 : 1), clamp(f.partyBlow, 0, 1), f.blowColor || '#e23a4a');
  }
}

// Yılbaşı parti düdüğü / kaynana dili üfleme animasyonu (hem yan karakterler hem yılbaşı özel maskotu için!)
function drawPartyBlower(g, mx, my, dir, blow, col = '#e23a4a') {
  const s = dir < 0 ? -1 : 1;
  const len = 36 + blow * 112;
  const vib = blow > 0.55 ? Math.sin(blow * 42) * 5.5 : 0;
  g.save();
  g.translate(mx, my);
  g.rotate(s * (-0.16 + vib * 0.008));
  g.lineCap = 'round'; g.lineJoin = 'round';
  // Ağızlık (plastik uç)
  g.fillStyle = '#fff5d6'; g.strokeStyle = PLUM; g.lineWidth = 5;
  g.beginPath(); g.roundRect(s > 0 ? -4 : -26, -7, 30, 14, 5); g.fill(); g.stroke();
  // Açılan çizgili kâğıt boru
  const x0 = s * 22, x1 = s * (22 + len);
  g.fillStyle = col; g.strokeStyle = PLUM; g.lineWidth = 5.5;
  g.beginPath();
  g.moveTo(x0, -8);
  g.quadraticCurveTo((x0 + x1) * 0.5, -10 + vib, x1, -6 + vib);
  g.lineTo(x1, 6 + vib);
  g.quadraticCurveTo((x0 + x1) * 0.5, 10 + vib, x0, 8);
  g.closePath();
  g.fill();
  // Altın çizgiler
  g.save(); g.clip();
  g.fillStyle = '#f8d24c';
  for (let k = 0; k < 7; k++) {
    const sx = x0 + s * (12 + k * 20);
    g.beginPath(); g.moveTo(sx, -16); g.lineTo(sx + s * 8, -16); g.lineTo(sx + s * 2, 16); g.lineTo(sx - s * 6, 16); g.closePath(); g.fill();
  }
  g.restore();
  g.stroke();
  // Sönükken sarılı rulo; üflenirken açılan renkli püskül + kıvılcım yıldızları
  if (blow < 0.72) {
    const rr = 14 * (1 - blow * 0.65);
    g.fillStyle = col; g.beginPath(); g.arc(x1, -rr * 0.5 + vib, rr, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#f8d24c'; g.lineWidth = 3; g.beginPath(); g.arc(x1, -rr * 0.5 + vib, rr * 0.52, 0, Math.PI * 1.4); g.stroke();
  } else {
    // Açılmış uçta kırmızı-altın püskül + ışıltılar
    for (let k = -2; k <= 2; k++) {
      g.strokeStyle = k % 2 === 0 ? '#ffd84c' : '#ff5a6e';
      g.lineWidth = 4.2;
      g.beginPath();
      g.moveTo(x1, vib);
      g.lineTo(x1 + s * (20 + Math.abs(k) * 3), vib + k * 8.5);
      g.stroke();
    }
    // Küçük parlayan üfleme yıldızları
    g.fillStyle = '#ffe878';
    for (const [ox, oy, r] of [[30, -22, 5.5], [40, 2, 4.5], [26, 20, 5]]) {
      g.beginPath(); g.arc(x1 + s * ox, vib + oy, r, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
// Global Sakal Çizimi: Çeneyi tamamen sarar (altta beyaz boşluk ASLA kalmaz), ağzı kesinlikle kapatmaz!
function beard(g, w, h, L, lit) {
  const col = L.beard;
  // Kısa sakal bile çenenin alt kenarını (0.50*h) tamamen örtmek için en az 0.56*h uzunluğunda olur.
  const rawLen = L.beardLen ?? 0.68;
  const bot = rawLen < 0.56 ? 0.56 + rawLen * 0.14 : rawLen;
  const mouthClearY = h * 0.34; // Ağız (0.14..0.28*h) daima tamamen açık kalır!
  const shp = () => {
    g.beginPath();
    // Sol favoriden başlayıp çeneyi tamamen sararak sağ favoriye çıkar
    g.moveTo(-w * 0.495, h * 0.02);
    g.bezierCurveTo(-w * 0.52, h * 0.38, -w * 0.34, h * (bot - 0.04), 0, h * bot);
    g.bezierCurveTo(w * 0.34, h * (bot - 0.04), w * 0.52, h * 0.38, w * 0.495, h * 0.02);
    // Üst iç sınır: yanaktan aşağı inip ağzın ALTINDAN geçer (ağzı asla kapatmaz!)
    g.bezierCurveTo(w * 0.41, h * 0.24, w * 0.24, mouthClearY, 0, mouthClearY);
    g.bezierCurveTo(-w * 0.24, mouthClearY, -w * 0.41, h * 0.24, -w * 0.495, h * 0.02);
    g.closePath();
  };
  shaded(g, shp, { cx: 0, cy: h * (0.28 + bot * 0.35), w: w * 1.06, h: h * (bot + 0.12) }, col, shade(col, 0.76), { lit, blur: 10, push: 0.12, lift: 0.06 });
  g.save(); shp(); g.clip();
  g.strokeStyle = shade(col, 0.68); g.lineWidth = 3.5; g.lineCap = 'round';
  const y0 = mouthClearY + h * 0.05, y1 = h * (bot - 0.06);
  if (y1 > y0 + 8) {
    for (const [x, a] of [[-0.26, 0.08], [-0.10, 0.03], [0.10, -0.03], [0.26, -0.08]]) {
      g.beginPath();
      g.moveTo(w * x, y0);
      g.quadraticCurveTo(w * (x + a * 0.5), (y0 + y1) * 0.5, w * (x * 0.84), y1);
      g.stroke();
    }
  }
  g.restore();
  g.strokeStyle = PLUM; g.lineWidth = 8.5; g.lineJoin = 'round'; shp(); g.stroke();
}

// ---------- mascot (MASTER-KURALLAR §4.2, §4.3, §4.4 — maskot-on-seffaf.png ile birebir) ----------
function mascotEggPath(g, cx, topY, botY, wMid, wLow, asym = 0) {
  const h = botY - topY;
  g.beginPath();
  g.moveTo(cx, topY);
  // Sağ taraf: sivrilen yumurta tepesinden dolgun ceket beline ve yuvarlak etek altına
  g.bezierCurveTo(
    cx + wMid * (.38 + asym * .06), topY + h * .01,
    cx + wMid * (.52 + asym * .05), topY + h * .28,
    cx + wLow * (.51 + asym * .04), topY + h * .58
  );
  g.bezierCurveTo(
    cx + wLow * (.53 + asym * .03), topY + h * .82,
    cx + wLow * .38, botY + 2,
    cx + wLow * .04, botY + 6
  );
  // Alt merkez: hafif ceket eteği kavisi
  g.quadraticCurveTo(cx, botY + 8, cx - wLow * .04, botY + 6);
  // Sol taraf: yuvarlak etek altından sivrilen yumurta tepesine
  g.bezierCurveTo(
    cx - wLow * .38, botY + 2,
    cx - wLow * (.53 - asym * .03), topY + h * .82,
    cx - wLow * (.51 - asym * .04), topY + h * .58
  );
  g.bezierCurveTo(
    cx - wMid * (.52 - asym * .05), topY + h * .28,
    cx - wMid * (.38 - asym * .06), topY + h * .01,
    cx, topY
  );
  g.closePath();
}

function drawMascotGlove(g, x, y, ang, thumbSide, L, scale = 1) {
  // MASTER-KURALLAR §4.3: basit, dışarıdan görülen beyaz eldiven (detaylı parmak animasyonu yok)
  // ang: kol ucundan dışarı bakan yön (radyan); thumbSide: 1 (üstte başparmak) veya -1 (altta başparmak)
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.scale(scale, thumbSide * scale);
  const inkW = 7.5;
  // Beyaz gömlek manşeti (bilek eksenine tam dik, kol ucuna kesintisiz oturur)
  g.fillStyle = L.shirt || '#ffffff';
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = inkW;
  g.lineJoin = 'round';
  g.beginPath();
  g.roundRect(-12, -24, 18, 48, 6);
  g.fill();
  g.stroke();
  // Basit beyaz eldiven (manşetten kesintisiz çıkan sade dış hat)
  const glovePath = () => {
    g.beginPath();
    g.moveTo(4, -20);
    // başparmak
    g.quadraticCurveTo(14, -40, 26, -39);
    g.quadraticCurveTo(35, -36, 31, -22);
    g.lineTo(25, -14);
    // parmak bloğu (sade yuvarlak uçlu)
    g.lineTo(54, -18);
    g.quadraticCurveTo(67, -18, 67, -6);
    g.quadraticCurveTo(67, 6, 60, 12);
    g.quadraticCurveTo(54, 21, 40, 22);
    g.lineTo(6, 21);
    g.quadraticCurveTo(2, 18, 4, 10);
    g.closePath();
  };
  glovePath();
  g.fillStyle = L.glove || '#ffffff';
  g.fill();
  // Hafif alt gölge (sabit, nötr)
  g.save();
  glovePath();
  g.clip();
  g.fillStyle = L.gloveShade || '#e3e0ea';
  g.fillRect(0, 10, 72, 18);
  g.restore();
  // Dış kontur + sade statik parmak ayrım çizgileri (animasyonsuz)
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = inkW;
  g.lineCap = 'round';
  glovePath();
  g.stroke();
  g.lineWidth = 4.4;
  g.beginPath();
  g.moveTo(34, -5); g.lineTo(58, -7);
  g.moveTo(34, 4);  g.lineTo(55, 3);
  g.moveTo(32, 13); g.lineTo(48, 13);
  g.stroke();
  g.restore();
}

function drawMascotArm(g, sx, sy, ex, ey, wx, wy, thumbSide, L, gloveAngOverride = null, gloveScale = 0.95) {
  // Lacivert takım ceketi kolu (kalın yumuşak tüp + gölge/kat vurgusu + koyu kontur) — kısa ve orantılı
  const sleeveW = 54;
  // Kol ucundaki gerçek teğet açı: manşet ve eldiven kolla %100 hizalı bağlanır
  const endAng = gloveAngOverride != null ? gloveAngOverride : Math.atan2(wy - ey, wx - ex);
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = sleeveW + 17;
  g.beginPath();
  g.moveTo(sx, sy);
  g.quadraticCurveTo(ex, ey, wx, wy);
  g.stroke();
  // Gölge alt katmanı
  g.strokeStyle = L.clothDark || '#3b466b';
  g.lineWidth = sleeveW;
  g.beginPath();
  g.moveTo(sx, sy);
  g.quadraticCurveTo(ex, ey, wx, wy);
  g.stroke();
  // Ana orta lacivert kumaş
  g.strokeStyle = L.cloth || '#586796';
  g.lineWidth = sleeveW - 11;
  g.beginPath();
  g.moveTo(sx, sy - 4);
  g.quadraticCurveTo(ex, ey - 5, wx, wy - 4);
  g.stroke();
  // Üst ince ışık/kıvrım vurgusu (kat detayı okunsun)
  g.strokeStyle = L.clothLight || '#6b7cb0';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(sx, sy - 14);
  g.quadraticCurveTo(ex, ey - 15, wx, wy - 12);
  g.stroke();
  // Dirsek kat çizgisi (gerçek bezier orta noktası üzerinde, kolun içinde)
  const mx = 0.25 * sx + 0.5 * ex + 0.25 * wx;
  const my = 0.25 * sy + 0.5 * ey + 0.25 * wy;
  const sgn = wx >= sx ? 1 : -1;
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = 4.5;
  g.beginPath();
  g.moveTo(mx - sgn * 3, my - 9);
  g.quadraticCurveTo(mx - sgn * 9, my, mx - sgn * 2, my + 8);
  g.stroke();
  g.restore();
  // Uçta beyaz manşet + beyaz eldiven (kol ekseninden kesintisiz çıkar)
  drawMascotGlove(g, wx, wy, endAng, thumbSide, L, gloveScale);
  return [wx, wy, endAng];
}

function drawMascotFace(g, cx, cy, hw, hh, p, L) {
  const expr = p.expr || 'neutral';
  const E = EXPR[expr] || EXPR.neutral;
  const turn = clamp(p.look ?? 0.22, -0.7, 0.7);
  const tv = clamp(p.lookY || 0, -0.6, 0.6);
  const fx = cx + turn * hw * 0.14;
  const fy = cy + tv * hh * 0.04;
  const gx = (p.gazeX ?? turn) * hw * 0.015;
  const gy = (p.gazeY ?? tv) * hw * 0.01;
  const lw = 8.2;
  const ey = fy - hh * 0.06;
  const bk = p.blink || 0;
  const shut = bk > 0.75;
  const half = bk > 0.25 && !shut;

  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = MASCOT_INK;
  g.fillStyle = MASCOT_INK;

  // Gözler ve kaşlar (referans: kendinden emin, hafif şüpheci kaşlar + yatay/hafif eğik göz kapakları)
  const isDefaultConfident = expr === 'neutral' || expr === 'smug' || expr === 'proud' || expr === 'smile';
  for (const s of [-1, 1]) {
    const far = Math.max(0, s * turn);
    const q = 1 - 0.16 * far;
    const x = fx + s * hw * (0.145 - 0.016 * far);

    // Kaş: referanstaki gibi kalın, kavisli, kendinden emin (sağ kaş hafif yüksek)
    const up = (E.browUp || isDefaultConfident) && s === (turn < 0 ? -1 : 1) ? 0.55 : 0;
    const by = fy + hh * ((isDefaultConfident ? -0.225 : E.by) - 0.035 * up) + (p.brow || 0) * hh * -0.035;
    const bl = hw * 0.082 * q;
    const bt = isDefaultConfident ? -0.08 : E.bt * (up ? -0.4 : 1);
    const xi = x - s * bl, xo = x + s * bl;
    const yi = by + bt * bl, yo = by - bt * bl * 0.5;
    const cxm = (xi + xo) / 2, cym = (yi + yo) / 2 - hw * 0.028 * (isDefaultConfident ? 0.95 : E.bc);
    g.strokeStyle = MASCOT_INK;
    g.lineWidth = lw * 1.15;
    g.beginPath();
    g.moveTo(xi, yi);
    g.quadraticCurveTo(cxm, cym, xo, yo);
    g.stroke();

    // Göz: MASKOTUN KENDİ GÖZ ŞEKLİ TÜM İFADELERDE KORUNUR (pörtlek beyaz daire göz yasak!)
    if (shut || E.eye === 'lid' || E.eye === 'round' || E.eye === 'oval') {
      const baseLid = isDefaultConfident
        ? 0.42
        : (E.eye === 'round' ? 0.08 : (E.eye === 'oval' ? 0.14 : (E.lid == null ? 0.34 : E.lid)));
      const lid = clamp(baseLid + (p.lid || 0) + (half ? 0.36 : 0), 0, 0.95);
      const wide = E.eye === 'round' ? 1.12 : 1.0;
      const rx = hw * 0.044 * q * wide;
      const ry = hw * (0.095 - 0.072 * lid) * wide;
      const hl = hw * 0.088 * q;
      const lidArch = E.eye === 'round' ? -10 : -4;
      const eyeLift = E.eye === 'round' ? -6 : 0;
      g.save();
      g.translate(x, ey + eyeLift);
      g.rotate(-s * (isDefaultConfident ? -0.06 : (E.lt || 0)));
      if (shut) {
        g.lineWidth = lw * 0.95;
        g.beginPath();
        g.moveTo(-hl, 4);
        g.quadraticCurveTo(0, 12, hl, 4);
        g.stroke();
      } else {
        g.save();
        g.beginPath();
        g.rect(-rx * 3, lidArch * 0.4, rx * 6, ry * 3 + 12);
        g.clip();
        g.fillStyle = MASCOT_INK;
        g.beginPath();
        g.ellipse(gx * q * 1.4, gy * 0.4 + 2 + (E.eye === 'round' ? 3 : 0), rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
        g.strokeStyle = MASCOT_INK;
        g.lineWidth = lw * 0.95;
        g.beginPath();
        g.moveTo(-hl, 0);
        g.quadraticCurveTo(0, lidArch, hl, 0);
        g.stroke();
      }
      g.restore();
    } else if (E.eye === 'arc') {
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(x - hw * 0.06 * q, ey + 6);
      g.quadraticCurveTo(x, ey - 18, x + hw * 0.06 * q, ey + 6);
      g.stroke();
    }
  }

  // Küçük kavisli burun (referanstaki belirgin detay!)
  const sg = turn < -0.05 ? -1 : 1;
  const nx = fx + sg * hw * 0.032;
  const ny = fy + hh * 0.035;
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = lw * 0.82;
  g.beginPath();
  g.moveTo(nx - sg * 2, ny - 13);
  g.quadraticCurveTo(nx + sg * 14, ny + 2, nx - sg * 6, ny + 9);
  g.stroke();

  // İnce, kıvrık uçlu bıyık (referansla birebir)
  const mx = fx + turn * hw * 0.025;
  const my = fy + hh * 0.175;
  const musY = my - hh * 0.072;
  g.fillStyle = L.mustache || '#241924';
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = 4.5;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(mx, musY - 4);
    g.bezierCurveTo(mx + s * hw * 0.055, musY - 22, mx + s * hw * 0.115, musY - 4, mx + s * hw * 0.155, musY - 14);
    g.bezierCurveTo(mx + s * hw * 0.145, musY + 12, mx + s * hw * 0.06, musY + 18, mx, musY + 6);
    g.closePath();
    g.fill();
    g.stroke();
  }

  // Ağız (referanstaki kendinden emin yarım gülümseme + konuşma dudak senkronu)
  const m = clamp(p.mouth || 0, 0, 1);
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = lw * 0.85;
  const kind = E.mouth;
  if (m > 0.08 || kind === 'o') {
    const k = kind === 'o' ? Math.max(0.7, m) : m;
    const mw = hw * (0.09 + k * 0.035);
    const mh = hw * (0.028 + k * 0.052);
    const mPath = () => {
      g.beginPath();
      g.moveTo(mx - mw, my - 4);
      g.quadraticCurveTo(mx, my + 2, mx + mw, my - 8);
      g.quadraticCurveTo(mx + mw * 0.72, my + mh * 1.4, mx, my + mh * 1.35);
      g.quadraticCurveTo(mx - mw * 0.78, my + mh * 1.3, mx - mw, my - 4);
      g.closePath();
    };
    mPath();
    g.fillStyle = '#4e1d2b';
    g.fill();
    g.save();
    mPath();
    g.clip();
    g.fillStyle = '#ffffff';
    g.fillRect(mx - mw, my - 10, mw * 2, 16);
    if (k > 0.45) {
      g.fillStyle = '#d96672';
      g.beginPath();
      g.ellipse(mx, my + mh * 1.25, mw * 0.55, mh * 0.5, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    mPath();
    g.stroke();
  } else if (kind === 'frown') {
    g.beginPath();
    g.moveTo(mx - hw * 0.07, my + 12);
    g.quadraticCurveTo(mx, my - 10, mx + hw * 0.07, my + 12);
    g.stroke();
  } else if (kind === 'wavy') {
    g.beginPath();
    g.moveTo(mx - hw * 0.075, my + 4);
    g.quadraticCurveTo(mx - hw * 0.035, my - 8, mx, my + 4);
    g.quadraticCurveTo(mx + hw * 0.035, my + 14, mx + hw * 0.075, my + 4);
    g.stroke();
  } else {
    // Referanstaki kendinden emin yarım gülümseme (beyaz diş şeridi + sol gamze + çene çizgisi)
    const mw = hw * 0.135;
    const smilePath = () => {
      g.beginPath();
      g.moveTo(mx - mw * 0.92, my - 2);
      g.quadraticCurveTo(mx + sg * 6, my + 10, mx + mw * 0.96, my - 12);
      g.quadraticCurveTo(mx + mw * 0.64, my + 32, mx - mw * 0.08, my + 28);
      g.quadraticCurveTo(mx - mw * 0.7, my + 24, mx - mw * 0.92, my - 2);
      g.closePath();
    };
    smilePath();
    g.fillStyle = '#ffffff';
    g.fill();
    smilePath();
    g.stroke();
    // Gamze çizgisi (gülümsemenin köşesinde)
    g.lineWidth = lw * 0.72;
    g.beginPath();
    g.moveTo(mx - sg * mw * 0.94, my - 12);
    g.quadraticCurveTo(mx - sg * mw * 1.06, my - 2, mx - sg * mw * 0.98, my + 8);
    g.stroke();
  }
  // Küçük çene çizgisi (referanstaki gibi)
  g.lineWidth = lw * 0.68;
  g.beginPath();
  g.moveTo(mx - 14, my + 42);
  g.quadraticCurveTo(mx + 2, my + 46, mx + 18, my + 38);
  g.stroke();

  // Yılbaşı özel parti düdüğü üfleme (sadece p.partyBlow > 0 iken)
  if (p.partyBlow > 0.02) {
    drawPartyBlower(g, mx + sg * 6, my + 6, p.blowDir ?? sg, clamp(p.partyBlow, 0, 1), '#d93244');
  }
}

function drawMascot(toon, g, L, p) {
  const cx = CW / 2;
  const bob = p.bob || 0;
  const turn = clamp(p.look ?? 0.22, -0.7, 0.7);
  const topY = 72 + bob;
  const botY = 638 + bob * 0.5;
  const wMid = L.headW || 368;
  const wLow = L.bodyW || 384;
  const suitY = topY + 286;                          // kafa / ceket omuz sınırı
  toon.headC = { y: topY + 150, rx: wMid / 2, ry: 150 };   // balon/etiket bağlantısı için kafa merkezi + yarıçap (tasarım alanı)
  const inkW = 10.5;

  // 1. Pantolon ve siyah klasik ayakkabılar (gövde arkasında)
  const legTop = botY - 26;
  const legBot = 924;
  const legOffset = turn * 14;
  const legs = [
    { x: cx - 50 + legOffset * 0.4, wTop: 68, wBot: 52, dir: -1 },
    { x: cx + 44 + legOffset * 0.4, wTop: 68, wBot: 52, dir: 1 },
  ];
  for (const lg of legs) {
    // Ayak animasyonu: p.legs = { L: [dx, lift], R: [dx, lift] } (ağırlık aktarma, adım, topuk kaldırma)
    const [odx, olift] = (p.legs && p.legs[lg.dir < 0 ? 'L' : 'R']) || [0, 0];
    // Siyah klasik ayakkabı
    g.save();
    const sx = lg.x + odx, sy = legBot - 4 - olift;
    const shoePath = () => {
      g.beginPath();
      if (lg.dir < 0) {
        g.moveTo(sx - 24, sy);
        g.lineTo(sx + 26, sy);
        g.lineTo(sx + 28, sy + 32);
        g.quadraticCurveTo(sx + 12, sy + 52, sx - 28, sy + 64);
        g.quadraticCurveTo(sx - 66, sy + 72, sx - 74, sy + 56);
        g.quadraticCurveTo(sx - 76, sy + 42, sx - 42, sy + 20);
        g.closePath();
      } else {
        g.moveTo(sx - 26, sy);
        g.lineTo(sx + 24, sy);
        g.lineTo(sx + 46, sy + 22);
        g.quadraticCurveTo(sx + 88, sy + 36, sx + 88, sy + 50);
        g.quadraticCurveTo(sx + 86, sy + 62, sx + 40, sy + 58);
        g.lineTo(sx - 2, sy + 48);
        g.lineTo(sx - 2, sy + 54);
        g.lineTo(sx - 28, sy + 50);
        g.closePath();
      }
    };
    shoePath();
    g.fillStyle = L.shoe || '#1c2030';
    g.fill();
    g.save(); shoePath(); g.clip();
    g.fillStyle = L.shoeHighlight || '#2b3248';
    g.beginPath();
    g.ellipse(sx + lg.dir * 16, sy + 26, 26, 12, lg.dir * 0.35, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.strokeStyle = MASCOT_INK;
    g.lineWidth = inkW;
    g.lineJoin = 'round';
    shoePath();
    g.stroke();
    g.restore();

    // Lacivert takım pantolonu
    const pantPath = () => {
      g.beginPath();
      g.moveTo(lg.x - lg.wTop / 2, legTop);
      g.lineTo(lg.x + lg.wTop / 2, legTop);
      g.lineTo(lg.x + odx + lg.wBot / 2, legBot - olift);
      g.quadraticCurveTo(lg.x + odx, legBot + 8 - olift, lg.x + odx - lg.wBot / 2, legBot - olift);
      g.closePath();
    };
    pantPath();
    g.fillStyle = L.cloth || '#252d47';
    g.fill();
    g.save(); pantPath(); g.clip();
    g.fillStyle = L.clothDark || '#1a2035';
    g.fillRect(lg.x - lg.wTop / 2, legTop, lg.wTop * 0.42, legBot - legTop + 12);
    g.restore();
    g.strokeStyle = MASCOT_INK;
    g.lineWidth = inkW;
    g.lineJoin = 'round';
    pantPath();
    g.stroke();
  }
  // Pantolon üst birleşim gölgesi
  g.fillStyle = L.clothDark || '#1a2035';
  g.fillRect(cx - 82, legTop - 6, 164, 34);

  // 2. Tek parça yumurta kafa + lacivert takım ceketi gövdesi
  const eggPath = () => mascotEggPath(g, cx, topY, botY, wMid, wLow, turn * 0.2);

  // Önce tüm yumurtayı saf beyaz doldur
  eggPath();
  g.fillStyle = '#ffffff';
  g.fill();

  g.save();
  eggPath();
  g.clip();

  // Sol kenar kafa cel-gölgesi (referanstaki net serin gri-lavanta hilal, parıltı yok)
  g.fillStyle = L.shade || '#c6bfce';
  g.beginPath();
  g.moveTo(cx - 240, topY - 10);
  g.lineTo(cx - 240, suitY + 20);
  g.lineTo(cx - 134, suitY + 20);
  g.quadraticCurveTo(cx - 150, topY + 135, cx - 50, topY + 2);
  g.closePath();
  g.fill();

  // Sağ kenar çok ince sabit sıcak kenar vurgusu (referanstaki gibi ince, HDR/bloom yok)
  g.fillStyle = '#f8edde';
  g.beginPath();
  g.moveTo(cx + 240, topY - 10);
  g.lineTo(cx + 240, suitY + 20);
  g.lineTo(cx + 166, suitY + 20);
  g.quadraticCurveTo(cx + 144, topY + 120, cx + 26, topY + 6);
  g.closePath();
  g.fill();

  // Ceket gövdesi (alt yarı)
  const vX = cx + turn * 26;
  const vY = suitY + 148;
  g.fillStyle = L.cloth || '#252d47';
  g.beginPath();
  g.moveTo(cx - 240, suitY - 18);
  g.quadraticCurveTo(cx, suitY + 32, cx + 240, suitY - 18);
  g.lineTo(cx + 240, botY + 30);
  g.lineTo(cx - 240, botY + 30);
  g.closePath();
  g.fill();

  // Ceket sol gölge (derinlik için)
  g.fillStyle = L.clothDark || '#1a2035';
  g.beginPath();
  g.moveTo(cx - 240, suitY - 18);
  g.lineTo(cx - 88, suitY + 12);
  g.quadraticCurveTo(cx - 105, botY - 80, cx - 40, botY + 30);
  g.lineTo(cx - 240, botY + 30);
  g.closePath();
  g.fill();

  // Beyaz gömlek V-yaka
  g.fillStyle = L.shirt || '#ffffff';
  g.beginPath();
  g.moveTo(vX - 96, suitY + 6);
  g.quadraticCurveTo(vX, suitY + 30, vX + 92, suitY - 2);
  g.lineTo(vX + 24, vY + 14);
  g.lineTo(vX - 18, vY + 14);
  g.closePath();
  g.fill();

  // Gömlek yakaları (iki beyaz üçgen)
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = 6.5;
  g.lineJoin = 'round';
  g.fillStyle = L.shirt || '#ffffff';
  // Sol gömlek yakası
  g.beginPath();
  g.moveTo(vX - 78, suitY + 14);
  g.lineTo(vX - 10, suitY + 26);
  g.lineTo(vX - 30, suitY + 72);
  g.closePath();
  g.fill(); g.stroke();
  // Sağ gömlek yakası
  g.beginPath();
  g.moveTo(vX + 74, suitY + 4);
  g.lineTo(vX + 12, suitY + 24);
  g.lineTo(vX + 34, suitY + 66);
  g.closePath();
  g.fill(); g.stroke();

  // Lacivert kravat (V-yaka ortasında) — Yılbaşı özel sürümde kırmızı-altın yılbaşı kravatı!
  g.fillStyle = L.newYearSpecial ? '#c92e3e' : (L.tie || '#1c233a');
  g.beginPath();
  g.moveTo(vX - 10, suitY + 26);
  g.lineTo(vX + 14, suitY + 24);
  g.lineTo(vX + 24, vY + 6);
  g.lineTo(vX + 4, vY + 22);
  g.lineTo(vX - 18, vY + 4);
  g.closePath();
  g.fill();
  if (L.newYearSpecial) {
    // Altın çapraz yılbaşı şeritleri (kravat içinde)
    g.save(); g.clip();
    g.strokeStyle = '#f8d258'; g.lineWidth = 6;
    for (let k = 0; k < 5; k++) {
      g.beginPath(); g.moveTo(vX - 28, suitY + 42 + k * 28); g.lineTo(vX + 34, suitY + 22 + k * 28); g.stroke();
    }
    g.restore();
  }
  g.stroke();

  // Ceket yakaları (lapels — çentikli takım ceketi yakası)
  g.fillStyle = L.lapel || '#3d4c76';
  g.lineWidth = 7.5;
  // Sol yaka
  g.beginPath();
  g.moveTo(vX - 102, suitY + 4);
  g.lineTo(vX - 114, suitY + 56);
  g.lineTo(vX - 88, suitY + 62);
  g.lineTo(vX - 102, suitY + 86);
  g.lineTo(vX + 6, vY + 18);
  g.lineTo(vX - 66, suitY + 20);
  g.closePath();
  g.fill(); g.stroke();
  // Sağ yaka
  g.beginPath();
  g.moveTo(vX + 94, suitY - 4);
  g.lineTo(vX + 104, suitY + 44);
  g.lineTo(vX + 82, suitY + 52);
  g.lineTo(vX + 94, suitY + 74);
  g.lineTo(vX + 6, vY + 18);
  g.lineTo(vX + 62, suitY + 12);
  g.closePath();
  g.fill(); g.stroke();

  if (L.newYearSpecial) {
    // Yılbaşı özel altın mendil + çobanpüskülü yaka rozeti
    g.fillStyle = '#f6cc4c'; g.strokeStyle = MASCOT_INK; g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(vX + 54, suitY + 132);
    g.lineTo(vX + 74, suitY + 104);
    g.lineTo(vX + 92, suitY + 114);
    g.lineTo(vX + 104, suitY + 134);
    g.closePath(); g.fill(); g.stroke();
    // Çobanpüskülü (holly) yaprak + kırmızı meyve sol yakada
    const hx = vX - 82, hy = suitY + 68;
    g.fillStyle = '#2c9a58'; g.strokeStyle = MASCOT_INK; g.lineWidth = 4;
    g.beginPath(); g.ellipse(hx - 14, hy - 6, 16, 8, -0.5, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(hx + 12, hy + 4, 15, 8, 0.45, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#e03442';
    g.beginPath(); g.arc(hx - 2, hy + 2, 7, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(hx + 7, hy - 5, 6.5, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // Ceket ön dikişi ve 2 siyah düğme
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = 6.5;
  g.beginPath();
  g.moveTo(vX + 6, vY + 18);
  g.quadraticCurveTo(vX + 8, botY - 56, vX - 2, botY + 12);
  g.stroke();
  g.fillStyle = MASCOT_INK;
  g.beginPath(); g.arc(vX + 24, vY + 48, 7.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(vX + 20, vY + 90, 7.5, 0, Math.PI * 2); g.fill();

  // Kafa / ceket ayırım çizgisi (boyun/omuz hattı)
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(cx - 210, suitY - 12);
  g.quadraticCurveTo(cx, suitY + 34, cx + 210, suitY - 12);
  g.stroke();

  g.restore();

  // Yumurta + ceket tek parça kalın dış kontur
  g.strokeStyle = MASCOT_INK;
  g.lineWidth = inkW + 1.5;
  g.lineJoin = 'round';
  eggPath();
  g.stroke();

  // 2.5 Yılbaşı Özel Noel Baba Şapkası (kaşların üstünde, yüz çiziminden önce ki kaşlar ASLA kapanmasın!)
  if (L.newYearSpecial) {
    g.save();
    g.translate(cx, topY + 20);
    g.rotate(turn * 0.08);
    // Kırmızı keçe gövde (sağa kıvrık, yumuşak gölgeli)
    const capPath = () => {
      g.beginPath();
      g.moveTo(-136, 26);
      g.bezierCurveTo(-116, -124, 58, -148, 166, -18);
      g.quadraticCurveTo(106, -34, 128, 22);
      g.closePath();
    };
    shaded(g, capPath, { cx: 12, cy: -52, w: 310, h: 175 }, '#d82e40', '#961a28', { lit: -1, blur: 12, push: 0.14, lift: 0.10 });
    // İnce altın süs şeridi
    g.save(); capPath(); g.clip();
    g.fillStyle = '#f6cc4c';
    g.fillRect(-150, 2, 330, 14);
    g.restore();
    g.strokeStyle = MASCOT_INK; g.lineWidth = inkW; g.lineJoin = 'round';
    capPath(); g.stroke();
    // Beyaz peluş ponpon (sağ uçta)
    const pom = () => { g.beginPath(); g.arc(172, -12, 34, 0, Math.PI * 2); };
    shaded(g, pom, { cx: 172, cy: -12, w: 72, h: 72 }, '#ffffff', '#dad4e8', { lit: -1, blur: 8, push: 0.12, lift: 0.12 });
    g.strokeStyle = MASCOT_INK; g.lineWidth = inkW - 1; pom(); g.stroke();
    // Beyaz peluş kenar şeridi (kaşların belirgin şekilde üstünde!)
    const trim = () => { g.beginPath(); g.roundRect(-150, 8, 294, 42, 22); };
    shaded(g, trim, { cx: -3, cy: 29, w: 300, h: 46 }, '#ffffff', '#dcd6e8', { lit: -1, blur: 8, push: 0.10, lift: 0.10 });
    g.strokeStyle = MASCOT_INK; g.lineWidth = inkW; trim(); g.stroke();
    // Peluş şerit üzerinde parlak altın yılbaşı yıldızı
    const sx = -96, sy = 29;
    g.fillStyle = '#ffda58'; g.strokeStyle = MASCOT_INK; g.lineWidth = 4;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? 15 : 7;
      i ? g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr) : g.moveTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
    }
    g.closePath(); g.fill(); g.stroke();
    g.restore();
  }

  // 3. Yüz (yumurta kafanın üst yarısında, referansla birebir)
  drawMascotFace(g, cx, topY + 168, wMid, 310, p, L);

  // 4. Kollar ve beyaz eldivenler (Bölüm 4.3 El/Kol Kilidi — 5+ belirgin kilitli poz)
  const pose = ARM_LOCK.poses.includes(p.pose) ? p.pose : 'chest';
  const shY = suitY + 52;
  const shL = [cx - 178, shY];
  const shR = [cx + 178, shY];
  const gest = clamp(p.gesture || 0, -1, 1);         // anlatımda çok hafif kontrollü jest (±6 birim)
  let hL, hR;

  if (p.joint) {
    // EKLEM ANİMASYONU (§4.6): omuz/dirsek açılarıyla ileri kinematik — kol uzunluğu kilitli, eldiven başparmağı HER ZAMAN üstte/doğal yönde
    const fk = (S, side, a) => {
      const l1 = 104, l2 = 96, a1 = a[0], aa = a[0] + a[1];
      const E = [S[0] + Math.sin(a1 * D2R) * l1 * side, S[1] + Math.cos(a1 * D2R) * l1];
      const Wr = [E[0] + Math.sin(aa * D2R) * l2 * side, E[1] + Math.cos(aa * D2R) * l2];
      const Q = [2 * E[0] - (S[0] + Wr[0]) / 2, 2 * E[1] - (S[1] + Wr[1]) / 2];
      const endAng = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]);
      // Başparmak (-Y lokal) her zaman yukarı/içe baksın diye cos(endAng) işaretine göre anatomik yön
      const th = Math.cos(endAng) >= 0 ? 1 : -1;
      return drawMascotArm(g, S[0], S[1], Q[0], Q[1], Wr[0], Wr[1], th, L, endAng, 0.93);
    };
    hL = fk(shL, -1, p.joint.L);
    hR = fk(shR, 1, p.joint.R);
  } else if (pose === 'chest') {
    // Referans pozu: eller göğüste (biri hafif altta, biri yakaya yakın)
    hL = drawMascotArm(g, shL[0], shL[1], cx - 220, shY + 148, cx - 56, shY + 98 + gest * 5, 1, L, null, 0.94);
    hR = drawMascotArm(g, shR[0], shR[1], cx + 218, shY + 132, cx + 104, shY + 54 - gest * 5, -1, L, null, 0.94);
  } else if (pose === 'side') {
    // Eller vücut yanında rahat ve doğal (kol ekseniyle tam hizalı manşet + eldiven)
    hL = drawMascotArm(g, shL[0], shL[1], cx - 210, shY + 112, cx - 202, shY + 206 + gest * 4, -1, L, null, 0.90);
    hR = drawMascotArm(g, shR[0], shR[1], cx + 210, shY + 112, cx + 202, shY + 206 - gest * 4, 1, L, null, 0.90);
  } else if (pose === 'point') {
    // İşaret eden tek kol (yana açık, kameraya değil!); sol el vücut yanında
    hL = drawMascotArm(g, shL[0], shL[1], cx - 210, shY + 114, cx - 198, shY + 202, -1, L, null, 0.88);
    hR = drawMascotArm(g, shR[0], shR[1], cx + 228, shY + 72, cx + 286, shY + 20 - gest * 6, 1, L, null, 0.92);
  } else if (pose === 'explain') {
    // Açıklama pozu: iki el dirsekten YANA doğru açık (öne değil!), anlatıcı jesti
    const lift = clamp((p.mouth || 0) * 8 + gest * 5, -8, 12);
    hL = drawMascotArm(g, shL[0], shL[1], cx - 234, shY + 124, cx - 282, shY + 74 - lift, -1, L, null, 0.92);
    hR = drawMascotArm(g, shR[0], shR[1], cx + 234, shY + 124, cx + 282, shY + 74 - lift * 0.85, 1, L, null, 0.92);
  } else if (pose === 'react') {
    // Tepki pozu: sol el yakaya/göğüse yakın, sağ el şaşkın/şüpheci biçimde yana-yukarı açık
    hL = drawMascotArm(g, shL[0], shL[1], cx - 222, shY + 128, cx - 76, shY + 52 + gest * 4, 1, L, null, 0.94);
    hR = drawMascotArm(g, shR[0], shR[1], cx + 244, shY + 86, cx + 276, shY - 12 - gest * 6, 1, L, null, 0.94);
  } else {
    // 'pocket': eller cepte
    hL = drawMascotArm(g, shL[0], shL[1], cx - 222, shY + 112, cx - 134, shY + 166, 1, L, null, 0.78);
    hR = drawMascotArm(g, shR[0], shR[1], cx + 222, shY + 112, cx + 134, shY + 166, -1, L, null, 0.78);
  }

  toon.hands = { L: hL, R: hR };
  toon.shY = shY;
}

// ---------- one character card ----------
export class Toon {
  // look: { headW, headH, body:'coat'|'robe'|'sit'|'mascot', bodyW, cloth, clothDark, trim, sash, pattern, apron, buttons, collar,
  //         hat, hatColor, beard, beardLen, mustache, hair, height, neutralShadow, armLock }
  constructor(look, scene) {
    this.look = look;
    // Yan pay (MX): uzanan kol/eldiven tuval kenarında KESİLMEZ (MASTER §17 "eller kesilmez"). Çizim koordinatları değişmez.
    this.mx = look.body === 'mascot' ? 300 : 150;
    this.c = document.createElement('canvas'); this.c.width = (CW + 2 * this.mx) * RES; this.c.height = CH * RES; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const H = look.height || 1.72, px = H / (SOLE - 84);
    this.px = px;
    const geo = new THREE.PlaneGeometry((CW + 2 * this.mx) * px, CH * px); geo.translate(0, (CH / 2 - (CH - SOLE - TOP)) * px, 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: true, alphaTest: .02, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.layers.set(1);
    // MASTER-KURALLAR §4.4: Zemin gölgesi sabit, yumuşak ve nötr (mor parıltı / glow yok)
    const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d');
    const rgb = look.neutralShadow === false ? '34,20,44' : SHADOW_RULES.neutralColor;
    const gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.52, `rgba(${rgb},.72)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
    const sg = new THREE.PlaneGeometry(.76, .76); sg.rotateX(-Math.PI / 2);
    const sOp = look.neutralShadow === false ? .36 : SHADOW_RULES.opacity;
    this.shadow = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, opacity: sOp, depthWrite: false }));
    this.shadow.layers.set(1); this.shadow.renderOrder = -1;
    // The caster: the same drawing on an invisible card in the WORLD layer. It writes no colour and no depth; it only
    // exists in the shadow pass, so the key light throws the character's real silhouette on floors and walls.
    this.caster = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: .5, colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    this.caster.castShadow = true; this.caster.userData.shadowOnly = true;
    (scene.userData.shadowOnly ||= []).push(this.caster);
    scene.add(this.mesh); scene.add(this.shadow); scene.add(this.caster);
    this.key = '';
  }
  // pitch (radians) leans the whole card toward the camera from the soles: someone bending over a desk
  place(x, y, z, cam, tint = [1, 1, 1], scale = 1, pitch = 0, roll = 0, scaleY = 1) {
    this.mesh.position.set(x, y, z); this.mesh.scale.set(scale, scale * scaleY, scale);
    this.mesh.rotation.order = 'YXZ'; this.mesh.rotation.x = pitch; this.mesh.rotation.z = roll * D2R;   // roll = tipping over about the soles (degrees)
    this.mesh.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z);
    this.shadow.position.set(x, y + .012, z); this.shadow.scale.set(scale * .88, 1, scale * .52); this.shadow.rotation.y = this.mesh.rotation.y;
    this.mat.color.setRGB(...tint);
    this.caster.rotation.order = 'YXZ';
    this.caster.position.copy(this.mesh.position); this.caster.scale.copy(this.mesh.scale); this.caster.rotation.copy(this.mesh.rotation);
  }
  // Turn the shadow caster to face the key light (a Vector3 position, or a direction with isDir). A card seen edge-on
  // by the light would throw a sliver; facing the light it throws the whole silhouette.
  castFrom(light, isDir = false) {
    const m = this.mesh.position, dx = isDir ? -light.x : light.x - m.x, dz = isDir ? -light.z : light.z - m.z;
    this.caster.rotation.order = 'YXZ';
    this.caster.rotation.set(0, Math.atan2(dx, dz), this.mesh.rotation.z);
    const n = Math.hypot(dx, dz) || 1, sc = this.mesh.scale.x;               // the contact blob: an oval lying away from the light
    this.shadow.position.set(m.x - dx / n * .08 * sc, m.y + .012, m.z - dz / n * .08 * sc);
    this.shadow.rotation.y = Math.atan2(dx, dz); this.shadow.scale.set(sc * .84, 1, sc * .68);
  }
  hide() { this.mesh.visible = this.shadow.visible = this.caster.visible = false; }
  show() { this.mesh.visible = this.shadow.visible = this.caster.visible = true; }
  // world position of a design-space point (dx from the centre line, y from the top; soles at y = 1000)
  toWorld(dx, y, lift = .004) {
    const s = this.px * this.mesh.scale.x, ry = this.mesh.rotation.y, pt = this.mesh.rotation.x, m = this.mesh.position;
    const lx = dx * s, ly = (SOLE - y) * s, fwd = ly * Math.sin(pt) + lift;      // fwd = toward the camera
    return new THREE.Vector3(m.x + Math.cos(ry) * lx + Math.sin(ry) * fwd, m.y + ly * Math.cos(pt), m.z - Math.sin(ry) * lx + Math.cos(ry) * fwd);
  }
  shoulder(side) { return this.toWorld(side * (this.look.bodyW || 184) * .36, this.shY ?? 356); }
  hand(side, dx = 0, dy = 0) { const h = this.hands && this.hands[side < 0 ? 'L' : 'R']; return h ? this.toWorld(h[0] - CW / 2 + dx, h[1] + dy) : null; }
  // p: { mouth, blink, expr, look, lookY, gazeX, gazeY, lid, brow, lean, bob, tilt, pose, gesture, armL:[a,b], armR:[a,b], propL, propR, flip,
  //      sweat, soot, laughMarks,
  //      lit (-1 / 1: the side the key light is on), shade (hex of the head's shade), rim: { color, a, w } (lamp light on the lit edge),
  //      noArmL, noArmR (leave that arm out: it is drawn in 3D by an Arm3D so the hand can touch a 3D object) }
  draw(p = {}) {
    const key = JSON.stringify(p, (k, v) => typeof v === 'number' ? Math.round(v * 40) / 40 : v);
    if (key === this.key) return; this.key = key;
    const g = this.g, L = this.look;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(RES, 0, 0, RES, this.mx * RES, TOP * RES);
    const cx = CW / 2, lit = p.lit ?? -1;
    g.translate(cx, SOLE); if (p.flip) g.scale(-1, 1); g.rotate((p.lean || 0) * D2R); g.translate(-cx, -SOLE);
    if (L.body === 'mascot') {
      drawMascot(this, g, L, p);
      this.tex.needsUpdate = true;
      return;
    }
    const hw = L.headW || 276, hh = L.headH || 258;     // 3.5 heads tall
    const seated = !!p.seated;                           // Global oturma pozu: gövde koltuğa oturur, dizler öne bükülür!
    const bob = (p.bob || 0) + (seated ? 115 : 0);
    this.headC = { y: 200 + bob, rx: hw / 2, ry: hh / 2 };   // balon/etiket bağlantısı: gerçek kafa merkezi (oturunca aşağı iner)
    const sit = L.body === 'sit', dress = L.body === 'dress', tunic = L.body === 'tunic', robe = L.body === 'robe' || dress || sit;
    const bodyTop = 306 + bob;
    const bodyBot = seated
      ? (dress ? 830 : 756)
      : (sit ? 820 : robe ? 965 : 648 + bob * .5);
    const bw = L.bodyW || 184;
    // legs (ayakta yürüyüş/duruş VEYA seated=true için koltukta bükülmüş dizli oturma!)
    const lgs = p.legs || {}, legOf = s => lgs[s < 0 ? 'L' : 'R'] || [0, 0];
    if (seated) {
      // Koltukta gerçek oturma: dizler dışa/öne kıvrık, alt bacaklar aşağı inip ayakkabılar zemine basar!
      for (const s of [-1, 1]) {
        const [ldx, llift] = legOf(s);
        const hx = cx + s * 40, hy = bodyBot - 26;
        const kx = cx + s * 86, ky = bodyBot + 10;
        const fx = cx + s * 68 + ldx, fy = SOLE - 14 - llift;
        g.lineCap = 'round'; g.lineJoin = 'round';
        if (!dress) {
          const lp = () => {
            g.beginPath(); g.moveTo(hx, hy);
            g.quadraticCurveTo(kx + s * 10, hy - 4, kx, ky);
            g.lineTo(fx, fy);
          };
          if (L.hose) {
            g.strokeStyle = PLUM; g.lineWidth = 34; lp(); g.stroke();
            g.strokeStyle = L.hose; g.lineWidth = 24; lp(); g.stroke();
          } else {
            g.strokeStyle = PLUM; g.lineWidth = LIMB + 2; lp(); g.stroke();
          }
        } else {
          // Elbiseli oturan kadın: diz altından inen zarif bacak + ayakkabı
          const lp = () => { g.beginPath(); g.moveTo(cx + s * 54, bodyBot - 16); g.lineTo(fx, fy); };
          g.strokeStyle = PLUM; g.lineWidth = LIMB; lp(); g.stroke();
        }
        g.fillStyle = L.shoe || PLUM; g.strokeStyle = PLUM; g.lineWidth = 5;
        g.beginPath(); g.ellipse(fx + s * 14, fy + 2, 28, 13, 0, 0, 6.29); g.fill();
        if (L.shoe) g.stroke();
      }
    } else if (!robe) for (const s of [-1, 1]) {
      const [ldx, llift] = legOf(s), hx = cx + s * 36, hy = bodyBot - 20, fx = cx + s * 40 + ldx, fy = SOLE - 14 - llift;
      const kx = (hx + fx) / 2 + s * (4 + llift * .34), ky = (hy + fy) / 2 - llift * .12, qx = 2 * kx - (hx + fx) / 2, qy = 2 * ky - (hy + fy) / 2;
      g.lineCap = 'round';
      const lp = () => { g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(qx, qy, fx, fy); };
      if (L.hose) { g.strokeStyle = PLUM; g.lineWidth = 31; lp(); g.stroke(); g.strokeStyle = L.hose; g.lineWidth = 22; lp(); g.stroke(); }
      else { g.strokeStyle = PLUM; g.lineWidth = LIMB; lp(); g.stroke(); }
      g.fillStyle = L.shoe || PLUM; g.strokeStyle = PLUM; g.lineWidth = 5; g.beginPath(); g.ellipse(fx + s * 13, fy + 2, 27, 13, s * llift * .004, 0, 6.29); g.fill(); if (L.shoe) g.stroke();
    } else if (!sit) for (const s of [-1, 1]) {
      const [ldx, llift] = legOf(s);
      g.fillStyle = L.shoe || PLUM; g.strokeStyle = PLUM; g.lineWidth = 5; g.beginPath(); g.ellipse(cx + s * 50 + ldx, SOLE - 12 - llift, 30, 14, 0, 0, 6.29); g.fill(); if (L.shoe) g.stroke();
    }
    // body: a pill (coat) or a bell (robe / dress); seated modunda etek/kalça hafif yayılır
    const tw = bw * (robe ? .8 : .86), bwid = sit ? bw * 1.85 : (seated && dress) ? bw * 1.48 : robe ? bw * 1.3 : bw;
    const skx = (p.skirt || 0) * 16, hmL = robe && !sit ? legOf(-1)[1] * .5 : 0, hmR = robe && !sit ? legOf(1)[1] * .5 : 0;
    const bodyPath = () => {
      g.beginPath();
      g.moveTo(cx - tw / 2, bodyTop + 26);
      g.quadraticCurveTo(cx - tw / 2, bodyTop - 8, cx, bodyTop - 8); g.quadraticCurveTo(cx + tw / 2, bodyTop - 8, cx + tw / 2, bodyTop + 26);
      g.bezierCurveTo(cx + bwid / 2, bodyTop + 130, cx + bwid / 2 + 4 + skx * .6, bodyBot - 54, cx + bwid / 2 - 12 + skx, bodyBot - 10 - hmR);
      g.quadraticCurveTo(cx + skx, bodyBot + 14, cx - bwid / 2 + 12 + skx, bodyBot - 10 - hmL);
      g.bezierCurveTo(cx - bwid / 2 - 4 + skx * .6, bodyBot - 54, cx - bwid / 2, bodyTop + 130, cx - tw / 2, bodyTop + 26);
      g.closePath();
    };
    const bb = { cx, cy: (bodyTop + bodyBot) / 2, w: bwid * 1.02, h: bodyBot - bodyTop };
    const cloth = L.cloth || '#2f7a6a';
    under(g, bodyPath, lit, .8);
    shaded(g, bodyPath, bb, cloth, L.clothDark || shade(cloth, .62), { lit, blur: 18, push: .2, lift: .1 });   // the torso's gradient is strong: 1 -> 0.6
    g.save(); bodyPath(); g.clip();
    if (L.pattern === 'stripes') { g.strokeStyle = shade(cloth, .6); g.lineWidth = 6; g.globalAlpha = .55; for (let x = cx - 160; x < cx + 160; x += 24) { g.beginPath(); g.moveTo(x, bodyTop); g.lineTo(x, bodyBot); g.stroke(); } g.globalAlpha = 1; }
    if (dress) dressDetails(g, L, cx, bodyTop, bodyBot, bwid, tw);
    if (L.overJacket) {
      // Elbise üstüne gerçekten giyilen yün ceket (yakalı, düğmeli, iki kanatlı)
      const jc = L.overJacket.col || '#8c5e38', jd = L.overJacket.dark || '#5a3a20', jl = L.overJacket.lapel || '#a8764a';
      const jBot = bodyTop + 310;
      g.save();
      g.fillStyle = jc; g.strokeStyle = PLUM; g.lineWidth = 6; g.lineJoin = 'round';
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(cx + s * 22, bodyTop + 8);
        g.lineTo(cx + s * (bwid * .62), bodyTop + 12);
        g.lineTo(cx + s * (bwid * .68), jBot);
        g.lineTo(cx + s * 28, jBot - 8);
        g.closePath();
        g.fill(); g.stroke();
        // Ceket yakası (lapel)
        g.fillStyle = jl;
        g.beginPath();
        g.moveTo(cx + s * 22, bodyTop + 8);
        g.lineTo(cx + s * 64, bodyTop + 34);
        g.lineTo(cx + s * 36, bodyTop + 126);
        g.lineTo(cx + s * 22, bodyTop + 108);
        g.closePath();
        g.fill(); g.stroke();
        g.fillStyle = jc;
      }
      // Düğmeler
      g.fillStyle = jd;
      for (let k = 0; k < 3; k++) {
        g.beginPath(); g.arc(cx + 42, bodyTop + 150 + k * 46, 7, 0, 6.29); g.fill();
      }
      g.restore();
    }
    if (L.badge) {
      // Polis göğüs rozeti (altın kalkan)
      g.save();
      const bx = cx - 42, by = bodyTop + 116;
      g.fillStyle = typeof L.badge === 'string' ? L.badge : '#f2c84c';
      g.strokeStyle = PLUM; g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(bx, by - 20); g.lineTo(bx + 18, by - 12); g.lineTo(bx + 14, by + 12);
      g.lineTo(bx, by + 22); g.lineTo(bx - 14, by + 12); g.lineTo(bx - 18, by - 12);
      g.closePath(); g.fill(); g.stroke();
      g.restore();
    }
    if (tunic) tunicDetails(g, L, cx, bodyTop, bodyBot, bwid, tw);
    if (L.trim) {
      g.fillStyle = L.trim; g.fillRect(cx - 10, bodyTop, 20, bodyBot - bodyTop);
      g.strokeStyle = shade(L.trim, .62); g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 10, bodyTop); g.lineTo(cx - 10, bodyBot); g.moveTo(cx + 10, bodyTop); g.lineTo(cx + 10, bodyBot); g.stroke();
      g.fillStyle = L.trim; g.fillRect(cx - bwid, bodyBot - 46, bwid * 2, 14);                                  // hem band
    }
    if (L.sash) {
      const sy = bodyTop + (sit ? 150 : 176);
      g.fillStyle = L.sash; g.fillRect(cx - bwid, sy, bwid * 2, 36);
      g.strokeStyle = shade(L.sash, .6); g.lineWidth = 4; g.beginPath(); g.moveTo(cx - bwid, sy); g.lineTo(cx + bwid, sy); g.moveTo(cx - bwid, sy + 36); g.lineTo(cx + bwid, sy + 36); g.stroke();
      g.fillStyle = shade(L.sash, 1.18); g.beginPath(); g.ellipse(cx + 34, sy + 18, 17, 13, 0, 0, 6.29); g.fill(); g.stroke();       // the knot
    }
    if (L.collar !== false && !dress && !tunic) {                              // a V collar under the chin
      g.strokeStyle = shade(cloth, .5); g.lineWidth = 5; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(cx - tw * .34, bodyTop + 2); g.lineTo(cx, bodyTop + 64); g.lineTo(cx + tw * .34, bodyTop + 2); g.stroke();
    }
    if (L.apron) { g.fillStyle = '#f7f3ea'; g.strokeStyle = shade('#f7f3ea', .7); g.lineWidth = 4; g.beginPath(); g.roundRect(cx - bw * .34, bodyTop + 100, bw * .68, bodyBot - bodyTop - 112, 16); g.fill(); g.stroke();
      g.beginPath(); g.roundRect(cx - 26, bodyTop + 190, 52, 42, 8); g.stroke(); }
    if (L.buttons) { g.fillStyle = L.buttons; g.strokeStyle = shade(L.buttons, .55); g.lineWidth = 3; for (let y = bodyTop + 84; y < bodyBot - 50; y += 50) { g.beginPath(); g.arc(cx + 2, y, 8, 0, 6.29); g.fill(); g.stroke(); } }
    if (L.pocket) { g.strokeStyle = shade(cloth, .55); g.lineWidth = 4; g.beginPath(); g.roundRect(cx - bw * .32, bodyTop + 200, 44, 40, 6); g.stroke(); }
    if (L.shirt) {
      g.fillStyle = L.shirt; g.beginPath(); g.moveTo(cx - tw * .26, bodyTop); g.lineTo(cx, bodyTop + 110); g.lineTo(cx + tw * .26, bodyTop); g.closePath(); g.fill();
      g.strokeStyle = PLUM; g.lineWidth = 4.5; g.stroke();
    }
    if (L.bowtie) {
      const by = bodyTop + 22, bc = typeof L.bowtie === 'string' ? L.bowtie : '#a8343c';
      g.fillStyle = bc; g.strokeStyle = PLUM; g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(cx, by); g.lineTo(cx - 26, by - 13); g.lineTo(cx - 26, by + 13); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx, by); g.lineTo(cx + 26, by - 13); g.lineTo(cx + 26, by + 13); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.arc(cx, by, 7, 0, 6.29); g.fill(); g.stroke();
    }
    if (L.tie) {
      const tc = typeof L.tie === 'string' ? L.tie : '#8a3238';
      g.fillStyle = tc; g.strokeStyle = PLUM; g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(cx - 9, bodyTop + 18); g.lineTo(cx + 9, bodyTop + 18); g.lineTo(cx + 15, bodyTop + 136); g.lineTo(cx, bodyTop + 158); g.lineTo(cx - 15, bodyTop + 136); g.closePath(); g.fill(); g.stroke();
    }
    if (p.coffeeStain) {
      const a = clamp(p.coffeeStain, 0, 1);
      g.save(); g.globalAlpha = 0.82 * a; g.fillStyle = '#4e2a14';
      g.beginPath(); g.ellipse(cx + 12, bodyTop + 128, 34 * a, 46 * a, .18, 0, 6.29); g.fill();
      g.beginPath(); g.ellipse(cx - 14, bodyTop + 162, 22 * a, 32 * a, -.22, 0, 6.29); g.fill();
      g.beginPath(); g.ellipse(cx + 26, bodyTop + 195, 11 * a, 22 * a, .1, 0, 6.29); g.fill();
      g.restore();
    }
    if (p.soot) { g.fillStyle = '#2a2234'; g.globalAlpha = .35 * p.soot; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(cx - 70 + (k * 47) % 150, bodyTop + 80 + (k * 71) % 240, 24, 15, k, 0, 6.29); g.fill(); } g.globalAlpha = 1; }
    g.restore();
    rimLight(g, bodyPath, bb, p.rim, lit);
    ink(g, bodyPath);
    accessories(g, L, cx, bodyTop, bwid, tw, true);
    // arms (behind the head, over the body) — MASTER-KURALLAR §4.3 El/Kol Kilidi (tüm karakterler için)
    const sh = bodyTop + 50;
    const locked = L.armLock !== false && ARM_LOCK.enabled;
    const free = !!p.free;                                                    // dance / panic: the shoulder range is open (§4.6); the arm length stays locked
    const POSE_ANGLES = {
      chest:   [[-16, -78], [-16, -78]],
      side:    [[12, 8], [12, 8]],
      pocket:  [[24, -48], [24, -48]],
      point:   [[-14, -72], [38, -28]],
      explain: [[22, -52], [22, -52]],
    };
    const preset = p.pose && POSE_ANGLES[p.pose] ? POSE_ANGLES[p.pose] : null;
    const clampArm = a => locked && !free
      ? [clamp(a[0], ARM_LOCK.a1Range[0], ARM_LOCK.a1Range[1]), clamp(a[1], ARM_LOCK.a2Range[0], ARM_LOCK.a2Range[1])]
      : a;
    const aL = clampArm(p.armL || (preset ? preset[0] : [12, 8]));
    const aR = clampArm(p.armR || (preset ? preset[1] : [12, 8]));
    const l1 = locked ? ARM_LOCK.upperLen : 120, l2 = locked ? ARM_LOCK.lowerLen : 112;
    const sleeve = L.sleeve;
    const drawArm = (x0, a, s) => sleeve ? sleeveLimb(g, x0, sh, a[0], a[1], l1, l2, 30, s, sleeve) : limb(g, x0, sh, a[0], a[1], l1, l2, LIMB, s);
    const hL = p.noArmL ? null : drawArm(cx - bw * .36, aL, -1);
    const hR = p.noArmR ? null : drawArm(cx + bw * .36, aR, 1);
    for (const [h, prop, s] of [[hL, p.propL, -1], [hR, p.propR, 1]]) {
      if (!h) continue;
      if (prop && PROPS[prop]) PROPS[prop](g, h[0], h[1], s, p);
      (sleeve ? handWhite : mitten)(g, h[0], h[1], s);
    }
    accessories(g, L, cx, bodyTop, bwid, tw, false);
    this.hands = { L: hL, R: hR }; this.shY = sh;
    // head
    g.save(); g.translate(cx, 200 + bob); g.rotate((p.tilt || 0) * D2R);
    const asym = clamp(p.look || 0, -1, 1) * .08, hv = this.hv ||= variation(L);
    const hb = { cx: 0, cy: 0, w: hw, h: hh }, hp = () => headPath(g, hw, hh, asym, hv);
    if (L.hat && L.hatBack) hat(g, L.hat, hw, hh, L, lit);
    hairBack(g, hw, hh, L, lit);
    under(g, hp, lit);
    shaded(g, hp, hb, '#ffffff', p.shade || L.shade || '#e6e1f4', { lit, blur: 15, push: .09, lift: .08, grow: 1.02 });   // white; a lavender crescent (x0.89) at the far edge only
    if (L.hair && !L.hairStyle) {                                             // what shows under the hat: a patch at the back of the head
      const sgn = (p.look || 0) < 0 ? 1 : -1;
      g.save(); hp(); g.clip(); g.fillStyle = L.hair; g.strokeStyle = PLUM; g.lineWidth = 8;
      g.beginPath(); g.ellipse(sgn * hw * .56, -hh * .16, hw * .25, hh * .46, sgn * .12, 0, 6.29); g.fill(); g.stroke(); g.restore();
    }
    hairFront(g, hp, hw, hh, L, lit);
    rimLight(g, hp, hb, p.rim, lit);
    if (p.soot) { g.save(); hp(); g.clip(); g.fillStyle = '#3a3048'; g.globalAlpha = .4 * p.soot; g.beginPath(); g.ellipse(hw * .22, hh * .14, 30, 18, .4, 0, 6.29); g.ellipse(-hw * .3, -hh * .2, 22, 12, -.3, 0, 6.29); g.fill(); g.restore(); }
    ink(g, hp);
    if (L.earring) { g.fillStyle = L.earring === true ? '#e0b648' : L.earring; g.strokeStyle = PLUM; g.lineWidth = 3.4;
      for (const s of [-1, 1]) { g.beginPath(); g.arc(s * hw * .5, hh * .12, 8, 0, 6.29); g.fill(); g.stroke(); g.beginPath(); g.ellipse(s * hw * .5, hh * .12 + 17, 5, 8, 0, 0, 6.29); g.fill(); g.stroke(); } }
    if (L.headband) {
      g.save(); g.strokeStyle = typeof L.headband === 'string' ? L.headband : '#d85a5a'; g.lineWidth = 14; g.lineCap = 'round';
      g.beginPath(); g.arc(0, hh * .06, hw * .48, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      g.strokeStyle = PLUM; g.lineWidth = 4;
      g.beginPath(); g.arc(0, hh * .06, hw * .48 + 7, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      g.beginPath(); g.arc(0, hh * .06, hw * .48 - 7, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      g.restore();
    }
    if (L.headphones) {
      const hc = typeof L.headphones === 'string' ? L.headphones : '#343c4e';
      g.save(); g.strokeStyle = PLUM; g.lineWidth = 18; g.lineCap = 'round';
      g.beginPath(); g.arc(0, hh * .02, hw * .54, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
      g.strokeStyle = hc; g.lineWidth = 10;
      g.beginPath(); g.arc(0, hh * .02, hw * .54, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
      for (const s of [-1, 1]) {
        g.fillStyle = hc; g.strokeStyle = PLUM; g.lineWidth = 6;
        g.beginPath(); g.roundRect(s * hw * .48 - (s > 0 ? 6 : 24), -hh * .09, 30, 62, 12); g.fill(); g.stroke();
        g.fillStyle = '#c89b52'; g.beginPath(); g.roundRect(s * hw * .48 - (s > 0 ? 1 : 17), -hh * .03, 18, 34, 6); g.fill();
      }
      g.restore();
    }
    if (L.beard) beard(g, hw, hh, L, lit);
    if (L.hat && !L.hatBack) hat(g, L.hat, hw, hh, L, lit);
    face(g, hw, hh, p, L);                                                     // after the hat: raised brows stay visible on its edge
    if (p.sweat) { g.globalAlpha = Math.min(1, p.sweat); g.fillStyle = '#9fd4ff'; g.strokeStyle = PLUM; g.lineWidth = 5; g.beginPath(); g.moveTo(hw * .44, -hh * .3); g.quadraticCurveTo(hw * .58, -hh * .08, hw * .47, -hh * .04); g.quadraticCurveTo(hw * .35, -hh * .08, hw * .44, -hh * .3); g.fill(); g.stroke(); g.globalAlpha = 1; }
    if (p.laughMarks) { g.strokeStyle = PLUM; g.lineWidth = 6; g.lineCap = 'round'; g.globalAlpha = p.laughMarks; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = (-40 + k * 25) * D2R; g.beginPath(); g.moveTo(s * (hw * .62 + 6), -hh * .1 + Math.sin(a) * 60); g.lineTo(s * (hw * .62 + 36), -hh * .1 + Math.sin(a) * 80); g.stroke(); } g.globalAlpha = 1; }
    g.restore();
    this.tex.needsUpdate = true;
  }
}

// A stick arm in 3D, for a hand that must touch something in the world (a pen on paper, a lamp, a door).
// The card draws no arm on that side (noArmL / noArmR); this tube runs from the card's shoulder to any 3D point.
// Same plum, same width as the drawn arms, on layer 1 (no world ink), so it reads as part of the 2D character.
export class Arm3D {
  constructor(scene, toon) {
    this.toon = toon; const px = toon.px;
    this.mat = new THREE.MeshBasicMaterial({ color: PLUM });
    this.tube = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.tube.layers.set(1); this.tube.frustumCulled = false;
    this.dot = new THREE.Mesh(new THREE.SphereGeometry(17 * px, 20, 14), this.mat); this.dot.layers.set(1);
    this.r = LIMB / 2 * px; scene.add(this.tube); scene.add(this.dot); this.hide();
  }
  // side -1 / 1, hand: Vector3 (world), sag: how far the elbow hangs out (m), tint like the card
  set(side, hand, { sag = .06, tint = [1, 1, 1] } = {}) {
    const a = this.toon.shoulder(side), mid = a.clone().lerp(hand, .5);
    mid.y -= sag; mid.x += side * sag * .8 * Math.cos(this.toon.mesh.rotation.y);
    this.tube.geometry.dispose();
    this.tube.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, hand), 14, this.r, 6, false);
    this.dot.position.copy(hand); this.mat.color.set(PLUM).multiply(new THREE.Color().setRGB(...tint));
    this.tube.visible = this.dot.visible = true;
  }
  hide() { this.tube.visible = this.dot.visible = false; }
}

// a talking-mouth value from an amplitude envelope (0..1 per frame) with the 2-3 frame flap of the style
export function flap(env, t, fps = 30) {
  const i = Math.floor(t * fps);
  const a = env[i] || 0;
  if (a < .08) return 0;
  const phase = (i % 3) / 2;                          // open-open-close rhythm on top of the loudness
  return Math.min(1, a * 1.25) * (phase < .9 ? 1 : .25);
}
// Blinks, measured on the reference: one every 0.9-2.4 s, four frames long (half, shut, shut, half), and one across
// every change of expression (swaps = the times of those changes). Returns 0, 0.5 (half) or 1 (shut).
export function blinkAt(t, seed = 1, swaps = [], fps = 30) {
  const shape = f => f < 0 || f > 3 ? 0 : (f === 0 || f === 3 ? .5 : 1);
  let v = 0;
  for (const ts of swaps) v = Math.max(v, shape(Math.round((t - ts) * fps) + 2));
  let s = seed * 7.31, start = .5 + (seed % 3) * .35;
  while (start < t + .2) { v = Math.max(v, shape(Math.floor((t - start) * fps + 1e-6))); s = (s * 9301 + 49297) % 233280; start += .9 + (s / 233280) * 1.5; }
  return v;
}
