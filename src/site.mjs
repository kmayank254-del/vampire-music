import {artistCard,snapshotNote} from './portfolio.mjs';
import {marketingPage} from './marketing.mjs';
import {storeGallery} from './stores.mjs';
import {plans, pricing} from './plans.mjs';
import {homepage} from './homepage.mjs';
import {artists, briefs} from './content.mjs';

const whatsapp = 'https://wa.me/918789473568?text=Hello%20Vampire%20Music%20Company%2C%20I%20have%20a%20project%20inquiry.';
const brand = '<a class="brand" href="/" aria-label="Vampire Music Company home"><img class="mark" src="/logo.png" width="40" height="40" alt=""><span>VAMPIRE<small>MUSIC COMPANY</small></span></a>';
const link = (path,text) => `<a class="under" href="${path}">${text}</a>`;
const labels = {
  '/':'Home',
  ...Object.fromEntries(Object.entries(briefs).map(([path,b])=>[path,b.title])),
  '/music-marketing':'Music Marketing',
  '/portfolio':'Our Distribution Portfolio',
  '/#success-stories':'Success Stories',
  '/about':'About Us',
  '/contact':'Contact Us'
};
const pageTitles = {
  ...labels,
  '/music-marketing/youtube-ads': 'YouTube Ads',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms of Service',
  '/admin': 'Lead Inbox Admin'
};

function navLink(href,label,current,className='') {
  const section=current.startsWith('/music-marketing/') && href==='/music-marketing';
  const marker=href===current?' aria-current="page"':section?' aria-current="location"':'';
  return `<a href="${href}" class="${className}"${marker}>${label}</a>`;
}
function navigation(current) {
  return Object.entries(labels).map(([href,label])=>navLink(href,label,current)).join('');
}

function form(title,service,field,prompt) {
  const serviceControl = service
    ? `<input type="hidden" name="service" value="${service}">`
    : '<label>Area of interest<select name="service"><option>General inquiry</option><option>Music distribution</option><option>Music marketing</option></select></label>';
  return `<section class="split inquiry" id="contact"><div><h2>${title}</h2><p class="intro">Share your project details so our team can follow up by email or WhatsApp.</p><p class="whatsapp">${link(whatsapp,'Chat on WhatsApp (+91 87894 73568)')}</p></div>
  <form id="inquiry" method="post" action="/api/inquiries">
  <label>Your name<input name="name" autocomplete="name" maxlength="120" required></label>
  <label>Email<input type="email" name="email" autocomplete="email" maxlength="254" required></label>
  <label>Phone or WhatsApp (optional)<input type="tel" name="phone" autocomplete="tel" maxlength="40"></label>
  ${field ? `<label>${field}<input name="project" maxlength="160" required></label>` : ''}
  ${serviceControl}${service === 'Music distribution' ? '<label>Distribution plan<select name="plan"><option value="">Help me choose</option>'+plans.map(p=>`<option value="${p.name}">${p.name} · ${p.price}/year</option>`).join('')+'</select></label>' : ''}<label>${prompt}<textarea name="message" maxlength="4000" required></textarea></label>
  <button type="submit">Send inquiry</button><p role="status" id="status"></p></form></section>`;
}
function roster() {
  return `<section class="directory" id="artists"><h2>Artists we distribute.</h2>
  <p class="intro">${snapshotNote}</p>
  <label class="search">Find an artist<input type="search" id="search" placeholder="Search by name"></label>
  <div class="profile-grid">${artists.map(artistCard).join('')}</div>
  <p id="empty" role="status" hidden>No matching artist. Try another name.</p></section>`;
}
function masthead(label,heading,description,action='') {
  return `<section class="mast"><p class="eyebrow">${label}</p><h1>${heading}</h1><p class="intro">${description}</p>${action}</section>`;
}
function servicesPage(brief) {
  const cards = brief.items.map(([name,copy])=>`<article><h2>${name}</h2><p>${copy}</p></article>`).join('');
  const distribution = brief.service === 'Music distribution';
  return masthead(brief.title,brief.heading,brief.intro,distribution ? '<a class="btn" href="#plans">Compare plans</a>' : '<a class="btn" href="#inquiry">'+brief.form+'</a>')+
    (distribution ? pricing() : '')+
    (distribution || brief.service === 'Label partnership' ? storeGallery() : '')+
    `<section class="cards" aria-label="Service details">${cards}</section>`+form(brief.form,brief.service,brief.field,brief.prompt);
}

function aboutPage() {
  const pillars = [
    ['Global Digital Delivery','Deliver singles, EPs and catalogs across 230+ streaming and social music platforms including Spotify, Apple Music, YouTube Music, JioSaavn, Instagram Reels and Amazon Music.'],
    ['100% Royalty Retention','Transparent annual plans for solo artists, independent record labels and multi-label catalogs with quarterly accounting and digital rights management.'],
    ['Paid Music Marketing','Structured Meta Ads for Spotify growth and Google/YouTube Ads for official music videos, backed by clear campaign reporting.']
  ].map(([title,copy])=>`<article><h2>${title}</h2><p>${copy}</p></article>`).join('');
  return masthead('About us','Vampire Music Company.','We bring worldwide music distribution, rights management and transparent paid music marketing together for independent artists and record labels.',
    '<div class="actions"><a class="btn" href="/music-distribution">Explore Distribution</a><a class="btn secondary" href="/portfolio">View Artist Roster</a></div>')+
    `<section class="cards" aria-label="What we do">${pillars}</section>`+
    `<section class="split"><h2>Who we work with</h2><div><p>Our distribution catalog spans India’s independent and regional music scene—from solo singer-songwriters releasing their debut singles to established regional labels managing multi-artist catalogs and YouTube Content ID rights.</p><p style="margin-top:1rem">${link('/portfolio','Explore the distribution portfolio')} · ${link('/contact','Speak with our team')}</p></div></section>`;
}

function privacyPage() {
  return masthead('Legal','Privacy Policy.','How Vampire Music Company collects, uses and safeguards inquiry and campaign details shared on this website.')+
    `<section><div class="legal-copy">
      <article><h2>1. Information We Collect</h2><p>When you submit a distribution inquiry, marketing brief, YouTube Ads booking estimate or client review on this website, we collect the contact and project details you provide—such as your name, email address, optional phone/WhatsApp number, release or video link, selected plan and campaign message.</p></article>
      <article><h2>2. How We Use Your Details</h2><p>We use submitted details strictly to evaluate your release or campaign brief, share distribution or marketing quotes, coordinate onboarding, and respond via email or WhatsApp. We do not sell or rent client contact data to third parties.</p></article>
      <article><h2>3. Data Storage &amp; Access Security</h2><p>Submitted inquiries are stored in Google Cloud Firestore with access restricted to authorized Vampire Music Company administrators. Client distribution accounts on <code>app.vampiremusic.in</code> are governed by their portal sign-in credentials.</p></article>
      <article><h2>4. Third-Party Platforms</h2><p>Links to external services such as Spotify, WhatsApp Business and YouTube operate under their respective privacy policies. Advertising campaigns run through official Meta Ads and Google Ads systems.</p></article>
      <article><h2>5. Contact &amp; Data Requests</h2><p>To update or request deletion of an inquiry submitted on this site, contact us via ${link('/contact','our contact form')} or ${link(whatsapp,'WhatsApp Business (+91 87894 73568)')}. Last updated: December 2026.</p></article>
    </div></section>`;
}

function termsPage() {
  return masthead('Legal','Terms of Service.','Guidelines governing use of the Vampire Music Company website, distribution plans and paid marketing inquiries.')+
    `<section><div class="legal-copy">
      <article><h2>1. Distribution &amp; Rights Ownership</h2><p>Artists and labels distributing through Vampire Music Company warrant that they hold valid rights or licenses for all submitted masters, compositions and artwork. Artists retain 100% of their net royalties according to their selected annual plan terms.</p></article>
      <article><h2>2. Advertising &amp; Promotion Estimates</h2><p>Views, stream targets and reach figures displayed in our YouTube Ads estimator and Meta Ads packages are planning estimates based on historical campaign benchmarks—not guaranteed fixed outcomes. Actual delivery depends on creative quality, audience targeting, platform auctions and organic listener response.</p></article>
      <article><h2>3. Campaign &amp; Inquiry Submissions</h2><p>Submitting an inquiry or campaign brief on this website requests a consultation and does not constitute an automatic charge. Final campaign scope, assets, ad-spend responsibilities and timelines are confirmed before launch.</p></article>
      <article><h2>4. Platform Compliance</h2><p>We strictly prohibit artificial streaming bots or policy-violating traffic. All promotional campaigns use legitimate ad placements and listener outreach.</p></article>
    </div></section>`;
}

function adminPage() {
  return masthead('Team Portal','Lead Inbox.','Review and manage distribution inquiries, YouTube Ads bookings, marketing briefs and client reviews.')+
    `<section><div id="admin-root" class="admin-shell"><div class="admin-bar"><p>Checking admin session…</p></div></div></section><script type="module" src="/admin.js"></script>`;
}

export function createPages(home) {
  const general = form('What’s your next release?',null,null,'How can we help?');
  const content = {
    '/': [homepage(home),'Music distribution and music marketing for independent artists and record labels.'],
    '/music-marketing':[marketingPage(),'Spotify promotion packages with Meta Ads for artists and labels.'],
    '/music-marketing/youtube-ads':[marketingPage(true),'YouTube Ads campaigns for music videos.'],
    '/portfolio':[masthead('Distribution portfolio','Our distribution portfolio.','Explore artists with music in our distribution catalog and visit their Spotify profiles.')+roster(),'Explore the Vampire Music Company distribution portfolio and artist Spotify profiles.'],
    '/about':[aboutPage(),'Learn about Vampire Music Company and the artists and labels we serve.'],
    '/contact':[masthead('Contact us','Tell us about your project.','For distribution or music marketing inquiries, send a brief below or start a WhatsApp conversation.')+general,'Contact Vampire Music Company about your release, label partnership or campaign.'],
    '/privacy':[privacyPage(),'Privacy policy for Vampire Music Company inquiries and music services.'],
    '/terms':[termsPage(),'Terms of service for Vampire Music Company distribution and music marketing.'],
    '/admin':[adminPage(),'Authorized lead management inbox for Vampire Music Company.']
  };
  for (const [path,brief] of Object.entries(briefs)) content[path]=[servicesPage(brief),brief.intro];
  return Object.fromEntries(Object.entries(content).map(([path,[body,description]])=>{
    const title = `${pageTitles[path] || 'Vampire Music'} | Vampire Music Company`;
    const robotsMeta = path === '/admin' ? '<meta name="robots" content="noindex,nofollow">' : '';
    return [path,`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#141216"><title>${title}</title><meta name="description" content="${description}">${robotsMeta}<meta property="og:type" content="website"><meta property="og:site_name" content="Vampire Music Company"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="/og.png"><link rel="icon" href="/logo.png"><link rel="stylesheet" href="/styles.css"><script defer src="/site.js"></script></head>
<body><a href="#top" class="skip">Skip to content</a><header>${brand}<nav aria-label="Main navigation">${[['/','Home'],['/#services','Services'],['/music-distribution','Music Distribution'],['/portfolio','Portfolio'],['/music-marketing','Music Marketing']].map(([href,label])=>navLink(href,label,path,'desktop')).join('')}<details class="menu"><summary>Explore</summary><div>${navigation(path)}</div></details><a class="btn" href="/contact">Get in touch</a></nav></header><main id="top" tabindex="-1">${body}</main><footer><div>${brand}<p>Music distribution &amp; paid marketing for artists and record labels.</p></div><nav aria-label="Footer navigation">${navigation(path)}</nav><div class="footer-contact"><b>Contact &amp; Portals</b>${link('https://app.vampiremusic.in/sign-in?next=%2Fhome','Distribution Client Login')}${link(whatsapp,'WhatsApp Business (+91 87894 73568)')}${link('/contact','Send an inquiry')}</div></footer><div class="footer-meta"><span>© 2026 Vampire Music Company. All rights reserved.</span><div><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a><a href="/admin">Admin Inbox</a></div></div></body></html>`];
  }));
}
