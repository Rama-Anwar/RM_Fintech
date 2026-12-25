# RM Fintech

React + Vite website with GSAP ScrollTrigger, Lenis smooth scrolling and responsive CSS.

## Requirements
- Node.js 22 LTS (or newer supported LTS release)
- npm (included with Node.js)

## Run locally
1. Extract the ZIP.
2. Open the extracted RM-Fintech folder in VS Code or a terminal.
3. Run:
   npm ci
   npm run dev
4. Open the local URL printed in the terminal (normally http://localhost:5173).

## Production build
Run npm run build. Deploy the generated dist/ directory on any static web host.
To preview the production build locally: npx vite preview

## Project structure
- src/main.jsx: React components, content, and interactions
- src/styles.css: responsive styling and animation effects
- public/rm-official.png: company logo
- package.json and package-lock.json: dependencies
- index.html: HTML entry point

No API key or database is required. Consultation and demo forms open an email draft to the company sales address; they do not send directly to a backend. Google Fonts are loaded from the web with system-font fallbacks.

The archive excludes node_modules and ChatGPT-specific deployment metadata.
