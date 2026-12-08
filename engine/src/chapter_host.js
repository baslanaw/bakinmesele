// chapter_host.js — thin assembler for chaptered long stories (chapters.json + chapters/chNN.js).
// Manages active-chapter lifecycle (setup/dispose), word slicing, inter-chapter whip transitions,
// chapter title badges (3-4 s), and pattern-interrupt overlays.
import { safeZone, clampBoxToSafeZone } from './aspect.js';
import { renderPatternInterrupt } from './pattern_interrupts.js';
import { drawWatermark } from './watermark.js';

function chapterInterrupts(ch) {
  const list = [];
  if (ch?.pattern_interrupt) list.push(ch.pattern_interrupt);
  if (Array.isArray(ch?.pattern_interrupts)) list.push(...ch.pattern_interrupts);
  return list;
}

// Time warp: chapter code (shots, props, clocks, interrupts) is timed against the voice it was first written for.
// ch.warp = [[newLocal, oldLocal], ...] (tools/zaman_esle.py) maps the current narration back onto those times, word by word.
function warpTime(ch, t, toOld = true) {
  const w = ch?.warp;
  if (!Array.isArray(w) || w.length < 2) return t;
  const a = toOld ? 0 : 1, b = toOld ? 1 : 0;
  if (t <= w[0][a]) return w[0][b] + (t - w[0][a]);
  for (let i = 1; i < w.length; i++) {
    if (t <= w[i][a]) {
      const u = (t - w[i - 1][a]) / Math.max(1e-6, w[i][a] - w[i - 1][a]);
      return w[i - 1][b] + u * (w[i][b] - w[i - 1][b]);
    }
  }
  const L = w[w.length - 1];
  return L[b] + (t - L[a]);
}

function disposeObjectTree(root, scene) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      for (const k of Object.keys(m)) {
        const val = m[k];
        if (val && typeof val === 'object' && typeof val.dispose === 'function') val.dispose();
      }
      if (typeof m.dispose === 'function') m.dispose();
    }
  });
  if (root.parent === scene) scene.remove(root);
}


function drawTitleCardLong(g, str, t, dur, ctx) {
  const W = ctx.W, H = ctx.H, m = /^\s*(\d+)\.\s*(.*)$/.exec(str), no = m ? m[1].padStart(2, '0') : '', title = (m ? m[2] : str);
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const inP = ease(t / 0.7), outP = Math.min(1, Math.max(0, (dur - t) / 0.4)), a = outP;
  const x0 = W * 0.075, yc = H * 0.4;
  g.save();
  // yumuşak koyu şerit
  const gr = g.createLinearGradient(0, 0, W * 0.8, 0); gr.addColorStop(0, `rgba(18,8,26,${0.62 * a})`); gr.addColorStop(0.7, `rgba(18,8,26,${0.38 * a})`); gr.addColorStop(1, 'rgba(18,8,26,0)');
  g.fillStyle = gr; g.fillRect(0, yc - H * 0.24 * inP, W * 0.85, H * 0.48 * inP);
  // dev, çizgi-kontur numara
  g.globalAlpha = a * 0.35 * inP; g.font = `900 ${Math.round(H * 0.5)}px "Segoe UI Black", sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.lineWidth = 3; g.strokeStyle = '#ffcb66'; g.strokeText(no, x0 - (1 - inP) * 120, yc + H * 0.02);
  // BÖLÜM etiketi (harf aralıklı)
  g.globalAlpha = a * inP; g.fillStyle = '#ffcb66'; g.font = `800 ${Math.round(H * 0.036)}px "Segoe UI Black", sans-serif`;
  const lab = 'B Ö L Ü M   ' + no.split('').join(' '); g.fillText(lab, x0 + W * 0.012, yc - H * 0.15);
  // büyüyen altın çizgi
  g.fillStyle = '#ffcb66'; g.fillRect(x0 + W * 0.012, yc - H * 0.12, W * 0.26 * ease((t - 0.1) / 0.6), 4);
  // başlık: soldan sağa açılan maske
  const fs = Math.round(H * 0.105); g.font = `900 ${fs}px "Segoe UI Black", sans-serif`; const tw = Math.min(g.measureText(title).width, W * 0.8);
  g.save(); g.beginPath(); g.rect(x0, yc - fs, (tw + 40) * ease((t - 0.25) / 0.7), fs * 2.4); g.clip();
  g.globalAlpha = a; g.lineJoin = 'round'; g.lineWidth = fs * 0.14; g.strokeStyle = '#2a152e'; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = fs * 0.2;
  g.strokeText(title, x0 + W * 0.012, yc + fs * 0.1, W * 0.8); g.shadowBlur = 0; g.fillStyle = '#ffffff'; g.fillText(title, x0 + W * 0.012, yc + fs * 0.1, W * 0.8);
  g.restore(); g.restore();
}
function drawTitleCard(g, text, t, dur, ctx, zone) {
  const str = String(text || '').trim();
  if (!str) return;
  const isLong = ctx.format === 'long';
  if (isLong) { drawTitleCardLong(g, str, t, dur, ctx); return; }
  const inP = Math.min(1, t / 0.45);
  const outP = Math.min(1, Math.max(0, (dur - t) / 0.35));
  const back = 1 + 2.7 * Math.pow(inP - 1, 3) + 1.9 * Math.pow(inP - 1, 2); // overshoot
  const scale = Math.max(0.01, (0.55 + 0.45 * back) * (1 + (1 - outP) * 0.25));
  const fs = Math.round(isLong ? ctx.H * 0.11 : ctx.W * 0.105);
  const maxW = zone.width * 0.96;
  g.save();
  g.font = `900 ${fs}px "Segoe UI Black", sans-serif`;
  const words = str.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (cur && g.measureText(test).width > maxW) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  const lh = fs * 1.08;
  const cx = ctx.W / 2;
  const cy = ctx.H * (isLong ? 0.30 : 0.18);
  g.globalAlpha = Math.min(1, inP * 2) * Math.min(1, outP * 1.6);
  g.translate(cx, cy);
  g.scale(scale, scale);
  g.rotate((1 - Math.min(inP, 1)) * -0.05);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = fs * 0.2;
  g.strokeStyle = '#2a152e';
  g.shadowColor = 'rgba(20, 8, 26, 0.6)';
  g.shadowBlur = fs * 0.2;
  lines.forEach((ln, i) => {
    const y = (i - (lines.length - 1) / 2) * lh;
    g.strokeText(ln, 0, y, maxW);
    g.shadowBlur = 0;
    g.fillStyle = i === lines.length - 1 && lines.length > 1 ? '#ffcb66' : '#ffffff';
    g.fillText(ln, 0, y, maxW);
  });
  g.restore();
}

export function createChapterStory({ slug, fps = 30, loaders = {} }) {
  let chapters = [];
  let modules = {};
  let activeIdx = -1;
  let activeChapterObj = null;
  let isolatedChapterIdx = null;

  const state = {
    NAME: slug,
    FPS: fps,
    DUR: 0,
    CUES: [],
    LOOK: {},
    async setup(ctx) {
      const chJson = await (await fetch(`/stories/${slug}/chapters.json`)).json();
      state.title = Array.isArray(chJson) ? null : (chJson.title || null);
      chapters = Array.isArray(chJson) ? chJson : (chJson.chapters || []);
      if (chapters.length === 0) throw new Error(`${slug}/chapters.json boş.`);

      if (ctx.chapter !== null && ctx.chapter !== undefined) {
        const idx = ctx.chapter - 1;
        if (idx < 0 || idx >= chapters.length) {
          throw new Error(`Geçersiz bölüm numarası: ${ctx.chapter}`);
        }
        isolatedChapterIdx = idx;
        const ch = chapters[idx];
        state.DUR = Number((ch.end - ch.start).toFixed(3));
        // Slice words and env to local chapter time [0 .. DUR]
        ctx.words = (ctx.words || [])
          .filter((w) => w.end > ch.start && w.start < ch.end)
          .map((w) => ({
            ...w,
            start: Math.max(0, Number((w.start - ch.start).toFixed(3))),
            end: Math.min(state.DUR, Number((w.end - ch.start).toFixed(3))),
          }));
        if (Array.isArray(ctx.env) && ctx.env.length > 0) {
          const i0 = Math.max(0, Math.floor(ch.start * fps));
          const i1 = Math.min(ctx.env.length, Math.ceil(ch.end * fps));
          ctx.env = ctx.env.slice(i0, i1);
        }
        const loader = loaders[ch.id] || (() => import(`/stories/${slug}/chapters/${ch.id}.js`));
        modules[ch.id] = await loader();
        activeIdx = 0;
        activeChapterObj = modules[ch.id];
        await activeChapterObj.setup(ctx, ch);
        if (activeChapterObj.LOOK) Object.assign(state.LOOK, activeChapterObj.LOOK);
      } else {
        state.DUR = Number(chapters[chapters.length - 1].end);
        // Preload module imports (lightweight JS); Three.js scene setup/dispose still runs lazily per chapter!
        for (const ch of chapters) {
          const loader = loaders[ch.id] || (() => import(`/stories/${slug}/chapters/${ch.id}.js`));
          modules[ch.id] = await loader();
          if (modules[ch.id].LOOK) Object.assign(state.LOOK, modules[ch.id].LOOK);
        }
        activeIdx = 0;
        activeChapterObj = modules[chapters[0].id];
        await activeChapterObj.setup(ctx, chapters[0]);
      }

      // Build audio cues: chapter whip transitions + pattern interrupts (mutate in-place so `export const CUES = story.CUES` keeps reference)
      state.CUES.length = 0;
      const activeList = isolatedChapterIdx !== null ? [chapters[isolatedChapterIdx]] : chapters;
      const offset = isolatedChapterIdx !== null ? chapters[isolatedChapterIdx].start : 0;
      activeList.forEach((ch, idx) => {
        if (idx > 0) state.CUES.push({ t: Number((ch.start - offset - 0.25).toFixed(2)), type: 'whoosh', dur: 0.48 });
        for (const pi of chapterInterrupts(ch)) {
          state.CUES.push({
            t: Number(((ch.start - offset) + warpTime(ch, Number(pi.t || 0), false)).toFixed(2)),
            type: pi.type === 'silence_beat' ? 'cut' : 'shimmer',
            dur: pi.dur ?? pi.duration_sec ?? 1.2,
          });
        }
      });
    },
    frame(t, ctx) {
      if (isolatedChapterIdx !== null) {
        const ch = chapters[isolatedChapterIdx];
        const tLocal = Math.max(0, Math.min(state.DUR, t));
        return activeChapterObj.frame(warpTime(ch, tLocal), ctx, ch) || {};
      }
      let idx = chapters.findIndex((c) => t >= c.start && t < c.end);
      if (idx === -1) idx = t < 0 ? 0 : chapters.length - 1;

      if (idx !== activeIdx) {
        if (activeChapterObj && typeof activeChapterObj.dispose === 'function') {
          activeChapterObj.dispose(ctx);
        } else if (activeChapterObj?.group) {
          disposeObjectTree(activeChapterObj.group, ctx.scene);
        }
        activeIdx = idx;
        activeChapterObj = modules[chapters[idx].id];
        activeChapterObj.setup(ctx, chapters[idx]);
      }

      const ch = chapters[idx];
      const tLocal = Math.max(0, t - ch.start);
      const look = activeChapterObj.frame(warpTime(ch, tLocal), ctx, ch) || {};

      // Inter-chapter whip transition (0.24s at start/end of chapter boundary)
      const nearEnd = idx < chapters.length - 1 && (ch.end - t) < 0.24;
      const nearStart = idx > 0 && tLocal < 0.24;
      if ((nearEnd || nearStart) && ctx.format !== 'long') {  // §16.3: uzun videoda bölüm sınırında kamera dönüşü/blur yok
        const edge = nearEnd ? 1 - (ch.end - t) / 0.24 : 1 - tLocal / 0.24;
        ctx.cam.rotateY((nearEnd ? 1 : -1) * edge * 0.42);
        look.blur = 16;
      }
      return look;
    },
    overlay(g, t, ctx) {
      const ch = isolatedChapterIdx !== null ? chapters[isolatedChapterIdx] : chapters[activeIdx];
      if (!ch) return;
      const tLocal = isolatedChapterIdx !== null ? t : Math.max(0, t - ch.start);

      const zone = safeZone(ctx, ctx.W, ctx.H);
      const isLong = ctx.format === 'long';

      // Opening title card (first ~2.2 s of the video / reel / isolated chapter)
      const isOpening = isolatedChapterIdx !== null ? t < 2.2 : (activeIdx === 0 && t < 2.2);
      if (isOpening && !isLong) {  // §16.2: uzun videoda dev başlık kartı yok; yalnız aşağıdaki yuvarlak rozet
        const titleText = ctx.reel
          ? (ch.reel_title || ch.title)
          : (isolatedChapterIdx !== null ? (ch.reel_title || ch.title) : (state.title || ch.title));
        drawTitleCard(g, titleText, Math.max(0, t), 2.2, ctx, zone);
      }

      // Chapter badge (long only, 3.5 s): slides in with overshoot, slides out
      if (isLong && !ctx.reel && !ch.outro && ch.show_badge !== false && tLocal <= 3.5) {
        const inP = Math.min(1, tLocal / 0.5);
        const outP = Math.min(1, Math.max(0, (3.5 - tLocal) / 0.4));
        const back = 1 + 2.7 * Math.pow(inP - 1, 3) + 1.9 * Math.pow(inP - 1, 2);
        const idxNo = Math.max(0, chapters.indexOf(ch)) + 1;
        const label = `BÖLÜM ${idxNo} · ${String(ch.title || '').toLocaleUpperCase('tr-TR')}`;
        const bh = ctx.H * 0.085;
        g.save();
        g.font = `900 ${Math.round(bh * 0.5)}px "Segoe UI Black", sans-serif`;
        const bw = Math.min(zone.labelMaxW, g.measureText(label).width + bh * 1.1);
        const box = clampBoxToSafeZone(zone.left, zone.top, bw, bh, zone);
        const slide = -(1 - Math.min(back, 1.0)) * (box.w + zone.left) - (1 - outP) * (box.w + zone.left);
        g.globalAlpha = Math.min(1, inP * 1.5) * Math.min(1, outP * 1.5);
        g.translate(slide, 0);
        g.fillStyle = 'rgba(42, 21, 46, 0.90)';
        g.strokeStyle = '#ffcb66';
        g.lineWidth = 3.5;
        g.beginPath(); g.roundRect(box.x, box.y, box.w, box.h, box.h * 0.28); g.fill(); g.stroke();
        g.fillStyle = '#ffcb66';
        g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText(label, box.x + bh * 0.5, box.y + box.h / 2 + 1, box.w - bh);
        g.restore();
      }

      const tOld = warpTime(ch, tLocal);
      if (activeChapterObj && typeof activeChapterObj.overlay === 'function') {
        activeChapterObj.overlay(g, tOld, ctx, ch);
      }
      for (const pi of chapterInterrupts(ch)) {
        renderPatternInterrupt(g, pi, tOld, ctx);
      }
      drawWatermark(g, t, ctx);
    },
  };

  return state;
}
