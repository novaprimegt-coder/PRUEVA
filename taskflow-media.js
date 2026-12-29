/* Byte-exact assembly of the original, user-owned large audio asset. */
(() => {
 'use strict';
 const scope=globalThis;
 const base=new URL('./',scope.document?.baseURI||scope.registration.scope);
 const originalFetch=scope.fetch.bind(scope);
 let manifestPromise;
 const pending=new Map();
 async function manifest(fetcher){
  if(!manifestPromise)manifestPromise=(async()=>{
   const response=await fetcher(new URL('media-manifest.json',base).href);
   if(!response.ok)throw Error('MEDIA_MANIFEST_UNAVAILABLE');
   return response.json();
  })().catch(error=>{manifestPromise=null;throw error});
  return manifestPromise;
 }
 async function assemble(item,fetcher){
  if(!pending.has(item.path))pending.set(item.path,(async()=>{
   const buffers=await Promise.all(item.parts.map(async part=>{
    const response=await fetcher(new URL(part.path,base).href);
    if(!response.ok)throw Error('MEDIA_PART_UNAVAILABLE');
    const data=await response.arrayBuffer();
    if(data.byteLength!==part.size)throw Error('MEDIA_PART_INCOMPLETE');
    const digest=await crypto.subtle.digest('SHA-256',data);
    const hash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
    if(hash!==part.sha256)throw Error('MEDIA_PART_INTEGRITY');
    return data;
   }));
   const blob=new Blob(buffers,{type:item.type});
   if(blob.size!==item.size)throw Error('MEDIA_INCOMPLETE');
   return blob;
  })().finally(()=>pending.delete(item.path)));
  return pending.get(item.path);
 }
 async function response(input,options={},fetcher=originalFetch){
  const url=new URL(typeof input==='string'||input instanceof URL?String(input):input.url,base);
  if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname+'audio/')||!url.pathname.endsWith('.mp3'))return null;
  const item=(await manifest(fetcher)).find(x=>new URL(x.path,base).pathname===url.pathname);
  if(!item)return null;
  const blob=await assemble(item,fetcher);
  const headers=new Headers({'Content-Type':item.type,'Content-Length':String(blob.size),'Accept-Ranges':'bytes'});
  const range=new Headers(options.headers||input?.headers).get('Range');
  if(range){
   const match=/^bytes=(\d*)-(\d*)$/.exec(range);
   if(!match||(!match[1]&&!match[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
   const start=match[1]?Number(match[1]):Math.max(0,blob.size-Number(match[2]));
   const end=match[1]&&match[2]?Math.min(blob.size-1,Number(match[2])):blob.size-1;
   if(start>=blob.size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
   headers.set('Content-Range',`bytes ${start}-${end}/${blob.size}`);headers.set('Content-Length',String(end-start+1));
   return new Response(blob.slice(start,end+1),{status:206,headers});
  }
  return new Response(blob,{headers});
 }
 scope.TaskFlowPersonalMedia=Object.freeze({response});
 if(scope.document){
  scope.fetch=async(input,options)=>await response(input,options)||originalFetch(input,options);
 }
})();
