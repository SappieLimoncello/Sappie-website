import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import { SiteNav } from '../../components/SiteNav.jsx';
import { useRandomMark } from '../../hooks/useRandomMark';
import { usePageMeta } from '../../hooks/usePageMeta';
import '../../styles/notfound.css';

// Getoond voor elk adres dat niet bestaat. Netlify serveert de geprerenderde
// versie (dist/404.html) met status 404, zie public/_redirects.
function PageHead() {
  const markColor = useRandomMark();
  return (
    <header className="ph ph--statement">
      <span className="ph__eyebrow">Fout 404</span>
      <h1 className="ph__title ph__title--big">Pagina <span className={`ph__mark ${markColor}`}>niet gevonden</span></h1>
      <p className="ph__body ph__body--medium">
        De pagina die je zoekt, bestaat niet meer. Misschien zoek je een van de volgende pagina&apos;s.
      </p>
      <div className="nf__links">
        <Link to="/" className="nf__btn nf__btn--primary">Naar de homepage</Link>
        <Link to="/bestellen/" className="nf__btn">Bestellen</Link>
        <Link to="/contact/" className="nf__btn">Contact</Link>
      </div>
    </header>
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

export default function NotFound() {
  usePageMeta({
    title: 'Pagina niet gevonden | Sappie Limoncello',
    description: 'Deze pagina bestaat niet. Ga terug naar de homepage van Sappie Limoncello.',
    noindex: true,
  });
  return (
    <>
      <SiteNav />
      <PageHead />
      <SiteFooter />
    </>
  );
}
