import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { SiteNav } from '../../components/SiteNav.jsx';
import { useRandomMark } from '../../hooks/useRandomMark';
import { applyBrandMapStyle } from '../../lib/mapboxBrandStyle.js';
import aanduidingGeel from '../../assets/marks/aanduiding-geel.png';
import aanduidingBlauw from '../../assets/marks/aanduiding-blauw.png';
import '../../styles/winkels.css';
import '../../styles/welkom.css';
import { usePageMeta } from '../../hooks/usePageMeta';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || '';

const DAY_ORDER = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
const DAY_LABELS = {
  ma: 'Maandag', di: 'Dinsdag', wo: 'Woensdag', do: 'Donderdag',
  vr: 'Vrijdag', za: 'Zaterdag', zo: 'Zondag',
};
// Date.getDay(): 0 = zondag ... 6 = zaterdag
const JS_DAY_TO_KEY = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];

const LOCATIONS = [
  {
    id: 'una-ibb', category: 'slijterij', name: 'Una Más IBB hof',
    addr: 'Ina Boudier-Bakkerhof 68, 3582 VX Utrecht', tel: '030 259 94 48',
    hours: { ma: ['13:00', '20:00'], di: ['10:00', '20:00'], wo: ['10:00', '20:00'], do: ['10:00', '20:00'], vr: ['10:00', '20:00'], za: ['09:00', '20:00'], zo: ['13:00', '18:00'] },
    lat: 52.082617, lng: 5.134421,
  },
  {
    id: 'una-draaiweg', category: 'slijterij', name: 'Una Más Draaiweg',
    addr: 'Draaiweg 65, 3514 CN Utrecht', tel: '030 271 82 11',
    hours: { ma: ['13:00', '20:00'], di: ['10:00', '20:00'], wo: ['10:00', '20:00'], do: ['10:00', '20:00'], vr: ['10:00', '20:00'], za: ['09:00', '20:00'], zo: ['13:00', '18:00'] },
    lat: 52.100861, lng: 5.115066,
  },
  {
    id: 'una-terwijde', category: 'slijterij', name: 'Una Más Terwijde',
    addr: 'Ella Fitzgeraldplein 16, 3543 EP Utrecht', tel: '030 303 20 07',
    hours: { ma: ['13:00', '18:00'], di: ['10:00', '18:00'], wo: ['10:00', '18:00'], do: ['10:00', '18:00'], vr: ['09:00', '20:00'], za: ['09:00', '18:00'], zo: null },
    lat: 52.101513, lng: 5.044943,
  },
  {
    id: 'una-rokade', category: 'slijterij', name: 'Una Más Rokade',
    addr: 'Doornburglaan 7, 3554 GK Utrecht', tel: '030 244 78 38',
    hours: { ma: ['13:00', '18:00'], di: ['10:00', '18:00'], wo: ['10:00', '18:00'], do: ['10:00', '18:00'], vr: ['10:00', '19:00'], za: ['09:00', '18:00'], zo: null },
    lat: 52.11369, lng: 5.08915,
  },
  {
    id: 'una-handel', category: 'slijterij', name: 'Una Más Händelstraat',
    addr: 'Händelstraat 102, 3533 GM Utrecht', tel: '030 294 33 70',
    hours: { ma: ['13:00', '18:00'], di: ['10:00', '18:00'], wo: ['10:00', '18:00'], do: ['10:00', '19:00'], vr: ['10:00', '19:00'], za: ['09:00', '18:00'], zo: null },
    lat: 52.08713, lng: 5.084912,
  },
  {
    id: 'una-muntplein', category: 'slijterij', name: 'Una Más Muntplein',
    addr: 'Muntplein 35, 3437 AW Nieuwegein', tel: '030 603 74 19',
    hours: { ma: ['13:00', '18:00'], di: ['09:00', '18:00'], wo: ['09:00', '18:00'], do: ['09:00', '18:00'], vr: ['09:00', '20:00'], za: ['09:00', '17:00'], zo: null },
    lat: 52.041586, lng: 5.076406,
  },
  {
    id: 'una-cs', category: 'slijterij', name: 'Una Más CS',
    addr: 'Stationspassage 3, 3511 ED Utrecht', tel: '030 307 84 45',
    hours: { ma: ['11:00', '19:00'], di: ['11:00', '19:00'], wo: ['11:00', '19:00'], do: ['11:00', '19:00'], vr: ['11:00', '19:00'], za: ['11:00', '19:00'], zo: null },
    lat: 52.089975, lng: 5.110255,
  },
  {
    id: 'besselings-booze', category: 'slijterij', name: "Besselings' Booze",
    addr: 'Damstraat 43, 3531 BS Utrecht', tel: '030 785 97 25',
    hours: { ma: null, di: ['11:00', '19:00'], wo: ['11:00', '19:00'], do: ['11:00', '19:00'], vr: ['11:00', '19:00'], za: ['11:00', '18:00'], zo: null },
    lat: 52.092443, lng: 5.103496,
  },
  {
    id: 'biltstraat', category: 'slijterij', name: 'Biltstraat Wijn & Whisky',
    addr: 'Biltstraat 36, 3572 BC Utrecht', tel: '030 233 34 23',
    hours: { ma: ['12:00', '18:00'], di: ['10:00', '18:00'], wo: ['10:00', '18:00'], do: ['10:00', '20:00'], vr: ['10:00', '20:00'], za: ['10:00', '18:00'], zo: ['12:00', '18:00'] },
    lat: 52.09527, lng: 5.128329,
  },
  {
    id: 'bottles-booze', category: 'slijterij', name: 'Bottles & Booze',
    addr: 'Vinkenburgstraat 6, 3512 AB Utrecht', tel: '030 633 18 00',
    hours: { ma: null, di: null, wo: ['12:00', '19:00'], do: ['12:00', '19:00'], vr: ['12:00', '20:00'], za: ['11:00', '20:00'], zo: ['12:00', '18:00'] },
    lat: 52.0921054, lng: 5.1175336,
  },
  {
    id: 'hygge', category: 'restaurant', name: 'Hygge Utrecht',
    addr: 'Goeman Borgesiuslaan 77, 3515 ET Utrecht', tel: '030 755 15 50',
    hours: { ma: null, di: ['10:30', '22:00'], wo: ['10:30', '22:00'], do: ['10:30', '22:00'], vr: ['10:30', '23:00'], za: ['10:30', '23:00'], zo: ['10:30', '22:00'] },
    lat: 52.103055, lng: 5.114158,
  },
  {
    id: 'rooie-nel', category: 'restaurant', name: 'Rooie Nel',
    addr: 'Jagerskade 13, 3552 TL Utrecht', tel: '030 721 00 04',
    hours: { ma: null, di: ['11:00', '23:00'], wo: ['11:00', '23:00'], do: ['11:00', '01:00'], vr: ['11:00', '01:00'], za: ['11:00', '01:00'], zo: ['11:00', '23:00'] },
    lat: 52.10702498, lng: 5.10717921,
  },
];

// Onzichtbaar blok (application/ld+json), puur voor crawlers/AI-zoekmachines:
// vertelt expliciet bij welke verkooppunten Sappie Limoncello te krijgen is.
// Gebouwd vanuit LOCATIONS hierboven, dus altijd in sync met wat er op de
// pagina zelf staat. Alleen al publieke gegevens (naam, adres, telefoon),
// geen prijs (die stelt elke winkel zelf vast) en geen "coming soon"-locaties.
const ADDR_PATTERN = /^(.+),\s*(\d{4}\s?[A-Z]{2})\s+(.+)$/;

function buildProductAvailabilityJsonLd() {
  const offers = LOCATIONS.filter((loc) => !loc.comingSoon).map((loc) => {
    const match = loc.addr.match(ADDR_PATTERN);
    const address = match
      ? {
          '@type': 'PostalAddress',
          streetAddress: match[1],
          postalCode: match[2],
          addressLocality: match[3],
          addressCountry: 'NL',
        }
      : { '@type': 'PostalAddress', streetAddress: loc.addr, addressCountry: 'NL' };

    return {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'LocalBusiness',
        name: loc.name,
        address,
        telephone: loc.tel,
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Sappie Limoncello',
    brand: { '@type': 'Brand', name: 'Sappie Limoncello' },
    offers,
  };
}

function ProductAvailabilityJsonLd() {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(buildProductAvailabilityJsonLd()) }}
    />
  );
}

function toMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function getOpenStatus(hours) {
  const now = new Date();
  const todayKey = JS_DAY_TO_KEY[now.getDay()];
  const yesterdayKey = JS_DAY_TO_KEY[(now.getDay() + 6) % 7];
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  // Sluitingstijd na middernacht (bv. 01:00): dan loopt de openingstijd van
  // gisteren door tot in vandaag, dus die check gaat voor de tijden van
  // vandaag zelf.
  const yRange = hours[yesterdayKey];
  if (yRange) {
    const [yStart, yEnd] = yRange;
    if (toMinutes(yEnd) <= toMinutes(yStart) && nowMinutes < toMinutes(yEnd)) {
      return { isOpen: true, text: `Nu open · sluit om ${yEnd}`, todayKey };
    }
  }

  const range = hours[todayKey];

  if (range) {
    const [start, end] = range;
    const endMinutes = toMinutes(end) <= toMinutes(start) ? toMinutes(end) + 24 * 60 : toMinutes(end);
    if (nowMinutes >= toMinutes(start) && nowMinutes < endMinutes) {
      return { isOpen: true, text: `Nu open · sluit om ${end}`, todayKey };
    }
    if (nowMinutes < toMinutes(start)) {
      return { isOpen: false, text: `Nu gesloten · opent om ${start}`, todayKey };
    }
  }
  return { isOpen: false, text: 'Nu gesloten', todayKey };
}

const LOCATE_STORAGE_KEY = 'sappie-locator-coords';

function useIsMobile(maxWidth = 820) {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(`(max-width: ${maxWidth}px)`).matches
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${maxWidth}px)`);
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [maxWidth]);

  return isMobile;
}

function distanceKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1).replace('.', ',')}km`;
}

async function geocodePostcode(postcode, token) {
  if (!token) throw new Error('no-token');
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(postcode.trim())}.json?access_token=${token}&country=NL&types=postcode,address&limit=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('geocode-failed');
  const data = await res.json();
  const feature = data.features?.[0];
  if (!feature) throw new Error('not-found');
  const [lng, lat] = feature.center;
  return { lat, lng };
}

function LocateBar({ postcodeInput, setPostcodeInput, status, errorMsg, onUseGeolocation, onSubmitPostcode }) {
  return (
    <div className="locatebar">
      <button
        type="button"
        className="locatebar__btn"
        onClick={onUseGeolocation}
        disabled={status === 'loading'}
      >
        {status === 'loading' ? 'Bezig…' : 'Gebruik mijn locatie'}
      </button>
      <form className="locatebar__form" onSubmit={onSubmitPostcode}>
        <input
          type="text"
          className="locatebar__input"
          placeholder="Postcode of adres"
          value={postcodeInput}
          onChange={(e) => setPostcodeInput(e.target.value)}
        />
        <button type="submit" className="locatebar__submit" disabled={status === 'loading'}>Zoek</button>
      </form>
      {errorMsg && <p className="locatebar__error">{errorMsg}</p>}
    </div>
  );
}

function PageHead() {
  const markColor = useRandomMark();
  return (
    <header className="ph ph--statement ph--winkels">
      <span className="ph__eyebrow">Verkooppunten</span>
      <h1 className="ph__title ph__title--big">Waar vind je <span className={`ph__mark ${markColor}`}>ons Sappie</span> allemaal?</h1>
      <p className="ph__body ph__body--medium">
        Onze limoncello is verkrijgbaar bij winkels, slijterijen en caf&eacute;s in en rondom Utrecht,
        op de kaart hieronder kun je alle plekken vinden!{' '}
        <span className="ph__body-extra">
          Mis je nog plekken waar je ons heerlijke Sappie kunt krijgen? Laat het ons dan vooral weten!
        </span>
      </p>
    </header>
  );
}

function MapPanel({ activeId, setActiveId, setExpandedId }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerElsRef = useRef({});

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !mapboxgl.accessToken) return;

    const bounds = LOCATIONS.reduce(
      (b, loc) => b.extend([loc.lng, loc.lat]),
      new mapboxgl.LngLatBounds()
    );

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/light-v11',
      bounds,
      fitBoundsOptions: { padding: 100, maxZoom: 14 },
    });
    mapRef.current = map;

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
    map.on('style.load', () => applyBrandMapStyle(map));

    // Zuidelijkste (dichtstbijzijnde, onderaan op het scherm) locaties
    // krijgen de hoogste z-index, zodat ze over de noordelijkere pins heen
    // vallen i.p.v. eronder — net als bij een echte kaart met diepte.
    const noordNaarZuid = [...LOCATIONS].sort((a, b) => b.lat - a.lat);

    noordNaarZuid.forEach((loc, i) => {
      const el = document.createElement('div');
      el.className = `pin pin--${loc.category}`;
      el.style.zIndex = String(i + 1);
      const markerSrc = loc.category === 'slijterij' ? aanduidingGeel : aanduidingBlauw;
      const markerImg = document.createElement('img');
      markerImg.className = 'pin__marker';
      markerImg.src = markerSrc;
      markerImg.alt = loc.name;
      el.appendChild(markerImg);
      el.addEventListener('mouseenter', () => setActiveId(loc.id));
      el.addEventListener('mouseleave', () => setActiveId(null));
      el.addEventListener('click', () => {
        setExpandedId((prev) => (prev === loc.id ? null : loc.id));
        // setTimeout ipv direct meten: setExpandedId werkt de lijst pas na
        // deze call bij (React-render), dus meteen meten geeft nog de oude,
        // ingeklapte hoogte. Met setTimeout(...,0) wachten we tot na die render.
        setTimeout(() => {
          const item = document.getElementById(`loc-${loc.id}`);
          const list = item?.closest('.locator__list');
          const header = list?.querySelector('.list__group-title');
          if (item && list) {
            const headerHeight = header ? header.getBoundingClientRect().height : 0;
            const itemTop = item.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
            list.scrollTo({ top: Math.max(0, itemTop - headerHeight), behavior: 'smooth' });
          }
        }, 0);
      });

      new mapboxgl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([loc.lng, loc.lat])
        .addTo(map);

      markerElsRef.current[loc.id] = el;
    });

    // Geen map.remove() hier: React 18 Strict Mode voert deze effect in
    // development bewust twee keer snel na elkaar uit (mount-cleanup-mount).
    // Mapbox GL's WebGL-canvas overleeft dat direct-afbreken-en-opnieuw-
    // opbouwen niet betrouwbaar. De kaart leeft daarom gewoon door zolang
    // de component bestaat; bij echt verlaten van de pagina ruimt de browser
    // de losgekoppelde canvas vanzelf op.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    Object.entries(markerElsRef.current).forEach(([id, el]) => {
      el.classList.toggle('pin--active', id === activeId);
    });
  }, [activeId]);

  return (
    <figure className="mappolaroid mappolaroid--blauw">
      <div className="locator__map">
        {mapboxgl.accessToken ? (
          <div ref={containerRef} className="mapbox-container" />
        ) : (
          <p className="mapnote">Mapbox-token ontbreekt (VITE_MAPBOX_TOKEN).</p>
        )}
        <div className="locator__legend">
          <span className="legend__item"><span className="legend__dot" style={{ background: 'var(--citroengeel)' }}></span>Slijterijen</span>
          <span className="legend__item"><span className="legend__dot" style={{ background: 'var(--lucht-blauw)' }}></span>Restaurants</span>
        </div>
      </div>
      <figcaption className="wc-story__cap"></figcaption>
    </figure>
  );
}

function LocationList({ activeId, setActiveId, expandedId, setExpandedId, userCoords, listRef }) {
  const byName = (a, b) => a.name.localeCompare(b.name, 'nl');
  const withDistance = (loc) => ({ ...loc, _dist: distanceKm(userCoords, loc) });
  const byDistance = (a, b) => a._dist - b._dist;

  const groups = [
    { label: 'Slijterijen', key: 'slijterij', items: LOCATIONS.filter((l) => l.category === 'slijterij') },
    { label: 'Restaurants', key: 'restaurant', items: LOCATIONS.filter((l) => l.category === 'restaurant') },
  ].map((g) => ({
    ...g,
    items: userCoords ? g.items.map(withDistance).sort(byDistance) : [...g.items].sort(byName),
  }));

  return (
    <div className="locator__list" ref={listRef}>
      {groups.map((g) => (
        <React.Fragment key={g.label}>
          <p className={`list__group-title list__group-title--${g.key}`}>{g.label}</p>
          {g.items.map((loc) => {
            const open = expandedId === loc.id;
            const status = open && !loc.comingSoon ? getOpenStatus(loc.hours) : null;
            return (
              <div
                key={loc.id}
                id={`loc-${loc.id}`}
                className={`list__item ${activeId === loc.id ? 'list__item--active' : ''} ${open ? 'list__item--open' : ''}`}
                onMouseEnter={() => setActiveId(loc.id)}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => setExpandedId(open ? null : loc.id)}
              >
                <span className={`list__dot list__dot--${loc.category}`}></span>
                <div className="list__body">
                  <p className="list__name">
                    <span className="list__name-text">
                      {loc.name}
                      {typeof loc._dist === 'number' && <span className="list__dist"> - {formatDistance(loc._dist)}</span>}
                      {loc.comingSoon && <span className="list__soon">Vanaf {loc.availableFrom}.</span>}
                    </span>
                    <span className="list__chev" aria-hidden="true">{open ? '–' : '+'}</span>
                  </p>
                  <p className="list__addr">{loc.addr}</p>
                  <p className="list__tel">{loc.tel}</p>
                  {open && (
                    <div className="list__detail">
                      {loc.comingSoon ? (
                        <p className="list__soon-note">Sappie ligt hier vanaf {loc.availableFrom}.</p>
                      ) : (
                        <>
                          <p className={`list__status ${status.isOpen ? 'list__status--open' : 'list__status--closed'}`}>
                            {status.text}
                          </p>
                          <ul className="list__hours">
                            {DAY_ORDER.map((key) => (
                              <li key={key} className={key === status.todayKey ? 'is-today' : ''}>
                                <span className="list__hours-day">{DAY_LABELS[key]}</span>
                                <span className="list__hours-range">
                                  {loc.hours[key] ? `${loc.hours[key][0]}–${loc.hours[key][1]}` : 'Gesloten'}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                      <div className="list__actions">
                        <a href={`https://maps.google.com/?q=${encodeURIComponent(loc.addr)}`} className="list__btn" target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Route</a>
                        <a href={`tel:${loc.tel.replace(/\s/g, '')}`} className="list__btn list__btn--ghost" onClick={(e) => e.stopPropagation()}>Bel</a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </React.Fragment>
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

export default function WinkelsEnRestaurants() {
  usePageMeta({
    title: 'Waar koop je Sappie? | Verkooppunten in Utrecht',
    description: 'Op deze kaart vind je alle winkels, slijterijen en cafés in en rond Utrecht waar je Sappie limoncello kunt kopen.',
    path: '/winkels-en-restaurants/',
  });
  const [activeId, setActiveId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const isMobile = useIsMobile();
  const [userCoords, setUserCoords] = useState(null);
  const [postcodeInput, setPostcodeInput] = useState('');
  const [locateStatus, setLocateStatus] = useState('idle');
  const [locateError, setLocateError] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    if (!isMobile) return;
    try {
      const saved = JSON.parse(localStorage.getItem(LOCATE_STORAGE_KEY) || 'null');
      if (saved && typeof saved.lat === 'number' && typeof saved.lng === 'number') {
        setUserCoords({ lat: saved.lat, lng: saved.lng });
        if (saved.postcode) setPostcodeInput(saved.postcode);
      }
    } catch {
      // localStorage kan geblokkeerd zijn (privémodus e.d.); dan gewoon zonder opgeslagen locatie starten.
    }
  }, [isMobile]);

  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      setLocateError('Locatie wordt niet ondersteund op dit apparaat.');
      return;
    }
    setLocateStatus('loading');
    setLocateError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        setPostcodeInput('');
        setLocateStatus('idle');
        try {
          localStorage.setItem(LOCATE_STORAGE_KEY, JSON.stringify({ ...coords, postcode: null }));
        } catch {
          // opslaan is optioneel; werkt de sessie ook zonder prima.
        }
      },
      () => {
        setLocateStatus('idle');
        setLocateError('Locatie ophalen is niet gelukt. Probeer een postcode.');
      },
      { timeout: 8000 }
    );
  };

  const handleSubmitPostcode = async (e) => {
    e.preventDefault();
    if (!postcodeInput.trim()) return;
    setLocateStatus('loading');
    setLocateError('');
    try {
      const coords = await geocodePostcode(postcodeInput, mapboxgl.accessToken);
      setUserCoords(coords);
      setLocateStatus('idle');
      try {
        localStorage.setItem(LOCATE_STORAGE_KEY, JSON.stringify({ ...coords, postcode: postcodeInput.trim() }));
      } catch {
        // opslaan is optioneel; werkt de sessie ook zonder prima.
      }
      // Op mobiel staat de lijst onder de kaart, buiten beeld: zonder deze
      // scroll lijkt het alsof zoeken niets doet. Met een offset, anders
      // valt de "Slijterijen"-kop precies achter de sticky navbalk.
      if (isMobile && listRef.current) {
        const NAV_OFFSET = 90;
        const top = listRef.current.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    } catch {
      setLocateStatus('idle');
      setLocateError('Postcode niet gevonden. Controleer de invoer.');
    }
  };

  const activeUserCoords = isMobile ? userCoords : null;

  return (
    <>
      <ProductAvailabilityJsonLd />
      <SiteNav />
      <PageHead />
      {isMobile && (
        <LocateBar
          postcodeInput={postcodeInput}
          setPostcodeInput={setPostcodeInput}
          status={locateStatus}
          errorMsg={locateError}
          onUseGeolocation={handleUseGeolocation}
          onSubmitPostcode={handleSubmitPostcode}
        />
      )}
      <div className="locator locator--split">
        <MapPanel activeId={activeId} setActiveId={setActiveId} setExpandedId={setExpandedId} />
        <LocationList
          activeId={activeId}
          setActiveId={setActiveId}
          expandedId={expandedId}
          setExpandedId={setExpandedId}
          userCoords={activeUserCoords}
          listRef={listRef}
        />
      </div>
      <SiteFooter />
    </>
  );
}
