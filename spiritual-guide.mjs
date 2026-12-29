import {BOOKS,TOPICS,readBible,ref,identify,picks,lookup,crisis,reflection,contextualReply} from './spiritual-core.mjs?v=1.2.0';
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
const dawn='<svg class="sg-dawn" viewBox="0 0 320 150" aria-hidden="true" fill="none"><circle cx="242" cy="51" r="29" fill="#f8dd99" opacity=".9"/><g stroke="#eadcb9" stroke-width=".8" opacity=".45"><circle cx="242" cy="51" r="38"/><circle cx="242" cy="51" r="46" stroke-dasharray="2 5"/><path d="M242 0v15m0 72v14m-51-50h15m72 0h15M205 14l10 10m54 54 10 10m0-74-10 10m-54 54-10 10"/></g><path d="M0 114 60 70l24 17 37-32 79 69 31-30 89 30v26H0Z" fill="#527566"/><path d="M0 128 64 99l41 13 47-24 61 37 39-13 68 18v20H0Z" fill="#31594d"/><path d="M0 141 82 126l38 6 63-16 67 17 70-2v19H0Z" fill="#18392e"/><path d="m0 114 60-44 24 17 37-32 79 69 31-30 89 30" stroke="#d4cba0" opacity=".6"/><path d="M0 142c106-11 164-10 320-1" stroke="#b6c59c" opacity=".22"/></svg>';
function message(text,verses=[],who='guide',answer=null){
 const row=el('div',null,'sg-row '+(who==='user'?'sg-row-user':'sg-row-guide'));
 const content=el('div',null,'sg-message-content'),p=el('div',null,'sg-msg'+(who==='user'?' sg-user':''));
 if(who!=='user'){
  const name=el('div',null,'sg-message-name'),avatar=el('span',null,'sg-message-avatar');avatar.innerHTML=icon.book;
  name.append(avatar,el('span','Guía espiritual'));content.append(name);
 }
 p.append(el('div',text,'sg-message-text'));
 for(const v of verses)p.append(quote(v));
 if(answer?.item){
  const item=answer.item,storyCard=el('div',null,'sg-response-story');
  storyCard.append(el('span','HISTORIA BÍBLICA','sg-eyebrow'),el('h3',item.title),el('p',item.story),el('cite',item.source));
  const action=el('div',null,'sg-response-action');action.append(el('span','UN PASO PARA HOY','sg-eyebrow'),el('p',item.step));
  p.append(storyCard,action);
 }
 if(answer?.question)p.append(el('p',answer.question,'sg-response-question'));
 content.append(p);row.append(content);$('sgLog').append(row);
 // Leave the beginning of a new answer visible, rather than jumping past it.
 if(who==='guide'&&answer){requestAnimationFrame(()=>{if(row.isConnected){const log=$('sgLog');log.scrollTop+=row.getBoundingClientRect().top-log.getBoundingClientRect().top-10}})}
 else $('sgLog').scrollTop=$('sgLog').scrollHeight;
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
  story.append(el('span','HISTORIA BÍBLICA','sg-story-label'),el('p',item.story),el('cite',item.source));
  const step=el('div',null,'sg-reflection-step');step.append(el('span','PARA HOY','sg-story-label'),el('p',item.step));
  node.replaceChildren(el('h2',item.title,'sg-reflection-title'),verse,story,step);
 }catch{if(u===uid)node.replaceChildren(el('p','No se pudo cargar la reflexión. Vuelve a intentarlo más tarde.','sg-reflection-loading'))}
}
function onAuth(){
 const next=window.TaskFlowFirebase?.getUser()?.uid||null;if(next===uid)return;
 epoch++;if(dialog?.open)dialog.close();if(reflectionDialog?.open)reflectionDialog.close();uid=next;state=uid?load(uid):null;chatTurn=0;lastTopic=state?.remember?state.last:'general';
 $('sgLog').replaceChildren();$('sgInput').value='';$('sgSearch').value='';$('sgReader').replaceChildren();$('sgSend').disabled=false;
 if(!uid)return;
 message('Cuéntame qué estás viviendo. Podemos encontrar un pasaje, conocer su historia y reflexionar sobre un paso concreto para tu situación.');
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
  let t=identify(value);
  const isCitation=Object.entries(BOOKS).some(([code,name])=>new RegExp('^(?:'+code+'|'+name+')\\s+\\d','i').test(value));
  if(t==='general'&&lastTopic!=='general'&&/^(si|sí|no|y|pero|entonces|como|cómo|gracias|me cuesta|no se|no sé)\b/i.test(value))t=lastTopic;
  lastTopic=t;if(state.remember&&t!=='general'){state.last=t;state.topics[t]=(state.topics[t]||0)+1;save()}
  if(isCitation){
   const explicit=lookup(b,value).filter(v=>v.text);
   if(explicit.length){message('Este es el pasaje solicitado, en la Reina-Valera 1909:',explicit);return}
   message('No encontré esa cita exacta. Comprueba el libro, capítulo y versículo.');return;
  }
  const answer=contextualReply(b,value,t,chatTurn++);
  message(answer.intro,answer.item?[answer.item.verse]:[],'guide',answer);
 }catch{if(u===uid)message('No pude consultar el texto bíblico en este momento. Inténtalo de nuevo cuando esté disponible.')}finally{if(u===uid&&e===epoch)$('sgSend').disabled=false}
}
async function renderChapter(){
 const u=uid,e=epoch,reader=$('sgReader');reader.replaceChildren(el('p','Cargando…'));
 try{const b=await bibleReady();if(uid!==u||epoch!==e||tab!=='bible')return;
 const book=$('sgBook').value,c=$('sgChapter'),old=Number(c.value)||1;const chapters=[...new Set(b.all.filter(v=>v.book===book).map(v=>v.chapter))];c.replaceChildren(...chapters.map(x=>new Option(x,x)));c.value=String(chapters.includes(old)?old:1);
 const verses=b.all.filter(v=>v.book===book&&v.chapter===Number(c.value)&&v.text);const heading=el('div',null,'sg-chapter-heading');heading.append(el('span',Number(Object.keys(BOOKS).indexOf(book))<39?'ANTIGUO TESTAMENTO':'NUEVO TESTAMENTO','sg-eyebrow'),el('h3',BOOKS[book]),el('span','CAPÍTULO '+c.value,'sg-chapter-number'));const page=el('div',null,'sg-reading-page');page.append(...verses.map(v=>{const row=el('p',null,'sg-verse');row.append(el('b',v.verse),document.createTextNode(v.text));return row}));reader.replaceChildren(heading,page);
 }catch{if(uid===u)reader.textContent='No se pudo cargar la Biblia. Vuelve a intentarlo.'}
}
async function search(ev){ev.preventDefault();const u=uid,e=epoch,q=$('sgSearch').value.trim();if(!q)return;try{const b=await bibleReady();if(u!==uid||e!==epoch||tab!=='bible')return;const found=lookup(b,q);$('sgReader').replaceChildren(el('h3','Resultados de búsqueda'),...(found.length?found.map(quote):[el('p','No encontré coincidencias. Prueba un libro, capítulo o palabra distinta.')]))}catch{$('sgReader').textContent='No se pudo consultar el texto.'}}
function init(){
 if($('tfSpiritualGuide'))return;
 const button=el('button',null,'quick-action-btn');button.id='tfSpiritualEntry';button.type='button';button.innerHTML='<span class="quick-action-icon" aria-hidden="true">'+icon.book+'</span><span>Guía espiritual</span>';
 const grid=document.querySelector('.quick-actions-grid');if(!grid)return;grid.append(button);
 // La reflexión tiene su propio diálogo y exactamente un botón: la X.
 reflectionDialog=el('dialog');reflectionDialog.id='tfSpiritualReflection';reflectionDialog.setAttribute('aria-label','Reflexión espiritual');
 reflectionDialog.innerHTML=`<div class="sg-reflection-shell"><div class="sg-reflection-hero">${dawn}<div class="sg-reflection-top"><span class="sg-reflection-kicker"><span class="sg-reflection-mark">${icon.book}</span> MOMENTO DE FE</span><button class="sg-icon-btn sg-reflection-close" id="sgReflectionClose" type="button" aria-label="Cerrar reflexión">${icon.close}</button></div><div class="sg-hero-caption">Luz para tu camino</div></div><div id="sgReflection" class="sg-reflection-content" aria-live="polite"></div></div>`;
 document.body.append(reflectionDialog);
 $('sgReflectionClose').onclick=()=>reflectionDialog.close();
 // El chat es independiente: funciones originales en controles discretos.
 dialog=el('dialog');dialog.id='tfSpiritualGuide';dialog.setAttribute('aria-labelledby','sgTitle');dialog.innerHTML=`
 <div class="sg-guide-shell">
 <header class="sg-chat-header"><div class="sg-brand"><span class="sg-brand-mark">${icon.book}</span><div><p>TASKFLOW · ESPACIO ESPIRITUAL</p><h2 id="sgTitle">Guía espiritual</h2></div></div><button class="sg-icon-btn sg-chat-close" id="sgClose" type="button" aria-label="Cerrar guía espiritual">${icon.close}</button></header>
 <nav class="sg-tools" aria-label="Secciones de la guía"><button id="sgTab-chat" type="button" aria-label="Conversar">${icon.chat}<span>Conversar</span></button><button id="sgTab-bible" type="button" aria-label="Biblia">${icon.book}<span>Biblia</span></button><button id="sgTab-settings" type="button" aria-label="Preferencias">${icon.settings}<span>Ajustes</span></button></nav>
 <section id="sg-chat" class="sg-chat-pane"><div class="sg-chat-intro"><span class="sg-mini-seal">${icon.book}</span><div><strong>Fe en tu vida cotidiana</strong><p>Reflexiones de la Reina-Valera 1909</p></div><span class="sg-private-dot">PRIVADO</span></div><div id="sgLog" class="sg-log" role="log" aria-live="polite"></div><form id="sgForm" class="sg-form"><div class="sg-composer"><textarea id="sgInput" required aria-label="Escribe tu mensaje" placeholder="Cuéntame qué estás viviendo…" rows="2"></textarea><button id="sgSend" class="sg-send" type="submit" aria-label="Enviar mensaje">${icon.send}</button></div><p class="sg-composer-note">Orientación bíblica local · No sustituye ayuda profesional.</p></form></section>
 <section id="sg-bible" class="sg-subpage sg-bible-page" hidden><div class="sg-reader-banner"><span class="sg-eyebrow">TU BIBLIA</span><h3>La Palabra</h3><p>Reina-Valera 1909 · 66 libros</p>${dawn}</div><div class="sg-reader-controls"><div class="sg-reader-nav"><label>Libro<select id="sgBook"></select></label><label>Capítulo<select id="sgChapter"></select></label></div><form id="sgSearchForm"><label for="sgSearch">Buscar en toda la Biblia</label><div class="sg-search-field"><input id="sgSearch" placeholder="Ej. Salmos 91:1"><button type="submit" aria-label="Buscar en la Biblia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button></div></form></div><div id="sgReader"></div><p class="sg-source-note">Texto de dominio público · Fuente: eBible.org</p></section>
 <section id="sg-settings" class="sg-subpage sg-settings-page" hidden><div class="sg-settings-intro"><span class="sg-eyebrow">TU EXPERIENCIA</span><h3>Una guía a tu ritmo</h3><p>Elige qué recordar y cuándo recibir inspiración.</p></div><div class="sg-privacy-card"><span class="sg-mini-seal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3 20 6v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg></span><div><b>Privacidad por diseño</b><p>Orientación temática local, no IA generativa. Tus conversaciones no se envían a terceros y se borran al recargar o cerrar sesión.</p></div></div><span class="sg-group-title">PERSONALIZACIÓN</span><div class="sg-settings-group"><label class="sg-toggle-row"><span><b>Memoria de temas</b><small>Recuerda solo los temas generales en este dispositivo.</small></span><input id="sgRemember" type="checkbox" role="switch"><i class="sg-switch" aria-hidden="true"></i></label><label class="sg-toggle-row"><span><b>Reflexión diaria</b><small>Al primer acceso de cada día, si lo activas.</small></span><input id="sgDaily" type="checkbox" role="switch"><i class="sg-switch" aria-hidden="true"></i></label></div><span class="sg-group-title">ACCIONES</span><div class="sg-settings-group"><button id="sgViewReflection" class="sg-settings-action" type="button"><span>${icon.book}</span><div><b>Ver reflexión</b><small>Lee el mensaje y la historia del día.</small></div><i aria-hidden="true">›</i></button><button id="sgErase" class="sg-settings-action sg-danger" type="button"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6"/></svg></span><div><b>Borrar conversación y temas</b><small>Elimina la memoria de esta guía.</small></div><i aria-hidden="true">›</i></button></div><p id="sgSettingsStatus" class="sg-muted" aria-live="polite"></p></section>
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
