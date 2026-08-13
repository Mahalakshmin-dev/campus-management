import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initFetchInterceptor } from './utils/fetchInterceptor';

// Suppress noisy, benign WebSocket/HMR errors that might trigger unhandled rejections
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  if (reason) {
    const msg = reason.message || String(reason);
    if (
      msg.includes('WebSocket') || 
      msg.includes('websocket') || 
      msg.includes('closed without opened')
    ) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
});

window.addEventListener('error', (event) => {
  const msg = event.message || '';
  if (
    msg.includes('WebSocket') || 
    msg.includes('websocket') || 
    msg.includes('closed without opened')
  ) {
    event.preventDefault();
    event.stopPropagation();
  }
}, true);

// Initialize the fetch interceptor to support fully client-side offline fallback
initFetchInterceptor();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
