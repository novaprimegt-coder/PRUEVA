const assert=require('node:assert/strict');
require('./taskflow-personal-planner.js');
const p=global.TaskFlowPlanner;
let n=0;function test(name,fn){fn();n++;console.log('PASS',name)}
const base={wake:'05:00',bed:'22:00',blocks:[]},mon='2027-01-04',tue='2027-01-05';
const cat=(id,start,minutes,type='simple')=>({id,name:id,type,personalHabitSchedule:{start,minutes}});
test('7 hours asleep leaves 17 free',()=>{const r=p.calculate(base,[],[],mon);assert.equal(r.available,1020);assert.deepEqual(r.free,[[300,1320]])});
test('no false total until rest times are supplied',()=>{assert.equal(p.calculate({wake:'',bed:'22:00'},[],[],mon),null);assert.equal(p.calculate({wake:'05:00',bed:'05:00'},[],[],mon),null)});
test('work/lunch overlap not subtracted twice',()=>{const r=p.calculate({...base,blocks:[{name:'Trabajo',start:'08:00',end:'16:00',repeat:'weekly',days:[1]},{name:'Almuerzo',start:'12:00',end:'13:00',repeat:'weekly',days:[1]}]},[],[],mon);assert.equal(r.available,540);assert.equal(r.overlap,60);assert.deepEqual(r.free,[[300,480],[960,1320]])});
test('overnight commitment spills to following day only',()=>{const s={...base,blocks:[{name:'Turno',start:'20:00',end:'06:00',repeat:'date',date:mon}]};assert.equal(p.calculate(s,[],[],mon).available,900);assert.equal(p.calculate(s,[],[],tue).available,960)});
test('24x24 alternating full work shift crosses calendar days',()=>{const s={...base,blocks:[{name:'Turno',start:'08:00',end:'08:00',fullDay:true,repeat:'alternate',date:mon}]};assert.equal(p.calculate(s,[],[],mon).available,180);assert.equal(p.calculate(s,[],[],tue).available,840);assert.equal(p.calculate(s,[],[],'2027-01-06').available,180)});
test('habit schedule tied to category and weekday',()=>{const cats=[cat('Rutina','05:30',60),cat('Tareas','06:30',30,'tasks')],hs=[{categoryId:'Rutina',habitType:'specific',selectedDays:['monday']}];assert.equal(p.calculate(base,cats,hs,mon).available,960);assert.equal(p.calculate(base,cats,hs,tue).available,1020)});
test('category missing duration is flagged rather than invented',()=>{const r=p.calculate(base,[cat('Sin definir','05:30',null)],[],mon);assert.equal(r.available,1020);assert.deepEqual(r.incomplete,['Sin definir'])});
test('calculate finish after midnight and exact durations',()=>{const c=cat('Noche','23:30',120);assert.equal(p.schedule(c).end,1530);assert.match(p.scheduleText(c),/01:30.*día/);assert.equal(p.duration(1441),null);assert.equal(p.duration('3.5'),null)});
test('task due status changes on date and time; completed ignored',()=>{const task={dueDate:'06/01/2027',personalDueTime:'14:00'},now=(day,hour=9,minute=0)=>({year:2027,month:1,day,hour,minute});assert.equal(p.dueInfo(task,now(3)).tone,'later');assert.equal(p.dueInfo(task,now(4)).tone,'soon');assert.equal(p.dueInfo(task,now(5)).label,'Entrega mañana');assert.equal(p.dueInfo(task,now(6,13,59)).tone,'today');assert.equal(p.dueInfo(task,now(6,14)).label,'Hora de entrega alcanzada');assert.equal(p.dueInfo(task,now(7)).tone,'expired');assert.equal(p.dueInfo({...task,completed:true},now(6)),null)});
test('date validation and month/year boundary',()=>{assert.equal(p.ordinal('2027-02-29'),null);assert.equal(p.dueInfo({dueDate:'01/01/2027'}, {year:2026,month:12,day:30,hour:10,minute:0}).days,2)});
test('weekday overlap and prior-day scheduled habit midnight carry',()=>{const c=cat('Noche','23:30',400);const hs=[{categoryId:'Noche',habitType:'specific',selectedDays:['monday']}];const r=p.calculate(base,[c],hs,tue);assert.equal(r.available,950);assert.equal(r.overlap,300)});
test('priority time pauses overlapping fixed and habit intervals without counting twice',()=>{
 const b={name:'Prioridad',start:'18:15',end:'20:00',repeat:'weekly',days:[2],priority:true};
 const r=p.calculate({...base,blocks:[b,{name:'Entrenamiento',start:'17:00',end:'19:00',repeat:'weekly',days:[2]}]},[cat('Gimnasio','19:00',60)],[],tue);
 assert.equal(r.available,840);assert.equal(r.overlap,0);
 assert.deepEqual(r.paused,[{name:'Entrenamiento',by:'Prioridad',start:1095,end:1140},{name:'Gimnasio',by:'Prioridad',start:1140,end:1200}]);
 assert(r.blocks.some(x=>x.name==='Entrenamiento'&&x.start===1020&&x.end===1095));
 assert(!r.blocks.some(x=>x.name==='Gimnasio'));
});
test('optional weekly priority only applies on confirmed matching dates',()=>{
 const b={name:'Evento',start:'18:15',end:'20:00',repeat:'weekly',days:[6],priority:true,manual:true,confirmedDates:['2027-02-06','2027-02-07']};
 const s={...base,blocks:[b]};
 assert.equal(p.calculate(s,[],[],'2027-02-06').available,915);
 assert.equal(p.calculate(s,[],[],'2027-02-13').available,1020);
 assert.equal(p.calculate(s,[],[],'2027-02-07').available,1020);
 assert.equal(p.calculate({...s,blocks:[{...b,confirmedDates:[]}]},[],[],'2027-02-06').available,1020);
});
test('effective dates bound recurring commitments and preserve earlier schedules',()=>{
 const b={name:'Etapa',start:'09:00',end:'15:00',repeat:'weekly',days:[0,1,2,3,4,5,6],validFrom:'2027-02-01',validUntil:'2027-02-28'};
 const s={...base,blocks:[b]};
 assert.equal(p.calculate(s,[],[],'2027-01-31').available,1020);
 assert.equal(p.calculate(s,[],[],'2027-02-01').available,660);
 assert.equal(p.calculate(s,[],[],'2027-02-28').available,660);
 assert.equal(p.calculate(s,[],[],'2027-03-01').available,1020);
});
test('priority preserves sleep and detects conflicts between two priorities',()=>{
 const b={name:'Evento',start:'21:00',end:'23:00',repeat:'date',date:tue,priority:true};
 const r=p.calculate({...base,blocks:[b,{...b,name:'Otro',start:'21:30',end:'22:30'}]},[],[],tue);
 assert.equal(r.available,960);assert.equal(r.overlap,90);
 assert.deepEqual(r.paused,[]);
});
test('priority carries across midnight and splits another commitment',()=>{
 const s={...base,blocks:[{name:'Evento',start:'23:00',end:'06:00',repeat:'date',date:mon,priority:true},{name:'Otro',start:'05:00',end:'07:00',repeat:'date',date:tue}]};
 const r=p.calculate(s,[],[],tue);assert(r.paused.some(x=>x.name==='Otro'&&x.start===300&&x.end===360));assert(r.blocks.some(x=>x.name==='Otro'&&x.start===360&&x.end===420));
});
test('habit schedules begin on a chosen date without removing categories',()=>{
 const s={...base,habitsFrom:'2027-02-01'},c=cat('Rutina','05:00',120);
 assert.equal(p.calculate(s,[c],[],'2027-01-31').available,1020);
 assert.equal(p.calculate(s,[c],[],'2027-02-01').available,900);
 assert.equal(p.calculate(s,[c],[],'2027-02-02').available,900);
});
console.log(n+' planning checks passed');
