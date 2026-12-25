import { routes } from './site.js';
import { getPreset } from '../src/lib/presets.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const abs = (base, p) => (/^https?:/.test(p) ? p : base + p);

function describe(route, content) {
  const { person, site } = content;
  if (route.type === 'project') {
    const { project } = route;
    return { title: `${project.title}, a project by ${person.name}`, description: project.summary, image: `/og/${project.slug}.png`, type: 'article' };
  }
  if (route.type === 'resume') return { title: `Résumé of ${person.name}`, description: `Work history, projects and skills of ${person.name}, ${person.role.toLowerCase()} in ${person.location}.`, image: '/og.png', type: 'profile' };
  if (route.type === 'missing') return { title: `Page not found, ${person.name}`, description: 'This page does not exist.', image: '/og.png', type: 'website', noindex: true };
  return { title: site.title, description: site.description, image: '/og.png', type: 'profile' };
}

function structuredData(route, content, base) {
  const { person, site, work, experience, toolbox } = content;
  const me = {
    '@type': 'Person',
    '@id': `${base}/#person`,
    name: person.name,
    givenName: person.firstName,
    jobTitle: person.role,
    url: `${base}/`,
    image: `${base}/og.png`,
    email: `mailto:${person.email}`,
    address: person.location ? { '@type': 'PostalAddress', addressLocality: person.location } : undefined,
    sameAs: person.socials.map((s) => s.url).filter((u) => new URL(u).pathname.length > 1),
    knowsAbout: toolbox.groups.flatMap((g) => g.items),
    worksFor: /^(now|present|current)$/i.test(experience.jobs[0]?.end ?? '') ? { '@type': 'Organization', name: experience.jobs[0].company } : undefined,
    alumniOf: experience.education.map((e) => ({ '@type': 'EducationalOrganization', name: e.place })),
  };
  const website = { '@type': 'WebSite', '@id': `${base}/#site`, url: `${base}/`, name: person.name, description: site.description, inLanguage: site.language, publisher: { '@id': me['@id'] } };

  if (route.type === 'project') {
    const p = route.project;
    return [
      {
        '@type': 'CreativeWork',
        name: p.title,
        description: p.summary,
        url: `${base}${route.path}`,
        image: `${base}/og/${p.slug}.png`,
        dateCreated: p.year || undefined,
        keywords: p.stack.join(', '),
        creator: { '@type': 'Person', '@id': me['@id'], name: person.name, url: `${base}/` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: person.name, item: `${base}/` },
          { '@type': 'ListItem', position: 2, name: p.title, item: `${base}${route.path}` },
        ],
      },
    ];
  }
  if (route.type === 'home')
    return [
      { '@type': 'ProfilePage', url: `${base}/`, name: site.title, mainEntity: me },
      website,
      { '@type': 'ItemList', name: work.title, itemListElement: work.projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: `${base}/work/${p.slug}/` })) },
    ];
  return [{ '@type': 'ProfilePage', url: `${base}${route.path}`, mainEntity: me }];
}

/** Everything that goes in <head> for one page. */
export function headTags(route, content, base) {
  const { person, site, theme } = content;
  const d = describe(route, content);
  const url = base + (route.path ?? '/');
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': structuredData(route, content, base) }).replace(/</g, '\\u003c');
  return [
    `<title>${esc(d.title)}</title>`,
    `<meta name="description" content="${esc(d.description)}">`,
    `<meta name="author" content="${esc(person.name)}">`,
    site.keywords.length && route.type === 'home' && `<meta name="keywords" content="${esc(site.keywords.join(', '))}">`,
    `<meta name="robots" content="${d.noindex ? 'noindex' : 'index, follow, max-image-preview:large, max-snippet:-1'}">`,
    !d.noindex && `<link rel="canonical" href="${esc(url)}">`,
    `<meta name="theme-color" content="${getPreset(theme.preset).cover}">`,
    `<meta property="og:type" content="${d.type}">`,
    `<meta property="og:site_name" content="${esc(person.name)}">`,
    `<meta property="og:title" content="${esc(d.title)}">`,
    `<meta property="og:description" content="${esc(d.description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(abs(base, d.image))}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(d.title)}">`,
    `<meta property="og:locale" content="${esc(site.language.replace('-', '_'))}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(d.title)}">`,
    `<meta name="twitter:description" content="${esc(d.description)}">`,
    `<meta name="twitter:image" content="${esc(abs(base, d.image))}">`,
    `<script type="application/ld+json">${json}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');
}

const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];
const day = (d = new Date()) => d.toISOString().slice(0, 10);

/** The small text files. Returns { '/robots.txt': '...', ... } */
export function textFiles(content, base) {
  const { person, site, work, about, experience, toolbox, contact, theme } = content;
  const preset = getPreset(theme.preset);
  const pages = routes(content);
  const socials = person.socials;
  const files = {};

  files['/robots.txt'] = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /studio',
    '',
    ...(site.allowAiCrawlers ? [] : [...AI_BOTS.map((b) => `User-agent: ${b}`), 'Disallow: /', '']),
    `Sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n');

  files['/sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages
  .map(
    (r) => `  <url>
    <loc>${esc(base + r.path)}</loc>
    <lastmod>${day()}</lastmod>${r.project ? `\n    <image:image><image:loc>${esc(abs(base, r.project.cover))}</image:loc></image:image>` : ''}
  </url>`
  )
  .join('\n')}
</urlset>
`;

  const md = (s) => s.trim();
  const full = [
    `# ${person.name}`,
    '',
    `> ${person.role} in ${person.location}. ${md(site.description)}`,
    '',
    ...about.paragraphs,
  ];
  if (site.allowAiCrawlers) {
    files['/llms.txt'] = [
      ...full,
      '',
      '## Projects',
      '',
      ...work.projects.map((p) => `- [${p.title}](${base}/work/${p.slug}/): ${p.summary}`),
      '',
      '## Background',
      '',
      `- [Résumé](${base}/resume/): ${experience.jobs.map((j) => `${j.role} at ${j.company} (${j.start} to ${j.end})`).join('; ')}`,
      `- [Everything on one page](${base}/llms-full.txt): this site as plain text`,
      '',
      '## Contact',
      '',
      `- Email: ${person.email}`,
      ...(person.availability ? [`- Availability: ${person.availability}`] : []),
      ...socials.map((s) => `- [${s.label}](${s.url})`),
      '',
    ].join('\n');

    files['/llms-full.txt'] = [
      ...full,
      '',
      '## Projects',
      ...work.projects.flatMap((p) => [
        '',
        `### ${p.title} (${p.year})`,
        '',
        p.summary,
        '',
        `Role: ${p.role}. Made with: ${p.stack.join(', ')}.`,
        ...p.story.flatMap((s) => ['', `#### ${s.heading}`, '', s.text]),
        ...(p.results.length ? ['', '#### How it turned out', '', ...p.results.map((r) => `- ${r}`)] : []),
      ]),
      '',
      '## Experience',
      ...experience.jobs.flatMap((j) => ['', `### ${j.role}, ${j.company} (${j.start} to ${j.end})`, '', j.summary, '', ...j.highlights.map((h) => `- ${h}`)]),
      '',
      '## Education',
      '',
      ...experience.education.map((e) => `- ${e.title}, ${e.place}, ${e.year}`),
      '',
      '## Skills',
      '',
      ...toolbox.groups.map((g) => `- ${g.label}: ${g.items.join(', ')}`),
      '',
      '## Contact',
      '',
      `${contact.text} Email ${person.email}.`,
      '',
    ].join('\n');
  }

  files['/manifest.webmanifest'] = JSON.stringify(
    {
      name: person.name,
      short_name: person.firstName,
      description: site.description,
      start_url: '/',
      display: 'browser',
      background_color: preset.cover,
      theme_color: preset.cover,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2
  );

  files['/humans.txt'] = [
    '/* WHO */',
    `${person.name}, ${person.role}`,
    `From: ${person.location}`,
    `Email: ${person.email}`,
    ...socials.map((s) => `${s.label}: ${s.url}`),
    '',
    '/* SITE */',
    `Last update: ${day().replaceAll('-', '/')}`,
    'Built with: React, Vite, three.js, one rubber duck',
    '',
  ].join('\n');

  const expires = new Date(Date.now() + 330 * 864e5);
  files['/.well-known/security.txt'] = [`Contact: mailto:${person.email}`, `Expires: ${expires.toISOString().slice(0, 19)}Z`, `Canonical: ${base}/.well-known/security.txt`, `Preferred-Languages: ${site.language}`, ''].join('\n');

  const v = (s) => s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
  const rest = person.name.trim().split(/\s+/).slice(1).join(' ');
  files['/contact.vcf'] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${v(rest)};${v(person.firstName)};;;`,
    `FN:${v(person.name)}`,
    `TITLE:${v(person.role)}`,
    `EMAIL;TYPE=INTERNET:${person.email}`,
    ...(person.phone ? [`TEL;TYPE=CELL:${person.phone}`] : []),
    `URL:${base}/`,
    ...(person.location ? [`ADR;TYPE=HOME:;;;${v(person.location)};;;`] : []),
    'END:VCARD',
    '',
  ].join('\r\n');

  return files;
}

export const MIME = { txt: 'text/plain; charset=utf-8', xml: 'application/xml; charset=utf-8', webmanifest: 'application/manifest+json', vcf: 'text/vcard; charset=utf-8', png: 'image/png', svg: 'image/svg+xml', webp: 'image/webp' };
