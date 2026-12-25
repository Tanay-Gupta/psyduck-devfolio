import { useId, useState } from 'react';
import { useContent } from '../lib/content.jsx';
import { Reveal } from '../lib/motion.jsx';
import { inkOn } from '../lib/presets.js';
import { play } from '../lib/sound.js';

/** Jobs as volumes on a shelf. The open one shows its first page. */
export default function Experience() {
  const { experience } = useContent();
  const { jobs, education } = experience;
  const [open, setOpen] = useState(0);
  const id = useId();
  if (!jobs.length) return null;

  const pick = (i) => {
    if (i === open) return;
    play('page');
    setOpen(i);
  };

  return (
    <section id="experience" className="page experience">
      <div className="wrap">
        <Reveal className="page-head">
          <h2>{experience.title}</h2>
          {experience.intro && jobs.length > 1 && <p>{experience.intro}</p>}
        </Reveal>
        <Reveal className="shelf" kind="books">
          {jobs.map((j, i) => (
            <article key={i} className={`book${i === open ? ' is-open' : ''}`} style={{ '--book': j.color, '--on-book': inkOn(j.color), '--i': i }}>
              <h3 className="book-spine">
                <button type="button" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => pick(i)}>
                  <span className="book-vol">{jobs.length - i}</span>
                  <span className="book-name">{j.company}</span>
                  <span className="book-years">{j.start === j.end ? j.start : `${j.start}\u00a0– ${j.end}`}</span>
                </button>
              </h3>
              <div className="book-page" id={`${id}-${i}`} inert={i !== open}>
                <div className="book-inner">
                  <p className="book-role">{j.role}</p>
                  <p className="book-place">{[j.company, j.location].filter(Boolean).join(', ')}</p>
                  <p>{j.summary}</p>
                  <ul>
                    {j.highlights.map((h, k) => (
                      <li key={k}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </Reveal>
        <Reveal className="shelf-foot">
          {education.map((e, i) => (
            <p key={i}>
              <strong>{e.title}</strong> {[e.place, e.year].filter(Boolean).join(', ')}
            </p>
          ))}
          <a className="link" href="/resume/">
            See the full résumé
          </a>
        </Reveal>
      </div>
    </section>
  );
}
