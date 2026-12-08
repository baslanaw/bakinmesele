import { createStage, designCast } from '/stories/goruldu-uzun/chapters/stage.js';
import { SHOTS_STORY } from './board.js';
export const CAST_SEED = 19541221;
let inst = null;
export function setup(ctx, ch) { ctx.shortCam = { dist: 1.0, chestY: 1.45 }; inst = createStage(ctx, { start: 0, end: 14.2 }, SHOTS_STORY, designCast(CAST_SEED)); }
export function frame(t, ctx) { const l = inst.frame(t, ctx); l.captions = false; return l; }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
