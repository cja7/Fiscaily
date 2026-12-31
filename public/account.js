import {visitor} from './metrics.js?v=web9';
const endpoint='/api/progress';
const sessionKey='fiscaily.session';
const guest='fiscaily1';
function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
let session=read(sessionKey);
export function storageKey() { return session ? 'fiscaily.user.'+session.local : guest; }
function clean(data) {
  const valid={};
  for (const [key,item] of Object.entries(data || {})) {
    if (!/^(?:c?[0-9]{1,6}|s[0-9]{1,2})$/.test(key) || !item || typeof item !== 'object') continue;
    const entry={play:!!(item.play||item.done),done:!!item.done,saved:!!item.saved,
      tries:Number.isSafeInteger(item.tries) && item.tries>=0 ? item.tries : 0};
    for (const prop of ['started','finished','marked']) {
      if(Number.isSafeInteger(item[prop]) && item[prop]>=0) entry[prop]=item[prop];
    }
    if (key.startsWith('c') && Number.isSafeInteger(item.step) && item.step>=0 && item.step<=10) entry.step=item.step;
    if(key.startsWith('c')) for(const prop of ['missed','reviewed']){
      if(Number.isInteger(item[prop]) && item[prop]>0 && item[prop]<1024)entry[prop]=item[prop];
    }
    if (Number.isFinite(item.last)) entry.last=item.last;
    valid[key]=entry;
  }
  return valid;
}
export function readState() { return clean(read(storageKey())); }
export function merge(remote,local) {
  const result=clean(remote);
  for (const [key,item] of Object.entries(clean(local))) {
    const other=result[key];
    if (!other) { result[key]=item; continue; }
    const best = other.done || (!item.done && other.tries>item.tries) ? other : item;
    const saved = (other.marked||0) > (item.marked||0) ? other.saved :
      (other.marked||0) < (item.marked||0) ? item.saved : other.saved||item.saved;
    result[key]={...best,play:item.play||other.play,saved,marked:Math.max(item.marked||0,other.marked||0)};
    if (key.startsWith('c') && !best.done) {
      result[key].step=Math.max(item.step || 0, other.step || 0);
      result[key].tries=Math.max(item.tries, other.tries);
    }
    for(const prop of ['missed','reviewed']){
      const mask=(item[prop]||0)|(other[prop]||0);
      if(mask)result[key][prop]=mask;
    }
    for (const prop of ['started','finished']) {
      const dates=[item[prop],other[prop]].filter(Number.isFinite);
      if (dates.length) result[key][prop]=Math.min(...dates);
    }
  }
  return result;
}
async function api(key,method='GET',body) {
  const response=await fetch(endpoint,{method,headers:{...(key?{Authorization:'Bearer '+key}:{'X-Fiscaily-User':session.username}),'Content-Type':'application/json'},
    body:body && JSON.stringify(body),signal:AbortSignal.timeout(12000)});
  if (response.status===409) return null;
  if (response.status===401) throw Error('expired');
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error('Sync unavailable. Please try again shortly.');
  return response.json();
}
let account;
const dialog=document.querySelector('#profile');
let queued=Promise.resolve();
let onSync;
function status(text) {
  const name=String(session?.username || session?.name || 'Sign in');
  account.querySelector('b').textContent=name;
  account.querySelector('strong').textContent=session ? name.slice(0,2).toUpperCase() : '';
  account.querySelector('small').textContent=session ? text : 'Guest profile';
  account.classList.toggle('guest',!session);
  account.setAttribute('aria-label',session ? 'Account for '+name : 'Sign in');
  account.title=text;
  account.classList.toggle('pending',!!session && text!=='Synced');
  const note=dialog.querySelector('#syncNote');
  if(note) note.textContent=text;
}
export function synchronize() {
  const owner=session;
  if(!owner) return;
  queued=queued.then(async()=>{
    if(owner!==session) return;
    status('Syncing…');
    for(let attempt=0;attempt<4;attempt++) {
      const version=preferenceVersion;
      const remote=await api(owner.key);
      if(remote.preferences && owner===session && version===preferenceVersion && !saving)saveAppearance(remote.preferences);
      if (session!==owner) return;
      if(remote.accountRef && !owner.accountRef) {
        owner.accountRef=remote.accountRef;
        owner.created=remote.created;
        localStorage.setItem(sessionKey,JSON.stringify(owner));
        window.dispatchEvent(new Event('account-date'));
      }
      const local=readState();
      const progress=merge(remote.progress,local);
      if (JSON.stringify(clean(remote.progress))!==JSON.stringify(clean(progress))) {
        const updated=await api(owner.key,'PUT',{revision:remote.revision,progress});
        if(!updated) continue;
      }
      if(session!==owner) return;
      const latest=readState();
      const combined=merge(progress,latest);
      if(JSON.stringify(latest)!==JSON.stringify(combined)) {
        localStorage.setItem(storageKey(),JSON.stringify(combined));
        onSync();
      }
      status('Synced');
      return;
    }
    throw Error();
  }).catch(error=>{if(session===owner)status(error.message==='expired'?'Session expired · sign in again':'Saved on this device · sync pending');});
  return queued;
}
async function request(path,data,legacy){
 const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(legacy?{Authorization:'Bearer '+legacy}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(20000)})
 const obj=await res.json()
 if(!res.ok)throw Error(obj.error||'Please try again.')
 return obj
}
async function passwordProof(username,password){
   const enc=new TextEncoder()
   const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
   const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('fiscaily-v1/'+username),iterations:600000,hash:'SHA-256'},base,256)
   return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
function signInForm(mode='signin'){
 const login=mode==='signin',upgrade=mode==='upgrade'
 dialog.innerHTML=`<button class="close" aria-label="Close">×</button>
 <h2>${login?'Welcome back':upgrade?'Keep your progress':'Create your account'}</h2>
 <p>${login?'Sign in to continue your skill tree.':upgrade?'Choose a username and password. This replaces your old key permanently.':'Save your lessons, bookmarks and progress across devices.'}</p>
 <form>
 ${upgrade&&!session?.key?'<label>Previous private key<input type="password" required name="old" autocomplete="off" maxlength="32"></label>':''}
 <label>Username<input name="username" required  minlength="3" maxlength="24" pattern="[a-zA-Z0-9_]{3,24}" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
 ${login?'':'<small>3–24 letters, numbers or underscores</small>'}
 <label>Password<input name="password" type="password" required minlength="12" maxlength="128" autocomplete="${login?'current':'new'}-password"></label>
 ${login?'':'<small>At least 12 characters. Save it in a password manager. No email reset is available.</small><label>Confirm password<input name="confirm" type="password" required autocomplete="new-password"></label>'}
 ${!session&&Object.keys(readState()).length?'<label class="carry"><input type="checkbox" name="importGuest" '+(!login?'checked':'')+'> Include guest progress on this device</label>':''}
 <p role="status" aria-live="polite"></p>
 <button class="btn primary">${login?'Sign in':upgrade?'Replace my key':'Create account'}</button>
 </form><button class="small-link" id="swap">${login?'Create a free account':'Back to sign in'}</button>
 ${login?'<button class="small-link" id="upgrade">Have an old private key?</button>':''}`
 dialog.querySelector('#swap').onclick=()=>signInForm(login?'signup':'signin')
 if(login)dialog.querySelector('#upgrade').onclick=()=>signInForm('upgrade')
 const form=dialog.querySelector('form'),note=form.querySelector('p');form.elements.username.value=session?.username||''
 form.onsubmit=async e=>{
  e.preventDefault()
  const data=new FormData(form),username=data.get('username').toLowerCase(),password=data.get('password')
  if(!login&&password!==data.get('confirm')){note.textContent='Passwords do not match.';return}
  const legacy=upgrade?(session?.key||data.get('old')?.trim()):null
  const carryGuest=!session && data.has('importGuest')
  const progress=readState()
  const buttons=dialog.querySelectorAll('button');buttons.forEach(b=>b.disabled=true)
  note.textContent='Connecting…'
  try{
   const proof=await passwordProof(username,password)
   await queued
   const remote=await request('login',{username,proof,mode,visitor},legacy)
   const local=crypto.randomUUID(),next={local,username,name:remote.name,created:remote.created,accountRef:remote.accountRef}
   const sameStudent=session?.accountRef && session.accountRef===remote.accountRef
   const carry=carryGuest||sameStudent||(session?.key && session.key===legacy)
   localStorage.setItem('fiscaily.user.'+local,JSON.stringify(merge(remote.progress,carry?progress:{})))
   localStorage.setItem(sessionKey,JSON.stringify(next))
   if(session?.local) localStorage.removeItem(storageKey())
   session=next
   const preferences=remote.preferences||{theme:document.documentElement.dataset.choice,motion:document.documentElement.dataset.motion!=='off'}
   saveAppearance(preferences)
   if(!remote.preferences)await setAppearance(preferences.theme,preferences.motion).catch(()=>{})
   onSync(true);dialog.close();synchronize()
  }catch(err){note.textContent=err.message}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
}
function profile(){
 dialog.innerHTML=`<button class="close" aria-label="Close">×</button><h2></h2><p id="syncNote"></p>
 ${session.key?'<p>Replace your private key with a username and password without losing your progress.</p><button class="btn primary" id="convert">Set up a password</button>':'<button class="small-link" id="again">Sign in again</button>'}
 <div class="result-actions"><button class="btn secondary" id="sync">Sync now</button><button class="small-link" id="logout">Sign out</button></div><p role="status"></p>`
 dialog.querySelector('h2').textContent=session.username?'@'+session.username:session.name
 if(session.key)dialog.querySelector('#convert').onclick=()=>signInForm('upgrade')
 else dialog.querySelector('#again').onclick=()=>signInForm()
 dialog.querySelector('#sync').onclick=synchronize
 dialog.querySelector('#logout').onclick=async()=>{
   await synchronize()
   if(account.classList.contains('pending')&&!confirm('Sign out and discard unsynced changes?'))return
   try{await request('logout',{})}catch{dialog.querySelector('[role=status]').textContent='Connect to the internet to finish signing out.';return}
   localStorage.removeItem(storageKey());localStorage.removeItem(sessionKey)
   localStorage.removeItem(prefKey()); session=null;window.dispatchEvent(new Event('apply-preferences'));status('Guest');dialog.close();onSync(true)
 }
 status(account.title)
}
export const accountInfo=()=>({username:session?.username,created:session?.created,legacy:!!session?.key});
export const displayName=()=>session?.username || session?.name || '';
export function setupAccount(refresh) {
  account=document.querySelector('#account');
  onSync=refresh;
  status(session?'Connecting…':'Guest');
  account.onclick=()=>{
    session ? profile() : signInForm();
    dialog.showModal();
  };
  dialog.onclick=e=>{if(e.target.closest('.close'))dialog.close();};
  dialog.onclose=()=>dialog.replaceChildren();
  window.addEventListener('storage',e=>{if(e.key===sessionKey || !e.key) location.reload();});
  window.addEventListener('online',synchronize);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)synchronize();});
  synchronize();
}

let preferenceVersion=0,saving=false
const prefKey=()=>'fiscaily.appearance.'+(session?.local||'guest')
function saveAppearance(p) {
 const value=JSON.stringify({theme:p.theme,motion:!!p.motion})
 if(localStorage.getItem(prefKey())!==value)localStorage.setItem(prefKey(),value)
 window.dispatchEvent(new Event('apply-preferences'))
}
export async function setAppearance(theme,motion){
 const owner=session
 if(saving)throw Error('Wait for the previous change to save.')
 saving=true
 preferenceVersion++
 try{
  if(owner?.username)await request('settings',{owner:owner.username,action:'appearance',theme,motion})
  if(owner===session)saveAppearance({theme,motion})
 }finally{saving=false;preferenceVersion++}
}
export async function editAccount(action,fields){
 const owner=session
 if(!owner?.username)throw Error('Sign in again.')
 const username=fields.username?.toLowerCase()||owner.username
 const payload={action,owner:owner.username,username}
 if(action!=='available'){
  payload.proof=await passwordProof(owner.username,fields.current)
  if(action!=='revoke')payload.nextProof=await passwordProof(username,fields.password||fields.current)
  await queued
 }
 if(owner!==session)throw Error('Account changed. Try again.')
 const result=await request('settings',payload)
 if(owner===session && result.username){
  session={...owner,username:result.username,name:result.username}
  localStorage.setItem(sessionKey,JSON.stringify(session))
  status('Synced')
  synchronize()
 }
 return result
}
