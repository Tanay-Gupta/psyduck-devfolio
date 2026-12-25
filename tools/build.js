import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { artFiles } from './art.js';
import { report } from './check.js';
import { writeVariants } from './plugin.js';
import { headTags, textFiles } from './seo.js';
import { readContent, ROOT, routes, siteUrl } from './site.js';

const DIST = path.join(ROOT, 'dist');
const SSR = path.join(ROOT, 'node_modules/.portfolio-ssr');
const write = (url, data) => {
  const file = path.join(DIST, url);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
};

if (!report()) process.exit(1);
const content = readContent();
const { url: base, guessed } = siteUrl(content);

// 1. The browser bundle, then the same app compiled for Node
await build({ root: ROOT, logLevel: 'warn' });
await build({ root: ROOT, logLevel: 'warn', build: { ssr: 'src/entry-server.jsx', outDir: SSR, emptyOutDir: true, copyPublicDir: false } });
const { render } = await import(pathToFileURL(path.join(SSR, 'entry-server.js')));

// 2. Real HTML for every page, so search engines and slow phones get the
//    content without running any JavaScript
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const page = (route) =>
  template
    .replace('__LANG__', content.site.language)
    .replace('<!--head-->', () => headTags(route, content, base))
    .replace('<!--app-->', () => render(route.path));
const pages = routes(content);
for (const r of pages) write(path.join(r.path, 'index.html'), page(r));
write('404.html', page({ type: 'missing', path: '/404/' }));
if (process.env.VITE_STUDIO === 'true') write('studio/index.html', page({ type: 'missing', path: '/studio/' }));

// 3. sitemap, robots, llms.txt and friends, icons, share images, resized pictures
for (const [url, text] of Object.entries(textFiles(content, base))) write(url, text);
const art = Object.entries(artFiles(content));
await Promise.all(art.map(async ([url, make]) => write(url, await make())));
const variants = await writeVariants(DIST, content);
fs.rmSync(SSR, { recursive: true, force: true });

console.log(`\n${pages.length} pages, ${art.length} icons and share images, ${variants} resized pictures. All in dist/`);
if (guessed) console.warn('No web address set, so links in the sitemap say example.com. Set "url" in content/site.json or the SITE_URL variable.');
