import {accountInfo,setAppearance,editAccount} from './account.js?v=web9'
import {icon} from './ui.js?v=web9'

const themes=[['mint','Mint','Light'],['graphite','Graphite 2.0','Dark'],['system','System','Match device']]
function choice([key,title,detail]){
 return `<button class="theme-choice" type="button" data-choice="${key}" aria-pressed="false">
  <span class="sample ${key}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
  <b>${title}</b><small>${detail}</small>${icon('check')}</button>`
}
function form(action,title,fields,submit,copy){
 return `<details class="edit"><summary>${title}${icon('right')}</summary>
  <form data-edit="${action}"><p>${copy}</p>${fields}
  <label>Current password<input required name="current" type="password" autocomplete="current-password" maxlength="128"></label>
  <button class="btn primary">${submit}</button><small role="status"></small></form></details>`
}
const root=document.documentElement
function syncDisplay(){
 document.querySelectorAll('.theme-choice').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.choice===root.dataset.choice)))
 const toggle=document.querySelector('#motion')
 if(toggle)toggle.checked=root.dataset.motion!=='off'
}
function showDate(){
 const el=document.querySelector('#joined'), date=accountInfo().created
 if(el&&date)el.textContent='Member since '+new Date(date).toLocaleDateString('en-US',{month:'long',year:'numeric',day:'numeric'})
}
window.addEventListener('appearance',syncDisplay)
window.addEventListener('account-date',showDate)

export function showSettings(main){
 const info=accountInfo()
 main.innerHTML=`<header><div><h1 tabindex="-1">Settings</h1><p>Manage your appearance and account.</p></div></header>
 <div class="preferences">
 <section class="panel"><h2>Appearance</h2>
 <div class="choices">${themes.map(choice).join('')}</div>
 <label class="motion-row"><span><b>Animations</b><small>Reduced motion on your device always takes priority.</small></span><input type="checkbox" role="switch" id="motion" aria-label="Animations"></label>
 <small id="pref-status" role="status">${info.username?'Changes sync to your account.':'Changes are saved on this device.'}</small></section>
 <section class="panel"><h2>Profile</h2>
 ${info.username?`<div class="identity"><strong></strong><small id="joined"></small></div>
 ${form('rename','Change username','<label>New username<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="3" maxlength="24" pattern="[a-zA-Z0-9_]{3,24}"></label><small id="availability" role="status"></small>','Save username','Use 3–24 letters, numbers or underscores. Your progress stays with you. Other devices will be signed out.')}
 </section><section class="panel"><h2>Security</h2>
 ${form('password','Change password','<label>New password<input required type="password" name="password" autocomplete="new-password" minlength="12" maxlength="128"></label><label>Confirm new password<input required type="password" name="confirm" autocomplete="new-password" maxlength="128"></label>','Update password','Use at least 12 characters. Other devices will be signed out.')}
 ${form('revoke','Sign out other devices','','Sign out other devices','This session will stay active.')}`:
 `<p>${info.legacy?'Set up a password to manage your account.':'Sign in to change your username, manage your password and sync your theme.'}</p>`}
 <button class="btn secondary" id="manage">${info.username||info.legacy?'Manage sign-in':'Sign in or create account'}</button>
 </section></div>`
 const get=s=>main.querySelector(s)
 get('#manage').onclick=()=>document.querySelector('#account').click()
 if(info.username)get('.identity strong').textContent='@'+info.username
 syncDisplay();showDate()
 const controls=main.querySelectorAll('.theme-choice,#motion'),note=get('#pref-status')
 async function save(theme){
  controls.forEach(el=>el.disabled=true)
  note.textContent='Saving…'
  try{
   await setAppearance(theme,get('#motion').checked)
   note.textContent=info.username?'Saved to your account.':'Saved on this device.'
  }catch(err){syncDisplay();note.textContent=err.message}
  finally{controls.forEach(el=>el.disabled=false)}
 }
 controls.forEach(el=>{
  if(el.id==='motion')el.onchange=()=>save(root.dataset.choice)
  else el.onclick=()=>save(el.dataset.choice)
 })
 if(!info.username)return
 const input=get('[name=username]'),availability=get('#availability')
 let timer,version=0
 input.oninput=()=>{
  const n=++version
  clearTimeout(timer)
  availability.textContent=''
  if(!input.validity.valid)return
  if(input.value.toLowerCase()===accountInfo().username){availability.textContent='This is your current username.';return}
  timer=setTimeout(async()=>{
   try{
    const r=await editAccount('available',{username:input.value})
    if(n===version)availability.textContent=r.available?'Available':'Already taken'
   }catch(err){if(n===version)availability.textContent=err.message}
  },450)
 }
 main.querySelectorAll('form[data-edit]').forEach(f=>{
  f.onsubmit=async e=>{
   e.preventDefault()
   const fields=Object.fromEntries(new FormData(f)),note=f.querySelector('button + small')
   if(fields.password!==fields.confirm){note.textContent='Passwords do not match.';return}
   const buttons=main.querySelectorAll('.edit button')
   buttons.forEach(b=>b.disabled=true)
   note.textContent='Saving…'
   try{
    const r=await editAccount(f.dataset.edit,fields)
    if(!f.isConnected)return
    if(r.username)get('.identity strong').textContent='@'+r.username
    f.reset()
    if(f.dataset.edit==='rename'){version++;availability.textContent=''}
    note.textContent={rename:'Username updated.',password:'Password updated.',revoke:'Other sessions signed out.'}[f.dataset.edit]
   }catch(err){note.textContent=err.message}
   finally{buttons.forEach(b=>b.disabled=false)}
  }
 })
}
