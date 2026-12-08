// promo_story.mjs — uzun videonun gerçek görüntülerinden 9:16 tanıtım hikâyesi (story) üretir.
// Kullanım: node tools/promo_story.mjs stories/<ad>/promo.json
// Düzen (1080x1920, story arayüzü güvenli alanları): üst 250 px boş (profil/ilerleme çubuğu) · hook yazısı 270–450 ·
// klip penceresi (bulanık aynı klip arka planda) 470–1323 · "tam video" çağrısı · BAĞLANTI ÇIKARTMASI ALANI (~%76–83, çok altta değil) ·
// alt 1700+ boş (yanıt çubuğu). Klipler arası kayan geçiş; müzik videonun kendi bestesinden.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';
const require = createRequire(path.resolve('engine/package.json'));
const puppeteer = require('puppeteer-core');

const cfgPath = process.argv[2]; const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const DIR = path.dirname(cfgPath), OUT = path.join(DIR, 'out'), TMP = path.join(OUT, 'layers'); fs.mkdirSync(TMP, { recursive: true });
const W = 1080, H = 1920, WX = 60, WY = 470, WW = 960, WH = 853;   // klip penceresi (1215x1080 kesit → 960x853)
const CTA_Y = 1366, SLOT = { x: 230, y: 1482, w: 620, h: 140 };
const D = cfg.clipDur, XF = cfg.xfade, N = cfg.beats.length, TOTAL = +(N * D - (N - 1) * XF).toFixed(3);
const start = (i) => i * (D - XF);

const CHROME = process.env.CHROME_PATH || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--force-device-scale-factor=1'] });
const page = await browser.newPage(); await page.setViewport({ width: W, height: H });
await page.setContent('<html><body style="margin:0;background:transparent"><canvas id="c" width="1080" height="1920"></canvas></body></html>');
const logo = 'data:image/jpeg;base64,' + fs.readFileSync(cfg.logo).toString('base64');

// tarayıcıda çizip PNG olarak kaydet
async function layer(name, fnSrc, arg = {}) {
  const url = await page.evaluate(async (src, arg, W, H) => {
    const c = document.getElementById('c'); const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    const f = new Function('g', 'W', 'H', 'a', 'return (async () => {' + src + '})()'); await f(g, W, H, arg); return c.toDataURL('image/png');
  }, fnSrc, arg, W, H);
  const p = path.join(TMP, name + '.png'); fs.writeFileSync(p, Buffer.from(url.split(',')[1], 'base64')); return p;
}
const HELP = `
  const F = (s, w = 900) => w + ' ' + s + 'px "Arial Black", "Segoe UI Black", sans-serif';
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const GOLD = '#ffcb66', INK = '#1a1220', NAVY = '#1a1d4a';
`;
// 1) sabit katman: pencere çerçevesi + rozet + kanal + çağrı + bağlantı alanı + alt yazı
const base = await layer('base', HELP + `
  const {WX, WY, WW, WH, CTA_Y, SLOT, tag, cta, sub, channel, logo} = a;
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 14; rr(WX, WY, WW, WH, 34); g.strokeStyle = 'rgba(0,0,0,0.01)'; g.lineWidth = 2; g.stroke(); g.restore();
  rr(WX - 3, WY - 3, WW + 6, WH + 6, 36); g.strokeStyle = GOLD; g.lineWidth = 7; g.stroke();
  // rozet: YENİ VİDEO (pencerenin sol üstüne taşar)
  g.font = F(34); const tw = g.measureText(tag).width + 56; rr(WX + 28, WY - 26, tw, 54, 27); g.fillStyle = '#e23b3b'; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tag, WX + 28 + tw / 2, WY + 2);
  // kanal: logo + ad (pencerenin sağ altında)
  const img = new Image(); img.src = logo; await img.decode(); const lr = 34, ly = WY;
  g.font = F(28, 800); const nw = g.measureText(channel).width; const pw = nw + lr * 2 + 44; rr(WX + WW - pw - 26, ly - lr - 4, pw, lr * 2 + 8, lr + 4); g.fillStyle = 'rgba(26,29,74,.95)'; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
  const cx = WX + WW - pw - 26 + lr + 6; g.save(); g.beginPath(); g.arc(cx, ly, lr, 0, 7); g.clip(); g.drawImage(img, cx - lr, ly - lr, lr * 2, lr * 2); g.restore(); g.beginPath(); g.arc(cx, ly, lr, 0, 7); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(channel, cx + lr + 16, ly + 2);
  // çağrı
  g.font = F(52); const cw = g.measureText(cta).width + 110; rr((W - cw) / 2, CTA_Y - 36, cw, 76, 38); g.fillStyle = GOLD; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.fillStyle = NAVY; g.textAlign = 'center'; g.fillText(cta, W / 2, CTA_Y + 3);
  // bağlantı çıkartması alanı: kesikli çerçeve (çıkartma buraya konur)
  g.setLineDash([22, 14]); rr(SLOT.x, SLOT.y, SLOT.w, SLOT.h, 30); g.fillStyle = 'rgba(255,255,255,.10)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.stroke(); g.setLineDash([]);
  g.font = F(28, 800); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillText(sub, W / 2, SLOT.y + SLOT.h + 44);
`, { WX, WY, WW, WH, CTA_Y, SLOT, tag: cfg.tag, cta: cfg.cta, sub: cfg.sub, channel: cfg.channel, logo });
// 2) pencere maskesi (yuvarlak köşe)
const mask = await layer('mask', HELP + `g.fillStyle = '#fff'; rr(0, 0, a.WW, a.WH, 34); g.fill();`, { WW, WH });
// 3) aşağı ok (zıplar)
const arrow = await layer('arrow', HELP + `g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(540 - 40, 10); g.lineTo(540 + 40, 10); g.lineTo(540, 58); g.closePath(); g.stroke(); g.fill();`);
// 4) vuruş yazıları
const texts = [];
for (const [i, b] of cfg.beats.entries()) {
  texts.push(await layer('txt' + i, HELP + `
    const lines = a.lines; let fs = 104; g.font = F(fs); const wmax = Math.max(...lines.map((l) => g.measureText(l).width)); if (wmax > 980) { fs = Math.floor(fs * 980 / wmax); g.font = F(fs); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = 455 - (lines.length - 1) * fs * 1.08 - fs * 0.62;
    lines.forEach((ln, k) => { const y = y0 + k * fs * 1.08; g.lineWidth = fs * 0.22; g.strokeStyle = INK; g.strokeText(ln, W / 2, y); g.fillStyle = a.hi.includes(k) ? GOLD : '#fff'; g.fillText(ln, W / 2, y); });
  `, { lines: b.lines, hi: b.hi || [] }));
}
await browser.close();

// ffmpeg birleştirme
const inputs = [], fc = [];
cfg.beats.forEach((b, i) => { inputs.push('-ss', String(b.t), '-t', String(D), '-i', cfg.source); });
const iMask = N, iBase = N + 1, iArrow = N + 2, iTxt0 = N + 3, iMus = N + 3 + N;
inputs.push('-loop', '1', '-i', mask, '-loop', '1', '-t', String(TOTAL), '-i', base, '-loop', '1', '-t', String(TOTAL), '-i', arrow);
texts.forEach((p) => inputs.push('-loop', '1', '-t', String(TOTAL), '-i', p));
inputs.push('-ss', String(cfg.musicFrom), '-t', String(TOTAL), '-i', cfg.music);
fc.push(`[${iMask}:v]format=gray,split=${N}${cfg.beats.map((_, i) => `[m${i}]`).join('')}`);
cfg.beats.forEach((b, i) => {
  fc.push(`[${i}:v]fps=30,setpts=PTS-STARTPTS,split[a${i}][b${i}]`);
  fc.push(`[a${i}]scale=-2:${H},crop=${W}:${H},boxblur=28:2,eq=brightness=-0.2:saturation=1.15[bg${i}]`);
  fc.push(`[b${i}]crop=1215:1080:${b.cropX}:0,scale=${WW}:${WH},format=rgba[fg${i}]`);
  fc.push(`[m${i}]crop=${WW}:${WH}:0:0,trim=duration=${D}[mm${i}]`);
  fc.push(`[fg${i}][mm${i}]alphamerge[fa${i}]`);
  fc.push(`[bg${i}][fa${i}]overlay=${WX}:${WY}:shortest=1,format=yuv420p,setsar=1[v${i}]`);
});
let last = 'v0';
for (let i = 1; i < N; i++) { const out = i === N - 1 ? 'vx' : `x${i}`; fc.push(`[${last}][v${i}]xfade=transition=smoothleft:duration=${XF}:offset=${(start(i)).toFixed(3)}[${out}]`); last = out; }
fc.push(`[${last}][${iBase}:v]overlay=0:0[o0]`);
let cur = 'o0';
cfg.beats.forEach((b, i) => {
  const s = start(i), e = i === N - 1 ? TOTAL : start(i + 1) + XF * 0.5;
  fc.push(`[${iTxt0 + i}:v]format=rgba,fade=t=in:st=${s.toFixed(3)}:d=0.22:alpha=1${i < N - 1 ? `,fade=t=out:st=${Math.max(s, e - 0.18).toFixed(3)}:d=0.18:alpha=1` : ''}[t${i}]`);   // son vuruş sona kadar kalır
  fc.push(`[${cur}][t${i}]overlay=x=0:y='-36*max(0\\,1-(t-${s.toFixed(3)})/0.22)':enable='between(t,${s.toFixed(3)},${e.toFixed(3)})'[o${i + 1}]`); cur = `o${i + 1}`;
});
fc.push(`[${cur}][${iArrow}:v]overlay=x=0:y='${SLOT.y - 78}+6*sin(t*7)'[vout]`);
fc.push(`[${iMus}:a]afade=t=in:st=0:d=0.4,afade=t=out:st=${(TOTAL - 1.2).toFixed(2)}:d=1.2,volume=1.6[aout]`);
const outMp4 = path.join(OUT, cfg.name + '.mp4');
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc.join(';'), '-map', '[vout]', '-map', '[aout]', '-t', String(TOTAL),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', outMp4], { stdio: 'inherit' });
console.log('OK', outMp4, TOTAL + ' s');
