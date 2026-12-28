import { Resend } from 'resend';

// Offerteaanvraag voor relatiegeschenken (pop-up op /relatiegeschenken/): gaat
// als mail naar Sappie. Zelfde Resend-instellingen als send-order
// (RESEND_API_KEY, ORDER_NOTIFY_EMAIL, ORDER_FROM_EMAIL). Geen bevestigingsmail
// naar de aanvrager; antwoorden kan via reply-to. Er wordt niets opgeslagen.

const MIN_FLESSEN = 25;
const MAX = { naam: 100, bedrijf: 150, email: 200, telefoon: 40, leverdatum: 20, opmerkingen: 3000 };
const FLESMATEN = { '250ml': 'Klein Sappie - 250ml', '500ml': 'Klassiek Sappie - 500ml', mix: 'Een mix van 250ml en 500ml' };

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const alinea = (value) => escapeHtml(value).replace(/\r?\n/g, '<br>');

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  let form;
  try {
    form = (await req.json())?.form;
  } catch {
    return jsonResponse(400, { error: 'Ongeldige aanvraag.' });
  }
  if (!form || typeof form !== 'object') {
    return jsonResponse(400, { error: 'Ongeldige aanvraag.' });
  }

  // Verborgen veld dat alleen bots invullen: doe alsof het gelukt is.
  if (String(form.website || '').trim()) {
    return jsonResponse(200, { ok: true });
  }

  const v = Object.fromEntries(Object.keys(MAX).map((k) => [k, String(form[k] || '').trim()]));
  const aantal = Math.floor(Number(form.aantal));
  const flesmaat = FLESMATEN[form.flesmaat];
  if (!v.naam || !v.bedrijf || !isValidEmail(v.email) || !flesmaat || !(aantal >= MIN_FLESSEN)) {
    return jsonResponse(400, { error: 'Vul alle verplichte velden in.' });
  }
  if (!form.privacy) {
    return jsonResponse(400, { error: 'Ga akkoord met het privacy statement om je aanvraag te versturen.' });
  }
  if (aantal > 100000 || Object.entries(MAX).some(([k, max]) => v[k].length > max)) {
    return jsonResponse(400, { error: 'Een van de velden is te lang.' });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.error('send-offerte: RESEND_API_KEY ontbreekt in de environment variables.');
    return jsonResponse(500, { error: 'E-mail is nog niet geconfigureerd.' });
  }

  const notifyEmail = process.env.ORDER_NOTIFY_EMAIL || 'info@sappie-limoncello.nl';
  const fromEmail = process.env.ORDER_FROM_EMAIL || 'info@sappie-limoncello.nl';

  const wensen = [form.label && 'Uniek label met hun logo', form.wax && 'Wax in hun eigen kleur', form.stempel && 'Hun eigen stempel in de wax'].filter(Boolean);
  const regel = (label, waarde) => (waarde
    ? `<h3 style="margin:18px 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#b7322c">${label}</h3><p style="margin:0;line-height:1.5">${waarde}</p>`
    : '');
  const html = `<div style="font-family:Arial,sans-serif;color:#3a3e2c;max-width:560px">
    <h2 style="margin:0 0 4px">Offerteaanvraag relatiegeschenk</h2>
    <p style="margin:0 0 8px">${escapeHtml(v.bedrijf)}: ${aantal} flessen</p>
    ${regel('Flesmaat', escapeHtml(flesmaat))}
    ${regel('Aantal flessen', String(aantal))}
    ${regel('Wensen', wensen.length ? wensen.map(escapeHtml).join('<br>') : 'Geen uniek label of wax aangevinkt')}
    ${regel('Gewenste leverdatum', escapeHtml(v.leverdatum))}
    ${regel('Opmerkingen', alinea(v.opmerkingen))}
    ${regel('Contact', `${escapeHtml(v.naam)}<br>${escapeHtml(v.email)}${v.telefoon ? `<br>${escapeHtml(v.telefoon)}` : ''}`)}
    <p style="margin:24px 0 0;font-size:12px;color:#777">De aanvrager ging akkoord met het privacy statement. Beantwoord deze mail om direct te reageren.</p>
  </div>`;

  const { error } = await new Resend(resendApiKey).emails.send({
    from: `Sappie Limoncello <${fromEmail}>`,
    to: notifyEmail,
    replyTo: v.email,
    subject: `Offerteaanvraag: ${aantal} flessen voor ${v.bedrijf.replace(/\s+/g, ' ')}`,
    html,
  }).catch((e) => ({ error: e }));

  if (error) {
    console.error('send-offerte: verzenden mislukt', JSON.stringify(error));
    return jsonResponse(502, { error: 'Je aanvraag kon niet worden verstuurd. Probeer het later opnieuw.' });
  }
  return jsonResponse(200, { ok: true });
};
