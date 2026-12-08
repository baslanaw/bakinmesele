// aspect.js — format-aware framing, FOV conversion, X-placement scaling, character scaling,
// camera framing, and safe-zone helpers.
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
  return fmt === 'long' ? xLong : Number((xLong * 0.54).toFixed(3));
}

/**
 * Scales character size automatically for vertical framing (~1.40x in short, 1.0x in long)
 * so characters fill 30-75% vertically in portrait without altering horizontal layout.
 */
export function charScaleForFormat(baseScale = 1.0, formatOrCtx) {
  const fmt = resolveFormat(formatOrCtx);
  return fmt === 'long' ? Number(baseScale) : Number((Number(baseScale) * 1.40).toFixed(3));
}

export const scaleChar = charScaleForFormat;

/**
 * Adapts a CamPath keyframe from landscape (long) to portrait (short):
 * - long: untouched copy
 * - short: pulls camera closer along view axis, centers look Y at character chest height,
 *          applies fovForFormat, and reduces lateral drift so characters stay framed.
 */
export function camForFormat(camKey, formatOrCtx, opts = {}) {
  const fmt = resolveFormat(formatOrCtx);
  if (fmt === 'long') {
    return {
      ...camKey,
      pos: [...camKey.pos],
      look: [...camKey.look],
    };
  }
  const distScale = opts.shortDistanceScale ?? 0.72;
  const chestY = opts.chestY ?? 1.05;
  const px = camKey.pos[0] * 0.35;
  const lx = camKey.look[0] * 0.35;
  const lz = camKey.look[2];
  const dz = camKey.pos[2] - lz;
  const newZ = Number((lz + dz * distScale).toFixed(3));
  const newFov = fovForFormat(camKey.fov, 'short', opts.aspect);
  return {
    ...camKey,
    pos: [Number(px.toFixed(3)), Number((chestY + 0.18).toFixed(3)), newZ],
    look: [Number(lx.toFixed(3)), chestY, lz],
    fov: newFov,
    drift: camKey.drift !== undefined ? Number((camKey.drift * 0.55).toFixed(3)) : undefined,
  };
}

/**
 * Pure 3D projection helper for verifying character framing & edge clipping in Node.js tests.
 * chars: [{ x, y, z, halfW, height }]
 * Returns screen UV bounds [0..1] (u: left->right, v: top->bottom).
 */
export function projectCharBounds(chars, camKey, formatOrCtx, aspectOverride = null) {
  const fmt = resolveFormat(formatOrCtx);
  const aspect = aspectOverride ?? (fmt === 'long' ? BASE_LANDSCAPE_ASPECT : BASE_PORTRAIT_ASPECT);
  const cam = camForFormat(camKey, fmt, { aspect });
  const [cx, cy, cz] = cam.pos;
  const [lx, ly, lz] = cam.look;

  // Orthonormal camera basis (right, up, forward)
  const fx = lx - cx, fy = ly - cy, fz = lz - cz;
  const fLen = Math.hypot(fx, fy, fz) || 1;
  const F = [fx / fLen, fy / fLen, fz / fLen];
  // right = normalize(F x worldUp(0,1,0)) = normalize([-F.z, 0, F.x])
  const rx0 = -F[2], rz0 = F[0];
  const rLen = Math.hypot(rx0, rz0) || 1;
  const R = [rx0 / rLen, 0, rz0 / rLen];
  // true up = R x F
  const U = [
    R[1] * F[2] - R[2] * F[1],
    R[2] * F[0] - R[0] * F[2],
    R[0] * F[1] - R[1] * F[0],
  ];

  const tanHalfV = Math.tan(((cam.fov * Math.PI) / 180) / 2);
  const tanHalfH = tanHalfV * aspect;

  let minU = 1, maxU = 0, minV = 1, maxV = 0;
  let anyClipped = false;
  const perChar = [];

  for (const ch of chars) {
    const hw = ch.halfW ?? 0.36;
    const h = ch.height ?? 1.65;
    const baseY = ch.y ?? 0;
    const corners = [
      [ch.x - hw, baseY, ch.z],
      [ch.x + hw, baseY, ch.z],
      [ch.x - hw, baseY + h, ch.z],
      [ch.x + hw, baseY + h, ch.z],
    ];
    let cMinU = 1, cMaxU = 0, cMinV = 1, cMaxV = 0;
    for (const [px, py, pz] of corners) {
      const dx = px - cx, dy = py - cy, dz = pz - cz;
      const zCam = dx * F[0] + dy * F[1] + dz * F[2];
      const xCam = dx * R[0] + dy * R[1] + dz * R[2];
      const yCam = dx * U[0] + dy * U[1] + dz * U[2];
      const u = 0.5 + xCam / (2 * zCam * tanHalfH);
      const v = 0.5 - yCam / (2 * zCam * tanHalfV);
      cMinU = Math.min(cMinU, u);
      cMaxU = Math.max(cMaxU, u);
      cMinV = Math.min(cMinV, v);
      cMaxV = Math.max(cMaxV, v);
      if (u < 0.02 || u > 0.98 || v < 0.02 || v > 0.98) anyClipped = true;
    }
    minU = Math.min(minU, cMinU);
    maxU = Math.max(maxU, cMaxU);
    minV = Math.min(minV, cMinV);
    maxV = Math.max(maxV, cMaxV);
    perChar.push({ minU: cMinU, maxU: cMaxU, minV: cMinV, maxV: cMaxV });
  }

  return {
    minU: Number(minU.toFixed(3)),
    maxU: Number(maxU.toFixed(3)),
    minV: Number(minV.toFixed(3)),
    maxV: Number(maxV.toFixed(3)),
    widthFill: Number((maxU - minU).toFixed(3)),
    heightFill: Number((maxV - minV).toFixed(3)),
    anyClipped,
    perChar,
  };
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
  const top = H * 0.12;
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
    labelY: H * 0.15,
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
