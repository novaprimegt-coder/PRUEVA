/* Personal planning: local calendar math, no new network services. */
(function(root){
'use strict';
const DAY=1440, weekdays=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const dayLabels=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const time=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?Number(v.slice(0,2))*60+Number(v.slice(3)):null;
const duration=v=>v!==null&&v!==''&&Number.isInteger(Number(v))&&Number(v)>0&&Number(v)<=DAY?Number(v):null;
const clock=n=>{const m=((n%DAY)+DAY)%DAY;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const range=(s,e)=>clock(s)+' – '+clock(e)+(e>=DAY?' (+1 día)':'');
const mins=n=>Math.floor(n/60)+' h '+String(n%60).padStart(2,'0')+' min';
function ordinal(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;const n=Date.parse(value+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?n/86400000:null;}
const iso=n=>new Date(n*86400000).toISOString().slice(0,10);
const week=n=>new Date(n*86400000).getUTCDay();
function dateFromParts(p){return String(p.year).padStart(4,'0')+'-'+String(p.month).padStart(2,'0')+'-'+String(p.day).padStart(2,'0')}
function dueInfo(task,p){
 if(!task||task.completed||!task.dueDate)return null;
 const d=String(task.dueDate).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
 const due=ordinal(d?d[3]+'-'+d[2]+'-'+d[1]:task.dueDate),today=ordinal(dateFromParts(p));
 if(due===null||today===null)return null;
 const days=due-today, t=time(task.personalDueTime),past=t!==null&&p.hour*60+p.minute>=t;
 if(days<0)return {tone:'expired',label:'Vencida',days};
 if(days===0)return {tone:'today',label:past?'Hora de entrega alcanzada':'Entrega hoy',days};
 if(days<=2)return {tone:'soon',label:days===1?'Entrega mañana':'Entrega en 2 días',days};
 return {tone:'later',label:'',days};
}
function schedule(cat){
 if(!cat||cat.type==='tasks')return null;
 const x=cat.personalHabitSchedule||{},start=time(x.start),length=duration(x.minutes);
 return {start,length,end:start!==null&&length!==null?start+length:null};
}
function habitApplies(h,n){return h.habitType!=='specific'||(Array.isArray(h.selectedDays)&&h.selectedDays.includes(weekdays[week(n)]));}
function activeCategory(cat,habits,n){const h=habits.filter(a=>a.categoryId===cat.id);return h.length===0||h.some(a=>habitApplies(a,n))}
function applies(block,n){
 if(block.repeat==='date'||block.repeat==='alternate'){const a=ordinal(block.date);return a!==null&&(block.repeat==='date'?n===a:n>=a&&(n-a)%2===0)}
 return Array.isArray(block.days)&&block.days.includes(week(n));
}
function calculate(settings,cats,habits,date){
 const n=ordinal(date);const wake=time(settings?.wake),bed=time(settings?.bed);
 if(n===null||wake===null||bed===null||wake===bed)return null;
 const blocks=[], incomplete=[];
 function add(name,kind,start,len,base){if(start===null||len===null||len<=0)return;const offset=(base-n)*DAY, a=Math.max(0,start+offset),b=Math.min(DAY,start+offset+len);if(b>a)blocks.push({name,kind,start:a,end:b})}
 for(const day of [n-1,n]){
  add('Descanso','sleep',bed,(wake-bed+DAY)%DAY,day);
  for(const b of Array.isArray(settings.blocks)?settings.blocks:[]){
   if(!applies(b,day))continue;
   const a=time(b.start),e=time(b.end),length=a!==null&&e!==null?(e===a&&b.fullDay?DAY:(e-a+DAY)%DAY):null;
   add(b.name||'Compromiso','fixed',a,length,day);
  }
  for(const c of cats){
   const sc=schedule(c);if(!sc||!activeCategory(c,habits,day))continue;
   if(sc.start===null||sc.length===null){if(day===n)incomplete.push(c.name||'Categoría');continue;}
   add(c.name||'Hábito','habit',sc.start,sc.length,day);
  }
 }
 // Union blocked intervals: shared minutes only count once.
 const events=blocks.flatMap(x=>[{m:x.start,k:1},{m:x.end,k:-1}]).sort((a,b)=>a.m-b.m);
 let cursor=0,level=0,busy=0,overlap=0,free=[];
 for(let i=0;i<events.length;){const m=events[i].m;if(m>cursor){if(level===0)free.push([cursor,m]);else {busy+=m-cursor;if(level>1)overlap+=m-cursor;}}while(i<events.length&&events[i].m===m)level+=events[i++].k;cursor=m;}
 if(cursor<DAY)free.push([cursor,DAY]);
 // Adjacent free intervals should be contiguous; all boundaries are civil minutes.
 const merged=[];for(const f of free){if(merged.length&&merged.at(-1)[1]===f[0])merged.at(-1)[1]=f[1];else merged.push(f)}
 return {available:DAY-busy,busy,overlap,free:merged,blocks:blocks.sort((a,b)=>a.start-b.start),incomplete:[...new Set(incomplete)]};
}
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const button=(label,fn,cls='btn btn-sm')=>{const x=el('button',cls,label);x.type='button';x.onclick=fn;return x};
function field(label,type,value,help){const wrap=el('label','tfp-field');wrap.append(el('span','form-label',label));const x=el('input','form-input');x.type=type;x.value=value??'';wrap.append(x);if(help)wrap.append(el('small','tfp-help',help));return {wrap,input:x}}
function scheduleFields(cat){
 const old=cat?.personalHabitSchedule||{}, box=el('section','tfp-panel tfp-schedule-fields');
 box.append(el('h3','tfp-heading','Horario de la rutina'),el('p','tfp-help','Opcional. Indica cuándo comienzas y cuánto tarda toda esta categoría de hábitos, no cada hábito por separado.'));
 const row=el('div','tfp-grid'),start=field('Hora de inicio','time',old.start,'Ej. 05:00 = 5 de la mañana.'),len=field('Duración total (minutos)','number',old.minutes,'Ej. 90 = una hora y media.');
 len.input.min='1';len.input.max='1440';len.input.step='1';len.input.placeholder='Ej. 60';row.append(start.wrap,len.wrap);box.append(row);
 const preview=el('div','tfp-end');box.append(preview);
 function update(){const a=time(start.input.value),b=duration(len.input.value);preview.textContent=a!==null&&b!==null?'Final automático: '+clock(a+b)+(a+b>=DAY?' (día siguiente)':''): 'Final automático: pendiente de inicio y duración';}
 start.input.addEventListener('input',update);len.input.addEventListener('input',update);update();
 return {box,read(){if(len.input.value!==''&&duration(len.input.value)===null)throw Error('La duración debe ser un número entero entre 1 y 1440 minutos.');return {start:time(start.input.value)!==null?start.input.value:'',minutes:duration(len.input.value)}}};
}
function dueField(value){return field('Hora de entrega (opcional)','time',time(value)!==null?value:'','La hora se usa para mostrar el vencimiento; para una tarea sin hora, cuenta todo el día.')}
function paintTask(item,meta,task,p){
 item.dataset.tfpTaskId=String(task.id||'');const state=dueInfo(task,p);if(task.dueDate){meta.append(el('span','tfp-date','▣ '+task.dueDate+(time(task.personalDueTime)!==null?' · '+task.personalDueTime:'')))}
 if(state&&state.tone!=='later'){item.classList.add('tfp-due-'+state.tone);meta.append(el('span','tfp-badge',state.label));}return state;
}
function scheduleText(cat){const sc=schedule(cat);if(!sc)return '';return sc.end!==null?range(sc.start,sc.end)+' · '+mins(sc.length):sc.length!==null?mins(sc.length)+' · hora pendiente':sc.start!==null?clock(sc.start)+' · duración pendiente':'Sin horario asignado'}
function planner({getState,onSave,now,notify}){
 const root=el('div','tfp-planner');const raw=getState().settings||{},draft={wake:raw.wake||'',bed:raw.bed||'',blocks:Array.isArray(raw.blocks)?raw.blocks.map(b=>({...b,days:[...(b.days||[])]})):[]};
 const intro=el('section','tfp-panel');intro.append(el('h3','tfp-heading','01 · Tu descanso diario'),el('p','tfp-help','Escribe la hora a la que normalmente te levantas y la hora a la que te acuestas. El sistema resta ese descanso de tus 24 horas. No incluyas aquí comidas, rutinas ni otros compromisos.'));
 const wake=field('A qué hora te levantas','time',draft.wake,'Ejemplo: 05:00'),bed=field('A qué hora te acuestas','time',draft.bed,'Ejemplo: 22:00');const grid=el('div','tfp-grid');grid.append(wake.wrap,bed.wrap);intro.append(grid);root.append(intro);
 const fixed=el('section','tfp-panel');fixed.append(el('h3','tfp-heading','02 · Tiempo que ya está ocupado'),el('p','tfp-help','Añade tus actividades personales, negocio, universidad, traslados, comidas, compromisos y rutinas del sistema que no estén en una categoría con horario. Si un bloque cruza medianoche, se reparte automáticamente. No dupliques categorías programadas.'));
 const list=el('div','tfp-block-list');fixed.append(list);
 const result=el('section','tfp-panel tfp-result'),date=field('Día que quieres consultar','date',dateFromParts(now()),'Puedes revisar cualquier fecha de tu planificación.');
 function refresh(){draft.wake=wake.input.value;draft.bed=bed.input.value;const {categories,habits}=getState();const calc=calculate(draft,categories,habits,date.input.value);result.replaceChildren(date.wrap);
  if(!calc){result.append(el('p','tfp-help','Completa ambas horas de descanso para calcular tu disponibilidad. Deben ser distintas.'));return}
  const hero=el('div','tfp-result-number',mins(calc.available));result.append(el('div','tfp-overline','TIEMPO LIBRE DEL DÍA'),hero,el('p','tfp-help',mins(calc.busy)+' ocupadas de 24 h. Se descuenta cada minuto una sola vez.'));const current=now();if(date.input.value===dateFromParts(current)){const minute=current.hour*60+current.minute;const remaining=calc.free.reduce((sum,[a,b])=>sum+Math.max(0,b-Math.max(a,minute)),0);result.append(el('p','tfp-end','Desde ahora te quedan '+mins(remaining)+' libres hoy.'));}
  const bar=el('div','tfp-bar');const fill=el('i');fill.style.width=(calc.available/DAY*100)+'%';bar.append(fill);result.append(bar);
  if(draft.blocks.some(b=>!b.name?.trim()||time(b.start)===null||time(b.end)===null||(!b.fullDay&&b.start===b.end)||(b.repeat==='weekly'?!b.days?.length:ordinal(b.date)===null)))result.append(el('p','tfp-warning','Hay compromisos incompletos que aún no se descuentan. Completa todos los campos antes de guardar.'));
  if(calc.overlap)result.append(el('p','tfp-warning','Hay '+mins(calc.overlap)+' de horarios superpuestos. Revisa si te es posible cumplirlos.'));
  if(calc.incomplete.length)result.append(el('p','tfp-warning','Sin horario completo, no se descuentan: '+calc.incomplete.join(', ')+'. Completa sus horarios desde cada categoría.'));
  result.append(el('h4','tfp-heading','Bloques libres'));if(!calc.free.length)result.append(el('p','tfp-help','No quedan bloques libres este día.'));
  for(const [a,b] of calc.free)result.append(el('div','tfp-free',clock(a)+' – '+(b===DAY?'24:00':clock(b))+' · '+mins(b-a)));
  result.append(el('h4','tfp-heading','Bloques ocupados'));for(const b of calc.blocks){const line=el('div','tfp-occupied');line.append(el('strong','',b.name),el('span','',clock(b.start)+' – '+(b.end===DAY?'24:00':clock(b.end))+' · '+mins(b.end-b.start)));result.append(line);}
  result.append(el('p','tfp-help','Este cálculo depende de los horarios que registres. Las tareas con fecha de entrega no restan minutos porque no indican cuánto tardarán.'));
 }
 function renderBlocks(){list.replaceChildren();if(!draft.blocks.length)list.append(el('p','tfp-help','Todavía no has añadido compromisos. Pulsa «Añadir bloque».'));
 draft.blocks.forEach((b,i)=>{
  const card=el('div','tfp-block');const top=el('div','tfp-block-head');top.append(el('strong','','Bloque '+(i+1)),button('Quitar',()=>{draft.blocks.splice(i,1);renderBlocks();refresh()},'btn btn-sm btn-danger'));card.append(top);
  const name=field('Qué actividad ocupa ese tiempo','text',b.name,'Ej. Negocio, desayuno o traslado');name.input.maxLength=120;
  const start=field('Desde','time',b.start),end=field('Hasta','time',b.end);const row=el('div','tfp-grid');row.append(start.wrap,end.wrap);const full=el('label','tfp-day'),fullCheck=el('input');fullCheck.type='checkbox';fullCheck.checked=b.fullDay===true;full.append(fullCheck,el('span','','Dura 24 horas (mismo inicio y fin)'));fullCheck.onchange=()=>{b.fullDay=fullCheck.checked;if(b.fullDay){b.end=b.start;end.input.value=b.start;end.input.disabled=true}else end.input.disabled=false;refresh()};end.input.disabled=fullCheck.checked;
  const mode=el('label','tfp-field'),select=el('select','form-select');mode.append(el('span','form-label','Cuándo se repite'),select);
  [['weekly','Días de la semana'],['date','Solo una fecha'],['alternate','Días alternos']].forEach(([v,k])=>{const o=el('option','',k);o.value=v;select.append(o)});select.value=b.repeat||'weekly';
  const days=el('div','tfp-days'),anchor=field('Fecha de inicio de la actividad','date',b.date||date.input.value,'Para días alternos, elige la primera fecha en que haces la actividad.');
  dayLabels.forEach((t,i)=>{const l=el('label','tfp-day'),ch=el('input');ch.type='checkbox';ch.checked=(b.days||[]).includes(i);l.append(ch,el('span','',t));days.append(l);ch.onchange=()=>{b.days=[...days.querySelectorAll('input')].flatMap((x,j)=>x.checked?[j]:[]);refresh()}});
  function modeChange(){b.repeat=select.value;days.hidden=b.repeat!=='weekly';anchor.wrap.hidden=b.repeat==='weekly';if(b.repeat!=='weekly')b.date=anchor.input.value;refresh()}
  select.onchange=modeChange;anchor.input.oninput=()=>{b.date=anchor.input.value;refresh()};name.input.oninput=()=>{b.name=name.input.value;refresh()};start.input.oninput=()=>{b.start=start.input.value;if(b.fullDay){b.end=b.start;end.input.value=b.start}refresh()};end.input.oninput=()=>{b.end=end.input.value;refresh()};card.append(name.wrap,row,full,mode,days,anchor.wrap);list.append(card);modeChange();
 });
 }
 fixed.append(button('+ Añadir bloque',()=>{draft.blocks.push({name:'',start:'',end:'',repeat:'weekly',days:[],date:date.input.value});renderBlocks();refresh()},'btn btn-primary btn-block'));root.append(fixed);
 const save=button('Guardar mi horario',()=>{draft.wake=wake.input.value;draft.bed=bed.input.value;if(time(draft.wake)===null||time(draft.bed)===null||draft.wake===draft.bed){notify('Indica horas distintas de levantarte y acostarte.','warn');return}for(const b of draft.blocks){if(!String(b.name||'').trim()||time(b.start)===null||time(b.end)===null||(!b.fullDay&&b.start===b.end)|| (b.repeat==='weekly'?!b.days.length:ordinal(b.date)===null)){notify('Completa el nombre, horario y días de cada bloque. Para un bloque de 24 horas, activa la casilla correspondiente.','warn');return}}onSave({wake:draft.wake,bed:draft.bed,blocks:draft.blocks.map(b=>({...b,name:b.name.trim()}))});notify('Horario guardado','ok');refresh()},'btn btn-primary btn-block');
 const output=el('section','tfp-panel');output.append(el('h3','tfp-heading','03 · Tu disponibilidad real'),el('p','tfp-help','Revisa el cálculo y guarda tu horario. Los hábitos con horario se descuentan automáticamente.'));root.append(output,result,save);
 wake.input.oninput=bed.input.oninput=date.input.oninput=refresh;renderBlocks();refresh();return root;
}
root.TaskFlowPlanner=Object.freeze({time,duration,clock,mins,range,ordinal,dateFromParts,dueInfo,schedule,calculate,scheduleFields,dueField,paintTask,scheduleText,planner});
})(typeof window!=='undefined'?window:globalThis);
