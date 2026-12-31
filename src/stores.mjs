export const stores = [
  ['spotify','Spotify'], ['youtube-music','YouTube Music'], ['apple-music','Apple Music'],
  ['amazon-music','Amazon Music'], ['instagram','Instagram & Reels'], ['facebook','Facebook'],
  ['jiosaavn','JioSaavn'], ['gaana','Gaana'], ['hungama-music','Hungama Music'],
  ['deezer','Deezer'], ['tidal','TIDAL'], ['shazam','Shazam']
];

export function storeLogos() {
  return `<ul>${stores.map(([slug,name])=>`<li><img src="/stores/${slug}.png" alt="${name}" loading="lazy"></li>`).join('')}</ul>`;
}

export function storeMarquee() {
  const primary = stores.map(([slug,name])=>`<li><img src="/stores/${slug}.png" alt="${name}" loading="eager"></li>`).join('');
  const clone = stores.map(([slug])=>`<li aria-hidden="true"><img src="/stores/${slug}.png" alt="" loading="lazy"></li>`).join('');
  return `<div class="marquee-viewport"><ul class="marquee-track">${primary}${clone}</ul></div>`;
}

export function storeGallery() {
  return `<section class="store-gallery" aria-labelledby="stores-title">
    <h2 id="stores-title">Music stores &amp; platforms</h2>
    ${storeLogos()}
  </section>`;
}
