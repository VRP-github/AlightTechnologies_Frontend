import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './context/AuthContext'
import './index.css'
import App from './App.jsx'
import faviconUrl from './assets/logo.png'

// Programmatically ensure favicon and apple-touch-icon are set from the bundled asset
function applyFavicon(href) {
  try {
    const icons = [
      { rel: 'icon', type: 'image/png', sizes: '16x16' },
      { rel: 'icon', type: 'image/png', sizes: '32x32' },
      { rel: 'icon', type: 'image/png', sizes: '192x192' },
      { rel: 'apple-touch-icon', sizes: '180x180' },
      { rel: 'shortcut icon', type: 'image/png' },
    ];

    icons.forEach(({ rel, type, sizes }) => {
      const selector = sizes ? `link[rel="${rel}"][sizes="${sizes}"]` : `link[rel="${rel}"]`;
      let link = document.querySelector(selector);
      if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        if (type) link.type = type;
        if (sizes) link.sizes = sizes;
        document.head.appendChild(link);
      }
      link.href = href;
    });
  } catch {
    // ignore in environments without DOM
  }
}

applyFavicon(faviconUrl);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)
