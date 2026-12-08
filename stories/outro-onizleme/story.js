import { createChapterStory } from '/engine/src/chapter_host.js';

const host = createChapterStory({
  slug: 'outro-onizleme',
  fps: 30,
  loaders: { outro: () => import('/engine/src/outro_scene.js') },
});

export const NAME = host.NAME;
export const FPS = host.FPS;
export const LOOK = host.LOOK;
export let DUR = 20.0;
export const CUES = host.CUES;

export async function setup(ctx) {
  await host.setup(ctx);
  DUR = host.DUR;
  CUES.length = 0;
  CUES.push(...host.CUES);
}

export function frame(t, ctx) { return host.frame(t, ctx); }
export function overlay(g, t, ctx) { return host.overlay(g, t, ctx); }
