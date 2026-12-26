import React from 'react';
import { renderToString } from 'react-dom/server';
import App, { Privacy } from './App.jsx';
export { content } from './content.js';
export { company } from './company.js';
export const render = (lang, page) => renderToString(page === 'privacy' ? <Privacy lang={lang} /> : <App lang={lang} />);
