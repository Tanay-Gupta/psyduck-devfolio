import { useState } from 'react';
import { Balloon, Burst, FocusLines, Tone } from '../components/bits.jsx';
import DuckStage from '../duck/DuckStage.jsx';
import { useContent } from '../lib/content.jsx';
import { fitName } from '../lib/fit.js';

function Masthead({ name }) {
  const fit = fitName(name);
  let n = 0;
  return (
    <h1 className="masthead" aria-label={name} style={{ '--size': fit.size, '--stretch': fit.stretch }}>
      {fit.words.map((w, i) => (
        <span key={i} className="masthead-word" aria-hidden="true" style={{ '--word-size': w.size, '--word-stretch': w.stretch }}>
          <span className="masthead-ink">
            {[...w.text].map((c, j) => (
              <span key={j} style={{ '--i': n++ }}>
                {c}
              </span>
            ))}
          </span>
        </span>
      ))}
    </h1>
  );
}

export default function Hero() {
  const { person, hero, mascot, theme } = useContent();
  const [line, setLine] = useState(-1);
  const said = line < 0 ? mascot.hint : mascot.lines[line % mascot.lines.length];

  return (
    <header id="top" className={`cover${mascot.show ? '' : ' no-mascot'}`}>
      <div className="cover-art" aria-hidden="true">
        <FocusLines className="cover-lines" x={mascot.show ? 66 : 50} y={62} seed={4} count={120} inner={330} spread={260} thick={1.25} />
        <FocusLines className="cover-lines is-ink" x={mascot.show ? 66 : 50} y={62} seed={21} count={64} inner={620} spread={300} thick={0.42} />
      </div>
      <Masthead name={person.name} />
      {mascot.show && (
        <div className="cover-duck">
          <DuckStage mascot={mascot} preset={theme.preset} onPress={() => mascot.lines.length && setLine((i) => i + 1)} />
          {said && (
            <Balloon tail="left" className="cover-balloon" role="status">
              <span key={line}>{said}</span>
            </Balloon>
          )}
        </div>
      )}
      <div className="cover-copy">
        <p className="cover-role">
          {person.role}
          {person.location && `, ${person.location}`}
        </p>
        <p className="cover-line">{hero.line}</p>
        <div className="cover-actions">
          <a className="button" href="#work">
            {hero.primaryLabel}
          </a>
          {hero.secondaryLabel && (
            <a className="link" href="#contact">
              {hero.secondaryLabel}
            </a>
          )}
        </div>
      </div>
      {person.availability && <Burst className="cover-burst">{person.availability}</Burst>}
      <Tone className="cover-edge" flip rows={6} />
    </header>
  );
}
