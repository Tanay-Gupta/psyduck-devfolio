import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PUBLIC = path.join(ROOT, 'public');
export const CONTENT_FILE = path.join(ROOT, 'content/site.json');

export const readContent = () => JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));

/**
 * The site's own address, used in the sitemap, canonical links and share
 * images. Set it in the content file or let the host tell us.
 */
export function siteUrl(content, env = process.env) {
  const raw =
    env.SITE_URL ||
    content.site.url ||
    env.VERCEL_PROJECT_PRODUCTION_URL ||
    (env.NETLIFY && env.URL) ||
    env.CF_PAGES_URL ||
    '';
  if (!raw) return { url: 'https://example.com', guessed: true };
  return { url: (/^https?:\/\//.test(raw) ? raw : `https://${raw}`).replace(/\/+$/, ''), guessed: false };
}

/** Every page that should exist, in sitemap order. */
export function routes(content) {
  return [
    { path: '/', type: 'home' },
    ...content.work.projects.map((project) => ({ path: `/work/${project.slug}/`, type: 'project', project })),
    { path: '/resume/', type: 'resume' },
  ];
}
