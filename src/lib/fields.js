/**
 * Every editable field in content/site.json, described once.
 *
 * The Studio builds its forms from this list, `npm run check` validates
 * against it, and content/schema.json (autocomplete in your code editor)
 * is generated from it. Add a field here and all three pick it up.
 */
const text = (key, label, extra) => ({ key, label, type: 'text', ...extra });
const long = (key, label, extra) => ({ key, label, type: 'long', ...extra });
const url = (key, label, extra) => ({ key, label, type: 'url', ...extra });
const image = (key, label, extra) => ({ key, label, type: 'image', ...extra });
const list = (key, label, extra) => ({ key, label, type: 'list', ...extra });
const toggle = (key, label, extra) => ({ key, label, type: 'toggle', ...extra });
const color = (key, label, extra) => ({ key, label, type: 'color', ...extra });
const select = (key, label, options, extra) => ({ key, label, type: 'select', options, ...extra });
const repeat = (key, label, item, fields, extra) => ({ key, label, type: 'repeat', item, fields, ...extra });

/** Katakana sound effects, with what an English edition would print beside them. */
export const SOUND_EFFECTS = {
  ジュー: 'sizzle',
  ガタンゴトン: 'clickety-clack',
  カチッ: 'click',
  ガーガー: 'quack quack',
  カタカタ: 'typing',
  ドン: 'boom',
  キラキラ: 'sparkle',
  ゴゴゴ: 'rumble',
  シーン: 'dead silence',
  ピコーン: 'an idea',
};

export const SECTIONS = [
  {
    key: 'person',
    label: 'You',
    path: '/',
    fields: [
      text('name', 'Full name', { required: true, help: 'Shown huge on the cover. It resizes itself to fit.' }),
      text('firstName', 'First name', { required: true }),
      text('role', 'What you do', { required: true, help: 'A short job title, like "Software engineer".' }),
      text('location', 'Where you are'),
      text('email', 'Email', { required: true, format: 'email' }),
      text('phone', 'Phone', { help: 'Optional. Appears on your résumé and contact card.' }),
      text('availability', 'Availability', { max: 44, help: 'The burst on the cover. Leave empty to hide it.' }),
      image('photo', 'Your picture', { required: true, help: 'Portrait works best, at least 900px tall.' }),
      text('photoAlt', 'Describe the picture', { help: 'Read aloud by screen readers.' }),
      select('photoStyle', 'Picture style', [
        ['ink', 'Ink it (turns a photo into manga)'],
        ['original', 'Leave it as it is'],
      ]),
      url('resumeFile', 'Résumé PDF', { local: true, help: 'Optional, e.g. /resume.pdf. Without one, the site makes a résumé page from your content.' }),
      repeat('socials', 'Links', 'link', [text('label', 'Name', { required: true }), url('url', 'Address', { required: true })]),
    ],
  },
  {
    key: 'hero',
    label: 'Cover',
    path: '/',
    fields: [
      long('line', 'Your one line', { required: true, max: 110, help: 'What you do, the way you would say it to a friend.' }),
      text('primaryLabel', 'Main button', { required: true, max: 24 }),
      text('secondaryLabel', 'Second button', { max: 24 }),
    ],
  },
  {
    key: 'mascot',
    label: 'Mascot',
    path: '/',
    fields: [
      toggle('show', 'Show the mascot'),
      text('name', 'Name', { required: true }),
      image('image', 'Use your own art', { help: 'A PNG, WebP or SVG with a transparent background replaces the 3D duck. Only use art you have the rights to.' }),
      text('hint', 'What it says first', { max: 60 }),
      list('lines', 'What it says when pressed', { help: 'One per line.' }),
    ],
  },
  {
    key: 'work',
    label: 'Projects',
    path: '/#work',
    fields: [
      text('title', 'Heading', { required: true }),
      long('intro', 'Intro'),
      repeat(
        'projects',
        'Projects',
        'project',
        [
          text('title', 'Name', { required: true }),
          text('slug', 'Web address', { required: true, format: 'slug', help: 'Lowercase words with dashes. Becomes /work/your-project/.' }),
          long('summary', 'One or two sentences', { required: true, max: 160 }),
          text('year', 'Year'),
          text('role', 'Your part in it'),
          list('stack', 'Made with', { help: 'One per line.' }),
          image('cover', 'Screenshot', { required: true }),
          text('coverAlt', 'Describe the screenshot'),
          select('frame', 'Drawn inside', [
            ['phone', 'A phone'],
            ['browser', 'A browser window'],
            ['plain', 'Nothing, just the picture'],
          ]),
          color('color', 'Panel colour'),
          select('sfx', 'Sound effect in the panel', [['', 'None'], ...Object.entries(SOUND_EFFECTS).map(([k, v]) => [k, `${k}  ${v}`])]),
          url('link', 'Live link'),
          url('repo', 'Code link'),
          repeat('story', 'The story', 'part', [
            text('heading', 'Heading', { required: true }),
            long('text', 'Text', { required: true, help: 'Leave an empty line between paragraphs.' }),
            image('image', 'Picture'),
            text('imageAlt', 'Describe the picture'),
          ]),
          list('results', 'How it turned out', { help: 'One per line.' }),
        ],
        { titleKey: 'title' }
      ),
    ],
  },
  {
    key: 'about',
    label: 'About',
    path: '/#about',
    fields: [
      text('title', 'Heading', { required: true }),
      list('paragraphs', 'Your story', { required: true, tall: true, paragraphs: true, help: 'Leave an empty line between paragraphs.' }),
      repeat('facts', 'Small facts', 'fact', [text('label', 'Label', { required: true }), text('value', 'Value', { required: true })]),
    ],
  },
  {
    key: 'experience',
    label: 'Experience',
    path: '/#experience',
    fields: [
      text('title', 'Heading', { required: true }),
      text('intro', 'Intro'),
      repeat(
        'jobs',
        'Jobs, newest first',
        'job',
        [
          text('company', 'Company', { required: true }),
          text('role', 'Role', { required: true }),
          text('start', 'From', { required: true }),
          text('end', 'To', { required: true }),
          text('location', 'Place'),
          long('summary', 'What it was like', { required: true, max: 260 }),
          list('highlights', 'Highlights', { help: 'One per line. Three is plenty.' }),
          color('color', 'Book colour'),
        ],
        { titleKey: 'company' }
      ),
      repeat('education', 'Education', 'entry', [
        text('title', 'Degree or course', { required: true }),
        text('place', 'Where'),
        text('year', 'Year'),
      ]),
    ],
  },
  {
    key: 'toolbox',
    label: 'Skills',
    path: '/#toolbox',
    fields: [
      text('title', 'Heading', { required: true }),
      repeat('groups', 'Groups, most used first', 'group', [
        text('label', 'How often', { required: true }),
        list('items', 'Tools', { required: true, help: 'One per line.' }),
      ]),
    ],
  },
  {
    key: 'contact',
    label: 'Contact',
    path: '/#contact',
    fields: [
      text('title', 'Heading', { required: true }),
      long('text', 'Text'),
      url('formEndpoint', 'Form address', { help: 'From Formspree, Web3Forms, Getform or similar. Left empty, the form opens the visitor\'s email app.' }),
      text('success', 'Shown after sending'),
    ],
  },
  {
    key: 'theme',
    label: 'Look',
    path: '/',
    fields: [
      { key: 'preset', label: 'Colours', type: 'preset' },
      toggle('soundEffectText', 'Japanese sound effects on the page'),
      toggle('sound', 'Sounds when things are pressed'),
    ],
  },
  {
    key: 'site',
    label: 'Search and sharing',
    path: '/',
    fields: [
      url('url', 'Your web address', { help: 'Like https://yourname.com. On Vercel, Netlify and Cloudflare it can be left empty.' }),
      text('title', 'Title in search results', { required: true, max: 60 }),
      long('description', 'Description in search results', { required: true, max: 160 }),
      list('keywords', 'Keywords', { help: 'One per line.' }),
      text('language', 'Language code', { required: true, help: 'en, hi, es, fr and so on.' }),
      toggle('allowAiCrawlers', 'Let AI assistants read the site'),
    ],
  },
  {
    key: 'footer',
    label: 'Footer',
    path: '/#contact',
    fields: [text('note', 'Last words'), toggle('templateCredit', 'Credit the template')],
  },
];

/** A blank item for a repeat field, used by the Studio's Add button. */
export function blank(fields) {
  return Object.fromEntries(
    fields.map((f) => [
      f.key,
      f.type === 'repeat' || f.type === 'list' ? [] : f.type === 'toggle' ? false : f.type === 'color' ? '#FFD21E' : f.type === 'select' ? f.options[0][0] : '',
    ])
  );
}

/** Returns [{ path, message, level }]. `exists` checks files in /public. */
export function validate(content, exists = () => true) {
  const issues = [];
  const add = (path, message, level = 'error') => issues.push({ path, message, level });

  const checkFields = (fields, value, base) => {
    for (const f of fields) {
      const path = `${base}.${f.key}`;
      const v = value?.[f.key];
      const empty = v === undefined || v === '' || (Array.isArray(v) && !v.length);
      if (empty) {
        if (f.required) add(path, `${f.label} is empty.`);
        continue;
      }
      if (f.type === 'repeat') {
        if (!Array.isArray(v)) add(path, `${f.label} should be a list.`);
        else v.forEach((item, i) => checkFields(f.fields, item, `${path}[${i}]`));
        continue;
      }
      if (f.type === 'list') {
        if (!Array.isArray(v)) add(path, `${f.label} should be a list.`);
        continue;
      }
      if (f.type === 'toggle') {
        if (typeof v !== 'boolean') add(path, `${f.label} should be true or false.`);
        continue;
      }
      if (typeof v !== 'string') {
        add(path, `${f.label} should be text in quotes.`);
        continue;
      }
      if (f.max && v.length > f.max) add(path, `${f.label} is ${v.length} characters. Try to stay under ${f.max}.`, 'warning');
      if (f.format === 'email' && !/^\S+@\S+\.\S+$/.test(v)) add(path, `"${v}" doesn't look like an email address.`);
      if (f.format === 'slug' && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) add(path, `"${v}" can only use lowercase letters, numbers and dashes.`);
      if (f.type === 'color' && !/^#[0-9a-f]{6}$/i.test(v)) add(path, `"${v}" should be a colour like #FFD21E.`);
      if (f.type === 'select' && !f.options.some(([o]) => o === v)) add(path, `"${v}" isn't one of: ${f.options.map(([o]) => o).join(', ')}.`);
      if (f.type === 'url' && !/^https?:\/\//.test(v) && !(f.local && v.startsWith('/'))) add(path, `"${v}" should start with https://`);
      if (f.type === 'image' || (f.local && v.startsWith('/'))) {
        if (!v.startsWith('/') && !/^https:\/\//.test(v)) add(path, `"${v}" should start with / (a file in public) or https://`);
        else if (v.startsWith('/') && !exists(v)) add(path, `Can't find public${v}.`);
      }
    }
  };

  for (const s of SECTIONS) {
    if (!content?.[s.key]) add(s.key, `The "${s.key}" section is missing.`);
    else checkFields(s.fields, content[s.key], s.key);
  }

  const slugs = (content?.work?.projects ?? []).map((p) => p.slug);
  slugs.forEach((slug, i) => {
    if (slugs.indexOf(slug) !== i) add(`work.projects[${i}].slug`, `Two projects share the address "${slug}".`);
  });
  if (/example\.com/.test(content?.person?.email ?? '')) add('person.email', 'Email is still the example address.', 'warning');
  return issues;
}
