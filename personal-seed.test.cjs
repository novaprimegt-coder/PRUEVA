const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const handler=require('./api/personal-schedule');
const fake={format:'taskflow-personal-schedule-v1',wake:'05:00',bed:'21:30',habitsFrom:'2027-02-01',blocks:[]};
process.env.TASKFLOW_PERSONAL_SCHEDULE_SEED_V1=JSON.stringify({ownerEmail:'owner@example.test',firebaseApiKey:'fake',revision:'2027-plan-v1',schedule:fake});
const jwt=(sub='uid1',aud='taskflow-b0ece')=>'header.'+Buffer.from(JSON.stringify({sub,aud,iss:'https://securetoken.google.com/taskflow-b0ece',exp:Date.now()/1000+3600})).toString('base64url')+'.signature';
async function call(token,method='GET'){
 const result={headers:{}};const res={setHeader(k,v){result.headers[k]=v},status(n){result.status=n;return res},json(x){result.body=x;return result}};
 await handler({method,headers:{authorization:token?'Bearer '+token:''}},res);return result;
}
(async()=>{
 const realFetch=global.fetch;
 try{
 global.fetch=async()=>{throw Error('no network')};
 assert.equal((await call()).status,401);
 assert.equal((await call(jwt(),'POST')).status,405);
 global.fetch=async()=>({ok:false,status:400});
 assert.equal((await call(jwt())).status,401);
 global.fetch=async()=>({ok:true,json:async()=>({users:[{email:'other@example.test',localId:'uid1'}]})});
 assert.equal((await call(jwt())).status,403);
 global.fetch=async()=>({ok:true,json:async()=>({users:[{email:'owner@example.test',localId:'uid1'}]})});
 assert.equal((await call(jwt('uid2'))).status,403);
 assert.equal((await call(jwt('uid1','wrong-project'))).status,403);
 const good=await call(jwt());assert.equal(good.status,200);assert.equal(good.headers['Cache-Control'],'private, no-store, max-age=0');assert.deepEqual(good.body.schedule,fake);
 }finally{global.fetch=realFetch;delete process.env.TASKFLOW_PERSONAL_SCHEDULE_SEED_V1}
 const text=fs.readFileSync('index.html','utf8'),start=text.indexOf("            const tfScheduleSeedVersion="),end=text.indexOf('            function tfQueueScheduleSeed()',start);
 assert(start>=0&&end>start);
 const old={wake:'06:00'},meta={personalAvailability:old},tasks=[{id:1}],habits=[{id:2}],categories=[{id:3}];let saved=0,syncs=0,uid='uid1';
 const context={console,meta,tasks,habits,categories,document:{hidden:false,querySelector:()=>null},window:{__tfCoreInitialized:true,TaskFlowFirebase:{getUser:()=>({uid}),getIdToken:async()=>jwt()},TaskFlowCloudSync:{getUid:()=>uid,getBinding:()=>uid,syncNow:async()=>{syncs++;return true}}},localStorage:{getItem:()=>''},STORAGE_KEY:'key',__tfLastSerialized:'',loadData:()=>{},fetch:async()=>({ok:true,json:async()=>({revision:'2027-plan-v1',schedule:fake})}),TaskFlowPlanner:{importSchedule:x=>x},saveToStorage:()=>{saved++;return true},renderPersonalPlanningHome:()=>{},AbortSignal};
 vm.createContext(context);vm.runInContext(text.slice(start,end)+'\nthis.apply=tfApplyPreparedSchedule;',context);
 await context.apply();assert.equal(saved,1);assert.deepEqual(meta.personalAvailability,fake);assert.deepEqual(meta.personalAvailabilityBeforeSeed,old);assert.equal(meta.personalAvailabilitySeedRevision,'2027-plan-v1');
 assert.deepEqual(tasks,[{id:1}]);assert.deepEqual(habits,[{id:2}]);assert.deepEqual(categories,[{id:3}]);
 await context.apply();assert.equal(saved,1);assert(syncs>=1);
 const hstart=text.indexOf('            function renderPersonalPlanningHome(){'),hend=text.indexOf('            function refreshPersonalDeadlines(){',hstart);
 let box={removed:false,remove(){this.removed=true},appendChild(){}};
 const homeContext={tasks:[],document:{querySelector:()=>({}),getElementById:()=>box},getGuatemalaNowParts:()=>({}),TaskFlowPlanner:{dueInfo:()=>null}};
 vm.createContext(homeContext);vm.runInContext(text.slice(hstart,hend)+'\nthis.render=renderPersonalPlanningHome;',homeContext);homeContext.render();assert.equal(box.removed,true);
 console.log('Dashboard: empty availability card removed');
 console.log('Personal seed: method/auth/owner/project checks, no-store, one-time client migration and other data preservation passed');
})().catch(e=>{console.error(e);process.exitCode=1});
