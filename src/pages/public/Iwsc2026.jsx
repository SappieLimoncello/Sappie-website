import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import { SiteNav } from '../../components/SiteNav.jsx';
import { useRandomMark } from '../../hooks/useRandomMark';
import waxstempel from '../../assets/badges/sappie-limoncello-waxstempel.png';
import { Foto } from '../../components/Foto.jsx';
import { FOTOS } from '../../lib/fotos';
import '../../styles/reviews.css';
import '../../styles/welkom.css';
import '../../styles/productie.css';
import '../../styles/homepage.css';
import '../../styles/iwsc.css';
import { usePageMeta } from '../../hooks/usePageMeta';

// Pagina over de IWSC 2026-score van Sappie. Bewust niet in het hoofdmenu
// (SiteNav). Bouwstenen hergebruikt van de rest van de site: paginakop
// (.ph), tekst-en-polaroidindeling van de productiepagina (.prodtl/.tlstep,
// productie.css) en gekleurde blokken (.stack/.panel).


const IWSC_UITSLAG = 'https://www.iwsc.net/results/detail/173259/limoncello';

function PageHead() {
  const markColor = useRandomMark();
  return (
    <header className="ph ph--statement">
      <span className="ph__eyebrow">IWSC 2026</span>
      <h1 className="ph__title ph__title--big"><span className={`ph__mark ${markColor}`}>93 punten</span> voor Sappie!</h1>
      <p className="ph__body ph__body--medium">
        In 2026 deed Sappie mee aan de International Wine &amp; Spirit Competition. De jury
        gaf ons 93 van de 100 punten. Hieronder lees je wat de IWSC is en wat deze score
        voor ons betekent.
      </p>
    </header>
  );
}

function StoryPhoto() {
  return (
    <figure className="wc-story__photo wc-story__photo--polaroid wc-story__photo--donkergroen prodpolaroid prodpolaroid--rechts prodpolaroid--foto">
      <img src={waxstempel} alt="" className="wc-story__badge wc-story__badge--rechts" />
      {/* Dezelfde productfoto als op de bestelpagina. */}
      <Foto foto={FOTOS.fles} sizes="(max-width: 760px) 100vw, 600px" alt="Klassieke fles Sappie limoncello met citroenen tussen groene planten" className="wc-story__img" />
      <figcaption className="wc-story__cap"></figcaption>
    </figure>
  );
}

// Zelfde opbouw als een stap op de productiepagina: tekst links, polaroid
// rechts (op mobiel de foto boven de tekst).
function WatIsDeIwsc() {
  return (
    <ol className="prodtl prodtl--zigzag">
      <li className="tlstep tlstep--bare is-even">
        <div className="tlstep__card">
          <div className="tlstep__textcol">
            <div className="tlstep__body">
              <p className="tlstep__p">
                De IWSC (International Wine &amp; Spirit Competition) is een van de bekendste
                internationale wedstrijden voor wijn en gedistilleerd, elk jaar sturen makers uit
                de hele wereld hun dranken in.
              </p>
              <p className="tlstep__p">
                Een jury van vakmensen proeft alle dranken blind. Ze weten dus niet van welk merk
                een glas is, daarna krijgt elke drank een score van maximaal 100 punten.
              </p>
              {/* Letterlijke tasting note van de IWSC-jury, bewust in het Engels. */}
              <p className="tlstep__p">
                In 2026 werd ons Sappie geproefd door een vakjury, die gaf ons deze tasting
                note: <em>&ldquo;Bright citronella and lemon zest aromas that lead to a tangy, rounded
                citrus palate. The balanced sweet and sour notes give way to a crisp, slightly bitter
                finish with subtle vegetal hints.&rdquo;</em>
              </p>
              <p className="tlstep__p">
                De volledige uitslag staat
                op <a href={IWSC_UITSLAG} target="_blank" rel="noreferrer" className="wc-link">de website van de IWSC</a>.
              </p>
            </div>
          </div>
          <div className="tlstep__media">
            <StoryPhoto />
          </div>
        </div>
      </li>
    </ol>
  );
}

// Tussenkop boven de vier blokken, zelfde opbouw als op de welkomstpagina.
// "trots" altijd rood met witte tekst, net als "Utereg" op de homepage (.hl-red).
function Tussenkop() {
  return (
    <header className="ph ph--statement ph--welkom">
      <h2 className="ph__title ph__title--big">Een score om <span className="hl-red">trots</span> op te zijn.</h2>
      <p className="ph__body ph__body--medium">
        Met 93 van de 100 punten hoort ons Sappie bij de beste limoncello&rsquo;s van Europa.
        Hieronder lees je in vier punten wat deze score voor ons betekent.
      </p>
    </header>
  );
}

const BLOKKEN = [
  { nr: '01', titel: 'Zilveren medaille', variant: 'sage', tekst: 'Met 93 punten kreeg ons Sappie een zilveren medaille van de IWSC. Daar zijn we enorm trots op, en het motiveert ons om elke fles net zo goed te blijven maken!' },
  { nr: '02', titel: 'Beste van Utrecht', variant: 'blauw', tekst: 'Geen limoncello uit Utrecht en omstreken scoorde hoger. Daar zijn we als Uteregse makers extra trots op.' },
  { nr: '03', titel: 'Vijfde van Europa', variant: 'olijf', tekst: 'Van alle limoncello’s bij de IWSC 2026 scoorden er maar vier hoger dan Sappie. Daarmee lieten we ook een flink aantal Italiaanse limoncello’s achter ons.' },
  { nr: '04', titel: 'Wat betekent dat?', variant: 'geel', tekst: <>Dat ons Sappie ook buiten Utrecht in de smaak valt. Proef het zelf: bestel direct als ondernemer, of vind een <Link to="/winkels-en-restaurants/">verkooppunt</Link> bij jou in de buurt.</> },
];

function Score() {
  return (
    <div className="stack iwsc-blokken">
      {BLOKKEN.map((b) => (
        <div key={b.nr} className={`panel panel--${b.variant}`}>
          <span className="panel__num">{b.nr}</span>
          <h3 className="panel__title">{b.titel}</h3>
          <div className="panel__body panel__body--wide">
            <p className="panel__text">{b.tekst}</p>
          </div>
        </div>
      ))}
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

export default function Iwsc2026() {
  // TIJDELIJK: titel en omschrijving worden later definitief gemaakt.
  usePageMeta({
    title: 'IWSC 2026 | Sappie Limoncello',
    description: 'Sappie limoncello behaalde 93/100 punten bij de International Wine & Spirit Competition 2026.',
    path: '/iwsc-2026/',
  });
  return (
    <>
      <SiteNav />
      <PageHead />
      <WatIsDeIwsc />
      <Tussenkop />
      <Score />
      <SiteFooter />
    </>
  );
}
