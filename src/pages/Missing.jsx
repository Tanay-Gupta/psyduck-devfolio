import { Balloon, FocusLines } from '../components/bits.jsx';
import Nav from '../components/Nav.jsx';
import { useContent } from '../lib/content.jsx';
import { duckStill } from '../lib/presets.js';

export default function Missing() {
  const { mascot, theme } = useContent();
  return (
    <>
      <Nav />
      <main id="main" className="missing">
        <FocusLines seed={12} x={50} y={58} inner={380} spread={260} />
        <h1>This page fell out.</h1>
        <p>The address might be old, or have a typo in it.</p>
        <a className="button" href="/">
          Go to the cover
        </a>
        {mascot.show && (
          <div className="missing-duck">
            <img src={mascot.image || duckStill(theme.preset, 'squeezed')} alt="" width="900" height="900" />
            <Balloon tail="left">I looked everywhere.</Balloon>
          </div>
        )}
      </main>
    </>
  );
}
