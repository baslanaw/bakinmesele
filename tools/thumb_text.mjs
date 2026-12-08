// thumb_text.mjs — yazısız AI kapak görseline net kapak yazısı basar (1280x720 JPG, YouTube <2MB).
// Kullanım: node tools/thumb_text.mjs <girdi> <çıktı.jpg> '<json>'
//   json: { "lines": ["YANLIŞ","ALARM"], "hi": [1], "align": "right"|"left"|"center", "x": 0.96, "y": 0.15, "size": 0.105, "tilt": -3 }
//   x,y: ilk satırın hizalama noktası (genişliğin/yüksekliğin oranı) · size: yazı boyu (genişlik oranı) · hi: altın satırlar
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(path.resolve('engine/package.json'));
const puppeteer = require('puppeteer-core');

const [inp, out, js] = process.argv.slice(2); const o = JSON.parse(js || '{}');
const W = 1280, H = 720;
const CHROME = process.env.CHROME_PATH || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--force-device-scale-factor=1'] });
const page = await browser.newPage(); await page.setViewport({ width: W, height: H });
await page.setContent(`<canvas id="c" width="${W}" height="${H}"></canvas>`);
const src = 'data:image/jpeg;base64,' + fs.readFileSync(inp).toString('base64');
const url = await page.evaluate(async (src, o, W, H) => {
  const g = document.getElementById('c').getContext('2d');
  const img = new Image(); img.src = src; await img.decode();
  const s = Math.max(W / img.width, H / img.height); g.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
  const lines = o.lines || []; if (!lines.length) return document.getElementById('c').toDataURL('image/jpeg', 0.93);
  const fs = Math.round(W * (o.size || 0.105)), F = `900 ${fs}px "Arial Black", "Segoe UI Black", sans-serif`;
  g.font = F; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.textAlign = o.align || 'left';
  g.save(); g.translate(W * (o.x ?? 0.05), H * (o.y ?? 0.15)); g.rotate(((o.tilt || 0) * Math.PI) / 180);
  lines.forEach((ln, i) => {
    const y = i * fs * 1.06;
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = fs * 0.25; g.shadowOffsetY = fs * 0.06;
    g.lineWidth = fs * 0.24; g.strokeStyle = '#1a1220'; g.strokeText(ln, 0, y); g.restore();
    g.lineWidth = fs * 0.24; g.strokeStyle = '#1a1220'; g.strokeText(ln, 0, y);
    g.fillStyle = (o.hi || []).includes(i) ? '#ffcb66' : '#ffffff'; g.fillText(ln, 0, y);
  });
  g.restore();
  return document.getElementById('c').toDataURL('image/jpeg', 0.93);
}, src, o, W, H);
await browser.close();
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
console.log('OK', out, Math.round(fs.statSync(out).size / 1024) + ' KB');
