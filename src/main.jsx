import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import './styles.css';
import App, { Privacy } from './App.jsx';

const lang = location.pathname.startsWith('/ar') ? 'ar' : 'en';
const page = location.pathname.includes('/privacy') ? <Privacy lang={lang} /> : <App lang={lang} />;
const root = document.getElementById('root');
// The production build ships finished HTML; the dev server starts with an empty page.
if (root.firstElementChild) hydrateRoot(root, page);
else {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  createRoot(root).render(page);
}
