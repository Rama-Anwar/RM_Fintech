# RM Fintech website

React + Vite site in English (`/`) and Arabic (`/ar/`), with a privacy policy in both. The build writes finished HTML for every page, and the contact form is sent by a small Cloudflare function.

## Run locally
Needs Node.js 22 or newer.

    npm ci
    npm run dev      # design work; the contact form shows its error message here
    npm test         # contact form tests
    npm run build    # writes dist/

To try the site with the form function: `npm run build`, then `npx wrangler dev`.

## Publish on Cloudflare Workers
1. Connect this repository. Build command `npm run build`, deploy command `npx wrangler deploy`. `wrangler.jsonc` holds the rest; its `name` must match the Worker's name.
2. Create a Resend account, verify the company domain there and create an API key.
3. In the Worker, under Settings > Variables and Secrets, add:
   - `RESEND_API_KEY`: the key, stored as a secret. Never put it in this repository.
   - `CONTACT_FROM`: for example `RM Fintech website <website@rmfintech.com>`, on the verified domain
   - `CONTACT_TO`: optional; defaults to Sales@RmFintech.com
4. Send a test enquiry and check that it arrives.

Until step 3 is done, the form tells visitors it could not send and offers email and WhatsApp instead.

## Where things are
- `src/company.js`: domain, phone numbers, WhatsApp, trade licence number
- `src/content.js`: all text, English and Arabic
- `src/App.jsx`, `src/styles.css`: layout and design
- `functions/api/contact.js`: sends the contact form
- `worker/index.js`, `wrangler.jsonc`: Cloudflare setup
- `scripts/prerender.mjs`: writes the HTML pages, sitemap and search details
- `public/`: logo, icons and the image shown when the link is shared
