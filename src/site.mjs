import {artistCard,snapshotNote} from './portfolio.mjs';
import {marketingPage} from './marketing.mjs';
import {storeGallery} from './stores.mjs';
import {plans, pricing} from './plans.mjs';
import {homepage} from './homepage.mjs';
import {artists, briefs} from './content.mjs';

const whatsapp = 'https://wa.me/918789473568?text=Hello%20Vampire%20Music%20Company%2C%20I%20have%20a%20project%20inquiry.';
const portalUrl = 'https://app.vampiremusic.in/sign-in?next=%2Fhome';
const brand = '<a class="brand" href="/" aria-label="Vampire Music Company home"><img class="mark" src="/logo.png" width="40" height="40" alt=""><span>VAMPIRE<small>MUSIC COMPANY</small></span></a>';
const link = (path,text,external=false) => `<a class="under" href="${path}"${external?' target="_blank" rel="noopener noreferrer"':''}>${text}</a>`;
const labels = {
  '/':'Home',
  ...Object.fromEntries(Object.entries(briefs).map(([path,b])=>[path,b.title])),
  '/music-marketing':'Music Marketing',
  '/portfolio':'Our Distribution Portfolio',
  '/#success-stories':'Success Stories',
  '/about':'About Us',
  '/contact':'Contact Us'
};
const SITE_URL = 'https://vampiremusic.in';
const pageTitles = {
  '/': 'Vampire Music Company — Music Distribution & Music Marketing in India',
  '/music-distribution': 'Music Distribution in India (100% Royalties) | Vampire Music Company',
  '/music-marketing': 'Spotify Promotion & Meta Ads for Artists in India | Vampire Music Company',
  '/music-marketing/youtube-ads': 'YouTube Ads for Music Videos in India (Calculator) | Vampire Music Company',
  '/portfolio': 'Distributed Artists Portfolio (230+ Platforms) | Vampire Music Company',
  '/about': 'About Vampire Music Company | Indian Music Distribution & Marketing',
  '/contact': 'Contact Vampire Music Company | Distribution & Campaign Inquiry',
  '/privacy': 'Privacy Policy | Vampire Music Company',
  '/terms': 'Terms of Service | Vampire Music Company',
  '/admin': 'Lead Inbox Admin | Vampire Music Company'
};
const breadcrumbNames = {
  '/': 'Home',
  '/music-distribution': 'Music Distribution',
  '/music-marketing': 'Music Marketing',
  '/music-marketing/youtube-ads': 'YouTube Ads',
  '/portfolio': 'Portfolio',
  '/about': 'About Us',
  '/contact': 'Contact Us',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms of Service'
};

function navLink(href,label,current,className='') {
  const section=current.startsWith('/music-marketing/') && href==='/music-marketing';
  const marker=href===current?' aria-current="page"':section?' aria-current="location"':'';
  return `<a href="${href}" class="${className}"${marker}>${label}</a>`;
}
function navigation(current) {
  return Object.entries(labels).map(([href,label])=>navLink(href,label,current)).join('');
}

const distributionFaqs = [
  ['How much of my royalties do I keep?', 'You keep 100% of your net royalties across all three annual plans (Artist, Label and Multi-Label), with quarterly royalty accounting and payouts.'],
  ['Can I transfer my existing catalog without losing Spotify streams?', 'Yes. During catalog transfer onboarding we align your existing ISRC codes, track metadata and artwork so stream counts and playlist links carry forward cleanly.'],
  ['Are YouTube Content ID and channel whitelisting available?', 'Digital rights management and Content ID eligibility review are included, and our Label and Multi-Label plans include YouTube channel whitelisting and publishing registration.'],
  ['Which platforms and caller-tune services are covered?', 'Releases are delivered to 230+ digital music services worldwide—including Spotify, Apple Music, YouTube Music, JioSaavn, Instagram & Facebook Reels, Amazon Music, Gaana, Hungama, Deezer, TIDAL and Shazam—plus caller ringback tone (CRBT) excerpt selection.'],
  ['How do I schedule a release date after choosing a plan?', 'Upload your master audio, cover art, credits and preferred release date in your distribution dashboard (or share your timeline in the onboarding form below) so our team can verify metadata before platform delivery.']
];

function distributionFaq() {
  return `<section class="promo-faq" aria-labelledby="dist-faq-title"><h2 id="dist-faq-title">Distribution questions</h2>${distributionFaqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`;
}

export function form(title,service,field,prompt,extraField='') {
  const supportMail = 'mailto:support@vampiremusic.in';
  const serviceControl = service
    ? `<input type="hidden" name="service" value="${service}">`
    : '<label>Area of interest<select name="service"><option>General inquiry</option><option>Music distribution</option><option>Music marketing</option></select></label>';
  return `<section class="split inquiry" id="contact"><div><h2>${title}</h2><p class="intro">Share your project details so our team can follow up by email or WhatsApp.</p><p class="whatsapp">${link(whatsapp,'Chat on WhatsApp (+91 87894 73568) ↗',true)}<br>${link(supportMail,'Email: support@vampiremusic.in')}</p></div>
  <form id="inquiry" method="post" action="/api/inquiries">
  <label>Your name<input name="name" autocomplete="name" maxlength="120" required></label>
  <label>Email<input type="email" name="email" autocomplete="email" maxlength="254" required></label>
  <label>Phone or WhatsApp (optional)<input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
  ${field ? `<label>${field}<input name="project" maxlength="160" required></label>` : ''}
  ${serviceControl}${service === 'Music distribution' ? '<label>Distribution plan<select name="plan"><option value="">Help me choose</option>'+plans.map(p=>`<option value="${p.name}">${p.name} · ${p.price}/year</option>`).join('')+'</select></label>' : ''}${extraField}<label>${prompt}<textarea name="message" maxlength="4000" required></textarea></label>
  <button type="submit">Send inquiry</button><div role="status" id="status"></div></form></section>`;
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
  return masthead(brief.title,brief.heading,brief.intro,distribution ? '<div class="actions"><a class="btn" href="#plans">Compare plans</a><a class="btn secondary" href="#inquiry">Request onboarding</a></div>' : '<a class="btn" href="#inquiry">'+brief.form+'</a>')+
    (distribution ? pricing() : '')+
    (distribution || brief.service === 'Label partnership' ? storeGallery() : '')+
    `<section class="cards" aria-label="Service details">${cards}</section>`+
    (distribution ? distributionFaq() : '')+
    form(brief.form,brief.service,brief.field,brief.prompt);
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
      <article><h2>5. Contact &amp; Data Requests</h2><p>To update or request deletion of an inquiry submitted on this site, email us at ${link('mailto:support@vampiremusic.in','support@vampiremusic.in')}, use ${link('/contact','our contact form')}, or message ${link(whatsapp,'WhatsApp Business (+91 87894 73568) ↗',true)}. Last updated: December 2026.</p></article>
    </div></section>`;
}

function termsPage() {
  return masthead('Legal','Terms of Service.','Guidelines governing use of the Vampire Music Company website, distribution plans and paid marketing inquiries.')+
    `<section><div class="legal-copy">
      <article><h2>1. Distribution &amp; Rights Ownership</h2><p>Artists and labels distributing through Vampire Music Company warrant that they hold valid rights or licenses for all submitted masters, compositions and artwork. Artists retain 100% of their net royalties according to their selected annual plan terms.</p></article>
      <article><h2>2. Advertising &amp; Promotion Estimates</h2><p>Views, stream targets and reach figures displayed in our YouTube Ads estimator and Meta Ads packages are planning estimates based on historical campaign benchmarks—not guaranteed fixed outcomes. Actual delivery depends on creative quality, audience targeting, platform auctions and organic listener response.</p></article>
      <article><h2>3. Campaign &amp; Inquiry Submissions</h2><p>Submitting an inquiry or campaign brief on this website requests a consultation and does not constitute an automatic charge. Final campaign scope, assets, ad-spend responsibilities and timelines are confirmed before launch.</p></article>
      <article><h2>4. Platform Compliance &amp; Support</h2><p>We strictly prohibit artificial streaming bots or policy-violating traffic. All promotional campaigns use legitimate ad placements and listener outreach. For official support or rights inquiries, write to ${link('mailto:support@vampiremusic.in','support@vampiremusic.in')}.</p></article>
    </div></section>`;
}

function adminPage() {
  return masthead('Team Portal','Lead Inbox.','Review, filter, export and reply to distribution inquiries, YouTube Ads bookings, Meta Ads briefs and client reviews.')+
    `<section><div id="admin-root" class="admin-shell"><div class="admin-bar"><p>Checking admin session…</p></div></div></section><script type="module" src="/admin.js?v=20261231m3"></script>`;
}

function pageJsonLd(path, description) {
  const orgId = `${SITE_URL}/#organization`;
  const graph = [
    {
      '@type': 'Organization',
      '@id': orgId,
      name: 'Vampire Music Company',
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      email: 'support@vampiremusic.in',
      telephone: '+91-8789473568',
      areaServed: 'IN',
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'support@vampiremusic.in',
        telephone: '+91-8789473568',
        availableLanguage: ['English', 'Hindi']
      }
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Vampire Music Company',
      publisher: { '@id': orgId }
    }
  ];

  if (path !== '/' && path !== '/admin') {
    const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` }];
    if (path === '/music-marketing/youtube-ads') {
      crumbs.push({ '@type': 'ListItem', position: 2, name: 'Music Marketing', item: `${SITE_URL}/music-marketing` });
      crumbs.push({ '@type': 'ListItem', position: 3, name: 'YouTube Ads', item: `${SITE_URL}${path}` });
    } else {
      crumbs.push({ '@type': 'ListItem', position: 2, name: breadcrumbNames[path] || 'Page', item: `${SITE_URL}${path}` });
    }
    graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs });
  }

  if (path === '/music-distribution') {
    graph.push({
      '@type': 'Service',
      name: 'Music Distribution in India',
      serviceType: 'Digital Music Distribution',
      provider: { '@id': orgId },
      areaServed: 'IN',
      description,
      offers: plans.map((p) => ({
        '@type': 'Offer',
        name: `${p.name} Plan (Annual)`,
        price: p.price.replace(/[^0-9]/g, ''),
        priceCurrency: 'INR',
        url: `${SITE_URL}/music-distribution#plans`
      }))
    });
    graph.push({
      '@type': 'FAQPage',
      mainEntity: distributionFaqs.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a }
      }))
    });
  } else if (path === '/music-marketing' || path === '/music-marketing/youtube-ads') {
    graph.push({
      '@type': 'Service',
      name: path === '/music-marketing' ? 'Spotify Promotion with Meta Ads' : 'YouTube Ads for Music Videos',
      serviceType: 'Music Marketing',
      provider: { '@id': orgId },
      areaServed: 'IN',
      description
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

export function createPages(home) {
  const general = form('What’s your next release?',null,null,'How can we help?');
  const content = {
    '/': [homepage(home),'Distribute your music to 230+ platforms including Spotify, Apple Music, JioSaavn & Instagram Reels with 100% net royalties, plus Meta & YouTube Ads for artists and labels in India.'],
    '/music-marketing':[marketingPage(false,form),'Promote your Spotify releases in India with targeted Meta Ads packages for independent artists and record labels—transparent reporting and zero bots.'],
    '/music-marketing/youtube-ads':[marketingPage(true,form),'Run official YouTube Ads for your music video in India. Estimate views, impressions and media budget with our interactive Google Ads calculator.'],
    '/portfolio':[masthead('Distribution portfolio','Our distribution portfolio.','Explore artists with music in our distribution catalog and visit their Spotify profiles.')+roster(),'Explore independent and regional artists distributed by Vampire Music Company across 230+ global streaming platforms.'],
    '/about':[aboutPage(),'Learn about Vampire Music Company—worldwide digital music distribution, 100% royalty retention and paid music marketing for Indian artists and labels.'],
    '/contact':[masthead('Contact us','Tell us about your project.','For distribution or music marketing inquiries, send a brief below, email support@vampiremusic.in, or start a WhatsApp conversation.')+general,'Contact Vampire Music Company for music distribution onboarding, label partnerships, Spotify Meta Ads or YouTube Ads campaigns.'],
    '/privacy':[privacyPage(),'Privacy policy for Vampire Music Company inquiries and music services.'],
    '/terms':[termsPage(),'Terms of service for Vampire Music Company distribution and music marketing.'],
    '/admin':[adminPage(),'Authorized lead management inbox for Vampire Music Company.']
  };
  for (const [path,brief] of Object.entries(briefs)) content[path]=[servicesPage(brief),brief.intro];
  const menuIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const waIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm5.6 14.1c-.2.7-1.2 1.2-1.9 1.3-.5.1-1.2.1-1.9-.1-.5-.1-1-.3-1.8-.6-3.1-1.3-5.1-4.5-5.3-4.7-.1-.2-1.3-1.7-1.3-3.2 0-1.5.8-2.3 1.1-2.6.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.2.6.9 2.1.9 2.3.1.2.1.4 0 .6-.1.2-.2.4-.3.5-.2.2-.3.4-.5.5-.1.2-.3.3-.1.6.2.3.8 1.3 1.8 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-.9 1-1.3.2-.3.4-.3.7-.2.3.1 1.8.9 2.1 1 .3.2.5.2.6.4.1.2.1.9-.1 1.5Z"/></svg>';
  return Object.fromEntries(Object.entries(content).map(([path,[body,description]])=>{
    const title = pageTitles[path] || 'Vampire Music Company';
    const canonicalUrl = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
    const ogImageUrl = `${SITE_URL}/og.png?v=20261231m3`;
    const robotsMeta = path === '/admin'
      ? '<meta name="robots" content="noindex,nofollow">'
      : `<link rel="canonical" href="${canonicalUrl}">`;
    const structuredData = pageJsonLd(path, description);
    const assistantScript = path === '/admin' ? '' : '<script defer src="/assistant.js?v=20270102a1"></script>';
    const floatingWa = path === '/admin' ? '' : `<a class="wa-float" href="${whatsapp}" target="_blank" rel="noopener noreferrer" aria-label="Chat with Vampire Music Company on WhatsApp">${waIcon}<span>WhatsApp</span></a>`;
    return [path,`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#141216"><title>${title}</title><meta name="description" content="${description}">${robotsMeta}<meta property="og:type" content="website"><meta property="og:site_name" content="Vampire Music Company"><meta property="og:url" content="${canonicalUrl}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${ogImageUrl}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${ogImageUrl}"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap"><link rel="icon" href="/logo.png"><link rel="stylesheet" href="/styles.css?v=20270102a1"><script type="application/ld+json">${structuredData}</script><script defer src="/site.js?v=20261231m3"></script>${assistantScript}</head>
<body><div class="ambient-backdrop" aria-hidden="true"><div class="vinyl-rings"></div></div><a href="#top" class="skip">Skip to content</a><header>${brand}<nav aria-label="Main navigation">${[['/','Home'],['/#services','Services'],['/music-distribution','Music Distribution'],['/portfolio','Portfolio'],['/music-marketing','Music Marketing']].map(([href,label])=>navLink(href,label,path,'desktop')).join('')}<a href="${portalUrl}" class="desktop" target="_blank" rel="noopener noreferrer">Client Login ↗</a><details class="menu"><summary class="menu-trigger">${menuIcon}<span>Menu</span></summary><div>${navigation(path)}<a href="${portalUrl}" target="_blank" rel="noopener noreferrer">Client Login ↗</a></div></details><a class="btn" href="/contact">Get in touch</a></nav></header><main id="top" tabindex="-1">${body}</main><footer><div>${brand}<p>Music distribution &amp; paid marketing for artists and record labels.</p></div><nav aria-label="Footer navigation">${navigation(path)}</nav><div class="footer-contact"><b>Contact &amp; Portals</b>${link(portalUrl,'Distribution Client Login ↗',true)}${link('mailto:support@vampiremusic.in','support@vampiremusic.in')}${link(whatsapp,'WhatsApp Business (+91 87894 73568) ↗',true)}${link('/contact','Send an inquiry')}</div></footer><div class="footer-meta"><span>© 2026 Vampire Music Company. All rights reserved.</span><div><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a><a href="/admin">Admin Inbox</a></div></div>${floatingWa}<div id="spotify-modal" class="spotify-modal" hidden role="dialog" aria-modal="true" aria-labelledby="spotify-modal-title"><div class="spotify-sheet"><div class="spotify-sheet-head"><strong id="spotify-modal-title">Artist Preview</strong><button type="button" id="spotify-modal-close" class="btn secondary">Close</button></div><div id="spotify-embed-slot"></div></div></div></body></html>`];
  }));
}
