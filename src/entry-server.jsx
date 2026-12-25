import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import content from '../content/site.json';
import App from './App.jsx';

export const render = (path) =>
  path === '/studio/'
    ? ''
    : renderToString(
        <StrictMode>
          <App path={path} content={content} />
        </StrictMode>
      );
