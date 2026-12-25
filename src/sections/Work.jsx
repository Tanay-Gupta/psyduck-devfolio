import { Device, FocusLines, Sfx } from '../components/bits.jsx';
import { Picture, useContent } from '../lib/content.jsx';
import { Reveal, useParallax } from '../lib/motion.jsx';
import { inkOn } from '../lib/presets.js';
import { play } from '../lib/sound.js';

function Spread({ project: p, index }) {
  const ref = useParallax();
  const flip = index % 2 === 1;
  const href = `/work/${p.slug}/`;
  return (
    <article ref={ref} className={`spread${flip ? ' is-flipped' : ''}`} style={{ '--panel': p.color, '--on-panel': inkOn(p.color) }}>
      <Reveal kind="wipe" className="panel spread-main">
        <div className="panel-fill">
          <FocusLines seed={index * 13 + 5} count={96} inner={190} spread={210} thick={1.5} />
        </div>
        <Sfx>{p.sfx}</Sfx>
        <div className="spread-device">
          <Device frame={p.frame} name={`cover-${p.slug}`}>
            <Picture src={p.cover} alt={p.coverAlt} sizes={p.frame === 'phone' ? '(max-width: 900px) 60vw, 320px' : '(max-width: 900px) 90vw, 760px'} />
          </Device>
        </div>
      </Reveal>
      <Reveal kind="wipe" delay={120} className="panel spread-text">
        <div className="panel-fill" />
        <div className="panel-body">
          <h3>
            <a href={href} onClick={() => play('page')}>
              {p.title}
            </a>
          </h3>
          <p>{p.summary}</p>
          <p className="spread-meta">{[p.role, p.year].filter(Boolean).join(', ')}</p>
          <span className="link" aria-hidden="true">
            Read the story
          </span>
        </div>
      </Reveal>
      <Reveal kind="wipe" delay={220} className="panel spread-zoom" aria-hidden="true">
        <div className="panel-fill">
          <Picture src={p.cover} sizes="(max-width: 900px) 1px, 900px" />
        </div>
      </Reveal>
    </article>
  );
}

export default function Work() {
  const { work } = useContent();
  if (!work.projects.length) return null;
  return (
    <section id="work" className="page work">
      <div className="wrap">
        <Reveal className="page-head">
          <h2>{work.title}</h2>
          {work.intro && <p>{work.intro}</p>}
        </Reveal>
        {work.projects.map((p, i) => (
          <Spread key={p.slug || i} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}
