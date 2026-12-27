import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Load the actual client functions without running a browser or sending analytics.
const source=fs.readFileSync(new URL('../public/account.js',import.meta.url),'utf8')
  .replace(/^import .*$/gm,'').replaceAll('export ','');
function fixture(data) {
  const fields=new Map();
  const element=()=>({classList:{toggle(){}},setAttribute(){},querySelector(selector){
    if(!fields.has(selector)) fields.set(selector,element());
    return fields.get(selector);
  }});
  const doc=element();
  doc.addEventListener=()=>{};
  const local=new Map(Object.entries(data));
  const api=vm.runInNewContext(source+'\n;({merge,readState,setupAccount,synchronize})',
    {localStorage:{getItem:key=>local.get(key),setItem:(key,value)=>local.set(key,value)},
     document:doc,window:{addEventListener(){}}, AbortSignal,
     fetch:async(url,opts)=>new Response(JSON.stringify({revision:1,progress:{}}),{headers:{'Content-Type':'application/json'}})});
  return {api,doc};
}
test('sign-in is initialized after navigation mounts',()=>{
  const {api,doc}=fixture({});
  api.setupAccount(()=>{});
  assert.equal(doc.querySelector('#account').querySelector('b').textContent,'Sign in');
});
test('guest and signed-in progress use their existing, separate storage keys',async()=>{
  const legacy={s2:{play:true,done:true,tries:2},5:{play:true,tries:1,saved:true}};
  const saved={c22:{play:true,step:1,tries:0,saved:true}};
  const data={fiscaily1:JSON.stringify(legacy),'fiscaily.user.test':JSON.stringify(saved)};
  assert.equal(fixture(data).api.readState().s2.tries,2);
  data['fiscaily.session']=JSON.stringify({local:'test',username:'reader'});
  const {api,doc}=fixture(data);
  api.setupAccount(()=>{});
  await api.synchronize();
  assert.equal(doc.querySelector('#account').title,'Synced');
  assert.equal(api.readState().c22.step,1);
  assert.equal(api.readState().s2,undefined);
});
test('a newer bookmark edit cannot roll back the furthest case step',()=>{
  const {api}=fixture({});
  const local={c22:{play:true,step:1,tries:1,saved:false,marked:50}};
  const remote={c22:{play:true,step:2,tries:0,saved:true,marked:48},s4:{done:true,tries:1}};
  for (const result of [api.merge(local,remote),api.merge(remote,local)]) {
    assert.equal(result.c22.step,2);
    assert.equal(result.c22.saved,false);
    assert.equal(result.c22.tries,1);
    assert.ok(result.s4.done);
  }
});
test('missed and reviewed questions merge across devices even after finishing',()=>{
 const {api}=fixture({});
 const left={c22:{done:true,play:true,missed:5,tries:3}},right={c22:{done:true,play:true,missed:1,reviewed:1,tries:3}};
 for(const merged of [api.merge(left,right),api.merge(right,left)]){
  assert.equal(merged.c22.missed,5);
  assert.equal(merged.c22.reviewed,1);
  assert.equal(merged.c22.tries,3);
 }
});
