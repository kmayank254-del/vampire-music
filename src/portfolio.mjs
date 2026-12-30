export const snapshotNote='Artist-wide monthly listeners on Spotify, checked 9 December 2026.';
export function artistCard([name,count,id,image]) {
  return `<a class="profile" data-name="${name}" href="https://open.spotify.com/artist/${id}" target="_blank" rel="noopener noreferrer">
    <img class="artist-image" src="${image}" width="72" height="72" loading="lazy" alt="">
    <span><b>${name}</b><small><strong>${count}</strong> monthly listeners</small><small class="spotify-link">View on Spotify ↗</small></span></a>`;
}
