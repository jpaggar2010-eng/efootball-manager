import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

window.React = React;

const rootEl = document.getElementById('root');

window.addEventListener('error', (e) => {
  rootEl.innerHTML = `<pre style="padding:20px;color:red;font-size:14px;white-space:pre-wrap;">Error: ${e.message}\n${e.filename}:${e.lineno}</pre>`;
});

import('./eFootballManager.jsx')
  .then(({ default: App }) => {
    createRoot(rootEl).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  })
  .catch((err) => {
    rootEl.innerHTML = `<pre style="padding:20px;color:red;font-size:14px;white-space:pre-wrap;">Import Error: ${err.message}</pre>`;
  });
