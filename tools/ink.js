import sharp from 'sharp';

/**
 * Turns a photo into manga: brush lines, screentone and solid blacks.
 *
 *   1. Lines come from the difference between two blurs (the XDoG method).
 *   2. Mid-greys become dots on a 45 degree grid, bigger where it's darker.
 *   3. Deep shadows become solid ink.
 *
 * The result is black ink on transparent, so the paper colour shows through.
 */
export async function inkPhoto(input, { width = 1200, dot = 7 } = {}) {
  const base = sharp(input).rotate().resize({ width, withoutEnlargement: false }).flatten({ background: '#fff' }).greyscale().normalise({ lower: 2, upper: 98 });
  const { data: soft, info } = await base.clone().blur(1.6).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: ch } = info;
  const [g1, g2, form] = await Promise.all([1.1, 2.4, 5].map((s) => base.clone().blur(s).raw().toBuffer()));

  const out = Buffer.alloc(w * h * 4);
  const smooth = (a, b, v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const c = Math.SQRT1_2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * ch;
      const lum = (soft[i] * 0.6 + form[i] * 0.4) / 255;

      const edge = (g1[i] - 0.965 * g2[i]) / 255;
      const line = 1 - smooth(-0.022, 0.006, edge - 0.012 * lum);

      const u = ((x * c - y * c) / dot) % 1;
      const v = ((x * c + y * c) / dot) % 1;
      const d = Math.hypot((u < 0 ? u + 1 : u) - 0.5, (v < 0 ? v + 1 : v) - 0.5);
      const r = 0.62 * (1 - smooth(0.24, 0.66, lum));
      const tone = r < 0.07 ? 0 : 1 - smooth(r - 0.1, r + 0.1, d);

      const black = 1 - smooth(0.2, 0.25, lum);
      const ink = Math.max(line, tone, black);
      const o = (y * w + x) * 4;
      out[o] = out[o + 1] = out[o + 2] = 17;
      out[o + 3] = Math.round(ink * 255);
    }
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } });
}
