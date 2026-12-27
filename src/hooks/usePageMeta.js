import { useEffect } from 'react';
import { OG, SITE_URL } from '../lib/fotos';

function setMeta(selector, attr, key, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

// JSON-LD van de pagina zelf (WebPage met primaryImageOfPage), naast het
// Organization-blok uit index.html.
function setPaginaJsonLd(data) {
  let el = document.head.querySelector('script#ld-pagina');
  if (!data) { el?.remove(); return; }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'ld-pagina';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Zet per pagina een eigen titel, omschrijving, canonical en og-gegevens in
 * de <head>. index.html bevat de homepage-waarden als standaard; zonder deze
 * hook zou elke pagina die erven (en dus naar de homepage als canonical
 * wijzen). scripts/prerender.mjs legt de head vast nadat deze hook gedraaid
 * heeft, zodat Google de juiste waarden al in de platte HTML ziet.
 *
 * path: het pad van de pagina zelf, bijv. '/reviews/' (met slash aan het eind). Laat weg bij noindex.
 * noindex: true voor pagina's die niet in Google horen (bijv. de 404-pagina).
 * image: deelafbeelding { url, w, h, alt }, bijv. uit OG in src/lib/fotos.js
 *   (standaard de fles). Wordt og:image (met maten en alt) en
 *   primaryImageOfPage in de JSON-LD.
 * canonicalPath: optioneel; houdt ook bij noindex een canonical (bijv.
 *   /selectie/ wijst naar /cocktails/).
 * ogTitle: optioneel andere og:title dan de <title>.
 */
export function usePageMeta({
  title, description, path, noindex = false, image = OG.fles, canonicalPath, ogTitle,
}) {
  useEffect(() => {
    document.title = title;
    if (description) {
      setMeta('meta[name="description"]', 'name', 'description', description);
      setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    }
    setMeta('meta[property="og:title"]', 'property', 'og:title', ogTitle || title);
    const beeldUrl = `${SITE_URL}${image.url}`;
    setMeta('meta[property="og:image"]', 'property', 'og:image', beeldUrl);
    setMeta('meta[property="og:image:width"]', 'property', 'og:image:width', String(image.w));
    setMeta('meta[property="og:image:height"]', 'property', 'og:image:height', String(image.h));
    setMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', image.alt);

    if (noindex) {
      setMeta('meta[name="robots"]', 'name', 'robots', 'noindex');
      if (canonicalPath) setCanonical(`${SITE_URL}${canonicalPath.replace(/\/*$/, '/')}`);
      else document.head.querySelector('link[rel="canonical"]')?.remove();
      setPaginaJsonLd(null);
    } else {
      document.head.querySelector('meta[name="robots"]')?.remove();
      if (path) {
        // Altijd met slash aan het eind: Netlify serveert elke pagina als map
        // (/reviews/index.html) en stuurt /reviews door naar /reviews/.
        const url = `${SITE_URL}${path.replace(/\/*$/, '/')}`;
        setCanonical(url);
        setMeta('meta[property="og:url"]', 'property', 'og:url', url);
        setPaginaJsonLd({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          url,
          name: title,
          ...(description ? { description } : {}),
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: beeldUrl,
            width: image.w,
            height: image.h,
            caption: image.alt,
          },
        });
      }
    }
  }, [title, description, path, noindex, image, canonicalPath, ogTitle]);
}

export default usePageMeta;
