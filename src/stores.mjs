export const stores = [
  ['spotify','Spotify'], ['youtube-music','YouTube Music'], ['apple-music','Apple Music'],
  ['amazon-music','Amazon Music'], ['facebook','Facebook'], ['deezer','Deezer'],
  ['jiosaavn','JioSaavn'], ['gaana','Gaana'], ['wynk-music','Wynk Music'],
  ['hungama-music','Hungama Music'], ['resso','Resso'], ['shazam','Shazam']
];

export function storeLogos() {
  return `<ul>${stores.map(([slug,name])=>`<li><img src="/stores/${slug}.png" alt="${name}" loading="lazy"></li>`).join('')}</ul>`;
}

export function storeGallery() {
  return `<section class="store-gallery" aria-labelledby="stores-title">
    <h2 id="stores-title">Music stores &amp; platforms</h2>
    ${storeLogos()}
  </section>`;
}
