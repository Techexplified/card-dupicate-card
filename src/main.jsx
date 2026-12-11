import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const params = new URLSearchParams(window.location.search);
const isModalView = params.get('view') === 'modal' || params.has('tab');
const isIframe = window.self !== window.top;

// If Trello loads the root URL directly as the hidden Power-Up connector iframe
// (instead of /connector.html), initialize the Power-Up capabilities here too.
if (isIframe && !isModalView && typeof window.TrelloPowerUp !== 'undefined') {
  const iconUrl = new URL('./icon.svg', window.location.href).href;
  const modalBaseUrl = new URL('./index.html?view=modal', window.location.href).href;
  const settingsUrl = new URL('./index.html?view=modal&tab=settings', window.location.href).href;

  window.TrelloPowerUp.initialize({
    'board-buttons': function () {
      return [
        {
          icon: {
            dark: iconUrl,
            light: iconUrl,
          },
          text: 'Duplicates',
          condition: 'always',
          callback: function (ctx) {
            return ctx.modal({
              url: modalBaseUrl,
              fullscreen: false,
              title: 'Duplicate Card Detector',
              height: 660,
            });
          },
        },
      ];
    },
    'show-settings': function (t) {
      return t.modal({
        url: settingsUrl,
        fullscreen: false,
        title: 'Duplicate Card Detector Settings',
        height: 660,
      });
    },
  });
} else {
  createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
