const encode=s=>new TextEncoder().encode(s)
const base=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
const hash=async s=>base(await crypto.subtle.digest('SHA-256',encode(s)))
const rand=()=>base(crypto.getRandomValues(new Uint8Array(30))).replaceAll('/','_').replaceAll('+','-')
const equal=(a,b)=>a.length===b.length&&crypto.subtle.timingSafeEqual(encode(a),encode(b))
async function derive(proof,salt){
 const k=await crypto.subtle.importKey('raw',encode(proof),'PBKDF2',false,['deriveBits'])
 return base(await crypto.subtle.deriveBits({name:'PBKDF2',salt:encode(salt),iterations:100000,hash:'SHA-256'},k,256))
}
const validName=v=>typeof v==='string'&&/^[a-zA-Z0-9_]{3,24}$/.test(v)
const validProof=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const schema=[
'CREATE TABLE IF NOT EXISTS preferences (student TEXT PRIMARY KEY, theme TEXT NOT NULL, motion INTEGER NOT NULL)',
'CREATE TABLE IF NOT EXISTS students (id TEXT PRIMARY KEY, name TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0, progress TEXT NOT NULL)',
'CREATE TABLE IF NOT EXISTS login (username TEXT PRIMARY KEY, student TEXT UNIQUE NOT NULL, salt TEXT, verifier TEXT, created INTEGER)',
'CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, student TEXT, expires INTEGER)',
'CREATE TABLE IF NOT EXISTS throttle (k TEXT PRIMARY KEY, n INTEGER, until INTEGER)',
'CREATE TABLE IF NOT EXISTS events (at INTEGER, visitor TEXT, kind TEXT, skill TEXT, source TEXT, seconds INTEGER)',
'CREATE INDEX IF NOT EXISTS bydate ON events(at)',
'CREATE TABLE IF NOT EXISTS audience (visitor TEXT PRIMARY KEY, first INTEGER,last INTEGER)'
]
let ready
const day=86400000
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname
 if(!path.startsWith('/api/'))return env.ASSETS.fetch(req)
 const headers=new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'})
 const reply=(obj,status=200)=>Response.json(obj,{status,headers})
 const fail=(error,status=400)=>reply({error},status)
 const cookie=(name,val,age)=>headers.append('Set-Cookie','__Host-'+name+'='+val+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age)
 const get=name=>(req.headers.get('cookie')||'').split('; ').find(x=>x.startsWith('__Host-'+name+'='))?.split('=')[1]||''
 if(req.headers.get('Origin')&&req.headers.get('Origin')!==url.origin)return fail('Invalid origin',403)
 const post=req.method==='POST',now=Date.now(),db=env.DB
 if(!db)return fail('Database connection unavailable.',503)
 try{
 if(!ready) ready=db.batch(schema.map(s=>db.prepare(s))).catch(e=>{ready=null;throw e})
 await ready
 const sql=(s,...v)=>v.length?db.prepare(s).bind(...v):db.prepare(s)
 const one=(s,...v)=>sql(s,...v).first()
 const run=(s,...v)=>sql(s,...v).run()
 const rows=async(s,...v)=>(await sql(s,...v).all()).results
 let b={}
 if(req.method!=='GET'){
  if(!['POST','PUT'].includes(req.method)||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Invalid request',405)
  if(+req.headers.get('content-length')>410000)return fail('Too large',413)
  b=await req.json().catch(()=>null)
  if(!b||typeof b!=='object')return fail('Invalid request')
 }
 async function limited(bucket,max){
  const key=await hash(bucket+'|'+(req.headers.get('CF-Connecting-IP')||'local')+'|'+Math.floor(now/600000))
  const r=await one('INSERT INTO throttle VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n',key,now+600000)
  return r.n>max
 }
 const blocked=()=>fail('Too many attempts. Try again in 10 minutes.',429)
 const visitor=/^[a-f0-9-]{36}$/.test(b.visitor||'')?await hash(b.visitor):null
 const event=(kind,skill='',source='',seconds=0)=>sql('INSERT INTO events VALUES(?,?,?,?,?,?)',now,visitor,kind,skill,source,seconds)
 if(Math.random()<.025)await db.batch([sql('DELETE FROM sessions WHERE expires<?',now),sql('DELETE FROM throttle WHERE until<?',now),sql('DELETE FROM events WHERE at<?',now-125*day),sql('DELETE FROM audience WHERE last<?',now-125*day)])
 if(path==='/api/events'&&post){
  if(!visitor||!['visit','start','correct','incorrect','active'].includes(b.kind))return fail('Invalid event')
  if(await limited('event',600))return blocked()
  const skill=/^(s([0-9]|[1-3][0-9]|4[0-8])|c?[0-9]{1,6})$/.test(b.skill)?String(b.skill):''
  const source=['Instagram','Direct','Search','Other'].includes(b.source)?b.source:'Other'
  await db.batch([sql('INSERT INTO audience VALUES(?,?,?) ON CONFLICT(visitor) DO UPDATE SET last=excluded.last',visitor,now,now),event(b.kind,skill,source,b.kind==='active'?Math.max(0,Math.min(1800,Math.round(+b.seconds||0))):0)])
  return reply({})
 }
 if(path.startsWith('/api/admin')){
  if(post&&path==='/api/admin/logout'){cookie('founder','',0);return reply({})}
  if(!env.ADMIN_SECRET||env.ADMIN_SECRET.length<32)return fail('Founder access is disabled until ADMIN_SECRET is configured.',503)
  const sign=stamp=>hash('founder/'+stamp+'/'+env.ADMIN_SECRET)
  if(path==='/api/admin/login'&&post){
   if(await limited('admin',8))return blocked()
   if(!equal(await hash(String(b.password)),await hash(env.ADMIN_SECRET)))return fail('Access denied.',401)
   const stamp=now+3600000
   cookie('founder',stamp+'.'+(await sign(stamp)).slice(0,43),3600)
   return reply({})
  }
  const [stamp,sig]=get('founder').split('.')
  if(!(Number(stamp)>now)||!equal((await sign(stamp)).slice(0,43),sig||''))return fail('Sign in to view this report.',401)
  if(path!='/api/admin/report'||req.method!=='GET')return fail('Invalid request')
  const days=[7,30,90].includes(+url.searchParams.get('days'))?+url.searchParams.get('days'):30
  const start=Math.floor(now/day)*day-(days-1)*day
  const totals=await one("SELECT count(*) accounts, (SELECT count(*) FROM login) converted, (SELECT count(*) FROM students s, json_each(s.progress) p WHERE CASE WHEN p.type='object' THEN json_extract(p.value,'$.done')=1 ELSE 0 END) completed FROM students")
  const stats=await one(`SELECT count(distinct e.visitor) visitors,count(distinct case when first<? then e.visitor end) returning_count,
   count(case when kind='signup' then 1 end) signups,count(case when kind='correct' then 1 end) solves,
   count(case when kind='visit' then 1 end) visits,coalesce(sum(seconds),0) seconds,min(at) earliest
   FROM events e LEFT JOIN audience USING(visitor) WHERE at>=?`,start,start)
  const daily=await rows("SELECT date(at/1000,'unixepoch') d,count(distinct visitor) people,sum(kind='correct') solves,sum(kind='signup') signups FROM events WHERE at>=? GROUP BY d ORDER BY d",start)
  const sources=await rows("SELECT source label,count(*) n FROM events WHERE at>=? AND kind='visit' GROUP BY source ORDER BY n DESC",start)
  const lessons=await rows("SELECT skill,count(distinct visitor) people,sum(kind='correct') solved,sum(kind in ('correct','incorrect')) attempts FROM events WHERE at>=? AND skill<>'' GROUP BY skill ORDER BY people DESC",start)
  const activity=await rows("SELECT strftime('%w',at/1000,'unixepoch') dow,strftime('%H',at/1000,'unixepoch') hour,count(*) n FROM events WHERE at>=? AND kind IN ('start','correct','incorrect') GROUP BY dow,hour",start)
  const retention=await rows(`WITH offsets(n) AS (VALUES(1),(7),(30)), active AS (SELECT distinct visitor,cast(at/86400000 as integer) d FROM events WHERE at>=? AND kind!='active')
   SELECT n,count(*) eligible,count(active.visitor) returned FROM audience CROSS JOIN offsets LEFT JOIN active ON active.visitor=audience.visitor AND active.d=cast(first/86400000 as integer)+n WHERE first>=? AND cast(first/86400000 as integer)+n<cast(?/86400000 as integer) GROUP BY n`,start,start,now)
  const funnel=await one(`WITH cohort AS (SELECT visitor,min(at) joined FROM events WHERE kind='signup' AND visitor IS NOT NULL AND at>=? GROUP BY visitor),
   firsts AS (SELECT cohort.visitor,min(at) solved FROM cohort JOIN events USING(visitor) WHERE kind='correct' AND at>=joined GROUP BY cohort.visitor)
   SELECT (SELECT count(*) FROM cohort) registered,(SELECT count(*) FROM firsts) completed,count(distinct visitor) back FROM firsts JOIN events USING(visitor) WHERE kind='visit' AND cast(at/86400000 as integer)>cast(solved/86400000 as integer)`,start)
  return reply({expires:+stamp,now,start,days,totals,stats,daily,sources,lessons,activity,retention,funnel})
 }
 const token=await hash(get('sid'))
 if(path==='/api/logout'&&post){
  await run('DELETE FROM sessions WHERE token=?',token);cookie('sid','',0);return reply({})
 }
 const legacy=/^Bearer ([A-Za-z0-9_-]{32})$/.exec(req.headers.get('Authorization')||'')?.[1]
 const student=id=>one('SELECT name,revision,progress,(SELECT created FROM login WHERE student=students.id) AS created FROM students WHERE id=?',id)
 const preferences=id=>one('SELECT theme,motion FROM preferences WHERE student=?',id)
 if(path==='/api/settings'&&post){
  const user=await one('SELECT login.* FROM sessions JOIN login USING(student) WHERE token=? AND expires>? AND username=?',token,now,b.owner||'')
  if(!user)return fail('Session expired. Sign in again.',401)
  const id=user.student
  if(b.action==='appearance'){
   if(!['system','mint','graphite'].includes(b.theme)||typeof b.motion!=='boolean')return fail('Invalid appearance.')
   await run('INSERT INTO preferences(student,theme,motion) VALUES(?,?,?) ON CONFLICT(student) DO UPDATE SET theme=excluded.theme, motion=excluded.motion',id,b.theme,+b.motion)
   return reply({saved:true})
  }
  if(b.action==='available'){
   if(await limited('available',60))return blocked()
   if(!validName(b.username))return fail('Use 3–24 letters, numbers or underscores.')
   return reply({available:!await one('SELECT 1 FROM login WHERE username=?',b.username.toLowerCase())})
  }
  if(await limited('settings',12))return blocked()
  if(!validProof(b.proof)||!equal(await derive(b.proof,user.salt),user.verifier))return fail('Check your current password.',403)
  if(b.action==='revoke'){
   await run('DELETE FROM sessions WHERE student=? AND token<>?',id,token)
   return reply({saved:true})
  }
  if(!['rename','password'].includes(b.action)||!validProof(b.nextProof)||!validName(b.username))return fail('Invalid account change.')
  const name=b.username.toLowerCase()
  if((name===user.username)!==(b.action==='password')||b.proof===b.nextProof)return fail('Choose a different username or password.')
  const salt=rand(),verifier=await derive(b.nextProof,salt)
  // Keep progress and preferences on the same student. A fresh salt gates
  // the other statements so a concurrent edit cannot invalidate the winner.
  try{
   const [change]=await db.batch([
    sql('UPDATE login SET username=?,salt=?,verifier=? WHERE student=? AND verifier=? AND EXISTS(SELECT 1 FROM sessions WHERE student=? AND token=? AND expires>?)',name,salt,verifier,id,user.verifier,id,token,now),
    sql('UPDATE students SET name=? WHERE id=? AND EXISTS(SELECT 1 FROM login WHERE student=? AND salt=?)',name,id,id,salt),
    sql('DELETE FROM sessions WHERE student=? AND token<>? AND EXISTS(SELECT 1 FROM login WHERE student=? AND salt=?)',id,token,id,salt)
   ])
   if(!change.meta.changes)return fail('Account changed. Sign in again.',409)
  }catch(e){if(String(e).includes('UNIQUE'))return fail('That username is taken.',409);throw e}
  return reply({username:name})
 }
 if(path==='/api/login'&&post){
  if(await limited('login',20))return blocked()
  const name=String(b.username||'').trim().toLowerCase()
  if(!/^[a-z0-9_]{3,24}$/.test(name)||!validProof(b.proof))return fail('Check username and password.')
  const found=await one('SELECT * FROM login WHERE username=?',name)
  const salt=found?.salt||rand()
  const verifier=await derive(b.proof,salt)
  let id=found?.student
  if(b.mode==='signin'){
   if(!found||!equal(found.verifier,verifier))return fail('Incorrect username or password.',401)
  }else if(['signup','upgrade'].includes(b.mode)){
   if(found)return fail('That username is taken.',409)
   const upgrade=b.mode==='upgrade'
   id=rand()
   const old=upgrade&&legacy?await hash(legacy):null
   if(upgrade&&(!legacy||!await student(old)||await one('SELECT 1 FROM login WHERE student=?',old)))return fail('Invalid or already converted key.',401)
   const ops=[sql('INSERT INTO login VALUES(?,?,?,?,?)',name,id,salt,verifier,now)]
   if(upgrade)ops.push(sql("INSERT INTO students(id,name,progress,revision) VALUES(?,(SELECT name FROM students WHERE id=?),(SELECT progress FROM students WHERE id=?),(SELECT revision FROM students WHERE id=?))",id,old,old,old),sql("DELETE FROM students WHERE id=?",old))
   if(!upgrade)ops.push(sql("INSERT INTO students(id,name,progress) VALUES(?,?,'{}')",id,name),event('signup'))
   try{await db.batch(ops)}catch(e){if(String(e).includes('UNIQUE'))return fail('Account already exists.',409);throw e}
  }else return fail('Unknown action')
  const sid=rand()
  const issued=await run('INSERT INTO sessions SELECT ?,student,? FROM login WHERE student=? AND username=? AND verifier=?',await hash(sid),now+30*day,id,name,verifier)
  if(!issued.meta.changes)return fail('Sign in again.',401)
  cookie('sid',sid,2592000)
  const row=await student(id)
  return reply({...row,accountRef:await hash('account/'+id),preferences:await preferences(id),username:name,progress:JSON.parse(row.progress)})
 }
 if(path!=='/api/progress'||!['GET','PUT'].includes(req.method))return fail('Unknown route',404)
 const id=legacy?await hash(legacy):(await one('SELECT sessions.student FROM sessions JOIN login USING(student) WHERE token=? AND expires>? AND username=?',token,now,req.headers.get('X-Fiscaily-User')||''))?.student
 if(!id||(legacy&&await one('SELECT 1 FROM login WHERE student=?',id)))return fail('Please sign in again.',401)
 if(req.method==='PUT'){
  if(!Number.isSafeInteger(b.revision)||!b.progress||typeof b.progress!=='object'||Array.isArray(b.progress))return fail('Invalid progress')
  const progress=JSON.stringify(b.progress)
  if(progress.length>350000)return fail('Too large',413)
  const result=await run('UPDATE students SET progress=?, revision=revision+1 WHERE id=? AND revision=? AND NOT EXISTS(SELECT 1 FROM login WHERE student=? AND ?=1)',progress,id,b.revision,id,legacy?1:0)
  return result.meta.changes?reply({revision:b.revision+1}):fail('Refresh progress',409)
 }
 const row=await student(id)
 return row?reply({...row,accountRef:await hash('account/'+id),preferences:await preferences(id),progress:JSON.parse(row.progress)}):fail('Please sign in again.',401)
 }catch(e){return fail('Service temporarily unavailable.',503)}
}}
