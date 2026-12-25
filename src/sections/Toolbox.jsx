import { Sfx } from '../components/bits.jsx';
import { useContent } from '../lib/content.jsx';
import { Reveal } from '../lib/motion.jsx';

/** Skills, sized by how often they're used. */
export default function Toolbox() {
  const { toolbox } = useContent();
  if (!toolbox.groups.length) return null;
  return (
    <section id="toolbox" className="page toolbox">
      <div className="wrap">
        <Reveal className="page-head">
          <h2>{toolbox.title}</h2>
          <Sfx>カタカタ</Sfx>
        </Reveal>
        {toolbox.groups.map((g, i) => (
          <Reveal key={i} className="tools" style={{ '--rank': Math.min(i, 3) }}>
            <h3>{g.label}</h3>
            <ul>
              {g.items.map((t, k) => (
                <li key={k}>{t}</li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
