import React from 'react';
import ReactDOM from 'react-dom/client';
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

  // যদি URL-এর ভেতরে Render ব্যাকএন্ডের অংশ বা [https:/...] ঢুকে থাকে
  const renderMatch = rawUrl.match(/rojgar-mitra-1\.onrender\.com(\/api\/.*)/i);
  if (renderMatch && renderMatch[1]) {
    const cleanPath = renderMatch[1].replace(/\/{2,}/g, '/');
    return isLocalTunnel ? cleanPath : `${RENDER_ORIGIN}${cleanPath}`;
  }

  // যদি সাধারণ /api/... দিয়ে শুরু হয় বা origin + /api/... থাকে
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

const originalCreateElement = React.createElement;
React.createElement = function guardedCreateElement(type, props, ...children) {
  const currentLang =
    typeof window !== 'undefined'
      ? localStorage.getItem('rojgar_mitra_lang_v1') ||
        localStorage.getItem('lang') ||
        'en'
      : 'en';

  const nextProps = props ? { ...props } : props;

  if (
    nextProps &&
    typeof nextProps.value === 'object' &&
    nextProps.value !== null
  ) {
    nextProps.value = safeText(nextProps.value, 'en');
  }

  const cleanChildren = children.map((child) => {
    if (child && typeof child === 'object' && !React.isValidElement(child)) {
      return safeText(child, currentLang);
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