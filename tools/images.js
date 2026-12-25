import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { inkPhoto } from './ink.js';

const WIDTHS = [480, 960, 1600];
const RASTER = /\.(png|jpe?g|webp|avif)$/i;

/** /images/projects/tiffin.webp, 960  ->  /_img/projects/tiffin.webp-960.webp */
export const variantUrl = (src, tag) => `/_img/${src.replace(/^\/(images\/)?/, '')}-${tag}.webp`;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : path.join(dir, e.name)));
}

/** Reads size and picks sensible widths for every picture in public/images. */
export async function readImages(publicDir) {
  const map = {};
  await Promise.all(
    walk(path.join(publicDir, 'images')).map(async (file) => {
      if (!RASTER.test(file) && !/\.svg$/i.test(file)) return;
      const src = '/' + path.relative(publicDir, file).split(path.sep).join('/');
      try {
        const m = await sharp(file).metadata();
        const turned = (m.orientation ?? 1) >= 5;
        const [w, h] = turned ? [m.height, m.width] : [m.width, m.height];
        map[src] = { w, h, widths: RASTER.test(file) ? [...WIDTHS.filter((x) => x < w), Math.min(w, 2000)] : [] };
      } catch {
        console.warn(`Skipped ${src}: it doesn't look like a picture.`);
      }
    })
  );
  return map;
}

/** Makes one variant. `tag` is a width, or "ink". */
export async function renderVariant(publicDir, src, tag) {
  const file = path.join(publicDir, src);
  if (tag === 'ink') return (await inkPhoto(file)).webp({ quality: 80, alphaQuality: 90, effort: 5 }).toBuffer();
  return sharp(file).rotate().resize({ width: Number(tag) }).webp({ quality: 80, effort: 5 }).toBuffer();
}
