// chapter_host.js — thin assembler for chaptered long stories (chapters.json + chapters/chNN.js).
// Manages active-chapter lifecycle (setup/dispose), word slicing, inter-chapter whip transitions,
// chapter title badges (3-4 s), and pattern-interrupt overlays.
import { safeZone, clampBoxToSafeZone } from './aspect.js';
import { renderPatternInterrupt } from './pattern_interrupts.js';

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

      // Build audio cues: chapter whip transitions + pattern interrupts
      state.CUES = [];
      const activeList = isolatedChapterIdx !== null ? [chapters[isolatedChapterIdx]] : chapters;
      const offset = isolatedChapterIdx !== null ? chapters[isolatedChapterIdx].start : 0;
      activeList.forEach((ch, idx) => {
        if (idx > 0) state.CUES.push({ t: Number((ch.start - offset - 0.25).toFixed(2)), type: 'whoosh', dur: 0.48 });
        if (ch.pattern_interrupt) {
          const pi = ch.pattern_interrupt;
          state.CUES.push({
            t: Number(((ch.start - offset) + Number(pi.t || 0)).toFixed(2)),
            type: pi.type === 'silence_beat' ? 'cut' : 'shimmer',
            dur: pi.dur || 1.2,
          });
        }
      });
    },
    frame(t, ctx) {
      if (isolatedChapterIdx !== null) {
        const ch = chapters[isolatedChapterIdx];
        const tLocal = Math.max(0, Math.min(state.DUR, t));
        return activeChapterObj.frame(tLocal, ctx, ch) || {};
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
      const look = activeChapterObj.frame(tLocal, ctx, ch) || {};

      // Inter-chapter whip transition (0.24s at start/end of chapter boundary)
      const nearEnd = idx < chapters.length - 1 && (ch.end - t) < 0.24;
      const nearStart = idx > 0 && tLocal < 0.24;
      if (nearEnd || nearStart) {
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

      // Chapter title badge in first 3.5s (long format only, not in vertical reel)
      if (ctx.format === 'long' && !ctx.reel && tLocal <= 3.5) {
        const alpha = tLocal < 0.3 ? tLocal / 0.3 : tLocal > 3.1 ? Math.max(0, (3.5 - tLocal) / 0.4) : 1;
        const zone = safeZone('long', ctx.W, ctx.H);
        const bw = Math.min(zone.labelMaxW, ctx.W * 0.32);
        const bh = ctx.H * 0.056;
        const box = clampBoxToSafeZone(zone.left, zone.top, bw, bh, zone);
        g.save();
        g.globalAlpha = alpha;
        g.fillStyle = 'rgba(20, 28, 56, 0.86)';
        g.strokeStyle = '#ffcb66';
        g.lineWidth = 2.5;
        g.beginPath(); g.roundRect(box.x, box.y, box.w, box.h, 12); g.fill(); g.stroke();
        g.fillStyle = '#ffcb66';
        g.font = `900 ${Math.round(box.h * 0.40)}px "Segoe UI Black", sans-serif`;
        g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText(`${ch.id.toUpperCase()} · ${ch.title}`, box.x + 16, box.y + box.h / 2, box.w - 32);
        g.restore();
      }

      if (ch.pattern_interrupt) {
        renderPatternInterrupt(g, ch.pattern_interrupt, tLocal, ctx);
      }
      if (activeChapterObj && typeof activeChapterObj.overlay === 'function') {
        activeChapterObj.overlay(g, tLocal, ctx, ch);
      }
    },
  };

  return state;
}
