// Turns the built page into finished HTML for each language, so search engines,
// link previews and visitors without JavaScript all get the full content.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { render, content, company } from '../.ssr/entry-server.js';

const template = await readFile('dist/index.html', 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const paths = { home: { en: '/', ar: '/ar/' }, privacy: { en: '/privacy/', ar: '/ar/privacy/' } };
const url = (p) => company.siteUrl + p;

for (const page of ['home', 'privacy']) for (const lang of ['en', 'ar']) {
  const t = content[lang];
  const title = page === 'home' ? t.meta.title : `${t.privacy.title} | RM Fintech`;
  const description = page === 'home' ? t.meta.description : t.privacy.description;
  const graph = [{
    '@type': 'ProfessionalService', '@id': url('/#business'), name: company.legalName, url: url('/'), logo: url('/icon-512.png'), image: url('/og.jpg'),
    description: t.meta.description, email: company.email, telephone: company.mobile.label, areaServed: 'AE',
    address: { '@type': 'PostalAddress', streetAddress: 'AB Center Barsha, Sheikh Zayed Road', addressLocality: 'Dubai', addressCountry: 'AE' },
  }];
  if (page === 'home') graph.push({ '@type': 'FAQPage', inLanguage: lang, mainEntity: t.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  const head = `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}"/>
<link rel="canonical" href="${url(paths[page][lang])}"/>
<link rel="alternate" hreflang="en" href="${url(paths[page].en)}"/>
<link rel="alternate" hreflang="ar" href="${url(paths[page].ar)}"/>
<link rel="alternate" hreflang="x-default" href="${url(paths[page].en)}"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="RM Fintech"/>
<meta property="og:title" content="${esc(title)}"/>
<meta property="og:description" content="${esc(description)}"/>
<meta property="og:url" content="${url(paths[page][lang])}"/>
<meta property="og:locale" content="${lang === 'ar' ? 'ar_AE' : 'en_AE'}"/>
<meta property="og:image" content="${url('/og.jpg')}"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta name="twitter:card" content="summary_large_image"/>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
  const html = template
    .replace('<html lang="en">', `<html lang="${lang}" dir="${t.dir}">`)
    .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${render(lang, page)}</div>`);
  if (!html.includes('rel="canonical"') || !html.includes(`dir="${t.dir}"`) || html.includes('<div id="root"></div>')) throw new Error(`Prerender failed for ${lang} ${page}`);
  const file = 'dist' + paths[page][lang] + 'index.html';
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
const all = Object.values(paths).flatMap((p) => Object.values(p));
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((p) => `  <url><loc>${url(p)}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${url('/sitemap.xml')}\n`);
await rm('.ssr', { recursive: true, force: true });
console.log('Prerendered', all.join(' '));
