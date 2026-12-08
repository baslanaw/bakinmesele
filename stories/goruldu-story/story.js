// Görüldü — dikey tanıtım hikâyesi (9:16, 15 sn). Kehanet story formatı: tam ekran DİKEY 3B sahneler + üstte iki satırlık pop yazı.
// Sahneler uzun videonun (stories/goruldu-v2) dünyasının kendisidir: aynı odalar, karakterler, telefon ekranları, beyin.
// Her vuruş uzun videodaki bir ana eşlenir (zaman haritası) ve dikey kadraja özel kamerayla çekilir. POV vuruşlarında telefon
// dikey kadrajda ortalanır. Bağlantı alanı: "TAM VİDEOYU İZLE" + zıplayan ok + kesikli çıkartma alanı (ekranın ~%69–81'i).
import { createStage3 } from '../goruldu-v2/chapters/stage3.js';
import { flap } from '/engine/src/toon.js';
import { LOOKS } from '../goruldu-v2/chapters/cast3.js';
import { SCENES_A, GFX_A } from '../goruldu-v2/chapters/board3a.js';
import { SCENES_B, GFX_B } from '../goruldu-v2/chapters/board3b.js';
import { drawGfx } from '../goruldu-v2/chapters/gfx3.js';

export const NAME = 'goruldu-story';
export const FPS = 30;
export const SS = 2;
export const LOOK = {};
export const WORDS = '../goruldu-v2/voice/words.json';
export const ENV = '../goruldu-v2/voice/env.json';
const BEAT = 3.0;
// [uzun videodaki başlangıç, dikey kamera (yoksa sahnenin kendi POV kamerası), yazı satırları, vurgulu satır]
const BEATS = [
  { src: 9.6, lines: ['GÖRÜLDÜ ACISI', 'SANDIĞIN DEĞİL'], hi: [1] },
  { src: 90.2, cam: [[1.12, 1.45, 0.95, 1.12, 1.25, -2.25, 52], [1.12, 1.4, 0.6, 1.12, 1.22, -2.25, 52]], lines: ['4 TEMEL İHTİYAÇ', 'ANINDA SARSILIR'], hi: [1] },
  { src: 152.6, cam: [[5.3, 1.9, 0.6, 5.3, 1.95, -3.4, 54], [5.3, 1.95, 0.1, 5.3, 2.0, -3.4, 54]], lines: ['BEYNİNDE ALARM', 'ÇALIYOR'], hi: [1] },
  { src: 352.4, lines: ['KAÇMAK İÇİN', 'TİKİ KAPATIYORUZ'], hi: [1] },
  { src: 312.5, cam: [[0.0, 1.34, -0.85, 0.0, 1.3, -3.15, 46], [0.0, 1.33, -1.1, 0.0, 1.3, -3.15, 46]], lines: ['ASIL SEBEP NE?', 'CEVABI VİDEODA'], hi: [1], bubble: true },
];
export const DUR = BEATS.length * BEAT;
export const CUES = [];
const mapT = (t) => { const b = Math.min(BEATS.length - 1, Math.floor(t / BEAT)); return { b, T: BEATS[b].src + (t - b * BEAT) }; };

let inst = null;
export async function setup(ctx) {
  // uzun videonun sahneleri; dikey vuruşların penceresinde kendi kameraları yerine dikey kamera
  const scenes = SCENES_A.concat(SCENES_B).map((s) => {
    return { ...s, cams: s.cams.slice() };
  });
  scenes.forEach((s, i) => { s.b = i + 1 < scenes.length ? scenes[i + 1].a : 1e9; });
  for (const bt of BEATS) {
    if (!bt.cam) continue;
    const s = scenes.find((x) => bt.src >= x.a && bt.src < x.b);
    s.cams = s.cams.filter((c) => c.t < bt.src - 1.2 || c.t > bt.src + BEAT + 0.6);
    s.cams.push({ t: bt.src, c: bt.cam[0], dur: 0.02 }, { t: bt.src + BEAT, c: bt.cam[1], dur: BEAT - 0.05 });
    s.cams.sort((p, q) => p.t - q.t);
  }
  scenes.forEach((s) => { delete s.b; });
  inst = createStage3(ctx, scenes, LOOKS, { mascotTalk: (T) => flap(ctx.env, T), charScale: 1, povFov: 64, povLift: 0.02 });
}
export function frame(t, ctx) { const { T } = mapT(t); return inst.frame(T, ctx); }

// ---------- ekran yazısı + bağlantı alanı ----------
const FONT = (fs, wt = 900) => `${wt} ${Math.round(fs)}px "Segoe UI Black", "Arial Black", sans-serif`;
const BUBBLES = GFX_A.concat(GFX_B).filter((it) => it.kind === 'bubble');
export function overlay(g, t, ctx) {
  const W = ctx.W, H = ctx.H, { b, T } = mapT(t), bt = BEATS[b], lt = t - b * BEAT;
  // uzun videodaki düşünce balonu (yalnız işaretli vuruşta), dikey kadraja uygun boyda
  if (bt.bubble) drawGfx(g, T, ctx, BUBBLES.map((it) => ({ ...it, fs: 0.022 })));
  // vuruş yazısı: pop + vurgu satırı altın
  {
    const p = Math.min(1, lt / 0.28), out = b === BEATS.length - 1 ? 1 : Math.min(1, (BEAT - lt) / 0.16);
    const pop = 1 + 2.4 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);
    g.save(); g.globalAlpha = Math.min(1, p * 1.6) * Math.min(1, out * 1.6);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    let fs = Math.round(W * 0.094); g.font = FONT(fs);
    const wmax = Math.max(...bt.lines.map((l) => g.measureText(l).width)); if (wmax > W * 0.9) { fs = Math.floor(fs * W * 0.9 / wmax); g.font = FONT(fs); }
    bt.lines.forEach((ln, i) => {
      const y = H * 0.165 + i * fs * 1.1;
      g.save(); g.translate(W / 2, y); g.scale(pop, pop);
      g.lineWidth = fs * 0.2; g.strokeStyle = '#1a1220'; g.strokeText(ln, 0, 0);
      g.fillStyle = bt.hi.includes(i) ? '#ffcb66' : '#ffffff'; g.fillText(ln, 0, 0);
      g.restore();
    });
    g.restore();
  }
  // bağlantı alanı (tüm hikâye boyunca sabit; en altta DEĞİL): çağrı + zıplayan ok + kesikli çıkartma alanı + alt yazı
  {
    const k = Math.min(1, t / 0.35), bob = Math.sin(t * 7) * H * 0.003;
    g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle';
    const cy = H * 0.69, cfs = W * 0.048; g.font = FONT(cfs); const cw = g.measureText('TAM VİDEOYU İZLE').width + W * 0.1, ch = cfs * 1.5;
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.beginPath(); g.roundRect(W / 2 - cw / 2, cy - ch / 2, cw, ch, ch / 2); g.fillStyle = '#ffcb66'; g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = '#1a1220'; g.lineWidth = W * 0.0055; g.stroke(); g.fillStyle = '#1a1d4a'; g.fillText('TAM VİDEOYU İZLE', W / 2, cy + 2);
    const ay = cy + ch / 2 + H * 0.012 + bob, s = W * 0.037;
    g.beginPath(); g.moveTo(W / 2 - s, ay); g.lineTo(W / 2 + s, ay); g.lineTo(W / 2, ay + s * 1.25); g.closePath(); g.lineJoin = 'round'; g.lineWidth = W * 0.0065; g.stroke(); g.fillStyle = '#ffcb66'; g.fill();
    const sw = W * 0.574, sh = H * 0.073, sx = W / 2 - sw / 2, sy = H * 0.745;
    g.setLineDash([W * 0.02, W * 0.013]); g.beginPath(); g.roundRect(sx, sy, sw, sh, sh * 0.22); g.fillStyle = 'rgba(20,16,40,.28)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = W * 0.0046; g.stroke(); g.setLineDash([]);
    g.font = FONT(W * 0.026, 800); g.lineWidth = W * 0.008; g.strokeStyle = 'rgba(26,18,32,.85)'; g.strokeText('8 dk • Deneyler ve çözüm', W / 2, sy + sh + H * 0.02); g.fillStyle = '#fff'; g.fillText('8 dk • Deneyler ve çözüm', W / 2, sy + sh + H * 0.02);
    g.restore();
  }
}
