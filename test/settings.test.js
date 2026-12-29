import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../public/_worker.js'
import {database} from './helpers/local-db.js'

test('settings require a valid session, retain progress and enforce unique names',async()=>{
 const env={DB:database()}
 const api=(path,body,cookie='',user='alex')=>worker.fetch(new Request('https://local.test/api/'+path,{
  method:body?(path==='progress'?'PUT':'POST'):'GET',
  headers:{cookie,'X-Fiscaily-User':user,'Content-Type':'application/json'},
  body:JSON.stringify(body)
 }),env)
 const proof='1'.repeat(64), nextProof='2'.repeat(64)
 async function login(username,mode='signin',value=proof,status=200){
  const r=await api('login',{mode,username,proof:value})
  assert.equal(r.status,status)
  return r.headers.get('set-cookie')?.split(';')[0]
 }
 const first=await login('alex','signup'),second=await login('alex')
 await login('taken','signup')
 const settings=(data,cookie=first)=>api('settings',{owner:'alex',...data},cookie)
 const rename={action:'rename',username:'newname',proof,nextProof}
 assert.equal((await settings(rename,'')).status,401)
 assert.equal((await settings({...rename,owner:'taken'})).status,401)
 assert.equal((await settings({...rename,proof:'9'.repeat(64)})).status,403)
 assert.equal((await settings({...rename,username:'TaKen'})).status,409)
 assert.equal((await settings({...rename,username:'!!'})).status,400)
 assert.equal((await settings({action:'available',username:'TAKEN'})).status,200)
 assert.equal((await settings({action:'appearance',theme:'mint',motion:false})).status,200)
 const progress={c25:{done:true,saved:true,tries:1}}
 assert.equal((await api('progress',{revision:0,progress},first)).status,200)
 assert.equal((await settings(rename)).status,200)
 assert.equal((await api('progress',undefined,second,'newname')).status,401)
 const data=await (await api('progress',undefined,first,'newname')).json()
 assert.deepEqual(data.progress,progress)
 assert.equal(data.preferences.theme,'mint')
 assert.equal(data.preferences.motion,0)
 await login('alex','signin',proof,401)
 const other=await login('newname','signin',nextProof)
 const auth={owner:'newname',proof:nextProof}
 assert.equal((await settings({...auth,action:'revoke'})).status,200)
 assert.equal((await api('progress',undefined,other,'newname')).status,401)
 const replacement='3'.repeat(64)
 assert.equal((await settings({...auth,action:'password',username:'newname',nextProof:replacement})).status,200)
 await login('newname','signin',nextProof,401)
 await login('newname','signin',replacement)
})
