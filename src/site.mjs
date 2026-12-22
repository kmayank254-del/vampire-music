import {artistCard,snapshotNote} from './portfolio.mjs';
import {marketingPage} from './marketing.mjs';
import {storeGallery} from './stores.mjs';
import {plans, pricing} from './plans.mjs';
import {homepage} from './homepage.mjs';
import {artists, briefs} from './content.mjs';

const whatsapp = 'https://wa.me/918789473568?text=Hello%20Vampire%20Music%20Company%2C%20I%20have%20a%20project%20inquiry.';
const brand = '<a class="brand" href="/" aria-label="Vampire Music Company home"><img class="mark" src="/logo.png" width="40" height="40" alt=""><span>VAMPIRE<small>MUSIC COMPANY</small></span></a>';
const link = (path,text) => `<a class="under" href="${path}">${text}</a>`;
const labels = {'/':'Home',...Object.fromEntries(Object.entries(briefs).map(([path,b])=>[path,b.title])), '/music-marketing':'Music Marketing','/portfolio':'Our Distribution Portfolio','/#success-stories':'Success Stories','/about':'About Us','/contact':'Contact Us'};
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
  return `<section class="split inquiry" id="contact"><div><h2>${title}</h2><p class="intro">Share your project details so our team can follow up by email.</p><p class="whatsapp">${link(whatsapp,'Chat on WhatsApp')}</p></div>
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
export function createPages(home) {
  const general = form('What’s your next release?',null,null,'How can we help?');
  const content = {
    '/': [homepage(home),'Music distribution and music marketing for independent artists and record labels.'],
    '/music-marketing':[marketingPage(),'Spotify promotion packages with Meta Ads for artists and labels.'],
    '/music-marketing/youtube-ads':[marketingPage(true),'YouTube Ads campaigns for music videos.'],
    '/portfolio':[masthead('Distribution portfolio','Our distribution portfolio.','Explore artists with music in our distribution catalog and visit their Spotify profiles.')+roster(),'Explore the Vampire Music Company distribution portfolio and artist Spotify profiles.'],
    '/about':[masthead('About us','Vampire Music Company.','We bring distribution and music marketing together for independent artists and record labels.')+'<section class="split"><h2>Who we work with</h2><div><p>Our distribution catalog includes artists from India’s regional and independent music scene. We work with artists on individual releases and with labels managing multiple projects.</p>'+link('/portfolio','Explore the distribution portfolio')+'</div></section>','Learn about Vampire Music Company and the artists and labels we serve.'],
    '/contact':[masthead('Contact us','Tell us about your project.','For distribution or music marketing inquiries, send a brief below or start a WhatsApp conversation.')+general,'Contact Vampire Music Company about your release, label partnership or campaign.']
  };
  for (const [path,brief] of Object.entries(briefs)) content[path]=[servicesPage(brief),brief.intro];
  return Object.fromEntries(Object.entries(content).map(([path,[body,description]])=>[path,`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#141216"><title>${labels[path] || "YouTube Ads"} | Vampire Music</title><meta name="description" content="${description}"><link rel="icon" href="/logo.png"><link rel="stylesheet" href="/styles.css"><script defer src="/site.js"></script></head>
<body><a href="#top" class="skip">Skip to content</a><header>${brand}<nav aria-label="Main navigation">${[['/','Home'],['/#services','Services'],['/music-distribution','Music Distribution'],['/portfolio','Portfolio'],['/music-marketing','Music Marketing']].map(([href,label])=>navLink(href,label,path,'desktop')).join('')}<details class="menu"><summary>Explore</summary><div>${navigation(path)}</div></details><a class="btn" href="/contact">Get in touch</a></nav></header><main id="top" tabindex="-1">${body}</main><footer><div>${brand}<p>Music services for artists and labels.</p></div><nav aria-label="Footer navigation">${navigation(path)}</nav><div class="footer-contact"><b>Contact</b>${link(whatsapp,"WhatsApp Business")}${link("/contact","Send an inquiry")}</div></footer></body></html>`]));
}
