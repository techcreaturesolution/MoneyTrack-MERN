import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App.jsx';
import { getSeoForPath } from './seo/pages.js';

export function render(url) {
  const html = renderToString(
    <StaticRouter location={url} future={{ v7_relativeSplatPath: true }}>
      <App isServerRender />
    </StaticRouter>
  );
  const seo = getSeoForPath(url);
  return { html, seo };
}
