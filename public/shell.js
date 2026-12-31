import { icon } from './ui.js?v=web9';
import { search, todayKey } from './dashboard.js?v=web9';

const nav=document.querySelector('#sidebar');
const shade=document.querySelector('#shade');
const frame=document.querySelector('#frame');
const phone=document.querySelector('#phone');
const modal=document.querySelector('#searchbox');
const mobile=matchMedia('(max-width:810px)');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const mark=`<a href="#home" class="brand" aria-label="Fiscaily home"><img src="./assets/fiscaily.svg" width="24" height="28" alt=""><span>Fiscaily</span></a>`;
const compactKey='fiscaily.sidebar';
let timer,resizeTimer;

export function toast(message) {
  const el=document.querySelector('#toast');
  el.textContent=message;
  el.classList.add('on');
  clearTimeout(timer);
  timer=setTimeout(()=>el.classList.remove('on'),1800);
}

export function enter(element,distance=12) {
  if((document.documentElement.dataset.motion==='off'||reduce.matches)||!element?.animate)return;
  element.animate([
    {opacity:.18,transform:'translateY('+distance+'px)'},
    {opacity:1,transform:'none'}
  ],{duration:280,easing:'cubic-bezier(.16,.8,.28,1)'});
}

// Keep navigation and the glass backdrop stationary across route changes.
let currentTransition;
export function transition(update,direction) {
  currentTransition?.skipTransition();
  if((document.documentElement.dataset.motion==='off'||reduce.matches) || !document.startViewTransition || document.visibilityState!=='visible') {
    update();
    if(!(document.documentElement.dataset.motion==='off'||reduce.matches)) enter(document.querySelector('main'));
    return;
  }
  document.documentElement.dataset.direction=direction<0?'back':'next';
  const t=document.startViewTransition(update);
  currentTransition=t;
  t.ready.catch(()=>{}); // Rapid navigation can skip an intermediate view.
  t.finished.finally(()=>{if(currentTransition===t)currentTransition=null});
}

function menu(show,restore=true) {
  const wasOpen=document.body.classList.contains('open');
  document.body.classList.toggle('open',show);
  shade.hidden=!show;
  frame.inert=show;
  nav.inert=mobile.matches&&!show;
  phone.querySelector('button').setAttribute('aria-expanded',String(show));
  if(show) nav.querySelector('[aria-current]')?.focus();
  else if(wasOpen&&restore) phone.querySelector('button').focus();
}

function compact(enabled) {
  document.body.classList.toggle('compact',enabled);
  const button=nav.querySelector('[data-toggle]');
  button.setAttribute('aria-expanded',String(!enabled||mobile.matches));
  button.title=mobile.matches?'Close menu':enabled?'Expand sidebar':'Collapse sidebar';
  button.setAttribute('aria-label',button.title);
}

export function shell(today) {
  const link=(to,label,symbol)=>`<a class="navitem" href="#${to}" data-nav="${to}" aria-label="${label}" title="${label}">${icon(symbol)}<span>${label}</span>${to==='bookmarks'?'<em hidden></em>':to==='skills'?'<i class="live" hidden></i>':''}</a>`;
  nav.innerHTML=`<div class="brandrow">${mark}<button class="ibt" data-toggle aria-controls="sidebar">${icon('panel')}</button></div>
    <button class="navitem search" aria-label="Search" title="Search" aria-keyshortcuts="Control+k Meta+k">${icon('search')}<span>Search</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K'}</kbd></button>
    <div class="navlabel">Workspace</div>
    ${link('home','Dashboard','home')}${link('skills','Daily challenge','skill')}${link('tree','Skill tree','tree')}
    <div class="navlabel">Library</div>
    ${link('review','Review','undo')}${link('archive','Archive','archive')}${link('bookmarks','Bookmarks','bookmark')}${link('glossary','Glossary','readings')}
    <div class="filler"></div>
    ${link('settings','Settings','gear')}
    <button class="who guest" id="account"><strong></strong><span><b>Sign in</b><small>Guest profile</small></span>${icon('more')}</button>`;
  phone.innerHTML=mark+`<button aria-label="Open menu" class="ibt" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button>`;
  let isCompact=false;
  try {isCompact=localStorage.getItem(compactKey)==='1'}catch{}
  compact(isCompact); menu(false);
  nav.querySelector('[data-toggle]').onclick=()=>{
    if(mobile.matches) return menu(false);
    document.body.classList.add('resizing');
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>document.body.classList.remove('resizing'),390);
    compact(isCompact=!isCompact);
    try {localStorage.setItem(compactKey,isCompact?'1':'0')}catch{}
  };
  mobile.onchange=()=>{menu(false,false);compact(isCompact)};
  phone.querySelector('button').onclick=()=>menu(true);
  shade.onclick=()=>menu(false);
  const openSearch=()=>{
    if(document.querySelector('dialog[open]'))return;
    menu(false); search(modal,today());
  };
  nav.querySelector('.search').onclick=openSearch;
  nav.addEventListener('click',e=>{
    if(e.target.closest('a')) menu(false);
    if(e.target.closest('#account')) menu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')menu(false);
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();openSearch();
    }
    if(e.key==='Tab'&&document.body.classList.contains('open')){
      const links=nav.querySelectorAll('button,a');
      const first=links[0],last=links[links.length-1];
      if(document.activeElement===(e.shiftKey?first:last)){e.preventDefault();(e.shiftKey?last:first).focus()}
    }
  });
  document.addEventListener('click',e=>{
    if(e.target.tagName!=='DIALOG')return;
    const r=e.target.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
  });
}
export function badges(today,state) {
  const el=nav.querySelector('em');
  const count=Object.values(state).filter(e=>e.saved).length;
  el.textContent=count;el.hidden=!count;
  nav.querySelector('.live').hidden=Boolean(state[todayKey(today)]?.done);
}
export function selectNav(tab) {
  const target=nav.querySelector('[data-nav="'+tab+'"]');
  const old=nav.querySelector('[aria-current]');
  if(target===old)return;
  old?.removeAttribute('aria-current');
  target.setAttribute('aria-current','page');
  if(!old||mobile.matches||(document.documentElement.dataset.motion==='off'||reduce.matches)||!target.animate||!('pseudoElement' in KeyframeEffect.prototype))return;
  const glide=target.animate([{transform:'translateY('+(old.offsetTop-target.offsetTop)+'px)'},{transform:'none'}],
    {duration:290,pseudoElement:'::before',easing:'cubic-bezier(.19,.81,.26,1)'});
  if(!glide.effect?.pseudoElement) glide.cancel();
}
