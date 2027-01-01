import { integrateSpiritual } from './spiritual-build.mjs';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const source=new URL('./',import.meta.url);
const dest=new URL('dist/',source);
const load=async name=>JSON.parse(await readFile(new URL(name,source),'utf8'));
const hash=data=>createHash('sha256').update(data).digest('hex');
const target=async name=>{
 const url=new URL(name,dest);
 if(!url.href.startsWith(dest.href))throw Error('Ruta no válida');
 await mkdir(dirname(fileURLToPath(url)),{recursive:true});
 return url;
};
const files=await load('offline-manifest.json');
for(const name of [...files,'offline-manifest.json','taskflow-offline-sw.js']){
 await copyFile(new URL(name,source),await target(name));
}
for(const asset of await load('media-manifest.json')){
 const parts=[];
 for(const part of asset.parts){
  const data=await readFile(new URL(part.path,dest));
  if(data.length!==part.size||hash(data)!==part.sha256)throw Error('Audio incompleto '+part.path);
  parts.push(data);
 }
 const audio=Buffer.concat(parts);
 if(audio.length!==asset.size||hash(audio)!==asset.sha256)throw Error('Audio no válido');
 await writeFile(await target(asset.path),audio);
}
await integrateSpiritual(source,dest);
// Installable PWA metadata stays isolated from the original TaskFlow source.
const entry=new URL('index.html',dest);
const original=await readFile(entry,'utf8');
if(!original.includes('</head>'))throw Error('Entrada PWA no válida');
await writeFile(entry,original.replace('taskflow-personal.js?v=1.0.1','taskflow-personal.js?v=1.3.4').replace('</head>',[
 '<link rel="stylesheet" href="./taskflow-newyear-2027.css">',
 '<script src="./taskflow-newyear-2027.js" defer></script>',
 '<link rel="manifest" href="./manifest.webmanifest" crossorigin="use-credentials">',
 '<link rel="icon" type="image/png" sizes="192x192" href="./assets/pwa/taskflow-192.png">',
 '<link rel="apple-touch-icon" href="./assets/pwa/taskflow-192.png">',
 '<meta name="apple-mobile-web-app-capable" content="yes">',
 '<meta name="apple-mobile-web-app-title" content="TaskFlow Personal">',
 '</head>'
].join('\n')));

const auth=await readFile(new URL('taskflow-firebase-v108.js',dest),'utf8');
const project=auth.match(/projectId:'([^']+)'/)?.[1];
if(project!=='taskflow-b0ece')throw Error('Proyecto Firebase incorrecto');
console.log('TaskFlow Personal · archivos y audio comprobados · '+project);
// Solo consulta la configuración pública del proyecto, sin leer perfiles ni escribir datos.
if(process.env.VERCEL==='1'){
 const key=auth.match(/apiKey:'([^']+)'/)?.[1];
 const config=await fetch('https://identitytoolkit.googleapis.com/v1/projects?key='+encodeURIComponent(key),{signal:AbortSignal.timeout(8000)}).then(async r=>r.ok?await r.json():null).catch(()=>null);
 if(config?.projectId&&String(config.projectId)!==project&&String(config.projectId)!==auth.match(/messagingSenderId:'([^']+)'/)?.[1])throw Error('La cuenta Firebase no corresponde al proyecto de origen');
 console.log(config?.projectId?'Firebase Auth · proyecto confirmado':'Firebase Auth · comprobación remota pendiente');
}
