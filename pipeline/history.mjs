import fs from 'node:fs';
import path from 'node:path';
import {
  MANIFESTS_DIR,
  MASTER_RULES_PATH,
  normalizeTr,
} from './config.mjs';

/**
 * manifests/ dizinindeki tüm video_*.json dosyalarını kronolojik sırada yükler.
 */
export function loadManifestHistory({
  manifestsDir = MANIFESTS_DIR,
  excludeId = null,
} = {}) {
  if (!fs.existsSync(manifestsDir)) return [];
  const files = fs
    .readdirSync(manifestsDir)
    .filter((f) => /^video_.+\.json$/i.test(f));

  const items = [];
  for (const file of files) {
    const fullPath = path.join(manifestsDir, file);
    try {
      const data = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
      const vidId = String(data.id || file.replace(/^video_|\.json$/gi, ''));
      if (excludeId && vidId === String(excludeId)) continue;
      items.push({ ...data, _file: file, _path: fullPath });
    } catch {
      // Bozuk dosyayı yoksayma yerine tarih sıralamasına dahil etme; validator ayrıca yakalar
    }
  }

  items.sort(compareManifestOrder);

  return items;
}

/**
 * İki manifesti kronolojik sıraya göre karşılaştırır.
 */
export function compareManifestOrder(a, b) {
  const da = String(a?.tarih || '');
  const db = String(b?.tarih || '');
  if (da !== db) return da.localeCompare(db);
  const ca = String(a?.created_at || '');
  const cb = String(b?.created_at || '');
  if (ca !== cb) return ca.localeCompare(cb);
  const na = Number(a?.sequence_index ?? NaN);
  const nb = Number(b?.sequence_index ?? NaN);
  if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
  return String(a?.id || '').localeCompare(String(b?.id || ''), 'tr');
}

/**
 * candidate manifestinin target manifestinden kesin olarak daha sonra üretilip üretilmediğini döner.
 */
export function isStrictlyAfter(candidate, target) {
  const dc = String(candidate?.tarih || '');
  const dt = String(target?.tarih || '');
  if (dc && dt) {
    if (dc > dt) return true;
    if (dc < dt) return false;
  }
  const sc = Number(candidate?.sequence_index ?? NaN);
  const st = Number(target?.sequence_index ?? NaN);
  if (!Number.isNaN(sc) && !Number.isNaN(st)) {
    if (sc > st) return true;
    if (sc < st) return false;
  }
  const cc = String(candidate?.created_at || '');
  const ct = String(target?.created_at || '');
  if (cc && ct) {
    if (cc > ct) return true;
    if (cc < ct) return false;
  }
  return false;
}

/**
 * Bir hikaye slug'ı (stories/<story>/) için eşleşen manifest dosyasını bulur.
 */
export function findManifestForStory(storySlug, manifestsDir = MANIFESTS_DIR) {
  if (!storySlug || !fs.existsSync(manifestsDir)) return null;
  const direct = path.join(manifestsDir, `video_${storySlug}.json`);
  if (fs.existsSync(direct)) return direct;
  const legacyDirect = path.join(manifestsDir, `video_legacy_${storySlug}.json`);
  if (fs.existsSync(legacyDirect)) return legacyDirect;

  const history = loadManifestHistory({ manifestsDir });
  const normalizedSlug = normalizeTr(storySlug);
  const match = history.find(
    (m) =>
      m.story_slug === storySlug ||
      String(m.id) === String(storySlug) ||
      normalizeTr(m.konu) === normalizedSlug
  );
  return match ? match._path : null;
}

/**
 * MASTER-KURALLAR.md içindeki "Daha Önce İşlenen Konular" listesini okur.
 */
export function loadCoveredTopicsFromMasterRules(
  masterRulesPath = MASTER_RULES_PATH
) {
  if (!fs.existsSync(masterRulesPath)) return [];
  const raw = fs.readFileSync(masterRulesPath, 'utf-8');
  const marker = '### Daha Önce İşlenen Konular';
  const start = raw.indexOf(marker);
  if (start === -1) return [];
  const rest = raw.slice(start);
  const nextSection = rest.indexOf('\n---');
  const block = nextSection === -1 ? rest : rest.slice(0, nextSection);

  const topics = [];
  for (const line of block.split('\n')) {
    const m = line.match(/^\s*\d+\.\s+(.+)$/);
    if (m) topics.push(m[1].trim());
  }
  return topics;
}
