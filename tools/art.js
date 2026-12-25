import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import sharp from 'sharp';
import { PUBLIC } from './site.js';
import { duckStill, getPreset, inkOn } from '../src/lib/presets.js';
import { fitName } from '../src/lib/fit.js';
import { focusLines } from '../src/lib/lines.js';

const font = (name, file) => ({ name, weight: 400, data: fs.readFileSync(new URL(`./fonts/${file}.ttf`, import.meta.url)) });
let fonts;
const loadFonts = () => (fonts ??= [font('Dela', 'dela-latin'), font('Dela Ext', 'dela-latin-ext'), font('Shippori', 'shippori-latin'), font('Shippori Ext', 'shippori-latin-ext')]);

const h = (type, style, children, props) => ({ type, props: { style: { display: 'flex', ...style }, children, ...props } });
const uri = (buf, type) => `data:${type};base64,${buf.toString('base64')}`;
const lines = (color, cx, cy, opacity, seed) =>
  uri(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><path transform="translate(${cx} ${cy})" d="${focusLines({ seed, inner: 300, spread: 240 })}" fill="${color}" opacity="${opacity}"/></svg>`
    ),
    'image/svg+xml'
  );
const picture = async (src, width) => {
  const file = path.join(PUBLIC, src);
  if (!src || !fs.existsSync(file)) return null;
  const { data, info } = await sharp(file).resize({ width }).png().toBuffer({ resolveWithObject: true });
  return { src: uri(data, 'image/png'), w: info.width, h: info.height };
};

async function toPng(tree, w, h2) {
  const svg = await satori(tree, { width: w, height: h2, fonts: loadFonts() });
  return new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng();
}

/** The card people see when the site is shared. */
export async function homeCard(content) {
  const { person, theme, mascot } = content;
  const p = getPreset(theme.preset);
  const duck = mascot.show ? await picture(mascot.image || duckStill(theme.preset), 640) : null;
  const fit = fitName(person.name);
  const size = (1080 * fit.size) / 100;
  return toPng(
    h('div', { width: 1200, height: 630, background: p.cover, position: 'relative', fontFamily: 'Shippori, Shippori Ext', color: inkOn(p.cover) }, [
      h('img', { position: 'absolute', left: 0, top: 0 }, null, { src: lines(p.coverDeep, 850, 420, 1, 4), width: 1200, height: 630 }),
      duck && h('img', { position: 'absolute', right: 40, bottom: -90 }, null, { src: duck.src, width: 560, height: Math.round((560 * duck.h) / duck.w) }),
      h('div', { position: 'absolute', left: 60, top: 60 - size * 0.21 * fit.stretch, fontFamily: 'Dela, Dela Ext', fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', transformOrigin: '0 0', transform: `scale(1, ${fit.stretch})` }, person.name.toUpperCase()),
      h('div', { position: 'absolute', left: 60, bottom: 60, background: '#fff', color: '#111', border: '5px solid #111', padding: '18px 26px', fontSize: 34, maxWidth: 540 }, `${person.role}${person.location ? `, ${person.location}` : ''}`),
    ].filter(Boolean)),
    1200,
    630
  );
}

export async function projectCard(project, content) {
  const ink = inkOn(project.color);
  const phone = project.frame === 'phone';
  const shot = await picture(project.cover, phone ? 330 : 720);
  return toPng(
    h('div', { width: 1200, height: 630, background: project.color, position: 'relative', fontFamily: 'Shippori, Shippori Ext', color: ink }, [
      h('img', { position: 'absolute', left: 0, top: 0 }, null, { src: lines(ink === '#111111' ? '#ffffff' : '#000000', 850, 330, 0.4, 9), width: 1200, height: 630 }),
      shot &&
        h('div', { position: 'absolute', left: phone ? 760 : 620, top: 70, border: '7px solid #111', borderRadius: phone ? 48 : 18, overflow: 'hidden', transform: 'rotate(-4deg)' }, [
          h('img', {}, null, { src: shot.src, width: shot.w, height: shot.h }),
        ]),
      h('div', { position: 'absolute', left: 64, top: 64, bottom: 64, width: 520, flexDirection: 'column', justifyContent: 'space-between' }, [
        h('div', { fontFamily: 'Dela, Dela Ext', fontSize: Math.min(110, 520 / (project.title.length * 0.7)), lineHeight: 1 }, project.title),
        h('div', { flexDirection: 'column', background: '#fff', color: '#111', border: '5px solid #111', padding: '20px 26px' }, [
          h('div', { fontSize: 30, lineHeight: 1.35 }, project.summary),
          h('div', { fontSize: 24, marginTop: 12 }, content.person.name),
        ]),
      ]),
    ].filter(Boolean)),
    1200,
    630
  );
}

/** The mascot's head, simple enough to read at 16 pixels. */
export function iconSvg(content) {
  const p = getPreset(content.theme.preset);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${p.cover}"/><g stroke="#111" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M48 23l13-4-3 8 4 5-15-2z" fill="${p.band}"/><circle cx="31" cy="35" r="21" fill="#fff"/><path d="M12 24c10-7 28-7 38 0l2 8c-11-6-31-6-42 0z" fill="${p.band}"/><path d="M17 43c4-6 22-6 27 0 1 5-8 8-14 8s-14-3-13-8z" fill="#FF7A1F"/></g><path d="M18 32.5l7 2c0 6-6 7-7 1zM43 32.5l-7 2c0 6 6 7 7 1z" fill="#111"/></svg>`;
}

export const iconPng = (content, size) => new Resvg(iconSvg(content), { fitTo: { mode: 'width', value: size } }).render().asPng();

/** Every generated picture as { url: () => Promise<Buffer> }. */
export function artFiles(content) {
  return {
    '/favicon.svg': async () => Buffer.from(iconSvg(content)),
    '/icon-192.png': async () => iconPng(content, 192),
    '/icon-512.png': async () => iconPng(content, 512),
    '/apple-touch-icon.png': async () => iconPng(content, 180),
    '/og.png': () => homeCard(content),
    ...Object.fromEntries(content.work.projects.map((p) => [`/og/${p.slug}.png`, () => projectCard(p, content)])),
  };
}
