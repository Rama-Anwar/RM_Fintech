import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { FileText, CheckCircle2, Globe2, Layers3, Workflow, Calculator, Landmark, ChartNoAxesCombined, BriefcaseBusiness, ArrowUpRight, ArrowRight, ChevronDown, Menu, X, Building2, Car, Factory, Plane, ShieldCheck, Users, Mail, Phone, MapPin, Monitor, Check, Plus, Minus, MoveRight, Network, MessageCircle, CalendarClock } from 'lucide-react';
import { company, sources } from './company.js';
import { content } from './content.js';

const serviceIcons = [Calculator, Landmark, ChartNoAxesCombined, BriefcaseBusiness, Workflow, FileText];
const industryIcons = [Users, Car, ShieldCheck, Building2, Plane, Factory, BriefcaseBusiness];
const stepIcons = [Monitor, Layers3, Network, CheckCircle2];
const whatsappUrl = (text) => `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;

function Lines({ lines }) {
  // The space keeps words apart on small screens, where the line break is hidden.
  return lines.map((line, i) => <React.Fragment key={line}>{i > 0 && <>{' '}<br /></>}{line}</React.Fragment>);
}
function InvoiceQ() { return <strong className="invoice-logo" dir="ltr">invoice<span>Q</span></strong>; }
function Logo({ t, href }) {
  return <a className="brand" href={href} aria-label={t.homeLabel}><span className="brand-logo" /><span className="brand-name" dir="ltr">RM Fintech<small>CONSULTANTS LLC</small></span></a>;
}
function Btn({ children, href, onClick, secondary = false, ...rest }) {
  const className = 'btn ' + (secondary ? 'secondary' : 'primary');
  return href ? <a className={className} href={href} {...rest}>{children}</a> : <button type="button" className={className} onClick={onClick} {...rest}>{children}</button>;
}

function ContactDialog({ t, topic, onClose }) {
  const dialog = useRef(), first = useRef(), result = useRef();
  const [state, setState] = useState('idle'), [draft, setDraft] = useState('');
  const f = t.form;
  useEffect(() => {
    // A native modal dialog keeps keyboard focus inside and restores it on close.
    const d = dialog.current;
    d.showModal(); first.current.focus();
    document.documentElement.classList.add('dialog-open');
    return () => { document.documentElement.classList.remove('dialog-open'); if (d.open) d.close(); };
  }, []);
  useEffect(() => { if (state === 'sent' || state === 'failed') result.current?.focus(); }, [state]);
  const close = () => dialog.current.close();
  async function submit(e) {
    e.preventDefault();
    if (state === 'sending') return;
    const data = { ...Object.fromEntries(new FormData(e.currentTarget)), topic };
    setDraft(`${f.name}: ${data.name}\n${f.company}: ${data.company}\n${f.email}: ${data.email}\n${f.interest}: ${data.interest}\n\n${data.message}`);
    setState('sending');
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout?.(15000) });
      const body = await r.json();
      setState(r.ok && body.ok ? 'sent' : 'failed');
    } catch { setState('failed'); }
  }
  return <dialog ref={dialog} className="modal-backdrop" aria-labelledby="dialog-title" data-lenis-prevent onClose={onClose} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
    <section className="modal">
      <button type="button" className="close-modal" aria-label={f.close} onClick={close}><X /></button>
      <div className="kicker dark-kicker">{f.kicker}</div><h2 id="dialog-title">{topic}</h2>
      {state === 'sent' ? <div className="form-done" ref={result} tabIndex={-1} role="status"><CheckCircle2 size={40} strokeWidth={1.4} /><h3>{f.sentTitle}</h3><p>{f.sentText}</p><Btn onClick={close}>{f.done}</Btn></div> : <>
        <p>{f.intro}</p>
        <form onSubmit={submit}>
          <div className="form-row"><label>{f.name}<input ref={first} name="name" required maxLength={100} autoComplete="name" placeholder={f.namePh} /></label><label>{f.company}<input name="company" required maxLength={150} autoComplete="organization" placeholder={f.companyPh} /></label></div>
          <label>{f.email}<input type="email" name="email" dir="ltr" required maxLength={200} autoComplete="email" placeholder="you@company.com" /></label>
          <label>{f.interest}<select name="interest" defaultValue={topic === t.demo ? f.options[0] : f.options[1]}>{f.options.map((o) => <option key={o}>{o}</option>)}</select></label>
          <label>{f.message}<textarea name="message" rows="3" maxLength={4000} placeholder={f.messagePh} /></label>
          <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <button className="btn primary" type="submit" aria-disabled={state === 'sending'}>{state === 'sending' ? f.sending : f.send}</button>
          {state === 'failed' && <div className="form-status form-error" ref={result} tabIndex={-1} role="alert"><p>{f.failed}</p><div><a href={`mailto:${company.email}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(draft)}`}>{f.byEmail}</a>{company.whatsapp && <a href={whatsappUrl(draft)} target="_blank" rel="noreferrer">{f.byWhatsapp}</a>}</div></div>}
          <p className="form-privacy">{f.privacy} <a href={t.privacyPath}>{f.privacyLink}</a>.</p>
          <a className="direct-email" href={`mailto:${company.email}`}>{f.direct} <bdi>{company.email}</bdi></a>
        </form></>}
    </section>
  </dialog>;
}

function Footer({ t, base = '' }) {
  const [year, setYear] = useState(() => Number(company.privacyUpdated.slice(0, 4)));
  useEffect(() => setYear(new Date().getFullYear()), []);
  const f = t.footer;
  return <footer><div className="container footer-grid"><div><Logo t={t} href={base + '#home'} /><p>{f.text}</p></div>
    <div><h4>{f.explore}</h4>{t.nav.slice(0, 3).map(([label, id]) => <a key={id} href={`${base}#${id}`}>{label}</a>)}<a href={base + '#about'}>{f.about}</a><a href={t.privacyPath}>{f.privacy}</a><a href={t.other.home} hrefLang={t.other.lang} lang={t.other.lang}>{t.other.label}</a></div>
    <div><h4>{f.contact}</h4><a href={`mailto:${company.email}`}><Mail size={16} /> <bdi>{company.email}</bdi></a><a href={company.phone.href}><Phone size={16} /> <span><bdi dir="ltr">{company.phone.label}</bdi> {f.ext} {company.phone.ext}</span></a><a href={company.mobile.href}><Phone size={16} /> <bdi dir="ltr">{company.mobile.label}</bdi></a>{company.whatsapp && <a href={whatsappUrl(t.contact.whatsappText)} target="_blank" rel="noreferrer"><MessageCircle size={16} /> {t.contact.whatsapp}</a>}<span><MapPin size={16} /> {f.address}</span></div></div>
    <div className="container footer-bottom"><span>© {year} <bdi>{company.legalName}</bdi>{company.tradeLicence && <> · {f.licence} {company.tradeLicence}</>}</span><span>{f.reseller}</span></div></footer>;
}

export function Privacy({ lang }) {
  const t = content[lang], p = t.privacy;
  return <div><header className="header"><div className="nav-wrap"><Logo t={t} href={t.home} /><div className="nav-actions"><a className="btn nav-cta" href={t.home}>{p.back}</a></div></div></header>
    <main className="legal container"><h1>{p.title}</h1><p className="legal-date">{p.updated}: <bdi>{company.privacyUpdated}</bdi></p><p>{p.intro}</p>
      {p.sections.map(([h, paragraphs]) => <section key={h}><h2>{h}</h2>{paragraphs.map((x) => <p key={x}>{x}</p>)}</section>)}
      <section><h2>{p.contact}</h2><p>{company.legalName}<br />{t.footer.address}<br /><a href={`mailto:${company.email}`}><bdi>{company.email}</bdi></a></p></section>
      <p><a href={t.other.privacyPath} lang={t.other.lang} hrefLang={t.other.lang}>{t.other.label}</a></p></main>
    <Footer t={t} base={t.home} /></div>;
}

export default function App({ lang }) {
  const t = content[lang], root = useRef();
  const [menu, setMenu] = useState(false), [modal, setModal] = useState(''), [industry, setIndustry] = useState(0), [active, setActive] = useState(0), [faq, setFaq] = useState(-1), [expanded, setExpanded] = useState(-1);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -95 } });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.reveal').forEach((el) => gsap.from(el, { y: 32, opacity: .18, duration: .75, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 91%', once: true } }));
      gsap.utils.toArray('.bento-card').forEach((el, i) => gsap.from(el, { y: 32, opacity: .18, scale: .98, duration: .85, delay: (i % 3) * .1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
      gsap.to('.orb', { yPercent: 22, rotation: 18, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.4 } });
      gsap.to('.hero-invoice', { y: -75, rotation: -8, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 } });
      gsap.to('.scroll-progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
      gsap.to('.journey-fill', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.journey-board', start: 'top 83%', end: 'bottom 35%', scrub: 1 } });
    }, root);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  const open = (topic) => { setMenu(false); setModal(topic); };
  const StepIcon = stepIcons[active], IndustryIcon = industryIcons[industry];
  const { hero, partner, deadlines, bento, journey, services, industries, about, credentials } = t;
  return <div ref={root}>
<a className="skip-link" href="#main">{t.skip}</a>
<div className="scroll-progress" />
<header className="header"><div className="nav-wrap"><Logo t={t} href="#home" /><nav id="site-nav" className={menu ? 'nav open' : 'nav'} aria-label={t.navLabel}>{t.nav.map(([label, id]) => <a key={id} href={'#' + id} onClick={() => setMenu(false)}>{label}</a>)}<a className="lang-link" href={t.other.home} lang={t.other.lang} hrefLang={t.other.lang}>{t.other.label}</a></nav><div className="nav-actions"><button type="button" className="btn nav-cta" onClick={() => open(t.book)}>{t.talk}</button><button type="button" className="menu-toggle" aria-controls="site-nav" aria-label={menu ? t.closeMenu : t.openMenu} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button></div></div></header>
<main id="home"><span id="main" tabIndex={-1} />
<section className="hero"><div className="hero-glow" /><div className="container hero-inner"><div className="hero-copy"><a className="hero-notice" href="#deadlines"><CalendarClock size={18} /><span><b>{hero.notice[0]}</b> {hero.notice[1]}</span><ArrowRight className="flip" size={16} /></a><h1>{hero.h1[0]}{' '}<br />{hero.h1[1]}<span>{hero.h1[2]}</span></h1><p>{hero.text}</p><div className="hero-actions"><Btn href="#invoiceq">{hero.explore}</Btn><Btn secondary onClick={() => open(t.book)}>{t.book}</Btn></div><div className="partner-line"><span>{t.reseller}</span><InvoiceQ /></div></div>
<div className="hero-visual" role="img" aria-label={hero.visual}><div className="orb"><div className="orb-ring r1" /><div className="orb-ring r2" /><div className="orb-ring r3" /></div><div className="visual-grid" /><div className="hero-invoice glass"><div className="invoice-top"><span className="file-icon"><FileText size={23} /></span><div><b>{hero.invoice}</b><small>{hero.preview}</small></div><span className="receipt-check"><Check size={17} /></span></div><div className="amount"><small>{hero.total}</small><span dir="ltr">AED <b>12,450.00</b></span></div><div className="invoice-lines"><span>{hero.ref}</span><b>INV-001</b></div><div className="invoice-lines"><span>{hero.currency}</span><b>AED</b></div><div className="invoice-bottom"><div className="barcode" /><span>{hero.structured}</span></div></div><div className="float-card glass connection"><span className="float-icon"><Workflow size={20} /></span><div><b>{hero.connected}</b><small>{hero.connectedSub}</small></div></div><div className="float-card glass success"><CheckCircle2 size={24} /><div><b>{hero.ready}</b><small>{hero.readySub}</small></div></div><div className="visual-caption">{hero.caption}</div></div></div><div className="hero-bottom container"><span>{hero.place}</span><a href="#invoiceq">{hero.more} <ChevronDown size={16} /></a></div></section>
<section className="partner-section" id="invoiceq"><div className="container"><div className="partner-intro reveal"><div className="kicker dark-kicker">{partner.kicker}</div><h2><Lines lines={partner.h2} /></h2><p>{partner.text}</p><div className="partner-lockup"><span className="partner-brand-logo" role="img" aria-label={company.legalName} /><span className="lock-divider" /><InvoiceQ /></div><a className="accredited" href={sources.accredited} target="_blank" rel="noreferrer"><ShieldCheck size={20} /><span>{partner.accredited}</span><ArrowUpRight size={16} /></a></div>
<div className="deadlines reveal" id="deadlines"><div className="deadlines-head"><div className="small-label">{deadlines.label}</div><h3>{deadlines.h3}</h3></div><div className="deadline-grid">{deadlines.groups.map((g, i) => <article key={g.who} className={'deadline-card' + (i ? '' : ' main')}><h4>{g.who}</h4><dl>{g.dates.map(([label, date]) => <div key={label}><dt>{label}</dt><dd>{date}</dd></div>)}</dl><button type="button" className="text-link" onClick={() => open(t.demo)}>{g.cta} <ArrowRight className="flip" size={17} /></button></article>)}</div><small>{deadlines.note} <a href={sources.deadlines} target="_blank" rel="noreferrer">{deadlines.source}</a>.</small></div>
<div className="bento"><article className="bento-card bento-main"><div><div className="small-label">{bento.main[0]}</div><h3><Lines lines={bento.main[1]} /></h3><p>{bento.main[2]}</p></div><div className="mini-dashboard"><div className="dash-head"><span><span className="tiny-dot" /> {bento.dash}</span><small>{bento.dashNote}</small></div>{[['INV-001', 'AED 12,450'], ['INV-002', 'AED 4,800'], ['INV-003', 'AED 2,100']].map((r, i) => <div className="dash-row" key={r[0]}><FileText size={16} /><b>{r[0]}</b><span dir="ltr">{r[1]}</span><small className={'status status-' + i}>{bento.status[i]}</small></div>)}</div></article>
<article className="bento-card integration"><div className="small-label">{bento.integration[0]}</div><h3><Lines lines={bento.integration[1]} /></h3><p>{bento.integration[2]}</p><div className="integration-art"><div className="integration-node"><Monitor /></div><div className="connect-line" /><div className="integration-node iq-node">Q</div><div className="connect-line" /><div className="integration-node"><Globe2 /></div></div></article>
<article className="bento-card tracking"><div className="small-label">{bento.tracking[0]}</div><h3>{bento.tracking[1]}</h3><div className="track-rows">{bento.tracking[2].map((s, i) => <div key={s}><span className="track-check"><Check size={14} /></span>{s}<span className="track-time">0{i + 1}</span></div>)}</div></article>
<article className="bento-card compliance"><div className="small-label">{bento.exchange[0]}</div><div className="network-icon"><Globe2 size={40} strokeWidth={1} /><span /></div><h3>{bento.exchange[1]}</h3><p>{bento.exchange[2]}</p></article></div>
<div className="partner-cta reveal"><p>{partner.cta}</p><div><Btn onClick={() => open(t.demo)}>{partner.demoBtn}</Btn><a className="text-link" href="https://invoiceq.com/" target="_blank" rel="noreferrer">{partner.visit} <ArrowUpRight size={17} /></a></div></div></div></section>
<section className="journey" id="process"><div className="container"><div className="section-title reveal"><div className="kicker">{journey.kicker}</div><h2><Lines lines={journey.h2} /></h2><p>{journey.text}</p></div><div className="journey-board reveal"><div className="journey-line"><div className="journey-fill" /></div><div className="journey-nodes">{journey.steps.map(([name], i) => { const Icon = stepIcons[i]; return <button type="button" key={name} onClick={() => setActive(i)} className={'journey-node ' + (i === active ? 'selected' : '')} aria-pressed={i === active}><span className="node-icon"><Icon size={31} strokeWidth={1.5} /></span><b>{name}</b></button>; })}</div><div className="journey-detail" key={active}><span className="detail-icon"><StepIcon size={27} /></span><div><h3>{journey.steps[active][1]}</h3><p>{journey.steps[active][2]}</p></div><button type="button" onClick={() => setActive((active + 1) % journey.steps.length)} aria-label={journey.next} className="circle-btn"><MoveRight className="flip" size={23} /></button></div><small className="journey-note">{journey.note}</small></div></div></section>
<section className="services-section" id="services"><div className="container service-layout"><div className="service-heading reveal"><div className="kicker dark-kicker">{services.kicker}</div><h2><Lines lines={services.h2} /></h2><p>{services.text}</p><Btn onClick={() => open(t.book)}>{services.cta}</Btn></div><div className="service-list">{services.items.map(([title, desc, detail], i) => { const Icon = serviceIcons[i], shown = expanded === i; return <article key={title} className="service-card reveal"><button type="button" onClick={() => setExpanded(shown ? -1 : i)} aria-expanded={shown}><span className="service-icon"><Icon strokeWidth={1.6} /></span><div><h3>{title}</h3><p>{desc}</p></div><span className="expand-icon">{shown ? <Minus size={20} /> : <Plus size={20} />}</span></button><div className="service-detail" hidden={!shown}>{detail}</div></article>; })}</div></div></section>
<section className="industry-section" id="industries"><div className="container"><div className="industry-heading reveal"><div><div className="kicker dark-kicker">{industries.kicker}</div><h2><Lines lines={industries.h2} /></h2></div><p>{industries.text}</p></div><div className="industry-tabs" role="group" aria-label={industries.label}>{industries.items.map(([name], i) => { const Icon = industryIcons[i]; return <button type="button" key={name} aria-pressed={industry === i} onClick={() => setIndustry(i)} className={industry === i ? 'active' : ''}><Icon size={18} />{name}</button>; })}</div><div className="industry-panel" key={industry} aria-live="polite"><div><div className="small-label">{industries.items[industry][0]}</div><h3>{industries.items[industry][1]}</h3><p>{industries.items[industry][2]}</p><Btn secondary onClick={() => open(t.book)}>{industries.cta}</Btn></div><div className="industry-art"><div className="industry-orbit" /><div className="industry-orbit second" /><IndustryIcon size={103} strokeWidth={.9} /></div></div></div></section>
<section id="about" className="about-section"><div className="container about-layout"><div className="reveal"><div className="kicker">{about.kicker}</div><h2>{about.h2[0]}{' '}<br /><span>{about.h2[1]}</span>{' '}<br />{about.h2[2]}</h2></div><div className="reveal">{about.text.map((x) => <p key={x}>{x}</p>)}<div className="about-points">{about.points.map((x) => <span key={x}><CheckCircle2 size={19} />{x}</span>)}</div></div></div></section>
<section id="qualifications" className="credentials-section"><div className="container"><div className="credentials-head reveal"><div><div className="kicker dark-kicker">{credentials.kicker}</div><h2><Lines lines={credentials.h2} /></h2></div><p>{credentials.text}</p></div><ul className="credential-grid">{credentials.items.map(([mark, title, body]) => <li key={mark} className="reveal"><span className="credential-mark" dir="ltr">{mark}</span><h3>{title}</h3><p>{body}</p></li>)}</ul><div className="affiliations reveal"><b>{credentials.affiliationsLabel}</b>{credentials.affiliations.map((x) => <span key={x}>{x}</span>)}</div></div></section>
<section className="faq-section"><div className="container faq-layout"><div className="reveal"><div className="kicker dark-kicker">{t.faq.kicker}</div><h2>{t.faq.h2}</h2><p>{t.faq.text} <a href={`mailto:${company.email}`}>{t.faq.link}</a></p></div><div>{t.faq.items.map(([q, a], i) => <div className="faq-item" key={q}><button type="button" onClick={() => setFaq(faq === i ? -1 : i)} aria-expanded={faq === i}>{q}<span>{faq === i ? <Minus /> : <Plus />}</span></button><p hidden={faq !== i}>{a}</p></div>)}</div></div></section>
<section id="contact" className="contact-section"><div className="contact-glow" /><div className="container contact-content reveal"><div className="kicker">{t.contact.kicker}</div><h2><Lines lines={t.contact.h2} /></h2><p>{t.contact.text}</p><div className="hero-actions"><Btn secondary onClick={() => open(t.book)}>{t.book}</Btn>{company.whatsapp && <Btn secondary href={whatsappUrl(t.contact.whatsappText)} target="_blank" rel="noreferrer"><MessageCircle size={18} />{t.contact.whatsapp}</Btn>}</div></div></section></main>
<Footer t={t} />
{company.whatsapp && <a className="whatsapp-fab" href={whatsappUrl(t.contact.whatsappText)} target="_blank" rel="noreferrer" aria-label={t.contact.whatsapp} title={t.contact.whatsapp}><MessageCircle size={27} /></a>}
{modal && <ContactDialog t={t} topic={modal} onClose={() => setModal('')} />}
</div>;
}
