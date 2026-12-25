import { useEffect, useRef, useState } from 'react';
import { useScrollProgress } from '../lib/motion.jsx';
import { play } from '../lib/sound.js';
import { duckStill, getPreset } from '../lib/presets.js';

/**
 * Shows a drawn still first, then swaps in the live 3D model once the page
 * has settled. Phones on data saver, and anyone who asked for less motion,
 * keep the still.
 */
export default function DuckStage({ mascot, preset, onPress }) {
  const { band } = getPreset(preset);
  const stage = useRef(null);
  const canvas = useRef(null);
  const duck = useRef(null);
  const [live, setLive] = useState(false);
  const [bump, setBump] = useState(0);
  const custom = Boolean(mascot.image);

  useEffect(() => {
    if (custom) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || navigator.connection?.saveData) return;
    let gone = false;
    const el = stage.current;
    const cleanup = [];

    const boot = async () => {
      try {
        const { createDuck } = await import('./scene.js');
        if (gone) return;
        const d = await createDuck(canvas.current, { band, onReady: () => !gone && setLive(true) });
        if (gone) return d.destroy();
        duck.current = d;

        const move = (e) => {
          if (e.pointerType === 'touch') return;
          const r = el.getBoundingClientRect();
          d.lookAt((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), (e.clientY - (r.top + r.height * 0.45)) / (window.innerHeight / 2));
        };
        const leave = () => d.rest();
        window.addEventListener('pointermove', move, { passive: true });
        document.documentElement.addEventListener('pointerleave', leave);
        const io = new IntersectionObserver(([e]) => d.setVisible(e.isIntersecting && !document.hidden));
        io.observe(el);
        const ro = new ResizeObserver(() => d.resize());
        ro.observe(el);
        const vis = () => d.setVisible(!document.hidden && el.getBoundingClientRect().bottom > 0);
        document.addEventListener('visibilitychange', vis);
        cleanup.push(
          () => window.removeEventListener('pointermove', move),
          () => document.documentElement.removeEventListener('pointerleave', leave),
          () => document.removeEventListener('visibilitychange', vis),
          () => io.disconnect(),
          () => ro.disconnect(),
          () => d.destroy()
        );
      } catch {
        /* no WebGL: the still stays, and it still squeaks */
      }
    };
    // Computers start it as soon as the page is idle. Phones wait for the first
    // touch or scroll, so nobody pays for a 3D engine just to glance at a page.
    const touch = window.matchMedia('(hover: none)').matches;
    const events = ['pointerdown', 'touchstart', 'scroll', 'keydown'];
    let id;
    const queue = () => {
      events.forEach((n) => window.removeEventListener(n, queue));
      id = (window.requestIdleCallback ?? ((f) => setTimeout(f, 200)))(boot, { timeout: 1500 });
    };
    if (touch) events.forEach((n) => window.addEventListener(n, queue, { passive: true }));
    else queue();
    return () => {
      gone = true;
      events.forEach((n) => window.removeEventListener(n, queue));
      if (id) (window.cancelIdleCallback ?? clearTimeout)(id);
      cleanup.forEach((f) => f());
      duck.current = null;
      setLive(false);
    };
    // the band colour is updated below without rebuilding the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [custom]);

  useEffect(() => duck.current?.setBand(band), [band, live]);
  useScrollProgress(stage, (p) => duck.current?.scroll(Math.max(0, p)));

  const press = () => {
    play('squeak');
    duck.current?.press();
    setBump((n) => n + 1);
    onPress?.();
  };

  return (
    <div ref={stage} className={`duck${live ? ' is-live' : ''}`}>
      <button type="button" className="duck-press" onClick={press} aria-label={`Press ${mascot.name} for some advice`}>
        <img key={live ? 'live' : bump} className={`duck-still${bump && !live ? ' is-bumped' : ''}`} src={mascot.image || duckStill(preset)} alt="" width="900" height="900" fetchPriority="high" draggable={false} />
        {!custom && <canvas ref={canvas} className="duck-canvas" aria-hidden="true" />}
      </button>
    </div>
  );
}
