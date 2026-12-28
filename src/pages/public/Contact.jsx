import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import { SiteNav } from '../../components/SiteNav.jsx';
import { useRandomMark } from '../../hooks/useRandomMark';
import '../../styles/forms.css';
import { usePageMeta } from '../../hooks/usePageMeta';

const CONTACT = {
  email: 'info@sappie-limoncello.nl',
  contacts: [
    { name: 'Jesse', tel: '06 57 96 67 18' },
    { name: 'Oscar', tel: '06 19 36 54 16' },
  ],
};

const FIELDS = [
  { id: 'naam', label: 'Naam', type: 'text', ph: 'Je naam' },
  { id: 'email', label: 'E-mail', type: 'email', ph: 'jij@voorbeeld.nl' },
  { id: 'onderwerp', label: 'Onderwerp', type: 'text', ph: 'Waar gaat het over?' },
];

function PageHead() {
  const markColor = useRandomMark();
  return (
    <header className="ph ph--statement ph--contact">
      <span className="ph__eyebrow">Contact</span>
      <h1 className="ph__title ph__title--big">
        Welke vraag heb je aan <span className={`ph__mark ${markColor}`}>Jesse &amp; Oscar?</span>
      </h1>
      <p className="ph__body ph__body--medium">
        Een vraag over een bestelling, een samenwerking of gewoon een goed idee?
        We lezen alles zelf en reageren meestal binnen drie werkdagen.
      </p>
    </header>
  );
}

function ContactForm() {
  return (
    <form className="cform cform--contact" onSubmit={(e) => e.preventDefault()}>
      <div className="cform__grid">
        {FIELDS.map((f) => (
          <label key={f.id} className={`field ${f.id === 'onderwerp' ? 'field--full' : ''}`}>
            <span className="field__label">{f.label}</span>
            <input className="field__input" type={f.type} placeholder={f.ph} />
          </label>
        ))}
        <label className="field field--full">
          <span className="field__label">Bericht</span>
          <textarea className="field__input field__textarea" rows="5" placeholder="Je vraag of bericht..."></textarea>
        </label>
        <label className="consent field--full">
          <input type="checkbox" className="consent__box" />
          <span className="consent__text">Ik ga akkoord met het gebruik van mijn persoonsgegevens volgens de algemene voorwaarden.</span>
        </label>
      </div>
      <button type="submit" className="cform__submit">Verstuur bericht</button>
      <p className="cform__note">We gebruiken je gegevens alleen om te reageren.</p>
    </form>
  );
}

function ContactInfo() {
  return (
    <div className="cinfo cinfo--panel">
      <div className="cinfo__block">
        <p className="cinfo__label">Mail</p>
        <a href={`mailto:${CONTACT.email}`} className="cinfo__link">{CONTACT.email}</a>
      </div>
      <div className="cinfo__block">
        <p className="cinfo__label">Bel</p>
        {CONTACT.contacts.map((c) => (
          <a key={c.name} href={`tel:${c.tel.replace(/\s/g, '')}`} className="cinfo__link cinfo__tel">
            <span className="cinfo__tel-name">{c.name}</span>{c.tel}
          </a>
        ))}
      </div>
      <div className="cinfo__block">
        <p className="cinfo__label">Snel regelen</p>
        <Link to="/bestellen/" className="cinfo__link">Bestelformulier</Link>
      </div>
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="foot foot--home">
      <div className="foot__in">
        <div className="foot__brand">
          <p className="foot__word">Sappie Limoncello<span className="drop">.</span></p>
          <p className="foot__text foot__kvk">KVK 98649167<br className="foot__kvk-break" /><span className="foot__dot"> &bull; </span>BTW NL868584344B01</p>
          <div className="foot__legal">
            <Link to="/algemene-voorwaarden/" className="foot__legal-link">Algemene voorwaarden</Link>
            <span className="foot__legal-sep">&bull;</span>
            <Link to="/privacy-statement/" className="foot__legal-link">Privacy statement</Link>
          </div>
        </div>
        <div className="foot__col foot__col--contact">
          <p className="foot__col-title">Contact</p>
          <a href="mailto:info@sappie-limoncello.nl" className="foot__link">info@sappie-limoncello.nl</a>
          <a href="tel:+31657966718" className="foot__link foot__tel"><span className="foot__tel-name">Jesse</span>06 57 96 67 18</a>
          <a href="tel:+31619365416" className="foot__link foot__tel"><span className="foot__tel-name">Oscar</span>06 19 36 54 16</a>
        </div>
        <div className="foot__col foot__col--menu">
          <p className="foot__col-title">Menu</p>
          <Link to="/" className="foot__link">Home</Link>
          <Link to="/productie/" className="foot__link">Productie</Link>
          <Link to="/winkels-en-restaurants/" className="foot__link">Verkooppunten</Link>
          <Link to="/relatiegeschenken/" className="foot__link">Relatiegeschenken</Link>
          <Link to="/cocktails/" className="foot__link">Cocktails</Link>
          <Link to="/reviews/" className="foot__link">Reviews</Link>
          <Link to="/contact/" className="foot__link">Contact</Link>
        </div>
        <div className="foot__col foot__col--social">
          <div className="foot__social-wrap">
            <p className="foot__col-title">Volg ons</p>
            <a
              href="https://www.instagram.com/sappie_limoncello/"
              className="foot__social"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={44} strokeWidth={1.75} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Contact() {
  usePageMeta({
    title: 'Contact | Sappie Limoncello',
    description: 'Heb je een vraag over een bestelling of wil je samenwerken met Sappie Limoncello, dan kun je hier contact opnemen met Oscar en Jesse.',
    path: '/contact/',
  });
  return (
    <>
      <SiteNav />
      <PageHead />
      <div className="contact contact--split contact--tight">
        <div className="contact__form-wrap">
          <ContactForm />
        </div>
        <aside className="contact__aside contact__aside--contact">
          <h2 className="contact__aside-title">Liever direct contact?</h2>
          <ContactInfo />
        </aside>
      </div>
      <SiteFooter />
    </>
  );
}
