// aspect.js — format-aware framing, FOV conversion, X-placement scaling, and safe-zone helpers.
// Pure math module (no DOM or Three.js import) so both browser engine and Node.js tests share exact logic.

export const BASE_PORTRAIT_ASPECT = 9 / 16;
export const BASE_LANDSCAPE_ASPECT = 16 / 9;

export function resolveFormat(formatOrCtx) {
  if (typeof formatOrCtx === 'string') return formatOrCtx === 'long' ? 'long' : 'short';
  return formatOrCtx?.format === 'long' ? 'long' : 'short';
}

/**
 * Computes vertical FOV (degrees) needed so a camera with targetAspect covers
 * the same horizontal field of view as refAspect at vFovDeg.
 */
export function fovForSameHorizontal(vFovDeg, targetAspect, refAspect = BASE_PORTRAIT_ASPECT) {
  const rad = (Number(vFovDeg) * Math.PI) / 180;
  const hFovHalf = Math.atan(Math.tan(rad / 2) * refAspect);
  const vFovNew = 2 * Math.atan(Math.tan(hFovHalf) / Math.max(0.2, targetAspect));
  const deg = (vFovNew * 180) / Math.PI;
  return Math.max(24, Math.min(72, Number(deg.toFixed(2))));
}

/**
 * Format-aware FOV helper designed from a landscape (16:9) base FOV:
 * - In format='long' (16:9), returns baseLongFov directly.
 * - In format='short' (9:16), widens vertical FOV gently so vertical height and horizontal span stay framed.
 */
export function fovForFormat(baseLongFov, formatOrCtx, aspect = null) {
  const fmt = resolveFormat(formatOrCtx);
  const a = aspect ?? (typeof formatOrCtx === 'object' ? formatOrCtx?.aspect : null) ?? (fmt === 'long' ? BASE_LANDSCAPE_ASPECT : BASE_PORTRAIT_ASPECT);
  if (fmt === 'long') return Number(baseLongFov);
  // 9:16 portrait gets a measured widen (+16% clamped to 62 deg) so side actors remain inside frame
  const widened = Math.min(62, Number(baseLongFov) * 1.16);
  return Math.max(Number(baseLongFov), Math.min(62, Math.max(widened, fovForSameHorizontal(baseLongFov * 0.72, a, BASE_LANDSCAPE_ASPECT))));
}

/**
 * Scales horizontal character/prop X placement from a 16:9 landscape layout:
 * - long (16:9): 1.0x
 * - short (9:16): 0.48x so wide-room actors sit cleanly inside the 9:16 portrait width without edge clipping.
 */
export function scaleX(xLong, formatOrCtx) {
  const fmt = resolveFormat(formatOrCtx);
  return fmt === 'long' ? xLong : Number((xLong * 0.48).toFixed(3));
}

/**
 * Returns pixel safe-zone rectangles and anchor coordinates for captions and top labels.
 * - long (1920x1080): lower-third captions, 6% side margins.
 * - short (1080x1920): 78% central width, vertical safe band avoiding platform UI.
 */
export function safeZone(formatOrCtx, W, H) {
  const fmt = resolveFormat(formatOrCtx);
  if (fmt === 'long') {
    const padX = W * 0.06;
    const padY = H * 0.06;
    return {
      format: 'long',
      left: padX,
      right: W - padX,
      top: padY,
      bottom: H - padY,
      width: W - padX * 2,
      height: H - padY * 2,
      captionY: H * 0.84,
      captionMaxW: W * 0.88,
      labelY: H * 0.11,
      labelMaxW: W * 0.78,
    };
  }
  const padX = W * 0.11;
  const top = H * 0.16;
  const bottom = H * 0.82;
  return {
    format: 'short',
    left: padX,
    right: W - padX,
    top,
    bottom,
    width: W - padX * 2,
    height: bottom - top,
    captionY: H * 0.70,
    captionMaxW: W * 0.78,
    labelY: H * 0.18,
    labelMaxW: W * 0.78,
  };
}

/**
 * Clamps a rectangular overlay box (top-left x, y, boxW, boxH) so it stays strictly inside zone.
 */
export function clampBoxToSafeZone(x, y, boxW, boxH, zone) {
  const w = Math.min(boxW, zone.width);
  const h = Math.min(boxH, zone.height);
  const cx = Math.max(zone.left, Math.min(zone.right - w, x));
  const cy = Math.max(zone.top, Math.min(zone.bottom - h, y));
  return { x: cx, y: cy, w, h };
}
