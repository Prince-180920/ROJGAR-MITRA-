import React from 'react';
import ReactDOM from 'react-dom/client';
import * as jsxRuntime from 'react/jsx-runtime';
import * as jsxDevRuntime from 'react/jsx-dev-runtime';
import App from './App.jsx';
import './index.css';
import { safeText } from './safeText.js';

const RENDER_ORIGIN = 'https://rojgar-mitra-1.onrender.com';

function normalizeApiUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl) return rawUrl;

  const isLocalTunnel =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.endsWith('.trycloudflare.com'));

  const renderMatch = rawUrl.match(/rojgar-mitra-1\.onrender\.com(\/api\/.*)/i);
  if (renderMatch && renderMatch[1]) {
    const cleanPath = renderMatch[1].replace(/\/{2,}/g, '/');
    return isLocalTunnel ? cleanPath : `${RENDER_ORIGIN}${cleanPath}`;
  }

  if (rawUrl.startsWith('/api/')) {
    const cleanPath = rawUrl.replace(/\/{2,}/g, '/');
    return isLocalTunnel ? cleanPath : `${RENDER_ORIGIN}${cleanPath}`;
  }

  if (typeof window !== 'undefined' && rawUrl.includes('/api/')) {
    const apiIdx = rawUrl.indexOf('/api/');
    const cleanPath = rawUrl.slice(apiIdx).replace(/\/{2,}/g, '/');
    return isLocalTunnel ? cleanPath : `${RENDER_ORIGIN}${cleanPath}`;
  }

  return rawUrl;
}

if (typeof window !== 'undefined' && typeof window.fetch === 'function') {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = function guardedFetch(input, init) {
    if (typeof input === 'string') {
      return nativeFetch(normalizeApiUrl(input), init);
    }
    if (input && typeof input.url === 'string') {
      const fixedUrl = normalizeApiUrl(input.url);
      if (fixedUrl !== input.url) {
        return nativeFetch(new Request(fixedUrl, input), init);
      }
    }
    return nativeFetch(input, init);
  };
}

function getCurrentLang() {
  if (typeof window === 'undefined') return 'en';
  return (
    localStorage.getItem('rojgar_mitra_lang_v1') ||
    localStorage.getItem('lang') ||
    'en'
  );
}

function sanitizeProps(props, lang) {
  if (!props || typeof props !== 'object') return props;
  const next = { ...props };

  if (typeof next.value === 'object' && next.value !== null) {
    next.value = safeText(next.value, 'en');
  }

  if (Array.isArray(next.children)) {
    next.children = next.children.map((ch) =>
      ch && typeof ch === 'object' && !React.isValidElement(ch)
        ? safeText(ch, lang)
        : ch
    );
  } else if (
    next.children &&
    typeof next.children === 'object' &&
    !React.isValidElement(next.children)
  ) {
    next.children = safeText(next.children, lang);
  }

  return next;
}

function wrapJsxRuntime(runtimeModule) {
  if (!runtimeModule) return;
  for (const fnName of ['jsx', 'jsxs', 'jsxDEV']) {
    const orig = runtimeModule[fnName];
    if (typeof orig === 'function') {
      try {
        Object.defineProperty(runtimeModule, fnName, {
          configurable: true,
          writable: true,
          value(type, props, key) {
            const lang = getCurrentLang();
            return orig.call(runtimeModule, type, sanitizeProps(props, lang), key);
          }
        });
      } catch {}
    }
  }
}

wrapJsxRuntime(jsxRuntime);
wrapJsxRuntime(jsxDevRuntime);

const originalCreateElement = React.createElement;
React.createElement = function guardedCreateElement(type, props, ...children) {
  const lang = getCurrentLang();
  const nextProps = sanitizeProps(props, lang);
  const cleanChildren = children.map((child) => {
    if (child && typeof child === 'object' && !React.isValidElement(child)) {
      return safeText(child, lang);
    }
    return child;
  });
  return originalCreateElement.call(React, type, nextProps, ...cleanChildren);
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);