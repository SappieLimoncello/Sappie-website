import { useEffect, useState } from 'react';

const MARK_VARIANTS = ['', 'blue', 'green-dark'];

/**
 * Random ph__mark modifier class, rolled once per mount (so every page load gets a fresh color).
 * Pas na het laden gekozen: de eerste weergave moet gelijk zijn aan de vooraf gemaakte HTML.
 */
export function useRandomMark() {
  const [variant, setVariant] = useState('');
  useEffect(() => { setVariant(MARK_VARIANTS[Math.floor(Math.random() * MARK_VARIANTS.length)]); }, []);
  return variant ? `ph__mark--${variant}` : '';
}
