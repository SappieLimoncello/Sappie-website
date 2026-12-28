import React, { createContext, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import '../styles/forms.css';

// Offerteaanvraag voor relatiegeschenken. Een tekstlink (OfferteLink) opent een
// pop-up in dezelfde opmaak als de laatste controle op de bestelpagina: links
// (zand) de aanvraag, rechts (blauw) de gegevens. Versturen gaat via de
// Netlify-functie send-offerte, als mail naar Sappie. Er wordt niets opgeslagen.

const MIN_FLESSEN = 25;

const LEEG = {
  flesmaat: '250ml', aantal: '', label: false, wax: false, stempel: false,
  naam: '', bedrijf: '', email: '', telefoon: '', leverdatum: '', opmerkingen: '',
  privacy: false, website: '',
};

const OfferteContext = createContext(() => {});

export function OfferteProvider({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <OfferteContext.Provider value={() => setOpen(true)}>
      {children}
      {open && <OfferteModal onClose={() => setOpen(false)} />}
    </OfferteContext.Provider>
  );
}

// Link in de lopende tekst die de pop-up opent.
export function OfferteLink({ children }) {
  const openen = useContext(OfferteContext);
  return (
    // Een gewone link (geen knop), zodat de tekst net als lopende tekst over twee regels kan breken.
    <a href="#offerte" role="button" className="wc-link" onClick={(e) => { e.preventDefault(); openen(); }}>
      {children}
    </a>
  );
}

function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
}

function OfferteModal({ onClose }) {
  const [form, setForm] = useState(LEEG);
  const [fouten, setFouten] = useState({});
  const [status, setStatus] = useState('idle');
  const [melding, setMelding] = useState('');
  const [aantalHint, setAantalHint] = useState('');

  useEffect(() => {
    const opToets = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', opToets);
    const oud = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', opToets); document.body.style.overflow = oud; };
  }, [onClose]);

  const wijzig = (e) => {
    const { name, type, checked, value } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    setFouten((f) => ({ ...f, [name]: undefined }));
    if (name === 'aantal') setAantalHint('');
  };

  // Minder dan 25 (of geen heel getal) wordt bij het verlaten van het veld 25.
  const rondAantalAf = () => {
    if (form.aantal === '') return;
    const n = Math.floor(Number(form.aantal));
    if (!(n >= MIN_FLESSEN)) {
      setForm((f) => ({ ...f, aantal: String(MIN_FLESSEN) }));
      setAantalHint(`Het minimum is ${MIN_FLESSEN} flessen, dus we hebben er ${MIN_FLESSEN} van gemaakt.`);
    } else if (String(n) !== form.aantal) {
      setForm((f) => ({ ...f, aantal: String(n) }));
    }
  };

  function controleer() {
    const f = {};
    if (!(Number(form.aantal) >= MIN_FLESSEN)) f.aantal = `Minimaal ${MIN_FLESSEN} flessen.`;
    if (!form.naam.trim()) f.naam = 'Vul je naam in.';
    if (!form.bedrijf.trim()) f.bedrijf = 'Vul je bedrijfsnaam in.';
    if (!isEmail(form.email)) f.email = 'Vul een geldig e-mailadres in.';
    if (!form.privacy) f.privacy = 'Ga akkoord met het privacy statement.';
    setFouten(f);
    return Object.keys(f).length === 0;
  }

  async function verstuur(e) {
    e.preventDefault();
    if (status === 'sending' || status === 'success') return;
    if (!controleer()) return;
    setStatus('sending');
    setMelding('');
    try {
      const res = await fetch('/.netlify/functions/send-offerte', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Er ging iets mis bij het versturen.');
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setMelding(err.message || 'Er ging iets mis bij het versturen.');
    }
  }

  const veld = (name, label, props = {}) => (
    <label className={`field ${props.vol ? 'field--full' : ''}`}>
      <span className="field__label">{label}{props.verplicht ? ' *' : ''}</span>
      {props.textarea ? (
        <textarea name={name} value={form[name]} onChange={wijzig} className="field__input field__textarea" placeholder={props.ph} />
      ) : (
        <input
          name={name} value={form[name]} onChange={wijzig} type={props.type || 'text'}
          className={`field__input ${fouten[name] ? 'field__input--error' : ''}`}
          placeholder={props.ph} autoComplete={props.ac} min={props.min} step={props.min ? 1 : undefined}
          inputMode={props.min ? 'numeric' : undefined} onBlur={props.onBlur}
        />
      )}
      {fouten[name] && <span className="field__error">{fouten[name]}</span>}
      {props.hint && !fouten[name] && <span className="rg-offerte__hint">{props.hint}</span>}
    </label>
  );

  const vinkje = (name, tekst) => (
    <label className="consent">
      <input type="checkbox" className="consent__box" name={name} checked={form[name]} onChange={wijzig} />
      <span className="consent__text">{tekst}</span>
    </label>
  );

  return (
    <div className="reviewmodal" role="dialog" aria-modal="true" aria-label="Offerte aanvragen" onClick={onClose}>
      <form className="reviewmodal__panel rg-offerte" onSubmit={verstuur} onClick={(e) => e.stopPropagation()} noValidate>
        <button type="button" className="reviewmodal__close" onClick={onClose} aria-label="Sluiten">
          <X size={22} />
        </button>

        <div className="reviewmodal__cart">
          <h3 className="reviewmodal__title">Jouw aanvraag</h3>
          <div className="field">
            <span className="field__label">Flesmaat</span>
            <div className="rg-offerte__keuze" role="radiogroup" aria-label="Flesmaat">
              {[['250ml', 'Klein - 250ml'], ['500ml', 'Klassiek - 500ml'], ['mix', 'Een mix']].map(([w, t]) => (
                <label key={w} className={`rg-offerte__optie ${form.flesmaat === w ? 'is-actief' : ''}`}>
                  <input type="radio" name="flesmaat" value={w} checked={form.flesmaat === w} onChange={wijzig} />
                  {t}
                </label>
              ))}
            </div>
          </div>
          {veld('aantal', 'Aantal flessen', { type: 'number', min: MIN_FLESSEN, ph: `Vanaf ${MIN_FLESSEN}`, verplicht: true, onBlur: rondAantalAf, hint: aantalHint })}
          <div className="rg-offerte__vinkjes">
            {vinkje('label', 'Uniek label met ons logo')}
            {vinkje('wax', 'Wax in onze eigen kleur')}
            {vinkje('stempel', 'Ons eigen stempel in de wax')}
          </div>
        </div>

        <div className="reviewmodal__info">
          <h3 className="reviewmodal__info-title">Jouw gegevens</h3>
          <div className="cform__grid">
            {veld('naam', 'Naam', { verplicht: true, ac: 'name' })}
            {veld('bedrijf', 'Bedrijf', { verplicht: true, ac: 'organization' })}
            {veld('email', 'E-mail', { type: 'email', verplicht: true, ac: 'email', ph: 'jij@bedrijf.nl' })}
            {veld('telefoon', 'Telefoon', { type: 'tel', ac: 'tel' })}
            {veld('leverdatum', 'Gewenste leverdatum', { type: 'date', vol: true })}
            {veld('opmerkingen', 'Opmerkingen', { textarea: true, vol: true, ph: 'Bijvoorbeeld de kleur van de wax of waar het cadeau voor is.' })}
          </div>
          {/* Verborgen veld tegen spam: mensen zien het niet, bots vullen het in. */}
          <label className="rg-offerte__honing" aria-hidden="true">
            Website
            <input type="text" name="website" value={form.website} onChange={wijzig} tabIndex={-1} autoComplete="off" />
          </label>
          <div>
            {vinkje('privacy', <>Ik ga akkoord met het{' '}<Link to="/privacy-statement/" target="_blank" rel="noreferrer" className="consent__link">privacy statement</Link>*</>)}
            {fouten.privacy && <span className="field__error">{fouten.privacy}</span>}
          </div>
        </div>

        {/* Desktop: onder de aanvraag (links). Mobiel: helemaal onderaan, na de gegevens. */}
        <div className="rg-offerte__verstuur">
          <button type="submit" className="reviewmodal__confirm" disabled={status === 'sending' || status === 'success'}>
            {status === 'sending' && 'Bezig met versturen…'}
            {status === 'success' && 'Aanvraag verstuurd!'}
            {(status === 'idle' || status === 'error') && 'Offerte aanvragen'}
          </button>
          {Object.values(fouten).some(Boolean) && status !== 'success' && (
            <p className="reviewmodal__feedback reviewmodal__feedback--error">Controleer de rood gemarkeerde velden.</p>
          )}
          {status === 'error' && <p className="reviewmodal__feedback reviewmodal__feedback--error">{melding}</p>}
          {status === 'success' && (
            <p className="reviewmodal__feedback reviewmodal__feedback--success">
              Dank je wel! We hebben je aanvraag ontvangen en nemen binnen twee werkdagen contact met je op.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
