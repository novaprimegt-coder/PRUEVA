import {BOOKS,TOPICS,readBible,ref,identify,picks,lookup,crisis} from './spiritual-core.mjs';
const $=id=>document.getElementById(id);
let uid=null,state=null,bible=null,loading=null,chatTurn=0,lastTopic='general',epoch=0,dialog,tab='reflection';
const key=u=>'tf_personal_spiritual_v1:'+u;
const initial=()=>({seen:false,remember:false,daily:false,day:'',topics:{},last:'general'});
function load(u){try{return {...initial(),...JSON.parse(localStorage.getItem(key(u))||'{}')}}catch{return initial()}}
function save(){if(!uid)return;try{localStorage.setItem(key(uid),JSON.stringify(state))}catch{/* session-only */}}
function day(){const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function bibleReady(){return bible?Promise.resolve(bible):loading||(loading=fetch('./rv1909.txt').then(r=>{if(!r.ok)throw Error('No se pudo cargar la Biblia');return r.text()}).then(readBible).then(b=>bible=b).finally(()=>loading=null))}
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function quote(v){const b=el('blockquote');b.append(el('strong',ref(v)+' · RVR1909'),document.createTextNode(v.text));return b}
function message(text,verses=[],who='guide'){const p=el('div',text,'sg-msg'+(who==='user'?' sg-user':''));for(const v of verses)p.append(quote(v));$('sgLog').append(p);$('sgLog').scrollTop=$('sgLog').scrollHeight;}
function showTab(name){tab=name;for(const n of ['reflection','chat','bible','settings']){ $('sg-'+n).hidden=n!==name;$('sgTab-'+n).dataset.active=String(n===name)}if(name==='bible')void renderChapter();if(name==='settings'&&state){$('sgRemember').checked=state.remember;$('sgDaily').checked=state.daily}}
function open(name='reflection'){if(!uid){$('tfProfileButton')?.click();return}if(!dialog.open)dialog.showModal();showTab(name);if(name==='reflection')void renderReflection()}
async function renderReflection(){const u=uid,e=epoch;const node=$('sgReflection');node.replaceChildren(el('p','Preparando reflexión…'));try{const b=await bibleReady();if(u!==uid||e!==epoch)return;const topic=state.remember&&TOPICS[state.last]?state.last:'fe';const seed=Math.floor(Date.now()/86400000);const verses=picks(b,topic,seed);node.replaceChildren(el('strong',TOPICS[topic].label),...verses.map(quote),el('p',TOPICS[topic].advice));}catch{if(u===uid)node.replaceChildren(el('p','No se pudo cargar la Biblia. Cierra esta ventana y vuelve a intentarlo.'))}}
function onAuth(){
 const next=window.TaskFlowFirebase?.getUser()?.uid||null;if(next===uid)return;
 epoch++;if(dialog?.open)dialog.close();uid=next;state=uid?load(uid):null;chatTurn=0;lastTopic=state?.remember?state.last:'general';
 $('sgLog').replaceChildren();$('sgInput').value='';$('sgSearch').value='';$('sgReader').replaceChildren();$('sgSend').disabled=false;
 if(!uid)return;
 message('Aquí puedes conversar sobre lo que estás viviendo. Te ofreceré textos bíblicos y una reflexión práctica; no soy un consejero profesional.');
 if(!state.seen||(state.daily&&state.day!==day())){
  const authUid=uid;
  // Mark only after the modal is actually shown; avoid racing sign-out or onboarding.
  setTimeout(()=>{if(uid!==authUid||!dialog.isConnected)return;if(dialog.open)return;open();if(dialog.open){state.seen=true;state.day=day();save()}},500);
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
 const button=el('button',null,'quick-action-btn');button.id='tfSpiritualEntry';button.type='button';button.innerHTML='<span class="quick-action-icon" aria-hidden="true">📖</span><span>Guía espiritual</span>';
 const grid=document.querySelector('.quick-actions-grid');if(!grid)return;grid.append(button);
 dialog=el('dialog');dialog.id='tfSpiritualGuide';dialog.setAttribute('aria-labelledby','sgTitle');dialog.innerHTML=`
 <header><h2 id="sgTitle">📖 Guía espiritual</h2><button id="sgClose" type="button" aria-label="Cerrar guía espiritual">Cerrar</button></header>
 <div class="sg-body"><nav class="sg-tabs" aria-label="Secciones de la guía"><button id="sgTab-reflection" type="button">Reflexión</button><button id="sgTab-chat" type="button">Conversar</button><button id="sgTab-bible" type="button">Biblia</button><button id="sgTab-settings" type="button">Ajustes</button></nav>
 <section id="sg-reflection"><p>Un momento de inspiración para tu camino.</p><div id="sgReflection" class="sg-reflection"></div><div class="sg-actions"><button id="sgStartChat" type="button">Conversar ahora</button><button id="sgLater" type="button">Continuar a TaskFlow</button></div></section>
 <section id="sg-chat" hidden><p class="sg-muted">Orientación temática local, basada en la Reina-Valera 1909. Las respuestas son reflexiones, no revelaciones ni asesoramiento profesional. No hay IA generativa ni envío de mensajes a terceros.</p><div id="sgLog" class="sg-log" role="log" aria-live="polite"></div><form id="sgForm" class="sg-form"><label for="sgInput">¿Qué estás viviendo?</label><textarea id="sgInput" required placeholder="Cuéntame cómo va tu negocio, tus relaciones o lo que te preocupa."></textarea><button id="sgSend" type="submit">Enviar</button></form></section>
 <section id="sg-bible" hidden><p class="sg-muted">Reina-Valera 1909 · 66 libros · dominio público. Fuente: eBible.org.</p><div class="sg-reader-nav"><label>Libro<select id="sgBook"></select></label><label>Capítulo<select id="sgChapter"></select></label></div><form id="sgSearchForm"><label for="sgSearch">Buscar palabra o cita</label><input id="sgSearch" placeholder="Ej. Salmos 91:1"><button type="submit">Buscar</button></form><div id="sgReader"></div></section>
 <section id="sg-settings" hidden><p class="sg-muted">Tu conversación no se envía a Firebase ni se conserva al cerrar sesión o recargar. Solo si lo autorizas se recuerdan los temas generales en este navegador, separados por cuenta.</p><label><input id="sgRemember" type="checkbox"> Recordar temas para personalizar las reflexiones</label><label><input id="sgDaily" type="checkbox"> Mostrar reflexión al primer acceso de cada día (opcional)</label><button id="sgErase" type="button">Borrar conversación y temas</button><p id="sgSettingsStatus" class="sg-muted" aria-live="polite"></p></section>
 </div>`;
 document.body.append(dialog);$('sgBook').replaceChildren(...Object.entries(BOOKS).map(([k,v])=>new Option(v,k)));
 button.addEventListener('click',()=>open('chat'));$('sgClose').onclick=$('sgLater').onclick=()=>dialog.close();$('sgStartChat').onclick=()=>showTab('chat');
 for(const n of ['reflection','chat','bible','settings'])$('sgTab-'+n).onclick=()=>{showTab(n);if(n==='reflection')void renderReflection()};
 $('sgForm').addEventListener('submit',send);$('sgBook').onchange=()=>{$('sgChapter').value='1';void renderChapter()};$('sgChapter').onchange=()=>void renderChapter();$('sgSearchForm').addEventListener('submit',search);
 $('sgRemember').onchange=()=>{if(!uid)return;state.remember=$('sgRemember').checked;if(!state.remember){state.last='general';state.topics={}}save()};
 $('sgDaily').onchange=()=>{if(!uid)return;state.daily=$('sgDaily').checked;state.day=day();save()};
 $('sgErase').onclick=()=>{if(!uid)return;epoch++;state.topics={};state.last='general';lastTopic='general';chatTurn=0;save();$('sgLog').replaceChildren();$('sgInput').value='';$('sgSend').disabled=false;$('sgSettingsStatus').textContent='Conversación y temas borrados.'};
 document.addEventListener('taskflow:firebase-auth-changed',onAuth);onAuth();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
