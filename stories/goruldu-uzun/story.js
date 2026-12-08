import { createChapterStory } from '/engine/src/chapter_host.js';

const host = createChapterStory({
  slug: 'goruldu-uzun',
  fps: 30,
  loaders: {
    ch01: () => import('./chapters/ch01.js'),
    ch02: () => import('./chapters/ch02.js'),
    ch03: () => import('./chapters/ch03.js'),
    ch04: () => import('./chapters/ch04.js'),
    ch05: () => import('./chapters/ch05.js'),
    ch06: () => import('./chapters/ch06.js'),
    ch07: () => import('./chapters/ch07.js'),
    outro: () => import('/engine/src/outro_scene.js'),
  },
});

export const NAME = host.NAME;
export const FPS = host.FPS;
export const LOOK = host.LOOK;
export let DUR = 418.66;
export const CUES = host.CUES;

export async function setup(ctx) {
  await host.setup(ctx);
  DUR = host.DUR;
  CUES.length = 0;
  CUES.push(...host.CUES);
}

export function frame(t, ctx) { return host.frame(t, ctx); }
export function overlay(g, t, ctx) { return host.overlay(g, t, ctx); }
