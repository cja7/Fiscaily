import {icon} from './ui.js?v=web9';
import {bookmark} from './dashboard.js?v=web9';
import {matchesAnswer,caseFor} from './cases.js?v=web9';
import {challengeNumber} from './data.js?v=web9';
import {explainMistake} from './daily.js?v=web9';
import {explore,controls,bindControls,bounce} from './interact.js?v=web9';
import {resultCard} from './practice.js?v=web9';

export function reviewItems(state,today){
 const result=[];
 for(const [key,e] of Object.entries(state)){
   if(!e.missed)continue;
   const c=caseFor(key);
   if(!c || c.day>today)continue;
   c.steps.forEach((s,i)=>{
     if(e.missed&(1<<i))result.push({c,s,i,cleared:Boolean(e.reviewed&(1<<i))});
   });
 }
 return result.sort((a,b)=>(b.c.day||0)-(a.c.day||0));
}
export function reviewPage(main,state,today){
 const all=reviewItems(state,today);
 function section(label,done){
  const rows=all.filter(r=>r.cleared===done);
  if(!rows.length)return '';
  return `<h2 class="shelfhead">${label} · ${rows.length}</h2><div class="panel collection">${rows.map(({c,s,i})=>`<div class="row"><a href="#review/${c.key}/${i}"><i class="tile">${icon(done?'check':c.icon)}</i><div><b>${c.title}</b><small>${s.tag} · ${c.level}</small></div><span class="done">${done?'Practice':'Retry'} ${icon('right')}</span></a></div>`).join('')}</div>`;
 }
 main.innerHTML=`<header><div><h1 tabindex="-1">Review mistakes</h1><p>Retry questions you missed. Your original score and streak stay the same.</p></div></header>
 ${all.some(r=>!r.cleared)?section('Ready to retry',false):`<div class="panel empty"><h2>${all.length?'You’re caught up.':'No mistakes to review yet.'}</h2><p>${all.length?'You can still revisit the questions below.':'Missed questions from daily challenges and practice cases appear here.'}</p><a class="btn primary" href="#skills">Daily challenge</a></div>`}
 ${section('Reviewed',true)}`;
}
function exhibit(step){
 if(!step.table)return '';
 return '<div class="tbl"><table>'+step.table.map((r,i)=>'<tr>'+r.map(v=>i?'<td>'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</table></div>';
}
export function recordAttempt(old,step,correct,last,review=false){
 const bit=1<<step;
 if(review)return correct?{reviewed:(old.reviewed||0)|bit}:{};
 if(old.done)return {};
 return {play:true,step:Math.max(old.step||0,step+Number(correct)),done:correct&&last,
  tries:(old.tries||0)+Number(!correct||last),...(!correct?{missed:(old.missed||0)|bit}:{})};
}
export function casePage(main,c,state,change,animate,reviewIndex){
 const review=reviewIndex!==undefined,total=c.steps.length;
 const entry=()=>state[c.key]||{};
 const heading=()=>`<div class="trail"><a href="${review?'#review':'#home'}">${icon(review?'undo':'home')} ${review?'Review mistakes':'Dashboard'}</a>${bookmark(c.key,state)}</div>`;
 const get=s=>main.querySelector(s);
 let step=reviewIndex??Math.min(total-1,entry().step||0),replay=false;
 function focus(){
   window.scrollTo({top:0,behavior:'instant'});
   (get('#ask h2')||get('h1')).focus({preventScroll:true});
   animate(get('.casebody')||get('.finish'));
 }
 function finish(){
   const share=c.day!=null?`<button type="button" id="copyCase" class="btn">${icon('copy')} Copy result</button><button type="button" id="caseCard" class="btn">View result card</button>`:'';
   const pending=(entry().missed||0)&~(entry().reviewed||0);
   main.innerHTML=`<div class="casewrap">${heading()}<div class="panel finish"><i class="tile">${icon('check')}</i>
     <div class="eyebrow">${replay?'Practice complete':'Challenge complete'}</div><h1 tabindex="-1">${c.title}</h1>
     <p>${total} of ${total} solved · ${replay?'Original score preserved':entry().tries===1?'First try':'Completed with practice'}</p></div>
     <section class="panel findings"><h3>Why this matters</h3><p>${c.concept}</p>${c.steps.map((s,i)=>`<div><b>${i+1}. ${s.tag}</b><p>${s.why}</p></div>`).join('')}</section>
     <div class="footbtn"><button class="btn" id="retryCase">${icon('undo')} Try again</button>${pending?'<a class="btn" href="#review">Review mistakes</a>':''}${share}<a class="btn primary" href="#home">Back to dashboard</a></div>
     <p role="status" id="share-feedback"></p></div>`;
   get('#retryCase').onclick=()=>{replay=true;step=0;draw();focus()};
   if(c.day==null)return;
   const number=challengeNumber(c.day),tries=entry().tries,status=get('#share-feedback');
   get('#copyCase').onclick=async()=>{
     const summary=`Fiscaily #${number} · ${c.title} · Solved in ${tries} ${tries===1?'try':'tries'} 🟩`;
     try{await navigator.clipboard.writeText(summary);status.textContent='Result copied.'}
     catch{status.textContent=summary}
   };
   get('#caseCard').onclick=async()=>{
     try{await resultCard(c.title,number,tries)}catch{status.textContent='Couldn’t save the image. Try Copy result.'}
   };
 }
 function draw(){
  const s=c.steps[step],last=step===total-1;
  main.innerHTML=`<div class="casewrap">${heading()}
   <div class="casetop"><div class="eyebrow">${icon(c.icon)} ${c.kind}<span class="difficulty">${c.level}</span></div><h1 tabindex="-1">${c.title}</h1></div>
   <div class="meter"><span>${review?'Mistake review':total>1?'Step '+(step+1)+' of '+total:c.mins+' min'}</span><div>${c.steps.map((_,i)=>'<i class="'+(i<=step?'on':'')+'"></i>').join('')}</div><small>${s.tag}</small></div>
   <div class="casebody"><div class="panel context"><h3>${icon('readings')} The scenario</h3><p>${s.story}</p>${exhibit(s)}${explore(s)}</div>
   <form id="ask" class="panel"><h2 id="question" tabindex="-1">${s.q}</h2><div class="inputs">${controls(s)}</div>
   <details><summary>${icon('bulb')} Show hint</summary><p>${s.hint}</p></details>
   <div role="status" id="feedback"></div><button class="btn primary" id="go">Check answer</button></form></div></div>`;
  const form=get('#ask'),feedback=get('#feedback'),go=get('#go');
  let correct=false;
  const clear=()=>{
    if(correct)return;
    feedback.textContent='';feedback.className='';
    form.querySelectorAll('.incorrect').forEach(el=>el.classList.remove('incorrect'));
  };
  const select=bindControls(main,s,clear);
  form.oninput=clear;
  form.onsubmit=e=>{
    e.preventDefault();
    if(correct){
      if(review){location.hash='#review';return}
      if(last)finish();else{step++;draw()}
      focus();return;
    }
    const answers=select();
    if(answers.length!==s.correct.length){
     feedback.textContent=s.type==='s'?'Place each card into a group.':s.correct.length>1?'Select '+s.correct.length+' answers.':'Choose an answer.';
     bounce(go,true);return;
    }
    correct=matchesAnswer(s,answers);
    if(!replay)change(c.key,old=>recordAttempt(old,step,correct,last,review));
    if(!correct){
      feedback.className='bad';feedback.textContent=explainMistake(s,answers);
      form.querySelectorAll(':checked').forEach(el=>{if(!s.correct.includes(+el.value))el.closest('label').classList.add('incorrect')});
      form.querySelectorAll('.chip').forEach(chip=>{const i=+chip.dataset.card;chip.classList.toggle('incorrect',s.correct[i]!==answers[i])});
      form.querySelector('.pick[aria-pressed=true]')?.classList.add('incorrect');
      bounce(go,true);
    }else{
      main.querySelectorAll('.inputs input,.inputs button,.explorer input').forEach(el=>el.disabled=true);
      get('#ask details').hidden=true;
      feedback.className='good';feedback.innerHTML='<b>'+icon('check')+' Correct</b>'+s.why+(review?'<p>'+c.concept+'</p>':'');
      go.textContent=review?'Back to review':last?'Finish challenge':'Next question';
      go.focus({preventScroll:true});bounce(go);
    }
    animate(feedback,5);
    if(go.getBoundingClientRect().bottom>innerHeight)go.scrollIntoView({block:'nearest',behavior:(document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches)?'instant':'smooth'});
  };
 }
 if(!review&&entry().done)finish();
 else{if(!review&&!entry().play)change(c.key,()=>({play:true}));draw()}
}

