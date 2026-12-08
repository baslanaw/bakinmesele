import { buildChapterScene } from './scene_helper.js';

export const LOOK = {
  sideCh03: {
    body: 'dress', cloth: '#7d4a7a', clothDark: '#553053', bodice: '#693c66', chemise: '#fffaf0',
    sleeve: '#7d4a7a', hem: '#e8b44c', hairStyle: 'bun', hairColor: '#3d2622',
    lashes: true, blush: true, acc: ['shawl'], shawl: '#f2e6d8',
    shoe: '#282228', height: 1.60, headW: 254, headH: 240, neutralShadow: true,
  },
};

let inst = null;
export function setup(ctx) {
  inst = buildChapterScene(ctx, {
    wall: '#dfece6', sideWall: '#c6dcd2', floor: '#cfa97c', ceil: '#eff6f2',
    accent: '#2c6b58', trim: '#4d78a6', boardTop: '#3a4a88', boardBot: '#56458a',
    mascotX: -1.00, sideX: 1.00, seed: 303, sideExpr: 'smile', sideLook: LOOK.sideCh03,
  });
}
export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
