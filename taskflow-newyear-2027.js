/* Temporary, local-only New Year welcome. UTC boundaries correspond to Guatemala. */
(() => {
 'use strict';
 const start=Date.parse('2027-01-01T06:00:00Z'), end=Date.parse('2027-01-08T06:00:00Z');
 const key='taskflow-personal:newyear-2027:dismissed';
 let dialog=null, dismissed=false, timer=0, notifying=false, notified=false, optIn=null, declined=false, requesting=false;
 const noticeKey=key+':notification';
 async function notify(){
  if(notifying||notified||!('Notification' in window)||Notification.permission!=='granted')return;
  try{if(localStorage.getItem(noticeKey)==='1'){notified=true;return}}catch(_){}
  notifying=true;
  try{
   const registration=await navigator.serviceWorker?.getRegistration();
   if(Date.now()<start||Date.now()>=end||!window.TaskFlowFirebase?.getUser?.()?.uid)return;
   if(!registration?.active)return;
   await registration.showNotification('¡Bienvenido al 2027! ✦',{body:'Un nuevo año, nuevas metas. Comienza tu siguiente capítulo en TaskFlow Personal.',tag:'taskflow-personal-newyear-2027',icon:'./assets/pwa/taskflow-192.png',silent:true});
   notified=true;try{localStorage.setItem(noticeKey,'1')}catch(_){}
  }catch(_){}finally{notifying=false}
 }
 function seen(){try{return dismissed||localStorage.getItem(key)==='1'}catch(_){return dismissed}}
 function remember(){dismissed=true;try{localStorage.setItem(key,'1')}catch(_){}}
 function armed(now=Date.now()){return now>=start&&now<end&&!seen()}
 function visible(el){return !!el&&!el.hidden&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'}
 function available(){
  return !!window.TaskFlowFirebase?.getUser?.()?.uid &&
    !visible(document.getElementById('tfPermissionGateT52')) &&
    !document.querySelector('dialog[open], #windowContainer.open');
 }
 function hideOptIn(){optIn?.remove();optIn=null}
 function offerOptIn(){
  const eligible=Date.now()<start&&Date.now()>=start-24*60*60*1000&&available()&&
   !declined&&('Notification' in window)&&Notification.permission==='default'&&
   typeof Notification.requestPermission==='function'&&('serviceWorker' in navigator);
  if(!eligible){hideOptIn();return}
  if(optIn)return;
  const o=document.createElement('aside');o.id='tf2027-optin';o.setAttribute('aria-label','Aviso de Año Nuevo');
  o.innerHTML='<div class="tf27-opt-icon" aria-hidden="true">✦</div><div><strong>Un aviso especial a medianoche</strong><p>Activa las notificaciones de Chrome y deja TaskFlow abierto para recibirlo.</p><button type="button" class="tf27-opt-enable">Activar aviso</button></div><button type="button" class="tf27-opt-close" aria-label="Ocultar aviso">×</button>';
  o.querySelector('.tf27-opt-close').addEventListener('click',()=>{declined=true;hideOptIn()});
  o.querySelector('.tf27-opt-enable').addEventListener('click',async()=>{
   if(requesting||Notification.permission!=='default')return;
   requesting=true;o.querySelector('.tf27-opt-enable').disabled=true;
   try{await Notification.requestPermission()}catch(_){}finally{requesting=false;declined=true;hideOptIn();tick()}
  });
  optIn=o;document.body.appendChild(o);
 }
 function make(){
  const d=document.createElement('dialog');
  d.id='tf2027-welcome';d.setAttribute('aria-labelledby','tf2027-title');d.setAttribute('aria-describedby','tf2027-copy');
  d.innerHTML=`<div class="tf2027-shell"><button type="button" class="tf2027-close" aria-label="Cerrar bienvenida" autofocus>×</button>
 <div class="tf2027-stage" aria-hidden="true">
 <svg viewBox="0 0 620 290" xmlns="http://www.w3.org/2000/svg" role="presentation">
 <defs><radialGradient id="tf27sun"><stop stop-color="#ffe5a0"/><stop offset="1" stop-color="#e9a466"/></radialGradient><linearGradient id="tf27mount" x2="0" y2="1"><stop stop-color="#335486"/><stop offset="1" stop-color="#0c1938"/></linearGradient><linearGradient id="tf27trail"><stop stop-color="#ffe09c" stop-opacity="0"/><stop offset="1" stop-color="#ffe09c"/></linearGradient></defs>
 <circle cx="310" cy="180" r="55" fill="url(#tf27sun)" opacity=".92"/>
 <path d="M0 242L91 160 149 208 210 146 287 227 347 177 400 204 487 136 620 240V290H0Z" fill="url(#tf27mount)" stroke="#91d8fe" stroke-opacity=".22"/>
 <path d="M0 258L92 230 160 257 249 230 310 249 414 222 523 256 620 231V290H0Z" fill="#0c1732"/>
 <g class="tf27-fire" transform="translate(122 69)" stroke="#ffcf80" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M0 -13V-45M0 13V45M-13 0H-45M13 0H45M9 -9L32 -32M-9 -9L-32 -32M9 9L32 32M-9 9L-32 32"/><circle r="20" stroke-width=".7" stroke-dasharray="2 8"/></g>
 <g class="tf27-fire tf27-fire-alt" transform="translate(504 86)" stroke="#76e8f4" stroke-width="2" stroke-linecap="round" fill="none"><path d="M0 -10V-37M0 10V37M-10 0H-37M10 0H37M7 -7L26 -26M-7 -7L-26 -26M7 7L26 26M-7 7L-26 26"/><circle r="15" stroke-width=".7" stroke-dasharray="2 5"/></g>
 <g class="tf27-rocket"><path d="M250 226Q336 136 410 72" fill="none" stroke="url(#tf27trail)" stroke-width="3" stroke-dasharray="6 8"/><g transform="translate(420 62) rotate(44)"><path d="M0 -23C-16 -10 -17 12 -10 25H10C17 12 16 -10 0 -23Z" fill="#e6f5ff" stroke="#a8d7ee"/><circle cy="3" r="6" fill="#0f426a" stroke="#63dcef" stroke-width="2"/><path d="M-10 16L-19 26V35L-4 26M10 16L19 26V35L4 26" fill="#51d7e8"/><path d="M-5 29L0 48 5 29" fill="#ffd487"/></g></g>
 <g fill="#d7f4ff" opacity=".85"><circle cx="50" cy="36" r="2"/><circle cx="203" cy="30" r="2"/><circle cx="272" cy="81" r="1.7"/><circle cx="352" cy="37" r="2"/><circle cx="573" cy="43" r="2"/><circle cx="592" cy="162" r="1.5"/><circle cx="30" cy="143" r="1.8"/><path d="M240 115v12m-6-6h12M549 134v12m-6-6h12M167 130v10m-5-5h10" stroke="#ffe5aa" stroke-width="1.5"/></g>
 </svg>
 <span class="tf2027-badge">✦ &nbsp; UN NUEVO COMIENZO &nbsp; ✦</span><strong class="tf2027-year">2027</strong></div>
 <div class="tf2027-message"><p class="tf2027-kicker">TASKFLOW PERSONAL · NUEVO CAPÍTULO</p><h2 id="tf2027-title">¡Bienvenido al 2027!</h2><p id="tf2027-copy">Hoy comienza una nueva historia. Haz que tus sueños tengan un plan, tus decisiones un propósito y tus pequeños esfuerzos se conviertan en grandes victorias.</p><div class="tf2027-footer"><span>✦</span> Un día a la vez. Una meta a la vez. <span>✦</span></div></div></div>`;
  d.querySelector('button').addEventListener('click',()=>{remember();d.close();d.remove();dialog=null;tick()});
  d.addEventListener('cancel',()=>remember());
  d.addEventListener('close',()=>{remember();d.remove();if(dialog===d){dialog=null;tick()}});
  document.body.appendChild(d);return d;
 }
 function tick(){
  clearTimeout(timer);
  const now=Date.now();
  if(now>=end){hideOptIn();if(dialog?.open)dialog.close();return}
  if(now<start){offerOptIn();timer=setTimeout(tick,Math.min(start-now,now>=start-24*60*60*1000?1000:Math.min(start-24*60*60*1000-now,2147483647)));return}
  hideOptIn();
  if(window.TaskFlowFirebase?.getUser?.()?.uid)void notify();
  if(!seen()&&!dialog&&available()){
   try{dialog=make();dialog.showModal()}catch(_){dialog?.remove();dialog=null}
  }
  if(!seen()||(('Notification' in window)&&Notification.permission==='granted'&&!notified))timer=setTimeout(tick,1000);
 }
 function init(){tick();document.addEventListener('visibilitychange',tick);window.addEventListener('focus',tick);window.addEventListener('pageshow',tick);window.addEventListener('storage',e=>{if(e.key===key&&seen()&&dialog?.open)dialog.close()})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
