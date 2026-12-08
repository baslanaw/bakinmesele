import { buildChapterScene } from './scene_helper.js';

export const LOOK = {
  sideCh02: {
    body: 'coat', cloth: '#b87a3d', clothDark: '#855425', sleeve: '#b87a3d', shirt: '#e8f2f8',
    tie: '#3f7ca6', hose: '#2c3442', hairStyle: 'short', hairColor: '#332522', glasses: '#26202a',
    shoe: '#202028', height: 1.69, headW: 266, headH: 248, neutralShadow: true,
  },
};

let inst = null;
export function setup(ctx) {
  inst = buildChapterScene(ctx, {
    wall: '#e6edf5', sideWall: '#cfdae8', floor: '#c9a67c', ceil: '#f2f5f9',
    accent: '#d49a3a', trim: '#4a6482', boardTop: '#354586', boardBot: '#4c3e82',
    mascotX: 0.98, sideX: -0.98, seed: 202, sideExpr: 'focused', sideLook: LOOK.sideCh02,
  });
}
export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
