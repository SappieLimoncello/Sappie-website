import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { SiteNav } from '../../components/SiteNav.jsx';
import {
  FotoVak, ItemLabels, RecipeJsonLd, SelectieKnop, SiteFooter, ToevoegKnop,
} from '../../components/Collectie.jsx';
import { SOORTEN, itemUrl, receptenBij, vindItem } from '../../lib/collectie';
import { usePageMeta } from '../../hooks/usePageMeta';
import { OG } from '../../lib/fotos';
import NotFound from './NotFound.jsx';

// /cocktails/[slug]/ en /mocktails/[slug]/
export default function DrankDetail({ soort }) {
  const { slug } = useParams();
  const item = vindItem(soort, slug);
  if (!item) return <NotFound />;
  return <Detail soort={soort} item={item} />;
}

function Detail({ soort, item }) {
  const path = itemUrl(soort, item.slug);
  usePageMeta({
    title: `${item.naam} | Sappie Limoncello`,
    description: item.beschrijving,
    path,
    noindex: !item.klaar,
    canonicalPath: path,
    image: item.foto ? { url: item.foto['16x9'], w: 1600, h: 900, alt: item.foto.alt } : OG.fles,
  });
  const lekkerBij = receptenBij(item.slug);
  const kleur = soort === 'm' ? 'lichtblauw' : 'geel';
  return (
    <>
      <SiteNav />
      <RecipeJsonLd soort={soort} item={item} />
      <header className="ph ph--statement">
        <span className="ph__eyebrow"><Link to={SOORTEN[soort].basis} className="co-terug">{soort === 'm' ? 'Mocktails' : 'Cocktails'}</Link></span>
        <p className="co-ph__labels"><ItemLabels soort={soort} item={item} /></p>
        <div className="co-titelrij">
          <h1 className="ph__title ph__title--big">{item.naam}</h1>
          <ToevoegKnop soort={soort} slug={item.slug} />
        </div>
        <p className="ph__body ph__body--medium">{item.beschrijving}</p>
      </header>
      <section className="co-detail co-detail--midden">
        <figure className={`wc-story__photo wc-story__photo--polaroid wc-story__photo--${kleur} co-polaroid co-detail__foto`}>
          <FotoVak item={item} bronLink />
          <figcaption className="wc-story__cap co-polaroid__cap"></figcaption>
        </figure>
        <div className="co-detail__tekst">
          <h2 className="co-kop">Glas</h2>
          <p className="co-tekst">{item.glas}</p>
          <h2 className="co-kop">Ingrediënten</h2>
          <ul className="co-ingredienten">
            {item.ingredienten.map((i) => (
              <li key={i.naam}>
                <span>{i.naam}</span>
                <span>{[i.hoeveelheid, i.eenheid].filter((x) => x != null && x !== '').join(' ') || '[hoeveelheid]'}</span>
              </li>
            ))}
          </ul>
          <p className="co-noot">Verhoudingen zijn een indicatie. Liever zoeter of frisser? Pas het gerust aan.</p>
          <h2 className="co-kop">Bereiding</h2>
          <ol className="co-stappen">{item.stappen.map((s) => <li key={s}>{s}</li>)}</ol>
          <h2 className="co-kop">Garnering</h2>
          <p className="co-tekst">{item.garnering}</p>
        </div>
      </section>
      {lekkerBij.length > 0 && (
        <section className="co-sectie">
          <h2 className="co-kop co-kop--midden">Lekker bij:</h2>
          <ul className="co-linklijst co-linklijst--midden">
            {lekkerBij.map((r) => <li key={r.slug}><Link to={itemUrl('r', r.slug)}>{r.naam}</Link></li>)}
          </ul>
        </section>
      )}
      {/* "Waar koop je Sappie?" staat er voorlopig niet. */}
      <SelectieKnop />
      <SiteFooter />
    </>
  );
}
