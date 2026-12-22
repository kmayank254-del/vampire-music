import {youtubeSettings as cfg} from './youtube-config.mjs';
export const money = n => '₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});
export const eligible = p => p.formats ?? Object.keys(cfg.formats);
export function campaignSummary(id, selected, budget) {
  const p=cfg.packages.find(p=>p.id===id);
  if (!p) throw Error('Choose a package.');
  if (id==='enterprise') return 'Record Label / Enterprise · Custom quote for multiple songs and monthly management. Pricing and applicable taxes confirmed by quote.';
  if (!Array.isArray(selected) || !selected.length || new Set(selected).size!==selected.length || selected.some(f=>!eligible(p).includes(f))) throw Error('Select at least one eligible format.');
  if (id==='custom' && (typeof budget!=='string' || !/^\d+(\.\d{1,2})?$/.test(budget))) throw Error('Enter a media budget in rupees.');
  const spend=p.spend ?? Number(budget);
  if (!Number.isFinite(spend) || spend<0.01 || spend>999999999) throw Error('Enter a media budget between ₹0.01 and ₹99,99,99,999.');
  const subtotal=spend+(p.fee??0);
  const lines=[p.name+(p.days?' · '+p.days+' days':''),'Ad spend: '+money(spend)];
  if (p.fee==null) lines.push('Management fee, applicable taxes and total: confirmed by quote.');
  else {
    lines.push('Management fee: '+money(p.fee),'Subtotal before tax: '+money(subtotal));
    if(cfg.taxPercent===null) lines.push('Applicable taxes: confirmed by quote.');
    else {
      const tax=Math.round((cfg.taxBase==='management'?p.fee:subtotal)*cfg.taxPercent)/100;
      lines.push('Tax ('+cfg.taxPercent+'% on '+cfg.taxBase+'): '+money(tax),'Total including tax: '+money(subtotal+tax));
    }
  }
  lines.push('Formats: '+selected.map(f=>cfg.formats[f].name).join(', '));
  const cpvCount=selected.filter(f=>cfg.formats[f].model==='CPV').length;
  if(cpvCount) lines.push('Estimated paid views: '+Math.floor(spend*cpvCount/selected.length/cfg.cpv).toLocaleString('en-IN')+' at '+money(cfg.cpv)+' CPV');
  if(cpvCount<selected.length) lines.push('Estimated impressions: '+Math.floor(spend*(selected.length-cpvCount)/selected.length*1000/cfg.cpm).toLocaleString('en-IN')+' at '+money(cfg.cpm)+' CPM');
  return lines.join('\n');
}

// Reference CPVs expressed in paise so whole-view results stay exact.
export function promotionEstimate(mode,raw) {
  const value=String(raw).trim();
  if(!/^\d+(\.\d{1,2})?$/.test(value) || Number(value)>999999999) throw Error('Enter a positive amount up to 99,99,99,999.');
  const n=Number(value);
  if(mode==='goal'){
    if(n<1 || !Number.isInteger(n)) throw Error('Enter a view goal in whole views.');
    return {low:(n*11+25000)/100,average:(n*16+25000)/100,high:(n*21+25000)/100,media:n*16/100};
  }
  if(mode!=='budget' || n<=250) throw Error('Enter a total above ₹250 to leave money for ads.');
  const paise=Math.round(n*100)-25000;
  return {low:Math.floor(paise/21),average:Math.floor(paise/16),high:Math.floor(paise/11),media:paise/100};
}

export function promotionDetails(data) {
  const video=new URL(data.video);
  const idPattern=/^[\w-]{11}$/;
  const short=video.hostname==='youtu.be';
  const validHost=short || ['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(video.hostname);
  const videoId=short?video.pathname.slice(1):video.pathname==='/watch'?video.searchParams.get('v'):video.pathname.match(/^\/(?:shorts|live)\/([\w-]{11})\/?$/)?.[1];
  if(!validHost || video.protocol!=='https:' || !idPattern.test(videoId||'')) throw Error('Enter an HTTPS YouTube video link.');
  if(typeof data.phone!=='string' || !/^\+?[\d ()-]+$/.test(data.phone) || !/^\d{7,15}$/.test(data.phone.replace(/\D/g,''))) throw Error('Check your WhatsApp number, including country code.');
  const fields=[['Genre',data.genre],['Language',data.language],['Target location',data.location]];
  if(fields.some(([,v])=>typeof v!=='string' || !v.trim() || v.length>100)) throw Error('Enter your genre, language and target location.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(data.startDate) || new Date(data.startDate+'T12:00:00Z').toISOString().slice(0,10)!==data.startDate) throw Error('Choose a valid preferred start date.');
  if(data.goal && (!/^\d+$/.test(data.goal) || Number(data.goal)<1 || Number(data.goal)>999999999)) throw Error('Enter a positive whole-number view goal.');
  if(data.mediaBudget && (!/^\d+(\.\d{1,2})?$/.test(data.mediaBudget) || Number(data.mediaBudget)<=0 || Number(data.mediaBudget)>999999999)) throw Error('Enter a positive advertising budget.');
  return ['Video: '+video.href,...fields.map(([k,v])=>k+': '+v.trim()),'View goal: '+(data.goal||'To discuss'),'Requested ad spend: '+(data.mediaBudget?money(Number(data.mediaBudget)):'To discuss'),'Preferred start: '+data.startDate].join('\n');
}
