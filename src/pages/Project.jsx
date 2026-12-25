import { Device, FocusLines, Out, Sfx, Tone } from '../components/bits.jsx';
import Nav from '../components/Nav.jsx';
import { Picture, useContent } from '../lib/content.jsx';
import { Reveal, useParallax, useSmoothScroll } from '../lib/motion.jsx';
import { inkOn } from '../lib/presets.js';
import { play } from '../lib/sound.js';

export default function Project({ project: p }) {
  const { work, person } = useContent();
  const ref = useParallax();
  useSmoothScroll();
  const i = work.projects.indexOf(p);
  const next = work.projects[(i + 1) % work.projects.length];

  return (
    <>
      <Nav />
      <main id="main" className="story">
        <header ref={ref} className="splash" style={{ '--panel': p.color, '--on-panel': inkOn(p.color) }}>
          <FocusLines seed={i * 13 + 5} x={p.frame === 'phone' ? 74 : 70} y={55} count={110} inner={360} spread={300} thick={1.1} />
          <div className="wrap splash-grid">
            <div className="splash-text">
              <h1>{p.title}</h1>
              <p className="splash-summary">{p.summary}</p>
              {(p.link || p.repo) && (
                <div className="cover-actions">
                  {p.link && (
                    <Out className="button" href={p.link}>
                      Visit {p.title}
                    </Out>
                  )}
                  {p.repo && (
                    <Out className={p.link ? 'link' : 'button'} href={p.repo}>
                      Read the code
                    </Out>
                  )}
                </div>
              )}
            </div>
            <div className="splash-art">
              <Device frame={p.frame} name={`cover-${p.slug}`}>
                <Picture src={p.cover} alt={p.coverAlt} eager sizes={p.frame === 'phone' ? '340px' : '(max-width: 900px) 92vw, 760px'} />
              </Device>
              <Sfx>{p.sfx}</Sfx>
            </div>
          </div>
          <Tone className="cover-edge" flip rows={6} />
        </header>

        <div className="wrap story-grid">
          <dl className="story-facts">
            {[
              ['Year', p.year],
              ['My part', p.role],
              ['Made with', p.stack.join(', ')],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
          <div className="story-body">
            {p.story.map((s, k) => (
              <Reveal as="section" key={k}>
                <h2>{s.heading}</h2>
                {s.text.split(/\n\s*\n/).map((t, n) => (
                  <p key={n}>{t}</p>
                ))}
                {s.image && (
                  <figure>
                    <Picture src={s.image} alt={s.imageAlt} sizes="(max-width: 900px) 92vw, 720px" />
                  </figure>
                )}
              </Reveal>
            ))}
            {p.results.length > 0 && (
              <Reveal as="section" className="results">
                <h2>How it turned out</h2>
                <ul>
                  {p.results.map((r, k) => (
                    <li key={k}>{r}</li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>

        {next && next !== p ? (
          <a className="next" href={`/work/${next.slug}/`} style={{ '--panel': next.color, '--on-panel': inkOn(next.color) }} onClick={() => play('page')}>
            <FocusLines seed={work.projects.indexOf(next) * 13 + 5} count={100} inner={420} spread={300} />
            <span className="next-label">Next story</span>
            <span className="next-title">{next.title}</span>
          </a>
        ) : null}
        <p className="wrap story-end">
          <a className="link" href="/#work">
            Back to all of {person.firstName}’s work
          </a>
        </p>
      </main>
    </>
  );
}
