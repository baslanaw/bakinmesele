// render.mjs — frame-exact capture: puppeteer calls window.render(t) for every frame, pipes PNGs into ffmpeg.
//   node render.mjs <story>                      full video  -> stories/<story>/out/<name>.mp4 (with stories/<story>/audio/mix.wav if present)
//   node render.mjs <story> --stills=1,5.5,12    contact sheet of chosen seconds -> stories/<story>/out/stills.jpg
//   options: --scale=0.5 (draft), --from=s --to=s (a part), --crf=16
import puppeteer from 'puppeteer-core';
import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
import { findChrome } from './chrome.mjs';
import { validateManifest, formatValidationReport } from '../pipeline/validate_manifest.mjs';
import { findManifestForStory } from '../pipeline/history.mjs';
import { PRODUCTION_LOG_DIR } from '../pipeline/config.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '').split(/=(.*)/s)).map(([k, v]) => [k, v ?? '1']));
const story = process.argv[2] || 'is-odasi';
const SD = path.join(here, '..', 'stories', story), OUT = path.join(SD, 'out'); fs.mkdirSync(OUT, { recursive: true });
const scale = +(args.scale || 1);

// Varyasyon Sistemi (Kural 1, 11, 12, 13): Render öncesi manifest kapısı
const isFullRender = !args.stills && !args.cues;
const explicitManifestPath = args.manifest ? path.resolve(args.manifest) : null;
const manifestPath = explicitManifestPath || findManifestForStory(story);

let activeManifest = null;
if (!manifestPath || !fs.existsSync(manifestPath)) {
  const msg = `[DURDURULDU] Manifest bulunamadı: "${story}" için manifests/video_<id>.json gerekli (Kural 1 & 11).`;
  if (isFullRender) {
    console.error(msg);
    console.error(`-> Ne değişmeli: Önce "node pipeline/generate_manifest.mjs --id ${story} --konu \"...\" --story ${story}" ile manifest oluşturun veya --manifest=<dosya> verin.`);
    process.exit(1);
  } else {
    console.warn(`[UYARI] ${msg}`);
  }
} else {
  const validation = validateManifest(manifestPath);
  activeManifest = validation.manifest;
  if (!validation.ok) {
    const report = formatValidationReport(validation);
    if (isFullRender) {
      console.error(report);
      process.exit(1);
    } else {
      console.warn(report);
    }
  } else {
    console.log(formatValidationReport(validation));
  }
}

const videoFormat = activeManifest?.format === 'long' ? 'long' : 'short';
const viewW = videoFormat === 'long' ? 960 : 540;
const viewH = videoFormat === 'long' ? 540 : 960;
const manifestQuery = manifestPath && fs.existsSync(manifestPath)
  ? `&manifest=${encodeURIComponent(path.basename(manifestPath))}`
  : '';

const CHROME = findChrome();
const ANGLE = process.platform === 'win32' ? ['--use-angle=d3d11'] : process.platform === 'darwin' ? ['--use-angle=metal'] : [];

const { server, port } = await startServer();
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 0,
  args: ['--ignore-gpu-blocklist', ...ANGLE, '--enable-gpu-rasterization', '--hide-scrollbars', '--force-device-scale-factor=1'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('PAGEERROR', e.message));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('CONSOLE', m.text()); });
await page.setViewport({ width: viewW, height: viewH });
await page.goto(`http://127.0.0.1:${port}/engine/index.html?story=${story}&capture=1&scale=${scale}&format=${videoFormat}${manifestQuery}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready, { timeout: 120000 });
const meta = await page.evaluate(() => window.__meta);
fs.mkdirSync(path.join(SD, 'audio'), { recursive: true });
fs.writeFileSync(path.join(SD, 'audio', 'cues.json'), JSON.stringify({ DUR: meta.DUR, cues: meta.CUES }, null, 1));
if (args.cues) { console.log('cues written'); await browser.close(); server.close(); process.exit(0); }
const grab = async t => {
  const url = await page.evaluate(t => { window.render(t); return document.getElementById('out').toDataURL('image/png'); }, t);
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
};

if (args.stills) {
  const times = args.stills.split(',').map(Number);
  const dir = path.join(OUT, 'stills'); fs.mkdirSync(dir, { recursive: true });
  const files = [];
  for (const t of times) { const f = path.join(dir, `s_${t.toFixed(2)}.png`); fs.writeFileSync(f, await grab(t)); files.push(f); }
  const cols = Math.min(files.length, +(args.cols || 5)), rows = Math.ceil(files.length / cols);
  const inputs = files.flatMap(f => ['-i', f]);
  const tileW = videoFormat === 'long' ? 640 : 360;
  const tileH = videoFormat === 'long' ? 360 : 640;
  const lay = files.map((_, i) => `${(i % cols) * tileW}_${Math.floor(i / cols) * tileH}`).join('|');
  const sheet = path.join(OUT, args.name || 'stills.jpg');
  const scaleF = files.map((_, i) => `[${i}:v]scale=${tileW}:${tileH}[v${i}]`).join(';');
  const filt = files.length === 1 ? `[0:v]scale=${tileW}:${tileH}` : `${scaleF};${files.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${files.length}:layout=${lay}:fill=black`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filt, '-q:v', '3', sheet]);
  console.log('sheet', sheet);
} else {
  const FPS = meta.FPS, from = +(args.from || 0), to = +(args.to || meta.DUR), N = Math.round((to - from) * FPS);
  const name = args.name || meta.NAME + (scale !== 1 ? `_x${scale}` : '');
  const silent = path.join(OUT, name + '_video.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(args.crf || 16), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t1 = Date.now();
  for (let i = 0; i < N; i++) {
    const buf = await grab(from + i / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 30 === 0) process.stdout.write(`frame ${i}/${N}  ${((Date.now() - t1) / 1000).toFixed(0)} s\r`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log(`\n${N} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s`);
  const mix = path.join(SD, 'audio', 'mix.wav');
  const final = path.join(OUT, name + '.mp4');
  if (fs.existsSync(mix)) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-ss', String(from), '-t', String(to - from), '-i', mix, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', final]);
    fs.unlinkSync(silent);
  } else fs.renameSync(silent, final);
  // MASTER-KURALLAR §7.2: Her final video çıktısının yanına <dosyaadi>.tr_TR.srt üret
  const wordsFile = path.join(SD, 'voice', 'words.json');
  let producedSrtPath = null;
  if (fs.existsSync(wordsFile)) {
    const wData = JSON.parse(fs.readFileSync(wordsFile, 'utf-8'));
    const ws = (wData.words || []).filter(w => w.end > from && w.start < to);
    if (ws.length) {
      const grp = [];
      for (let i = 0; i < ws.length; i++) {
        const w = ws[i], n = ws[i + 1];
        const cW = w.word.replace(/^"|"$/g, ''), cN = n ? n.word.replace(/^"|"$/g, '') : '';
        const pair = n ? cW + ' ' + cN : '', gap = n ? n.start - w.end : 9;
        if (n && gap < 0.18 && !/[.,:;!?"]$/.test(w.word) && pair.length <= 16) {
          grp.push({ text: pair, start: Math.max(0, w.start - from), end: Math.min(to - from, n.end - from) }); i++;
        } else {
          grp.push({ text: cW, start: Math.max(0, w.start - from), end: Math.min(to - from, w.end - from) });
        }
      }
      const ts = s => {
        const ms = Math.max(0, Math.round(s * 1000));
        const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
        const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
        const sec = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
        return `${h}:${m}:${sec},${String(ms % 1000).padStart(3, '0')}`;
      };
      const srt = grp.map((g, i) => `${i + 1}\n${ts(g.start)} --> ${ts(g.end)}\n${g.text}\n`).join('\n');
      const srtPath = path.join(OUT, name + '.tr_TR.srt');
      fs.writeFileSync(srtPath, srt, 'utf-8');
      producedSrtPath = srtPath;
      console.log('->', srtPath);
    }
  }
  // Kural 12: Üretim kaydını güncelle
  if (activeManifest?.id) {
    const videoLogDir = path.join(PRODUCTION_LOG_DIR, `video_${activeManifest.id}`);
    if (fs.existsSync(videoLogDir)) {
      fs.writeFileSync(path.join(videoLogDir, 'manifest.json'), JSON.stringify(activeManifest, null, 2), 'utf-8');
      const refsPath = path.join(videoLogDir, 'project_refs.json');
      const prevRefs = fs.existsSync(refsPath) ? JSON.parse(fs.readFileSync(refsPath, 'utf-8')) : {};
      const updatedRefs = {
        ...prevRefs,
        video_id: String(activeManifest.id),
        story_slug: story,
        manifest_path: path.relative(path.join(here, '..'), manifestPath),
        story_file: `stories/${story}/story.js`,
        audio_mix: fs.existsSync(mix) ? `stories/${story}/audio/mix.wav` : null,
        final_video: path.relative(path.join(here, '..'), final),
        srt_file: producedSrtPath ? path.relative(path.join(here, '..'), producedSrtPath) : null,
        rendered_at: new Date().toISOString(),
      };
      fs.writeFileSync(refsPath, JSON.stringify(updatedRefs, null, 2), 'utf-8');
    }
  }
  console.log('->', final);
}
await browser.close(); server.close();
