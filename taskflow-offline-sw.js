/* Personal edition cache. Never cache accounts, tokens or API responses. */
'use strict';
importScripts('./taskflow-media.js');
const RELEASE='personal-1.3.5';
const base=new URL(self.registration.scope);
const PREFIX='taskflow-personal:'+base.pathname+':';
const CACHE=PREFIX+RELEASE;
let allowedPromise;
// Only cache expected static response bodies; query-specific responses never replace a canonical asset.
function cacheableStatic(response,requested){
 if(!response.ok||response.redirected||response.status===206||response.type!=='basic')return false;
 if(requested.search)return false;
 const actual=new URL(response.url),isHtml=requested.pathname===base.pathname||requested.pathname===new URL('index.html',base).pathname;
 if(actual.origin!==requested.origin||actual.pathname!==requested.pathname)return false;
 const html=/^text\/html(?:\s*;|$)/i.test(response.headers.get('content-type')||'');
 return html===isHtml;
}
async function assetUrls(){
 if(!allowedPromise)allowedPromise=(async()=>{
  const cache=await caches.open(CACHE);
  const url=new URL('offline-manifest.json',base).href;
  let response=await cache.match(url);
  if(!response){response=await fetch(url,{cache:'no-cache'});if(!response.ok||response.redirected)throw Error('OFFLINE_MANIFEST_UNAVAILABLE')}
  const files=await response.json();
  return new Set(files.map(path=>new URL(path,base).href));
 })().catch(error=>{allowedPromise=null;throw error});
 return allowedPromise;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const manifest=new URL('offline-manifest.json',base).href;
 const response=await fetch(manifest,{cache:'reload'});
 if(!response.ok||response.redirected)throw Error('OFFLINE_MANIFEST_UNAVAILABLE');
 await cache.put(manifest,response);
 const files=[...await assetUrls()];
 // A failed dependency must not activate an incomplete offline version.
 for(let i=0;i<files.length;i+=6){
  await Promise.all(files.slice(i,i+6).map(async url=>{
   const r=await fetch(url,{cache:'reload',credentials:'same-origin'});
   if(!cacheableStatic(r,new URL(url)))throw Error('OFFLINE_ASSET_UNAVAILABLE '+new URL(url).pathname);
   if(new URL(url).pathname===new URL('index.html',base).pathname&&!(await r.clone().text()).includes('<meta name="taskflow-edition" content="personal">'))throw Error('OFFLINE_ENTRY_INVALID');
   await cache.put(url,r);
  }));
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const names=await caches.keys();
 await Promise.all(names.filter(name=>name.startsWith(PREFIX)&&name!==CACHE).map(name=>caches.delete(name)));
 await self.clients.claim();
})()));
async function serve(request){
 const requested=new URL(request.url);
 const normalized=requested.origin+requested.pathname;
 const assets=await assetUrls();
 const navigation=request.mode==='navigate'&&(requested.pathname===base.pathname||requested.pathname===new URL('index.html',base).pathname);
 if(!navigation&&!assets.has(normalized))return fetch(request);
 const cache=await caches.open(CACHE);
 const key=navigation?new URL('index.html',base).href:normalized;
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),10000);
 try{
  const response=await fetch(request,{signal:ctl.signal,cache:'no-cache'});
  if(response.redirected||!response.ok||response.status===206)return response;
  if(!navigation&&cacheableStatic(response,requested)){
   try{await cache.put(key,response.clone())}catch(_){}
  }
  return response;
 }catch(_){}finally{clearTimeout(timer)}
 return await cache.match(key)||Response.error();
}
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 // The cache allowlist contains static application files only.
 if(url.pathname.includes('/audio/')&&url.pathname.endsWith('.mp3')){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   const cachedFetch=async path=>await cache.match(String(path))||fetch(path);
   return await self.TaskFlowPersonalMedia.response(event.request,{},cachedFetch)||serve(event.request);
  })());
 }else event.respondWith(serve(event.request));
});

// Only this welcome notification uses this handler; preserve other notifications.
self.addEventListener('notificationclick',event=>{
 if(event.notification.tag!=='taskflow-personal-newyear-2027')return;
 event.notification.close();
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const app=windows.find(client=>client.url.startsWith(base.href));
  if(app)return app.focus();
  return self.clients.openWindow(base.href);
 })());
});
