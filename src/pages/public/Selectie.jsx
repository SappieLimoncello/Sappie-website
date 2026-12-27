import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SiteNav } from '../../components/SiteNav.jsx';
import { PolaroidRaster, SelectieKnop, SiteFooter } from '../../components/Collectie.jsx';
import { leesDeelLink, neemOver, vindItem } from '../../lib/collectie';
import { usePageMeta } from '../../hooks/usePageMeta';


export default function Selectie() {
  usePageMeta({
    title: 'Gedeelde selectie | Sappie Limoncello',
    ogTitle: 'Een cocktailselectie van Sappie',
    description: 'Een selectie cocktails, mocktails en recepten met Sappie limoncello.',
    path: '/selectie/',
    noindex: true,
    canonicalPath: '/cocktails/',
    // Geen image: gedeelde selecties tonen de fles (standaard deelafbeelding).
  });
  const { search } = useLocation();
  // Pas na het laden lezen: de platte HTML (prerender) kent de parameters niet.
  // Zonder parameters blijft gedeeld null, zodat de prerender (die dit effect ook
  // draait) dezelfde HTML vastlegt als de eerste render in de browser.
  const [gedeeld, setGedeeld] = useState(null);
  const [overgenomen, setOvergenomen] = useState(false);
  useEffect(() => { setGedeeld(search ? leesDeelLink(search) : null); setOvergenomen(false); }, [search]);

  const groep = (soorten) => (gedeeld ? soorten.flatMap((s) => gedeeld[s].map((slug) => [s, vindItem(s, slug)])) : []);
  const drinken = groep(['c', 'm']);
  const eten = groep(['r']);
  const leeg = gedeeld && !drinken.length && !eten.length;

  return (
    <>
      <SiteNav />
      <header className="ph ph--statement">
        <span className="ph__eyebrow">Selectie</span>
        <h1 className="ph__title ph__title--big">Deze selectie is met je gedeeld</h1>
        <p className="ph__body ph__body--medium">
          {leeg ? 'In deze link staan geen cocktails, mocktails of recepten die we kennen.' : 'Iemand heeft deze cocktails, mocktails en recepten voor je uitgezocht.'}
        </p>
        <div className="co-knoppen">
          {!leeg && gedeeld && (
            <button type="button" className="co-knop" onClick={() => { neemOver(gedeeld); setOvergenomen(true); }} disabled={overgenomen}>
              {overgenomen ? 'Overgenomen' : 'Neem over in mijn selectie'}
            </button>
          )}
          <Link to="/cocktails/" className="co-knop co-knop--rustig">Zelf swipen</Link>
        </div>
      </header>
      {drinken.length > 0 && (
        <section className="co-sectie">
          <h2 className="co-kop co-kop--midden">Drinken</h2>
          <PolaroidRaster items={drinken} />
        </section>
      )}
      {eten.length > 0 && (
        <section className="co-sectie">
          <h2 className="co-kop co-kop--midden">Eten</h2>
          <PolaroidRaster items={eten} />
        </section>
      )}
      <SelectieKnop />
      <SiteFooter />
    </>
  );
}
