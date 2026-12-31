import {icon} from './ui.js?v=web9';
import {parents,routes} from './curriculum.js?v=web9';

// Art-directed world coordinates. Keep IDs stable as the canopy grows.
const clusters=[
 [[692,308],[652,218],[712,134],[595,83],[816,261],[880,164],[544,187],[454,86]],
 [[924,377],[1052,282],[1156,172],[1345,120],[1038,395],[1202,360],[1218,257],[1352,303]],
 [[876,503],[1048,578],[1178,501],[1356,456],[970,694],[1118,754],[1227,636],[1350,709]],
 [[685,546],[622,630],[670,731],[521,766],[808,614],[835,766],[470,591],[405,696]],
 [[529,485],[382,536],[207,508],[84,590],[513,392],[379,400],[300,652],[194,750]],
 [[552,310],[365,252],[249,183],[124,258],[350,128],[235,67],[225,337],[84,385]]
];
const labels=[[765,42],[1240,52],[1263,791],[662,822],[128,684],[120,144]];
const portraitLabels=[[864,906],[787,1539],[203,1539],[113,858],[165,126],[822,124]];
const points=[[720,424]];
routes.forEach((ids,b)=>ids.forEach((n,j)=>points[n]=clusters[b][j]));
const marks=['cash','layers','chart','pricing','bar','comparison'];
let camera, recent;
export function earned(n){ recent=n; }
function curve(n){
 const [x,y]=points[parents[n]], [u,v]=points[n];
 const dx=(u-x)*.42,dy=(v-y)*.42;
 const bend=(n%2?1:-1)*.48;
 return 'M'+x+' '+y+' C'+[x+dx-dy*bend,y+dy+dx*bend,u-dx+dy*bend,v-dy-dx*bend,u,v].join(' ');
}
const xy=([x,y])=>'left:'+x+'px;top:'+y+'px';
export function webMarkup(branches,topics,complete,needed,state){
 const hot=recent;
 const available=n=>!complete.has(n)&&needed(n,complete)===null;
 const next=topics.findIndex((_,i)=>available(i)&&state['s'+i]?.play);
 const pick=next<0?topics.findIndex((_,i)=>available(i)):next;
 function node(n,b,j){
  const title=topics[n][0],done=complete.has(n),locked=!done&&!available(n);
  const badge=done?'complete':locked?'locked':state['s'+n]?.play?'in progress':'available';
  const mark=n===0?'<svg class="hub" viewBox="0 0 64 74" aria-hidden="true"><path fill="currentColor" d="M0 74V20Q0 0 23 0H55a9 9 0 0 1 0 18H18Q2 18 2 25Q2 31 15 31H52a9 9 0 0 1 0 18H28v25L14 66Z"/></svg>':icon(done?'check':locked&&j!==0?'lock':[marks[b],'readings','chart','target','layers','cash','bar','pricing'][j]);
  return `<a class="seed ${!n?'origin':''} ${done?'passed':locked?'sealed':'open'} ${pick===n?'suggested':''} ${hot===n||hot===parents[n]?'fresh':''}" data-id="${n}" style="${xy(points[n])}" aria-label="${n?branches[b]+', ':''}${title}, ${badge}" href="#tree/${n}">${mark}<span>${title}</span></a>`;
 }
 const paths=routes.map((ids,b)=>`<g data-group="${b}">${ids.map(n=>{
   const lit=complete.has(parents[n])||parents[n]===0;
   const d=curve(n);
   return `<a href="#tree/${n}" tabindex="-1" aria-label="Open ${topics[n][0]}"><path class="wire ${lit?'lit':''}" d="${d}"/>${lit?'<path class="spark" style="animation-delay:-'+n%6+'s" pathLength="100" d="'+d+'"/>':''}<path class="hit" d="${d}"/></a>`;
 }).join('')}</g>`).join('');
 return `<div class="web-head"><div><h1 tabindex="-1">Skill tree<span>.</span></h1><p>${pick===0?'Start with profit basics, then explore six branches.':'Choose a path or pick up where you left off.'}</p></div>
 <div class="web-count">${complete.size} / ${topics.length} skills${pick>=0?`<a class="btn primary" href="#tree/${pick}">${pick?'Continue':'Start here'} ${icon('arrow')}</a>`:''}</div></div>
 <section class="panel canopy" aria-label="Skill map">
 <div class="web-tools"><button data-zoom="-1" aria-label="Zoom out">−</button><button data-zoom="0" aria-label="Fit map">Fit</button><button data-zoom="1" aria-label="Zoom in">+</button></div>
 <div class="panbox"><div class="world">
 <svg class="lines" viewBox="0 0 1440 860">${paths}</svg>
 ${node(0)}${routes.map((ids,b)=>{
  const first=ids.find(available)??ids.find(n=>!complete.has(n))??ids[0];
  return `<a class="bough" data-group="${b}" href="#tree/${first}" style="${xy(labels[b])}">${branches[b]}</a>`+ids.map((n,j)=>node(n,b,j)).join('');
 }).join('')}</div></div>
 </section>
 <div class="web-legend"><span>${icon('check')} Complete</span><span>${icon('readings')} Available</span><span>${icon('lock')} Locked</span></div>
 <div class="branch-list">${routes.map((ids,b)=>`<a href="#tree/${ids.find(available)??ids[0]}">${icon(marks[b])}${branches[b]}<small>${ids.filter(i=>complete.has(i)).length}/8</small>${icon('right')}</a>`).join('')}</div>`;
}
const cap=(n,min,max)=>Math.max(min,Math.min(max,n));
const reduced=()=>document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
export function bindWeb(main){
 const box=main.querySelector('.panbox'),world=box.firstElementChild;
 const fingers=new Map();
 let portrait,W=1440,H=860,width,height,min,z,x,y,raf,dragged=false,vx=0,vy=0,last=0,down;
 const stop=()=>cancelAnimationFrame(raf);
 function draw(){
  const w=W*z,h=H*z;
  x=w<=width?(width-w)/2:cap(x,width-w,0);
  y=h<=height?(height-h)/2:cap(y,height-h,0);
  world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+z+')';
  world.style.setProperty('--size',cap(1/z,.55,2.04));
  world.classList.toggle('named',z>=1.17);
  world.classList.toggle('tiny',z<.76);
  camera={z,portrait,cx:(width/2-x)/z,cy:(height/2-y)/z,fit:z===min};
 }
 function position([x,y]){
  return portrait?[860-y+70,x+95]:[x,y];
 }
 function resize(){
  if(!box.isConnected)return;
  const prev=camera;
  width=box.clientWidth;height=box.clientHeight;
  if(!width||!height)return;
  portrait=width<600;
  W=portrait?1000:1440;H=portrait?1590:860;
  world.style.width=W+'px';world.style.height=H+'px';
  world.querySelector('.lines').style.transform=portrait?'matrix(0,1,-1,0,930,95)':'';
  for(const a of world.querySelectorAll('.bough,.seed')){
   const p=a.dataset.id!=null?points[+a.dataset.id]:labels[+a.dataset.group];
   a.style.cssText=xy(portrait&&a.dataset.id==null?portraitLabels[+a.dataset.group]:position(p));
  }
  min=Math.min(width/W,height/H);
  z=prev&&prev.portrait===portrait&&!prev.fit?Math.max(min,prev.z):min;
  x=width/2-(prev?.cx??720)*z;y=height/2-(prev?.cy??430)*z;
  draw();
 }
 resize();
 const ro=new ResizeObserver(resize);
 ro.observe(box);
 if(recent!=null){
  const [a,b]=position(points[recent]);
  if(z>min){x=width/2-a*z;y=height/2-b*z;draw()}
  recent=null;
 }
 function zoom(to,px=width/2,py=height/2){
  stop();
  const begin=performance.now(),start=z,dx=(px-x)/z,dy=(py-y)/z;
  to=cap(to,min,2.35);
  function frame(now){
   const t=reduced()?1:cap((now-begin)/260,0,1);
   z=t===1?to:start+(to-start)*(1-(1-t)**3);
   x=px-dx*z;y=py-dy*z;draw();
   if(t<1)raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
 }
 main.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>zoom(+b.dataset.zoom?z*1.5**Number(b.dataset.zoom):min));
 box.addEventListener('wheel',e=>{
  if(!e.deltaY||e.metaKey)return;
  if(z<=min&&e.deltaY>0&&!e.ctrlKey)return;
  e.preventDefault();
  const rect=box.getBoundingClientRect();
  zoom(z*Math.exp(-cap(e.deltaY*(e.deltaMode?0.055:.003),-.5,.5)),e.clientX-rect.left,e.clientY-rect.top);
 },{passive:false});
 const pair=()=>{
  const [a,b]=[...fingers.values()],r=box.getBoundingClientRect();
  return [(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))];
 };
 box.ondragstart=()=>false;
 box.onpointerdown=e=>{
  if(e.button!==0)return;
  stop();vx=vy=0;
  if(!fingers.size){dragged=false;down=[e.clientX,e.clientY]}
  fingers.set(e.pointerId,[e.clientX,e.clientY]);last=performance.now();
  if(fingers.size>1)dragged=true;
 };
 box.onpointermove=e=>{
  const p=fingers.get(e.pointerId);if(!p)return;
  if(!dragged&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)return;
  dragged=true;
  box.setPointerCapture(e.pointerId);
  const before=fingers.size===2&&pair();
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(before){
   const [a,b,d]=pair(),k=cap(z*d/before[2],min,2.35)/z;
   x=a-(before[0]-x)*k;y=b-(before[1]-y)*k;z*=k;
  }else{
   const dx=e.clientX-p[0],dy=e.clientY-p[1],dt=Math.max(8,performance.now()-last);
   x+=dx;y+=dy;vx=dx*16/dt;vy=dy*16/dt;
  }
  last=performance.now();draw();
 };
 function end(e){
  if(!fingers.delete(e.pointerId)||fingers.size||!dragged||reduced()||performance.now()-last>80)return;
  function drift(){
   x+=vx*=.88;y+=vy*=.88;draw();
   if(Math.hypot(vx,vy)>.3)raf=requestAnimationFrame(drift);
  }
  drift();
 }
 box.onpointerup=box.onpointercancel=end;
 box.onpointerleave=e=>{if(!box.hasPointerCapture(e.pointerId))fingers.delete(e.pointerId)};
 box.addEventListener('click',e=>{if(dragged&&e.detail)e.preventDefault()},true);
 box.onfocusin=e=>{
  if(!e.target.matches(':focus-visible'))return;
  const seed=e.target.closest('.seed,.bough');
  if(seed){stop();x=width/2-seed.offsetLeft*z;y=height/2-seed.offsetTop*z;draw();box.scrollTo(0,0)}
 };
 return ()=>{stop();ro.disconnect()};
}
