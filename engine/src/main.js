// main.js — loads a story, exposes window.render(t) for frame-exact capture (no Remotion, no realtime clock).
// URL: /engine/index.html?story=is-odasi[&scale=0.5][&format=long|short][&chapter=N][&reel=1][&cap=1]
// MASTER §16.2: videoya gömülü altyazı VARSAYILAN KAPALI (TR/EN .srt ayrı yüklenir). Yalnız &cap=1 + look.captions===true ile çizilir.
import * as THREE from 'three';
import { Post } from './post.js';
import { groupWords, drawCaption } from './captions.js';

const q = new URLSearchParams(location.search);
const STORY = q.get('story') || 'is-odasi';
const SCALE = parseFloat(q.get('scale') || '1');
const FORMAT = q.get('format') === 'long' ? 'long' : 'short';
const CHAPTER = q.get('chapter') ? Number(q.get('chapter')) : null;
const REEL = q.get('reel') === '1';
const BASE_W = FORMAT === 'long' ? 1920 : 1080;
const BASE_H = FORMAT === 'long' ? 1080 : 1920;
const W = Math.round(BASE_W * SCALE), H = Math.round(BASE_H * SCALE);

const glc = document.getElementById('gl'), out = document.getElementById('out');
glc.width = W; glc.height = H; out.width = W; out.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
THREE.Texture.DEFAULT_ANISOTROPY = renderer.capabilities.getMaxAnisotropy();   // every canvas texture: full anisotropic filtering (no shimmer at grazing angles)
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;        // post.js refreshes the shadow maps once per frame, in the world pass
const g = out.getContext('2d');

const base = `/stories/${STORY}/`;
const story = await import(base + 'story.js');
// SSAA: dünya SS kat çözünürlükte çizilip çıktıya küçültülür (ink çizgileri ve ince kenarlar kare kare titremez)
const SS = Math.max(1, parseFloat(q.get('ss') || story.SS || 1));
const GW = Math.round(W * SS), GH = Math.round(H * SS);
glc.width = GW; glc.height = GH; renderer.setSize(GW, GH, false);
g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
const manifestFile = q.get('manifest');
const manifestUrl = manifestFile
  ? (manifestFile.startsWith('/') ? manifestFile : `/manifests/${encodeURIComponent(manifestFile)}`)
  : null;
const manifest = manifestUrl
  ? await (await fetch(manifestUrl)).json().catch(() => null)
  : null;
const words = await (await fetch(base + (story.WORDS || 'voice/words.json'))).json();
const env = await (await fetch(base + (story.ENV || 'voice/env.json'))).json().catch(() => []);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(50, W / H, .1, 400);
const ctx = {
  THREE,
  scene,
  cam,
  renderer,
  W,
  H,
  aspect: W / H,
  format: FORMAT,
  chapter: CHAPTER,
  reel: REEL,
  slug: STORY,
  manifest,
  words: words.words || [],
  env,
  fps: story.FPS || 30,
};
await story.setup(ctx);
const groups = groupWords(ctx.words, { format: FORMAT });
const post = new Post(renderer, GW, GH);

function one(t) {
  const look = story.frame(t, ctx) || {};
  post.render(scene, cam, look);
  return look;
}
window.render = (t) => {
  const look = story.frame(t, ctx) || {};
  const n = look.blur ? Math.max(2, Math.round(look.blur)) : 1;
  if (n === 1) { post.render(scene, cam, look); g.globalAlpha = 1; g.drawImage(glc, 0, 0, W, H); }
  else {
    // motion blur: average sub-frames across the shutter (180°)
    for (let k = 0; k < n; k++) {
      const tk = t + ((k + .5) / n - .5) * (.5 / ctx.fps);
      one(tk); g.globalAlpha = 1 / (k + 1); g.drawImage(glc, 0, 0, W, H);
    }
    g.globalAlpha = 1;
  }
  if (q.has('cap') && look.captions === true) drawCaption(g, groups, t, W, H, { format: FORMAT });
  if (story.overlay) story.overlay(g, t, ctx);
};
window.__meta = {
  DUR: story.DUR,
  FPS: story.FPS || 30,
  NAME: story.NAME || STORY,
  FORMAT,
  CHAPTER,
  W,
  H,
  CUES: story.CUES || [],
};
window.__ready = true;
if (!q.has('capture')) { const t0 = performance.now(); const loop = () => { window.render(((performance.now() - t0) / 1000) % story.DUR); requestAnimationFrame(loop); }; loop(); }
