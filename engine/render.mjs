// render.mjs — frame-exact capture: puppeteer calls window.render(t) for every frame, pipes PNGs into ffmpeg.
//   node render.mjs <story>                                   full video -> stories/<story>/out/<name>.mp4
//   node render.mjs <story> --chapter=N [--format=short|long] [--reel] [--force]
//   node render.mjs <story> --chapters=all [--format=long] [--force]
//   node render.mjs <story> --stills=1,5.5,12 [--format=short|long]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
import { findChrome } from './chrome.mjs';
import { validateManifest, formatValidationReport } from '../pipeline/validate_manifest.mjs';
import { findManifestForStory } from '../pipeline/history.mjs';
import { PRODUCTION_LOG_DIR } from '../pipeline/config.mjs';
import { computeChapterHash, shouldSkipChapter, writeChapterHash } from '../pipeline/chapter_cache.mjs';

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

const videoFormat = (args.format === 'long' || args.format === 'short')
  ? args.format
  : (activeManifest?.format === 'long' ? 'long' : 'short');
const isReel = Boolean(args.reel);
const forceRender = Boolean(args.force);
const viewW = videoFormat === 'long' ? 960 : 540;
const viewH = videoFormat === 'long' ? 540 : 960;
const manifestQuery = manifestPath && fs.existsSync(manifestPath)
  ? `&manifest=${encodeURIComponent('/' + path.relative(path.join(here, '..'), manifestPath).replace(/\\/g, '/'))}`
  : '';

function buildSrtFromWords(ws, offset, maxDur, fmt) {
  if (!ws || ws.length === 0) return '';
  const grp = [];
  if (fmt === 'long') {
    let buf = [];
    for (let i = 0; i < ws.length; i++) {
      const w = ws[i];
      const clean = String(w.word || '').replace(/^"|"$/g, '');
      if (!clean) continue;
      buf.push({ clean, start: w.start, end: w.end });
      const next = ws[i + 1];
      const gap = next ? next.start - w.end : 9;
      const endsSentence = /[.?!"]$/.test(w.word);
      const endsClause = /[,;:]$/.test(w.word) && buf.length >= 3;
      const text = buf.map(x => x.clean).join(' ');
      if (buf.length >= 6 || endsSentence || endsClause || gap >= 0.35 || text.length >= 44 || !next) {
        grp.push({ text, start: Math.max(0, buf[0].start - offset), end: Math.min(maxDur, buf[buf.length - 1].end - offset) });
        buf = [];
      }
    }
  } else {
    for (let i = 0; i < ws.length; i++) {
      const w = ws[i], n = ws[i + 1];
      const cW = w.word.replace(/^"|"$/g, ''), cN = n ? n.word.replace(/^"|"$/g, '') : '';
      const pair = n ? cW + ' ' + cN : '', gap = n ? n.start - w.end : 9;
      if (n && gap < 0.18 && !/[.,:;!?"]$/.test(w.word) && pair.length <= 16) {
        grp.push({ text: pair, start: Math.max(0, w.start - offset), end: Math.min(maxDur, n.end - offset) }); i++;
      } else {
        grp.push({ text: cW, start: Math.max(0, w.start - offset), end: Math.min(maxDur, w.end - offset) });
      }
    }
  }
  const ts = s => {
    const ms = Math.max(0, Math.round(s * 1000));
    const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
    const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
    const sec = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
    return `${h}:${m}:${sec},${String(ms % 1000).padStart(3, '0')}`;
  };
  return grp.map((g, i) => `${i + 1}\n${ts(g.start)} --> ${ts(g.end)}\n${g.text}\n`).join('\n');
}

function formatYtTs(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}

function hasAudioStream(filePath) {
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', filePath], { encoding: 'utf8' });
    return out.trim().length > 0;
  } catch {
    return false;
  }
}

async function renderWindowToMp4({ page, meta, from, to, outMp4, audioPath, audioOffset = 0, extraHookWav = null, extraOutroWav = null }) {
  const FPS = meta.FPS, N = Math.max(1, Math.round((to - from) * FPS));
  const silent = outMp4.replace(/\.mp4$/, '_video.mp4');
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(args.crf || 16), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t1 = Date.now();
  for (let i = 0; i < N; i++) {
    const t = from + i / FPS;   // --from penceresi gerçek zamandan başlar
    const url = await page.evaluate(t => { window.render(t); return document.getElementById('out').toDataURL('image/png'); }, t);
    const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 30 === 0) process.stdout.write(`frame ${i}/${N}  ${((Date.now() - t1) / 1000).toFixed(0)} s\r`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log(`\n${N} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s`);

  let effectiveAudio = audioPath;
  let tempSpliced = null;
  if (extraHookWav || extraOutroWav) {
    const parts = [];
    if (extraHookWav && fs.existsSync(extraHookWav)) parts.push(extraHookWav);
    if (audioPath && fs.existsSync(audioPath)) {
      const chWav = outMp4.replace(/\.mp4$/, '_ch_aud.wav');
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(audioOffset), '-t', String(to - from), '-i', audioPath, '-ar', '48000', '-ac', '2', chWav]);
      parts.push(chWav);
    }
    if (extraOutroWav && fs.existsSync(extraOutroWav)) parts.push(extraOutroWav);
    if (parts.length > 0) {
      tempSpliced = outMp4.replace(/\.mp4$/, '_spliced.wav');
      const inputs = parts.flatMap(p => ['-i', p]);
      const filter = parts.map((_, i) => `[${i}:a]`).join('') + `concat=n=${parts.length}:v=0:a=1[aout]`;
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filter, '-map', '[aout]', tempSpliced]);
      effectiveAudio = tempSpliced;
      audioOffset = 0;
    }
  }

  if (effectiveAudio && fs.existsSync(effectiveAudio)) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-ss', String(audioOffset), '-t', String(to - from), '-i', effectiveAudio, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', 'apad', '-c:a', 'aac', '-b:a', '256k', '-t', String(N / FPS), outMp4]);  // ses kısaysa sessizlikle doldur: video (outro kuyruğu) asla kırpılmaz
    fs.unlinkSync(silent);
  } else {
    fs.renameSync(silent, outMp4);
  }
  if (tempSpliced && fs.existsSync(tempSpliced)) fs.unlinkSync(tempSpliced);
  const chAudTmp = outMp4.replace(/\.mp4$/, '_ch_aud.wav');
  if (fs.existsSync(chAudTmp)) fs.unlinkSync(chAudTmp);
}

const CHROME = findChrome();
const ANGLE = process.platform === 'win32' ? ['--use-angle=d3d11'] : process.platform === 'darwin' ? ['--use-angle=metal'] : [];
const { server, port } = await startServer();
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 0,
  args: ['--ignore-gpu-blocklist', ...ANGLE, '--enable-gpu-rasterization', '--hide-scrollbars', '--force-device-scale-factor=1'] });

try {
  const chaptersPath = path.join(SD, 'chapters.json');
  const hasChaptersFile = fs.existsSync(chaptersPath);
  const chapterMode = args.chapters === 'all' ? 'all' : (args.chapter ? Number(args.chapter) : null);

  if (chapterMode !== null) {
    if (!hasChaptersFile) {
      throw new Error(`Bölümlü render için ${chaptersPath} bulunamadı.`);
    }
    const rawCh = JSON.parse(fs.readFileSync(chaptersPath, 'utf-8'));
    const chapters = Array.isArray(rawCh) ? rawCh : (rawCh.chapters || []);
    const indices = chapterMode === 'all'
      ? chapters.map((_, i) => i + 1)
      : [chapterMode];

    const wordsFile = path.join(SD, 'voice', 'words.json');
    const allWords = fs.existsSync(wordsFile) ? (JSON.parse(fs.readFileSync(wordsFile, 'utf-8')).words || []) : [];
    const mix = path.join(SD, 'audio', 'mix.wav');
    const renderedChapterFiles = [];

    for (const chNum of indices) {
      const ch = chapters[chNum - 1];
      if (!ch) throw new Error(`Geçersiz bölüm numarası: ${chNum}`);
      const chId = ch.id || `ch${String(chNum).padStart(2, '0')}`;
      const chStart = Number(ch.start ?? ch.start_sec ?? 0);
      const chEnd = Number(ch.end);
      const chWords = allWords.filter(w => w.end > chStart && w.start < chEnd);

      const outSubdir = isReel ? path.join(OUT, 'reels') : path.join(OUT, 'chapters');
      const outName = isReel
        ? `${chId}_reel${scale !== 1 ? `_x${scale}` : ''}`
        : `${chId}_${videoFormat}${scale !== 1 ? `_x${scale}` : ''}`;
      const outMp4 = path.join(outSubdir, `${outName}.mp4`);
      const outSrt = path.join(outSubdir, `${outName}.tr_TR.srt`);
      const hashPath = path.join(outSubdir, `${outName}.hash.json`);

      const currentHash = computeChapterHash({
        storyDir: SD,
        chapterMeta: ch,
        format: videoFormat,
        scale,
        reel: isReel,
        manifestPath,
        wordsSlice: chWords,
      });

      if (shouldSkipChapter({ outMp4Path: outMp4, hashPath, currentHash, force: forceRender })) {
        console.log(`[ATLANDI - HASH DEĞİŞMEDİ] ${chId} (${outMp4})`);
        renderedChapterFiles.push({ ch, chId, chStart, chEnd, outMp4, outSrt });
        continue;
      }

      const page = await browser.newPage();
      page.on('pageerror', e => console.log('PAGEERROR', e.message));
      page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('CONSOLE', m.text()); });
      await page.setViewport({ width: viewW, height: viewH });
      const reelParam = isReel ? '&reel=1' : '';
      await page.goto(`http://127.0.0.1:${port}/engine/index.html?story=${story}&capture=1&scale=${scale}&format=${videoFormat}&chapter=${chNum}${reelParam}${manifestQuery}`, { waitUntil: 'load' });
      await page.waitForFunction(() => window.__ready, { timeout: 120000 });
      const meta = await page.evaluate(() => window.__meta);

      const hookWav = isReel ? path.join(SD, 'voice', `reel_${chId}_hook.wav`) : null;
      const outroWav = isReel ? path.join(SD, 'voice', `reel_${chId}_outro.wav`) : null;
      await renderWindowToMp4({
        page,
        meta,
        from: 0,
        to: meta.DUR,
        outMp4,
        audioPath: mix,
        audioOffset: chStart,
        extraHookWav: hookWav,
        extraOutroWav: outroWav,
      });
      await page.close();

      const srtText = buildSrtFromWords(chWords, chStart, meta.DUR, videoFormat);
      if (srtText) fs.writeFileSync(outSrt, srtText, 'utf-8');
      writeChapterHash(hashPath, { hash: currentHash, chapter: chId, format: videoFormat, scale, reel: isReel, updated_at: new Date().toISOString() });
      console.log('->', outMp4);
      renderedChapterFiles.push({ ch, chId, chStart, chEnd, outMp4, outSrt });
    }

    if (chapterMode === 'all') {
      const baseName = (activeManifest?.story_slug || story) + (scale !== 1 ? `_x${scale}` : '');
      const finalMp4 = path.join(OUT, `${baseName}.mp4`);
      const finalSrt = path.join(OUT, `${baseName}.tr_TR.srt`);

      if (renderedChapterFiles.length === 1) {
        fs.copyFileSync(renderedChapterFiles[0].outMp4, finalMp4);
      } else {
        const inputs = renderedChapterFiles.flatMap(f => ['-i', f.outMp4]);
        const vTags = renderedChapterFiles.map((_, i) => `[${i}:v]`).join('');
        const vFilter = `${vTags}concat=n=${renderedChapterFiles.length}:v=1:a=0[vout]`;
        const allHaveAudio = renderedChapterFiles.every(f => hasAudioStream(f.outMp4));
        const totalDur = renderedChapterFiles.reduce((acc, f) => acc + (f.chEnd - f.chStart), 0);

        if (allHaveAudio) {
          let aFilter = '';
          let prev = '[0:a]';
          for (let i = 1; i < renderedChapterFiles.length; i++) {
            const outLbl = i === renderedChapterFiles.length - 1 ? '[across]' : `[a${i}]`;
            aFilter += `${prev}[${i}:a]acrossfade=d=0.2:c1=tri:c2=tri${outLbl};`;
            prev = outLbl;
          }
          aFilter += `[across]apad=whole_dur=${totalDur.toFixed(3)}[aout]`;
          execFileSync('ffmpeg', [
            '-y', '-loglevel', 'error', ...inputs,
            '-filter_complex', `${vFilter};${aFilter}`,
            '-map', '[vout]', '-map', '[aout]',
            '-c:v', 'libx264', '-preset', 'slow', '-crf', String(args.crf || 16), '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', finalMp4,
          ]);
        } else {
          execFileSync('ffmpeg', [
            '-y', '-loglevel', 'error', ...inputs,
            '-filter_complex', vFilter,
            '-map', '[vout]',
            '-c:v', 'libx264', '-preset', 'slow', '-crf', String(args.crf || 16), '-pix_fmt', 'yuv420p',
            '-movflags', '+faststart', finalMp4,
          ]);
        }
      }

      const fullSrt = buildSrtFromWords(allWords, 0, chapters[chapters.length - 1].end, videoFormat);
      if (fullSrt) fs.writeFileSync(finalSrt, fullSrt, 'utf-8');

      // YouTube bölüm zaman damgaları dosyası
      const ytText = chapters.map(c => `${formatYtTs(c.start ?? c.start_sec ?? 0)} ${c.title}`).join('\n') + '\n';
      const ytOutPath = path.join(OUT, 'chapters_youtube.txt');
      fs.writeFileSync(ytOutPath, ytText, 'utf-8');
      if (activeManifest?.id) {
        const videoLogDir = path.join(PRODUCTION_LOG_DIR, `video_${activeManifest.id}`);
        if (fs.existsSync(videoLogDir)) {
          fs.writeFileSync(path.join(videoLogDir, 'chapters_youtube.txt'), ytText, 'utf-8');
        }
      }
      console.log('->', finalMp4);
      if (fullSrt) console.log('->', finalSrt);
      console.log('->', ytOutPath);
    }
  } else {
    // Mevcut tek parça video / stills / cues akışı (kısa videolarla %100 uyumlu)
    const page = await browser.newPage();
    page.on('pageerror', e => console.log('PAGEERROR', e.message));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('CONSOLE', m.text()); });
    await page.setViewport({ width: viewW, height: viewH });
    await page.goto(`http://127.0.0.1:${port}/engine/index.html?story=${story}&capture=1&scale=${scale}&format=${videoFormat}${args.nocap ? '&nocap=1' : ''}${manifestQuery}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready, { timeout: 120000 });
    const meta = await page.evaluate(() => window.__meta);
    fs.mkdirSync(path.join(SD, 'audio'), { recursive: true });
    fs.writeFileSync(path.join(SD, 'audio', 'cues.json'), JSON.stringify({ DUR: meta.DUR, cues: meta.CUES }, null, 1));
    if (args.cues) {
      console.log('cues written');
    } else if (args.stills) {
      const times = args.stills.split(',').map(Number);
      const dir = path.join(OUT, 'stills'); fs.mkdirSync(dir, { recursive: true });
      const files = [];
      for (const t of times) {
        const url = await page.evaluate(t => { window.render(t); return document.getElementById('out').toDataURL('image/png'); }, t);
        const f = path.join(dir, `s_${videoFormat}_${t.toFixed(2)}.png`);
        fs.writeFileSync(f, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
        files.push(f);
      }
      const cols = Math.min(files.length, +(args.cols || 5));
      const inputs = files.flatMap(f => ['-i', f]);
      const tileW = videoFormat === 'long' ? 640 : 360;
      const tileH = videoFormat === 'long' ? 360 : 640;
      const lay = files.map((_, i) => `${(i % cols) * tileW}_${Math.floor(i / cols) * tileH}`).join('|');
      const sheet = path.join(OUT, args.name || `stills_${videoFormat}.jpg`);
      const scaleF = files.map((_, i) => `[${i}:v]scale=${tileW}:${tileH}[v${i}]`).join(';');
      const filt = files.length === 1 ? `[0:v]scale=${tileW}:${tileH}` : `${scaleF};${files.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${files.length}:layout=${lay}:fill=black`;
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filt, '-q:v', '3', sheet]);
      console.log('sheet', sheet);
    } else {
      const from = +(args.from || 0), to = +(args.to || meta.DUR);
      const name = args.name || meta.NAME + (scale !== 1 ? `_x${scale}` : '');
      const mix = path.join(SD, 'audio', 'mix.wav');
      const final = path.join(OUT, name + '.mp4');
      await renderWindowToMp4({ page, meta, from, to, outMp4: final, audioPath: mix, audioOffset: from });
      const wordsFile = path.join(SD, 'voice', 'words.json');
      let producedSrtPath = null;
      if (fs.existsSync(wordsFile)) {
        const wData = JSON.parse(fs.readFileSync(wordsFile, 'utf-8'));
        const ws = (wData.words || []).filter(w => w.end > from && w.start < to);
        const srt = buildSrtFromWords(ws, from, to - from, videoFormat);
        if (srt) {
          const srtPath = path.join(OUT, name + '.tr_TR.srt');
          fs.writeFileSync(srtPath, srt, 'utf-8');
          producedSrtPath = srtPath;
          console.log('->', srtPath);
        }
      }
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
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
