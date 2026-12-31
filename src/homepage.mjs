import {artistCard,snapshotNote} from './portfolio.mjs';
import {storeMarquee} from './stores.mjs';
import {artists} from './content.mjs';

// Add each client's approved wording in the optional review field.
const clients = [
  {name:'Mayank Manan',review:'A complete solution for music distribution and digital marketing. A great platform for artists looking to grow their presence in the music industry.'}, {name:'Mohan Londhe',review:'Vampire Music Company makes music distribution simple and hassle-free. Their support and commitment to artists are truly impressive.'}, {name:'Amit Salunkhe',review:'Excellent music distribution service with a smooth release process and reliable support. A great platform for independent artists.'},
  {name:'Kishore Kakade',review:'Professional service, transparent communication, and a dedicated approach to music promotion. Highly recommended for artists and record labels.'}, {name:'Sanjay Kangbam',review:'Vampire Music Company is my first choice for music distribution.'}
];

const iconDistribution = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75" stroke-opacity=".95"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 3a9 9 0 0 1 9 9" stroke="#f0dcff" stroke-width="2" stroke-linecap="round"/><path d="M6.8 17.2A7.5 7.5 0 0 1 5.5 12" stroke="#f0dcff" stroke-width="1.5" stroke-linecap="round"/></svg>`;
const iconMarketing = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 15.5V9.5a1 1 0 0 1 1-1h3.2L16.5 4v17l-8.3-4.5H5a1 1 0 0 1-1-1Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M19.2 8.4a5.5 5.5 0 0 1 0 8.2" stroke="#f0dcff" stroke-width="1.9" stroke-linecap="round"/><path d="M8.5 16.5 9.6 20" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>`;

const services = [
  ['Music Distribution','Deliver your recordings to streaming platforms and manage metadata, royalties and rights.','/music-distribution','Distribution & rights',iconDistribution],
  ['Music Marketing','Promote your release with Meta Ads for Spotify or YouTube Ads for your music video.','/music-marketing','Promotion & campaigns',iconMarketing],
];
const steps = [
  ['Share your brief','Tell us about your music, goals and release timeline.'],
  ['Choose your services','Discuss which services, deliverables and dates fit your project.'],
  ['Prepare your release','Gather masters, artwork, credits and the campaign assets you need.'],
  ['Launch and review','Coordinate delivery and review the reporting agreed for your project.']
];
const proofStats = [
  ['230+','Global streaming & social platforms'],
  ['100%','Net artist royalties retained'],
  ['1.2M+','Peak monthly listeners on roster'],
  ['Quarterly','Transparent royalty reporting']
];

export function homepage(hero) {
  const cards = services.map(([name,copy,url,scope,icon])=>`<article class="service-card"><span class="icon" aria-hidden="true">${icon}</span><h3><a href="${url}">${name}</a></h3><p>${copy}</p><span class="tag">${scope}</span><a class="card-link" href="${url}">Explore ${name} →</a></article>`).join('');
  const statsBar = `<section class="proof-strip" aria-label="Key platform highlights"><dl class="proof-grid">${proofStats.map(([num,label])=>`<div><dt>${label}</dt><dd>${num}</dd></div>`).join('')}</dl></section>`;
  const clientCards = clients.map(({name,review})=>{
    const initials=name.split(' ').map(part=>part[0]).join('');
    return `<li><span class="credit-initials" aria-hidden="true">${initials}</span><div><strong>${name}</strong>${review ? '<blockquote>'+review+'</blockquote>' : ''}</div></li>`;
  }).join('');
  const profiles = artists.map(artistCard).join('');
  return hero.replace('<!-- store logos -->',storeMarquee())+statsBar+`<section id="services"><div class="section-title"><p class="eyebrow">Our Services</p><h2>One platform for every<br> stage of your release.</h2></div><div class="service-grid">${cards}</div></section>
  <section class="shade" id="artists"><div class="section-row"><div><h2>Our Distribution Portfolio</h2><p>${snapshotNote}</p></div><a class="text-link" href="/portfolio">View full portfolio</a></div><div class="profile-grid">${profiles}</div></section>
  <section><div class="section-title"><h2>How It Works</h2></div><ol class="steps">${steps.map(([heading,copy])=>`<li><h3>${heading}</h3><p>${copy}</p></li>`).join('')}</ol></section>
  <section id="success-stories" class="shade" aria-labelledby="stories-title"><div class="section-title"><h2 id="stories-title">Success Stories</h2><p>Meet our clients. From all of us at Vampire Music Company, thank you for choosing to work with us.</p></div>
  <div class="review-carousel" role="region" aria-label="Client reviews">
    <ul class="client-credits">${clientCards}</ul>
    <div class="review-controls" hidden><button type="button" data-step="-1" aria-label="Previous review">Previous</button>
    <span class="review-position"></span><button type="button" data-step="1" aria-label="Next review">Next</button>
    <button type="button" class="rotation">Pause</button></div></div>
  <details class="review-panel"><summary>Share your experience</summary><form id="inquiry" action="/api/inquiries" method="post">
      <input type="hidden" name="service" value="Client review"><label>Your name or artist credit<input name="name" required maxlength="120"></label><label>Email for follow-up<input name="email" type="email" required maxlength="254"></label>
      <label>Release title<input name="project" required maxlength="160"></label><label>Your review<textarea name="message" required maxlength="4000"></textarea></label>
      <p>Reviews go privately to our team. We’ll confirm the wording and credit with you before publication.</p><button type="submit">Submit review</button><p role="status" id="status"></p></form></details></section>
  <section class="closing" id="contact"><h2>Ready for your next release?</h2><p>Tell us about your music and the support you need.</p><a class="btn" href="/contact">Get in touch</a></section>`;
}
