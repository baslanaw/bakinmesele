import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Bir bölümün (chNN.js + chapters metadata + words slice + manifest + format/scale/reel)
 * SHA-256 özetini hesaplar; değişmeyen bölümleri kaldığı yerden devam ederken atlamak için kullanılır.
 */
export function computeChapterHash({
  storyDir,
  chapterMeta,
  format = 'long',
  scale = 1,
  reel = false,
  manifestPath = null,
  wordsSlice = null,
}) {
  const h = crypto.createHash('sha256');
  h.update(JSON.stringify({ format, scale, reel: Boolean(reel), chapterMeta }));

  if (chapterMeta?.id) {
    const chFile = path.join(storyDir, 'chapters', `${chapterMeta.id}.js`);
    if (fs.existsSync(chFile)) {
      h.update(fs.readFileSync(chFile));
    }
  }
  const hostFile = path.join(storyDir, 'story.js');
  if (fs.existsSync(hostFile)) {
    h.update(fs.readFileSync(hostFile));
  }
  if (manifestPath && fs.existsSync(manifestPath)) {
    h.update(fs.readFileSync(manifestPath));
  }
  if (wordsSlice !== null) {
    h.update(JSON.stringify(wordsSlice));
  } else {
    const wordsFile = path.join(storyDir, 'voice', 'words.json');
    if (fs.existsSync(wordsFile)) {
      const allW = JSON.parse(fs.readFileSync(wordsFile, 'utf-8')).words || [];
      const s = Number(chapterMeta?.start ?? chapterMeta?.start_sec ?? 0);
      const e = Number(chapterMeta?.end ?? 1e9);
      h.update(JSON.stringify(allW.filter((w) => w.end > s && w.start < e)));
    }
  }
  return h.digest('hex');
}

export function readChapterHash(hashPath) {
  if (!fs.existsSync(hashPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(hashPath, 'utf-8'));
  } catch {
    return null;
  }
}

export function writeChapterHash(hashPath, payload) {
  fs.mkdirSync(path.dirname(hashPath), { recursive: true });
  fs.writeFileSync(hashPath, JSON.stringify(payload, null, 2), 'utf-8');
}

export function shouldSkipChapter({ outMp4Path, hashPath, currentHash, force = false }) {
  if (force) return false;
  if (!fs.existsSync(outMp4Path)) return false;
  const cached = readChapterHash(hashPath);
  return Boolean(cached && cached.hash === currentHash);
}
