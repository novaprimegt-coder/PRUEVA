'use strict';
// The schedule is stored in a server-only sensitive environment variable.
// Vercel deployment authentication remains enabled. Firebase authentication is
// checked independently before releasing any personal schedule to the browser.
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 res.setHeader('Vary','Authorization');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'METHOD_NOT_ALLOWED'})}
 const bearer=String(req.headers.authorization||'').match(/^Bearer ([A-Za-z0-9_.-]{20,12000})$/);
 if(!bearer)return res.status(401).json({error:'AUTH_REQUIRED'});
 let config;
 try{config=JSON.parse(process.env.TASKFLOW_PERSONAL_SCHEDULE_SEED_V1||'null')}catch(_){return res.status(503).json({error:'UNAVAILABLE'})}
 if(!config?.schedule||!config.ownerEmail||!config.firebaseApiKey||!config.revision)return res.status(404).json({error:'NOT_CONFIGURED'});
 try{
  // The end-user lookup validates the provided ID token with Identity Platform.
  const result=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(config.firebaseApiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:bearer[1]}),signal:AbortSignal.timeout(7000)});
  if(!result.ok)return res.status(result.status===400||result.status===401||result.status===403?401:503).json({error:'AUTH_REQUIRED'});
  const users=(await result.json()).users;
  if(!Array.isArray(users)||users.length!==1||users[0].disabled===true)return res.status(403).json({error:'FORBIDDEN'});
  const u=users[0];
  if(typeof u.email!=='string'||u.email.toLowerCase()!==config.ownerEmail.toLowerCase()||!u.localId)return res.status(403).json({error:'FORBIDDEN'});
  // The lookup succeeds only for a valid token. Bind the validated result to
  // the intended Firebase project and account, even if API behavior changes.
  const parts=bearer[1].split('.');
  const claims=JSON.parse(Buffer.from(parts[1]||'','base64url').toString('utf8'));
  if(parts.length!==3||claims.aud!=='taskflow-b0ece'||claims.iss!=='https://securetoken.google.com/taskflow-b0ece'||claims.sub!==u.localId||typeof claims.exp!=='number'||claims.exp<=Date.now()/1000)return res.status(403).json({error:'FORBIDDEN'});
  return res.status(200).json({revision:config.revision,schedule:config.schedule});
 }catch(_){return res.status(503).json({error:'UNAVAILABLE'})}
};
