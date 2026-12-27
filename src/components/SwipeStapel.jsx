import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { itemUrl, useSelectie, verwijder, voegToe } from '../lib/collectie';
import { FotoVak, IconKruis, IconTerug, IconVink, ItemLabels, POLAROID_KLEUREN, vliegNaarSelectie } from './Collectie.jsx';

// Stapel polaroidkaarten.
// Links (swipe, ✕ of pijl naar links): volgende kaart.
// Rechts (swipe, ✓ of pijl naar rechts): de kaart draait om. Achterkant:
// glas, alle ingrediënten met hoeveelheid en garnering, "Voeg toe aan selectie" (selectie + volgende) en "Volledig recept".
// Tik of klik op de achterkant (buiten de knoppen): de kaart draait terug.
// Undo (tussen ✕ en ✓): één kaart terug. Was die kaart net toegevoegd, dan gaat
// hij ook weer uit de selectie.
// prefers-reduced-motion: geen draai- of veegbeweging (zie collectie.css).
const DREMPEL = 90;

// "50 ml Sappie Limoncello", of zonder hoeveelheid: "Suiker voor de rand".
const ingredientRegel = (i) => (i.hoeveelheid != null
  ? [i.hoeveelheid, i.eenheid, i.naam]
  : [i.naam, i.eenheid]).filter((x) => x != null && x !== '').join(' '); // pixels slepen voordat een veeg telt

export function SwipeStapel({ soort, items }) {
  const [index, setIndex] = useState(0);
  const [omgedraaid, setOmgedraaid] = useState(false);
  const [toegevoegd, setToegevoegd] = useState([]);
  const [sleep, setSleep] = useState(0);
  // Kaart vliegt links weg (na een veeg, ✕ of pijl naar links), daarna de volgende.
  const [weg, setWeg] = useState(false);
  const start = useRef(null);
  // Laatste stap, voor undo: { index, slug } (slug alleen als die kaart nieuw is toegevoegd).
  const [vorige, setVorige] = useState(null);
  const selectie = useSelectie();

  const klaar = index >= items.length;
  const item = items[index];

  const volgende = useCallback((nieuwToegevoegd = null) => {
    setVorige({ index, slug: nieuwToegevoegd });
    setOmgedraaid(false);
    setSleep(0);
    setIndex((i) => i + 1);
  }, [index]);
  const wegVegen = useCallback(() => {
    if (weg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { volgende(); return; }
    setWeg(true);
    setSleep(-Math.max(window.innerWidth, 600) * 1.2);
    window.setTimeout(() => { setWeg(false); volgende(); }, 280);
  }, [weg, volgende]);
  const draai = useCallback(() => setOmgedraaid(true), []);
  const voegToeEnDoor = useCallback((knop) => {
    if (!item) return;
    vliegNaarSelectie(knop);
    const nieuw = !selectie[soort].includes(item.slug);
    voegToe(soort, item.slug);
    setToegevoegd((l) => (l.includes(item.slug) ? l : [...l, item.slug]));
    volgende(nieuw ? item.slug : null);
  }, [item, soort, selectie, volgende]);
  const terug = useCallback(() => {
    if (!vorige) return;
    if (vorige.slug) {
      verwijder(soort, vorige.slug);
      setToegevoegd((l) => l.filter((s) => s !== vorige.slug));
    }
    setIndex(vorige.index);
    setOmgedraaid(false);
    setSleep(0);
    setVorige(null);
  }, [vorige, soort]);

  useEffect(() => {
    const onKey = (e) => {
      if (klaar || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); wegVegen(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); terug(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); draai(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [klaar, wegVegen, draai, terug]);

  const onDown = (e) => {
    if (weg || e.target.closest('a, button')) return;
    start.current = e.clientX;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => { if (start.current != null) setSleep(e.clientX - start.current); };
  const onUp = () => {
    if (start.current == null) return;
    start.current = null;
    if (sleep <= -DREMPEL) wegVegen();
    else if (sleep >= DREMPEL) { setSleep(0); draai(); }
    else {
      // Tik of klik op de achterkant (niet op een knop): terug naar de foto.
      if (omgedraaid && Math.abs(sleep) < 8) setOmgedraaid(false);
      setSleep(0);
    }
  };

  if (klaar) {
    const lijst = items.filter((i) => toegevoegd.includes(i.slug));
    return (
      <div className="co-stapel co-stapel--einde">
        <h2 className="co-kop">Einde van de stapel</h2>
        {lijst.length ? (
          <>
            <p className="co-tekst">Dit heb je toegevoegd aan je selectie:</p>
            <ul className="co-linklijst">
              {lijst.map((i) => <li key={i.slug}><Link to={itemUrl(soort, i.slug)}>{i.naam}</Link></li>)}
            </ul>
          </>
        ) : (
          <p className="co-tekst">Je hebt deze ronde niets toegevoegd.</p>
        )}
        <div className="co-stapel__knoppen">
          {vorige && (
            <button type="button" className="co-rond co-rond--terug" onClick={terug} aria-label="Vorige kaart terug">
              <IconTerug size={18} />
            </button>
          )}
          <button type="button" className="co-knop" onClick={() => { setIndex(0); setToegevoegd([]); setOmgedraaid(false); setVorige(null); }}>
            Opnieuw
          </button>
        </div>
        {soort !== 'r' && (
          <p className="co-tekst co-stapel__insturen">
            Zelf een cocktail met Sappie bedacht? <Link to="/cocktail-insturen/">Stuur hem in</Link>.
          </p>
        )}
      </div>
    );
  }

  const kleurVan = (i) => (soort === 'm' ? 'lichtblauw' : POLAROID_KLEUREN[i % 4]);
  const kleur = kleurVan(index);
  // Volgende kaart ligt er al klaar achter (mobiel). Hoe verder je veegt,
  // hoe meer hij naar voren komt: 0 = achter, 1 = op de plek van de bovenste.
  const volgendItem = items[index + 1];
  const groei = Math.min(1, Math.abs(sleep) / (DREMPEL * 1.6));
  const kant = index % 2 ? 'is-rechts' : 'is-links';
  // Meebewegen met de vinger, met een lichte kanteling (zoals bij Tinder).
  const stijl = sleep ? { '--sleep': `${sleep}px`, '--kantel': `${sleep / 18}deg` } : undefined;

  return (
    <div className="co-stapel">
      <p className="co-stapel__teller" aria-live="polite">{index + 1} / {items.length}</p>
      <div className="co-stapel__vak">
      {volgendItem && (
        <div
          className={`co-kaart co-kaart--wacht ${sleep && !weg ? 'is-sleep' : ''}`}
          style={{ '--groei': groei }}
          aria-hidden="true"
        >
          <figure className={`wc-story__photo wc-story__photo--polaroid wc-story__photo--${kleurVan(index + 1)} co-polaroid co-kaart__polaroid`}>
            <FotoVak item={volgendItem} verhouding="16x9" />
            <figcaption className="wc-story__cap co-polaroid__cap">
              {volgendItem.naam}
              <span className="co-kaart__kortbeschrijving">{volgendItem.beschrijving}</span>
            </figcaption>
            <div className="co-polaroid__labels"><ItemLabels soort={soort} item={volgendItem} /></div>
          </figure>
        </div>
      )}
      <div
        key={index}
        className={`co-kaart ${kant} ${omgedraaid ? 'is-om' : ''} ${sleep && !weg ? 'is-sleep' : ''} ${weg ? 'is-weg' : ''}`}
        style={stijl}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className="co-kaart__binnen">
          {/* Voorkant: polaroid (mobiel), op desktop met uitleg ernaast */}
          <div className="co-kaart__voor" aria-hidden={omgedraaid}>
            <figure className={`wc-story__photo wc-story__photo--polaroid wc-story__photo--${kleur} co-polaroid co-kaart__polaroid`}>
              <FotoVak item={item} verhouding="16x9" />
              <figcaption className="wc-story__cap co-polaroid__cap">
                {item.naam}
                <span className="co-kaart__kortbeschrijving">{item.beschrijving}</span>
              </figcaption>
              <div className="co-polaroid__labels"><ItemLabels soort={soort} item={item} /></div>
            </figure>
            <div className="co-kaart__uitleg">
              <p className="co-ph__labels co-kaart__labels"><ItemLabels soort={soort} item={item} /></p>
              <h2 className="co-kop">{item.naam}</h2>
              <p className="co-tekst">{item.beschrijving}</p>
            </div>
          </div>
          {/* Achterkant */}
          <div className={`co-kaart__achter co-kaart__achter--${kleur}`} aria-hidden={!omgedraaid}>
            {/* Desktop: tekst links, dezelfde foto als op de voorkant rechts. */}
            <div className="co-kaart__achtertekst">
              <h2 className="co-kop">{item.naam}</h2>
              <dl className="co-achterinfo">
                <dt className="co-kaart__subkop">Glas</dt>
                <dd>{item.glas}</dd>
                <dt className="co-kaart__subkop">Ingrediënten</dt>
                <dd>
                  <ul className="co-kort">
                    {item.ingredienten.map((ing) => <li key={ing.naam}>{ingredientRegel(ing)}</li>)}
                  </ul>
                </dd>
                <dt className="co-kaart__subkop">Garnering</dt>
                <dd>{item.garnering}</dd>
              </dl>
              <div className="co-kaart__acties">
                <button type="button" className="co-knop" onClick={(e) => voegToeEnDoor(e.currentTarget)} tabIndex={omgedraaid ? 0 : -1}>Voeg toe aan selectie</button>
                <Link to={itemUrl(soort, item.slug)} className="co-knop co-knop--tweede" tabIndex={omgedraaid ? 0 : -1}>Volledig recept</Link>
              </div>
            </div>
            <div className="co-kaart__achterfoto" aria-hidden="true">
              <FotoVak item={item} verhouding="16x9" />
            </div>
          </div>
        </div>
      </div>
      </div>
      <div className="co-stapel__knoppen">
        <button type="button" className="co-rond co-rond--nee" onClick={wegVegen} aria-label="Volgende kaart">
          <IconKruis size={22} />
        </button>
        <button type="button" className="co-rond co-rond--terug" onClick={terug} aria-label="Vorige kaart terug" disabled={!vorige}>
          <IconTerug size={18} />
        </button>
        <button type="button" className="co-rond co-rond--ja" onClick={draai} aria-label="Kaart omdraaien" disabled={omgedraaid}>
          <IconVink size={22} />
        </button>
      </div>
      <p className="co-stapel__hint">Veeg of gebruik de pijltjestoetsen.</p>
    </div>
  );
}

export default SwipeStapel;
