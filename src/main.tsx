import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import './styles/textures.css';
import './styles/motion.css';
import { App } from './App';

/** Opened from the table QR code. vercel.json serves index.html for this path. */
const QR_PATH = /^\/qr\/?$/;
const QrPage = lazy(() => import('./components/qr-menu/QrPage'));

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element in index.html');

createRoot(root).render(
  <StrictMode>
    {QR_PATH.test(window.location.pathname) ? (
      <Suspense fallback={null}>
        <QrPage />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
