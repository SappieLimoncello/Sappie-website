import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Instagram } from 'lucide-react';
import { SiteNav } from '../../components/SiteNav.jsx';
import { useRandomMark } from '../../hooks/useRandomMark';
import '../../styles/reviews.css';
import { usePageMeta } from '../../hooks/usePageMeta';

// Crème lijkt veel op de achtergrond, dus die komt maar één keer per negen kaarten terug.
const THEMES = ['geel', 'blauw', 'sage', 'groen', 'blauw', 'geel', 'groen', 'sage', 'creme'];
const PALET = ['geel', 'blauw', 'sage', 'groen', 'creme'];
const SIZES = ['normal', 'tall', 'short'];

const RAW_REVIEWS = [
  { name: 'Josefien van Tilburg', when: 'december 2026', text: 'Dit jaar stond er met kerst limoncello van Sappie op tafel. Echt een aanrader!' },
  { name: 'paul disseldorp', when: 'december 2026', text: 'Verreweg de lekkerste die ik ooit gedronken heb!' },
  { name: 'Linda', when: 'november 2026', text: 'Heerlijke zoete en frisse limoncello. Lekker uit de vriezer. Dat kan bij deze limoncello van Sappie. Als je van limoncello houdt moet je deze zeker proberen!!' },
  { name: 'LEF Makelaars', when: 'september 2026', text: 'Team LEF Makelaars drinkt deze zomer écht Utrechtse limoncello (& limoncello spritz); dus wat ons betreft is de zomer nog láng niet voorbij :) Dit overheerlijke drankje is niet alleen een feest om te drinken maar ook om uit te pakken; dankjewel voor alle moeite, voor het snelle en persoonlijke contact en sowieso voor het gezellig zomerse resultaat! ...én het flesje heerlijk verfrissende limo erbij niet te vergeten, wij zijn fan!' },
  { name: 'Roan Faber', when: 'september 2026', text: 'Het is echt een hele lekkere limoncello. De beste die ik tot nu toe heb gedronken. Leuk ook dat het echt vanuit Utrecht komt.' },
  { name: 'Nina Dresselhuys', when: 'september 2026', text: 'Zeer lekkere limoncello, zeker aan te raden!!!!!' },
  { name: 'Dr. de Wit', when: 'augustus 2026', text: 'De limonade is erg lekker 😊' },
  { name: 'Mike Meijer', when: 'augustus 2026', text: 'Ik heb de siroop nu een paar keer gehad en ik ben er dol op. Vooral lekker met een beetje koolzuurhoudend water. Top mannen!' },
  { name: 'Casper Bergenhenegouwen', when: 'augustus 2026', text: 'Lekker, goed te nippen en te shotten. Zowel warm als koud smaakvol. Mijn nieuwe favoriet, en dan ook nog eens uit Utreg!!!' },
  { name: 'Machteld Menkveld', when: 'augustus 2026', text: 'Deze fles werd aangeraden bij de una mas, we hebben dit cadeau gegeven aan vrienden die in Utrecht zijn komen wonen. Super tevens met deze heerlijke limoncello, gaan we zeker vaker halen!' },
  { name: 'arjen blok', when: 'augustus 2026', text: 'Leuk dat je van die bijpassende citroenglazen hebt, past mooi bij het product' },
  { name: 'Mik', when: 'augustus 2026', text: 'Попробовал Лимончелло у ребят - очень вкусно, оригинальный букет! Рекомендую, даже лучше чем в Неаполе!' },
  { name: 'Zindaba Juliet Chongwe', when: 'augustus 2026', text: "It's such a nice taste, easy on the mouth and lovely flavor. Hope to try it again" },
  { name: 'federico cioci', when: 'augustus 2026', text: 'Limoncello squisito, dal sapore estremamente delicato e raffinato. Davvero fantastico! 👏' },
  { name: 'niels seriere', when: 'mei 2026', text: 'Ik heb meerdere keren zelf limoncello gemaakt maar deze was echt lekker. Ik heb met de maker gepraat en ik was echt onder de indruk. Hij wist alles en ik ga zeker vaker kopen' },
  { name: 'Martijn Sterk', when: 'mei 2026', text: 'Smaakt goed, en een leuk lokaal product!' },
  { name: 'Timothy Davis', when: 'mei 2026', text: "Best limoncello I've had in the Netherlands" },
  { name: 'Andrea Kenter', when: '2025', text: 'Delicious limoncello, perfectly balanced between tart and fresh. Made in Utrecht of real Amalfi lemons!' },
  { name: 'Lauren Magcalas', when: 'januari 2026', text: 'Very easy to drink!' },
  { name: 'nicole el murr', when: '2025', text: 'great limoncello from utrecht!!' },
  { name: 'Jochem van Iterson', when: 'april 2026', text: 'Deze limoncello is echt top! Lekker fris en goed in balans. Ik raad dit lokale product uit Utrecht zeker aan!' },
  { name: 'Marco Jonkers', when: 'juni 2026', text: 'De beste limoncello uit de regio!' },
  { name: 'Evert ten Ham', when: 'mei 2026', text: 'Eindelijk een limoncello, die niet alcoholisch proeft.' },
  { name: 'Jeffrey de Boer', when: 'juli 2026', text: 'Hadden in een kwartier een fles op. Lekker fris en zacht. Waren er zeer over te spreken.' },
  { name: 'Algernon Yearwood', when: 'juli 2026', text: 'Vandaag fles open gebroken. Heerlijk bij de bbq! Lekker fris en smaakvol!' },
  { name: 'Rob Jansen', when: 'juni 2026', text: 'Na jaren zoeken naar een echte goeie limoncello, heb ik er eindelijk een gevonden. Zacht van smaak, een mooie balans van zoet en zuur!' },
  { name: 'Vera ten', when: '2025', text: 'Limoncello gemaakt van echte Amalfi citroenen, erg lekker!' },
  { name: 'Theo van den Broek', when: '2025', text: 'Deze is de moeite wel waard' },
  { name: 'Jacobien Taheij', when: '2025', text: 'Heerlijke, unieke smaak!' },
  { name: 'Hester Schneider', when: '2025', text: 'Boem! Wat een smaakexplosie' },
  { name: 'Cami Tak', when: '2025', text: 'Dit noem ik nou genieten' },
  { name: 'tygo nieuwveen', when: 'juni 2026', text: 'Vorige week ontkurkt toen het erg warm was en ik was blij verrast! Hij is erg fris en zoet! Erg lekker als die ijskoud gedronken wordt.' },
  { name: 'Chris Overduin', when: 'mei 2026', text: 'Ambachtelijk en puur, precies hoe limoncello hoort te zijn.' },
  { name: 'Felix Maas', when: '2025', text: 'Heerlijke Limoncello, heb er al een hoop glaasjes van op!' },
  { name: 'Norine El Ghazi', when: 'januari 2026', text: 'Lekker drankje, niets meer aan doen!' },
  { name: 'Lynke Hemstra', when: '2025', text: 'Hele lekkere limoncello, echt een aanrader!' },
  { name: 'Josephine W', when: '2025', text: 'Heerlijk zachte, lokaal geproduceerde limoncello die het beste smaakt als je hem ijskoud drinkt. Ook origineel om cadeau te geven!' },
  { name: 'Wendy Disseldorp', when: '2025', text: 'Mooie smaak, Sappie limoncello! Zacht, vol, tintelend.' },
  { name: 'Josephine Hilberink', when: '2025', text: 'Mijn favoriete limoncello-merk! :)' },
  { name: 'Muriël Maas', when: 'januari 2026', text: 'Heerlijk! Ik heb gelijk zin in de zomer!' },
  { name: 'Diederik Roest', when: '2025', text: 'Echte handgemaakte limoncello, met een heerlijke, complexe smaak! En dat lokaal en met passie geproduceerd.' },
  { name: 'Max Nierkes', when: 'januari 2026', text: 'Ontzettend lekkere limoncello, het brandt niet en heerlijk om te nippen' },
  { name: 'Joris Liesveld', when: '2025', text: 'Erg lekkere en stroperige limoncello. Ook leuk dat het echt in Utrecht gemaakt wordt.' },
  { name: 'Iris Dijksman', when: '2025', text: 'Heerlijke limoncello van Utrechtse bodem. Je proeft dat het handgemaakt is! Enorm lekker.' },
  { name: 'Yoshua Meeuwenoord', when: '2025', text: 'Heerlijk, nog nooit zulke lekkere limoncello gedronken' },
  { name: 'Gert-Jan van de Veen', when: '2025', text: 'Nog niet eerder zo’n lekkere limoncello gedronken. Je moet er nu nog wel even voor naar het mooie "Utereg" rijden, maar dat is het zeker waard.' },
  { name: 'Niek van Engelen', when: '2025', text: 'Ik heb wel eens eerder limoncello gehad, maar dit slaat alles. Maar serieus, echt heerlijke limoncello. Drinkt heerlijk zacht, als lekker borreltje of gewoon een shotje. Het is een super limoncello, ambachtelijk gemaakt van met de hand geplukte Italiaanse citroenen.' },
  { name: 'Hein van den brink', when: '2025', text: 'Lekkerste limoncello van Utereg! Ik hou al van limoncello, maar zo zacht als deze heb ik niet eens in Italië gehad!' },
  { name: 'Lotte Jansen', when: '2025', text: 'Zacht in het keeltje en een smaak waar je u tegen zegt. Lang geleden dat ik zo’n lekkere limoncello heb gedronken! Als ik een limoncello moest aanraden is het deze. Prijs kwaliteit verhouding, die is hier goed, die is hier top!' },
  { name: 'ouasman', when: 'mei 2026', text: 'De siroop gekocht. Deze wordt gemaakt van dezelfde citroenen. Zeer lekker, was erg tevreden. Best duurzaam zo.' },
  { name: 'margot Nexus2015', when: 'januari 2026', text: 'Heerlijke limoncello, echt een aanrader!' },
  { name: 'Amy', when: '2025', text: 'Lekkerste limoncello ooit! Ik zou het iedereen aanraden.' },
  { name: 'daan sleijpen', when: 'mei 2026', text: 'Zalig en echt Utregs... Heerlijke limoncello!' },
  { name: 'Henk Glaudemans', when: '2025', text: 'Deze limoncello is erg verrassend. Wordt met de hand gemaakt in Utrecht en dat proef je.' },
  { name: 'Tijmen Vis', when: 'mei 2026', text: 'Oprecht echt ontzettend goeie limoncello :))' },
  { name: 'Niek Yra', when: 'januari 2026', text: 'Hele fijne zachte limoncello met een prachtige natuurlijke kleur, en óók tof is de focus op duurzaamheid met bonus hun biologische limonade. Doe maar een doosje, van beide!' },
  { name: 'Tim Pijnenburg', when: 'mei 2026', text: 'Hele lekkere limoncello, smaakt echt naar limoenen, goed zoet, goed sappig en perfect niveau alcohol, sterk staaltje vakmanschap!' },
  { name: 'Puck Feitz', when: 'mei 2026', text: 'Ge wel dig. Geen andere woorden voor. Ik hou niet van limoncello maar dit... echt top! Ik denk vanaf nu alleen maar dit.. echt holy moly' },
  { name: 'Mick Dingemans', when: 'juni 2026', text: 'Heerlijke frisse smaak! Aanrader om in je restaurant te schenken!' },
  { name: 'Laura Henrar', when: '2025', text: 'Wat een heerlijk zachte limoncello! Overwint alle verwachtingen en nog meer. Raad deze likeur zeker aan.' },
  { name: 'Kyra van Zeeland', when: 'mei 2026', text: 'Lekkere frisse limoncello! Als ik nog eens in Utrecht kom, gaat hier zeker een flesje van mee!! De siroop die gemaakt wordt van de overgebleven citroenen is overigens ook echt een aanrader en lekker milieubewust. :)' },
  { name: 'Puck Roos', when: 'mei 2026', text: 'Met Sappie voelt zelfs een regenachtige dag aan als zomer! Heerlijke limoncello, ik kan het iedereen aanraden.' },
  { name: 'Christina Petrou', when: 'september 2026', text: 'Such a good limoncello, amazing flavour and high percentage!!' },
  { name: 'Davide Viscardi', when: 'juli 2026', text: 'Il sapore di Amalfi in Olanda senza accorgersi di lasciare l\'Italia. Perfetto da bere da solo o per creare altri drink (Limoncello Spritz é la cosa migliore!) Se passate a Utrecht e vi piacciono i drink, questa é una sosta obbligatoria!' },
  { name: 'bleeg deegrol', when: '2025', text: 'Lekker jochie!' },
];

const REVIEWS = RAW_REVIEWS.map((r, i) => ({
  ...r,
  stars: 5,
  theme: THEMES[i % THEMES.length],
  size: SIZES[i % SIZES.length],
}));

function useIsMobile(breakpoint) {
  const query = `(max-width: ${breakpoint}px)`;
  // Eerst desktop (zoals de vooraf gemaakte HTML), direct na het laden de echte breedte.
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setIsMobile(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return isMobile;
}

function Star({ on }) {
  return (
    <span className={`rev__star rev__star--${on ? 'on' : 'off'}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77 5.82 21l1.18-6.86-5-4.87 7.1-1.01z" />
      </svg>
    </span>
  );
}

function PageHead() {
  const markColor = useRandomMark();
  return (
    <header className="ph ph--statement">
      <span className="ph__eyebrow">Reviews</span>
      <h1 className="ph__title ph__title--big">Wat vindt men van <span className={`ph__mark ${markColor}`}>Sappie?</span></h1>
      <p className="ph__body">
        Op onze{' '}
        <a href="https://g.page/r/CbZKNCG-3TEgEBE" target="_blank" rel="noreferrer" className="wc-link">Google-pagina</a>{' '}
        hebben we 70 reviews van 5 sterren!
        Hieronder staan ze allemaal weergegeven.
      </p>
    </header>
  );
}

function ReviewCard({ r, index, onOpen }) {
  const ref = useRef(null);
  const raf = useRef(0);

  const measure = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const grid = el.parentElement;
      const rowH = parseFloat(getComputedStyle(grid).gridAutoRows) || 6;
      const gap = parseFloat(getComputedStyle(grid).rowGap) || 0;
      el.style.alignSelf = 'start';
      el.style.gridRowEnd = 'auto';
      const h = el.getBoundingClientRect().height;
      el.style.gridRowEnd = 'span ' + Math.ceil((h + gap) / (rowH + gap));
      el.style.alignSelf = '';
    });
  };

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (ref.current) ro.observe(ref.current);
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    return () => { cancelAnimationFrame(raf.current); ro.disconnect(); window.removeEventListener('resize', measure); };
  });

  return (
    <button
      ref={ref}
      type="button"
      data-idx={index}
      className={`rev rev--${r.theme} rev--${r.size}`}
      onClick={onOpen}
      aria-label={`Lees de review van ${r.name}`}
    >
      <div className="rev__stars" aria-label={`${r.stars} van 5 sterren`}>
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} on={n <= r.stars} />)}
      </div>
      <p className="rev__text">{r.text}</p>
      <div className="rev__foot">
        <span className="rev__name">{r.name}</span>
      </div>
    </button>
  );
}

function ReviewModal({ list, index, onClose, onPrev, onNext }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext]);

  if (index == null) return null;
  const r = list[index];
  return (
    <div className="modal" onClick={onClose}>
      <button type="button" className="modal__nav modal__nav--prev" onClick={(e) => { e.stopPropagation(); onPrev(); }} aria-label="Vorige review">&lsaquo;</button>
      <div className={`modal__card modal__card--${r.theme}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal__close" onClick={onClose} aria-label="Sluiten">&times;</button>
        <div className="rev__stars" aria-label={`${r.stars} van 5 sterren`}>
          {[1, 2, 3, 4, 5].map((n) => <Star key={n} on={n <= r.stars} />)}
        </div>
        <p className="modal__text">{r.text}</p>
        <div className="modal__meta">
          <span className="modal__name">{r.name}</span>
          <span className="modal__when">Review van Google &middot; {r.when}</span>
        </div>
      </div>
      <button type="button" className="modal__nav modal__nav--next" onClick={(e) => { e.stopPropagation(); onNext(); }} aria-label="Volgende review">&rsaquo;</button>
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

const PAGE_SIZE = 10;

// De muur is een CSS-grid-masonry: de hoogte van elke kaart bepaalt in welke
// rij/kolom de volgende kaart terechtkomt, dus vooraf is niet te berekenen
// welke kaart onder welke komt. Daarom meten we na het echte renderen de
// werkelijke positie van elke kaart en herstellen we alleen kleuren die
// toevallig direct onder elkaar in dezelfde kolom zijn beland.
function useWallThemeFix(wallRef, visibleList) {
  const [themes, setThemes] = useState(() => visibleList.map((r) => r.theme));

  useEffect(() => {
    setThemes((prev) => {
      if (prev.length === visibleList.length) return prev;
      return visibleList.map((r, i) => prev[i] ?? r.theme);
    });
  }, [visibleList.length]);

  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    let raf = 0;
    const fix = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const cards = Array.from(wall.querySelectorAll('[data-idx]'));
        if (cards.length < 2) return;
        const pos = cards.map((el) => {
          const r = el.getBoundingClientRect();
          return { idx: Number(el.dataset.idx), left: Math.round(r.left), top: r.top, bottom: r.bottom };
        }).sort((x, y) => x.idx - y.idx);
        const kolommen = [...new Set(pos.map((p) => p.left))].sort((x, y) => x - y);
        // Buren: de kaart direct erboven en eronder, en de kaarten ernaast
        // die op dezelfde hoogte staan. Die krijgen nooit dezelfde kleur.
        // De kaart twee plekken erboven liever ook niet.
        const buren = pos.map((p) => {
          const k = kolommen.indexOf(p.left);
          const kolom = pos.filter((q) => q.left === p.left);
          const boven = kolom.filter((q) => q.bottom <= p.top + 1).sort((x, y) => y.bottom - x.bottom);
          const onder = kolom.filter((q) => q.top >= p.bottom - 1).sort((x, y) => x.top - y.top);
          const naast = pos.filter((q) => q.idx !== p.idx && Math.abs(kolommen.indexOf(q.left) - k) === 1 && q.top < p.bottom && q.bottom > p.top);
          return {
            hard: [boven[0], onder[0], ...naast].filter(Boolean).map((q) => q.idx),
            zacht: [boven[1], onder[1]].filter(Boolean).map((q) => q.idx),
          };
        });
        setThemes((prev) => {
          // Kaarten op volgorde inkleuren; loopt een kaart vast, dan een stap terug.
          // Crème lijkt op de achtergrond: alleen als niets anders past.
          const volgorde = pos.map((p) => p.idx);
          const next = [...prev];
          const telling = {};
          const kandidaten = (idx) => {
            const { hard, zacht } = buren[volgorde.indexOf(idx)];
            const bezet = new Set(hard.map((j) => next[j]).filter(Boolean));
            const liever = new Set(zacht.map((j) => next[j]).filter(Boolean));
            const vrij = PALET.filter((t) => !bezet.has(t));
            const score = (t) => (t === 'creme' ? 1000 : 0) + (liever.has(t) ? 100 : 0) + (telling[t] || 0);
            return vrij.sort((x, y) => score(x) - score(y));
          };
          volgorde.forEach((idx) => { next[idx] = undefined; });
          const opties = [];
          let i = 0;
          let stappen = 0;
          while (i < volgorde.length && i >= 0 && stappen < 5000) {
            stappen += 1;
            const idx = volgorde[i];
            if (!opties[i]) opties[i] = kandidaten(idx);
            const keuze = opties[i].shift();
            if (keuze) {
              next[idx] = keuze;
              telling[keuze] = (telling[keuze] || 0) + 1;
              i += 1;
            } else {
              opties[i] = undefined;
              i -= 1;
              if (i >= 0) { telling[next[volgorde[i]]] -= 1; next[volgorde[i]] = undefined; }
            }
          }
          if (i < volgorde.length) return prev;
          const changed = next.some((t, j) => t !== prev[j]);
          return changed ? next : prev;
        });
      });
    };
    fix();
    const ro = new ResizeObserver(fix);
    ro.observe(wall);
    // Kaarten stellen hun hoogte in het raster pas later in (style: grid-row-end),
    // en het lettertype laadt later: na elke verschuiving opnieuw controleren.
    const mo = new MutationObserver(fix);
    mo.observe(wall, { subtree: true, attributes: true, attributeFilter: ['style'] });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fix);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); };
  }, [visibleList.length]);

  return themes;
}

export default function Reviews() {
  usePageMeta({
    title: 'Reviews | Sappie Limoncello',
    description: 'Hier lees je wat klanten van onze limoncello vinden, met 70 vijfsterrenreviews van onze Google-pagina.',
    path: '/reviews/',
  });
  const [open, setOpen] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const list = REVIEWS;
  const go = (d) => setOpen((i) => (i == null ? i : (i + d + list.length) % list.length));

  const isMobile = useIsMobile(760);
  const visibleList = isMobile ? list.slice(0, visibleCount) : list;
  const remaining = list.length - visibleCount;
  const hasMore = isMobile && remaining > 0;
  const nextBatch = Math.min(PAGE_SIZE, remaining);

  const wallRef = useRef(null);
  const wallThemes = useWallThemeFix(wallRef, visibleList);

  return (
    <>
      <SiteNav />
      <PageHead />
      <div className="wall" ref={wallRef}>
        {visibleList.map((r, i) => (
          <ReviewCard key={i} r={{ ...r, theme: wallThemes[i] ?? r.theme }} index={i} onOpen={() => setOpen(i)} />
        ))}
      </div>
      {hasMore && (
        <button type="button" className="wall__more" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
          Nog {nextBatch} weergeven <ChevronDown size={18} />
        </button>
      )}
      <SiteFooter />
      <ReviewModal list={list} index={open} onClose={() => setOpen(null)} onPrev={() => go(-1)} onNext={() => go(1)} />
    </>
  );
}
