import { createChapterStory } from '/engine/src/chapter_host.js';

const story = createChapterStory({
  slug: 'kehanet-pilot',
  fps: 30,
});

export const NAME = story.NAME;
export const FPS = story.FPS;
export const CUES = story.CUES;
export const LOOK = story.LOOK;

export async function setup(ctx) {
  await story.setup(ctx);
  DUR = story.DUR;
}

export let DUR = 132.438;
export function frame(t, ctx) { return story.frame(t, ctx); }
export function overlay(g, t, ctx) { return story.overlay(g, t, ctx); }
