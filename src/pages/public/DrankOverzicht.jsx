import React from 'react';
import { Link } from 'react-router-dom';
import { SiteNav } from '../../components/SiteNav.jsx';
import { SwipeStapel } from '../../components/SwipeStapel.jsx';
import { Label, SelectieKnop, SiteFooter } from '../../components/Collectie.jsx';
import { SOORTEN, heeftKlaarItem, itemUrl } from '../../lib/collectie';
import { useRandomMark } from '../../hooks/useRandomMark';
import { usePageMeta } from '../../hooks/usePageMeta';

// /cocktails/ en /mocktails/: zelfde pagina, twee echte URL's.
const TEKST = {
  c: {
    h1: 'Cocktails', mark: 'Cocktails', path: '/cocktails/',
    title: 'Cocktails | Sappie Limoncello',
    description: 'Cocktails met Sappie limoncello uit Utrecht. Swipe door de kaarten en bewaar je favorieten in een eigen selectie.',
    intro: 'Zin in een cocktail met Sappie? Swipe door de kaarten en draai er een om voor het recept. Bewaar wat je lekker lijkt en deel het met vrienden.',
    alles: 'Alle cocktails',
  },
  m: {
    h1: 'Mocktails', mark: 'Mocktails', path: '/mocktails/',
    title: 'Mocktails met limonadesiroop | Sappie Limoncello',
    description: 'Alcoholvrije mocktails met de limonadesiroop van Sappie. Swipe door de kaarten en bewaar je favorieten in een eigen selectie.',
    intro: '[Placeholder] Korte introductie over mocktails met onze limonadesiroop. Onze verhoudingen zijn een startpunt. Smaak verschilt, dus proef en pas aan.',
    alles: 'Alle mocktails',
  },
};

export default function DrankOverzicht({ soort }) {
  const t = TEKST[soort];
  const items = SOORTEN[soort].lijst;
  const markColor = useRandomMark();
  usePageMeta({
    title: t.title,
    description: t.description,
    path: t.path,
    // noindex tot er minstens één item klaar is; canonical blijft staan.
    noindex: !heeftKlaarItem(soort),
    canonicalPath: t.path,
  });
  return (
    <>
      <SiteNav />
      <header className={`ph ph--statement ${soort === 'm' ? 'co-ph--nul' : ''}`}>
        <span className="ph__eyebrow">{soort === 'm' ? 'Alcoholvrij' : 'Met Sappie'}</span>
        <h1 className="ph__title ph__title--big">
          <span className={`ph__mark ${soort === 'm' ? 'co-mark--nul' : markColor}`}>{t.mark}</span>
        </h1>
        <p className="ph__body ph__body--medium">
          {t.intro}
          {soort === 'c' && (
            <>
              {' '}Heb je zelf een leuke cocktail bedacht? Dan kun je hem <Link to="/cocktail-insturen/" className="ph__link">hier insturen</Link>.
            </>
          )}
        </p>
      </header>
      <SwipeStapel key={soort} soort={soort} items={items} />
      {/* Alle items ook als gewone links, zodat ze in de platte HTML staan. */}
      <section className="co-sectie">
        <h2 className="co-kop co-kop--midden">{t.alles}</h2>
        <ul
          className="co-alles"
          style={{ '--rijen-1': items.length, '--rijen-2': Math.ceil(items.length / 2), '--rijen-3': Math.ceil(items.length / 3) }}
        >
          {items.map((i) => (
            <li key={i.slug}>
              <Link to={itemUrl(soort, i.slug)}>{i.naam}</Link>
              <span className="co-alles__labels">
                {import.meta.env.DEV && i.alleenLokaal && <Label soort="blok co-label--lokaal">Alleen lokaal</Label>}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <SelectieKnop />
      <SiteFooter />
    </>
  );
}
