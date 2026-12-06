// pattern_interrupts.js — 7 animated pattern-interrupt helpers + camera modifiers for format=long.
import { safeZone, clampBoxToSafeZone } from './aspect.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/**
 * Returns subtle camera position/look/fov offset for active pattern interrupt.
 */
export function patternCameraMod(interrupt, tLocal) {
  if (!interrupt) return { posOffset: [0, 0, 0], lookOffset: [0, 0, 0], fovDelta: 0 };
  const t0 = Number(interrupt.t ?? 0);
  const dur = Number(interrupt.dur ?? (interrupt.type === 'silence_beat' ? 1.4 : 3.2));
  if (tLocal < t0 || tLocal > t0 + dur) {
    return { posOffset: [0, 0, 0], lookOffset: [0, 0, 0], fovDelta: 0 };
  }
  const u = clamp((tLocal - t0) / Math.max(0.2, dur), 0, 1);
  const env = Math.sin(Math.PI * u);
  switch (interrupt.type) {
    case 'overhead_wide':
      return { posOffset: [0, 1.35 * env, 1.8 * env], lookOffset: [0, -0.35 * env, 0], fovDelta: 7 * env };
    case 'mascot_direct_question':
      return { posOffset: [0, 0.1 * env, -1.0 * env], lookOffset: [0, 0.12 * env, 0], fovDelta: -4 * env };
    case 'silence_beat':
      return { posOffset: [0, 0, 0.45 * env], lookOffset: [0, 0, 0], fovDelta: 1.5 * env };
    default:
      return { posOffset: [0, 0, -0.35 * env], lookOffset: [0, 0, 0], fovDelta: -1.5 * env };
  }
}

function envelope(tLocal, t0, dur) {
  if (tLocal < t0 || tLocal > t0 + dur) return 0;
  const inA = clamp((tLocal - t0) / 0.25, 0, 1);
  const outA = clamp((t0 + dur - tLocal) / 0.25, 0, 1);
  return easeOut(Math.min(inA, outA));
}

export function renderInfographicCard(g, data, progress, alpha, ctx) {
  const zone = safeZone(ctx, ctx.W, ctx.H);
  const isLong = zone.format === 'long';
  const rawW = isLong ? ctx.W * 0.34 : ctx.W * 0.72;
  const rawH = isLong ? ctx.H * 0.24 : ctx.H * 0.18;
  const box = clampBoxToSafeZone(
    isLong ? zone.right - rawW : (ctx.W - rawW) / 2,
    zone.top + ctx.H * (isLong ? 0.14 : 0.09),
    rawW,
    rawH,
    zone
  );

  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = 'rgba(24, 34, 68, 0.90)';
  g.strokeStyle = '#ffcb66';
  g.lineWidth = Math.max(2, ctx.W * 0.0025);
  roundRect(g, box.x, box.y, box.w, box.h, 16);
  g.fill(); g.stroke();

  const pad = box.w * 0.07;
  const fsTitle = Math.round(box.h * 0.14);
  g.fillStyle = '#ffcb66';
  g.font = `800 ${fsTitle}px "Segoe UI Black", sans-serif`;
  g.textAlign = 'left'; g.textBaseline = 'top';
  g.fillText(data.label || 'GÖSTERGE', box.x + pad, box.y + pad, box.w - pad * 2);

  const pct = Number(data.value ?? 68);
  const barY = box.y + box.h * 0.56;
  const barW = box.w - pad * 2;
  const barH = Math.max(14, box.h * 0.14);
  g.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(g, box.x + pad, barY, barW, barH, barH / 2);
  g.fill();

  g.fillStyle = '#5ce1e6';
  roundRect(g, box.x + pad, barY, barW * (pct / 100) * easeOut(progress), barH, barH / 2);
  g.fill();

  g.fillStyle = '#ffffff';
  g.font = `900 ${Math.round(box.h * 0.22)}px "Segoe UI Black", sans-serif`;
  g.fillText(`%${Math.round(pct * easeOut(progress))}`, box.x + pad, box.y + box.h * 0.28);
  g.restore();
}

export function renderSideBySideCompare(g, data, progress, alpha, ctx) {
  const zone = safeZone(ctx, ctx.W, ctx.H);
  const rawW = zone.format === 'long' ? ctx.W * 0.56 : ctx.W * 0.76;
  const rawH = zone.format === 'long' ? ctx.H * 0.22 : ctx.H * 0.16;
  const box = clampBoxToSafeZone((ctx.W - rawW) / 2, zone.top + ctx.H * (zone.format === 'long' ? 0.145 : 0.09), rawW, rawH, zone);
  const halfW = (box.w - 14) / 2;

  g.save();
  g.globalAlpha = alpha;
  const cols = [
    { title: data.leftTitle || 'SEÇENEK A', bg: 'rgba(184, 79, 73, 0.90)', bd: '#ff9d96' },
    { title: data.rightTitle || 'SEÇENEK B', bg: 'rgba(46, 138, 98, 0.90)', bd: '#7de2b8' },
  ];
  cols.forEach((c, idx) => {
    const cx = box.x + idx * (halfW + 14);
    g.fillStyle = c.bg; g.strokeStyle = c.bd; g.lineWidth = 3;
    roundRect(g, cx, box.y, halfW, box.h, 14);
    g.fill(); g.stroke();
    g.fillStyle = '#ffffff';
    g.font = `900 ${Math.round(box.h * 0.18)}px "Segoe UI Black", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(c.title, cx + halfW / 2, box.y + box.h / 2, halfW * 0.86);
  });
  g.restore();
}

export function renderTimelineScale(g, data, progress, alpha, ctx) {
  const zone = safeZone(ctx, ctx.W, ctx.H);
  const rawW = zone.format === 'long' ? ctx.W * 0.52 : ctx.W * 0.74;
  const rawH = zone.format === 'long' ? ctx.H * 0.15 : ctx.H * 0.12;
  const box = clampBoxToSafeZone((ctx.W - rawW) / 2, zone.top + ctx.H * (zone.format === 'long' ? 0.145 : 0.09), rawW, rawH, zone);
  const steps = data.steps || ['Adım 1', 'Adım 2', 'Adım 3'];

  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = 'rgba(24, 34, 68, 0.88)';
  g.strokeStyle = '#7de2b8'; g.lineWidth = 2.5;
  roundRect(g, box.x, box.y, box.w, box.h, 14);
  g.fill(); g.stroke();

  const lineY = box.y + box.h * 0.44;
  const x0 = box.x + box.w * 0.12;
  const x1 = box.x + box.w * 0.88;
  g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(x0, lineY); g.lineTo(x1, lineY); g.stroke();

  const activeLen = (x1 - x0) * easeOut(progress);
  g.strokeStyle = '#ffcb66'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(x0, lineY); g.lineTo(x0 + activeLen, lineY); g.stroke();

  steps.forEach((st, idx) => {
    const sx = x0 + ((x1 - x0) * idx) / Math.max(1, steps.length - 1);
    g.fillStyle = sx <= x0 + activeLen + 2 ? '#ffcb66' : '#586894';
    g.beginPath(); g.arc(sx, lineY, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.font = `800 ${Math.round(box.h * 0.18)}px "Segoe UI Black", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'top';
    g.fillText(st, sx, lineY + 14, (x1 - x0) / steps.length);
  });
  g.restore();
}

export function renderMiniDiagram(g, data, progress, alpha, ctx) {
  const zone = safeZone(ctx, ctx.W, ctx.H);
  const rawW = zone.format === 'long' ? ctx.W * 0.44 : ctx.W * 0.74;
  const rawH = zone.format === 'long' ? ctx.H * 0.20 : ctx.H * 0.15;
  const box = clampBoxToSafeZone((ctx.W - rawW) / 2, zone.top + ctx.H * (zone.format === 'long' ? 0.145 : 0.09), rawW, rawH, zone);
  const nodes = data.nodes || ['Tetik', 'Tepki', 'Sonuç'];

  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = 'rgba(24, 34, 68, 0.88)';
  g.strokeStyle = '#c7b8ff'; g.lineWidth = 2.5;
  roundRect(g, box.x, box.y, box.w, box.h, 14);
  g.fill(); g.stroke();

  const nw = box.w * 0.25;
  const nh = box.h * 0.42;
  const cy = box.y + (box.h - nh) / 2;
  nodes.slice(0, 3).forEach((lbl, idx) => {
    const nx = box.x + box.w * 0.06 + idx * (nw + box.w * 0.065);
    g.fillStyle = idx <= Math.floor(progress * 2.9) ? '#355ca8' : '#242e52';
    g.strokeStyle = '#ffcb66'; g.lineWidth = 2;
    roundRect(g, nx, cy, nw, nh, 10);
    g.fill(); g.stroke();
    g.fillStyle = '#ffffff';
    g.font = `800 ${Math.round(nh * 0.26)}px "Segoe UI Black", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(lbl, nx + nw / 2, cy + nh / 2, nw * 0.86);
  });
  g.restore();
}

export function renderBadgeBanner(g, text, borderCol, alpha, ctx) {
  const zone = safeZone(ctx, ctx.W, ctx.H);
  const rawW = zone.format === 'long' ? ctx.W * 0.36 : ctx.W * 0.68;
  const rawH = zone.format === 'long' ? ctx.H * 0.09 : ctx.H * 0.065;
  const box = clampBoxToSafeZone((ctx.W - rawW) / 2, zone.top + ctx.H * (zone.format === 'long' ? 0.135 : 0.08), rawW, rawH, zone);

  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = 'rgba(22, 30, 62, 0.88)';
  g.strokeStyle = borderCol; g.lineWidth = 2.5;
  roundRect(g, box.x, box.y, box.w, box.h, box.h / 2);
  g.fill(); g.stroke();
  g.fillStyle = '#ffffff';
  g.font = `900 ${Math.round(box.h * 0.42)}px "Segoe UI Black", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, box.x + box.w / 2, box.y + box.h / 2, box.w * 0.88);
  g.restore();
}

/**
 * Renders the active pattern interrupt overlay inside the format's safe zone.
 */
export function renderPatternInterrupt(g, interrupt, tLocal, ctx) {
  if (!interrupt) return;
  const t0 = Number(interrupt.t ?? 0);
  const dur = Number(interrupt.dur ?? (interrupt.type === 'silence_beat' ? 1.4 : 3.2));
  const alpha = envelope(tLocal, t0, dur);
  if (alpha <= 0.01) return;
  const progress = clamp((tLocal - t0) / Math.max(0.2, dur), 0, 1);

  switch (interrupt.type) {
    case 'infographic_card':
      return renderInfographicCard(g, interrupt, progress, alpha, ctx);
    case 'side_by_side_compare':
      return renderSideBySideCompare(g, interrupt, progress, alpha, ctx);
    case 'timeline_scale':
      return renderTimelineScale(g, interrupt, progress, alpha, ctx);
    case 'mini_diagram':
      return renderMiniDiagram(g, interrupt, progress, alpha, ctx);
    case 'overhead_wide':
      return renderBadgeBanner(g, interrupt.label || 'GENİŞ BAKIŞ', '#5ce1e6', alpha, ctx);
    case 'mascot_direct_question':
      return renderBadgeBanner(g, interrupt.label || 'SEN NE DÜŞÜNÜYORSUN?', '#ffcb66', alpha, ctx);
    case 'silence_beat':
      return renderBadgeBanner(g, interrupt.label || '...', '#9aa8cc', alpha * 0.75, ctx);
    default:
      return null;
  }
}
