// Resolve before first paint. Keep guest and account caches separate.
(() => {
 const root=document.documentElement, system=matchMedia('(prefers-color-scheme: light)')
 function apply(){
  let p={}
  try{
   const user=JSON.parse(localStorage.getItem('fiscaily.session'))
   p=JSON.parse(localStorage.getItem('fiscaily.appearance.'+(user?.local||'guest')))||{}
  }catch{}
  const theme=p.theme||'system'
  root.dataset.choice=theme
  root.dataset.theme=theme==='system'?(system.matches?'mint':'graphite'):theme
  root.dataset.motion=p.motion===false?'off':'on'
  document.querySelector('meta[name=theme-color]').content=root.dataset.theme==='mint'?'#d2ebda':'#101114'
  window.dispatchEvent(new Event('appearance'))
 }
 system.addEventListener('change',apply)
 window.addEventListener('storage',e=>{if(e.key?.startsWith('fiscaily.appearance.'))apply()})
 window.addEventListener('apply-preferences',apply)
 apply()
})()
