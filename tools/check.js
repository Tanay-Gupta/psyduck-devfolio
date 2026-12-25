import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SECTIONS, validate } from '../src/lib/fields.js';
import { PRESETS } from '../src/lib/presets.js';
import { PUBLIC, readContent, ROOT } from './site.js';

/** JSON Schema, so VS Code autocompletes content/site.json. */
export function jsonSchema() {
  const one = (f) => {
    const base = { title: f.label, ...(f.help && { description: f.help }) };
    if (f.type === 'repeat') return { ...base, type: 'array', items: object(f.fields) };
    if (f.type === 'list') return { ...base, type: 'array', items: { type: 'string' } };
    if (f.type === 'toggle') return { ...base, type: 'boolean' };
    if (f.type === 'preset') return { ...base, enum: Object.keys(PRESETS) };
    if (f.type === 'select') return { ...base, enum: f.options.map(([v]) => v) };
    if (f.type === 'color') return { ...base, type: 'string', pattern: '^#[0-9a-fA-F]{6}$' };
    return { ...base, type: 'string' };
  };
  const object = (fields) => ({
    type: 'object',
    properties: Object.fromEntries(fields.map((f) => [f.key, one(f)])),
    required: fields.filter((f) => f.required).map((f) => f.key),
    additionalProperties: false,
  });
  return {
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'Portfolio content',
    type: 'object',
    properties: { $schema: { type: 'string' }, ...Object.fromEntries(SECTIONS.map((s) => [s.key, { title: s.label, ...object(s.fields) }])) },
    required: SECTIONS.map((s) => s.key),
    additionalProperties: false,
  };
}

/** Prints problems in plain words. Returns false if any would break the site. */
export function report() {
  let content;
  try {
    content = readContent();
  } catch (e) {
    console.error(`content/site.json isn't valid JSON. Usually it's a missing comma or quote.\n${e.message}`);
    return false;
  }
  const issues = validate(content, (src) => fs.existsSync(path.join(PUBLIC, src)));
  const errors = issues.filter((i) => i.level === 'error');
  for (const i of issues) console[i.level === 'error' ? 'error' : 'warn'](`${i.level === 'error' ? 'Fix this ' : 'Worth a look '} ${i.path}\n  ${i.message}`);
  if (!issues.length) console.log('content/site.json looks good.');
  return !errors.length;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  fs.writeFileSync(path.join(ROOT, 'content/schema.json'), JSON.stringify(jsonSchema(), null, 2) + '\n');
  process.exit(report() ? 0 : 1);
}
