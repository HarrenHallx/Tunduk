import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

// iOS Safari игнорирует user-scalable=no, поэтому жесты зума гасим вручную
const preventZoom = (e) => e.preventDefault();
document.addEventListener('gesturestart', preventZoom);
document.addEventListener('gesturechange', preventZoom);
document.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length > 1) e.preventDefault(); // два пальца — это зум
  },
  { passive: false }
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);