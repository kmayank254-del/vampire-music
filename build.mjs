import {stores} from './src/stores.mjs';
import {plans} from './src/plans.mjs';
import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
import {createPages} from './src/site.mjs';

const pages = createPages(await readFile('src/home.html','utf8'));
const assets = {};
for (const [path,file,type,binary] of [
  ['/violet-wave.jpg','src/violet-wave.jpg','image/jpeg',true],
  ...stores.map(([slug])=>['/stores/'+slug+'.png','src/stores/'+slug+'.png','image/png',true]),
  ['/logo.png','logo.png','image/png',true],
  ['/styles.css','src/styles.css','text/css',false],
  ...['youtube-client','youtube-config','youtube-model'].map(name=>['/'+name+'.mjs','src/'+name+'.mjs','text/javascript',false]),
  ['/site.js','src/client.js','text/javascript',false]
]) {
  assets[path] = {type,binary,body:(await readFile(file)).toString(binary?'base64':'utf8')};
}
await mkdir('dist/server',{recursive:true});
// Inline the same pricing model into the deployed single-file Worker.
const config = (await readFile('src/youtube-config.mjs','utf8')).replace('export const youtubeSettings','const cfg');
const model = (await readFile('src/youtube-model.mjs','utf8')).replace(/^import .*?;$/m,'').replaceAll('export ','');
const worker = config+'\n'+model+'\n'+await readFile('worker.mjs','utf8');
await writeFile('dist/server/index.js', 'const PLAN_NAMES = '+JSON.stringify(plans.map(plan=>plan.name))+';\nconst PAGES = '+JSON.stringify(pages)+';\nconst ASSETS = '+JSON.stringify(assets)+';\n'+worker);
await cp('drizzle','dist/server/drizzle',{recursive:true});
await writeFile('index.html',pages['/']);
