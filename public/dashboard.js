import {icon} from './ui.js?v=web9';
import {dayLabel,challengeNumber,lessonFor,topicIcons} from './data.js?v=web9';
import {progress,topics,branches} from './course.js?v=web9';
import {practiceCases,caseFor,launchDay} from './cases.js?v=web9';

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
  <polygon class="blob" points="${polygon(scores.map(v=>11*v))}" fill="url(#radfill)" stroke="#bcfaa8" stroke-width="1.9"/>
  ${branches.map((name,i)=>{
    const [x,y]=point(i,101),[a,b]=point(i,11*scores[i]);
    return `<circle cx="${a}" cy="${b}" r="3.5" fill="#d1ffc1"/><a href="#tree/${1+i*4}" data-branch="${i}" aria-label="${name}, ${scores[i]} of 8"><text x="${x}" y="${y+(i===0?-7:i===3?6:0)}" text-anchor="${x>1?'start':x<-1?'end':'middle'}">${name}<tspan x="${x}" dy="14">${scores[i]}/8</tspan></text></a>`;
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
    if(!(document.documentElement.dataset.motion==='off'||window.matchMedia('(prefers-reduced-motion: reduce)').matches))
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
    <h2>${item.valuation?'What’s a <br>company worth?':item.title.replace(/(\S+)$/, '<span>$1</span>')}</h2>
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



const bankArt=`<path d="M47 90L129 45L211 90V100H47Z" fill="#379365"/><path d="M67 86L129 53L191 86Z" fill="#e2fae7"/>
<path d="M57 100H201V109H57ZM56 177H202V187H56ZM46 187H212V198H46Z"/>
<path d="M66 109H82V177H66ZM102 109H118V177H102ZM140 109H156V177H140ZM176 109H192V177H176Z"/>
<circle cx="129" cy="74" r="7" fill="#398758"/>
`;
// Original flat illustrations share one outline, palette and coin motif.
const scenes={
 bank:bankArt,
 shop:`<path d="M60 95H198V190H60Z"/><path fill="var(--jade)" d="M61 65H197L213 98H45Z"/><path d="M89 65L78 98H111L116 65ZM147 65L148 98H181L173 65Z"/>
 <path fill="var(--jade)" d="M45 98Q61 132 78 98Q94 132 111 98Q130 132 148 98Q164 132 181 98Q197 132 213 98Z"/><path d="M79 129H126V168H79Z"/><path fill="var(--jade)" d="M144 129H181V190H144Z"/><path d="M94 150l11-11m-3 18 12-12M55 191H204"/> `,
 wallet:`<path fill="var(--jade)" d="M47 104Q45 88 59 83L166 48Q180 45 180 64V132H47Z"/><path d="M79 105l84-44 20 48Z"/><rect x="47" y="96" width="157" height="96" rx="16"/><path d="M59 111H190M59 178H190" stroke-dasharray="4 6"/><rect x="142" y="124" width="70" height="35" rx="9" fill="var(--jade)"/><circle cx="161" cy="141" r="6"/>`,
 chart:`<rect x="44" y="62" width="168" height="126" rx="13"/><path d="M44 88H212M60 74h1m10 0h1m10 0h1"/><path fill="var(--jade)" d="M67 167V148H86V167ZM103 167V130H122V167ZM139 167V117H158V167Z"/><path d="M66 133l42-27 21 4 54-57m-23 2 24-3-1 24" fill="none" stroke="var(--deep)" stroke-width="7"/>`,
 boxes:`<path d="M49 122H126V189H49ZM126 122H203V189H126ZM86 55H163V122H86Z"/><path fill="var(--jade)" d="M115 55h19v32l-10-5-9 5ZM78 122h19v32l-9-5-10 5ZM155 122h19v32l-10-5-9 5Z"/><path d="M61 176h19m-19-8h12m25-58h14"/>`,
 receipt:`<path d="M68 48l16 9 16-9 16 9 16-9 16 9 16-9 16 9v143l-16-9-16 9-16-9-16 9-16-9-16 9-16-9Z"/><path d="M86 82h76m-76 18h40m20 0h16m-76 18h30m30 0h16m-76 36h76" stroke-dasharray="6 4"/><circle cx="151" cy="123" r="33" fill="var(--jade)"/><path d="M134 124l11 10 21-23" fill="none" stroke-width="6"/>`,
 ticket:`<g transform="rotate(-18 130 130)"><path d="M42 82H212V112a16 16 0 0 0 0 32v29H42v-29a16 16 0 0 0 0-32Z"/><path d="M163 83v90" stroke-dasharray="6 6"/><path fill="var(--jade)" d="M107 96l10 20 23 3-17 16 5 22-21-11-20 11 4-22-17-16 23-3Z"/></g>`,
 truck:`<path d="M44 79H146V165H44ZM146 107h36l29 34v24h-65Z"/><path fill="var(--jade)" d="M160 117h28l19 24h-47ZM44 79h102v60H44Z"/><path d="M35 92h52m-46 13h28m-38 13h22"/><circle cx="80" cy="167" r="19"/><circle cx="172" cy="167" r="19"/><circle cx="80" cy="167" r="7" fill="var(--jade)"/><circle cx="172" cy="167" r="7" fill="var(--jade)"/>`,
 laptop:`<rect x="56" y="63" width="147" height="112" rx="12" fill="var(--jade)"/><rect x="66" y="73" width="127" height="90" rx="5"/><path d="M36 175h187q-2 17-21 17H56q-18 0-20-17Z"/><path d="M85 140l28-29 19 14 37-34m-20 0h20v19" fill="none" stroke-width="5"/>`,
 sprout:`<path fill="var(--jade)" d="M127 136Q49 139 55 67Q125 68 127 136ZM128 113Q122 44 199 45Q197 110 128 113Z"/><path d="M128 151V112l45-43M128 136L79 91" fill="none"/><path d="M81 151h94l-12 50H93Z"/><rect x="73" y="140" width="110" height="19" rx="5"/>`
};
function previewArt(item){
 const name=[
  [/bond|bank|rate|loan|borrow|coupons/,'bank'],
  [/ticket|gig|box office|matinee|seats|DJ|sponsor/,'ticket'],
  [/delivery|fuel|van|rental|repair/,'truck'],
  [/supply|inventory|warehouse|coats|supplier|input|machine|equipment/,'boxes'],
  [/shop|burger|stand|lunch|store|pop-up|checkout|gym/,'shop'],
  [/cash|pay|owner|money|dollar|long can|deposit|shutdown/,'wallet'],
  [/invoice|refund|books|bill|sheet|depreciation|returns/,'receipt'],
  [/saving|growth|year|invest|shares/,'sprout'],
  [/trial|customer|studio|client|hours|laptop|cancellation/,'laptop']
 ].find(([re])=>re.test(item.title))?.[1]||'chart';
 return `<div class="visual sketch" aria-hidden="true"><svg viewBox="0 0 260 260" fill="var(--paper)" stroke="var(--outline)" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">
 <circle cx="132" cy="130" r="109" fill="var(--wash)" stroke="none"/>
 ${scenes[name]}
 <g fill="#ffe7a4"><rect x="169" y="197" width="56" height="11" rx="5"/><rect x="166" y="186" width="56" height="11" rx="5"/><rect x="170" y="175" width="56" height="11" rx="5"/><circle cx="202" cy="151" r="24"/></g>
 <path d="M210 143Q201 137 195 143Q190 150 202 151Q214 152 209 159Q203 165 194 159M202 136V166" fill="none"/>
 <path fill="var(--deep)" stroke="none" d="M47 45Q47 62 61 62Q47 62 47 79Q47 62 33 62Q47 62 47 45M223 83Q223 97 236 97Q223 97 223 112Q223 97 210 97Q223 97 223 83"/>
 </svg></div>`
}
