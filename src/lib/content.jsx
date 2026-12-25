import { createContext, useContext } from 'react';
import images from 'virtual:images';

export const ContentContext = createContext(null);
export const useContent = () => useContext(ContentContext);

const RAW = new Set(['url', 'link', 'repo', 'slug', 'email', 'photo', 'cover', 'image', 'formEndpoint', 'resumeFile', 'color', 'preset', 'sfx']);
const curl = (s) =>
  s
    .replace(/(^|[\s([{])"/g, '$1\u201c')
    .replace(/"/g, '\u201d')
    .replace(/(^|[\s([{\u201c])'/g, '$1\u2018')
    .replace(/'/g, '\u2019');

/** Turns typed quotes into proper ones, so nobody has to think about it. */
export function typeset(value, key) {
  if (typeof value === 'string') return RAW.has(key) ? value : curl(value);
  if (Array.isArray(value)) return value.map((v) => typeset(v, key));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, typeset(v, k)]));
  return value;
}

const variant = (src, tag) => `/_img/${src.replace(/^\/(images\/)?/, '')}-${tag}.webp`;

/**
 * A picture from public/images. Raster files get resized copies and a srcset,
 * SVGs and remote pictures are used as they are.
 */
export function Picture({ src, alt = '', sizes = '100vw', ink = false, eager = false, className, style }) {
  if (!src) return null;
  const info = images[src];
  const raster = /\.(png|jpe?g|webp|avif)$/i.test(src);
  const common = {
    alt,
    className,
    style,
    width: info?.w,
    height: info?.h,
    loading: eager ? 'eager' : 'lazy',
    fetchPriority: eager ? 'high' : undefined,
    decoding: 'async',
    draggable: false,
  };
  if (ink && src.startsWith('/') && raster) return <img {...common} src={variant(src, 'ink')} />;
  if (!info?.widths.length) return <img {...common} src={src} />;
  return <img {...common} src={variant(src, info.widths[Math.min(1, info.widths.length - 1)])} srcSet={info.widths.map((w) => `${variant(src, w)} ${w}w`).join(', ')} sizes={sizes} />;
}
