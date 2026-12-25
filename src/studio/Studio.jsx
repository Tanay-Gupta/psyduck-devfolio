import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SECTIONS, validate } from '../lib/fields.js';
import { canSave, load, save } from './api.js';
import { Fields } from './fields.jsx';
import './studio.css';

const DRAFT = 'studio-draft';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const SIZES = { Computer: 1360, Tablet: 820, Phone: 390 };

const readDraft = () => {
  try {
    return JSON.parse(localStorage.getItem(DRAFT));
  } catch {
    return null;
  }
};

export default function Studio({ initial }) {
  const [saved, setSaved] = useState(initial);
  const [history, setHistory] = useState({ past: [], now: readDraft() ?? initial, next: [] });
  const [tab, setTab] = useState(SECTIONS[0].key);
  const [size, setSize] = useState('Computer');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState('edit');
  const frame = useRef(null);
  const box = useRef(null);
  const [room, setRoom] = useState({ w: 0, h: 0 });
  const file = useRef(null);
  const typed = useRef(0);
  const content = history.now;
  const dirty = !same(content, saved);
  const scale = Math.min(1, (room.w || SIZES[size]) / SIZES[size]);
  const section = SECTIONS.find((s) => s.key === tab);
  const issues = useMemo(() => validate(content), [content]);
  const errors = issues.filter((i) => i.level === 'error');

  useEffect(() => {
    document.title = 'Studio';
    if (canSave) load().then(({ content: disk }) => setSaved(disk), (e) => setNote(e.message));
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setRoom({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const change = useCallback((next) => {
    // quick typing counts as one step to undo
    const now = Date.now();
    const merge = now - typed.current < 900;
    typed.current = now;
    setNote('');
    setHistory((h) => ({ past: merge && h.past.length ? h.past : [...h.past.slice(-60), h.now], now: next, next: [] }));
  }, []);
  const undo = useCallback(() => setHistory((h) => (h.past.length ? { past: h.past.slice(0, -1), now: h.past.at(-1), next: [h.now, ...h.next] } : h)), []);
  const redo = useCallback(() => setHistory((h) => (h.next.length ? { past: [...h.past, h.now], now: h.next[0], next: h.next.slice(1) } : h)), []);

  const push = useCallback(() => frame.current?.contentWindow?.postMessage({ type: 'studio:content', content }, window.location.origin), [content]);
  useEffect(() => {
    push();
    try {
      if (dirty) localStorage.setItem(DRAFT, JSON.stringify(content));
      else localStorage.removeItem(DRAFT);
    } catch {
      /* storage is full or blocked: saving to disk still works */
    }
    const ready = (e) => e.origin === window.location.origin && e.data?.type === 'studio:ready' && push();
    window.addEventListener('message', ready);
    return () => window.removeEventListener('message', ready);
  }, [content, dirty, push]);

  const store = useCallback(async () => {
    if (!canSave || busy) return;
    setBusy(true);
    try {
      await save(content);
      setSaved(content);
      setNote('Saved to content/site.json');
    } catch (e) {
      setNote(e.issues ? `${e.message} ${e.issues.find((i) => i.level === 'error').message}` : e.message);
    } finally {
      setBusy(false);
    }
  }, [busy, content]);

  useEffect(() => {
    const key = (e) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      if (k === 's') {
        e.preventDefault();
        store();
      } else if (k === 'z' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) {
        e.preventDefault();
        (e.shiftKey ? redo : undo)();
      }
    };
    const leave = (e) => dirty && canSave && e.preventDefault();
    window.addEventListener('keydown', key);
    window.addEventListener('beforeunload', leave);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('beforeunload', leave);
    };
  }, [store, undo, redo, dirty]);

  const open = (s) => {
    setTab(s.key);
    const w = frame.current?.contentWindow;
    if (!w) return;
    const [path, hash] = s.path.split('#');
    if (w.location.pathname !== path) w.location.href = s.path;
    else w.document.getElementById(hash ?? 'top')?.scrollIntoView({ behavior: 'smooth' });
  };

  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2) + '\n'], { type: 'application/json' }));
    a.download = 'site.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const bring = async (f) => {
    try {
      const next = JSON.parse(await f.text());
      if (!SECTIONS.every((s) => next[s.key])) throw new Error();
      typed.current = 0;
      change(next);
      setNote('Loaded. Save when you\'re happy with it.');
    } catch {
      setNote("That file isn't a content file from this template.");
    }
  };

  return (
    <div className={`studio is-${view}`}>
      <header className="bar">
        <strong>Studio</strong>
        <span className="bar-note" role="status">
          {note || (errors.length ? `${errors.length} to fix` : dirty ? 'Not saved yet' : 'Everything is saved')}
        </span>
        <div className="bar-actions">
          <button type="button" className="bar-view" onClick={() => setView(view === 'edit' ? 'look' : 'edit')}>
            {view === 'edit' ? 'Preview' : 'Edit'}
          </button>
          <button type="button" onClick={undo} disabled={!history.past.length}>
            Undo
          </button>
          <button type="button" onClick={redo} disabled={!history.next.length}>
            Redo
          </button>
          <button type="button" onClick={() => file.current.click()}>
            Import
          </button>
          <button type="button" onClick={download}>
            Export
          </button>
          {canSave && (
            <button type="button" className="save" onClick={store} disabled={!dirty || busy || errors.length > 0}>
              {busy ? 'Saving' : 'Save'}
            </button>
          )}
        </div>
        <input
          ref={file}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => {
            if (e.target.files[0]) bring(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </header>

      <nav className="tabs" aria-label="Sections">
        {SECTIONS.map((s) => {
          const bad = errors.some((i) => i.path === s.key || i.path.startsWith(s.key + '.'));
          return (
            <button key={s.key} type="button" aria-current={s.key === tab ? 'true' : undefined} className={bad ? 'is-bad' : undefined} onClick={() => open(s)}>
              {s.label}
            </button>
          );
        })}
      </nav>

      <form className="panel-form" key={tab} onSubmit={(e) => e.preventDefault()}>
        <h1>{section.label}</h1>
        {!canSave && <p className="trial">You're trying this out. Changes stay in this browser. Use Export to take them with you.</p>}
        <Fields fields={section.fields} value={content[tab]} path={tab} issues={issues} canUpload={canSave} onChange={(v) => change({ ...content, [tab]: v })} />
      </form>

      <section className="stage" aria-label="Preview">
        <div className="sizes" role="group" aria-label="Preview size">
          {Object.keys(SIZES).map((s) => (
            <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)}>
              {s}
            </button>
          ))}
        </div>
        <div className="room" ref={box}>
          <div className="frame" style={{ width: SIZES[size] * scale, height: room.h }}>
            <iframe ref={frame} name="studio-preview" title="Your site" src="/" style={{ width: SIZES[size], height: room.h / scale, transform: `scale(${scale})` }} />
          </div>
        </div>
      </section>
    </div>
  );
}
