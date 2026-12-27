import {icon} from './ui.js?v=d6';
import {dayLabel,challengeNumber,lessonFor,topicIcons} from './data.js?v=d6';
import {progress,topics,branches} from './course.js?v=d6';
import {practiceCases,caseFor,launchDay} from './cases.js?v=d6';

const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const monthDay=day=>dayLabel(day,{month:'short',day:'numeric'});
const shortDate=day=>dayLabel(day,{weekday:'short',month:'short',day:'numeric',year:'numeric'});
export const todayKey=today=>today<launchDay ? String(today) : 'c'+today;
export function numberExercise(day) {
  const l=lessonFor(day);
  return {key:String(day),day,title:l.title,icon:topicIcons[l.topic]||'skill',kind:l.topic,concept:l.method,mins:2};
}
export function catalogue(today) {
  const all=[];
  for(let day=today;day>=0;day--) {
    if(day>=launchDay) all.push(caseFor('c'+day));
    all.push(numberExercise(day));
  }
  return [...all,...practiceCases];
}
function target(item) {
  if(!item.key.startsWith('c')) return '#skill/'+item.day;
  return '#challenge/'+(item.id||item.key);
}
export function bookmark(key,state) {
  const saved=Boolean(state[key]?.saved);
  const label=saved?'Remove bookmark':'Bookmark challenge';
  return `<button class="ibt save ${saved?'kept':''}" type="button" data-save="${key}" aria-pressed="${saved}" aria-label="${label}" title="${label}">${icon('bookmark')}</button>`;
}
function rows(items,state) {
  return items.map(item=>{
    const entry=state[item.key];
    const date=item.day!=null?' · '+monthDay(item.day):'';
    const badge=entry?.done?icon('check')+' Done':entry?.play?'Resume':'';
    return `<div class="row"><a href="${target(item)}"><i class="tile">${icon(item.icon)}</i>
      <div><b>${item.title}</b><small>${item.kind}${date}${item.level?" · "+item.level:""} · ${item.mins} min</small></div>
      ${badge?`<span class="done">${badge}</span>`:''}</a>${bookmark(item.key,state)}</div>`;
  }).join('');
}
function week(today,activity,streak,best) {
  const monday=today-(today+4)%7;
  const week=Array.from({length:7},(_,i)=>activity.get(monday+i)?.some(v=>v.done));
  const count=week.filter(Boolean).length, practiced=week[today-monday];
  const copy=practiced?'Practice complete for today':streak?'Practice today to reach '+(streak+1)+' days.':'Solve a challenge to start your streak.';
  return `<section class="panel weekpad"><div class="topline"><h3>${icon('flame')}Practice streak</h3><small>${monthDay(monday)} – ${dayLabel(monday+6,{month:'numeric'})===dayLabel(monday,{month:'numeric'})?dayLabel(monday+6,{day:'numeric'}):monthDay(monday+6)}</small></div>
  <div class="streak"><div><div class="num" title="Best streak · ${best}">${streak} <span>${streak===1?'day':'days'}</span></div><small>${copy}</small></div>
  <div class="ring" role="img" aria-label="${count} of 7 days this week" style="--pct:${count*100/7}%"><span>${count}<small>/7</small></span></div></div>
  <div class="weekdays2">${week.map((hit,i)=>`<div title="${monthDay(monday+i)}" class="${hit?'hit':''} ${monday+i===today?'now':''}"><span>${'MTWTFSS'[i]}</span><div>${hit?icon('check'):monday+i===today?'<i class="live"></i>':''}</div></div>`).join('')}</div></section>`;
}
function point(i,r) {return [Math.sin(i*Math.PI/3)*r,-Math.cos(i*Math.PI/3)*r]}
function polygon(values) {return values.map((r,i)=>point(i,r).join(',')).join(' ')}
function radar(scores) {
  return `<section class="panel knowledge"><div class="topline"><h3>${icon('rad')}Knowledge radar</h3><a class="link" href="#tree">Skill tree</a></div>
  <svg class="webview" viewBox="-184 -126 368 252" role="group" aria-label="Skills by branch">
  <defs><linearGradient id="radfill" x2=".5" y2="1"><stop stop-color="#c8ffa4" stop-opacity=".58"/><stop offset="1" stop-color="#6fea9c" stop-opacity=".19"/></linearGradient></defs>
  ${[22,44,66,88].map(r=>`<polygon points="${polygon(scores.map(()=>r))}" class="mesh"/>`).join('')}
  ${scores.map((v,i)=>`<path d="M0 0 L${point(i,88)}" class="mesh"/>`).join('')}
  <polygon class="blob" points="${polygon(scores.map(v=>22*v))}" fill="url(#radfill)" stroke="#bcfaa8" stroke-width="1.9"/>
  ${branches.map((name,i)=>{
    const [x,y]=point(i,101),[a,b]=point(i,22*scores[i]);
    return `<circle cx="${a}" cy="${b}" r="3.5" fill="#d1ffc1"/><a href="#tree/${1+i*4}" data-branch="${i}" aria-label="${name}, ${scores[i]} of 4"><text x="${x}" y="${y+(i===0?-7:i===3?6:0)}" text-anchor="${x>1?'start':x<-1?'end':'middle'}">${name}<tspan x="${x}" dy="14">${scores[i]}/4</tspan></text></a>`;
  }).join('')}</svg></section>`;
}
function heat(complete,solved) {
  const accuracy=solved.length?Math.round(100*solved.filter(v=>v.tries===1).length/solved.length)+'%':'—';
  return `<section class="panel practice"><div class="topline"><h3>${icon('pulse')}Practice activity</h3><select aria-label="Activity period" id="period"><option value="16">16 weeks</option><option value="12">12 weeks</option><option value="8">8 weeks</option></select></div>
  <div id="activity"></div>
  <div class="mini"><span><strong>${solved.length}</strong>Challenges solved</span><span><strong>${accuracy}</strong>First try</span><span><strong>${complete.size}<small>/${topics.length}</small></strong>Skills completed</span></div></section>`;
}
function plot(main,today,activity,weeks) {
  const start=today+6-(today+4)%7-weeks*7+1;
  let last='';
  const months=list(weeks,j=>{
    const m=dayLabel(start+j*7+3,{month:'short'}), show=m!==last && j<weeks-1;
    last=m;
    return '<span>'+(show?m:'')+'</span>';
  });
  const cells=list(weeks*7,i=>{
    const d=start+i, entries=activity.get(d)||[], count=entries.filter(v=>v.done).length;
    const level=count>1?3:count?2:entries.length?1:0;
    const label=monthDay(d)+' · '+(d>today?'Upcoming':entries.map(v=>v.title+(v.done?' ✓':' started')).join(', ')||'No practice');
    return `<button data-day="${d}" class="d${level} ${d===today?'currentday':''}" aria-label="${label}" title="${label}" ${d>today?'disabled':d===today?'aria-current="date" tabindex="0"':'tabindex="-1"'}></button>`;
  });
  main.querySelector('#activity').innerHTML=`<div class="heat" style="--w:${weeks}"><div class="months">${months}</div><div class="labels"><span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span></div><div class="dots" aria-label="Practice calendar">${cells}</div></div>
  <div class="legend"><span id="daydesc" aria-live="polite"></span>Less <i class="d0"></i><i class="d1"></i><i class="d2"></i><i class="d3"></i> More</div>`;
  const buttons=[...main.querySelectorAll('[data-day]:enabled')], info=main.querySelector('#daydesc');
  buttons.forEach((button,i)=>{
    button.onmouseenter=button.onfocus=button.onclick=()=>info.textContent=button.title;
    button.onkeydown=e=>{
      const delta={ArrowLeft:-7,ArrowRight:7,ArrowDown:1,ArrowUp:-1}[e.key];
      if(!delta) return;
      e.preventDefault();
      const next=buttons[i+delta];
      if(!next) return;
      button.tabIndex=-1; next.tabIndex=0; next.focus();
    };
  });
}
function valuationDemo() {
  const bars=[6,8,10].map(m=>`<button type="button" data-multiple="${m}" aria-pressed="${m===8}" aria-label="Use ${m} times EBITDA" style="--h:${m*10}%"><i></i><span>${m}×</span></button>`).join('');
  return `<div class="valuation-demo" role="group" aria-label="Try a valuation multiple">
    <div class="val-label">Enterprise value</div>
    <output aria-live="polite" aria-atomic="true" id="estimate">$48M</output>
    <div class="val-bars">${bars}</div>
    <div class="val-formula">$6M EBITDA <span>×</span> <b id="factor">8</b></div>
  </div>`;
}

function bindValuation(main) {
  const buttons=main.querySelectorAll('[data-multiple]');
  buttons.forEach(btn=>btn.onclick=()=>{
    if(btn.getAttribute('aria-pressed')==='true') return;
    const multiple=Number(btn.dataset.multiple);
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    const result=main.querySelector('#estimate');
    main.querySelector('#factor').textContent=multiple;
    result.textContent='$'+6*multiple+'M';
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      result.animate([{opacity:.45,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
  });
}

export function showDashboard(main,today,state,name) {
  const {activity,complete,scores}=progress(state);
  const solved=Object.values(state).filter(v=>v.done);
  const days=[...activity.keys()].filter(d=>d<=today&&activity.get(d).some(v=>v.done)).sort((a,b)=>a-b);
  let streak=0,best=0,previous;
  for(const d of days) {
    streak=d===previous+1?streak+1:1;
    best=Math.max(best,streak); previous=d;
  }
  if(previous<today-1) streak=0;
  const key=todayKey(today), item=caseFor(key)||numberExercise(today);
  const action=state[key]?.done?'Review challenge':state[key]?.play?'Resume challenge':'Start challenge';
  const more=[...practiceCases.slice(8,10)];
  if(today>launchDay) more.unshift(caseFor('c'+(today-1)));

  main.innerHTML=`<header><div><h1 tabindex="-1"><b id="greeting"></b><span>.</span></h1><p>${name?'One finance skill a day.':'Practice with a short, hands-on challenge.'}</p></div><div class="date">${icon('calendar')}${shortDate(today)}</div></header>
    <div class="dashgrid"><section class="panel hero ${item.valuation?'valuation':'general'}">
    ${item.valuation?valuationDemo():previewArt(item)}
    <div class="eyebrow"><i class="live"></i> Daily challenge <span> / </span> #${challengeNumber(today)}</div>
    <h2>${item.valuation?'What’s a <br>company worth?':item.title}</h2>
    <div class="meta">${item.kind} <i></i> ${item.level||"Practice"} <i></i> ${icon('clock')} ${item.mins} min</div>
    <div class="heroactions"><a class="btn primary" href="#skills">${action}</a>${bookmark(key,state)}</div></section>
    ${week(today,activity,streak,best)}${heat(complete,solved)}${radar(scores)}</div>
    <section id="formats" class="more formats"><div class="topline"><h2>Try a format</h2><a class="link" href="#review">Review mistakes</a></div>
      <div class="format-grid">${practiceCases.slice(0,8).map(x=>`<a href="${target(x)}" class="panel format-link"><span>${icon(x.icon)} ${x.kind} ${state[x.key]?.done?icon('check'):''}</span><b>${x.title}</b><small>${x.level} · ${x.mins} min</small></a>`).join('')}</div></section>
    <section class="more"><div class="topline"><h2>More challenges</h2><a class="link" href="#archive">View all</a></div><div class="panel collection">${rows(more,state)}</div></section>
    <div class="aboutline"><div><strong>About Fiscaily</strong><p>Built by a finance student, Fiscaily helps you practice a decision in a few minutes. Try a daily case, check the reasoning, or follow a branch of the skill tree. Sign in to sync your work across devices.</p></div><span>Next challenge in <b id="countdown"></b> · Midnight ET</span></div>`;
  main.querySelector('#greeting').textContent=name?'Welcome back, '+name:'One finance skill a day';
  if(item.valuation) bindValuation(main);
  const select=main.querySelector('#period');
  select.onchange=()=>plot(main,today,activity,Number(select.value));
  select.onchange();
}
export function shelf(main,book,today,state) {
  const items=catalogue(today).filter(i=>!book||state[i.key]?.saved);
  if(book) items.sort((a,b)=>(state[b.key].marked||0)-(state[a.key].marked||0));
  main.innerHTML=`<header><div><h1 tabindex="-1">${book?'Bookmarks':'Archive'}</h1><p>${book?'Your saved challenges and exercises.':'Revisit daily challenges or work through a practice case.'}</p></div></header>
  <input class="filter" id="filter" type="search" placeholder="Search challenges" aria-label="Search challenges"><div id="sets"></div>`;
  const filter=main.querySelector('#filter');
  function show() {
    const q=filter.value.trim().toLowerCase();
    const sub=items.filter(c=>(!book||state[c.key]?.saved)&&[c.title,c.kind,c.concept,c.level,c.day!=null?shortDate(c.day):''].join(' ').toLowerCase().includes(q));
    const section=(title,data)=>data.length?`<h3 class="shelfhead">${title}</h3><section class="panel collection">${rows(data,state)}</section>`:'';
    main.querySelector('#sets').innerHTML=book?section('Saved',sub):section('Daily challenges',sub.filter(c=>c.day!=null&&c.key.startsWith('c')))+section('Practice cases',sub.filter(c=>c.day==null))+section('Number practice',sub.filter(c=>!c.key.startsWith('c')));
    if(!sub.length) main.querySelector('#sets').innerHTML='<div class="empty">'+(q?'No matches. Try another search.':'Use the bookmark on a challenge to save it here. <a class="small-link" href="#archive">Browse challenges</a>')+'</div>';
  }
  filter.oninput=show;
  show();
}
export function search(dialog,today) {
  const all=[...catalogue(today).map(c=>[c.title,c.kind+(c.day!=null?' · '+monthDay(c.day):''),target(c),c.concept]),...topics.map(([name,def],i)=>[name,'Skill tree','#tree/'+i,def])];
  dialog.innerHTML=`<div class="topline"><h2 id="searchtitle">Search Fiscaily</h2><button class="ibt" aria-label="Close">${icon('close')}</button></div>
    <input type="search" class="filter" id="find" placeholder="Try “cash flow” or “market cap”" aria-label="Search Fiscaily"><div id="matches"></div>`;
  const input=dialog.querySelector('input'), results=dialog.querySelector('#matches');
  input.oninput=()=>{
    const q=input.value.trim().toLowerCase();
    const found=q?all.filter(entry=>entry.join(' ').toLowerCase().includes(q)).sort((a,b)=>Number(b[0].toLowerCase().includes(q))-Number(a[0].toLowerCase().includes(q))):[all[0],...all.filter(i=>i[2].startsWith('#challenge/')&&!/\/c\d+/.test(i[2])&&i!==all[0]).slice(0,4)];
    results.innerHTML=found.map(([name,type,path])=>`<a href="${path}"><span>${name}<small>${type}</small></span>${icon('right')}</a>`).join('')||'<p>No results found.</p>';
    results.scrollTop=0;
  };
  dialog.onclick=e=>{if(e.target.closest('a,button'))dialog.close()};
  input.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='Enter'){e.preventDefault();const hit=results.querySelector('a');if(e.key==='Enter')hit?.click();else hit?.focus();}
  };
  input.oninput(); dialog.showModal(); input.focus();
}


function previewArt(item){
 const step=item.steps?.[0];
 if(!step?.type)return '<div class="visual" aria-hidden="true"><img alt="" src="./assets/workbook.svg"></div>';
 const shape=(x,y,w,h,fill='#ffffff12',r=7)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const line=(d,color='#bcf4a6',width=4)=>`<path d="${d}" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}"/>`;
 const mint='#c2f6af',blue='#b9d4fc',fog='#90959f',peach='#f8c9a6';
 const shapes={
  g:()=>[60,90,120].map(y=>line('M29 '+y+'h152','#ffffff24',1)).join('')+
    line('M'+step.values.map((v,i)=>(31+i*29)+','+(131-v*80/Math.max(...step.values))).join(' L'))+
    step.values.map((v,i)=>shape(27+29*i,127-v*80/Math.max(...step.values),8,8,mint,4)).join(''),
  d:()=>line('M54 89H88V59H139M88 89V119H139',fog,3)+shape(28,70,40,40,mint,12)+line('M40 89h16m-6-6 6 6-6 6','#203224',3)+shape(124,44,55,30,blue)+shape(124,104,55,30,peach)+line('M138 59h27M138 119h27','#20232b',3),
  s:()=>shape(29,49,70,38,mint)+shape(111,49,70,38)+shape(29,96,70,38)+shape(111,96,70,38,blue)+line('M82 110l-18-13 22-6-5 8 12 12-5 5-12-12Z','#f8fafc',2),
  l:()=>[60,91,122].map((y,i)=>shape(28,y,154,6)+shape(28,y,[55,115,83][i],6,[mint,blue,peach][i])+shape([74,134,102][i],y-6,18,18,'#eef1f4',9)).join(''),
  m:()=>line('M32 104l30-21 27 11 30-42 25 19 31-28m-19 1 19-1-1 19',blue)+line('M32 119l32-14 30 16 26-22 54 31m-4-17 4 17-17 1',peach),
  a:()=>[46,72,98,124].map((y,i)=>shape(28,y,73-i*6,9,fog,4)+shape(132,y,45,9,i===1?peach:mint,4)).join('')+line('M23 65h159v24H23z',peach,1.5),
  f:()=>shape(25,48,75,80)+shape(110,48,75,80)+line('M47 74l30 30m0-30-30 30',peach,7)+line('M128 89l13 14 25-29',mint,7),
  c:()=>shape(25,48,75,40)+shape(110,48,75,40)+shape(25,95,75,40)+shape(110,95,75,40)+line('M51 68h22M62 57v22M136 68h22M54 107l16 16m0-16-16 16M136 115h22',mint)+shape(144,102,6,6,mint)+shape(144,122,6,6,mint)
 };
 return `<div class="visual" aria-hidden="true"><svg class="daily-preview" viewBox="0 0 210 160">
 <defs><linearGradient id="slate" x2="1" y2="1"><stop stop-color="#41454d"/><stop offset="1" stop-color="#1b1d23"/></linearGradient></defs>
 <rect x="3" y="3" width="204" height="154" rx="20" fill="url(#slate)" stroke="#ffffff40"/>
 ${shape(24,21,8,8,mint)}${shape(38,21,8,8,fog)}${shape(52,21,8,8,fog)}
 ${shapes[step.type]()}</svg></div>`;
}

