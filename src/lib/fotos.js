// Alle inhoudelijke foto's van de site, op één plek.
//
// Elke foto staat in public/images als <naam>.jpg (de grootste breedte, max.
// 1600 px) met kleinere varianten <naam>-600.jpg en <naam>-1200.jpg, en
// dezelfde set als .webp. Het grote origineel staat in bronbestanden/
// (buiten de build). Zo heeft elke foto één vast adres, dat ook in de
// sitemap, og:image en JSON-LD gebruikt wordt.
//
// Nieuwe foto: varianten maken op 600, 1200 en 1600 px (jpg + webp),
// hier toevoegen en in de pagina <Foto foto={FOTOS.x} alt="..." /> gebruiken.

export const SITE_URL = 'https://www.sappie-limoncello.nl';

const foto = (naam, breedtes, w, h) => ({ naam, breedtes, w, h });

export const FOTOS = {
  gracht: foto('sappie-limoncello-utrechtse-gracht-dom', [600, 1200, 1600], 1600, 1066),
  fles: foto('sappie-limoncello-fles-citroenen', [600, 1200, 1600], 1600, 1067),
  makersDomtuin: foto('sappie-limoncello-oscar-en-jesse-domtuin', [600, 1200, 1600], 1600, 1067),
  makersMetFles: foto('sappie-limoncello-oscar-en-jesse', [600, 1200, 1600], 1600, 1066),
  whitby: foto('sappie-limoncello-whitby-abbey', [600, 1200, 1600], 1600, 1067),
  turijn1: foto('sappie-limoncello-monte-dei-cappuccini-turijn-1', [600, 1200, 1600], 1600, 1282),
  turijn2: foto('sappie-limoncello-monte-dei-cappuccini-turijn-2', [600, 1200, 1600], 1600, 1281),
  tuttiventi: foto('sappie-limoncello-via-tuttiventi', [600, 1200], 1200, 1600),
  siroop: foto('sappie-siroop-fles', [600, 978], 978, 1304),
};

const bestand = (f, breedte, ext) => `/images/${f.naam}${breedte === f.w ? '' : `-${breedte}`}.${ext}`;

/** Vast adres van een foto (grootste jpg). */
export const fotoUrl = (f) => bestand(f, f.w, 'jpg');

/** srcset voor jpg of webp. */
export const fotoSrcset = (f, ext) => f.breedtes.map((b) => `${bestand(f, b, ext)} ${b}w`).join(', ');

// Deelafbeeldingen (og:image), 1200x630, zonder tekst of logo.
const og = (naam, alt) => ({ url: `/images/${naam}-og.jpg`, w: 1200, h: 630, alt });

export const OG = {
  fles: og('sappie-limoncello-fles-citroenen', 'Fles Sappie limoncello met drie citroenen tussen groene planten'),
  makersDomtuin: og('sappie-limoncello-oscar-en-jesse-domtuin', 'Oscar en Jesse, de makers van Sappie limoncello, in de Domtuin in Utrecht'),
  makersMetFles: og('sappie-limoncello-oscar-en-jesse', 'Oscar en Jesse lachend met een fles Sappie limoncello tussen hen in'),
};

// Vaste alt-tekst voor de IWSC-badge: wat er op de badge staat.
export const IWSC_BADGE_ALT = 'IWSC-badge: 93 punten, iwsc.net 2026';
