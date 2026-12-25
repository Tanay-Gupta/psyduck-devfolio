import { useEffect, useRef } from 'react';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- one observer for everything that appears on scroll ---- */
let observer;
const waiting = new Map();
/**
 * Watches the parent rather than the element itself: a panel that's still
 * clipped away has no visible area, so it would never count as on screen.
 */
function watch(el, parent) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        waiting.get(e.target)?.forEach((child) => child.classList.add('is-in'));
        waiting.delete(e.target);
        observer.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -14% 0px', threshold: 0.02 }
  );
  const target = parent ? el.parentElement : el;
  if (!waiting.has(target)) waiting.set(target, new Set());
  waiting.get(target).add(el);
  observer.observe(target);
  return () => {
    const set = waiting.get(target);
    set?.delete(el);
    if (set && !set.size) {
      waiting.delete(target);
      observer.unobserve(target);
    }
  };
}

/** Wraps children and lets them arrive when they're scrolled to. */
export function Reveal({ as: Tag = 'div', kind = 'rise', delay = 0, className = '', style, ...rest }) {
  const ref = useRef(null);
  useEffect(() => watch(ref.current, kind === 'wipe'), [kind]);
  return <Tag ref={ref} data-reveal={kind} className={className} style={delay ? { ...style, '--delay': `${delay}ms` } : style} {...rest} />;
}

/* ---- one scroll loop ---- */
const tracked = new Set();
let queued = false;
function measure() {
  queued = false;
  const vh = window.innerHeight;
  const boxes = [...tracked].map((t) => [t, t.el.getBoundingClientRect()]);
  for (const [t, r] of boxes) {
    if (r.bottom < -200 || r.top > vh + 200) continue;
    // -1 as it enters from below, 0 in the middle, 1 as it leaves at the top
    t.fn(Math.max(-1, Math.min(1, -((r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2)))), r);
  }
}
const queue = () => {
  if (!queued) {
    queued = true;
    requestAnimationFrame(measure);
  }
};

/** Calls fn(progress, rect) while the element is on screen. */
export function useScrollProgress(ref, fn) {
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });
  useEffect(() => {
    if (calm()) return;
    const t = { el: ref.current, fn: (p, r) => latest.current(p, r) };
    if (!tracked.size) {
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue, { passive: true });
    }
    tracked.add(t);
    queue();
    return () => {
      tracked.delete(t);
      if (!tracked.size) {
        window.removeEventListener('scroll', queue);
        window.removeEventListener('resize', queue);
      }
    };
  }, [ref]);
}

/** Sets --p (from -1 to 1) on the element, for parallax written in CSS. */
export function useParallax() {
  const ref = useRef(null);
  useScrollProgress(ref, (p) => ref.current?.style.setProperty('--p', p.toFixed(4)));
  return ref;
}

/** Eased wheel scrolling on computers. Phones already scroll smoothly. */
export function useSmoothScroll() {
  useEffect(() => {
    if (calm() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let lenis;
    let stopped = false;
    import('lenis').then(({ default: Lenis }) => {
      if (stopped) return;
      lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
    });
    return () => {
      stopped = true;
      lenis?.destroy();
    };
  }, []);
}
