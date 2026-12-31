import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Recover gracefully once if a new deployment replaced a lazy-loaded JS chunk hash
window.addEventListener('vite:preloadError', (event) => {
  const key = 'uk_tekhood_chunk_reload_at';
  try {
    const lastReload = Number(sessionStorage.getItem(key) || '0');
    if (Date.now() - lastReload > 15_000) {
      sessionStorage.setItem(key, String(Date.now()));
      event.preventDefault();
      window.location.reload();
    }
  } catch {
    // ignore storage errors
  }
});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
