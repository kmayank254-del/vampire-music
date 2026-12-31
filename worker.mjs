const services = new Set(['Client review','Artist distribution','Artist registration','Label partnership','Music distribution','Music marketing','Creative studio','Artist development','General inquiry']);
const failure = (status,message) => Response.json({error:message},{status});

async function saveInquiry(request,env) {
  const type = request.headers.get('content-type') || '';
  const isForm = type.startsWith('application/x-www-form-urlencoded');
  if (!isForm && !type.startsWith('application/json')) return failure(415,'Unsupported submission format');
  if (request.headers.get('origin') && request.headers.get('origin') !== new URL(request.url).origin) return failure(403,'Invalid origin');
  let raw;
  try {
    const body = await request.text();
    if (body.length > 64000) return failure(413,'Submission too large');
    if (isForm) {
      const params = new URLSearchParams(body);
      raw = Object.fromEntries(params);
      if (params.has('formats')) raw.formats = params.getAll('formats');
    } else {
      raw = JSON.parse(body);
    }
  } catch {return failure(400,'Invalid submission');}
  if (!raw || typeof raw !== 'object') return failure(400,'Invalid submission');
  if (raw.bookingType==='youtube-promotion') {
    try {
      if(typeof raw.brief!=='string' || raw.brief.length>900 || typeof raw.video!=='string' || raw.video.length>350) return failure(400,'Check campaign details');
      raw.brief=promotionDetails(raw)+'\n'+raw.brief;
      raw.bookingType='youtube';
    } catch {return failure(400,'Check the YouTube link, WhatsApp number, audience, budget and start date');}
  }
  if (raw.bookingType === 'youtube') {
    if (raw.service!=='Music marketing' || typeof raw.brief!=='string' || !raw.brief.trim() || raw.brief.length>2000 || typeof raw.project!=='string' || !raw.project.trim()) return failure(400,'Check booking details');
    try {
      raw.message='YouTube advertising booking request\n'+campaignSummary(raw.packageId,raw.formats,raw.budget)+'\nCampaign brief: '+raw.brief.trim();
    } catch {return failure(400,'Check campaign selection and budget');}
  }
  if (typeof raw.campaignPackage === 'string' && raw.campaignPackage.trim() && typeof raw.message === 'string') {
    raw.message = 'Campaign package: ' + raw.campaignPackage.trim().slice(0, 120) + '\n' + raw.message;
  }
  const data = {};
  for (const [key,max] of Object.entries({name:120,email:254,phone:40,project:160,service:50,message:4000})) {
    const optional = key === 'phone' || key === 'project';
    const value = raw[key] ?? (optional ? '' : null);
    if (typeof value !== 'string' || value.length > max || (!optional && !value.trim())) return failure(400,'Check '+key);
    data[key] = value.trim();
  }
  if (!services.has(data.service) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return failure(400,'Check email and service');
  if (raw.project !== undefined && !data.project) return failure(400,'Enter a project name');
  data.plan = raw.plan ?? '';
  if (data.plan !== '' && (data.service !== 'Music distribution' || !PLAN_NAMES.includes(data.plan))) return failure(400,'Check distribution plan');

  const sourcePage = typeof raw.sourcePage === 'string' && raw.sourcePage.startsWith('/') ? raw.sourcePage.trim().slice(0, 80) : '';
  const utm = typeof raw.utm === 'string' ? raw.utm.trim().slice(0, 180) : '';
  if (sourcePage || utm) {
    const tag = `\n[Lead source: ${sourcePage || '/'}${utm ? ' · UTM: ' + utm : ''}]`;
    if (data.message.length + tag.length <= 4000) data.message += tag;
  }

  const configured = Boolean(env.RESEND_API_KEY && env.NOTIFICATION_FROM && env.NOTIFICATION_TO);
  const receipt = await env.DB.prepare('INSERT INTO inquiries(name,email,phone,project,service,message,distribution_plan,notification_status) VALUES(?,?,?,?,?,?,?,?)')
    .bind(data.name,data.email,data.phone,data.project,data.service,data.message,data.plan,configured?'pending':'unconfigured').run();
  if (configured) {
    const id = receipt.meta.last_row_id;
    let state = 'failed';
    try {
      const email = await fetch('https://api.resend.com/emails',{
        method:'POST', signal:AbortSignal.timeout(6000),
        headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'vmc-inquiry-'+id},
        body:JSON.stringify({from:env.NOTIFICATION_FROM,to:[env.NOTIFICATION_TO],reply_to:data.email,subject:'Vampire Music Company · '+data.service,text:Object.entries(data).map(([k,v])=>k+': '+v).join('\n')})
      });
      if (email.ok && (await email.json()).id) state = 'accepted';
    } catch { /* The database receipt remains valid if delivery is unavailable. */ }
    try {await env.DB.prepare('UPDATE inquiries SET notification_status=? WHERE id=?').bind(state,id).run();}
    catch {console.error('Could not update notification status for inquiry',id);}
  }
  if (isForm) return new Response('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Inquiry received</title><main><h1>Inquiry received</h1><p>Thank you for getting in touch.</p><a href="/">Return to Vampire Music Company</a></main></html>',{status:201,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
  return Response.json({received:true},{status:201});
}

export default {
  async fetch(request,env) {
    const reqUrl = new URL(request.url);
    const path = reqUrl.pathname.replace(/\/$/,'') || '/';
    if (path === '/api/inquiries') {
      if (request.method !== 'POST') return failure(405,'Use POST');
      return saveInquiry(request,env);
    }
    if (!['GET','HEAD'].includes(request.method)) return failure(405,'Use GET');
    if (path === '/robots.txt') {
      const robots = `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${reqUrl.origin}/sitemap.xml\n`;
      return new Response(request.method==='HEAD'?null:robots,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'}});
    }
    if (path === '/sitemap.xml') {
      const urls = Object.keys(PAGES)
        .filter((p) => p !== '/admin')
        .map((p) => `  <url><loc>${reqUrl.origin}${p === '/' ? '/' : p}</loc></url>`)
        .join('\n');
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
      return new Response(request.method==='HEAD'?null:xml,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=3600'}});
    }
    if (path==='/success-stories') return Response.redirect(new URL('/#success-stories',request.url),302);
    if (['/creative-studio','/for-artists','/for-record-labels'].includes(path)) {
      return Response.redirect(new URL('/#services',request.url),302);
    }
    let body, type;
    if (Object.hasOwn(PAGES,path)) {
      body=PAGES[path]; type='text/html; charset=utf-8';
    } else if (Object.hasOwn(ASSETS,path)) {
      const asset=ASSETS[path];
      body=asset.binary ? Uint8Array.from(atob(asset.body),c=>c.charCodeAt(0)) : asset.body;
      type=asset.type;
    } else return new Response('Page not found',{status:404});
    const isVersionedAsset = Object.hasOwn(ASSETS,path) && reqUrl.searchParams.has('v');
    const cacheHeader = isVersionedAsset
      ? 'public, max-age=86400'
      : Object.hasOwn(ASSETS,path)
        ? 'public, max-age=60, must-revalidate'
        : 'no-cache, must-revalidate';
    return new Response(request.method==='HEAD'?null:body,{headers:{
      'Content-Type':type,'Cache-Control':cacheHeader,
      'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'
    }});
  }
};
