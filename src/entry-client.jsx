import { StrictMode, useEffect, useState } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import content from '../content/site.json';
import App from './App.jsx';
import { sound } from './lib/sound.js';
import './styles/site.css';

const root = document.getElementById('root');
const path = window.location.pathname;
// The Studio exists while you're developing. It's left out of your published
// site unless you build with VITE_STUDIO=true.
const studio = import.meta.env.DEV || import.meta.env.VITE_STUDIO === 'true';

sound.setAllowed(content.theme.sound);

/** The page inside the Studio's preview: same app, content sent live. */
function Preview() {
  const [draft, setDraft] = useState(content);
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'studio:content') return;
      sound.setAllowed(e.data.content.theme.sound);
      setDraft(e.data.content);
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage({ type: 'studio:ready' }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);
  return <App path={path} content={draft} />;
}

if (studio && /^\/studio\/?$/.test(path)) {
  import('./studio/Studio.jsx').then(({ default: Studio }) => createRoot(root).render(<Studio initial={content} />));
} else if (studio && window.parent !== window && window.name === 'studio-preview') {
  createRoot(root).render(<Preview />);
} else {
  const app = (
    <StrictMode>
      <App path={path} content={content} />
    </StrictMode>
  );
  // The 404 page is served for addresses it wasn't rendered for
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
