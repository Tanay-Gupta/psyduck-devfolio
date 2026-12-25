import { useId, useRef, useState } from 'react';
import { blank } from '../lib/fields.js';
import { PRESETS } from '../lib/presets.js';
import { upload } from './api.js';

function Shell({ field, id, issue, count, children }) {
  return (
    <div className={`field${issue ? ` has-${issue.level}` : ''}`}>
      <div className="field-top">
        <label htmlFor={id}>{field.label}</label>
        {field.max && (
          <span className={count > field.max ? 'over' : undefined}>
            {count} / {field.max}
          </span>
        )}
      </div>
      {children}
      {issue ? <p className="field-issue">{issue.message}</p> : field.help && <p className="field-help">{field.help}</p>}
    </div>
  );
}

/** A box where each line, or each paragraph, is one item. */
function Lines({ id, field, value, onChange }) {
  const glue = field.paragraphs ? '\n\n' : '\n';
  const split = (t) =>
    t
      .split(field.paragraphs ? /\n\s*\n/ : /\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  const joined = (value ?? []).join(glue);
  const [draft, setDraft] = useState(joined);
  // keep half-typed blank lines, but follow changes made elsewhere
  const shown = split(draft).join(glue) === joined ? draft : joined;
  return (
    <textarea
      id={id}
      rows={field.tall ? 12 : Math.min(8, Math.max(3, (value?.length ?? 0) + 1))}
      value={shown}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(split(e.target.value));
      }}
    />
  );
}

function ImageField({ id, field, value, onChange, canUpload, accept = 'image/png,image/jpeg,image/webp,image/avif,image/svg+xml' }) {
  const file = useRef(null);
  const [state, setState] = useState('');
  const [over, setOver] = useState(false);
  const take = async (f) => {
    if (!f) return;
    setState('Uploading');
    try {
      const { url } = await upload(f);
      onChange(url);
      setState('');
    } catch (e) {
      setState(e.message);
    }
  };
  const picture = field.type === 'image';
  return (
    <div
      className={`pic${over ? ' is-over' : ''}`}
      onDragOver={(e) => {
        if (!canUpload) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        if (!canUpload) return;
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files[0]);
      }}
    >
      {picture && (value ? <img src={value} alt="" /> : <span className="pic-empty">None</span>)}
      <div>
        <input id={id} type="text" value={value ?? ''} placeholder={picture ? '/images/your-picture.jpg' : 'https://'} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
        {canUpload && (
          <div className="row">
            <button type="button" className="mini" onClick={() => file.current.click()}>
              Choose a file
            </button>
            {value && !field.required && (
              <button type="button" className="mini" onClick={() => onChange('')}>
                Remove
              </button>
            )}
            <span role="status">{state}</span>
          </div>
        )}
        <input
          ref={file}
          type="file"
          accept={accept}
          hidden
          onChange={(e) => {
            take(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
}

function Repeat({ field, value = [], onChange, path, issues, canUpload }) {
  const [open, setOpen] = useState(-1);
  const name = (item, i) => item[field.titleKey ?? field.fields[0].key] || `${field.item} ${i + 1}`;
  const move = (i, by) => {
    const next = [...value];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
    if (open === i) setOpen(i + by);
    else if (open === i + by) setOpen(i);
  };
  return (
    <fieldset className="repeat">
      <legend>{field.label}</legend>
      <ol>
        {value.map((item, i) => {
          const here = `${path}[${i}]`;
          const bad = issues.some((x) => x.level === 'error' && x.path.startsWith(here + '.'));
          return (
            <li key={i} className={open === i ? 'is-open' : undefined}>
              <div className="repeat-head">
                <button type="button" className={`repeat-name${bad ? ' is-bad' : ''}`} aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  {name(item, i)}
                </button>
                <button type="button" className="icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${name(item, i)} up`}>
                  ↑
                </button>
                <button type="button" className="icon" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${name(item, i)} down`}>
                  ↓
                </button>
                <button
                  type="button"
                  className="icon"
                  aria-label={`Delete ${name(item, i)}`}
                  onClick={() => {
                    onChange(value.filter((_, k) => k !== i));
                    setOpen(-1);
                  }}
                >
                  ✕
                </button>
              </div>
              {open === i && (
                <div className="repeat-body">
                  <Fields fields={field.fields} value={item} path={here} issues={issues} canUpload={canUpload} onChange={(next) => onChange(value.map((x, k) => (k === i ? next : x)))} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        className="mini"
        onClick={() => {
          onChange([...value, blank(field.fields)]);
          setOpen(value.length);
        }}
      >
        Add {/^[aeiou]/.test(field.item) ? 'an' : 'a'} {field.item}
      </button>
    </fieldset>
  );
}

function Preset({ value, onChange }) {
  return (
    <div className="presets" role="radiogroup" aria-label="Colours">
      {Object.entries(PRESETS).map(([key, p]) => (
        <button key={key} type="button" role="radio" aria-checked={value === key} onClick={() => onChange(key)}>
          <span className="swatch">
            {[p.cover, p.tint, p.band].map((c) => (
              <i key={c} style={{ background: c }} />
            ))}
          </span>
          {p.label}
        </button>
      ))}
    </div>
  );
}

function Field({ field, value, onChange, path, issues, canUpload }) {
  const id = useId();
  const issue = issues.find((x) => x.path === path);
  if (field.type === 'repeat') return <Repeat field={field} value={value} onChange={onChange} path={path} issues={issues} canUpload={canUpload} />;
  if (field.type === 'preset') return <Preset value={value} onChange={onChange} />;
  if (field.type === 'toggle')
    return (
      <label className="switch">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        <span>{field.label}</span>
      </label>
    );

  let control;
  if (field.type === 'long') control = <textarea id={id} rows={field.max ? 3 : 6} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  else if (field.type === 'list') control = <Lines id={id} field={field} value={value} onChange={onChange} />;
  else if (field.type === 'image') control = <ImageField id={id} field={field} value={value} onChange={onChange} canUpload={canUpload} />;
  else if (field.type === 'url' && field.local) control = <ImageField id={id} field={field} value={value} onChange={onChange} canUpload={canUpload} accept="application/pdf" />;
  else if (field.type === 'select')
    control = (
      <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {field.options.map(([v, label]) => (
          <option key={v} value={v}>
            {label}
          </option>
        ))}
      </select>
    );
  else if (field.type === 'color')
    control = (
      <div className="color">
        <input type="color" aria-label={`${field.label} picker`} value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#ffd21e'} onChange={(e) => onChange(e.target.value.toUpperCase())} />
        <input id={id} type="text" value={value ?? ''} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
      </div>
    );
  else control = <input id={id} type={field.type === 'url' ? 'url' : field.format === 'email' ? 'email' : 'text'} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;

  return (
    <Shell field={field} id={id} issue={issue} count={value?.length ?? 0}>
      {control}
    </Shell>
  );
}

export function Fields({ fields, value, onChange, path, issues, canUpload }) {
  return fields.map((f) => <Field key={f.key} field={f} value={value?.[f.key]} path={`${path}.${f.key}`} issues={issues} canUpload={canUpload} onChange={(v) => onChange({ ...value, [f.key]: v })} />);
}
