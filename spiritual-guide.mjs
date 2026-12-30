import {BOOKS,TOPICS,norm,readBible,ref,lookup,reflection} from './spiritual-core.mjs?v=1.2.3';
import {newConversation,respondConversation} from './spiritual-conversation.mjs?v=1.2.3';
const $=id=>document.getElementById(id);
let uid=null,state=null,bible=null,loading=null,conversation=newConversation(),epoch=0,dialog,reflectionDialog,tab='chat';
let selectedBook=Object.keys(BOOKS)[0],selectedChapter=1,chapterIndex=null,pickerMode=null;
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
 // Short paragraphs improve scanning without changing scripture wording.
 const copy=el('div',null,'sg-message-text');
 for(const part of String(text).split(/\n\s*\n/))copy.append(el('p',part));
 p.append(copy);
 if(verses.length){
  if(verses.length===1)p.append(quote(verses[0]));
  else{const d=el('details',null,'sg-extra-passage');d.append(el('summary','Leer pasaje bíblico · '+verses.length+' versículos'));for(const v of verses)d.append(quote(v));p.append(d)}
 }
 if(answer?.item){
  const item=answer.item,details=el('details',null,'sg-response-story');
  const summary=el('summary',null,'sg-story-summary');
  const summaryText=el('span',null,'sg-story-summary-text');summaryText.append(el('span','HISTORIA BÍBLICA','sg-eyebrow'),el('span',item.title,'sg-story-title'));summary.append(summaryText,el('span','＋','sg-story-plus'));
  const body=el('div',null,'sg-story-body');body.append(el('p',item.story),el('cite',item.source));
  details.append(summary,body);p.append(details);
 }
 const step=answer?.step||answer?.item?.step;
 if(step){const action=el('div',null,'sg-response-action');action.append(el('span','PARA TI, HOY','sg-eyebrow'),el('p',step));p.append(action)}
 if(answer?.question)p.append(el('p',answer.question,'sg-response-question'));
 content.append(p);row.append(content);$('sgLog').append(row);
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
 epoch++;if($('sgPicker')?.open)$('sgPicker').close();if(dialog?.open)dialog.close();if(reflectionDialog?.open)reflectionDialog.close();uid=next;state=uid?load(uid):null;conversation=newConversation();
 $('sgLog').replaceChildren();$('sgInput').value='';resizeComposer();$('sgSearch').value='';$('sgReader').replaceChildren();$('sgSend').disabled=false;
 if(!uid)return;
 message('Estoy aquí para escucharte. Cuéntame qué ocurrió o qué necesitas. Podemos hablarlo con calma y encontrar una enseñanza bíblica que tenga sentido para tu situación.');
 if(!state.seen||(state.daily&&state.day!==day())){
  const authUid=uid;
  // Mark only after the modal is actually shown; avoid racing sign-out or onboarding.
  setTimeout(()=>{if(uid!==authUid||!reflectionDialog.isConnected)return;if(dialog.open||reflectionDialog.open)return;openReflection();if(reflectionDialog.open){state.seen=true;state.day=day();save()}},500);
 }
}
async function send(ev){
 ev.preventDefault();const input=$('sgInput'),value=input.value.trim();if(!uid||!value||$('sgSend').disabled)return;
 const u=uid,e=epoch;input.value='';resizeComposer();message(value,[],'user');$('sgSend').disabled=true;
 try{
  const b=await bibleReady();if(u!==uid||e!==epoch)return;
  const answer=respondConversation(b,value,conversation);
  conversation=answer.context;
  if(state.remember&&answer.topic!=='general'&&!answer.clarify){
   state.last=answer.topic;state.topics[answer.topic]=(state.topics[answer.topic]||0)+1;save();
  }
  message(answer.text,answer.verses,'guide',answer);
 }catch{if(u===uid)message('No pude consultar el texto bíblico en este momento. Inténtalo de nuevo cuando esté disponible.')}finally{if(u===uid&&e===epoch)$('sgSend').disabled=false}
}

const chevron='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const tick='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>';
function chaptersFor(b,book){
 if(!chapterIndex){chapterIndex=new Map();for(const v of b.all){if(!chapterIndex.has(v.book))chapterIndex.set(v.book,new Set());chapterIndex.get(v.book).add(v.chapter)}}
 return [...(chapterIndex.get(book)||[])].sort((a,z)=>a-z);
}
function syncReaderControls(){
 $('sgBookValue').textContent=BOOKS[selectedBook];$('sgChapterValue').textContent=String(selectedChapter);
 $('sgBook').setAttribute('aria-label','Libro: '+BOOKS[selectedBook]);$('sgChapter').setAttribute('aria-label','Capítulo: '+selectedChapter);
}
function selectReader(book,chapter){
 selectedBook=book;selectedChapter=chapter;syncReaderControls();$('sgPicker').close();void renderChapter();
}
function paintPicker(){
 const area=$('sgPickerOptions');area.replaceChildren();
 if(pickerMode==='book'){
  const q=norm($('sgBookFilter').value);let found=0;
  for(const [start,end,title] of [[0,39,'Antiguo Testamento'],[39,66,'Nuevo Testamento']]){
   const books=Object.entries(BOOKS).slice(start,end).filter(([code,name])=>norm(name).includes(q)||norm(code).includes(q));
   if(!books.length)continue;
   found+=books.length;const group=el('section',null,'sg-book-group');const heading=el('h4',title);heading.append(el('span',String(books.length),'sg-group-count'));group.append(heading);
   const list=el('div',null,'sg-book-list');
   for(const [code,name] of books){
    const item=el('button',null,'sg-book-option');item.type='button';item.dataset.book=code;item.setAttribute('aria-pressed',String(code===selectedBook));
    const mark=el('span',null,'sg-book-mark');mark.innerHTML=icon.book;
    const content=el('span',null,'sg-book-copy');const count=chaptersFor(bible,code).length;content.append(el('strong',name),el('small',count+' '+(count===1?'capítulo':'capítulos')));
    const check=el('span',null,'sg-picker-check');check.innerHTML=tick;item.append(mark,content,check);
    item.onclick=()=>selectReader(code,code===selectedBook?selectedChapter:1);list.append(item);
   }
   group.append(list);area.append(group);
  }
  if(!found)area.append(el('p','No se encontró ese libro. Prueba otro nombre.','sg-picker-empty'));
  $('sgPickerCount').textContent=found+' de 66 libros';
 }else{
  const chapters=chaptersFor(bible,selectedBook);$('sgPickerCount').textContent=chapters.length+' '+(chapters.length===1?'capítulo':'capítulos');
  const grid=el('div',null,'sg-chapter-grid');
  for(const n of chapters){const item=el('button',String(n),'sg-chapter-option');item.type='button';item.dataset.chapter=String(n);item.setAttribute('aria-label','Capítulo '+n);item.setAttribute('aria-pressed',String(n===selectedChapter));item.onclick=()=>selectReader(selectedBook,n);grid.append(item)}
  area.append(grid);
 }
}
async function openPicker(mode){
 const u=uid,e=epoch;
 try{await bibleReady();if(!u||uid!==u||epoch!==e||tab!=='bible'||!dialog.open)return;
  pickerMode=mode;$('sgPicker').dataset.mode=mode;$('sgPickerTitle').textContent=mode==='book'?'Elige un libro':'Elige un capítulo';
  $('sgPickerSubtitle').textContent=mode==='book'?'Reina-Valera 1909':BOOKS[selectedBook];
  $('sgPickerSearch').hidden=mode!=='book';$('sgBookFilter').value='';paintPicker();
  $('sgPicker').showModal();$(mode==='book'?'sgBook':'sgChapter').setAttribute('aria-expanded','true');
  $('sgPickerOptions').scrollTop=0;
  const current=$('sgPickerOptions').querySelector('[aria-pressed="true"]');if(current){const area=$('sgPickerOptions'); const top=current.getBoundingClientRect().top-area.getBoundingClientRect().top;if(top>area.clientHeight-100)area.scrollTop=Math.max(0,top-45)}
 }catch{if(uid===u)$('sgReader').textContent='No se pudo cargar la Biblia. Vuelve a intentarlo.'}
}

async function renderChapter(){
 const u=uid,e=epoch,reader=$('sgReader');reader.replaceChildren(el('p','Cargando…'));
 try{const b=await bibleReady();if(uid!==u||epoch!==e||tab!=='bible')return;
 const book=selectedBook,chapters=chaptersFor(b,book);if(!chapters.includes(selectedChapter))selectedChapter=chapters[0]||1;syncReaderControls();
 const verses=b.all.filter(v=>v.book===book&&v.chapter===selectedChapter&&v.text);const heading=el('div',null,'sg-chapter-heading');heading.append(el('span',Number(Object.keys(BOOKS).indexOf(book))<39?'ANTIGUO TESTAMENTO':'NUEVO TESTAMENTO','sg-eyebrow'),el('h3',BOOKS[book]),el('span','CAPÍTULO '+selectedChapter,'sg-chapter-number'));const page=el('div',null,'sg-reading-page');page.append(...verses.map(v=>{const row=el('p',null,'sg-verse');row.append(el('b',v.verse),document.createTextNode(v.text));return row}));reader.replaceChildren(heading,page);
 }catch{if(uid===u)reader.textContent='No se pudo cargar la Biblia. Vuelve a intentarlo.'}
}
async function search(ev){ev.preventDefault();const u=uid,e=epoch,q=$('sgSearch').value.trim();if(!q)return;try{const b=await bibleReady();if(u!==uid||e!==epoch||tab!=='bible')return;const found=lookup(b,q);$('sgReader').replaceChildren(el('h3','Resultados de búsqueda'),...(found.length?found.map(quote):[el('p','No encontré coincidencias. Prueba un libro, capítulo o palabra distinta.')]))}catch{$('sgReader').textContent='No se pudo consultar el texto.'}}
function resizeComposer(){const input=$('sgInput');if(!input)return;input.style.height='auto';input.style.height=Math.min(input.scrollHeight,180)+'px'}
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
 <section id="sg-bible" class="sg-subpage sg-bible-page" hidden><div class="sg-reader-banner"><span class="sg-eyebrow">TU BIBLIA</span><h3>La Palabra</h3><p>Reina-Valera 1909 · 66 libros</p>${dawn}</div><div class="sg-reader-controls"><div class="sg-reader-nav"><div class="sg-reader-choice"><span id="sgBookLabel">Libro</span><button type="button" class="sg-reader-trigger" id="sgBook" aria-haspopup="dialog" aria-expanded="false" aria-controls="sgPicker"><span id="sgBookValue">Génesis</span>${chevron}</button></div><div class="sg-reader-choice"><span id="sgChapterLabel">Capítulo</span><button type="button" class="sg-reader-trigger" id="sgChapter" aria-haspopup="dialog" aria-expanded="false" aria-controls="sgPicker"><span id="sgChapterValue">1</span>${chevron}</button></div></div><form id="sgSearchForm"><label for="sgSearch">Buscar en toda la Biblia</label><div class="sg-search-field"><input id="sgSearch" placeholder="Ej. Salmos 91:1"><button type="submit" aria-label="Buscar en la Biblia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button></div></form></div><div id="sgReader"></div><p class="sg-source-note">Texto de dominio público · Fuente: eBible.org</p></section>
 <section id="sg-settings" class="sg-subpage sg-settings-page" hidden><div class="sg-settings-intro"><span class="sg-eyebrow">TU EXPERIENCIA</span><h3>Una guía a tu ritmo</h3><p>Elige qué recordar y cuándo recibir inspiración.</p></div><div class="sg-privacy-card"><span class="sg-mini-seal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3 20 6v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg></span><div><b>Privacidad por diseño</b><p>La guía entiende los temas y el contexto mediante reglas locales, no IA generativa. Recuerda la conversación durante esta sesión; se borra al recargar o cerrar sesión.</p></div></div><span class="sg-group-title">PERSONALIZACIÓN</span><div class="sg-settings-group"><label class="sg-toggle-row"><span><b>Memoria de temas</b><small>Recuerda solo los temas generales en este dispositivo.</small></span><input id="sgRemember" type="checkbox" role="switch"><i class="sg-switch" aria-hidden="true"></i></label><label class="sg-toggle-row"><span><b>Reflexión diaria</b><small>Al primer acceso de cada día, si lo activas.</small></span><input id="sgDaily" type="checkbox" role="switch"><i class="sg-switch" aria-hidden="true"></i></label></div><span class="sg-group-title">ACCIONES</span><div class="sg-settings-group"><button id="sgViewReflection" class="sg-settings-action" type="button"><span>${icon.book}</span><div><b>Ver reflexión</b><small>Lee el mensaje y la historia del día.</small></div><i aria-hidden="true">›</i></button><button id="sgErase" class="sg-settings-action sg-danger" type="button"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6"/></svg></span><div><b>Borrar conversación y temas</b><small>Elimina la memoria de esta guía.</small></div><i aria-hidden="true">›</i></button></div><p id="sgSettingsStatus" class="sg-muted" aria-live="polite"></p></section>
 </div>
 <dialog id="sgPicker" aria-labelledby="sgPickerTitle"><div class="sg-picker-shell"><header class="sg-picker-header"><div><span id="sgPickerSubtitle" class="sg-picker-kicker"></span><h3 id="sgPickerTitle"></h3></div><button type="button" class="sg-icon-btn" id="sgPickerClose" aria-label="Cerrar selección" autofocus>${icon.close}</button></header><div class="sg-picker-meta"><div id="sgPickerSearch" class="sg-picker-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input id="sgBookFilter" type="search" aria-label="Buscar libro" placeholder="Buscar un libro…" autocomplete="off"></div><p id="sgPickerCount" aria-live="polite"></p></div><div id="sgPickerOptions" class="sg-picker-options"></div></div></dialog>`;
 document.body.append(dialog);syncReaderControls();
 button.addEventListener('click',()=>open('chat'));$('sgClose').onclick=()=>dialog.close();$('sgViewReflection').onclick=()=>openReflection();
 for(const n of ['chat','bible','settings'])$('sgTab-'+n).onclick=()=>showTab(n);
 $('sgInput').addEventListener('input',resizeComposer);$('sgForm').addEventListener('submit',send);$('sgBook').onclick=()=>void openPicker('book');$('sgChapter').onclick=()=>void openPicker('chapter');$('sgPickerClose').onclick=()=>$('sgPicker').close();$('sgBookFilter').oninput=()=>{paintPicker();$('sgPickerOptions').scrollTop=0};$('sgPicker').addEventListener('close',()=>{$('sgBook').setAttribute('aria-expanded','false');$('sgChapter').setAttribute('aria-expanded','false')});$('sgPicker').addEventListener('click',ev=>{if(ev.target===$('sgPicker'))$('sgPicker').close()});dialog.addEventListener('close',()=>{if($('sgPicker').open)$('sgPicker').close()});$('sgSearchForm').addEventListener('submit',search);
 $('sgRemember').onchange=()=>{if(!uid)return;state.remember=$('sgRemember').checked;if(!state.remember){state.last='general';state.topics={}}save()};
 $('sgDaily').onchange=()=>{if(!uid)return;state.daily=$('sgDaily').checked;state.day=day();save()};
 $('sgErase').onclick=()=>{if(!uid)return;epoch++;state.topics={};state.last='general';conversation=newConversation();save();$('sgLog').replaceChildren();$('sgInput').value='';resizeComposer();$('sgSend').disabled=false;$('sgSettingsStatus').textContent='Conversación y temas borrados.'};
 document.addEventListener('taskflow:firebase-auth-changed',onAuth);onAuth();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
