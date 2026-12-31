import {youtubeSettings as cfg} from './youtube-config.mjs';
import {eligible,campaignSummary,promotionEstimate,promotionDetails,money} from './youtube-model.mjs';
const form=document.querySelector('#youtube-booking');
const {packageId,budget,startDate}=form.elements;
const formats=form.querySelector('fieldset');
const result=form.querySelector('output');
const submit=form.querySelector('button');
const status=form.querySelector('[role=status]');
const selected=()=>Array.from(formats.querySelectorAll(':checked'),c=>c.value);
let sending=false;

function escapeText(v) {
  return String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Prevent past campaign start dates in the date picker and default to tomorrow
function setMinStartDate() {
  if (!startDate) return;
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  startDate.min = todayIso;
  if (!startDate.value) {
    const tomorrow = new Date(now.getTime() + 86400000).toISOString().slice(0, 10);
    startDate.value = tomorrow;
  }
}
setMinStartDate();

const tilesEl=document.querySelector('#campaign-tiles');

function renderTiles(summaryText) {
  if (!tilesEl) return;
  const tiles = [];
  const viewsMatch = summaryText.match(/Estimated paid views:\s*([^\s]+)/);
  const impMatch = summaryText.match(/Estimated impressions:\s*([^\s]+)/);
  const spendMatch = summaryText.match(/Ad spend:\s*([^\n]+)/);
  const totalMatch = summaryText.match(/Subtotal before tax:\s*([^\n]+)/);
  if (viewsMatch) tiles.push(['Est. Paid Views', viewsMatch[1]]);
  if (impMatch) tiles.push(['Est. Impressions', impMatch[1]]);
  if (spendMatch) tiles.push(['Ad Spend', spendMatch[1]]);
  if (totalMatch) tiles.push(['Total (pre-tax)', totalMatch[1]]);
  if (!tiles.length) {
    tilesEl.innerHTML = '';
    tilesEl.hidden = true;
    return;
  }
  tilesEl.hidden = false;
  tilesEl.innerHTML = tiles
    .map(([label, val]) => `<div class="yt-metric-tile"><span>${escapeText(label)}</span><strong>${escapeText(val)}</strong></div>`)
    .join('');
}

function update() {
  try {
    const summary=campaignSummary(packageId.value,selected(),budget.value);
    result.textContent=summary;
    renderTiles(summary);
    submit.disabled=sending;
  } catch(err) {
    result.textContent=err.message;
    if (tilesEl) { tilesEl.innerHTML = ''; tilesEl.hidden = true; }
    submit.disabled=true;
  }
}
function choose() {
  const p=cfg.packages.find(p=>p.id===packageId.value);
  const custom=p.id==='custom', quote=p.id==='enterprise';
  document.querySelector('#budget-field').hidden=!custom;
  budget.disabled=!custom;
  budget.required=custom;
  form.elements.mediaBudget.value=custom?budget.value:(p.spend??'');
  form.elements.mediaBudget.readOnly=!quote && !custom;
  formats.hidden=quote;
  document.querySelector('#rate-note').hidden=quote;
  for (const label of formats.querySelectorAll('label')) label.remove();
  if(!quote) for(const [i,id] of eligible(p).entries()) {
    const label=document.createElement('label'), input=document.createElement('input');
    input.type='checkbox'; input.name='formats'; input.value=id; input.checked=i===0;
    label.append(input,cfg.formats[id].name+' · '+cfg.formats[id].model);
    formats.append(label);
  }
  update();
}
packageId.addEventListener('change',choose);
formats.addEventListener('change',update);
budget.addEventListener('input',()=>{form.elements.mediaBudget.value=budget.value;update();});
form.elements.mediaBudget.addEventListener('input',()=>{
  if(packageId.value==='custom'){budget.value=form.elements.mediaBudget.value;update();}
});
for(const link of document.querySelectorAll('[data-pick]')) link.addEventListener('click',()=>{
  packageId.value=link.dataset.pick;
  choose();
  document.querySelector(link.hash).focus();
});
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(sending || submit.disabled) return;

  const data=Object.fromEntries(new FormData(form));
  data.formats=selected();
  data.sourcePage=window.location.pathname;
  try {data.utm=sessionStorage.getItem('vampire_utm')||'';} catch {data.utm='';}
  try {promotionDetails(data);} catch(err){status.textContent=err.message;return;}
  sending=true;submit.disabled=true;status.textContent='Sending request…';
  try {
    const r=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    if(!r.ok) throw Error('Could not confirm receipt. Check your details or use the WhatsApp quote link.');

    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({event:'inquiry_submitted',service:'YouTube Ads',source_page:data.sourcePage});
    if(typeof window.gtag==='function') window.gtag('event','generate_lead',{service:'YouTube Ads'});
    if(typeof window.fbq==='function') window.fbq('track','Lead',{content_name:'YouTube Ads'});

    const pkgName=cfg.packages.find(p=>p.id===data.packageId)?.name||data.packageId;
    const waText=[
      'Hello Vampire Music Company, I submitted a YouTube Ads booking request.',
      'Name: '+data.name,
      'Artist/Project: '+data.project,
      'Package: '+pkgName,
      'Video: '+data.video
    ].join(' · ');
    const waHref='https://wa.me/918789473568?text='+encodeURIComponent(waText);

    form.reset();choose();setMinStartDate();
    status.innerHTML=`
      <div class="confirm-card">
        <strong>YouTube campaign request received — thank you, ${escapeText(data.name)}.</strong>
        <p>Our team will verify your video eligibility, targeting and quote and contact you on email/WhatsApp.</p>
        <a class="btn secondary" href="${escapeText(waHref)}" target="_blank" rel="noopener noreferrer">Fast-track on WhatsApp ↗</a>
      </div>
    `;
  } catch(err) {status.textContent=err.message;}
  finally {sending=false;update();}
});
choose();

const entry=document.querySelector('#estimate-input');
const estimateResult=document.querySelector('#estimate-result');
const applyEstimate=document.querySelector('#use-estimate');
let mode='budget';
const entries={budget:entry.value,goal:'10000'};
function showEstimate(){
  try{
    const e=promotionEstimate(mode,entry.value);
    const format=mode==='budget'?v=>v.toLocaleString('en-IN'):money;
    const unit=mode==='budget'?'estimated paid views':'estimated total incl. ₹250';
    estimateResult.textContent=format(e.low)+' – '+format(e.high)+' '+unit+'\nAt average CPV: '+format(e.average)+'\n'+(mode==='goal'?'Average ad spend: ':'Available ad spend: ')+money(e.media);
    applyEstimate.disabled=false;
  }catch(err){
    estimateResult.textContent=err.message;
    applyEstimate.disabled=true;
  }
}
for(const button of document.querySelectorAll('[data-mode]')) button.addEventListener('click',()=>{
  entries[mode]=entry.value;mode=button.dataset.mode;
  for(const other of document.querySelectorAll('[data-mode]')) other.setAttribute('aria-pressed',String(other===button));
  document.querySelector('#estimate-label').textContent=mode==='budget'?'Total planning budget (₹)':'Desired paid views';
  entry.step=mode==='goal'?'1':'.01';
  entry.min=mode==='goal'?'1':'250.01';
  entry.value=entries[mode];showEstimate();
});
entry.addEventListener('input',showEstimate);
applyEstimate.addEventListener('click',()=>{
  const e=promotionEstimate(mode,entry.value);
  budget.value=String(e.media);
  packageId.value='custom';choose();
  form.elements.goal.value=mode==='goal'?entry.value:(e.average||'');
  document.querySelector('#campaign-calculator')?.scrollIntoView({behavior:'smooth',block:'start'});
  setTimeout(()=>form.elements.name.focus(),250);
});
showEstimate();
