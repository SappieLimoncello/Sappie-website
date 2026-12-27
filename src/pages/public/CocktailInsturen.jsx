import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SiteNav } from '../../components/SiteNav.jsx';
import { SiteFooter } from '../../components/Collectie.jsx';
import { heeftKlaarItem } from '../../lib/collectie';
import { useRandomMark } from '../../hooks/useRandomMark';
import { usePageMeta } from '../../hooks/usePageMeta';
import '../../styles/forms.css';
import '../../styles/collectie.css';

// Losse pagina om een eigen cocktail met Sappie in te sturen. Opmaak zoals
// het contactformulier; versturen via netlify/functions/send-cocktail.js
// (Resend, mail naar Sappie). Nog niet in het menu.

const LEEG = {
  cocktail: '', ingredienten: '', bereiding: '', glas: '', garnering: '',
  voornaam: '', email: '', website: '', toestemmingNaam: false, toestemmingPrivacy: false,
};

function PageHead() {
  const markColor = useRandomMark();
  return (
    <header className="ph ph--statement ph--contact">
      <span className="ph__eyebrow">Cocktail insturen</span>
      <h1 className="ph__title ph__title--big">
        Zelf een cocktail met <span className={`ph__mark ${markColor}`}>Sappie bedacht?</span>
      </h1>
      <p className="ph__body ph__body--medium">
        Stuur je recept in. Vinden we hem lekker, dan zetten we hem op de site, met je voornaam erbij.
        Bijvoorbeeld: de Spritz van Sanne.
      </p>
    </header>
  );
}

function Veld({ id, label, waarde, onChange, verplicht, type = 'text', ph, vol, rijen }) {
  return (
    <label className={`field ${vol ? 'field--full' : ''}`}>
      <span className="field__label">{label}</span>
      {rijen ? (
        <textarea className="field__input field__textarea" rows={rijen} name={id} value={waarde} onChange={onChange} placeholder={ph} required={verplicht} />
      ) : (
        <input className="field__input" type={type} name={id} value={waarde} onChange={onChange} placeholder={ph} required={verplicht} />
      )}
    </label>
  );
}

function InstuurFormulier() {
  const [form, setForm] = useState(LEEG);
  const [status, setStatus] = useState('idle');
  const [fout, setFout] = useState('');

  const wijzig = (e) => {
    const { name, type, checked, value } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  async function verstuur(e) {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setFout('');
    try {
      const res = await fetch('/.netlify/functions/send-cocktail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Er ging iets mis bij het versturen.');
      setStatus('success');
      // Op mobiel stond je onderaan bij de knop: terug naar boven, zodat je het bedankje ziet.
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setStatus('error');
      setFout(err.message || 'Er ging iets mis bij het versturen.');
    }
  }

  if (status === 'success') {
    return (
      <div className="cform cform--contact co-instuur__bedankt" role="status">
        <h2 className="contact__aside-title">Bedankt, {form.voornaam}!</h2>
        <p className="co-tekst">
          We hebben je cocktail ontvangen. We maken hem na en laten het je weten als hij op de site komt.
        </p>
        <div className="co-knoppen co-instuur__knoppen">
          <button type="button" className="co-knop" onClick={() => { setForm(LEEG); setStatus('idle'); }}>Nog een cocktail insturen</button>
          <Link to="/cocktails/" className="co-knop co-knop--rustig">Terug naar de cocktails</Link>
        </div>
      </div>
    );
  }

  const v = (id) => ({ id, waarde: form[id], onChange: wijzig });
  return (
    <form className="cform cform--contact" onSubmit={verstuur}>
      <div className="cform__grid">
        <Veld {...v('cocktail')} label="Naam van je cocktail" ph="Bijvoorbeeld: Zomerse Sappie" verplicht vol />
        <Veld {...v('ingredienten')} label="Ingrediënten" ph={'Eén ingrediënt per regel, met hoeveelheid.\n50 ml Sappie Limoncello\n90 ml prosecco'} verplicht vol rijen={5} />
        <Veld {...v('bereiding')} label="Bereiding" ph="Hoe maak je hem? Schudden, roeren, in welke volgorde?" verplicht vol rijen={4} />
        <Veld {...v('glas')} label="Type glas" ph="Bijvoorbeeld: wijnglas" />
        <Veld {...v('garnering')} label="Garnering" ph="Bijvoorbeeld: schijfje citroen" />
        <Veld {...v('voornaam')} label="Je voornaam" ph="Zoals hij op de site mag komen" verplicht />
        <Veld {...v('email')} label="E-mail" type="email" ph="jij@voorbeeld.nl" verplicht />
        {/* Verborgen veld tegen spam: mensen zien het niet, bots vullen het in. */}
        <label className="co-instuur__honing" aria-hidden="true">
          Website
          <input type="text" name="website" value={form.website} onChange={wijzig} tabIndex={-1} autoComplete="off" />
        </label>
        {/* Knop met de vinkjes direct rechts ernaast (mobiel: vinkjes boven de knop). */}
        <div className="co-instuur__verstuur field--full">
          <button type="submit" className="cform__submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Bezig met versturen…' : 'Verstuur je cocktail'}
          </button>
          <div className="co-instuur__akkoord">
            <label className="consent">
              <input type="checkbox" className="consent__box" name="toestemmingNaam" checked={form.toestemmingNaam} onChange={wijzig} required />
              <span className="consent__text">Mijn voornaam mag bij mijn cocktail op de website komen.</span>
            </label>
            <label className="consent">
              <input type="checkbox" className="consent__box" name="toestemmingPrivacy" checked={form.toestemmingPrivacy} onChange={wijzig} required />
              <span className="consent__text">
                Ik ga akkoord met het gebruik van mijn gegevens volgens het{' '}
                <Link to="/privacy-statement/" className="consent__link">privacy statement</Link>.
              </span>
            </label>
          </div>
        </div>
        {status === 'error' && <p className="field__error co-instuur__fout field--full" role="alert">{fout}</p>}
      </div>
    </form>
  );
}

function HoeWerktHet() {
  return (
    <aside className="contact__aside contact__aside--contact">
      <h2 className="contact__aside-title">Hoe werkt het?</h2>
      <ol className="co-instuur__stappen">
        <li>Je stuurt je recept in.</li>
        <li>Wij maken hem na.</li>
        <li>Lekker? Dan komt hij op de site, met je voornaam erbij.</li>
      </ol>
      <p className="co-instuur__foto">Een foto hoef je niet mee te sturen. Die maken we zelf.</p>
    </aside>
  );
}

export default function CocktailInsturen() {
  usePageMeta({
    title: 'Cocktail insturen | Sappie Limoncello',
    description: 'Zelf een cocktail met Sappie Limoncello bedacht? Stuur je recept in. Vinden we hem lekker, dan komt hij op de site met je voornaam erbij.',
    path: '/cocktail-insturen/',
    // Net als de cocktailpagina's: noindex tot er een cocktail klaar is.
    noindex: !heeftKlaarItem('c'),
  });
  return (
    <>
      <SiteNav />
      <PageHead />
      <div className="contact contact--split contact--tight">
        <div className="contact__form-wrap">
          <InstuurFormulier />
        </div>
        <HoeWerktHet />
      </div>
      <SiteFooter />
    </>
  );
}
