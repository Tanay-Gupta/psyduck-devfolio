/** True while running `npm run dev`, when the Studio can write to your files. */
export const canSave = import.meta.env.DEV;

async function call(path, options = {}) {
  const res = await fetch(`/api/studio/${path}`, { ...options, headers: { 'X-Studio': '1', ...options.headers } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error ?? 'Something went wrong.'), { issues: body.issues });
  return body;
}

export const load = () => call('content');
export const save = (content) => call('content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) });
export const upload = (file) => call('upload', { method: 'POST', headers: { 'Content-Type': file.type, 'X-Name': encodeURIComponent(file.name) }, body: file });
