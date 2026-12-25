import { useId } from 'react';
import { SOUND_EFFECTS } from '../lib/fields.js';
import { burst, focusLines } from '../lib/lines.js';
import { useContent } from '../lib/content.jsx';

/** Lines rushing in toward a subject. x and y place the centre, in percent. */
export function FocusLines({ x = 50, y = 50, seed = 7, inner = 330, spread = 220, count = 110, thick = 1, className = '' }) {
  return (
    <svg className={`lines ${className}`} style={{ left: `${x}%`, top: `${y}%` }} viewBox="-1000 -1000 2000 2000" aria-hidden="true">
      <path d={focusLines({ seed, count, inner, spread, thick })} />
    </svg>
  );
}

/** Screentone that fades from solid to nothing. Used where two pages meet. */
export function Tone({ className = '', rows = 12, flip = false }) {
  const id = useId();
  const cell = 14;
  return (
    <svg className={`tone ${className}`} width="100%" height={rows * cell} aria-hidden="true" style={flip ? { transform: 'scaleY(-1)' } : undefined}>
      <defs>
        <pattern id={id} width={cell * 2} height={rows * cell} patternUnits="userSpaceOnUse">
          {Array.from({ length: rows }, (_, i) => {
            const r = (cell * 1.04 * (rows - i)) / rows;
            const y = i * cell + cell / 2;
            return i % 2 ? (
              <circle key={i} cx={cell} cy={y} r={r} />
            ) : (
              <g key={i}>
                <circle cx={0} cy={y} r={r} />
                <circle cx={cell * 2} cy={y} r={r} />
              </g>
            );
          })}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      <rect width="100%" height={cell * 1.9} />
    </svg>
  );
}

/** A katakana sound effect with its small translation. */
export function Sfx({ children, className = '' }) {
  const { theme } = useContent();
  if (!theme.soundEffectText || !children) return null;
  return (
    <span className={`sfx ${className}`} aria-hidden="true">
      <span className="sfx-kana" lang="ja">
        {[...children].map((c, i) => (
          <span key={i} style={{ '--i': i }}>
            {c}
          </span>
        ))}
      </span>
      {SOUND_EFFECTS[children] && <span className="sfx-en">{SOUND_EFFECTS[children]}</span>}
    </span>
  );
}

export function Burst({ children, className = '' }) {
  return (
    <span className={`burst ${className}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none">
        <polygon points={burst()} />
      </svg>
      <span>{children}</span>
    </span>
  );
}

/** A speech balloon. `tail` is the side the speaker is on. */
export function Balloon({ children, tail = 'right', className = '', ...rest }) {
  return (
    <div className={`balloon tail-${tail} ${className}`} {...rest}>
      <svg className="balloon-tail" viewBox="0 0 60 50" aria-hidden="true">
        <path d="M6 0C18 18 30 34 57 46 46 32 42 18 46 0" />
      </svg>
      <div className="balloon-text">{children}</div>
    </div>
  );
}

/** Draws a screenshot inside an inked phone or browser window. */
export function Device({ frame, children, name, className = '' }) {
  return (
    <div className={`device device-${frame} ${className}`} style={name ? { viewTransitionName: name } : undefined}>
      {frame === 'browser' && (
        <div className="device-bar" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      )}
      <div className="device-screen">{children}</div>
    </div>
  );
}

export const isExternal = (url) => /^https?:/.test(url);
export function Out({ href, children, className }) {
  return (
    <a href={href} className={className} {...(isExternal(href) && { target: '_blank', rel: 'noopener noreferrer' })}>
      {children}
    </a>
  );
}
