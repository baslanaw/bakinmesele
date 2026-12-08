// watermark.js — @bakinmesele drifting watermark (MASTER-KURALLAR §7.3).
// Deterministic from t; moves smoothly between corners/edges inside the safe zone,
// staying clear of the caption band and the top label band.
import { safeZone } from './aspect.js';

const smooth = (u) => u * u * (3 - 2 * u);

// Normalised waypoints (0..1 across the allowed rectangle). Mix of corners and edge midpoints.
const WAYPOINTS = [
  [0.0, 0.0], [0.55, 0.12], [1.0, 0.0], [1.0, 0.5], [1.0, 1.0],
  [0.5, 0.9], [0.0, 1.0], [0.0, 0.5], [0.45, 0.35],
];
const SEG_SEC = 7;

export function watermarkPosition(t, rect) {
  const n = WAYPOINTS.length;
  const f = Math.max(0, t) / SEG_SEC;
  const i = Math.floor(f) % n;
  const u = smooth(f - Math.floor(f));
  const a = WAYPOINTS[i];
  const b = WAYPOINTS[(i + 1) % n];
  return {
    x: rect.x + (a[0] + (b[0] - a[0]) * u) * rect.w,
    y: rect.y + (a[1] + (b[1] - a[1]) * u) * rect.h,
  };
}

export function drawWatermark(g, t, ctx) {
  const zone = safeZone(ctx, ctx.W, ctx.H);
  const isLong = zone.format === 'long';
  const fs = Math.round(isLong ? ctx.H * 0.021 : ctx.W * 0.029);
  const text = '@bakinmesele';
  g.save();
  g.font = `900 ${fs}px "Segoe UI Black", sans-serif`;
  const tw = g.measureText(text).width;
  // Allowed band: below top label band, above caption band.
  const yMin = ctx.H * (isLong ? 0.17 : 0.24);
  const yMax = ctx.H * (isLong ? 0.76 : 0.62) - fs;
  const rect = { x: zone.left, y: yMin, w: Math.max(1, zone.right - zone.left - tw), h: Math.max(1, yMax - yMin) };
  const p = watermarkPosition(t, rect);
  g.globalAlpha = 0.11;
  g.fillStyle = '#ffffff';
  g.shadowColor = 'rgba(20, 8, 26, 0.7)';
  g.shadowBlur = fs * 0.2;
  g.shadowOffsetY = fs * 0.05;
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(text, p.x, p.y);
  g.restore();
}
