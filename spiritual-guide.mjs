import {BOOKS,TOPICS,readBible,ref,identify,picks,lookup,crisis,reflection} from './spiritual-core.mjs?v=1.1.1';
const $=id=>document.getElementById(id);
let uid=null,state=null,bible=null,loading=null,chatTurn=0,lastTopic='general',epoch=0,dialog,reflectionDialog,tab='chat';
const key=u=>'tf_personal_spiritual_v1:'+u;
const initial=()=>({seen:false,remember:false,daily:false,day:'',topics:{},last:'general'});
function load(u){try{return {...initial(),...JSON.parse(localStorage.getItem(key(u))||'{}')}}catch{return initial()}}
function save(){if(!uid)return;try{localStorage.setItem(key(uid),JSON.stringify(state))}catch{/* session-only */}}
function day(){const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function bibleReady(){return bible?Promise.resolve(bible):loading||(loading=fetch('./rv1909.txt').then(r=>{if(!r.ok)throw Error('No se pudo cargar la Biblia');return r.text()}).then(readBible).then(b=>bible=b).finally(()=>loading=null))}
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function quote(v){const b=el('blockquote');b.append(el('strong',ref(v)+' · RVR1909'),document.createTextNode(v.text));return b}
const icon={
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5.5C9 3 5.5 3 2.5 4.5v14C6 17 9.5 17 12 20c2.5-3 6-3 9.5-1.5v-14C18.5 3 15 3 12 5.5ZM12 5.5V20"/></svg>',
 close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
 settings:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3l-.5.2a1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5l-.5-.2a1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9l-.2-.5a1.7 1.7 0 0 0-1.5-1h-.2v-2.6h.2a1.7 1.7 0 0 0 1.5-1l.2-.5a1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3l.5-.2a1.7 1.7 0 0 0 1-1.5v-.2h2.6v.2a1.7 1.7 0 0 0 1 1.5l.5.2a1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9l.2.5a1.7 1.7 0 0 0 1.5 1h.2v2.6h-.2a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.7-.3-3.8-1l-4.7 1 1-4.5a8.5 8.5 0 1 1 16-4Z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" stroke-width="2.6"/></svg>'
};
function message(text,verses=[],who='guide'){
 const row=el('div',null,'sg-row '+(who==='user'?'sg-row-user':'sg-row-guide'));
 if(who!=='user'){const avatar=el('span',null,'sg-message-avatar');avatar.innerHTML=icon.book;row.append(avatar)}
 const content=el('div',null,'sg-message-content'),p=el('div',null,'sg-msg'+(who==='user'?' sg-user':''));
 if(who!=='user')content.append(el('span','Guía espiritual','sg-message-name'));
 p.append(el('div',text,'sg-message-text'));for(const v of verses)p.append(quote(v));content.append(p);row.append(content);
 $('sgLog').append(row);$('sgLog').scrollTop=$('sgLog').scrollHeight;
}
function showTab(name){
 tab=name;for(const n of ['chat','bible','settings']){$('sg-'+n).hidden=n!==name;$('sgTab-'+n).dataset.active=String(n===name);$('sgTab-'+n).setAttribute('aria-pressed',String(n===name))}
 $('sgTitle').textContent=name==='chat'?'Guía espiritual':name==='bible'?'Biblia':'Preferencias';
 if(name==='bible')void renderChapter();if(name==='settings'&&state){$('sgRemember').checked=state.remember;$('sgDaily').checked=state.daily}
 if(name==='chat')$('sgLog').scrollTop=$('sgLog').scrollHeight;
}
function open(name='chat'){if(!uid){$('tfProfileButton')?.click();return}if(reflectionDialog.open)reflectionDialog.close();if(!dialog.open)dialog.showModal();showTab(name)}
function openReflection(){
 if(!uid)return;
 if(dialog.open)dialog.close();
 if(!reflectionDialog.open)reflectionDialog.showModal();
 void renderReflection();
}
async function renderReflection(){
 const u=uid,e=epoch,node=$('sgReflection');node.replaceChildren(el('p','Preparando tu reflexión…','sg-reflection-loading'));
 try{
  const b=await bibleReady();if(u!==uid||e!==epoch)return;
  const topic=state.remember&&TOPICS[state.last]?state.last:'general';
  const seed=Math.floor(Date.now()/86400000);
  const item=reflection(b,topic,seed);
  const verse=el('blockquote',null,'sg-feature-verse');
  verse.append(el('p','«'+item.verse.text+'»'),el('cite',ref(item.verse)+' · Reina-Valera 1909'));
  const story=el('div',null,'sg-short-story');
  story.append(el('span','UNA BREVE HISTORIA','sg-story-label'),el('p',item.story),el('cite',item.source));
  node.replaceChildren(el('h2',item.title,'sg-reflection-title'),verse,story);
 }catch{if(u===uid)node.replaceChildren(el('p','No se pudo cargar la reflexión. Vuelve a intentarlo más tarde.','sg-reflection-loading'))}
}
function onAuth(){
 const next=window.TaskFlowFirebase?.getUser()?.uid||null;if(next===uid)return;
 epoch++;if(dialog?.open)dialog.close();if(reflectionDialog?.open)reflectionDialog.close();uid=next;state=uid?load(uid):null;chatTurn=0;lastTopic=state?.remember?state.last:'general';
 $('sgLog').replaceChildren();$('sgInput').value='';$('sgSearch').value='';$('sgReader').replaceChildren();$('sgSend').disabled=false;
 if(!uid)return;
 message('Este es tu espacio para hacer una pausa. Cuéntame qué estás viviendo: buscaremos en la Biblia una reflexión que te ayude a encontrar claridad y esperanza.');
 if(!state.seen||(state.daily&&state.day!==day())){
  const authUid=uid;
  // Mark only after the modal is actually shown; avoid racing sign-out or onboarding.
  setTimeout(()=>{if(uid!==authUid||!reflectionDialog.isConnected)return;if(dialog.open||reflectionDialog.open)return;openReflection();if(reflectionDialog.open){state.seen=true;state.day=day();save()}},500);
 }
}
async function send(ev){
 ev.preventDefault();const input=$('sgInput'),value=input.value.trim();if(!uid||!value)return;
 const u=uid,e=epoch;input.value='';message(value,[],'user');
 if(crisis(value)){message('Lamento que estés pasando por una situación tan difícil. Si existe peligro inmediato, busca ayuda de emergencia local y contacta a una persona de confianza ahora. No tienes que enfrentarlo sin apoyo. Esta guía espiritual no reemplaza asistencia profesional.');return}
 $('sgSend').disabled=true;
 try{const b=await bibleReady();if(u!==uid||e!==epoch)return;
  let t=identify(value);const explicit=lookup(b,value);
  const isCitation=Object.entries(BOOKS).some(([code,name])=>new RegExp('^(?:'+code+'|'+name+')\\s+\\d','i').test(value));
  if(t==='general'&&/^(si|sí|no|y|pero|entonces|como|cómo|gracias)\b/i.test(value))t=lastTopic;
  lastTopic=t;if(state.remember&&t!=='general'){state.last=t;state.topics[t]=(state.topics[t]||0)+1;save()}
  if(isCitation&&explicit.some(v=>v.text)){message('Este es el pasaje solicitado:',explicit.filter(v=>v.text));return}
  const chosen=TOPICS[t];const verses=picks(b,t,chatTurn++);
  if(t==='general'&&explicit.length)verses.push(explicit[0]);
  message(chosen.advice+'\n\n'+chosen.question,[...new Map(verses.map(v=>[v.key,v])).values()]);
 }catch{if(u===uid)message('No pude consultar el texto bíblico en este momento. Inténtalo de nuevo cuando esté disponible.')}finally{if(u===uid&&e===epoch)$('sgSend').disabled=false}
}
async function renderChapter(){
 const u=uid,e=epoch,reader=$('sgReader');reader.replaceChildren(el('p','Cargando…'));
 try{const b=await bibleReady();if(uid!==u||epoch!==e||tab!=='bible')return;
 const book=$('sgBook').value,c=$('sgChapter'),old=Number(c.value)||1;const chapters=[...new Set(b.all.filter(v=>v.book===book).map(v=>v.chapter))];c.replaceChildren(...chapters.map(x=>new Option(x,x)));c.value=String(chapters.includes(old)?old:1);
 const verses=b.all.filter(v=>v.book===book&&v.chapter===Number(c.value)&&v.text);reader.replaceChildren(el('h3',BOOKS[book]+' '+c.value),...verses.map(v=>{const row=el('div',null,'sg-verse');row.append(el('b',v.verse+' '),document.createTextNode(v.text));return row}));
 }catch{if(uid===u)reader.textContent='No se pudo cargar la Biblia. Vuelve a intentarlo.'}
}
async function search(ev){ev.preventDefault();const u=uid,e=epoch,q=$('sgSearch').value.trim();if(!q)return;try{const b=await bibleReady();if(u!==uid||e!==epoch||tab!=='bible')return;const found=lookup(b,q);$('sgReader').replaceChildren(el('h3','Resultados'),...(found.length?found.map(quote):[el('p','No encontré coincidencias. Prueba un libro, capítulo o palabra distinta.')]))}catch{$('sgReader').textContent='No se pudo consultar el texto.'}}
function init(){
 if($('tfSpiritualGuide'))return;
 const button=el('button',null,'quick-action-btn');button.id='tfSpiritualEntry';button.type='button';button.innerHTML='<span class="quick-action-icon" aria-hidden="true">'+icon.book+'</span><span>Guía espiritual</span>';
 const grid=document.querySelector('.quick-actions-grid');if(!grid)return;grid.append(button);
 // La reflexión tiene su propio diálogo y exactamente un botón: la X.
 reflectionDialog=el('dialog');reflectionDialog.id='tfSpiritualReflection';reflectionDialog.setAttribute('aria-label','Reflexión espiritual');
 reflectionDialog.innerHTML=`<div class="sg-reflection-shell"><div class="sg-reflection-top"><span class="sg-reflection-kicker"><span class="sg-reflection-mark">${icon.book}</span> MOMENTO DE FE</span><button class="sg-icon-btn sg-reflection-close" id="sgReflectionClose" type="button" aria-label="Cerrar reflexión">${icon.close}</button></div><div id="sgReflection" class="sg-reflection-content" aria-live="polite"></div></div>`;
 document.body.append(reflectionDialog);
 $('sgReflectionClose').onclick=()=>reflectionDialog.close();
 // El chat es independiente: funciones originales en controles discretos.
 dialog=el('dialog');dialog.id='tfSpiritualGuide';dialog.setAttribute('aria-labelledby','sgTitle');dialog.innerHTML=`
 <div class="sg-guide-shell">
 <header class="sg-chat-header"><div class="sg-brand"><span class="sg-brand-mark">${icon.book}</span><div><h2 id="sgTitle">Guía espiritual</h2><p>REINA-VALERA 1909 · PRIVADO</p></div></div><nav class="sg-tools" aria-label="Secciones de la guía"><button class="sg-icon-btn" id="sgTab-chat" type="button" title="Conversar" aria-label="Conversar">${icon.chat}</button><button class="sg-icon-btn" id="sgTab-bible" type="button" title="Biblia" aria-label="Biblia">${icon.book}</button><button class="sg-icon-btn" id="sgTab-settings" type="button" title="Preferencias" aria-label="Preferencias">${icon.settings}</button><button class="sg-icon-btn sg-chat-close" id="sgClose" type="button" aria-label="Cerrar guía espiritual">${icon.close}</button></nav></header>
 <section id="sg-chat" class="sg-chat-pane"><div class="sg-chat-intro"><span>CONVERSACIÓN PRIVADA</span><p>Un espacio de reflexión basado en las Escrituras.</p></div><div id="sgLog" class="sg-log" role="log" aria-live="polite"></div><form id="sgForm" class="sg-form"><div class="sg-composer"><textarea id="sgInput" required aria-label="Escribe tu mensaje" placeholder="Escribe lo que estás viviendo…" rows="2"></textarea><button id="sgSend" class="sg-send" type="submit" aria-label="Enviar mensaje">${icon.send}</button></div><p class="sg-composer-note">Orientación bíblica local · No sustituye ayuda profesional.</p></form></section>
 <section id="sg-bible" class="sg-subpage" hidden><p class="sg-muted">Reina-Valera 1909 · 66 libros · dominio público. Fuente: eBible.org.</p><div class="sg-reader-nav"><label>Libro<select id="sgBook"></select></label><label>Capítulo<select id="sgChapter"></select></label></div><form id="sgSearchForm"><label for="sgSearch">Buscar palabra o cita</label><input id="sgSearch" placeholder="Ej. Salmos 91:1"><button type="submit">Buscar</button></form><div id="sgReader"></div></section>
 <section id="sg-settings" class="sg-subpage" hidden><h3>Tu espacio, tus preferencias</h3><p class="sg-muted">Las respuestas son reflexiones temáticas locales, no IA generativa ni revelaciones. No se transmiten conversaciones a terceros ni se conservan al cerrar sesión o recargar. Solo si lo autorizas se guardan los temas generales en este navegador.</p><label class="sg-toggle-row"><span>Recordar temas para personalizar reflexiones</span><input id="sgRemember" type="checkbox"></label><label class="sg-toggle-row"><span>Reflexión al primer acceso de cada día (opcional)</span><input id="sgDaily" type="checkbox"></label><button id="sgViewReflection" type="button">Ver reflexión</button><button id="sgErase" type="button">Borrar conversación y temas</button><p id="sgSettingsStatus" class="sg-muted" aria-live="polite"></p></section>
 </div>`;
 document.body.append(dialog);$('sgBook').replaceChildren(...Object.entries(BOOKS).map(([k,v])=>new Option(v,k)));
 button.addEventListener('click',()=>open('chat'));$('sgClose').onclick=()=>dialog.close();$('sgViewReflection').onclick=()=>openReflection();
 for(const n of ['chat','bible','settings'])$('sgTab-'+n).onclick=()=>showTab(n);
 $('sgForm').addEventListener('submit',send);$('sgBook').onchange=()=>{$('sgChapter').value='1';void renderChapter()};$('sgChapter').onchange=()=>void renderChapter();$('sgSearchForm').addEventListener('submit',search);
 $('sgRemember').onchange=()=>{if(!uid)return;state.remember=$('sgRemember').checked;if(!state.remember){state.last='general';state.topics={}}save()};
 $('sgDaily').onchange=()=>{if(!uid)return;state.daily=$('sgDaily').checked;state.day=day();save()};
 $('sgErase').onclick=()=>{if(!uid)return;epoch++;state.topics={};state.last='general';lastTopic='general';chatTurn=0;save();$('sgLog').replaceChildren();$('sgInput').value='';$('sgSend').disabled=false;$('sgSettingsStatus').textContent='Conversación y temas borrados.'};
 document.addEventListener('taskflow:firebase-auth-changed',onAuth);onAuth();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
