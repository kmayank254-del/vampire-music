import {approach,estimator,reporting} from './promotion.mjs';
import {youtubeSettings as cfg} from './youtube-config.mjs';
import {money} from './youtube-model.mjs';
export function youtubePage(quoteUrl) {
  const cards=cfg.packages.filter(p=>p.id!=='custom').map(p=>`<article class="price-card yt-card">
  <h3>${p.name}</h3><p class="price"><b>${p.fee==null?'Custom pricing':money(p.spend+p.fee)}</b></p>
  ${p.days?`<p>Ad spend <strong>${money(p.spend)}</strong><br>Management fee <strong>${money(p.fee)}</strong><br>${p.days} days</p>`:''}
  <ul>${p.features.map(f=>'<li>'+f+'</li>').join('')}</ul>
  <a class="btn" href="#campaign-calculator" data-pick="${p.id}" aria-label="Select Package: ${p.name}">Select Package</a>
  ${p.id==='enterprise'?'<a class="under" data-pick="enterprise" href="#booking-name">Request a Quote</a>':''}</article>`).join('');
  return `${approach}${estimator}<h2>YouTube Advertising Packages</h2><p class="intro">Choose a fixed package below or apply a custom budget from the planner above. Listed package prices include ad spend and management, before applicable taxes.</p>
  <div class="yt-grid">${cards}</div>
  <form id="youtube-booking" method="post" action="/api/inquiries">
  <input type="hidden" name="service" value="Music marketing"><input type="hidden" name="bookingType" value="youtube-promotion">
  <div class="yt-panel"><p class="eyebrow" style="justify-self:start;margin:0">Step 1 · Package &amp; Formats</p><h2 id="campaign-calculator" tabindex="-1">Campaign calculator</h2>
  <label>Package<select name="packageId">${cfg.packages.map(p=>'<option value="'+p.id+'">'+p.name+'</option>').join('')}</select></label>
  <label hidden id="budget-field">Custom ad spend (₹)<input type="number" name="budget" min="0.01" max="999999999" step=".01" inputmode="decimal"></label>
  <fieldset id="yt-formats"><legend>Eligible ad formats</legend></fieldset>
  <div id="campaign-tiles" class="yt-metrics-grid" aria-hidden="true"></div>
  <output id="campaign-result" aria-live="polite"></output>
  <p id="rate-note">${cfg.rateLabel} estimates divide media spend equally across selected formats. Actual delivery depends on the auction and audience. Views and impressions are estimates, never guaranteed.</p></div>
  <div class="yt-panel"><p class="eyebrow" style="justify-self:start;margin:0">Step 2 · Video &amp; Targeting Brief</p><h2>Campaign booking request</h2>
  <label>Your name<input id="booking-name" autocomplete="name" name="name" required maxlength="120"></label>
  <label>Email<input type="email" autocomplete="email" name="email" required maxlength="254"></label>
  <label>Artist or label name<input name="project" required maxlength="160"></label>
  <label>WhatsApp number (with country code)<input name="phone" type="tel" autocomplete="tel" maxlength="30" required></label>
  <label>YouTube video URL<input name="video" type="url" placeholder="https://www.youtube.com/watch?v=…" maxlength="350" required></label>
  <label>Music genre<input name="genre" required maxlength="100"></label><label>Language<input name="language" required maxlength="100"></label>
  <label>Target location<input name="location" required maxlength="100"></label>
  <label>Desired view goal (optional)<input name="goal" type="number" min="1" max="999999999" step="1"></label>
  <label>Selected media spend (₹, synced from Step 1)<input name="mediaBudget" type="number" min="0.01" step=".01" max="999999999"></label>
  <label>Preferred campaign start date<input name="startDate" type="date" required></label>
  <label>Additional campaign notes (optional)<textarea name="brief" maxlength="900" placeholder="Share target audience notes, vertical Shorts cut details or release timing."></textarea></label>
  <button type="submit" disabled>Send booking request</button><div role="status" id="booking-status"></div>
  <p>Prefer WhatsApp? <a class="under" href="${quoteUrl}" target="_blank" rel="noopener noreferrer">Request a campaign quote ↗</a></p></div></form>
  ${reporting}<script type="module" src="/youtube-client.mjs?v=20261231m3"></script>`;
}
