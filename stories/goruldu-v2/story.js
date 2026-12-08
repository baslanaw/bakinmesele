// Görüldü v3 — tek sürekli dünya; anlatılan her cümle ekranda oynanır (MASTER §16–17). Gömülü altyazı yok (§16.2), TR/EN .srt ayrı.
// Kenar titremesine karşı 2x süper örnekleme (SS). Maskot anlatıcı sesiyle dudak senkronlu. Outro (§17.9): kanal alanı TAM ORTADA
// (kullanıcının logosu + "Bakın, mesele..." + ABONE OL), video alanları BOŞ ve tam 16:9 (Studio öğesi üstüne oturur); maskot
// "görüşürüz" deyince yürüyerek çıkar, sola simetrik ikinci video alanı gelir. Bitiş ekranı için ses sonrası 4.4 sn kuyruk.
import { createStage3 } from './chapters/stage3.js';
import { flap } from '/engine/src/toon.js';
import { LOOKS } from './chapters/cast3.js';
import { SCENES_A, GFX_A } from './chapters/board3a.js';
import { SCENES_B, GFX_B } from './chapters/board3b.js';
import { drawGfx, NAVY, NAVY_A, GOLD } from './chapters/gfx3.js';

export const NAME = 'goruldu-v2';
export const FPS = 30;
export const SS = 2;
export const LOOK = {};
export let DUR = 489.6;   // ses 480.22 + 9.4 sn bitiş ekranı (YouTube bitiş ekranı 5–20 sn; ekran sabit, müzik sürer)
export const CUES = [];
let inst = null, logo = null, logoReady = false;
const OUT0 = 452.8;

export async function setup(ctx) {
  inst = createStage3(ctx, SCENES_A.concat(SCENES_B), LOOKS, { mascotTalk: (T) => flap(ctx.env, T) });
  logo = new Image(); logo.src = '/stories/goruldu-v2/assets/kanal_logo.jpg';
  try { await logo.decode(); logoReady = true; } catch (e) { logoReady = false; }
}
export function frame(t, ctx) { return inst.frame(t, ctx); }

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const FONT = (fs, wt = 900) => `${wt} ${Math.round(fs)}px "Segoe UI Black", "Arial Black", sans-serif`;
const fit = (g, s, fs, maxW, wt = 900) => { g.font = FONT(fs, wt); while (g.measureText(s).width > maxW && fs > 10) { fs -= 1; g.font = FONT(fs, wt); } return fs; };

// bitiş ekranı yerleşimi (1920x1080 oranında): iki 16:9 video alanı + ortada kanal dairesi
export function endLayout(W, H) {
  const vw = W * 0.3, vh = vw * 9 / 16, cy = H * 0.45, R = H * 0.15;
  return { R, cx: W * 0.5, cy, vw, vh, L: { x: W * 0.05, y: cy - vh / 2 }, Rt: { x: W * 0.95 - vw, y: cy - vh / 2 } };
}
function slot(g, x, y, w, h, k, hl, label, fromR, W) {
  g.save(); g.translate((fromR ? 1 : -1) * (1 - k) * (w + W * 0.08), 0);
  g.fillStyle = 'rgba(14,16,40,0.62)'; g.fillRect(x, y, w, h);
  const lw = 5; g.lineWidth = lw; g.strokeStyle = hl > 0 ? `rgb(255,${Math.round(203 + 52 * hl)},${Math.round(102 + 150 * hl)})` : GOLD; g.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw);   // çerçeve kutunun İÇİNDE: taşmaz
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(x + w / 2 - h * 0.08, y + h / 2 - h * 0.11); g.lineTo(x + w / 2 + h * 0.11, y + h / 2); g.lineTo(x + w / 2 - h * 0.08, y + h / 2 + h * 0.11); g.closePath(); g.fill();
  const fs = fit(g, label, h * 0.1, w * 0.8); const tw = g.measureText(label).width + fs * 1.4, by = y + h + h * 0.07;
  g.fillStyle = NAVY_A; rr(g, x + w / 2 - tw / 2, by, tw, fs * 1.75, fs * 0.875); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
  g.fillStyle = GOLD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x + w / 2, by + fs * 0.9);
  g.restore();
}

function outro(g, t, ctx) {
  const W = ctx.W, H = ctx.H, o = t - OUT0; if (o < 0) return;
  // 1) soru kartı (452.8–467.9): iki taraf — yazılar kartın içine rahat sığar (§17.3)
  const q = Math.min(ease((o - 0.3) / 0.5), ease((467.9 - t) / 0.45));
  if (q > 0) {
    const w = W * 0.48, h = H * 0.33, x = W * 0.47, y = H * 0.2;
    g.save(); g.translate((1 - q) * (w + 160), 0);
    g.shadowColor = 'rgba(10,8,30,.4)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = NAVY_A; rr(g, x, y, w, h, 26); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
    const qs = 'SENİN ALARMIN HANGİSİNDE ÇALIYOR?'; fit(g, qs, H * 0.032, w * 0.84); g.fillStyle = GOLD; g.fillText(qs, x + w / 2, y + h * 0.17);
    const opts = [['✓✓  CEVAPSIZ KALINCA', '#2f8cf0', 456.2], ['OKUNDU BİLGİSİ KAPALIYKEN', '#e2504a', 459.8]];
    opts.forEach(([s, c, at], i) => { const k = ease((t - at) / 0.4); if (k <= 0) return; g.globalAlpha = k; const by = y + h * (0.36 + i * 0.3), bx = x + w * 0.08 - (1 - k) * 40, bw = w * 0.84, bh = h * 0.22; g.fillStyle = c; rr(g, bx, by, bw, bh, bh / 2); g.fill(); g.fillStyle = '#fff'; const ls = (i ? 'B) ' : 'A) ') + s; fit(g, ls, H * 0.029, bw * 0.84); g.fillText(ls, bx + bw / 2, by + bh / 2 + 1); g.globalAlpha = 1; });
    g.restore();
    const c2 = Math.min(ease((t - 464.2) / 0.4), ease((467.9 - t) / 0.4));
    if (c2 > 0) { g.save(); g.translate((1 - c2) * W * 0.4, 0); const s = 'YORUMLARA TARAFINI YAZ'; fit(g, s, H * 0.032, w * 0.8); const tw = g.measureText(s).width + H * 0.06; g.fillStyle = GOLD; rr(g, x + w / 2 - tw / 2, y + h + H * 0.04, tw, H * 0.065, H * 0.0325); g.fill(); g.fillStyle = NAVY; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x + w / 2, y + h + H * 0.073); g.restore(); }
  }
  // 2) bitiş ekranı (468.1–)
  const e1 = ease((t - 468.1) / 0.6); if (e1 <= 0) return;
  const Lay = endLayout(W, H), { cx, cy, R } = Lay;
  // başlık
  { g.save(); g.globalAlpha = e1; const s = 'İZLEDİĞİN İÇİN TEŞEKKÜRLER'; fit(g, s, H * 0.042, W * 0.5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeStyle = NAVY; g.strokeText(s, cx, H * 0.14 - (1 - e1) * 30); g.fillStyle = GOLD; g.fillText(s, cx, H * 0.14 - (1 - e1) * 30); g.restore(); }
  // kanal dairesi: kullanıcının logosu, daire içine kırpılı; altın halka dairenin İÇİNDE (taşmaz)
  g.save(); g.translate(0, (1 - e1) * H * 0.4); g.globalAlpha = clamp(e1 * 1.5, 0, 1);
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = '#1d2152'; g.fill(); g.clip();
  if (logoReady) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(logo, cx - R, cy - R, 2 * R, 2 * R); }
  g.restore();
  const pul = 0.5 + 0.5 * Math.sin(t * 3); g.lineWidth = 7; g.strokeStyle = GOLD; g.beginPath(); g.arc(cx, cy, R - 3.5, 0, Math.PI * 2); g.stroke();
  g.globalAlpha *= 0.35 + 0.25 * pul; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R - 10, 0, Math.PI * 2); g.stroke(); g.globalAlpha = clamp(e1 * 1.5, 0, 1);
  const name = 'Bakın, mesele...'; fit(g, name, H * 0.046, W * 0.3); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = NAVY; g.strokeText(name, cx, cy + R + H * 0.05); g.fillStyle = '#fff'; g.fillText(name, cx, cy + R + H * 0.05);
  // ABONE OL + zil: grup ortalı
  const k2 = ease((t - 468.6) / 0.5);
  if (k2 > 0) { const bw = W * 0.14, bh = H * 0.07, bell = bh * 0.9, gw = bw + bell * 1.1, bx = cx - gw / 2, by = cy + R + H * 0.1; g.save(); g.globalAlpha *= k2; g.translate(0, (1 - k2) * H * 0.05);
    g.fillStyle = '#e5322d'; rr(g, bx, by, bw, bh, bh * 0.3); g.fill(); g.fillStyle = '#fff'; fit(g, 'ABONE OL', bh * 0.44, bw * 0.8); g.fillText('ABONE OL', bx + bw / 2, by + bh / 2 + 1);
    const bcx = bx + bw + bell * 0.62, bcy = by + bh / 2, swing = (t % 2.5) < 0.9 ? Math.sin(t * 14) * 0.35 : 0; g.translate(bcx, bcy); g.rotate(swing); g.fillStyle = GOLD; g.beginPath(); g.arc(0, -bh * 0.05, bh * 0.3, Math.PI, 0); g.lineTo(bh * 0.36, bh * 0.22); g.lineTo(-bh * 0.36, bh * 0.22); g.closePath(); g.fill(); g.beginPath(); g.arc(0, bh * 0.32, bh * 0.09, 0, 7); g.fill(); g.restore(); }
  g.restore();
  // video alanları: sağdaki önce, soldaki maskot çıkınca (simetrik)
  const hl = t > 474.3 && t < 476.4 ? 0.5 + 0.5 * Math.sin((t - 474.3) * 8) : 0;
  const k3 = ease((t - 469.0) / 0.6); if (k3 > 0) slot(g, Lay.Rt.x, Lay.Rt.y, Lay.vw, Lay.vh, k3, hl, 'SIRADAKİ VİDEO', true, W);
  const k4 = ease((t - 481.3) / 0.7); if (k4 > 0) slot(g, Lay.L.x, Lay.L.y, Lay.vw, Lay.vh, k4, 0, 'BUNU DA İZLE', false, W);
}

export function overlay(g, t, ctx) {
  drawGfx(g, t, ctx, GFX_A);
  drawGfx(g, t, ctx, GFX_B);
  outro(g, t, ctx);
}
