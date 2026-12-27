import { Resend } from 'resend';

// Ingestuurde cocktail van /cocktail-insturen/: gaat als mail naar Sappie.
// Zelfde Resend-instellingen als send-order (RESEND_API_KEY,
// ORDER_NOTIFY_EMAIL, ORDER_FROM_EMAIL). Geen bevestigingsmail naar de
// insturer; antwoorden kan via reply-to.

const MAX = { cocktail: 120, ingredienten: 2000, bereiding: 3000, glas: 120, garnering: 200, voornaam: 60, email: 200 };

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
  if (!v.cocktail || !v.ingredienten || !v.bereiding || !v.voornaam || !isValidEmail(v.email)) {
    return jsonResponse(400, { error: 'Vul alle verplichte velden in.' });
  }
  if (!form.toestemmingNaam || !form.toestemmingPrivacy) {
    return jsonResponse(400, { error: 'Vink beide vakjes aan om je cocktail in te sturen.' });
  }
  if (Object.entries(MAX).some(([k, max]) => v[k].length > max)) {
    return jsonResponse(400, { error: 'Een van de velden is te lang.' });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.error('send-cocktail: RESEND_API_KEY ontbreekt in de environment variables.');
    return jsonResponse(500, { error: 'E-mail is nog niet geconfigureerd.' });
  }

  const notifyEmail = process.env.ORDER_NOTIFY_EMAIL || 'info@sappie-limoncello.nl';
  const fromEmail = process.env.ORDER_FROM_EMAIL || 'info@sappie-limoncello.nl';

  const regel = (label, waarde) => (waarde
    ? `<h3 style="margin:18px 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#b7322c">${label}</h3><p style="margin:0;line-height:1.5">${alinea(waarde)}</p>`
    : '');
  const html = `<div style="font-family:Arial,sans-serif;color:#3a3e2c;max-width:560px">
    <h2 style="margin:0 0 4px">${escapeHtml(v.cocktail)}</h2>
    <p style="margin:0 0 8px">Ingestuurd door ${escapeHtml(v.voornaam)} (${escapeHtml(v.email)})</p>
    ${regel('Ingrediënten', v.ingredienten)}
    ${regel('Bereiding', v.bereiding)}
    ${regel('Glas', v.glas)}
    ${regel('Garnering', v.garnering)}
    <p style="margin:24px 0 0;font-size:12px;color:#777">De insturer gaf toestemming om de voornaam bij de cocktail op de website te zetten, en ging akkoord met het privacy statement.</p>
  </div>`;

  const { error } = await new Resend(resendApiKey).emails.send({
    from: `Sappie Limoncello <${fromEmail}>`,
    to: notifyEmail,
    replyTo: v.email,
    subject: `Ingestuurde cocktail: ${v.cocktail} van ${v.voornaam}`,
    html,
  }).catch((e) => ({ error: e }));

  if (error) {
    console.error('send-cocktail: verzenden mislukt', JSON.stringify(error));
    return jsonResponse(502, { error: 'Je cocktail kon niet worden verstuurd. Probeer het later opnieuw.' });
  }
  return jsonResponse(200, { ok: true });
};
