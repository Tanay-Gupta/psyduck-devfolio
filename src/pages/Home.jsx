import Nav from '../components/Nav.jsx';
import { useSmoothScroll } from '../lib/motion.jsx';
import About from '../sections/About.jsx';
import Contact from '../sections/Contact.jsx';
import Experience from '../sections/Experience.jsx';
import Hero from '../sections/Hero.jsx';
import Toolbox from '../sections/Toolbox.jsx';
import Work from '../sections/Work.jsx';

/** Want a different order? Move the lines. Don't need one? Delete it. */
export default function Home() {
  useSmoothScroll();
  return (
    <>
      <Nav home />
      <Hero />
      <main id="main">
        <Work />
        <About />
        <Experience />
        <Toolbox />
        <Contact />
      </main>
    </>
  );
}
