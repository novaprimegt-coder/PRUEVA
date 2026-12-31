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
function eligible(block,n){
 const from=ordinal(block.validFrom),until=ordinal(block.validUntil);
 if((from!==null&&n<from)||(until!==null&&n>until))return false;
 if(block.repeat==='date'||block.repeat==='alternate'){const a=ordinal(block.date);return a!==null&&(block.repeat==='date'?n===a:n>=a&&(n-a)%2===0)}
 return Array.isArray(block.days)&&block.days.includes(week(n));
}
function applies(block,n){return eligible(block,n)&&(!block.manual||Array.isArray(block.confirmedDates)&&block.confirmedDates.includes(iso(n)))}
function validBlock(b){
 return !!String(b.name||'').trim()&&time(b.start)!==null&&time(b.end)!==null&&(b.fullDay||b.start!==b.end)&&
 (b.repeat==='weekly'?!!b.days?.length:ordinal(b.date)!==null)&&
 (!b.validFrom||ordinal(b.validFrom)!==null)&&(!b.validUntil||ordinal(b.validUntil)!==null)&&
 (!b.validFrom||!b.validUntil||ordinal(b.validFrom)<=ordinal(b.validUntil));
}
function restAt(settings,n){
 const override=settings.restOverrides?.[week(n)]||{};
 return {wake:time(override.wake)??time(settings.wake),bed:time(override.bed)??time(settings.bed)};
}
function importSchedule(raw){
 if(!raw||raw.format!=='taskflow-personal-schedule-v1'||!Array.isArray(raw.blocks)||raw.blocks.length>200)throw Error('El archivo no corresponde a un horario de TaskFlow Personal.');
 const result={wake:raw.wake,bed:raw.bed,habitsFrom:raw.habitsFrom||'',restOverrides:{},blocks:[]};
 if(time(result.wake)===null||time(result.bed)===null||result.wake===result.bed||result.habitsFrom&&ordinal(result.habitsFrom)===null)throw Error('Horario de descanso o fecha inicial no válidos.');
 for(const [k,v] of Object.entries(raw.restOverrides||{})){
  if(!/^[0-6]$/.test(k)||!v||typeof v!=='object'||v.wake&&time(v.wake)===null||v.bed&&time(v.bed)===null)throw Error('Descanso especial no válido.');
  result.restOverrides[k]={wake:v.wake||'',bed:v.bed||''};
 }
 for(const x of raw.blocks){
  if(!x||typeof x.name!=='string'||x.name.length>120||!['weekly','date','alternate'].includes(x.repeat))throw Error('Actividad no válida.');
  const b={name:x.name.trim(),start:x.start,end:x.end,repeat:x.repeat,days:Array.isArray(x.days)?[...new Set(x.days.filter(d=>Number.isInteger(d)&&d>=0&&d<=6))]:[],date:x.date||'',validFrom:x.validFrom||'',validUntil:x.validUntil||'',fullDay:x.fullDay===true,priority:x.priority===true,manual:x.manual===true,confirmedDates:Array.isArray(x.confirmedDates)?[...new Set(x.confirmedDates.filter(d=>ordinal(d)!==null))].slice(0,366):[]};
  if(!validBlock(b))throw Error('Revisa el horario de '+b.name);
  result.blocks.push(b);
 }
 return result;
}
function mergeSchedule(current,incoming){
 const key=b=>JSON.stringify([String(b.name||'').trim().toLowerCase(),b.start,b.end,b.repeat,[...(b.days||[])].sort(),b.repeat==='weekly'?'':b.date||'',b.validFrom||'',b.validUntil||'',!!b.manual,!!b.priority,!!b.fullDay]);
 const blocks=[...current.blocks],seen=new Set(blocks.map(key));
 for(const b of incoming.blocks){const k=key(b);if(!seen.has(k)){blocks.push(b);seen.add(k)}}
 return {...current,...incoming,restOverrides:{...(current.restOverrides||{}),...incoming.restOverrides},blocks};
}
function calculate(settings,cats,habits,date){
 const n=ordinal(date);const wake=time(settings?.wake),bed=time(settings?.bed);
 if(n===null||wake===null||bed===null||wake===bed)return null;
 let blocks=[];const incomplete=[],paused=[];
 function add(name,kind,start,len,base){if(start===null||len===null||len<=0)return;const offset=(base-n)*DAY, a=Math.max(0,start+offset),b=Math.min(DAY,start+offset+len);if(b>a)blocks.push({name,kind,start:a,end:b})}
 for(const day of [n-1,n]){
  const rest=restAt(settings,day),next=restAt(settings,day+1);
  const sleepLength=rest.bed>rest.wake?DAY-rest.bed+next.wake:rest.wake-rest.bed;
  add('Descanso','sleep',rest.bed,sleepLength,day);
  for(const b of Array.isArray(settings.blocks)?settings.blocks:[]){
   if(!applies(b,day))continue;
   const a=time(b.start),e=time(b.end),length=a!==null&&e!==null?(e===a&&b.fullDay?DAY:(e-a+DAY)%DAY):null;
   add(b.name||'Compromiso',b.priority?'priority':'fixed',a,length,day);
  }
  for(const c of cats){
   if(ordinal(settings.habitsFrom)!==null&&day<ordinal(settings.habitsFrom))continue;
   const sc=schedule(c);if(!sc||!activeCategory(c,habits,day))continue;
   if(sc.start===null||sc.length===null){if(day===n)incomplete.push(c.name||'Categoría');continue;}
   add(c.name||'Hábito','habit',sc.start,sc.length,day);
  }
 }
 // Priority blocks replace only overlapping minutes; sleep and other priority blocks remain conflicts.
 const priority=blocks.filter(b=>b.kind==='priority');
 const ordinary=blocks.filter(b=>b.kind!=='priority');
 blocks=[...priority];
 for(const b of ordinary){
  if(b.kind==='sleep'){blocks.push(b);continue}
  let parts=[[b.start,b.end]];
  for(const p of priority){
   const next=[];
   for(const [a,z] of parts){
    const from=Math.max(a,p.start),until=Math.min(z,p.end);
    if(from>=until){next.push([a,z]);continue}
    paused.push({name:b.name,by:p.name,start:from,end:until});
    if(a<from)next.push([a,from]);
    if(until<z)next.push([until,z]);
   }
   parts=next;
  }
  for(const [start,end] of parts)blocks.push({...b,start,end});
 }
 // Union blocked intervals: shared minutes only count once.
 const events=blocks.flatMap(x=>[{m:x.start,k:1},{m:x.end,k:-1}]).sort((a,b)=>a.m-b.m);
 let cursor=0,level=0,busy=0,overlap=0,free=[];
 for(let i=0;i<events.length;){const m=events[i].m;if(m>cursor){if(level===0)free.push([cursor,m]);else {busy+=m-cursor;if(level>1)overlap+=m-cursor;}}while(i<events.length&&events[i].m===m)level+=events[i++].k;cursor=m;}
 if(cursor<DAY)free.push([cursor,DAY]);
 // Adjacent free intervals should be contiguous; all boundaries are civil minutes.
 const merged=[];for(const f of free){if(merged.length&&merged.at(-1)[1]===f[0])merged.at(-1)[1]=f[1];else merged.push(f)}
 return {available:DAY-busy,busy,overlap,free:merged,blocks:blocks.sort((a,b)=>a.start-b.start),incomplete:[...new Set(incomplete)],paused:paused.sort((a,b)=>a.start-b.start)};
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
 const root=el('div','tfp-planner');const raw=getState().settings||{},draft={wake:raw.wake||'',bed:raw.bed||'',habitsFrom:raw.habitsFrom||'',restOverrides:JSON.parse(JSON.stringify(raw.restOverrides||{})),blocks:Array.isArray(raw.blocks)?raw.blocks.map(b=>({...b,days:[...(b.days||[])],confirmedDates:[...(Array.isArray(b.confirmedDates)?b.confirmedDates:[])]})):[]};
 const intro=el('section','tfp-panel');intro.append(el('h3','tfp-heading','01 · Tu descanso diario'),el('p','tfp-help','Escribe la hora a la que normalmente te levantas y la hora a la que te acuestas. El sistema resta ese descanso de tus 24 horas. No incluyas aquí comidas, rutinas ni otros compromisos.'));
 const wake=field('A qué hora te levantas','time',draft.wake,'Ejemplo: 05:00'),bed=field('A qué hora te acuestas','time',draft.bed,'Ejemplo: 22:00');const grid=el('div','tfp-grid');grid.append(wake.wrap,bed.wrap);intro.append(grid);
 const habitsFrom=field('Desde cuándo cuentan los hábitos con horario','date',draft.habitsFrom,'Opcional. Antes de esta fecha no se descuentan las categorías de hábitos en el cálculo. No se modifica su historial.');
 intro.append(habitsFrom.wrap);
 const restDetails=el('details','tfp-rest-details');restDetails.append(el('summary','','Ajustar descanso en días especiales'),el('p','tfp-help','Deja las horas vacías si ese día mantienes el descanso habitual. Cambia solo lo que sea diferente.'));
 const restFields=el('div','tfp-rest-fields');restDetails.append(restFields);intro.append(restDetails);
 function renderRest(){
  restFields.replaceChildren();
  for(let i=0;i<7;i++){
   const r=draft.restOverrides[i]||{},line=el('div','tfp-grid');
   const w=field(dayLabels[i]+' · Levantarte','time',r.wake),b=field(dayLabels[i]+' · Acostarte','time',r.bed);
   w.input.oninput=b.input.oninput=()=>{draft.restOverrides[i]={wake:w.input.value,bed:b.input.value};refresh()};
   line.append(w.wrap,b.wrap);restFields.append(line);
  }
 }
 root.append(intro);
 const fixed=el('section','tfp-panel');fixed.append(el('h3','tfp-heading','02 · Tiempo que ya está ocupado'),el('p','tfp-help','Añade tus actividades personales, negocio, universidad, traslados, comidas, compromisos y rutinas del sistema que no estén en una categoría con horario. Si un bloque cruza medianoche, se reparte automáticamente. No dupliques categorías programadas.'));
 const list=el('div','tfp-block-list');
 const importer=el('details','tfp-import');importer.append(el('summary','tfp-heading','Importar otro horario (opcional)'),el('p','tfp-help','El archivo añade los bloques al horario visible, conserva los existentes sin duplicarlos y actualiza los horarios de descanso. No guarda cambios hasta que pulses Guardar mi horario.'));
 const file=el('input','form-input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Archivo de horario JSON');importer.append(file);
 file.onchange=async()=>{
  const f=file.files?.[0];if(!f)return;
  try{
   if(f.size>128*1024)throw Error('El archivo ocupa demasiado espacio.');
   const incoming=importSchedule(JSON.parse(await f.text()));
   const merged=mergeSchedule(draft,incoming);Object.assign(draft,merged);
   wake.input.value=draft.wake;bed.input.value=draft.bed;habitsFrom.input.value=draft.habitsFrom;
   if(draft.habitsFrom)date.input.value=draft.habitsFrom;
   renderRest();renderBlocks();refresh();
   notify('Horario cargado para revisión. Pulsa Guardar mi horario.','ok');
  }catch(e){notify('No se pudo importar: '+e.message,'warn')}finally{file.value=''}
 };
 fixed.append(importer,list);
 const result=el('section','tfp-panel tfp-result'),date=field('Día que quieres consultar','date',dateFromParts(now()),'Puedes revisar cualquier fecha de tu planificación.');
 function refresh(){draft.wake=wake.input.value;draft.bed=bed.input.value;draft.habitsFrom=habitsFrom.input.value;const {categories,habits}=getState();const calc=calculate(draft,categories,habits,date.input.value);result.replaceChildren(date.wrap);
  if(!calc){result.append(el('p','tfp-help','Completa ambas horas de descanso para calcular tu disponibilidad. Deben ser distintas.'));return}
  const hero=el('div','tfp-result-number',mins(calc.available));result.append(el('div','tfp-overline','TIEMPO LIBRE DEL DÍA'),hero,el('p','tfp-help',mins(calc.busy)+' ocupadas de 24 h. Se descuenta cada minuto una sola vez.'));const current=now();if(date.input.value===dateFromParts(current)){const minute=current.hour*60+current.minute;const remaining=calc.free.reduce((sum,[a,b])=>sum+Math.max(0,b-Math.max(a,minute)),0);result.append(el('p','tfp-end','Desde ahora te quedan '+mins(remaining)+' libres hoy.'));}
  const bar=el('div','tfp-bar');const fill=el('i');fill.style.width=(calc.available/DAY*100)+'%';bar.append(fill);result.append(bar);
  if(draft.blocks.some(b=>!validBlock(b)))result.append(el('p','tfp-warning','Hay compromisos incompletos que aún no se descuentan. Completa todos los campos antes de guardar.'));
  const n=ordinal(date.input.value);
  if(n!==null){
   const optional=draft.blocks.filter(b=>b.manual&&eligible(b,n));
   if(optional.length){
    result.append(el('h4','tfp-heading','Compromisos opcionales de esta fecha'));
    for(const b of optional){
     const selected=b.confirmedDates.includes(date.input.value);
     const line=el('div','tfp-optional');line.append(el('strong','',b.name||'Compromiso sin nombre'),el('span','tfp-help',b.start+' – '+b.end));
     line.append(button(selected?'✓ Confirmado · quitar':'Confirmar para este día',()=>{
      const d=date.input.value;
      b.confirmedDates=selected?b.confirmedDates.filter(v=>v!==d):[...new Set([...b.confirmedDates,d])];
      refresh();notify('Cambio preparado. Guarda tu horario para conservarlo.','ok');
     },selected?'btn btn-sm':'btn btn-primary btn-sm'));
     result.append(line);
    }
   }
  }
  if(calc.paused.length){
   result.append(el('h4','tfp-heading','Horarios en pausa por prioridad'));
   for(const p of calc.paused){
    const line=el('div','tfp-paused');line.append(el('strong','',p.name),el('span','',clock(p.start)+' – '+(p.end===DAY?'24:00':clock(p.end))+' · Prioridad: '+p.by));result.append(line);
   }
   result.append(el('p','tfp-help','Se libera únicamente el tramo que coincide. No se borran hábitos ni se altera su historial o puntuación.'));
  }
  if(calc.overlap)result.append(el('p','tfp-warning','Hay '+mins(calc.overlap)+' de horarios superpuestos. Revisa si te es posible cumplirlos.'));
  if(calc.incomplete.length)result.append(el('p','tfp-warning','Sin horario completo, no se descuentan: '+calc.incomplete.join(', ')+'. Completa sus horarios desde cada categoría.'));
  result.append(el('h4','tfp-heading','Bloques libres'));if(!calc.free.length)result.append(el('p','tfp-help','No quedan bloques libres este día.'));
  for(const [a,b] of calc.free)result.append(el('div','tfp-free',clock(a)+' – '+(b===DAY?'24:00':clock(b))+' · '+mins(b-a)));
  result.append(el('h4','tfp-heading','Bloques ocupados'));for(const b of calc.blocks){const line=el('div','tfp-occupied'+(b.kind==='priority'?' tfp-priority':''));line.append(el('strong','',b.name+(b.kind==='priority'?' · Prioridad':'')),el('span','',clock(b.start)+' – '+(b.end===DAY?'24:00':clock(b.end))+' · '+mins(b.end-b.start)));result.append(line);}
  result.append(el('p','tfp-help','Este cálculo depende de los horarios que registres. Las tareas con fecha de entrega no restan minutos porque no indican cuánto tardarán.'));
 }
 function renderBlocks(){list.replaceChildren();if(!draft.blocks.length)list.append(el('p','tfp-help','Todavía no has añadido compromisos. Pulsa «Añadir bloque».'));
 draft.blocks.forEach((b,i)=>{
  const card=el('div','tfp-block');const top=el('div','tfp-block-head');top.append(el('strong','','Bloque '+(i+1)),button('Quitar',()=>{draft.blocks.splice(i,1);renderBlocks();refresh()},'btn btn-sm btn-danger'));card.append(top);
  const name=field('Qué actividad ocupa ese tiempo','text',b.name,'Ej. Negocio, desayuno o traslado');name.input.maxLength=120;
  const start=field('Desde','time',b.start),end=field('Hasta','time',b.end);const row=el('div','tfp-grid');row.append(start.wrap,end.wrap);const full=el('label','tfp-day'),fullCheck=el('input');fullCheck.type='checkbox';fullCheck.checked=b.fullDay===true;full.append(fullCheck,el('span','','Dura 24 horas (mismo inicio y fin)'));fullCheck.onchange=()=>{b.fullDay=fullCheck.checked;if(b.fullDay){b.end=b.start;end.input.value=b.start;end.input.disabled=true}else end.input.disabled=false;refresh()};end.input.disabled=fullCheck.checked;
  const mode=el('label','tfp-field'),select=el('select','form-select');mode.append(el('span','form-label','Cuándo se repite'),select);
  [['weekly','Días de la semana'],['date','Solo una fecha'],['alternate','Días alternos']].forEach(([v,k])=>{const o=el('option','',k);o.value=v;select.append(o)});select.value=b.repeat||'weekly';
  const dates=el('div','tfp-grid'),from=field('Vigente desde (opcional)','date',b.validFrom,'No se aplica antes de esta fecha.'),until=field('Vigente hasta (opcional)','date',b.validUntil,'Último día de esta etapa.');dates.append(from.wrap,until.wrap);
  from.input.oninput=()=>{b.validFrom=from.input.value;refresh()};until.input.oninput=()=>{b.validUntil=until.input.value;refresh()};
  const opt=el('div','tfp-control-group');
  const check=(title,help,key)=>{const wrap=el('label','tfp-option'),input=el('input');input.type='checkbox';input.checked=b[key]===true;input.onchange=()=>{b[key]=input.checked;refresh()};const desc=el('div');desc.append(el('strong','',title),el('small','tfp-help',help));wrap.append(input,desc);return wrap};
  opt.append(check('Bloque prioritario','Pausa los minutos de otras actividades que coincidan, sin borrar sus horarios.','priority'),check('Confirmar solo cuando pueda','Elige una fecha y confírmala en la sección de disponibilidad. No ocupa tiempo hasta que la confirmes.','manual'));
  const days=el('div','tfp-days'),anchor=field('Fecha de inicio de la actividad','date',b.date||date.input.value,'Para días alternos, elige la primera fecha en que haces la actividad.');
  dayLabels.forEach((t,i)=>{const l=el('label','tfp-day'),ch=el('input');ch.type='checkbox';ch.checked=(b.days||[]).includes(i);l.append(ch,el('span','',t));days.append(l);ch.onchange=()=>{b.days=[...days.querySelectorAll('input')].flatMap((x,j)=>x.checked?[j]:[]);refresh()}});
  function modeChange(){b.repeat=select.value;days.hidden=b.repeat!=='weekly';anchor.wrap.hidden=b.repeat==='weekly';if(b.repeat!=='weekly')b.date=anchor.input.value;refresh()}
  select.onchange=modeChange;anchor.input.oninput=()=>{b.date=anchor.input.value;refresh()};name.input.oninput=()=>{b.name=name.input.value;refresh()};start.input.oninput=()=>{b.start=start.input.value;if(b.fullDay){b.end=b.start;end.input.value=b.start}refresh()};end.input.oninput=()=>{b.end=end.input.value;refresh()};card.append(name.wrap,row,full,mode,days,anchor.wrap,dates,opt);list.append(card);modeChange();
 });
 }
 fixed.append(button('+ Añadir bloque',()=>{draft.blocks.push({name:'',start:'',end:'',repeat:'weekly',days:[],date:date.input.value,confirmedDates:[]});renderBlocks();refresh()},'btn btn-primary btn-block'));root.append(fixed);
 const save=button('Guardar mi horario',()=>{draft.wake=wake.input.value;draft.bed=bed.input.value;if(time(draft.wake)===null||time(draft.bed)===null||draft.wake===draft.bed){notify('Indica horas distintas de levantarte y acostarte.','warn');return}for(let i=0;i<7;i++){const r=draft.restOverrides[i]||{},w=time(r.wake)??time(draft.wake),b=time(r.bed)??time(draft.bed);if(w===b){notify('Revisa las horas de descanso del '+dayLabels[i]+'.','warn');return}}
 for(const b of draft.blocks){if(!validBlock(b)){notify('Completa nombre, horario y días; confirma que la fecha inicial no sea posterior a la final.','warn');return}}onSave({wake:draft.wake,bed:draft.bed,habitsFrom:draft.habitsFrom,restOverrides:draft.restOverrides,blocks:draft.blocks.map(b=>({...b,name:b.name.trim()}))});notify('Horario guardado','ok');refresh()},'btn btn-primary btn-block');
 const output=el('section','tfp-panel');output.append(el('h3','tfp-heading','03 · Tu disponibilidad real'),el('p','tfp-help','Revisa el cálculo y guarda tu horario. Los hábitos con horario se descuentan automáticamente.'));root.append(output,result,save);
 wake.input.oninput=bed.input.oninput=habitsFrom.input.oninput=date.input.oninput=refresh;renderRest();renderBlocks();refresh();return root;
}
root.TaskFlowPlanner=Object.freeze({time,duration,clock,mins,range,ordinal,dateFromParts,dueInfo,schedule,eligible,applies,importSchedule,mergeSchedule,restAt,calculate,scheduleFields,dueField,paintTask,scheduleText,planner});
})(typeof window!=='undefined'?window:globalThis);
