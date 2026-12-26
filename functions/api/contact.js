// Cloudflare Pages Function: POST /api/contact
// Emails website enquiries to the sales inbox through Resend.
// Settings needed in Cloudflare Pages (Settings > Variables and Secrets):
//   RESEND_API_KEY  secret
//   CONTACT_FROM    e.g. RM Fintech website <website@rmfintech.com> (domain verified in Resend)
//   CONTACT_TO      optional, defaults to Sales@RmFintech.com
const LIMITS = { name: 100, company: 150, email: 200, interest: 100, topic: 100, message: 4000 };
const reply = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const oneLine = (s) => s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return reply(403, { error: 'forbidden' });
  if (Number(request.headers.get('content-length') || 0) > 20000) return reply(413, { error: 'too_large' });

  let data;
  try { data = await request.json(); } catch { return reply(400, { error: 'invalid' }); }
  if (!data || typeof data !== 'object') return reply(400, { error: 'invalid' });

  // Hidden field that people never see. Bots fill it in, so pretend it worked.
  if (data.website) return reply(200, { ok: true });

  const f = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    const value = typeof data[key] === 'string' ? data[key].trim() : '';
    if (value.length > max) return reply(400, { error: 'invalid', field: key });
    f[key] = key === 'message' ? value : oneLine(value);
  }
  for (const key of ['name', 'company', 'email']) if (!f[key]) return reply(400, { error: 'invalid', field: key });
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(f.email)) return reply(400, { error: 'invalid', field: 'email' });

  if (!env.RESEND_API_KEY || !env.CONTACT_FROM) {
    console.error('Contact form: RESEND_API_KEY or CONTACT_FROM is not set');
    return reply(503, { error: 'not_configured' });
  }
  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO || 'Sales@RmFintech.com'],
        reply_to: f.email,
        subject: `${f.topic || 'Website enquiry'}: ${f.company}`,
        text: `Name: ${f.name}\nCompany: ${f.company}\nEmail: ${f.email}\nInterested in: ${f.interest || '-'}\n\n${f.message || '(no message)'}\n`,
      }),
    });
    if (!sent.ok) {
      console.error('Contact form: Resend answered', sent.status);
      return reply(502, { error: 'send_failed' });
    }
    return reply(200, { ok: true });
  } catch (e) {
    console.error('Contact form: could not reach Resend', e.message);
    return reply(502, { error: 'send_failed' });
  }
}
