import {youtubePage} from './youtube-page.mjs';
const campaigns = [
  {name:'Starter', fee:'₹4,999', days:15, songs:2, reels:6, budget:'₹5,000',
    features:['Basic audience research and testing','Campaign monitoring and optimization','Final performance report']},
  {name:'Growth', fee:'₹9,999', days:30, songs:6, reels:12, budget:'₹15,000', recommended:true,
    features:['Detailed audience research','Test multiple audiences and creatives','Retargeting where feasible','Ongoing optimization and weekly updates','Final performance analysis']},
  {name:'Professional', fee:'₹19,999', days:30, songs:12, reels:24, budget:'₹30,000–₹40,000',
    features:['Advanced audience research','Smart-link tracking for each song','Audience and creative testing','Retargeting where feasible','Priority management and dedicated coordination','Optimization, weekly reports and detailed final analysis']}
];
const enquire = subject => 'https://wa.me/918789473568?text='+encodeURIComponent('Hello Vampire Music Company, I would like to enquire about '+subject+'.');

function additionalPromotion() {
  const spotifyTiers = [
    ['10,000', '₹7,000'],
    ['20,000', '₹12,000'],
    ['50,000', '₹22,000'],
    ['1,00,000', '₹40,000']
  ];
  return `<div id="promotion-services" class="promo-block">
    <h2>Playlist and reel promotion</h2>
    <div class="price-grid campaign-plans">
      <article class="price-card">
        <h3>YouTube Playlist Promotion</h3>
        <p class="price"><b>₹22,000</b></p>
        <a class="btn" href="${enquire('YouTube Playlist Promotion at ₹22,000')}">Enquire on WhatsApp</a>
      </article>
      <article class="price-card">
        <h3>Instagram Reel Promotion</h3>
        <p class="price">Starting at <b>₹15,000</b></p>
        <a class="btn" href="${enquire('Instagram Reel Promotion starting at ₹15,000')}">Enquire on WhatsApp</a>
      </article>
      <article class="price-card">
        <h3>Spotify Listener Outreach</h3>
        <p>Ad-driven outreach targets; actual streams depend on organic listener response.</p>
        <ul class="playlist-tiers">${spotifyTiers.map(([target,price])=>`<li>
          <a class="under" href="${enquire('Spotify Listener Outreach campaign ('+target+' target) at '+price)}"
             aria-label="Enquire on WhatsApp about the ${target} target campaign for ${price}">
            <span>${target} target reach</span><strong>${price}</strong>
          </a></li>`).join('')}</ul>
      </article>
    </div>
  </div>`;
}

function metaPlans() {
  const cards = campaigns.map(p=>`<article class="price-card">
    <div class="plan-head"><h3>${p.name}</h3>${p.recommended?'<strong class="tag">Recommended</strong>':''}</div>
    <p class="price"><b>${p.fee}</b> agency fee</p>
    <strong>${p.days} days · ${p.songs} songs · ${p.reels} reels</strong>
    <p>${p.reels/p.songs} promotional reels per song</p>
    <ul>${p.features.map(f=>'<li>'+f+'</li>').join('')}</ul>
    <p>Suggested Meta ad spend (separate)<br><strong>${p.budget}</strong></p>
    <a class="btn" href="${enquire('the '+p.name+' Meta Ads campaign')}" aria-label="Get Started with the ${p.name} Meta Ads campaign">Get Started</a></article>`).join('');
  return `<h2>Spotify promotion with Meta Ads</h2><p class="intro">Real Ads. Real Listeners. Transparent Growth.</p>
    <p>Every package includes Meta campaign setup and management, Instagram Reels and Stories placements, and Spotify smart-link integration.</p>
    <div class="price-grid campaign-plans">${cards}</div>
    <div class="included"><h3>Before your campaign starts</h3><ul>
    <li>Pay ad spend directly through your Meta Ads account.</li><li>Supply your Spotify links and video clips for each song.</li>
    <li>Editing beyond basic ad adaptation may cost extra.</li><li>Your campaign starts once assets, approvals and ad budget are ready.</li>
    <li>Results vary with the track, creative, audience, spend and delivery. Fixed streams, listeners, playlist placements and viral reach cannot be guaranteed.</li></ul></div>`;
}

export function marketingPage(youtube=false) {
  const tabs=[['Meta Ads','/music-marketing'],['YouTube Ads','/music-marketing/youtube-ads']];
  return `<section class="mast"><p class="eyebrow">Music Marketing</p><h1>${youtube?'YouTube Music Video Promotion':'Promote your release.'}</h1><p class="intro">${youtube?'Put your next single in front of listeners on YouTube. Plan the audience and budget, then track what your campaign delivers.':'Choose a campaign for your Spotify release or YouTube music video.'}</p>${youtube?'<div class="actions"><a class="btn" href="#booking-name">Book a Campaign</a><a class="btn secondary" href="#views-estimator">Estimate views</a></div>':''}</section>
  <section><nav class="channel-tabs" aria-label="Marketing services">${tabs.map(([name,url],i)=>`<a href="${url}" ${i===Number(youtube)?'aria-current="page"':''}>${name}</a>`).join('')}<a href="${youtube?'/music-marketing':''}#promotion-services">Playlist &amp; Reel Promotion</a></nav>
  ${youtube?youtubePage(enquire('a YouTube Ads campaign for my music video')):metaPlans()+additionalPromotion()}</section>`;
}
