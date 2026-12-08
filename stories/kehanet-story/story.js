// Kehanet — Instagram/Facebook/TikTok story (9:16, 14.2 sn). Tam videoya yönlendirir.
import * as ch from './chapters/ch01.js';
export const NAME = 'kehanet-story';
export const FPS = 30;
export const WORDS = 'voice/words.json';
export const ENV = 'voice/env.json';
export const LOOK = {};
export const DUR = 14.2;
export const CUES = [0, 2.8, 5.6, 8.8, 11.6].slice(1).map((t) => ({ t: t - 0.25, type: 'whoosh', dur: 0.48 }));
CUES.push({ t: 0.9, type: 'shimmer', dur: 1.0 });
export async function setup(ctx) { ch.setup(ctx); }
export function frame(t, ctx) { return ch.frame(t, ctx); }

// [başlangıç, bitiş, satırlar, vurgulu satır indexleri]
const TEXT = [
  [0.0, 2.8, ['DÜNYA 21 ARALIK', '1954\'TE BİTECEKTİ'], [1]],
  [2.8, 5.6, ['GECE YARISI GELDİ.', 'DAİRE GELMEDİ.'], [1]],
  [5.6, 8.8, ['VAZGEÇMEDİLER.', 'TAM TERSİNE.'], [0]],
  [8.8, 11.6, ['BİLİŞSEL', 'UYUMSUZLUK'], [1]],
  [11.6, 14.2, ['SEN DE YAPIYOR', 'MUSUN?'], [0]],
];
export function overlay(g, t, ctx) {
  const W = ctx.W, H = ctx.H;
  for (const [a, b, lines, hi] of TEXT) {
    if (t < a || t >= b) continue;
    const p = Math.min(1, (t - a) / 0.28), out = Math.min(1, (b - t) / 0.18);
    const pop = 1 + 2.4 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);
    g.save(); g.globalAlpha = Math.min(1, p * 1.6) * Math.min(1, out * 1.6);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    let fs = Math.round(W * 0.094);
    g.font = `900 ${fs}px "Segoe UI Black", "Arial Black", sans-serif`;
    const wmax = Math.max(...lines.map((l) => g.measureText(l).width)); if (wmax > W * 0.9) { fs = Math.floor(fs * W * 0.9 / wmax); g.font = `900 ${fs}px "Segoe UI Black", "Arial Black", sans-serif`; }
    lines.forEach((ln, i) => {
      const y = H * 0.175 + i * fs * 1.1;
      g.save(); g.translate(W / 2, y); g.scale(pop, pop);
      g.lineWidth = fs * 0.2; g.strokeStyle = '#1a1220'; g.strokeText(ln, 0, 0);
      g.fillStyle = hi.includes(i) ? '#ffcb66' : '#ffffff'; g.fillText(ln, 0, 0);
      g.restore();
    });
    g.restore();
  }
  // tüm video boyunca sabit link çubuğu; CTA (alt-orta güvenli alan boş: link sticker buraya)
  {
    const p = Math.min(1, t / 0.4), bob = Math.sin(t * 6) * H * 0.006;
    g.save(); g.globalAlpha = p; g.textAlign = 'center'; g.textBaseline = 'middle';
    const bw = W * 0.82, bh = H * 0.075, bx = (W - bw) / 2, by = H * 0.735;
    g.fillStyle = 'rgba(42,21,46,0.92)'; g.strokeStyle = '#ffcb66'; g.lineWidth = 5;
    g.beginPath(); g.roundRect(bx, by, bw, bh, bh / 2); g.fill(); g.stroke();
    g.font = `900 ${Math.round(bh * 0.46)}px "Segoe UI Black", "Arial Black", sans-serif`;
    g.fillStyle = '#ffffff'; g.fillText('▶ TAM VİDEO · 4 DK', W / 2, by + bh / 2);
    // aşağı ok (sticker alanını gösterir)
    const ax = W / 2, ay = by + bh + H * 0.045 + bob, s = W * 0.07;
    g.fillStyle = '#ffcb66'; g.strokeStyle = '#1a1220'; g.lineWidth = 6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(ax - s, ay - s * 0.4); g.lineTo(ax + s, ay - s * 0.4); g.lineTo(ax, ay + s * 0.9); g.closePath(); g.stroke(); g.fill();
    g.restore();
  }
}
