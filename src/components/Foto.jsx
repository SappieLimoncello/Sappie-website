import React from 'react';
import { fotoSrcset, fotoUrl } from '../lib/fotos';

// Inhoudelijke foto: <picture> met WebP en JPG in 600/1200/1600 px, en altijd
// een gewone src als terugval. De <picture> doet zelf niet mee in de opmaak
// (display: contents), zodat de bestaande CSS op de <img> blijft werken.
export function Foto({ foto, alt, sizes = '100vw', className, style }) {
  return (
    <picture style={{ display: 'contents' }}>
      <source type="image/webp" srcSet={fotoSrcset(foto, 'webp')} sizes={sizes} />
      <img src={fotoUrl(foto)} srcSet={fotoSrcset(foto, 'jpg')} sizes={sizes} alt={alt} className={className} style={style} decoding="async" />
    </picture>
  );
}

export default Foto;
