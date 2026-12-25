import advances from './advances.json' with { type: 'json' };

const CAP = 0.726; // height of a capital, as a share of the font size
const SPACE = 0.34;
const width = (word) => [...word].reduce((sum, ch) => sum + (advances[ch] ?? 0.8), 0);
const round = (n) => Math.round(n * 1000) / 1000;

/**
 * Works out how big the name on the cover should be. It fills the full width
 * whatever its length, on one line for wide screens and one word per line for
 * phones, and stretches upward like a magazine title. Because the letter
 * widths are known ahead of time, the server gets it right and nothing jumps
 * when the page loads.
 */
export function fitName(name) {
  const words = name.toUpperCase().trim().split(/\s+/);
  const total = words.reduce((s, w) => s + width(w), 0) + SPACE * (words.length - 1);
  const one = 99 / total;
  const stretch = (size, target) => round(Math.min(1.9, Math.max(1, target / (size * CAP))));
  return {
    words: words.map((w) => {
      const size = Math.min(99 / width(w), 34);
      return { text: w, size: round(size), stretch: stretch(size, words.length > 2 ? 15 : 21) };
    }),
    size: round(Math.min(one, 21)),
    stretch: stretch(Math.min(one, 21), 11.5),
  };
}
