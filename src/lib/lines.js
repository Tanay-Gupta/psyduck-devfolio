/** Repeatable randomness, so the server and the browser draw the same lines. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Manga focus lines: thin wedges that start outside the frame and taper to
 * a point somewhere around the subject. Returns one SVG path in a
 * -1000..1000 box centred on 0,0.
 */
export function focusLines({ seed = 7, count = 110, inner = 330, spread = 220, thick = 1 } = {}) {
  const r = seeded(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = ((i + r() * 0.9) / count) * Math.PI * 2;
    const w = (0.004 + r() * r() * 0.022) * thick;
    const tip = inner + r() * spread;
    const p = (ang, rad) => `${Math.round(Math.cos(ang) * rad)} ${Math.round(Math.sin(ang) * rad)}`;
    d += `M${p(a, tip)}L${p(a - w, 1500)}L${p(a + w, 1500)}Z`;
  }
  return d;
}

/** A spiky shout balloon, as polygon points in a 0..100 box. */
export function burst({ seed = 3, spikes = 18, depth = 13 } = {}) {
  const r = seeded(seed);
  return Array.from({ length: spikes * 2 }, (_, i) => {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const rad = i % 2 ? 50 - depth - r() * 3 : 50 - r() * 5;
    return `${(50 + Math.cos(a) * rad).toFixed(1)},${(50 + Math.sin(a) * rad).toFixed(1)}`;
  }).join(' ');
}
