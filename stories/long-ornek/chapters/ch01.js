import { buildChapterScene } from './scene_helper.js';

export const LOOK = {
  sideCh01: {
    body: 'dress', cloth: '#5d8c78', clothDark: '#3f6354', bodice: '#4d7866', chemise: '#fff8f0',
    sleeve: '#5d8c78', hem: '#f6d884', hairStyle: 'long', hairColor: '#533528',
    lashes: true, blush: true, earring: '#f4ce66', shoe: '#2c2228', height: 1.61, headW: 256, headH: 242, neutralShadow: true,
  },
};

let inst = null;
export function setup(ctx) {
  inst = buildChapterScene(ctx, {
    wall: '#dce6f2', sideWall: '#c2d3e6', floor: '#d6b692', ceil: '#eef4fa',
    accent: '#b87748', trim: '#3f7ca6', boardTop: '#3a4b8c', boardBot: '#514284',
    mascotX: -1.05, sideX: 1.05, seed: 101, sideExpr: 'surprised', sideLook: LOOK.sideCh01,
  });
}
export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
