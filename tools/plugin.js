import fs from 'node:fs';
import path from 'node:path';
import { artFiles } from './art.js';
import { readImages, renderVariant, variantUrl } from './images.js';
import { headTags, MIME, textFiles } from './seo.js';
import { CONTENT_FILE, PUBLIC, readContent, routes } from './site.js';
import { validate } from '../src/lib/fields.js';

const VIRTUAL = 'virtual:images';
const publicFile = (src) => fs.existsSync(path.join(PUBLIC, src));
const send = (res, status, body, type = 'application/json') => {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'no-store');
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error('That file is too big. Keep it under 20 MB.'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/**
 * The Studio writes to disk, so only pages served by this dev server, on this
 * computer, may call it. Any other website open in the browser is refused.
 */
function isLocal(req) {
  const ip = req.socket.remoteAddress ?? '';
  const local = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
  const host = (req.headers.host ?? '').replace(/:\d+$/, '');
  const site = req.headers['sec-fetch-site'];
  const origin = req.headers.origin;
  return (
    local &&
    ['localhost', '127.0.0.1', '[::1]'].includes(host) &&
    (!site || site === 'same-origin') &&
    (!origin || new URL(origin).host === req.headers.host) &&
    req.headers['x-studio'] === '1'
  );
}

const UPLOAD_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/avif': 'avif', 'image/svg+xml': 'svg', 'application/pdf': 'pdf' };

export default function portfolio() {
  let images = {};
  let building = false;
  let savedByStudio = 0;

  return {
    name: 'portfolio',
    config: (_, { command }) => {
      building = command === 'build';
    },
    async buildStart() {
      images = await readImages(PUBLIC);
    },
    resolveId: (id) => (id === VIRTUAL ? '\0' + VIRTUAL : undefined),
    load(id) {
      if (id === '\0' + VIRTUAL) return `export default ${JSON.stringify(images)}; export const built = ${building};`;
    },

    configureServer(server) {
      server.watcher.add(CONTENT_FILE);
      const cache = new Map();

      server.middlewares.use(async (req, res, next) => {
        const { pathname } = new URL(req.url, 'http://localhost');
        try {
          if (pathname.startsWith('/api/studio/')) {
            if (!isLocal(req)) return send(res, 403, { error: 'The Studio only works on this computer.' });
            const action = pathname.slice('/api/studio/'.length);
            if (action === 'content' && req.method === 'GET') return send(res, 200, { content: readContent(), images: await readImages(PUBLIC) });
            if (action === 'content' && req.method === 'PUT') {
              const content = JSON.parse((await readBody(req, 2e6)).toString('utf8'));
              const issues = validate(content, publicFile);
              if (issues.some((i) => i.level === 'error')) return send(res, 422, { error: 'Some fields need fixing first.', issues });
              savedByStudio = Date.now();
              fs.writeFileSync(CONTENT_FILE, JSON.stringify(content, null, 2) + '\n');
              return send(res, 200, { issues });
            }
            if (action === 'upload' && req.method === 'POST') {
              const ext = UPLOAD_TYPES[req.headers['content-type']];
              if (!ext) return send(res, 415, { error: 'Use a PNG, JPG, WebP, AVIF or SVG picture.' });
              const name = decodeURIComponent(req.headers['x-name'] ?? 'picture')
                .replace(/\.[^.]*$/, '')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '')
                .slice(0, 60) || 'picture';
              const dir = ext === 'pdf' ? '' : '/images/uploads';
              fs.mkdirSync(path.join(PUBLIC, dir), { recursive: true });
              let url = `${dir}/${name}.${ext}`;
              for (let n = 2; publicFile(url); n++) url = `${dir}/${name}-${n}.${ext}`;
              const body = await readBody(req, 20e6);
              fs.writeFileSync(path.join(PUBLIC, url), body);
              images = await readImages(PUBLIC);
              const mod = server.moduleGraph.getModuleById('\0' + VIRTUAL);
              if (mod) server.moduleGraph.invalidateModule(mod);
              return send(res, 200, { url, image: images[url] ?? null });
            }
            return send(res, 404, { error: 'No such thing.' });
          }

          const variant = pathname.match(/^\/_img\/(.+)-(ink|\d+)\.webp$/);
          if (variant) {
            const src = decodeURIComponent(variant[1]);
            const file = ['/images/' + src, '/' + src].find(publicFile);
            const full = file && path.join(PUBLIC, file);
            if (!full || !full.startsWith(PUBLIC + path.sep)) return next();
            const key = `${pathname}:${fs.statSync(full).mtimeMs}`;
            if (!cache.has(key)) cache.set(key, await renderVariant(PUBLIC, file, variant[2]));
            return send(res, 200, cache.get(key), 'image/webp');
          }

          const content = readContent();
          const base = `http://${req.headers.host}`;
          const ext = pathname.split('.').pop();
          const text = textFiles(content, base)[pathname];
          if (text !== undefined) return send(res, 200, text, MIME[ext]);
          const art = artFiles(content)[pathname];
          if (art) return send(res, 200, await art(), MIME[ext]);
          next();
        } catch (e) {
          if (pathname.startsWith('/api/studio/')) return send(res, e.status ?? 500, { error: e.message });
          next(e);
        }
      });
    },

    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (!ctx.server) return html;
        const content = readContent();
        const url = (ctx.originalUrl ?? '/').split('?')[0].replace(/\/?$/, '/');
        const route = url === '/studio/' ? { type: 'missing', path: url } : (routes(content).find((r) => r.path === url) ?? { type: 'missing', path: url });
        return html.replace('<!--head-->', headTags(route, content, `http://${ctx.server.config.server.host || 'localhost'}`)).replace('__LANG__', content.site.language);
      },
    },

    /** The Studio already shows what it saved, so don't reload it. */
    handleHotUpdate({ file, server, modules }) {
      if (file === CONTENT_FILE && Date.now() - savedByStudio < 2000) {
        modules.forEach((m) => server.moduleGraph.invalidateModule(m));
        return [];
      }
    },
  };
}

/** Writes every resized picture the pages refer to. */
export async function writeVariants(outDir, content) {
  const images = await readImages(PUBLIC);
  const jobs = Object.entries(images).flatMap(([src, { widths }]) => widths.map((w) => [src, String(w)]));
  if (content.person.photoStyle === 'ink' && content.person.photo.startsWith('/')) jobs.push([content.person.photo, 'ink']);
  await Promise.all(
    jobs.map(async ([src, tag]) => {
      const file = path.join(outDir, variantUrl(src, tag));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, await renderVariant(PUBLIC, src, tag));
    })
  );
  return jobs.length;
}
