import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './pages/public/PublicLayout.jsx';
import Homepage from './pages/public/Homepage.jsx';
import Productie from './pages/public/Productie.jsx';
import Contact from './pages/public/Contact.jsx';
import Bestelformulier from './pages/public/Bestelformulier.jsx';
import Reviews from './pages/public/Reviews.jsx';
import Welkom from './pages/public/Welkom.jsx';
import SiroopBestellen from './pages/public/SiroopBestellen.jsx';
import AlgemeneVoorwaarden from './pages/public/AlgemeneVoorwaarden.jsx';
import PrivacyStatement from './pages/public/PrivacyStatement.jsx';
import AroundTheWorld from './pages/public/AroundTheWorld.jsx';
import DrankOverzicht from './pages/public/DrankOverzicht.jsx';
import DrankDetail from './pages/public/DrankDetail.jsx';
import Selectie from './pages/public/Selectie.jsx';
import CocktailInsturen from './pages/public/CocktailInsturen.jsx';
import Iwsc2026 from './pages/public/Iwsc2026.jsx';
import NotFound from './pages/public/NotFound.jsx';

// Niet lazy: een lazy route met <Suspense> laat de hydratie van de vooraf
// gemaakte HTML mislukken (die mist de Suspense-markeringen). mapbox-gl zit
// via AroundTheWorld toch al in de hoofdbundel.
import Relatiegeschenken from './pages/public/Relatiegeschenken.jsx';
import WinkelsEnRestaurants from './pages/public/WinkelsEnRestaurants.jsx';

// Fallback tijdens het laden van die mapbox-gl-chunk: zonder dit voelt de
// pagina aan alsof de site vastloopt (leeg wit scherm terwijl er wordt gewacht).
function RouteLoading() {
  return (
    <div style={{
      minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'var(--warm-wit)', color: 'var(--olijf-zwart)',
    }}>
      <style>{'@keyframes sappie-spin { to { transform: rotate(360deg); } }'}</style>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 32, height: 32, margin: '0 auto 16px',
          border: '3px solid var(--ink-16)', borderTopColor: 'var(--citroengeel)',
          borderRadius: '50%', animation: 'sappie-spin 0.8s linear infinite',
        }} />
        <p style={{
          fontFamily: 'var(--font-display)', fontSize: '0.8125rem', fontWeight: 700,
          letterSpacing: '0.14em', textTransform: 'uppercase', margin: 0,
        }}>
          Even geduld&hellip;
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Homepage />} />
          <Route path="/productie" element={<Productie />} />
          <Route path="/winkels-en-restaurants" element={<WinkelsEnRestaurants />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/bestellen" element={<Bestelformulier />} />
          {/* Deze URL staat op een fysieke QR-code van de oude website — moet exact kloppen. */}
          <Route path="/welkom-bij-sappie" element={<Welkom />} />
          {/* Vorige interne route: laten doorverwijzen i.p.v. verwijderen. */}
          <Route path="/welkom" element={<Navigate to="/welkom-bij-sappie/" replace />} />
          <Route path="/siroop-bestellen" element={<SiroopBestellen />} />
          {/* Testomgeving om te delen: toont de volledige bestelflow terwijl
              /siroop-bestellen nog de "komt binnenkort"-melding houdt. */}
          <Route path="/sirooptestomgeving" element={<SiroopBestellen testmodus />} />
          <Route path="/algemene-voorwaarden" element={<AlgemeneVoorwaarden />} />
          <Route path="/privacy-statement" element={<PrivacyStatement />} />
          {/* Staat in SiteNav als uitklapitem onder Reviews. */}
          <Route path="/around-the-world" element={<AroundTheWorld />} />
          {/* Cocktails staan in SiteNav; insturen via de tekst onder de kop van /cocktails/. */}
          <Route path="/cocktails" element={<DrankOverzicht key="c" soort="c" />} />
          <Route path="/cocktails/:slug" element={<DrankDetail key="c" soort="c" />} />
          <Route path="/selectie" element={<Selectie />} />
          <Route path="/cocktail-insturen" element={<CocktailInsturen />} />
          {/* Nog zonder inhoud; bewust niet in het hoofdmenu. */}
          <Route path="/iwsc-2026" element={<Iwsc2026 />} />
          <Route path="/relatiegeschenken" element={<Relatiegeschenken />} />
          {/* Elk onbekend adres. Wordt als dist/404.html geprerenderd (status 404 via _redirects). */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
