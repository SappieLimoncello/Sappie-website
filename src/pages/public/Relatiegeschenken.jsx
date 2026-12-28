import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Instagram, Pause, Play } from 'lucide-react';
import { SiteNav } from '../../components/SiteNav.jsx';
import { useRandomMark } from '../../hooks/useRandomMark';
import '../../styles/welkom.css';
import '../../styles/productie.css';
import '../../styles/relatiegeschenken.css';
import { usePageMeta } from '../../hooks/usePageMeta';
import { OfferteProvider, OfferteLink } from '../../components/OfferteAanvraag.jsx';

// Pagina over Sappie als relatiegeschenk of kerstcadeau. In het menu onder
// Verkooppunten (SiteNav). Zelfde opbouw als de productie- en IWSC-pagina:
// paginakop (.ph) en daaronder afwisselend foto en tekst (.prodtl/.tlstep).
// Structured data: het Organization-blok uit index.html, de WebPage uit
// usePageMeta en hieronder een VideoObject voor de wax-video.


function PageHead() {
  const markColor = useRandomMark();
  return (
    <header className="ph ph--statement">
      <span className="ph__eyebrow">Relatiegeschenken</span>
      <h1 className="ph__title ph__title--big">
        <span className={`ph__mark ${markColor}`}>Relatiegeschenk</span> of kerstcadeau?
      </h1>
      <p className="ph__body ph__body--medium">
        Op zoek naar een cadeau voor klanten, relaties of je team? Geef Sappie: onze
        klassieke limoncello, met jullie logo en het onze samen op de fles.
      </p>
    </header>
  );
}

// Polaroid met een grijs vlak tot de echte foto er is. staand: 9:16, voor een
// Instagram-video (reel).
function FotoPlaceholder({ tekst, kleur, richting, staand }) {
  return (
    <figure className={`wc-story__photo wc-story__photo--polaroid wc-story__photo--${kleur} prodpolaroid prodpolaroid--${richting} ${staand ? 'prodpolaroid--staand' : ''}`}>
      <div className="prodpolaroid__placeholder">
        <span className="prodpolaroid__label">{tekst}</span>
      </div>
      <figcaption className="wc-story__cap"></figcaption>
    </figure>
  );
}

// Staande polaroid (9:16) met een foto of een video. De video werkt zoals op de
// productiepagina: stilstaand beeld met een afspeelknop, en hij laadt pas na een
// tik (preload="none"). Altijd zonder geluid (muted), ook als er een geluidsspoor
// in het bestand zou zitten.
function StaandePolaroid({ item }) {
  const videoRef = useRef(null);
  const [speelt, setSpeelt] = useState(false);
  return (
    <figure className={`wc-story__photo wc-story__photo--polaroid wc-story__photo--${item.kleur} prodpolaroid prodpolaroid--${item.richting} prodpolaroid--staand`}>
      {item.video ? (
        <div className="prodpolaroid__videowrap">
          <video
            ref={videoRef}
            className="wc-story__img"
            poster={item.poster}
            preload="none"
            muted
            playsInline
            aria-label={item.alt}
            onPlay={() => setSpeelt(true)}
            onPause={() => setSpeelt(false)}
            onEnded={() => setSpeelt(false)}
            onClick={() => (videoRef.current?.paused ? videoRef.current?.play() : videoRef.current?.pause())}
          >
            <source src={item.video} type="video/mp4" />
          </video>
          {!speelt && (
            <button type="button" className="prodpolaroid__play" onClick={() => videoRef.current?.play()} aria-label="Video afspelen">
              <Play size={26} fill="currentColor" />
            </button>
          )}
          {speelt && (
            <div className="prodpolaroid__pause" aria-hidden="true">
              <Pause size={26} fill="currentColor" />
            </div>
          )}
        </div>
      ) : (
        <picture style={{ display: 'contents' }}>
          {item.webp && <source type="image/webp" srcSet={item.webp} />}
          <img src={item.src} alt={item.alt} className="wc-story__img" />
        </picture>
      )}
      <figcaption className={`wc-story__cap ${item.inhoud ? 'prodpolaroid__inhoud' : ''}`}>{item.inhoud}</figcaption>
    </figure>
  );
}

// Polaroid met één of meer foto's. Pijltjes en bolletjes verschijnen pas
// bij meer dan één foto.
function FotoSlider({ fotos, kleur, richting }) {
  const [i, setI] = useState(0);
  const n = fotos.length;
  const ga = (stap) => setI((x) => Math.min(n - 1, Math.max(0, x + stap)));
  return (
    <figure className={`wc-story__photo wc-story__photo--polaroid wc-story__photo--${kleur} prodpolaroid prodpolaroid--${richting} rg-slider`}>
      <div className="rg-slider__venster">
        <picture style={{ display: 'contents' }}>
          {fotos[i].webp && <source type="image/webp" srcSet={fotos[i].webp} />}
          <img src={fotos[i].src} alt={fotos[i].alt} className="wc-story__img" />
        </picture>
        {/* Alleen een pijltje tonen als je die kant op kunt. */}
        {i > 0 && (
          <button type="button" className="rg-slider__knop rg-slider__knop--vorige" onClick={() => ga(-1)} aria-label="Vorige foto">
            <ChevronLeft size={18} strokeWidth={3} />
          </button>
        )}
        {i < n - 1 && (
          <button type="button" className="rg-slider__knop rg-slider__knop--volgende" onClick={() => ga(1)} aria-label="Volgende foto">
            <ChevronRight size={18} strokeWidth={3} />
          </button>
        )}
      </div>
      <figcaption className="wc-story__cap rg-slider__bolletjes">
        {n > 1 && fotos.map((f, j) => (
          <button
            key={f.src}
            type="button"
            className={`rg-slider__bolletje ${j === i ? 'is-actief' : ''}`}
            onClick={() => setI(j)}
            aria-label={`Foto ${j + 1} van ${n}`}
            aria-current={j === i}
          />
        ))}
      </figcaption>
    </figure>
  );
}

const BLOKKEN = [
  {
    id: 'twee-manieren', num: '01', accent: 'sappie-sage', dark: true,
    titel: 'Twee keuzes',
    // Twee staande polaroids (2:3) naast elkaar: de twee flesmaten, met de inhoud
    // midden in de onderrand van de polaroid.
    duo: [
      {
        kleur: 'geel', richting: 'links', inhoud: 'Klein Sappie - 250ml',
        src: '/images/sappie-limoncello-fles-250-ml.jpg', webp: '/images/sappie-limoncello-fles-250-ml.webp',
        alt: 'Hand met een fles Sappie limoncello van 250 ml voor een kleurrijke muur, als relatiegeschenk',
      },
      {
        kleur: 'sage', richting: 'rechts', inhoud: 'Klassiek Sappie - 500ml',
        src: '/images/sappie-limoncello-fles-500-ml.jpg', webp: '/images/sappie-limoncello-fles-500-ml.webp',
        alt: 'Hand met een fles Sappie limoncello van 500 ml met een uniek label voor het bedrijf Oranje Uil, voor een tafel vol flessen met oranje wax',
      },
    ],
    duoLaag: true,
    tekst: [
      <>Geef Sappie zoals hij is, in een fles van 250 of 500 ml. Als ondernemer <Link to="/bestellen/" className="wc-link">bestel je die direct</Link>. Of kies voor een uniek cadeau: een label met jullie logo, en als je wilt ook de wax in jullie kleur of met jullie stempel.</>,
      <>Dat kan vanaf 25 flessen, wil je weten wat dat kost? Dan kun je <OfferteLink>vrijblijvend een offerte aanvragen</OfferteLink>, en hoor je binnen twee werkdagen van ons.</>,
    ],
  },
  {
    id: 'uniek-label', num: '02', accent: 'lucht-blauw', dark: false,
    titel: 'Een uniek label',
    fotos: [
      // Voorbeeld van een uniek label. Meer voorbeelden later: dan verschijnen de pijltjes vanzelf.
      { src: '/images/sappie-limoncello-uniek-label.jpg', webp: '/images/sappie-limoncello-uniek-label.webp', alt: 'Drie flessen Sappie limoncello met een uniek label voor het bedrijf Oranje Uil en oranje wax, op een bijzettafel' },
    ],
    tekst: [
      <>Een uniek label is ons eigen Sappie-label, aangevuld met jullie logo. Zo staan ons logo en dat van jullie samen op de fles.</>,
      <>Jullie leveren alleen het logo aan, het liefst als vectorbestand of pdf. Het ontwerp maken we zelf, en dat sturen we eerst ter goedkeuring.</>,
    ],
  },
  {
    id: 'nog-unieker', num: '03', accent: 'sappie-sage', dark: true,
    titel: 'Wax en stempel',
    // Twee staande polaroids (9:16) naast elkaar: links een foto, rechts een video.
    duo: [
      {
        kleur: 'sage', richting: 'links',
        src: '/images/sappie-limoncello-waxdop-stempel.jpg', webp: '/images/sappie-limoncello-waxdop-stempel.webp',
        alt: 'Hand met een fles Sappie limoncello, met bovenop een witte waxdop met het Sappie-stempel',
      },
      {
        kleur: 'geel', richting: 'rechts',
        video: '/videos/sappie-limoncello-wax-video.mp4', poster: '/images/sappie-limoncello-wax-video-poster.jpg',
        alt: 'Video: flessen Sappie limoncello krijgen een waxdop met stempel',
      },
    ],
    tekst: [
      <>Op aanvraag maken we de wax in jullie kleur, of zetten we jullie eigen stempel in de wax. Wat het kost, hangt af van het aantal en jullie wensen.</>,
      <><OfferteLink>Vraag een vrijblijvende offerte aan</OfferteLink>, dan krijg je een prijs op maat.</>,
    ],
  },
];

// Exact dezelfde opbouw als de tijdlijn op de productiepagina: tekst links en
// foto rechts, daarna om en om; zelfde polaroidkleuren en kanteling.
const POLAROID = [
  { kleur: 'geel', richting: 'links' },
  { kleur: 'blauw', richting: 'rechts' },
  { kleur: 'sage', richting: 'links' },
];

function Blokken() {
  return (
    <ol className="prodtl prodtl--zigzag">
      {BLOKKEN.map((b, i) => (
        <li
          key={b.id}
          className={`tlstep tlstep--bare ${b.dark ? 'is-dark' : ''} ${i % 2 ? 'is-odd' : 'is-even'}`}
          style={{ '--acc': `var(--${b.accent})` }}
        >
          <div className="tlstep__marker">
            <span className="tlstep__num">{b.num}</span>
          </div>
          <div className="tlstep__card">
            <div className="tlstep__textcol">
              <div className="tlstep__head">
                <span className="tlstep__headnum">{b.num}</span>
                <div className="tlstep__headtext">
                  <h2 className="tlstep__title">{b.titel}</h2>
                </div>
              </div>
              <div className="tlstep__body">
                {b.tekst.map((p, j) => <p key={j} className="tlstep__p">{p}</p>)}
              </div>
            </div>
            <div className="tlstep__media">
              {b.duo ? (
                <div className={`rg-duo ${b.duoLaag ? 'rg-duo--laag' : ''}`}>
                  {b.duo.map((d) => <StaandePolaroid key={d.src || d.video} item={d} />)}
                </div>
              ) : b.fotos
                ? <FotoSlider fotos={b.fotos} {...POLAROID[i]} />
                : <FotoPlaceholder tekst={b.foto.tekst} staand={b.foto.staand} {...POLAROID[i]} />}
            </div>
          </div>
        </li>
      ))}
    </ol>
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

const SITE = 'https://www.sappie-limoncello.nl';
const VIDEO_LD = {
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: 'Flessen Sappie limoncello krijgen een waxdop met stempel',
  description: 'Zo krijgen flessen Sappie limoncello met de hand een waxdop met stempel, zoals bij een relatiegeschenk of kerstcadeau.',
  thumbnailUrl: SITE + '/images/sappie-limoncello-wax-video-poster.jpg',
  contentUrl: SITE + '/videos/sappie-limoncello-wax-video.mp4',
  uploadDate: '2026-12-28',
  duration: 'PT13S',
};

export default function Relatiegeschenken() {
  usePageMeta({
    title: 'Limoncello als relatiegeschenk en kerstcadeau | Sappie Utrecht',
    description: 'Geef Sappie limoncello uit Utrecht als relatiegeschenk of kerstcadeau, met jullie logo en het onze samen op de fles.',
    path: '/relatiegeschenken/',
  });
  return (
    <OfferteProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(VIDEO_LD) }} />
      <SiteNav />
      <PageHead />
      <Blokken />
      <SiteFooter />
    </OfferteProvider>
  );
}
