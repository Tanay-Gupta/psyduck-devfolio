import { useMemo } from 'react';
import { ContentContext, typeset } from './lib/content.jsx';
import { presetVars } from './lib/presets.js';
import Home from './pages/Home.jsx';
import Missing from './pages/Missing.jsx';
import Project from './pages/Project.jsx';
import Resume from './pages/Resume.jsx';

function pick(path, content) {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/') return <Home />;
  if (clean === '/resume') return <Resume />;
  const slug = clean.match(/^\/work\/([^/]+)$/)?.[1];
  const project = slug && content.work.projects.find((p) => p.slug === slug);
  return project ? <Project project={project} /> : <Missing />;
}

/** Each page is its own HTML file, so there's no router: just the address. */
export default function App({ path, content: raw }) {
  const content = useMemo(() => typeset(raw), [raw]);
  return (
    <ContentContext value={content}>
      <div className="site" style={presetVars(content.theme.preset)}>
        <a className="skip" href="#main">
          Skip to the content
        </a>
        {pick(path, content)}
      </div>
    </ContentContext>
  );
}
