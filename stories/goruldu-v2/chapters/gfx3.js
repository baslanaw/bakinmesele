// gfx3.js — Görüldü v3 ekran grafikleri (MASTER §16: yazı az ama var; kanal renkleri lacivert/altın; öğeler YANDAN kayar,
// uçarak/zıplayarak gelmez). Balonlar karakterin kafasına (ctx.anchors) bağlıdır, etiketler 3B noktaya (ctx.project) çizgiyle bağlanır.
import { SCREENS } from './props3.js';

export const NAVY = '#1a1d4a', NAVY_A = 'rgba(26,29,74,0.94)', GOLD = '#ffcb66', INK = '#2a1f33', CREAM = '#fffaf0';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const FONT = (fs, wt = 900) => `${wt} ${Math.round(fs)}px "Segoe UI Black", "Arial Black", "Helvetica Neue", sans-serif`;
function fitFont(g, text, fs, maxW, wt = 900) { g.font = FONT(fs, wt); while (g.measureText(text).width > maxW && fs > 10) { fs -= 1; g.font = FONT(fs, wt); } return fs; }
function wrap(g, text, maxW) { const out = []; let cur = ''; for (const w of String(text).split(/\s+/)) { const t = cur ? cur + ' ' + w : w; if (cur && g.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; }
// giriş/çıkış: 0..1..0 (0.45 s giriş, 0.4 s çıkış)
function envK(t, t0, t1, a = 0.45, b = 0.4) { if (t < t0 || t > t1) return 0; return Math.min(ease((t - t0) / a), ease((t1 - t) / b)); }
function shadow(g, on, k = 1) { if (on) { g.shadowColor = `rgba(10,8,30,${0.38 * k})`; g.shadowBlur = 22; g.shadowOffsetY = 8; } else { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; } }

// ---------- bileşenler ----------
function pill(g, W, H, k, it) {
  const bh = H * 0.068; const fs = fitFont(g, it.text, bh * 0.48, W * 0.6);
  const bw = g.measureText(it.text).width + bh * 1.15 + (it.year ? bh * 1.9 : 0);
  const fromR = it.side === 'R'; const x0 = fromR ? W - W * 0.04 - bw : W * 0.04, y = it.y != null ? H * it.y : H * 0.085;
  g.save(); g.translate((fromR ? 1 : -1) * (1 - k) * (bw + W * 0.06), 0);
  shadow(g, true); g.fillStyle = NAVY_A; rr(g, x0, y, bw, bh, bh / 2); g.fill(); shadow(g, false);
  g.strokeStyle = GOLD; g.lineWidth = 3.5; g.stroke();
  let tx = x0 + bh * 0.55;
  if (it.year) { g.fillStyle = GOLD; rr(g, x0 + 6, y + 6, bh * 1.75, bh - 12, (bh - 12) / 2); g.fill(); g.font = FONT(bh * 0.44); g.fillStyle = NAVY; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.year, x0 + 6 + bh * 0.875, y + bh / 2 + 1); tx = x0 + bh * 2.05; }
  g.font = FONT(fs); g.fillStyle = GOLD; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(it.text, tx, y + bh / 2 + 1);
  g.restore();
}
function card(g, x, y, w, h, k, fromR) {
  g.translate((fromR ? 1 : -1) * (1 - k) * (w + 120), 0);
  shadow(g, true, k); g.fillStyle = NAVY_A; rr(g, x, y, w, h, h * 0.09); g.fill(); shadow(g, false); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
}
function stat(g, W, H, k, it, t) {
  const w = W * 0.25, h = H * 0.36, fromR = it.side !== 'L', x = fromR ? W * 0.96 - w : W * 0.04, y = it.y != null ? H * it.y : H * 0.2;
  g.save(); card(g, x, y, w, h, k, fromR);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (it.kicker) { g.font = FONT(h * 0.085, 800); g.fillStyle = '#c9d1e8'; g.fillText(it.kicker, x + w / 2, y + h * 0.13); }
  const c = sm((t - it.t0 - 0.3) / 1.3), v = it.value * c;
  const num = (it.prefix || '') + (it.decimals ? v.toFixed(it.decimals) : Math.round(v).toLocaleString('tr-TR')) + (it.suffix || '');
  fitFont(g, num, h * 0.34, w * 0.9); g.fillStyle = GOLD; g.fillText(num, x + w / 2, y + h * 0.43);
  if (it.bar) { g.fillStyle = 'rgba(255,255,255,.16)'; rr(g, x + w * 0.1, y + h * 0.64, w * 0.8, h * 0.06, h * 0.03); g.fill(); g.fillStyle = GOLD; rr(g, x + w * 0.1, y + h * 0.64, w * 0.8 * c * it.value / 100, h * 0.06, h * 0.03); g.fill(); }
  g.fillStyle = '#fff'; g.font = FONT(h * 0.075, 800); const lines = wrap(g, it.label || '', w * 0.86); lines.forEach((l, i) => g.fillText(l, x + w / 2, y + h * (it.bar ? 0.8 : 0.72) + i * h * 0.09));
  g.restore();
}
function compare(g, W, H, k, it, t) {
  const w = W * 0.5, h = H * 0.2, x = (W - w) / 2, y = it.y != null ? H * it.y : H * 0.74, fromR = it.side === 'R';
  g.save(); card(g, x, y, w, h, k, fromR);
  if (it.title) { g.font = FONT(h * 0.13, 800); g.fillStyle = '#c9d1e8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.title, x + w / 2, y + h * 0.15); }
  const cols = [[it.a, it.am, it.ac || '#e2504a', 0.25, it.at ?? 0.2], [it.b, it.bm, it.bc || '#2f9a5a', 0.75, it.bt ?? 0.9]];
  for (const [s, mk, c, fx, at] of cols) {
    const kk = sm((t - it.t0 - at) / 0.4); if (kk <= 0) continue; const bx = x + w * fx - w * 0.22, by = y + h * (it.title ? 0.3 : 0.16), bw = w * 0.44, bh = h * (it.title ? 0.6 : 0.68);
    g.globalAlpha = kk; g.fillStyle = c; rr(g, bx, by, bw, bh, bh * 0.2); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitFont(g, s, bh * 0.34, bw * (mk ? 0.66 : 0.9)); g.fillText(s, bx + (mk ? bw * 0.4 : bw / 2), by + bh / 2 + 2);
    if (mk) { g.font = FONT(bh * 0.5); g.fillText(mk, bx + bw * 0.86, by + bh / 2 + 2); }
    g.globalAlpha = 1;
  }
  if (it.vs !== false) { g.fillStyle = GOLD; g.beginPath(); g.arc(x + w / 2, y + h * (it.title ? 0.6 : 0.5), h * 0.13, 0, 7); g.fill(); g.font = FONT(h * 0.11); g.fillStyle = NAVY; g.textAlign = 'center'; g.fillText(it.vs || 'VS', x + w / 2, y + h * (it.title ? 0.6 : 0.5) + 1); }
  g.restore();
}
function quote(g, W, H, k, it) {
  const w = W * 0.42, fs = H * 0.036; g.font = FONT(fs, 800); const lines = wrap(g, it.text, w * 0.84); const h = H * 0.08 + lines.length * fs * 1.3 + (it.by ? fs * 1.4 : 0);
  const fromR = it.side !== 'L', x = fromR ? W * 0.96 - w : W * 0.04, y = it.y != null ? H * it.y : H * 0.16;
  g.save(); card(g, x, y, w, h, k, fromR);
  g.fillStyle = GOLD; g.font = FONT(H * 0.11); g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('“', x + w * 0.03, y - H * 0.01);
  g.font = FONT(fs, 800); g.fillStyle = '#fff'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, x + w * 0.09, y + H * 0.055 + i * fs * 1.3));
  if (it.by) { g.fillStyle = GOLD; g.font = FONT(fs * 0.8, 800); g.fillText('— ' + it.by, x + w * 0.09, y + H * 0.055 + lines.length * fs * 1.3 + fs * 0.4); }
  if (it.stamp && k > 0.9) { g.save(); g.translate(x + w * 0.8, y + h * 0.55); g.rotate(-0.18); g.strokeStyle = '#ff6a5a'; g.lineWidth = 6; g.font = FONT(fs * 1.0); const sw = g.measureText(it.stamp).width + fs; rr(g, -sw / 2, -fs * 0.8, sw, fs * 1.6, 8); g.stroke(); g.fillStyle = '#ff6a5a'; g.textAlign = 'center'; g.fillText(it.stamp, 0, 2); g.restore(); }
  g.restore();
}
// Dinamik balon (MASTER §17.3): kafa ekranda büyüdükçe balon kafanın ÜSTÜNE, yer yoksa YANINA kayar; ekran dışına taşmaz,
// kafanın üstüne binmez. Kuyruk / düşünce noktaları kafanın KENARINA bağlanır. Metin balonda yatay+dikey ortalı, taşmaz.
function bubble(g, W, H, k, it, ctx, t) {
  const A = ctx.anchors && ctx.anchors[it.who]; if (!A || A.x < -W * 0.05 || A.x > W * 1.05 || A.y < -H * 0.2 || A.y > H * 1.1) return;
  const R = Math.max(H * 0.03, A.R || H * 0.06);
  let fs = H * (it.fs || 0.034); g.font = FONT(fs, 800);
  let lines = wrap(g, it.text, W * 0.24); let tw = Math.max(...lines.map((l) => g.measureText(l).width));
  const padX = fs * 0.9, padY = fs * 0.6, lh = fs * 1.22;
  let w = tw + padX * 2, h = lines.length * lh + padY * 2;
  const M = W * 0.02, gap = H * (it.think ? 0.055 : 0.035);   // saç/bant payı; düşünce noktalarına yer
  // aday konumlar: üst (kafa ortası), sağ yan, sol yan — ilk sığan seçilir
  const cands = [];
  const above = { x: clamp(A.x - w / 2 + (A.x > W * 0.6 ? -w * 0.12 : w * 0.12), M, W - M - w), y: A.y - R * 1.08 - gap - h, side: 'up' };
  const right = { x: A.x + R * 0.9 + gap, y: clamp(A.y - R * 0.85 - h * 0.5, H * 0.03, H * 0.72 - h), side: 'R' };
  const left = { x: A.x - R * 0.9 - gap - w, y: clamp(A.y - R * 0.85 - h * 0.5, H * 0.03, H * 0.72 - h), side: 'L' };
  const pref = it.dir === -1 ? [above, left, right] : it.dir === 1 ? [above, right, left] : A.x > W * 0.55 ? [above, left, right] : [above, right, left];
  let P = pref.find((c) => c.y >= H * 0.03 && c.x >= M && c.x + w <= W - M) || pref.find((c) => c.side !== 'up' && c.x >= M && c.x + w <= W - M);
  if (!P) { P = { x: clamp(A.x - w / 2, M, W - M - w), y: H * 0.03, side: 'up' }; }
  const bx = P.x, by = P.y, cx = bx + w / 2, cy = by + h / 2;
  const s = 0.86 + 0.14 * ease(k); g.save(); g.globalAlpha = clamp(k * 1.6, 0, 1);
  g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
  const think = !!it.think; const fill = it.fill || (think ? '#f4f0ff' : '#ffffff');
  // kuyruğun balondan çıkış noktası: balonun kafaya bakan kenarında, kafa merkezine en yakın nokta
  let qx, qy, nx = 0, ny = 0;
  if (P.side === 'up') { qx = clamp(A.x, bx + w * 0.2, bx + w * 0.8); qy = by + h; ny = 1; }
  else if (P.side === 'R') { qx = bx; qy = clamp(A.y, by + h * 0.3, by + h * 0.7); nx = -1; }
  else { qx = bx + w; qy = clamp(A.y, by + h * 0.3, by + h * 0.7); nx = 1; }
  // kafanın kenarındaki bağlantı noktası: kafa merkezinden çıkış noktasına doğru
  const dx = qx - A.x, dy = qy - A.y, dl = Math.hypot(dx, dy) || 1, ex = A.x + dx / dl * R * 1.04, ey = A.y + dy / dl * R * 1.04;
  const tl = Math.hypot(ex - qx, ey - qy), ux = (ex - qx) / (tl || 1), uy = (ey - qy) / (tl || 1);
  shadow(g, true, k); g.fillStyle = fill; rr(g, bx, by, w, h, think ? Math.min(h * 0.48, w * 0.3) : h * 0.32); g.fill(); shadow(g, false);
  g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  if (think) { // düşünce noktaları: balondan kafaya küçülerek, mesafe kadar nokta (2–4)
    const nd = clamp(Math.round(tl / (H * 0.045)), 2, 4);
    for (let i = 0; i < nd; i++) { const f = (i + 0.75) / (nd + 0.35), r = H * (0.017 - 0.009 * i / Math.max(1, nd - 1)); const px = qx + (ex - qx) * f, py = qy + (ey - qy) * f; g.beginPath(); g.arc(px, py, r, 0, 7); g.fillStyle = fill; g.fill(); g.stroke(); }
  } else if (tl > 4) { // konuşma kuyruğu: tabanı balon kenarında, ucu kafa kenarına kadar (en fazla H*0.09)
    const L = Math.min(tl * 0.92, H * 0.09), b = fs * 0.42; const px = -ny, py = nx; const tx = qx + ux * L, ty = qy + uy * L;
    g.beginPath(); g.moveTo(qx + px * b - nx * 3, qy + py * b - ny * 3); g.lineTo(tx, ty); g.lineTo(qx - px * b - nx * 3, qy - py * b - ny * 3); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(qx + px * (b - 3) - nx * 5, qy + py * (b - 3) - ny * 5); g.lineTo(qx - px * (b - 3) - nx * 5, qy - py * (b - 3) - ny * 5); g.lineWidth = 7; g.strokeStyle = fill; g.stroke(); g.lineWidth = 4; g.strokeStyle = INK; }
  // daktilo: harfler okunur hızda belirir; satırlar ortalı (son hâline göre sabit başlangıç, harf eklenince kaymaz)
  const n = it.type === false ? 1e9 : Math.floor((t - it.t0) * 26);
  let used = 0; g.fillStyle = it.col || INK; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = FONT(fs, 800);
  lines.forEach((l, i) => { const vis = l.slice(0, Math.max(0, n - used)); used += l.length + 1; const lw = g.measureText(l).width; g.fillText(vis, cx - lw / 2, by + padY + lh * (i + 0.5) + 1); });
  g.restore();
}
function label3d(g, W, H, k, it, ctx) {
  if (!ctx.project) return; const p = ctx.project(it.pos, it.loc); if (p.z > 1) return;
  const lx = W * (it.lx ?? 0.5), ly = H * (it.ly ?? 0.18); const fs = H * 0.036; g.save(); g.globalAlpha = k;
  g.strokeStyle = GOLD; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + (lx - p.x) * ease(k), p.y + (ly - p.y) * ease(k)); g.stroke(); g.setLineDash([]);
  g.fillStyle = GOLD; g.beginPath(); g.arc(p.x, p.y, 9 + 3 * Math.sin(ctx.t * 6), 0, 7); g.fill();
  g.font = FONT(fs); const w = g.measureText(it.text).width + fs * 1.4, h = fs * 1.8;
  shadow(g, true, k); g.fillStyle = NAVY_A; rr(g, lx - w / 2, ly - h / 2, w, h, h / 2); g.fill(); shadow(g, false); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
  g.fillStyle = GOLD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.text, lx, ly + 1); g.restore();
}
const offs = {};
function insert(g, W, H, k, it, t) { // ekran içi yakın plan kartı (yandan kayar); SCREENS boyacısı ile canlı
  const w = W * (it.w || 0.36), h = w * (it.ar || 0.62), fromR = it.side !== 'L', x = fromR ? W * 0.96 - w : W * 0.04, y = it.y != null ? H * it.y : H * 0.14;
  const key = it.screen + (it.id || ''); let o = offs[key]; if (!o) { const c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * (it.ar || 0.62)); o = offs[key] = { c, g: c.getContext('2d') }; }
  o.g.setTransform(1, 0, 0, 1, 0, 0); (SCREENS[it.screen])(o.g, o.c.width, o.c.height, it.abs ? t : t - it.t0, it.p || {});
  g.save(); g.translate((fromR ? 1 : -1) * (1 - k) * (w + 140), 0);
  shadow(g, true, k); g.fillStyle = '#22283a'; rr(g, x - 12, y - 12, w + 24, h + 24, 22); g.fill(); shadow(g, false); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
  g.save(); rr(g, x, y, w, h, 12); g.clip(); g.drawImage(o.c, x, y, w, h); g.restore();
  if (it.title) { const fs = H * 0.03; g.font = FONT(fs); const tw = g.measureText(it.title).width + fs * 1.4; g.fillStyle = GOLD; rr(g, x + 16, y + h - fs * 0.9, tw, fs * 1.8, fs * 0.9); g.fill(); g.fillStyle = NAVY; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(it.title, x + 16 + fs * 0.7, y + h + 1); }
  g.restore();
}
function ticks(g, W, H, k, it, t) { // milyonlarca ✓✓: sağdan sola dolan ızgara + sayaç
  const n = Math.floor(clamp((t - it.t0) / 2.6, 0, 1) * 96); g.save(); g.globalAlpha = k;
  const cols = 16, s = W * 0.034, x0 = W * 0.5 - cols * s / 2, y0 = H * 0.2;
  shadow(g, true); g.fillStyle = 'rgba(26,29,74,0.82)'; rr(g, x0 - s * 0.6, y0 - s * 0.8, cols * s + s * 1.2, 6 * s * 0.95 + s * 0.7, s * 0.5); g.fill(); shadow(g, false);
  for (let i = 0; i < n; i++) { const cx = x0 + (i % cols) * s + s / 2, cy = y0 + Math.floor(i / cols) * s * 0.95; const blue = (i * 7) % 11 > 2; g.strokeStyle = blue ? '#34a7ff' : '#c3c9d6'; g.lineWidth = s * 0.09; g.lineCap = 'round'; g.lineJoin = 'round'; for (const dx of [-s * 0.14, s * 0.08]) { g.beginPath(); g.moveTo(cx - s * 0.18 + dx, cy); g.lineTo(cx - s * 0.06 + dx, cy + s * 0.12); g.lineTo(cx + s * 0.16 + dx, cy - s * 0.14); g.stroke(); } }
  const cnt = Math.round(sm((t - it.t0) / 2.8) * (it.value || 40)); const lab = (it.prefix || '') + cnt.toLocaleString('tr-TR') + (it.suffix || ' MİLYON');
  const fs = H * 0.06; g.font = FONT(fs); const w = g.measureText(lab).width + fs * 1.4; shadow(g, true); g.fillStyle = NAVY_A; rr(g, W / 2 - w / 2, H * 0.74, w, fs * 1.6, fs * 0.8); g.fill(); shadow(g, false); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); g.fillStyle = GOLD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, W / 2, H * 0.74 + fs * 0.82);
  g.restore();
}
function callout(g, W, H, k, it) { // büyük vurgu satırı (alt orta), yandan kayar
  const fs = H * (it.fs || 0.062); g.font = FONT(fs); const w = g.measureText(it.text).width + fs * 1.6, h = fs * 1.7, x = (W - w) / 2, y = H * (it.y ?? 0.8);
  g.save(); g.translate((it.side === 'R' ? 1 : -1) * (1 - k) * (W * 0.6), 0); shadow(g, true); g.fillStyle = it.bg || GOLD; rr(g, x, y, w, h, h / 2); g.fill(); shadow(g, false); g.strokeStyle = NAVY; g.lineWidth = 5; g.stroke();
  g.fillStyle = it.fg || NAVY; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.text, W / 2, y + h / 2 + 2); g.restore();
}
function list(g, W, H, k, it, t) { // madde kartı: maddeler sırayla kayar
  const w = W * (it.w || 0.34), fs = H * 0.036, h = H * 0.09 + it.items.length * fs * 1.75, fromR = it.side !== 'L', x = fromR ? W * 0.96 - w : W * 0.04, y = H * (it.y ?? 0.16);
  g.save(); card(g, x, y, w, h, k, fromR); g.textBaseline = 'middle';
  if (it.title) { fitFont(g, it.title, fs * 0.9, w - fs * 2, 800); g.fillStyle = '#c9d1e8'; g.textAlign = 'left'; g.fillText(it.title, x + fs, y + H * 0.04); }
  it.items.forEach((s, i) => { const at = (it.at || [])[i] ?? it.t0 + 0.4 + i * 0.6; const kk = ease((t - at) / 0.35); if (kk <= 0) return; g.globalAlpha = kk; const yy = y + H * 0.085 + i * fs * 1.75; g.fillStyle = (it.cols || [])[i] || GOLD; g.beginPath(); g.arc(x + fs * 1.1 - (1 - kk) * 30, yy, fs * 0.32, 0, 7); g.fill(); fitFont(g, s, fs, w - fs * 4.2, 800); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(s, x + fs * 1.8 - (1 - kk) * 30, yy + 1); g.font = FONT(fs, 800); if ((it.marks || [])[i]) { g.fillStyle = it.marks[i] === '✕' ? '#ff6a5a' : '#6ee08a'; g.textAlign = 'right'; g.fillText(it.marks[i], x + w - fs, yy + 1); } g.globalAlpha = 1; });
  g.restore();
}
const DRAW = { pill, stat, compare, quote, bubble, label: label3d, insert, ticks, callout, list };

export function drawGfx(g, t, ctx, ITEMS) {
  const W = ctx.W, H = ctx.H; ctx.t = t;
  for (const it of ITEMS) {
    if (t < it.t0 || t > it.t1) continue;
    const k = envK(t, it.t0, it.t1, it.kind === 'bubble' ? 0.25 : 0.45, it.kind === 'bubble' ? 0.25 : 0.4);
    g.save(); DRAW[it.kind](g, W, H, k, it, it.kind === 'bubble' || it.kind === 'label' ? ctx : t, t); g.restore();
  }
}
