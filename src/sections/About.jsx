import { FocusLines, Tone } from '../components/bits.jsx';
import { Picture, useContent } from '../lib/content.jsx';
import { Reveal, useParallax } from '../lib/motion.jsx';

export default function About() {
  const { about, person } = useContent();
  const ref = useParallax();
  return (
    <section id="about" ref={ref} className="page about">
      <Tone className="edge-top" rows={10} />
      <div className="wrap about-grid">
        <Reveal kind="wipe" className="panel about-photo">
          <div className="panel-fill">
            <FocusLines seed={31} x={50} y={42} count={84} inner={420} spread={300} thick={0.7} />
            <Picture src={person.photo} alt={person.photoAlt} ink={person.photoStyle === 'ink'} sizes="(max-width: 900px) 92vw, 520px" />
          </div>
        </Reveal>
        <div className="about-text">
          <Reveal as="h2">{about.title}</Reveal>
          {about.paragraphs.map((p, i) => (
            <Reveal as="p" key={i} delay={60 * i}>
              {p}
            </Reveal>
          ))}
          {about.facts.length > 0 && (
            <Reveal as="dl" className="facts">
              {about.facts.map((f, i) => (
                <div key={i}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </Reveal>
          )}
        </div>
      </div>
      <Tone className="edge-bottom" flip rows={10} />
    </section>
  );
}
