// kapak_yazi_fix.mjs — Gemini dikey kapağında (MASTER §10) bozuk Türkçe başlığı (noktasız İ vb.) silip doğru yazıyla yeniden basar, içeriği %20–80 bandına sığdırır.
// Kullanım: node tools/kapak_yazi_fix.mjs <gemini.jpg> <çıktı.jpg> [ölçek=0.86]  — başlık satırları, satır y'leri (cy) ve temizlenecek bant (y0/y1) kaynağa göre kod içinde ayarlanır.
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(new URL('../engine/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const [inp, out, k = '0.86'] = process.argv.slice(2);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const font = 'data:font/ttf;base64,' + fs.readFileSync('/System/Library/Fonts/SFNSRounded.ttf').toString('base64');
const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--force-device-scale-factor=1'] });
const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
await p.setContent(`<style>@font-face{font-family:R;src:url(${font});font-weight:1 1000}</style><canvas id=c width=1080 height=1920></canvas><span style="font:900 20px R">x</span>`);
const src = 'data:image/jpeg;base64,' + fs.readFileSync(inp).toString('base64');
const url = await p.evaluate(async (src, K) => {
  await document.fonts.load('900 80px R');
  const img = new Image(); img.src = src; await img.decode();
  const W = 1080, s = W / img.width, H = Math.round(img.height * s); // kaynak 1080 genişlikte
  const S = document.createElement('canvas'); S.width = W; S.height = H; const g = S.getContext('2d');
  g.drawImage(img, 0, 0, W, H);
  // 1) başlık bölgesini kenar sütunlarından enterpolasyonla temizle
  const y0 = Math.round(276 * s), y1 = Math.round(612 * s), ny = y1 - y0 + 3;
  const d = g.getImageData(0, y0, W, ny), px = d.data, o0 = g.getImageData(0, y0, W, ny).data;
  const col = (y, x0) => { const c = [0, 0, 0]; for (let x = x0; x < x0 + 10; x++) for (let i = 0; i < 3; i++) c[i] += px[(y * W + x) * 4 + i] / 10; return c; };
  const ref = ny - 1, Lr = col(ref, 2), Rr = col(ref, W - 12), prof = [];
  for (let x = 0; x < W; x++) { const c = [0, 0, 0]; let n = 0; for (let j = Math.max(0, x - 30); j < Math.min(W, x + 31); j++) { n++; for (let i = 0; i < 3; i++) c[i] += o0[(ref * W + j) * 4 + i]; }
    const f = x / (W - 1); prof.push(c.map((v, i) => (v / n) / Math.max(1, Lr[i] * (1 - f) + Rr[i] * f))); }
  for (let y = 0; y < ny - 2; y++) {
    const L = col(y, 2), R = col(y, W - 12), w = Math.pow(y / (ny - 3), 2.2), a = Math.min(1, y / 10);
    for (let x = 0; x < W; x++) { const f = x / (W - 1), o = (y * W + x) * 4;
      for (let i = 0; i < 3; i++) { const v = (L[i] * (1 - f) + R[i] * f) * Math.pow(prof[x][i], w); px[o + i] = o0[o + i] * (1 - a) + v * a; } }
  }
  g.putImageData(d, 0, 0 + y0);
  // 2) başlık
  const lines = [['İKİ MAVİ TİK', '#ffcb66'], ['NEDEN BU KADAR', '#ffffff'], ['ACITIR?', '#ffffff']];
  const cy = [368, 470, 557].map((v) => v * s); let fs = 128;
  g.font = `900 ${fs}px R`; while (g.measureText('NEDEN BU KADAR').width > 0.86 * W) { fs -= 2; g.font = `900 ${fs}px R`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  lines.forEach(([t, c], i) => {
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = fs * 0.22; g.shadowOffsetY = fs * 0.07;
    g.lineWidth = fs * 0.2; g.strokeStyle = '#2a152e'; g.strokeText(t, W / 2, cy[i]); g.restore();
    g.lineWidth = fs * 0.2; g.strokeStyle = '#2a152e'; g.strokeText(t, W / 2, cy[i]);
    g.fillStyle = c; g.fillText(t, W / 2, cy[i]);
  });
  // 3) çıktı 1080x1920: içerik bandını (%20–80) ortala, kenarları kenar sütunlarıyla uzat
  const O = document.getElementById('c'), o = O.getContext('2d');
  o.fillStyle = '#1b2349'; o.fillRect(0, 0, 1080, 1920);
  const top = 205 * s, bot = 1180 * s, cmid = (top + bot) / 2; // kaynaktaki içerik bandı
  const dw = W * K, dh = H * K, dx = (1080 - dw) / 2, dy = 960 - cmid * K;
  o.drawImage(S, 0, 0, 3, H, 0, dy, dx + 2, dh);              // sol kenar uzatma
  o.drawImage(S, W - 3, 0, 3, H, dx + dw - 2, dy, dx + 2, dh); // sağ kenar uzatma
  o.drawImage(S, 0, 0, W, 3, 0, 0, 1080, dy + 2);                // üst
  o.drawImage(S, 0, H - 3, W, 3, 0, dy + dh - 2, 1080, 1920 - dy - dh + 2); // alt
  o.drawImage(S, 0, 3, 3, 3, 0, 0, dx + 1, dy + 1); o.drawImage(S, W - 3, 3, 3, 3, dx + dw - 1, 0, dx + 1, dy + 1);
  o.drawImage(S, 0, H - 6, 3, 3, 0, dy + dh - 1, dx + 1, 1920); o.drawImage(S, W - 3, H - 6, 3, 3, dx + dw - 1, dy + dh - 1, dx + 1, 1920);
  o.drawImage(S, dx, dy, dw, dh);
  return O.toDataURL('image/jpeg', 0.94);
}, src, +k);
await b.close();
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
console.log('OK', out);
