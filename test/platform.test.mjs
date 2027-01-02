import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../dist/server/index.js';
import {artists,briefs} from '../src/content.mjs';

const origin='https://site.example';
const get=path=>worker.fetch(new Request(origin+path),{});
function database() {
  const sql=new DatabaseSync(':memory:');
  for(const file of ['0000_inquiries.sql','0001_lead_details.sql','0002_distribution_plan.sql']) sql.exec(readFileSync(new URL('../drizzle/'+file,import.meta.url),'utf8'));
  return {sql, DB:{prepare:query=>({bind:(...args)=>({run:()=>({meta:{last_row_id:sql.prepare(query).run(...args).lastInsertRowid}})})})}};
}
function submit(data,env) {
  return worker.fetch(new Request(origin+'/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}),env);
}
const input={name:'Local QA',email:'qa@example.test',message:'Local verification only',project:'Local project'};

test('all pages, assets, page links and fragments resolve',async()=>{
  const routes=['/',...Object.keys(briefs),'/music-marketing','/music-marketing/youtube-ads','/portfolio','/about','/contact'];
  const urls=new Set();
  for(const path of routes) {
    const res=await get(path);assert.equal(res.status,200);
    const html=await res.text();
    assert.equal((html.match(/<h1>/g)||[]).length,1);
    for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) urls.add(new URL(match[1],origin+path).href);
  }
  for(const href of urls) {
    const url=new URL(href);
    if(url.origin!==origin) continue;
    const result=await get(url.pathname);assert.equal(result.status,200,href);
    if(url.hash) assert.ok((await result.text()).includes('id="'+url.hash.slice(1)+'"'),href);
  }
  const legacy=await get('/success-stories');
  assert.equal(legacy.status,302);
  assert.equal(legacy.headers.get('Location'),origin+'/#success-stories');
  const portfolio=await (await get('/portfolio')).text();
  for(const [name,,id] of artists.filter(a=>a[2])) {
    assert.ok(portfolio.includes(name));assert.ok(portfolio.includes('https://open.spotify.com/artist/'+id+'"'));
  }
  assert.equal((await get('/missing')).status,404);
});
test('each lead form saves the correct service and project; legacy clients still work',async()=>{
  const env=database();
  for(const service of [...Object.values(briefs).map(b=>b.service),'General inquiry','Artist distribution']) {
    const response=await submit({...input,service},env);assert.equal(response.status,201);
    assert.equal(env.sql.prepare('SELECT project FROM inquiries WHERE service=?').get(service).project,input.project);
  }
  assert.equal((await submit({...input,email:'invalid',service:'General inquiry'},env)).status,400);
  assert.equal((await submit({...input,service:'unknown'},env)).status,400);
  const response=await worker.fetch(new Request(origin+'/api/inquiries',{method:'POST',body:new URLSearchParams({...input,service:'General inquiry'})}),env);
  assert.equal(response.status,201);assert.match(await response.text(),/Inquiry received/);
});
test('email adapter records acceptance or failure without losing a lead',async t=>{
  const env={...database(),RESEND_API_KEY:'test',NOTIFICATION_TO:'inbox@example.test',NOTIFICATION_FROM:'from@example.test'};
  let accepted=true;
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(url,'https://api.resend.com/emails');assert.equal(JSON.parse(options.body).reply_to,input.email);
    return accepted?Response.json({id:'mock'}):new Response(null,{status:503});
  });
  for(const status of ['accepted','failed']) {
    assert.equal((await submit({...input,service:'General inquiry'},env)).status,201);
    assert.equal(env.sql.prepare('SELECT notification_status FROM inquiries ORDER BY id DESC LIMIT 1').get().notification_status,status);
    accepted=false;
  }
});

test('distribution prices render and plan selection is validated and saved',async()=>{
  const env=database();
  const html=await (await get('/music-distribution')).text();
  for(const [plan,price] of [['Artist','₹2,000'],['Label','₹5,000'],['Multi-Label','₹10,000']]){
    const card = html.split('<article class="price-card"><h3>'+plan+'</h3>')[1].split('</article>')[0];
    assert.ok(card.includes(price));
    assert.ok(card.includes('<a class="btn" href="https://app.vampiremusic.in/sign-in?next=%2Fhome" aria-label="Get Started with the '+plan+' plan">Get Started</a>'));
    assert.equal((await submit({...input,service:'Music distribution',plan},env)).status,201);
    assert.equal(env.sql.prepare('SELECT distribution_plan FROM inquiries ORDER BY id DESC LIMIT 1').get().distribution_plan,plan);
  }
  assert.equal((await submit({...input,service:'Music distribution',plan:'Other'},env)).status,400);
});

test('YouTube bookings store server-calculated estimates and reject ineligible formats',async()=>{
  const env=database();
  const data={...input,bookingType:'youtube',brief:'Regional single',service:'Music marketing',packageId:'pro',formats:['skippable','bumper'],message:'incorrect price'};
  assert.equal((await submit(data,env)).status,201);
  const saved=env.sql.prepare('SELECT message FROM inquiries').get().message;
  assert.match(saved,/Estimated paid views: 12,496/);
  assert.match(saved,/Estimated impressions: 19,995/);
  assert.match(saved,/Subtotal before tax: ₹4,999/);
  assert.doesNotMatch(saved,/incorrect price/);
  for(const changes of [{packageId:'starter',formats:['bumper']},{formats:[]},{packageId:'custom',budget:'-2'}])
    assert.equal((await submit({...data,...changes},env)).status,400);
  assert.equal((await submit({...data,packageId:'enterprise',formats:[]},env)).status,201);
});

import {promotionEstimate} from '../src/youtube-model.mjs';
test('two-way estimator separates media and the one-time allowance',()=>{
  assert.deepEqual(promotionEstimate('goal','10000'),{low:1350,average:1850,high:2350,media:1600});
  assert.deepEqual(promotionEstimate('budget','1850'),{low:7619,average:10000,high:14545,media:1600});
  assert.equal(promotionEstimate('budget','250.11').high,1);
  for(const value of ['','0','-1','249','250','Infinity','1e12']) assert.throws(()=>promotionEstimate('budget',value));
  for(const value of ['','-1','1.5','0']) assert.throws(()=>promotionEstimate('goal',value));
});
test('promotion enquiry persists structured brief and rejects invalid fields',async()=>{
 const env=database(),data={...input,service:'Music marketing',bookingType:'youtube-promotion',brief:'',packageId:'starter',formats:['feed'],video:'https://youtu.be/abcdefghijk',genre:'Folk',language:'Marathi',location:'Pune',startDate:'2027-01-01',phone:'+91 9912345678',goal:'10000',mediaBudget:'799'};
 assert.equal((await submit(data,env)).status,201);
 const row=env.sql.prepare('SELECT * FROM inquiries').get();
 for(const v of [data.video,data.genre,data.language,data.location,data.goal,data.startDate,'₹799']) assert.ok(row.message.includes(v));
 for(const patch of [{video:'https://example.com/watch?v=abcdefghijk'},{phone:'123'},{goal:'-1'},{mediaBudget:'-1'},{genre:''},{startDate:'2027-02-30'}])assert.equal((await submit({...data,...patch},env)).status,400);
});

test('legal pages, admin bundle, active stores, SEO files and multi-checkbox form fallback resolve',async()=>{
  for(const path of ['/privacy','/terms','/admin','/og.png','/admin.js','/robots.txt','/sitemap.xml']) {
    const res=await get(path);
    assert.equal(res.status,200,path);
  }
  const homeHtml=await (await get('/')).text();
  assert.doesNotMatch(homeHtml,/Wynk Music|Resso/);
  assert.match(homeHtml,/Instagram &amp; Reels|Instagram & Reels/);
  assert.match(homeHtml,/TIDAL/);
  assert.match(homeHtml,/property="og:image" content="https:\/\/vampiremusic\.in\/og\.png/);
  assert.match(homeHtml,/<link rel="canonical" href="https:\/\/vampiremusic\.in\/">/);
  const distSeoHtml=await (await get('/music-distribution')).text();
  assert.match(distSeoHtml,/<link rel="canonical" href="https:\/\/vampiremusic\.in\/music-distribution">/);
  assert.match(distSeoHtml,/"@type":"FAQPage"/);
  assert.match(distSeoHtml,/"@type":"BreadcrumbList"/);
  assert.match(distSeoHtml,/"@type":"Service"/);

  const sitemapXml=await (await get('/sitemap.xml')).text();
  assert.match(sitemapXml,/\/music-distribution<\/loc>/);
  assert.doesNotMatch(sitemapXml,/\/admin<\/loc>/);

  const env=database();
  const formBody=new URLSearchParams({
    name:'Form Fallback QA',
    email:'form@example.test',
    project:'Single MV',
    service:'Music marketing',
    bookingType:'youtube',
    packageId:'pro',
    brief:'Multi checkbox form test',
  });
  formBody.append('formats','skippable');
  formBody.append('formats','bumper');
  const formRes=await worker.fetch(new Request(origin+'/api/inquiries',{method:'POST',body:formBody}),env);
  assert.equal(formRes.status,201);
});

test('workflow upgrades: Meta Ads brief form, Distribution FAQ, new-tab external links, no mid-funnel leak, and UTM source attribution',async()=>{
  const distHtml=await (await get('/music-distribution')).text();
  assert.match(distHtml,/data-plan="Artist"/);
  assert.match(distHtml,/Distribution questions/);
  assert.match(distHtml,/mailto:support@vampiremusic\.in/);

  const privacyHtml=await (await get('/privacy')).text();
  assert.match(privacyHtml,/mailto:support@vampiremusic\.in/);

  const mktHtml=await (await get('/music-marketing')).text();
  assert.match(mktHtml,/id="inquiry"/);
  assert.match(mktHtml,/name="campaignPackage"/);
  assert.match(mktHtml,/data-campaign="Growth Meta Ads · ₹9,999 agency fee"/);

  const ytHtml=await (await get('/music-marketing/youtube-ads')).text();
  assert.doesNotMatch(ytHtml,/dhunlabs\.studio/);
  assert.match(ytHtml,/Step 1 · Package &amp; Formats/);
  assert.match(ytHtml,/Step 2 · Video &amp; Targeting Brief/);

  const env=database();
  const res=await submit({
    ...input,
    service:'Music marketing',
    campaignPackage:'Growth Meta Ads · ₹9,999 agency fee',
    sourcePage:'/music-marketing',
    utm:'meta / paid / reels-growth'
  },env);
  assert.equal(res.status,201);
  const savedMsg=env.sql.prepare('SELECT message FROM inquiries ORDER BY id DESC LIMIT 1').get().message;
  assert.match(savedMsg,/Campaign package: Growth Meta Ads · ₹9,999 agency fee/);
  assert.match(savedMsg,/\[Lead source: \/music-marketing · UTM: meta \/ paid \/ reels-growth\]/);
});

import {matchAssistantReply} from '../src/assistant.mjs';
test('AI Music Assistant bundle resolves and answers English, Hinglish, Hindi & dynamic YouTube Ads queries',async()=>{
  assert.equal((await get('/assistant.js')).status,200);
  const homeHtml=await (await get('/')).text();
  assert.match(homeHtml,/\/assistant\.js\?v=20270102a1/);
  const adminHtml=await (await get('/admin')).text();
  assert.doesNotMatch(adminHtml,/assistant\.js/);

  const distReply=matchAssistantReply('distribution plans kitna paisa lagega');
  assert.match(distReply.answer,/₹2,000/);
  assert.match(distReply.answer,/₹5,000/);
  assert.match(distReply.answer,/₹10,000/);

  const hindiReply=matchAssistantReply('कॉलर ट्यून और रॉयल्टी कितना मिलेगा');
  assert.match(hindiReply.answer,/100%|CRBT|Caller/i);

  const ytViewsReply=matchAssistantReply('10,000 YouTube views kitna lagega?');
  assert.match(ytViewsReply.answer,/₹1,600/);

  const ytBudgetReply=matchAssistantReply('₹3,200 YouTube budget me kitne views aayenge');
  assert.match(ytBudgetReply.answer,/20,000 views/);

  const metaReply=matchAssistantReply('Spotify Meta Ads promotion packages');
  assert.match(metaReply.answer,/₹4,999/);
  assert.match(metaReply.answer,/₹9,999/);

  const loginReply=matchAssistantReply('client dashboard login nahi ho raha');
  assert.match(loginReply.answer,/app\.vampiremusic\.in/);

  const fallbackReply=matchAssistantReply('random unrelated xyzzy query');
  assert.equal(fallbackReply.id,'fallback');
  assert.ok(fallbackReply.links.some((l)=>l.href.includes('wa.me/918789473568')));
});
