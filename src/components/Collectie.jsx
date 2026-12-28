import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import {
  SOORTEN, itemUrl, vindItem, useSelectie, voegToe, verwijder, aantalIn, deelLink,
} from '../lib/collectie';
import { OG } from '../lib/fotos';
import '../styles/welkom.css';
import '../styles/reviews.css';
import '../styles/collectie.css';

const SITE_URL = 'https://www.sappie-limoncello.nl';

// ------------------------------------------------------------ iconen
// Gevuld, één kleur (currentColor), rechte hoeken.
export function IconKruis({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M4 7 7 4l5 5 5-5 3 3-5 5 5 5-3 3-5-5-5 5-3-3 5-5z" />
    </svg>
  );
}
export function IconVink({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="m2 12 3-3 4 4 10-10 3 3L9 19z" />
    </svg>
  );
}
export function IconTerug({ size = 18 }) {
  // Pijl die terugdraait (undo).
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M9 3 2 9l7 6v-4h5a4 4 0 0 1 0 8H8v4h6a8 8 0 0 0 0-16H9z" />
    </svg>
  );
}

export function IconPlus({ size = 14 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" />
    </svg>
  );
}

// ------------------------------------------------------------ beeld
// Placeholder in de juiste verhouding, zolang er geen echte foto is.
// bronLink: bronvermelding als link (alleen waar dat de swipe niet stoort).
export function FotoVak({ item, verhouding = '4x3', bronLink = false }) {
  const foto = item.foto;
  if (foto && foto[verhouding]) {
    // WebP met de JPG als terugval; naast elke .jpg staat een .webp met dezelfde naam.
    const src = foto[verhouding];
    return (
      <div className="co-foto__vak">
        <picture style={{ display: 'contents' }}>
          {src.endsWith('.jpg') && <source type="image/webp" srcSet={src.replace(/\.jpg$/, '.webp')} />}
          <img src={src} alt={foto.alt || item.naam} className={`wc-story__img co-foto co-foto--${verhouding}`} decoding="async" />
        </picture>
        <FotoBron item={item} link={bronLink} />
      </div>
    );
  }
  return (
    <div className={`co-foto co-foto--${verhouding} co-foto--leeg`} role="img" aria-label={`Foto van ${item.naam} volgt`}>
      <span className="co-foto__label">[Placeholder] Foto</span>
    </div>
  );
}

// Bronvermelding rechtsonder op de foto, zolang een stockfoto tijdelijk is.
// fotoBron.kleur: 'wit' of 'donker', gekozen op wat leesbaar is op die foto.
function FotoBron({ item, link = false }) {
  const bron = item.fotoBron;
  if (!bron) return null;
  const tekst = `Tijdelijke foto · ${bron.site}`;
  const cls = `co-fotobron co-fotobron--${bron.kleur || 'wit'}`;
  return link
    ? <a className={cls} href={bron.url} target="_blank" rel="noopener noreferrer">{tekst}</a>
    : <span className={cls}>{tekst}</span>;
}

export const POLAROID_KLEUREN =['geel', 'blauw', 'sage', 'donkergroen'];

export function Label({ children, soort = '' }) {
  return <span className={`co-label ${soort ? `co-label--${soort}` : ''}`}>{children}</span>;
}

// Labels die bij een item horen: Bevat alcohol (recepten). Mocktails krijgen
// geen 0,0-label: dat is vanzelfsprekend. (Een "Concept"-label
// tonen we niet; concepten blijven wel noindex en uit de sitemap.)
export function ItemLabels({ soort, item }) {
  return (
    <>
      {import.meta.env.DEV && item.alleenLokaal && <Label soort="blok co-label--lokaal">Alleen lokaal</Label>}
      {soort === 'r' && (item.bevatAlcohol
        ? <Label soort="blok co-label--alcohol">Bevat alcohol</Label>
        : <Label soort="blok co-label--geen-alcohol">Bevat geen alcohol</Label>)}
    </>
  );
}

// ------------------------------------------------------------ knoppen
// Visuele aanwijzing bij toevoegen: een kopie van de aangeklikte knop vliegt naar
// de selectieknop. Die knop wipt daarna op (zie SelectieKnop). Bij minder beweging
// geen vlucht, alleen de kleurflits op de knop.
// Selectieknop wipt kort op en licht iets op: de kaart is binnen.
// Bij minder beweging alleen het oplichten.
export function tikSelectie() {
  const el = document.querySelector('.co-selectieknop');
  if (!el) return;
  const licht = { filter: 'brightness(1.15)' };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.animate([{}, { ...licht, offset: 0.3 }, {}], { duration: 600, easing: 'ease-out' });
    return;
  }
  // Op mobiel is de knop een balk over de hele breedte: daar minder groot.
  const groot = window.matchMedia('(max-width: 759px)').matches ? 1.04 : 1.15;
  el.animate([
    { transform: 'scale(1)' },
    { transform: `scale(${groot})`, ...licht, offset: 0.35 },
    { transform: 'scale(1)' },
  ], { duration: 600, easing: 'ease-out' });
}

export function vliegNaarSelectie(vanEl) {
  if (typeof window === 'undefined' || !vanEl) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    requestAnimationFrame(tikSelectie);
    return;
  }
  const van = vanEl.getBoundingClientRect();
  const cs = getComputedStyle(vanEl);
  // Kopie met de uiterlijke stijl van het origineel (kleur hangt soms van de context af).
  const kopie = document.createElement('div');
  kopie.className = 'co-vlieg';
  kopie.setAttribute('aria-hidden', 'true');
  kopie.textContent = vanEl.textContent;
  for (const k of ['backgroundColor', 'color', 'fontFamily', 'fontWeight', 'fontSize', 'letterSpacing', 'textTransform', 'padding']) {
    kopie.style[k] = cs[k];
  }
  // Wacht een frame: bij de eerste toevoeging verschijnt de selectieknop pas net.
  requestAnimationFrame(() => {
    const doelEl = document.querySelector('.co-selectieknop');
    if (!doelEl) return;
    const doel = doelEl.getBoundingClientRect();
    const x0 = van.left + van.width / 2, y0 = van.top + van.height / 2;
    const x1 = doel.left + Math.min(doel.width / 2, 100), y1 = doel.top + doel.height / 2;
    kopie.style.left = `${x0}px`;
    kopie.style.top = `${y0}px`;
    kopie.style.width = `${van.width}px`;
    kopie.style.height = `${van.height}px`;
    document.body.appendChild(kopie);
    const dx = x1 - x0, dy = y1 - y0;
    const anim = kopie.animate([
      { transform: 'translate(-50%, -50%) scale(1)' },
      { transform: 'translate(-50%, -50%) scale(1.1)', offset: 0.12 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 100}px)) scale(0.9)`, offset: 0.55 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.45)` },
    ], { duration: 900, easing: 'cubic-bezier(.45,.05,.55,.95)' });
    anim.onfinish = () => { kopie.remove(); tikSelectie(); };
    anim.oncancel = () => kopie.remove();
  });
}

export function ToevoegKnop({ soort, slug, klein = false, tekst = 'Voeg toe aan selectie' }) {
  const sel = useSelectie();
  const erin = sel[soort].includes(slug);
  return (
    <button
      type="button"
      className={`co-knop ${klein ? 'co-knop--klein' : ''} ${erin ? 'is-erin' : ''}`}
      onClick={(e) => {
        if (erin) return verwijder(soort, slug);
        voegToe(soort, slug);
        vliegNaarSelectie(e.currentTarget);
      }}
      aria-pressed={erin}
    >
      {erin ? <><IconVink size={klein ? 12 : 14} /> In selectie</> : <>{klein && <IconPlus size={12} />}{tekst}</>}
    </button>
  );
}

// Schakelaar Cocktails / Mocktails: twee echte pagina's met een eigen URL.
export function DrankSchakelaar() {
  return (
    <nav className="co-tabs" aria-label="Cocktails of mocktails">
      <NavLink to="/cocktails/" className={({ isActive }) => `co-tab ${isActive ? 'is-actief' : ''}`}>Cocktails</NavLink>
      <NavLink to="/mocktails/" className={({ isActive }) => `co-tab co-tab--nul ${isActive ? 'is-actief' : ''}`}>Mocktails</NavLink>
    </nav>
  );
}

// ------------------------------------------------------------ raster
// Polaroids in een raster (recepten, selectie). Geen swipe.
export function PolaroidRaster({ items }) {
  return (
    <ul className="co-raster">
      {items.map(([soort, item], i) => (
        <li key={`${soort}-${item.slug}`} className="co-raster__item">
          <figure className={`wc-story__photo wc-story__photo--polaroid ${soort === 'm' ? 'wc-story__photo--lichtblauw' : `wc-story__photo--${POLAROID_KLEUREN[i % 4]}`} co-polaroid`}>
            <Link to={itemUrl(soort, item.slug)} className="co-polaroid__link">
              <FotoVak item={item} />
              <figcaption className="wc-story__cap co-polaroid__cap">{item.naam}</figcaption>
            </Link>
            <div className="co-polaroid__labels"><ItemLabels soort={soort} item={item} /></div>
          </figure>
          <div className="co-raster__knop"><ToevoegKnop soort={soort} slug={item.slug} klein tekst="Selectie" /></div>
        </li>
      ))}
    </ul>
  );
}

// ------------------------------------------------------------ selectie
function Melding({ tekst, onKlaar }) {
  useEffect(() => {
    const t = setTimeout(onKlaar, 2200);
    return () => clearTimeout(t);
  }, [onKlaar]);
  return <div className="co-melding" role="status">{tekst}</div>;
}

// WhatsApp-icoon: spraakwolk met telefoonhoorn.
function IconWhatsApp({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path fill="currentColor" d="M9.2 7.5c-.3-.6-.6-.6-.9-.6h-.7c-.3 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.3 3.6 1.5 3.9c.2.2 2.6 4.1 6.4 5.6 3.2 1.2 3.8 1 4.5.9.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.6.2-1.8-.1-.2-.3-.3-.7-.5l-2.3-1.1c-.3-.1-.6-.2-.8.2-.2.4-.9 1.1-1.1 1.4-.2.2-.4.3-.8.1-.4-.2-1.5-.6-2.9-1.8-1.1-1-1.8-2.1-2-2.5-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.6.1-.3.1-.5 0-.7L9.2 7.5z" transform="translate(12 12) scale(0.68) translate(-12.88 -13.94)" />
    </svg>
  );
}

function SelectiePaneel({ sel, onSluit }) {
  const [melding, setMelding] = useState(null);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onSluit(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSluit]);

  const groepen = [
    ['Drinken', ['c', 'm']],
    ['Eten', ['r']],
  ];

  // Kopieert de deellink (de knop heet "Kopieer link").
  async function deel() {
    const url = deelLink(sel);
    try {
      await navigator.clipboard.writeText(url);
      setMelding('Link gekopieerd');
    } catch {
      window.prompt('Kopieer deze link:', url);
    }
  }

  return (
    <div className="modal" onClick={onSluit}>
      <div className="modal__card modal__card--creme co-paneel" role="dialog" aria-modal="true" aria-label="Jouw selectie" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal__close" onClick={onSluit} aria-label="Sluiten">&times;</button>
        <h2 className="co-paneel__titel">Jouw selectie</h2>
        {groepen.map(([titel, soorten]) => {
          const items = soorten.flatMap((s) => sel[s].map((slug) => [s, vindItem(s, slug)]).filter(([, it]) => it));
          if (!items.length) return null;
          return (
            <section key={titel} className="co-paneel__groep">
              <h3 className="co-paneel__groepkop">{titel}</h3>
              <ul className="co-paneel__lijst">
                {items.map(([s, it]) => (
                  <li key={`${s}-${it.slug}`}>
                    <Link to={itemUrl(s, it.slug)} onClick={onSluit}>{it.naam}</Link>
                    <span className="co-paneel__soort">{SOORTEN[s].enkelvoud}</span>
                    <button type="button" className="co-paneel__weg" onClick={() => verwijder(s, it.slug)} aria-label={`${it.naam} verwijderen`}>
                      <IconKruis size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <div className="co-paneel__delen">
          <button type="button" className="co-knop" onClick={deel}>Kopieer link</button>
          {/* Opent WhatsApp (app of web) met een kant-en-klaar bericht. */}
          <a
            className="co-knop co-knop--whatsapp"
            href={`https://wa.me/?text=${encodeURIComponent(`Bekijk mijn selectie van Sappie: ${deelLink(sel)}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconWhatsApp /> Deel via app
          </a>
        </div>
        {melding && <Melding tekst={melding} onKlaar={() => setMelding(null)} />}
      </div>
    </div>
  );
}

// "Bekijk selectie (n)": vanaf één item. Mobiel een balk onderaan, desktop rechts.
export function SelectieKnop() {
  const sel = useSelectie();
  const [open, setOpen] = useState(false);
  const n = aantalIn(sel);
  // Het opwippen bij een toevoeging doet tikSelectie(), zodra de vliegende knop aankomt.
  // Hoeveel van de footer in beeld is: de knop schuift zoveel omhoog.
  const [bovenFooter, setBovenFooter] = useState(0);
  useEffect(() => {
    if (n === 0) return undefined;
    const meet = () => {
      const foot = document.querySelector('.foot');
      const zichtbaar = foot ? Math.max(0, window.innerHeight - foot.getBoundingClientRect().top) : 0;
      setBovenFooter(Math.round(zichtbaar));
    };
    meet();
    window.addEventListener('scroll', meet, { passive: true });
    window.addEventListener('resize', meet);
    return () => { window.removeEventListener('scroll', meet); window.removeEventListener('resize', meet); };
  }, [n]);
  if (n === 0) return null;
  return (
    <>
      {/* Ruimte onderaan, zodat de balk op mobiel geen inhoud afdekt. */}
      <div className="co-selectieknop__ruimte" aria-hidden="true" />
      <button type="button" className="co-selectieknop" style={{ '--boven-footer': `${bovenFooter}px` }} onClick={() => setOpen(true)}>
        Bekijk selectie ({n})
      </button>
      {open && <SelectiePaneel sel={sel} onSluit={() => setOpen(false)} />}
    </>
  );
}

// ------------------------------------------------------------ JSON-LD
const absoluut = (pad) => (pad.startsWith('http') ? pad : `${SITE_URL}${pad}`);

export function RecipeJsonLd({ soort, item }) {
  const fotos = item.foto ? ['16x9', '4x3', '1x1'].map((k) => item.foto[k]).filter(Boolean).map(absoluut) : [absoluut(OG.fles.url)];
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: item.naam,
    image: fotos,
    description: item.beschrijving,
    recipeIngredient: item.ingredienten.map((i) => (soort === 'r'
      ? [i.gram != null ? `${i.gram} g` : null, i.naam].filter(Boolean).join(' ')
      : [i.hoeveelheid, i.eenheid, i.naam].filter((x) => x != null && x !== '').join(' '))),
    recipeInstructions: item.stappen.map((tekst) => ({ '@type': 'HowToStep', text: tekst })),
    recipeCategory: soort === 'c' ? 'Cocktail' : soort === 'm' ? 'Mocktail' : (item.soort === 'met-sappie' ? 'Recept met limoncello' : 'Lekker bij limoncello'),
    author: { '@type': 'Organization', name: 'Sappie Limoncello', url: SITE_URL },
  };
  if (soort === 'r' && item.bereidingstijd) data.totalTime = `PT${item.bereidingstijd}M`;
  if (soort === 'r' && item.personen) data.recipeYield = `${item.personen} personen`;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

// ------------------------------------------------------------ footer
// Zelfde footer als op de andere pagina's.
export function SiteFooter() {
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
            <a href="https://www.instagram.com/sappie_limoncello/" className="foot__social" target="_blank" rel="noreferrer" aria-label="Instagram">
              <Instagram size={44} strokeWidth={1.75} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
