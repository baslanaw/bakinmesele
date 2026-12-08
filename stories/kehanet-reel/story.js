import { createChapterStory } from '/engine/src/chapter_host.js';
import { buildCues } from '/stories/kehanet-reel/chapters/ch01.js';

const story = createChapterStory({
  slug: 'kehanet-reel',
  fps: 30,
});

export const NAME = story.NAME;
export const FPS = story.FPS;
export const CUES = story.CUES;
export const LOOK = story.LOOK;

export let DUR = 36.99;

export async function setup(ctx) {
  await story.setup(ctx);
  DUR = story.DUR;
  const customCues = buildCues(ctx.words || []);
  story.CUES.length = 0;
  for (const c of customCues) story.CUES.push(c);
}

export function frame(t, ctx) { return story.frame(t, ctx); }
export function overlay(g, t, ctx) { return story.overlay(g, t, ctx); }
