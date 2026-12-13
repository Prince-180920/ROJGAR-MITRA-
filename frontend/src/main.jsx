import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { safeText } from './safeText.js';

const RENDER_API_BASE = 'https://rojgar-mitra-1.onrender.com';

// 1. Fetch guard: Vercel / localhost থেকে /api/... কল হলে Render ব্যাকএন্ডে পাঠাবে
if (typeof window !== 'undefined' && typeof window.fetch === 'function') {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = function guardedFetch(input, init) {
    const rawUrl = typeof input === 'string' ? input : input?.url || '';
    const isLocalDev =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.endsWith('.trycloudflare.com');

    if (!isLocalDev && typeof rawUrl === 'string') {
      if (rawUrl.startsWith('/api/')) {
        const nextUrl = `${RENDER_API_BASE}${rawUrl}`;
        input =
          typeof input === 'string' ? nextUrl : new Request(nextUrl, input);
      } else if (
        rawUrl.startsWith(window.location.origin) &&
        rawUrl.includes('/api/')
      ) {
        const nextUrl = rawUrl.replace(window.location.origin, RENDER_API_BASE);
        input =
          typeof input === 'string' ? nextUrl : new Request(nextUrl, input);
      }
    }

    return nativeFetch(input, init);
  };
}

// 2. React.createElement guard: <option> বা যেকোনো element-এ {bn, hi, en} অবজেক্ট পড়লে স্ট্রিং করবে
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