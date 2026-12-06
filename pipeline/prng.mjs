import crypto from 'node:crypto';
import {
  DURATION_LIMITS,
  CONSECUTIVE_DURATION_MIN_DIFF,
  DURATION_RECENT_WINDOW,
  DURATION_SIMILARITY_TOLERANCE,
  DURATION_SIMILARITY_MAX_MATCHES,
} from './config.mjs';

/**
 * Mulberry32 deterministik sözde rastgele sayı üreteci.
 */
export function createRng(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Geçmişte kullanılmamış benzersiz bir tam sayı seed üretir.
 */
export function generateUniqueSeed(usedSeeds = new Set()) {
  for (let attempt = 0; attempt < 1000; attempt++) {
    const candidate = crypto.randomInt(100000, 2147483647);
    if (!usedSeeds.has(candidate)) return candidate;
  }
  throw new Error('Benzersiz seed üretilemedi.');
}

/**
 * Verilen diziden deterministik olarak tek bir eleman seçer.
 */
export function pickOne(rng, items) {
  if (!items || items.length === 0) {
    throw new Error('Seçim yapılacak aday havuzu boş.');
  }
  const idx = Math.floor(rng() * items.length);
  return items[Math.min(idx, items.length - 1)];
}

/**
 * Verilen diziden tekrar etmeden deterministik olarak count adet eleman seçer.
 */
export function pickMany(rng, items, count) {
  if (!items || items.length < count) {
    throw new Error(`Yeterli aday yok: istenen=${count}, mevcut=${items ? items.length : 0}`);
  }
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/**
 * Kural 2'ye uygun, tek bir süreye yığılmayı önleyen ağırlıklı ve katmanlı süre seçimi.
 * - short: 30..55 sn aralığı 5 banda ayrılır; son 10 videoda en az kullanılan bantlara yüksek ağırlık verilir.
 * - long: 240..480 sn aralığı 6 banda ayrılır; aynı şekilde ağırlıklı seçilir.
 * - Ardışık iki videoda en az 4 sn fark korunur.
 * - Son 10 videoda ±2 sn içinde en fazla 1 eşleşme kuralı sağlanır.
 */
export function pickWeightedDuration(rng, format = 'short', recentDurations = []) {
  const limits = DURATION_LIMITS[format] || DURATION_LIMITS.short;
  const recentWindow = recentDurations.slice(-DURATION_RECENT_WINDOW);
  const lastDur = recentDurations.length > 0 ? recentDurations[recentDurations.length - 1] : null;

  const candidates = [];
  const step = format === 'long' ? 5 : 1;
  for (let d = limits.min; d <= limits.max; d += step) {
    if (lastDur !== null && Math.abs(d - lastDur) < CONSECUTIVE_DURATION_MIN_DIFF) {
      continue;
    }
    const closeCount = recentWindow.filter(
      (prev) => Math.abs(d - prev) <= DURATION_SIMILARITY_TOLERANCE
    ).length;
    if (closeCount > DURATION_SIMILARITY_MAX_MATCHES) {
      continue;
    }
    candidates.push(d);
  }

  if (candidates.length === 0) {
    throw new Error(
      `Süre kuralı için uygun aday kalmadı (format=${format}, son=${lastDur}).`
    );
  }

  // Bant bazlı ağırlıklandırma (tek bir süreye yığılmayı önler)
  const bandCount = format === 'long' ? 6 : 5;
  const span = limits.max - limits.min + 1;
  const bandSize = span / bandCount;
  const bandCounts = new Array(bandCount).fill(0);
  for (const prev of recentWindow) {
    const bIdx = Math.min(
      bandCount - 1,
      Math.max(0, Math.floor((prev - limits.min) / bandSize))
    );
    bandCounts[bIdx] += 1;
  }

  const weights = candidates.map((d) => {
    const bIdx = Math.min(
      bandCount - 1,
      Math.max(0, Math.floor((d - limits.min) / bandSize))
    );
    // Az kullanılan banda daha yüksek ağırlık ver; ±2 sn yakınlığı hiç yoksa ekstra teşvik et
    const closePenalty = recentWindow.some(
      (prev) => Math.abs(d - prev) <= DURATION_SIMILARITY_TOLERANCE
    )
      ? 0.45
      : 1.0;
    return (1 / (1 + bandCounts[bIdx] * 1.5)) * closePenalty;
  });

  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  let r = rng() * totalWeight;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}
