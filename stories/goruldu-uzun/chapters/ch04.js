import { createStage, designCast } from './stage.js';
import { SHOTS_CH4 } from './boards.js';

export const CAST_SEED = 20261207;
let inst = null;
export function setup(ctx, ch) { inst = createStage(ctx, ch, SHOTS_CH4, designCast(CAST_SEED)); }
export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
