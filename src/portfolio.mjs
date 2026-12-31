export const snapshotNote='Artist-wide monthly listeners on Spotify, checked 9 December 2026.';
export function artistCard([name,count,id,image]) {
  return `<article class="profile" data-name="${name}">
    <img class="artist-image" src="${image}" width="72" height="72" loading="lazy" alt="">
    <div class="profile-meta">
      <b>${name}</b>
      <small><strong>${count}</strong> monthly listeners</small>
      <div class="profile-links">
        <button type="button" class="preview-chip" data-spotify-preview="${id}" data-artist-name="${name}">▶ Preview</button>
        <a class="spotify-link" href="https://open.spotify.com/artist/${id}" target="_blank" rel="noopener noreferrer">Spotify ↗</a>
      </div>
    </div>
  </article>`;
}
