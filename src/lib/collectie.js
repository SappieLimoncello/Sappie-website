import { useSyncExternalStore } from 'react';
import cocktails from '../data/cocktails.json';
import mocktails from '../data/mocktails.json';
import recepten from '../data/recepten.json';

// Eén plek voor cocktails (c), mocktails (m) en recepten (r).
// Slugs in de JSON-bestanden zijn vast en mogen later nooit veranderen:
// ze staan in URL's, in gedeelde selectielinks en in localStorage.
//
// foto: object met drie verhoudingen plus een beschrijvende alt-tekst:
//   { "16x9": "/images/...", "4x3": "/images/...", "1x1": "/images/...", "alt": "..." }
// fotoBron: herkomst van een tijdelijke stockfoto (site, id, url, licentie, kleur).
//
// Live (productiebuild) staan alleen items met klaar: true op de site. Op de
// localhost (npm run dev) zie je ook de concepten.
const zichtbaar = (lijst) => (import.meta.env.DEV ? lijst : lijst.filter((i) => i.klaar));

export const SOORTEN = {
  c: { lijst: zichtbaar(cocktails), basis: '/cocktails/', enkelvoud: 'Cocktail', groep: 'drinken' },
  m: { lijst: zichtbaar(mocktails), basis: '/mocktails/', enkelvoud: 'Mocktail', groep: 'drinken' },
  r: { lijst: zichtbaar(recepten), basis: '/recepten/', enkelvoud: 'Recept', groep: 'eten' },
};

export const vindItem = (soort, slug) => SOORTEN[soort].lijst.find((i) => i.slug === slug);
export const itemUrl = (soort, slug) => `${SOORTEN[soort].basis}${slug}/`;
export const heeftKlaarItem = (soort) => SOORTEN[soort].lijst.some((i) => i.klaar);

// Recepten die naar een cocktail of mocktail verwijzen (voor "Lekker bij:").
export const receptenBij = (slug) => SOORTEN.r.lijst.filter((r) => r.lekkerMet.includes(slug));
// Cocktails of mocktails uit lekkerMet van een recept (voor "Lekker met:").
export const drankenBij = (recept) => recept.lekkerMet
  .map((slug) => (vindItem('c', slug) ? ['c', vindItem('c', slug)] : vindItem('m', slug) ? ['m', vindItem('m', slug)] : null))
  .filter(Boolean);

// ---------------------------------------------------------------- selectie
// Alleen in localStorage van de bezoeker: geen account, geen server.
const SLEUTEL = 'sappie-selectie';
const LEEG = { c: [], m: [], r: [] };
const EVENT = 'sappie-selectie-gewijzigd';

let cacheRuw = null;
let cacheWaarde = LEEG;

function lees() {
  let ruw = null;
  try {
    ruw = window.localStorage.getItem(SLEUTEL);
  } catch {
    ruw = null; // bijv. privémodus of opslag uitgeschakeld
  }
  if (ruw === cacheRuw) return cacheWaarde;
  cacheRuw = ruw;
  try {
    const data = JSON.parse(ruw) || {};
    cacheWaarde = {
      c: Array.isArray(data.c) ? data.c : [],
      m: Array.isArray(data.m) ? data.m : [],
      r: Array.isArray(data.r) ? data.r : [],
    };
  } catch {
    cacheWaarde = LEEG;
  }
  return cacheWaarde;
}

function schrijf(waarde) {
  try {
    window.localStorage.setItem(SLEUTEL, JSON.stringify(waarde));
  } catch {
    // Opslaan lukt niet: de selectie werkt dan alleen niet blijvend.
    cacheRuw = JSON.stringify(waarde);
    cacheWaarde = waarde;
  }
  window.dispatchEvent(new Event(EVENT));
}

function abonneer(cb) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

// Tijdens prerender en hydratatie altijd een lege selectie, zodat de
// platte HTML en de eerste render in de browser gelijk zijn.
export function useSelectie() {
  return useSyncExternalStore(abonneer, lees, () => LEEG);
}

export function voegToe(soort, slug) {
  const nu = lees();
  if (nu[soort].includes(slug)) return;
  schrijf({ ...nu, [soort]: [...nu[soort], slug] });
}

export function verwijder(soort, slug) {
  const nu = lees();
  schrijf({ ...nu, [soort]: nu[soort].filter((s) => s !== slug) });
}

export function neemOver(extra) {
  const nu = lees();
  const samen = { ...nu };
  for (const k of ['c', 'm', 'r']) samen[k] = [...new Set([...nu[k], ...(extra[k] || [])])];
  schrijf(samen);
}

export const aantalIn = (sel) => sel.c.length + sel.m.length + sel.r.length;

// Deellink: /selectie/?c=...&m=...&r=..., slugs per parameter alfabetisch.
export function deelLink(sel) {
  const delen = ['c', 'm', 'r']
    .filter((k) => sel[k].length)
    .map((k) => `${k}=${[...sel[k]].sort().join(',')}`);
  return `${window.location.origin}/selectie/${delen.length ? `?${delen.join('&')}` : ''}`;
}

// Leest een deellink; onbekende slugs vallen stil weg.
export function leesDeelLink(search) {
  const params = new URLSearchParams(search);
  const uit = { c: [], m: [], r: [] };
  for (const k of ['c', 'm', 'r']) {
    const slugs = (params.get(k) || '').split(',').map((s) => s.trim()).filter(Boolean);
    uit[k] = [...new Set(slugs)].filter((s) => vindItem(k, s));
  }
  return uit;
}
