import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useContent } from '../lib/content.jsx';
import { play, sound } from '../lib/sound.js';

function SoundToggle() {
  const on = useSyncExternalStore(sound.subscribe, () => sound.on, () => true);
  return (
    <button type="button" className="nav-sound" aria-pressed={on} aria-label="Sound" title={on ? 'Sound is on' : 'Sound is off'} onClick={() => sound.toggle()}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path className="fill" d="M3 9h4l5-4v14l-5-4H3z" />
        {on ? <path d="M15.500 9c1.600 1.8 1.6 4.2 0 6M18 6.5c3 3.2 3 7.8 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
    </button>
  );
}

export default function Nav({ home }) {
  const { person, about, work, experience, contact, theme } = useContent();
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(!home);
  const [here, setHere] = useState('');
  const menu = useRef(null);
  const toggle = useRef(null);

  const links = [
    ['work', 'Work', work.projects.length],
    ['about', 'About', about.paragraphs.length],
    ['experience', 'Experience', experience.jobs.length],
    ['contact', 'Contact', contact.title],
  ].filter(([, , has]) => has);

  useEffect(() => {
    if (!home) return;
    const onScroll = () => setStuck(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setHere(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id], header[id]').forEach((s) => io.observe(s));
    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [home]);

  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.documentElement.classList.add('menu-open');
    menu.current?.querySelector('a')?.focus({ preventScroll: true });
    window.addEventListener('keydown', key);
    return () => {
      document.documentElement.classList.remove('menu-open');
      window.removeEventListener('keydown', key);
    };
  }, [open]);

  const flip = () => {
    play(open ? 'pop' : 'page');
    setOpen(!open);
  };

  return (
    <>
      <nav className={`nav${stuck ? ' is-stuck' : ''}${open ? ' is-open' : ''}`} aria-label="Main">
        <a href={home ? '#top' : '/'} className="nav-name" tabIndex={stuck || open ? undefined : -1}>
          {person.firstName}
        </a>
        <div className="nav-links">
          {links.map(([id, label]) => (
            <a key={id} href={home ? `#${id}` : `/#${id}`} aria-current={here === id ? 'true' : undefined}>
              {label}
            </a>
          ))}
        </div>
        {theme.sound && <SoundToggle />}
        <button type="button" ref={toggle} className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={flip}>
          {open ? 'Close' : 'Menu'}
        </button>
      </nav>
      <div id="menu" ref={menu} className={`menu${open ? ' is-open' : ''}`} inert={!open}>
        {links.map(([id, label], i) => (
          <a key={id} href={home ? `#${id}` : `/#${id}`} style={{ '--i': i }} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </div>
    </>
  );
}
