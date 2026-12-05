/** Deterministic per-load shuffle so MCQ option order (and the correct-answer
 *  position) differs on every page load instead of always landing first. */

/** Small fast PRNG so a given seed always produces the same shuffle. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Returns a fresh random 31-bit seed — a different one each call/load. */
export function randomSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff);
}

/** Fisher–Yates shuffle of the option indices with a seeded PRNG. */
export function shuffleOptions(options: string[], correctIndex: number, seed: number) {
  const rand = mulberry32(seed);
  const indices = options.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return {
    options: indices.map((i) => options[i]),
    correctIndex: indices.indexOf(correctIndex),
  };
}

/** Mix a stable question id into the load seed so each question shuffles
 *  independently but stays stable within a single load. */
export function questionSeed(loadSeed: number, questionId: number | string): number {
  let h = 2166136261;
  const s = String(questionId);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (loadSeed ^ (h >>> 0)) >>> 0;
}
