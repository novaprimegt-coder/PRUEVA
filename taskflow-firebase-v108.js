(function(){
'use strict';
if(window.__tfV108WebAuth)return;window.__tfV108WebAuth=true;
const C={apiKey:'AIzaSyAswSpJcc1oEy93DFcKZ-9RBfszuGJJbKQ',authDomain:'taskflow-b0ece.firebaseapp.com',projectId:'taskflow-b0ece',storageBucket:'taskflow-b0ece.firebasestorage.app',messagingSenderId:'1015897402601',appId:'1:1015897402601:web:68350cebb63c52d72c1478'};
const V='12.18.0',S='taskflow_firebase_session_v1';
const PROFILE_API='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(C.projectId)+'/databases/'+encodeURIComponent('(default)')+'/documents';
const PHOTO_CACHE='taskflow_profile_photo_v1_';
const st={ready:false,init:null,mode:null,auth:null,user:null,idToken:null,refreshToken:null,expiresAt:0,epoch:0,busy:false,refreshing:null,unsubscribe:null,persistence:'local'};
let photoUid='';
const $=id=>document.getElementById(id);
function ui(){
 if(!$('tfProfilePhotoStyle')){const s=document.createElement('style');s.id='tfProfilePhotoStyle';s.textContent='.tf-profile-button .tf-profile-thumb{display:none;width:100%;height:100%;object-fit:cover;border-radius:50%}.tf-profile-button.has-photo{padding:0;overflow:hidden;background:#111827}.tf-profile-button.has-photo svg,.tf-profile-button.has-photo .tf-profile-initial{display:none!important}.tf-profile-button.has-photo .tf-profile-thumb{display:block}.tf-profile-avatar{position:relative;overflow:hidden}.tf-profile-avatar .tf-profile-photo{display:none;width:100%;height:100%;object-fit:cover}.tf-profile-avatar.has-photo{background:#111827;border-color:rgba(78,205,196,.35)}.tf-profile-avatar.has-photo svg,.tf-profile-avatar.has-photo strong{display:none!important}.tf-profile-avatar.has-photo .tf-profile-photo{display:block}.tf-profile-photo-tools{display:grid;gap:8px;padding:10px 11px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid var(--border-light)}.tf-profile-photo-tools span{display:block;font-size:8px;color:var(--text-muted);text-transform:uppercase;letter-spacing:.07em}.tf-profile-photo-tools button{min-height:38px;border-radius:11px;border:1px solid rgba(78,205,196,.30);background:rgba(78,205,196,.10);color:var(--accent-primary);font-size:10px;font-weight:800;cursor:pointer}.tf-profile-photo-tools button:disabled{opacity:.5;cursor:not-allowed}';document.head.appendChild(s)}
 if(!$('tfProfileButton')){const h=document.querySelector('.top-bar-left'),a=$('appTitle');if(h){const b=document.createElement('button');b.id='tfProfileButton';b.type='button';b.className='tf-profile-button';b.title='Perfil';b.setAttribute('aria-label','Abrir perfil');b.innerHTML='<img id="tfProfileThumb" class="tf-profile-thumb" alt=""><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4.5 20c.9-4 3.4-6 7.5-6s6.6 2 7.5 6"></path></svg><span class="tf-profile-initial" id="tfProfileInitial">U</span><span class="tf-profile-status-dot" aria-hidden="true"></span>';a&&a.parentNode===h?a.insertAdjacentElement('afterend',b):h.appendChild(b)}}
 if(!$('tfProfileOverlay')){const d=document.createElement('div');d.className='tf-profile-overlay';d.id='tfProfileOverlay';d.setAttribute('aria-hidden','true');d.innerHTML='<section class="tf-profile-card" role="dialog" aria-modal="true" aria-labelledby="tfProfileTitle"><div class="tf-profile-head"><div class="tf-profile-avatar" id="tfProfileAvatar"><img id="tfProfilePhoto" class="tf-profile-photo" alt="Foto de perfil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4.5 20c.9-4 3.4-6 7.5-6s6.6 2 7.5 6"></path></svg><strong id="tfProfileAvatarInitial">U</strong></div><div class="tf-profile-headcopy"><small>CUENTA TASKFLOW</small><h2 id="tfProfileTitle">Perfil</h2><p id="tfProfileSubtitle">Cuenta y sincronización</p></div><button class="tf-profile-close" id="tfProfileClose" type="button" aria-label="Cerrar perfil">×</button></div><div class="tf-profile-state pending" id="tfProfileState">Preparando tu cuenta...</div><div class="tf-profile-form" id="tfProfileAuthForm"><div class="tf-profile-field"><label for="tfProfileName">Nombre visible</label><input id="tfProfileName" type="text" maxlength="80" autocomplete="name" placeholder="Tu nombre"></div><div class="tf-profile-field"><label for="tfProfileEmail">Correo electrónico</label><input id="tfProfileEmail" type="email" maxlength="180" autocomplete="email" placeholder="correo@ejemplo.com"></div><div class="tf-profile-field"><label for="tfProfilePassword">Contraseña</label><input id="tfProfilePassword" type="password" maxlength="128" autocomplete="current-password" placeholder="Mínimo 6 caracteres"></div><div class="tf-profile-actions"><button class="tf-profile-action primary" id="tfProfileSignIn" type="button">Iniciar sesión</button><button class="tf-profile-action" id="tfProfileCreate" type="button">Crear cuenta</button></div><button class="tf-profile-action" id="tfProfileReset" type="button">Restablecer contraseña</button></div><div class="tf-profile-userbox" id="tfProfileUserBox"><div class="tf-profile-userrow"><span>Nombre</span><strong id="tfProfileUserName">—</strong></div><div class="tf-profile-userrow"><span>Correo</span><strong id="tfProfileUserEmail">—</strong></div><div class="tf-profile-photo-tools"><span>Foto de perfil</span><input id="tfProfilePhotoInput" type="file" accept="image/jpeg,image/png,image/webp" hidden><button id="tfProfilePhotoChange" type="button">Cambiar foto</button></div><button class="tf-profile-action danger" id="tfProfileSignOut" type="button">Cerrar sesión</button></div><div class="tf-profile-message" id="tfProfileMessage" aria-live="polite"></div><p class="tf-profile-note">TaskFlow no guarda tu contraseña. Tu cuenta mantiene tu información sincronizada de forma segura.</p></section>';document.body.appendChild(d)}
}
function msg(t,k=''){const e=$('tfProfileMessage');if(e){e.textContent=t||'';e.className='tf-profile-message'+(k?' '+k:'')}}
function stateText(t,ok){const e=$('tfProfileState');if(e){e.textContent=t;e.className='tf-profile-state '+(ok?'ready':'pending')}}
function norm(u){const uid=String(u&&(u.uid||u.localId)||'');if(!uid)return null;return{uid,email:String(u.email||''),displayName:String(u.displayName||'')}}
function photoKey(uid){return PHOTO_CACHE+uid}
function cachedPhoto(uid){try{return localStorage.getItem(photoKey(uid))||''}catch(_){return''}}
function saveCachedPhoto(uid,data){try{if(data)localStorage.setItem(photoKey(uid),data);else localStorage.removeItem(photoKey(uid))}catch(_){}}
function setPhoto(data){const b=$('tfProfileButton'),t=$('tfProfileThumb'),a=$('tfProfileAvatar'),p=$('tfProfilePhoto');if(data){if(t)t.src=data;if(p)p.src=data;if(b)b.classList.add('has-photo');if(a)a.classList.add('has-photo')}else{if(t)t.removeAttribute('src');if(p)p.removeAttribute('src');if(b)b.classList.remove('has-photo');if(a)a.classList.remove('has-photo')}}
async function profileRequest(uid,opt){const tok=await getToken(false);if(!tok||st.user?.uid!==uid)throw new Error('AUTH_REQUIRED');const url=PROFILE_API+'/users/'+encodeURIComponent(uid)+'/profile/avatar';const options=Object.assign({},opt||{});options.headers=Object.assign({'Authorization':'Bearer '+tok,'Content-Type':'application/json'},options.headers||{});let r=await fetch(url,options);if(r.status===401){const fresh=await getToken(true);if(fresh){options.headers.Authorization='Bearer '+fresh;r=await fetch(url,options)}}if(r.status===404)return null;const body=await r.json().catch(()=>({}));if(!r.ok)throw new Error(body&&body.error&&body.error.message||('HTTP '+r.status));return body}
function readPhoto(doc){return String(doc&&doc.fields&&doc.fields.photoData&&doc.fields.photoData.stringValue||'')}
let photoRevision=0,photoPending=null;
function applyPhoto(uid,photo){
 if(st.user?.uid!==uid||photoUid!==uid)return;
 photoRevision++;
 const safe=/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(photo)?photo:'';
 saveCachedPhoto(uid,safe);setPhoto(safe);
}
async function loadPhoto(uid){
 if(st.user?.uid!==uid||photoPending?.uid===uid)return;
 const local=cachedPhoto(uid);
 if(local)setPhoto(local);
 const pending={uid,revision:photoRevision};
 photoPending=pending;
 try{
  const doc=await profileRequest(uid,{method:'GET'});
  if(photoRevision===pending.revision)applyPhoto(uid,readPhoto(doc));
 }catch(e){console.warn('TaskFlow profile photo load:',e)}
 finally{if(photoPending===pending)photoPending=null}
}
async function savePhoto(uid,data){
 const name='projects/'+C.projectId+'/databases/(default)/documents/users/'+uid+'/profile/avatar';
 const body={name,fields:{photoData:{stringValue:data},updatedAt:{integerValue:String(Date.now())}}};
 await profileRequest(uid,{method:'PATCH',body:JSON.stringify(body)});
 applyPhoto(uid,data);
}
document.addEventListener('taskflow:cloud-avatar',event=>applyPhoto(event.detail?.uid,event.detail?.photo||''));
document.addEventListener('taskflow:cloud-avatar-refresh',event=>{void loadPhoto(event.detail?.uid)});
async function toSquareDataUrl(file){
 if(!file||!/^image\/(jpeg|png|webp)$/i.test(file.type||''))throw Error('TYPE');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('IMAGE'));img.src=url});
  const w=img.naturalWidth,h=img.naturalHeight,side=Math.min(w,h);
  if(!side)throw Error('IMAGE');
  const c=document.createElement('canvas');c.width=c.height=256;
  const ctx=c.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,(w-side)/2,(h-side)/2,side,side,0,0,256,256);
  const out=c.toDataURL('image/jpeg',0.84);
  if(!out||out.length>850000)throw Error('SIZE');
  return out;
 }finally{URL.revokeObjectURL(url)}
}
async function changePhoto(ev){const input=ev&&ev.target,file=input&&input.files&&input.files[0];if(!file||!st.user||!st.user.uid)return;const button=$('tfProfilePhotoChange');if(button)button.disabled=true;try{msg('Preparando foto...');const uid=st.user.uid,data=await toSquareDataUrl(file);if(st.user?.uid!==uid)return;msg('Guardando foto...');await savePhoto(uid,data);msg('Foto de perfil actualizada.','ok')}catch(e){const c=String(e&&e.message||'');msg(c==='TYPE'?'Selecciona una imagen JPG, PNG o WEBP.':c==='SIZE'?'La imagen es demasiado grande. Selecciona otra foto.':'No se pudo actualizar la foto. Inténtalo de nuevo.','bad')}finally{if(input)input.value='';if(button)button.disabled=false}}
/* Acceso personal mediante Firebase. Sin registro comercial adicional. */
let workspace=null, renderedUid, reconnect=false;
async function authorizeWorkspace(uid,token){
 if(!uid||!token)throw Error('AUTH_REQUIRED');
 // SDK credentials or a successful Identity Toolkit response authorize this
 // personal workspace. Firestore still validates the same Firebase ID token.
 workspace={uid,kind:'personal'};
}
async function acceptSDK(user){
 if(!user){render(null);return}
 await authorizeWorkspace(user.uid,await user.getIdToken());
 if(st.auth.currentUser?.uid!==user.uid)throw Error('SESSION_CHANGED');
 render(user)
}
async function acceptREST(data){
 await authorizeWorkspace(data.localId,data.idToken);apply(data)
}
function render(u){
 if(u&&workspace?.uid!==(u.uid||u.localId))return;
 if(!u)workspace=null;else reconnect=false;
 const previousUid=renderedUid;
 st.user=norm(u);const on=!!st.user,b=$('tfProfileButton'),a=$('tfProfileAvatar'),f=$('tfProfileAuthForm'),box=$('tfProfileUserBox');
 const n=(st.user&&(st.user.displayName||st.user.email)||'U').trim().charAt(0).toUpperCase()||'U';
 if(b)b.classList.toggle('authenticated',on);if(a)a.classList.toggle('authenticated',on);
 if($('tfProfileInitial'))$('tfProfileInitial').textContent=n;if($('tfProfileAvatarInitial'))$('tfProfileAvatarInitial').textContent=n;
 if(f)f.style.display=on?'none':'grid';if(box)box.classList.toggle('open',on);
 const overlay=$('tfProfileOverlay');
 if(overlay&&(window.__tfV13051ProfileCompact||overlay.classList.contains('tf13051-logged-in')||overlay.classList.contains('tf13051-logged-out'))){overlay.classList.toggle('tf13051-logged-in',on);overlay.classList.toggle('tf13051-logged-out',!on)}
 if(on&&$('tf130119LoginPassword'))$('tf130119LoginPassword').value='';
 if(on){
  const name=$('tfProfileUserName'),email=$('tfProfileUserEmail');
  if(name)name.textContent=st.user.displayName||'Sin nombre visible';
  if(email)email.textContent=st.user.email||'Sin correo';
  stateText(st.persistence==='none'?'Sesión activa durante esta apertura.':st.persistence==='session'?'Sesión activa en esta ventana.':'Sesión activa.',true);
  if(photoUid!==st.user.uid){photoUid=st.user.uid;loadPhoto(st.user.uid)}
 }else{photoUid='';setPhoto('');stateText(st.ready?'Cuenta lista. Puedes iniciar sesión o crear una cuenta.':'Preparando tu cuenta...',st.ready)}
 if(previousUid!==st.user?.uid){
  renderedUid=st.user?.uid;
  if(previousUid){

   for(const id of ['tfProfileName','tfProfileEmail','tfProfilePassword','tf130119LoginEmail','tf130119LoginPassword']){
    const field=$(id);if(field)field.value=''
   }
  }
  document.dispatchEvent(new Event('taskflow:firebase-auth-changed'))
 }

}
const scriptLoads=new Map();
function load(src,ready){
 if(ready())return Promise.resolve();if(scriptLoads.has(src))return scriptLoads.get(src);
 let created=false;
 const task=new Promise((resolve,reject)=>{
  let script=[...document.scripts].find(s=>s.src===src),timer=0,poll=0,done=false;
  function finish(error){if(done)return;done=true;clearTimeout(timer);clearInterval(poll);if(script){script.removeEventListener('load',loaded);script.removeEventListener('error',failed)}if(error){if(created)script.remove();reject(error)}else resolve()}
  function loaded(){if(ready())finish();else finish(new Error('SDK_UNAVAILABLE'))}
  function failed(){finish(new Error('SDK_UNAVAILABLE'))}
  if(!script){script=document.createElement('script');script.src=src;script.async=false;created=true}
  script.addEventListener('load',loaded);script.addEventListener('error',failed);
  timer=setTimeout(()=>finish(new Error('SDK_UNAVAILABLE')),10000);
  poll=setInterval(()=>{if(ready())finish()},100);
  if(created)document.head.appendChild(script);else if(ready())finish();
 });
 scriptLoads.set(src,task);task.catch(()=>{if(scriptLoads.get(src)===task)scriptLoads.delete(src)});return task;
}
function saveRest(){
 const value=JSON.stringify({user:st.user,refreshToken:st.refreshToken,savedAt:Date.now()});
 try{localStorage.setItem(S,value);try{sessionStorage.removeItem(S)}catch(_){}st.persistence='local';return}catch(_){}
 try{localStorage.removeItem(S)}catch(_){}
 try{sessionStorage.setItem(S,value);st.persistence='session';return}catch(_){}
 st.persistence='none';
}
function clearRest(){
 st.epoch++;try{localStorage.removeItem(S)}catch(_){}try{sessionStorage.removeItem(S)}catch(_){}
 st.refreshToken=st.idToken=null;st.expiresAt=0;st.refreshing=null;
}
function errorCode(error){return String(error&&error.code||error&&error.message||error||'').replace(/^auth\//,'').replace(/^Firebase:\s*/,'').split(/\s*:\s*/)[0]}
function authMessage(error){
 const code=errorCode(error);
 const errors={
  'invalid-credential':'Correo o contraseña incorrectos.','wrong-password':'Correo o contraseña incorrectos.','user-not-found':'Correo o contraseña incorrectos.',
  'invalid-email':'El correo no es válido.','email-already-in-use':'Ese correo ya tiene una cuenta. Inicia sesión o restablece tu contraseña.',
  'weak-password':'La contraseña no cumple los requisitos del servicio. Usa al menos 6 caracteres.','password-does-not-meet-requirements':'La contraseña no cumple los requisitos del servicio.',
  'too-many-requests':'Demasiados intentos. Inténtalo más tarde.','network-request-failed':'No se pudo conectar. Revisa Internet e inténtalo de nuevo.',
  'operation-not-allowed':'El acceso con correo y contraseña no está habilitado en el servicio.','unauthorized-domain':'Este dominio no está autorizado por el servicio.',
  'user-disabled':'Esta cuenta está deshabilitada.','web-storage-unsupported':'El dispositivo no permite conservar la sesión.',
  EMAIL_EXISTS:'Ese correo ya tiene una cuenta. Inicia sesión o restablece tu contraseña.',EMAIL_NOT_FOUND:'Correo o contraseña incorrectos.',
  INVALID_PASSWORD:'Correo o contraseña incorrectos.',INVALID_LOGIN_CREDENTIALS:'Correo o contraseña incorrectos.',INVALID_EMAIL:'El correo no es válido.',
  WEAK_PASSWORD:'La contraseña no cumple los requisitos del servicio. Usa al menos 6 caracteres.',PASSWORD_DOES_NOT_MEET_REQUIREMENTS:'La contraseña no cumple los requisitos del servicio.',
  TOO_MANY_ATTEMPTS_TRY_LATER:'Demasiados intentos. Inténtalo más tarde.',OPERATION_NOT_ALLOWED:'El acceso con correo y contraseña no está habilitado en el servicio.',
  USER_DISABLED:'Esta cuenta está deshabilitada.',TOKEN_EXPIRED:'La sesión caducó. Inicia sesión otra vez.',INVALID_REFRESH_TOKEN:'La sesión caducó. Inicia sesión otra vez.',
  TIMEOUT:'No se pudo confirmar la respuesta del servicio. Revisa la conexión; si estabas creando una cuenta, prueba iniciar sesión antes de repetir el registro.',
  NETWORK:'No se pudo conectar. Revisa Internet e inténtalo de nuevo.',INVALID_RESPONSE:'El servicio devolvió una respuesta incompleta. Inténtalo de nuevo.',
  SESSION_CHANGED:'La sesión cambió. Vuelve a iniciar sesión.',SDK_UNAVAILABLE:'No se pudo preparar el acceso. Vuelve a intentarlo.'
 };
 return errors[code]||'No se pudo completar la operación. Revisa tus datos e inténtalo de nuevo.';
}
function sdkMsg(error){return authMessage(error)}
function restErr(error){return authMessage(error)}
async function requestJson(url,options){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetch(url,{...options,signal:controller.signal});
  let data;try{data=await response.json()}catch(_){throw new Error('INVALID_RESPONSE')}
  if(!response.ok){const error=new Error(data&&data.error&&data.error.message||'NETWORK');error.status=response.status;throw error}
  if(!data||typeof data!=='object')throw new Error('INVALID_RESPONSE');return data;
 }catch(error){if(error.name==='AbortError')throw new Error('TIMEOUT');if(error instanceof TypeError)throw new Error('NETWORK');throw error}
 finally{clearTimeout(timer)}
}
function rjson(path,body){return requestJson('https://identitytoolkit.googleapis.com/v1/'+path+'?key='+encodeURIComponent(C.apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
function apply(d,name){
 if(!d||!d.localId||!d.idToken||!d.refreshToken)throw new Error('INVALID_RESPONSE');
 st.epoch++;st.refreshing=null;st.mode='rest';st.idToken=String(d.idToken);st.refreshToken=String(d.refreshToken);st.expiresAt=Date.now()+(Number(d.expiresIn)||3600)*1000;
 render({uid:d.localId,email:d.email,displayName:name!=null?name:d.displayName});saveRest();render(st.user);
}
async function restore(){
 const candidates=[];
 for(const storageName of ['localStorage','sessionStorage']){
  try{
   const data=JSON.parse(window[storageName].getItem(S)||'null'),user=norm(data&&data.user);
   if(user&&typeof data.refreshToken==='string'&&data.refreshToken)candidates.push({data,user,storageName});
  }catch(_){}
 }
 candidates.sort((a,b)=>(Number(b.data.savedAt)||0)-(Number(a.data.savedAt)||0));
 if(!candidates.length)return false;
 const {data,user,storageName}=candidates[0];st.mode='rest';st.user=user;st.refreshToken=data.refreshToken;st.idToken=null;st.expiresAt=0;st.persistence=storageName==='localStorage'?'local':'session';try{window[storageName].setItem(S,JSON.stringify({user,refreshToken:data.refreshToken,savedAt:Number(data.savedAt)||Date.now()}))}catch(_){}return true;
}
async function refresh(){
 if(!st.refreshToken)return null;if(st.refreshing)return st.refreshing;
 const epoch=st.epoch,refreshToken=st.refreshToken,uid=st.user&&st.user.uid;
 const task=(async()=>{
  try{
   const d=await requestJson('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(C.apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(refreshToken)});
   if(st.epoch!==epoch||st.refreshToken!==refreshToken)throw new Error('SESSION_CHANGED');
   if(!d.id_token||!d.refresh_token||(d.user_id&&d.user_id!==uid))throw new Error('INVALID_RESPONSE');
   st.idToken=d.id_token;st.refreshToken=d.refresh_token;st.expiresAt=Date.now()+(Number(d.expires_in)||3600)*1000;saveRest();return st.idToken;
  }catch(error){
   if(st.epoch===epoch&&/^(TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|INVALID_ID_TOKEN|INVALID_GRANT)$/.test(errorCode(error))){clearRest();render(null)}
   throw error;
  }
 })();st.refreshing=task;try{return await task}finally{if(st.refreshing===task)st.refreshing=null}
}
async function getToken(force=false){
 await init();if(st.mode==='sdk'){const user=st.auth&&st.auth.currentUser;return user&&user.uid===workspace?.uid?user.getIdToken(!!force):null}
 if(!st.user||!st.refreshToken)return null;if(force||!st.idToken||Date.now()+300000>=st.expiresAt)return refresh();return st.idToken;
}
async function init(){
 if(st.ready)return true;if(st.init)return st.init;
 const task=(async()=>{
  if(await restore()){
   try{await authorizeWorkspace(st.user.uid,await refresh());render(st.user)}
   catch(e){
    reconnect=!!st.refreshToken&&(!navigator.onLine||['NETWORK','TIMEOUT'].includes(errorCode(e)));
    st.user=null;render(null);msg(authMessage(e),'bad');
   }
   st.ready=true;return true
  }
  try{
   await load('https://www.gstatic.com/firebasejs/'+V+'/firebase-app-compat.js',()=>!!(window.firebase&&window.firebase.initializeApp));
   await load('https://www.gstatic.com/firebasejs/'+V+'/firebase-auth-compat.js',()=>!!(window.firebase&&typeof window.firebase.auth==='function'));
   const app=window.firebase.apps.some(app=>app.name==='[DEFAULT]')?window.firebase.app():window.firebase.initializeApp(C);
   const auth=app.auth(),p=window.firebase.auth.Auth.Persistence;let persistenceError;
   for(const [value,label] of [[p.LOCAL,'local'],[p.SESSION,'session'],[p.NONE,'none']]){
    try{await auth.setPersistence(value);st.persistence=label;persistenceError=null;break}catch(error){persistenceError=error}
   }
   if(persistenceError)throw persistenceError;
   st.auth=auth;st.mode='sdk';
   await new Promise((resolve,reject)=>{
    let first=true;
    st.unsubscribe=auth.onAuthStateChanged(async user=>{
     if(st.mode!=='sdk')return;
     if(!first&&st.busy&&user)return;
     if(user&&user.uid!==st.user?.uid)render(null);
     try{await acceptSDK(user)}catch(e){if(st.auth?.currentUser?.uid===user?.uid){render(null);msg(authMessage(e),'bad')}}
     if(first){first=false;resolve()}
    },error=>{if(first){first=false;reject(error)}});
   });
  }catch(error){
   if(st.unsubscribe){st.unsubscribe();st.unsubscribe=null}st.auth=null;st.mode='rest';reconnect=!navigator.onLine;
   console.warn('TaskFlow: acceso disponible mediante la alternativa de autenticación.');
  }
  st.ready=true;render(st.mode==='sdk'?st.auth.currentUser:st.user);return true;
 })();st.init=task;try{return await task}finally{if(st.init===task)st.init=null}
}
// Tras abrir sin red, la identidad se restaura solo cuando Firebase la vuelve a validar.
window.addEventListener('online',async()=>{
 if(st.init)await st.init.catch(()=>{});
 if(!reconnect||st.busy||workspace||st.user||st.mode!=='rest')return;
 reconnect=false;st.ready=false;
 try{await init()}catch(_){reconnect=true}
});
function vals(){return{name:String($('tfProfileName')&&$('tfProfileName').value||'').trim(),email:String($('tfProfileEmail')&&$('tfProfileEmail').value||'').trim(),password:String($('tfProfilePassword')&&$('tfProfilePassword').value||'')}}
function tf36RememberAuthTab(event){const tab=event.target?.closest?.('#tf13051LoginTab,#tf13051CreateTab'),overlay=$('tfProfileOverlay');if(tab&&overlay?.contains(tab))overlay.dataset.tf13051Seen='1'}
function validate(v,password=true,creating=false){
 if(!v.email||password&&!v.password){msg(password?'Escribe correo y contraseña.':'Escribe el correo de la cuenta.','warn');return false}
 const email=$('tfProfileEmail');if(!/^[^\s@]+@[^\s@]+$/.test(v.email)||email&&email.validity.typeMismatch){msg('El correo no es válido.','warn');const visible=$('tf130119LoginEmail');(visible&&visible.getClientRects().length?visible:email)?.focus();return false}
 if(creating&&v.password.length<6){msg('La contraseña debe tener al menos 6 caracteres.','warn');return false}return true;
}
function busy(value){
 st.busy=value;
 for(const id of ['tfProfileSignIn','tfProfileCreate','tfProfileReset','tfProfileSignOut','tfProfileName','tfProfileEmail','tfProfilePassword','tf130119LoginSubmit','tf130119LoginReset','tf130119LoginEmail','tf130119LoginPassword','tf130119LoginEye','tf13051CreateTab','tf13051LoginTab']){const e=$(id);if(e)e.disabled=value}
 $('tfProfileAuthForm')?.setAttribute('aria-busy',String(value));
}
async function operation(label,work){
 if(st.busy)return;busy(true);msg(label);
 try{await init();await work()}catch(error){msg(authMessage(error),'bad')}finally{busy(false)}
}
async function login(){
 if(st.busy)return;const v=vals();if(!validate(v))return;
 await operation('Iniciando sesión...',async()=>{
  if(st.mode==='sdk'){const x=await st.auth.signInWithEmailAndPassword(v.email,v.password);if(!norm(x&&x.user))throw new Error('INVALID_RESPONSE');await acceptSDK(x.user)}
  else await acceptREST(await rjson('accounts:signInWithPassword',{email:v.email,password:v.password,returnSecureToken:true}));
  $('tfProfilePassword').value='';msg('Sesión iniciada correctamente.','ok');
 });
}
async function create(){
 if(st.busy)return;
 const v=vals();if(!validate(v,true,true))return;
 if(v.name.length<2||v.name.length>80)return msg('Escribe tu nombre, entre 2 y 80 caracteres.','warn');
 await operation('Creando cuenta...',async()=>{
  let nameFailed=false;
  if(st.mode==='sdk'){
   const x=await st.auth.createUserWithEmailAndPassword(v.email,v.password);
   if(!norm(x?.user))throw Error('INVALID_RESPONSE');
   await acceptSDK(x.user);
   try{await x.user.updateProfile({displayName:v.name});render(st.auth.currentUser||x.user)}catch(_){nameFailed=true}
  }else{
   const d=await rjson('accounts:signUp',{email:v.email,password:v.password,returnSecureToken:true});
   await acceptREST(d);
   try{
    const u=await rjson('accounts:update',{idToken:st.idToken,displayName:v.name,returnSecureToken:true});
    apply({...d,...u,localId:u.localId||d.localId,email:u.email||d.email,idToken:u.idToken||d.idToken,refreshToken:u.refreshToken||d.refreshToken},u.displayName||v.name);
   }catch(_){nameFailed=true}
  }
  $('tfProfilePassword').value='';
  msg(nameFailed?'Cuenta creada. Puedes actualizar tu nombre desde el perfil.':'Cuenta creada correctamente.',nameFailed?'warn':'ok');
 });
}
async function reset(){if(st.busy)return;const v=vals();if(!validate(v,false))return;await operation('Solicitando recuperación...',async()=>{if(st.mode==='sdk')await st.auth.sendPasswordResetEmail(v.email);else await rjson('accounts:sendOobCode',{requestType:'PASSWORD_RESET',email:v.email});msg('Se enviaron las instrucciones de recuperación.','ok')})}
async function logout(){
 if(st.busy)return;
 await operation('Cerrando sesión...',async()=>{if(st.mode==='sdk'&&st.auth)await st.auth.signOut();clearRest();render(null);$('tfProfilePassword').value='';msg('Sesión cerrada.','ok')});
}

function open(){const o=$('tfProfileOverlay');if(!o)return;o.classList.add('open');o.setAttribute('aria-hidden','false');o.dataset.prev=document.body.style.overflow||'';document.body.style.overflow='hidden';render(st.user);init().catch(()=>msg('No se pudo conectar con el servicio.','bad'))}
function close(){const o=$('tfProfileOverlay');if(!o)return;o.classList.remove('open');o.setAttribute('aria-hidden','true');document.body.style.overflow=o.dataset.prev||'';if($('tfProfilePassword'))$('tfProfilePassword').value='';if($('tf130119LoginPassword'))$('tf130119LoginPassword').value='';msg('')}
function bind(){ui();$('tfProfileButton')&&$('tfProfileButton').addEventListener('click',open);$('tfProfileClose')&&$('tfProfileClose').addEventListener('click',close);$('tfProfileOverlay')&&$('tfProfileOverlay').addEventListener('click',e=>{if(e.target===$('tfProfileOverlay'))close()});$('tfProfileSignIn')&&$('tfProfileSignIn').addEventListener('click',login);$('tfProfileCreate')&&$('tfProfileCreate').addEventListener('click',create);$('tfProfileReset')&&$('tfProfileReset').addEventListener('click',reset);$('tfProfileSignOut')&&$('tfProfileSignOut').addEventListener('click',logout);$('tfProfilePhotoChange')&&$('tfProfilePhotoChange').addEventListener('click',()=>$('tfProfilePhotoInput')&&$('tfProfilePhotoInput').click());$('tfProfilePhotoInput')&&$('tfProfilePhotoInput').addEventListener('change',changePhoto);$('tfProfilePassword')&&$('tfProfilePassword').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if($('tfProfileOverlay')?.classList.contains('tf13051-auth-create'))create();else login()}});document.addEventListener('click',tf36RememberAuthTab,true);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('tfProfileOverlay')&&$('tfProfileOverlay').classList.contains('open'))close()});render(st.user);init().catch(e=>{console.error(e);stateText('No se pudo conectar con el servicio.',false)})}
async function updateAccountName(value){
 const name=String(value||'').trim();
 if(name.length<2||name.length>80)throw new Error('INVALID_NAME');
 await init();
 const uid=st.user?.uid,epoch=st.epoch;
 if(!uid)throw new Error('AUTH_REQUIRED');
 if(st.mode==='sdk'){
  const current=st.auth?.currentUser;
  if(!current||current.uid!==uid)throw new Error('SESSION_CHANGED');
  await current.updateProfile({displayName:name});
  if(st.user?.uid!==uid)throw new Error('SESSION_CHANGED');
  render(current);
 }else{
  const token=await getToken();
  if(st.user?.uid!==uid||st.epoch!==epoch)throw new Error('SESSION_CHANGED');
  const data=await rjson('accounts:update',{idToken:token,displayName:name,returnSecureToken:true});
  if(st.user?.uid!==uid||st.epoch!==epoch)throw new Error('SESSION_CHANGED');
  if(data.idToken)st.idToken=data.idToken;
  if(data.refreshToken)st.refreshToken=data.refreshToken;
  if(data.expiresIn)st.expiresAt=Date.now()+Number(data.expiresIn)*1000;
  render({uid,email:st.user.email,displayName:name});
  saveRest();
 }
 document.dispatchEvent(new CustomEvent('taskflow:profile-updated',{detail:{uid,field:'name'}}));
 return true;
}
async function requestAccountEmailChange(value,password){
 const email=String(value||'').trim(),pass=String(password||'');
 if(email.length>180||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('INVALID_EMAIL');
 if(!pass)throw new Error('PASSWORD_REQUIRED');
 await init();
 const uid=st.user?.uid,oldEmail=st.user?.email,epoch=st.epoch;
 if(!uid||!oldEmail)throw new Error('AUTH_REQUIRED');
 if(email.toLowerCase()===oldEmail.toLowerCase())throw new Error('EMAIL_UNCHANGED');
 if(st.mode==='sdk'){
  const current=st.auth?.currentUser,provider=window.firebase?.auth?.EmailAuthProvider;
  if(!current||current.uid!==uid||!provider||typeof current.verifyBeforeUpdateEmail!=='function')throw new Error('AUTH_NOT_READY');
  const credentials=provider.credential(oldEmail,pass);
  await current.reauthenticateWithCredential(credentials);
  if(st.user?.uid!==uid)throw new Error('SESSION_CHANGED');
  await current.verifyBeforeUpdateEmail(email);
 }else{
  // La sesión antigua no autoriza directamente cambiar el correo: el usuario
  // debe confirmar su contraseña y luego verificar el nuevo correo.
  const checked=await rjson('accounts:signInWithPassword',{email:oldEmail,password:pass,returnSecureToken:true});
  if(checked.localId!==uid||st.user?.uid!==uid||st.epoch!==epoch)throw new Error('SESSION_CHANGED');
  await rjson('accounts:sendOobCode',{requestType:'VERIFY_AND_CHANGE_EMAIL',idToken:checked.idToken,newEmail:email});
  if(st.user?.uid!==uid)throw new Error('SESSION_CHANGED');
 }
 // El correo no cambia hasta que se confirme el enlace enviado por Firebase.
 return {pendingVerification:true};
}
async function refreshAccountProfile(){
 await init();
 const uid=st.user?.uid;
 if(!uid)return null;
 if(st.mode==='sdk'){
  const current=st.auth?.currentUser;
  if(!current||current.uid!==uid)throw new Error('SESSION_CHANGED');
  await current.reload();
  if(st.user?.uid!==uid)throw new Error('SESSION_CHANGED');
  render(current);
 }else{
  const token=await getToken();
  const result=await rjson('accounts:lookup',{idToken:token});
  const record=Array.isArray(result.users)?result.users.find(x=>x.localId===uid):null;
  if(!record||st.user?.uid!==uid)throw new Error('SESSION_CHANGED');
  render({uid,email:record.email||st.user.email,displayName:record.displayName||''});
  saveRest();
 }
 if(st.user?.uid===uid)await loadPhoto(uid);
 document.dispatchEvent(new CustomEvent('taskflow:profile-updated',{detail:{uid,field:'refresh'}}));
 return st.user;
}
window.TaskFlowFirebase={initialize:init,getUser:()=>workspace?.kind==='personal'?st.user:null,getMode:()=>st.mode,
 getIdToken:force=>workspace?.kind==='personal'?getToken(force):Promise.resolve(null),
 workspaceUser:()=>workspace?.uid===st.user?.uid?st.user:null,workspaceKind:()=>workspace?.kind,
 workspaceToken:getToken,logout,isConfigured:()=>true,openProfile:open,closeProfile:close,updateAccountName,requestAccountEmailChange,refreshAccountProfile};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();