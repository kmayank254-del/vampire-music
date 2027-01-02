import {dirname,join} from 'node:path';
import {stores} from './src/stores.mjs';
import {plans} from './src/plans.mjs';
import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
import {build} from 'esbuild';
import {createPages} from './src/site.mjs';

const adminBundle = await build({
  entryPoints: ['src/admin-client.mjs'],
  bundle: true,
  format: 'esm',
  minify: true,
  target: 'es2022',
  write: false,
});

const assistantBundle = await build({
  entryPoints: ['src/assistant.mjs'],
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2022',
  write: false,
});

const pages = createPages(await readFile('src/home.html','utf8'));
const assets = {
  '/admin.js': {type:'text/javascript', binary:false, body:adminBundle.outputFiles[0].text},
  '/assistant.js': {type:'text/javascript', binary:false, body:assistantBundle.outputFiles[0].text}
};
for (const [path,file,type,binary] of [
  ['/violet-wave.jpg','src/violet-wave.jpg','image/jpeg',true],
  ['/og.png','src/og.png','image/png',true],
  ...stores.map(([slug])=>['/stores/'+slug+'.png','src/stores/'+slug+'.png','image/png',true]),
  ['/logo.png','logo.png','image/png',true],
  ['/favicon.ico','logo.png','image/png',true],
  ['/styles.css','src/styles.css','text/css',false],
  ...['youtube-client','youtube-config','youtube-model'].map(name=>['/'+name+'.mjs','src/'+name+'.mjs','text/javascript',false]),
  ['/site.js','src/client.js','text/javascript',false]
]) {
  assets[path] = {type,binary,body:(await readFile(file)).toString(binary?'base64':'utf8')};
}
await mkdir('dist/server',{recursive:true});
await mkdir('public',{recursive:true});
// Inline the same pricing model into the deployed single-file Worker.
const config = (await readFile('src/youtube-config.mjs','utf8')).replace('export const youtubeSettings','const cfg');
const model = (await readFile('src/youtube-model.mjs','utf8')).replace(/^import .*?;$/m,'').replaceAll('export ','');
const worker = config+'\n'+model+'\n'+await readFile('worker.mjs','utf8');
await writeFile('dist/server/index.js', 'const PLAN_NAMES = '+JSON.stringify(plans.map(plan=>plan.name))+';\nconst PAGES = '+JSON.stringify(pages)+';\nconst ASSETS = '+JSON.stringify(assets)+';\n'+worker);
await cp('drizzle','dist/server/drizzle',{recursive:true});
await writeFile('index.html',pages['/']);

// Emit pre-rendered static pages and assets into public/ for zero-cold-start Vercel CDN delivery.
for (const [route,html] of Object.entries(pages)) {
  const outPath = route === '/' ? join('public','index.html') : join('public',route.replace(/^\/+/,''),'index.html');
  await mkdir(dirname(outPath),{recursive:true});
  await writeFile(outPath,html);
}
for (const [assetPath,asset] of Object.entries(assets)) {
  const outPath = join('public',assetPath.replace(/^\/+/,''));
  await mkdir(dirname(outPath),{recursive:true});
  await writeFile(outPath, asset.binary ? Buffer.from(asset.body,'base64') : asset.body);
}
const siteOrigin = 'https://vampiremusic.in';
const lastmod = new Date().toISOString().slice(0, 10);
await writeFile(join('public','robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${siteOrigin}/sitemap.xml\n`);
const priorityFor = (p) => (p === '/' ? '1.0' : ['/music-distribution','/music-marketing','/music-marketing/youtube-ads','/portfolio'].includes(p) ? '0.9' : ['/about','/contact'].includes(p) ? '0.7' : '0.4');
const sitemapUrls = Object.keys(pages)
  .filter((p) => p !== '/admin')
  .map((p) => `  <url><loc>${siteOrigin}${p === '/' ? '/' : p}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>${priorityFor(p)}</priority></url>`)
  .join('\n');
await writeFile(join('public','sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`);
