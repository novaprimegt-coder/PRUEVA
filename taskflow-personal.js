/* Personal edition. No advertising, commercial memberships or social services. */
(() => {
 'use strict';
 window.TaskFlowPersonal=Object.freeze({edition:'personal',release:'1.1.1',firebaseProject:'taskflow-b0ece'});
 // Keep application initialization independent of optional offline preparation.
 async function prepareOffline(){
  if(!('serviceWorker' in navigator)||!window.isSecureContext)return;
  try{
   const base=new URL('./',document.baseURI);
   const worker=await navigator.serviceWorker.register(new URL('taskflow-offline-sw.js',base),{scope:base.pathname,updateViaCache:'none'});
   void worker.update().catch(()=>{});
  }catch(error){console.warn('TaskFlow personal: no se pudo preparar el acceso sin conexión.',error?.message)}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>void prepareOffline(),{once:true});
 else void prepareOffline();
})();
