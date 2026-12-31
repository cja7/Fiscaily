import {money,ops,solveLab} from './daily.js?v=web9';
import {icon} from './ui.js?v=web9';

export function bounce(el,wrong=false){
 if(!el?.animate||(document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches))return;
 const frames=wrong?['translateX(0)','translateX(-5px)','translateX(4px)','translateX(-2px)','none']:
 ['scale(1)','scale(.965) rotate(-.5deg)','scale(1.033) rotate(.65deg)','scale(.995) rotate(-.25deg)','none'];
 el.animate(frames.map(transform=>({transform})),{duration:wrong?260:360,easing:'ease-out'});
}
const action=(i,body,extra='')=>`<button type="button" class="pick" data-choose="${i}" aria-pressed="false" ${extra}>${body}</button>`;

export function explore(s){
 if(s.type==='m')return `<div class="shock">${s.from}${icon('right')}<b>${s.to}</b></div>`;
 if(s.type==='c')return `<div class="formula-data">${[[s.left,s.a],[s.right,s.b]].map(([k,v])=>`<div><small>${k}</small><b>${k==='Shares'||k==='Guests'||k==='Payments per year'?v.toLocaleString('en-US'):money(v)}</b></div>`).join('')}</div>`;
 if(!s.explore)return '';
 const earnings=s.explore==='earnings';
 return `<div class="explorer"><label>${earnings?'Annual EBITDA':'Offer multiple'} <output id="variable"></output>
 <input type="range" id="explore" min="${earnings?4:5}" max="${earnings?9:10}" value="${earnings?6:8}"></label>
 <div class="bar-row"><div>Enterprise value<b id="ev"></b></div><div class="track"><i id="ev-bar"></i></div></div>
 ${earnings?'':'<div class="bar-row"><div>Shareholders receive<b id="eq"></b></div><div class="track"><i id="eq-bar"></i></div></div>'}
 <div class="model-note" id="model-note"></div></div>`;
}
function graph(s){
 const max=Math.max(...s.values)*1.1;
 const y=n=>88-80*n/max;
 const points=s.values.map((v,i)=>[10+16*i,y(v)].join(',')).join(' ');
 const line=s.limit===null?'':`<line x1="0" x2="100" y1="${y(s.limit)}" y2="${y(s.limit)}" stroke="#f1bc83" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>`;
 return `<div class="plotbox"><div class="readout"><output aria-live="polite">Select a month</output>${s.limit!==null?'<small>┄ Target '+(s.unit==='$'?money(s.limit):s.limit+(s.unit==='%'?'':' ')+s.unit)+'</small>':''}</div>
 <div class="timeplot"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="linewash" x2="0" y2="1"><stop stop-color="#c3f3a9" stop-opacity=".25"/><stop offset="1" stop-color="#c3f3a9" stop-opacity="0"/></linearGradient></defs>
 <polygon points="10,100 ${points} 90,100" fill="url(#linewash)"/>
 <polyline points="${points}" stroke="#c5efb7" vector-effect="non-scaling-stroke" stroke-width="2.5" stroke-linejoin="round" fill="none"/>${line}</svg>
 ${s.values.map((v,i)=>action(i,`<i style="top:${y(v)}%"></i><span>${s.labels[i]}</span>`,`aria-label="${s.labels[i]}, ${s.display[i]}" style="left:${10+16*i}%"`)).join('')}</div></div>`;
}
function simulation(s){
 const span=s.max*s.rate;
 return `<div class="simulation">
 <div class="readout">${s.metric}<output aria-live="polite" id="metric"></output></div>
 <div class="profit-track"><i></i><b style="left:${(s.fixed+s.target)/span*100}%"></b></div>
 <div class="model-note"><span id="total"></span> <span class="gold">┆ Target ${money(s.target)}</span></div>
 <div class="adjustments"><button type="button" class="nudge" data-step="-1" aria-label="Decrease">−</button>
 <label for="control">${s.label}<output id="count"></output></label><button type="button" class="nudge" data-step="1" aria-label="Increase">+</button></div>
 <input id="control" type="range" aria-label="${s.label}" min="0" max="${s.max}" step="1" value="${s.initial}">
 <div class="model-note"><span>0</span><span>${s.max}</span></div>
 </div>`;
}
function sorter(s){
 const chips=s.cards.map((c,i)=>`<button type="button" class="chip" data-card="${i}" aria-pressed="false"><span aria-hidden="true">⠿</span> ${c.label}</button>`);
 return `<div class="sorter"><p class="instruction">Drag a card, or tap it and then tap a group.</p>
 <div class="bank">${chips.join('')}</div><div class="bins">${s.groups.map((g,i)=>`<div class="bin" data-bin="${i}"><button type="button" class="bin-label" data-drop="${i}">${g}</button><div class="bank"></div></div>`).join('')}</div>
 <div class="model-note"><span id="placements" role="status">0 of ${chips.length} placed</span><button type="button" class="clear-sort">Reset</button></div></div>`;
}
export function controls(s){
 switch(s.type){
 case 'offer':return explore({explore:'multiple'});
 case 'g':return graph(s);
 case 'l':return simulation(s);
 case 's':return sorter(s);
 case 'a':return `<div class="audit"><table><thead><tr><th>Report line</th><th>Reported value</th></tr></thead><tbody>${s.labels.map((l,i)=>`<tr><td colspan="2">${action(i,`<span>${l}</span><b>${s.values[i]}</b>`)}</td></tr>`).join('')}</tbody></table></div>`;
 case 'c':return `<div class="equation"><div class="expression">${s.a.toLocaleString('en-US')} <b id="symbol">?</b> ${s.b.toLocaleString('en-US')}</div><output aria-live="polite">Choose an operation</output><div class="switches">${ops.map((o,i)=>action(i,o,'aria-label="'+['Add','Subtract','Multiply','Divide'][i]+'"')).join('')}</div></div>`;
 case 'f':return `<div class="switches facts">${s.options.map((o,i)=>action(i,icon(i?'check':'close')+o)).join('')}</div>`;
 case 'm':return `<div class="market"><div class="forecast" aria-hidden="true"><svg viewBox="0 0 300 90"><path d="M6 45H294" stroke="#ffffff40" stroke-dasharray="3 6"/><path d="M6 45H146" stroke="#b7bcc5" stroke-width="3"/><path id="prediction" d="M146 45L294 45" stroke="#caf8b7" stroke-width="3"/><circle cx="146" cy="45" r="5" fill="white"/></svg></div><div class="switches">${s.options.map((o,i)=>action(i,`<strong>${['↘','→','↗'][i]}</strong>${o}`)).join('')}</div></div>`;
 }
 if(s.slider)return `<div class="slider"><div class="topline"><b>Price <output id="pvalue"></output></b><span>Current yield <output id="yield"></output></span></div>
      <input id="price" type="range" min="500" max="1500" step="25" value="1000" aria-label="Bond price">
      <div class="topline"><small>$500</small><small>$1,500</small></div></div>`;
 const multi=s.correct.length>1;
 return `${multi?'<small>Select '+s.correct.length+' answers.</small>':''}<div class="options" role="group" aria-labelledby="question">${s.options.map((text,i)=>`<label><input type="${multi?'checkbox':'radio'}" value="${i}" name="pick"><span aria-hidden="true">${String.fromCharCode(65+i)}</span>${text}</label>`).join('')}</div>`;
}
function bindSort(form,s,clear){
 const chips=[...form.querySelectorAll('.chip')], bins=[...form.querySelectorAll('.bin')], home=form.querySelector('.bank');
 const positions=chips.map(()=>-1);
 let selected=null,drag=null,ghost,ignore=false;
 function select(chip){
   selected=chip;
   for(const c of chips)c.setAttribute('aria-pressed',String(c===chip));
   form.querySelector('#placements').textContent=selected?s.cards[+chip.dataset.card].label+' selected':positions.filter(v=>v!==-1).length+' of '+chips.length+' placed';
 }
 function put(bin){
   if(!selected||!bin||selected.disabled)return;
   const chip=selected;
   positions[+chip.dataset.card]=+bin.dataset.bin;
   bin.querySelector('.bank').append(chip);
   select(null);clear();bounce(chip);
   chip.focus({preventScroll:true});
 }
 for(const bin of bins)bin.onclick=e=>{if(!e.target.closest('.chip'))put(bin)};
 const under=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.bin');
 function stop(){
   ghost?.remove();ghost=null;drag=null;
   bins.forEach(b=>b.classList.remove('over'));
 }
 for(const chip of chips){
   chip.onclick=()=>{if(!ignore){select(selected===chip?null:chip);bounce(chip)}};
   chip.onpointerdown=e=>{
     if(e.button!==0||!e.isPrimary)return;
     drag={x:e.clientX,y:e.clientY};chip.setPointerCapture(e.pointerId);
   };
   chip.onpointermove=e=>{
     if(!drag||!chip.hasPointerCapture(e.pointerId))return;
     if(!ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){
       select(chip);ghost=document.createElement('span');ghost.className='chip float-card';
       ghost.textContent=chip.textContent;document.body.append(ghost);
     }
     if(!ghost)return;
     ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
     const target=under(e);
     bins.forEach(b=>b.classList.toggle('over',target===b));
   };
   chip.onpointerup=e=>{
     if(ghost){
       const bin=under(e);ignore=true;setTimeout(()=>ignore=false,100);put(bin);
     }
     stop();
   };
   chip.onpointercancel=chip.onlostpointercapture=stop;
 }
 form.querySelector('.clear-sort').onclick=()=>{positions.fill(-1);home.append(...chips);select(null);clear()};
 return ()=>positions.includes(-1)?[]:[...positions];
}
export function bindControls(main,s,clear){
 const el=id=>main.querySelector(id),form=el('#ask');
 const slider=el('#price'), explore=el('#explore');
 if(explore){
  explore.oninput=()=>{
    const n=+explore.value,earn=s.explore==='earnings',v=earn?n*8:n*7;
    el('#variable').textContent=earn?'$'+n+'M':n+'×';
    el('#ev').textContent='$'+v+'M';el('#ev-bar').style.width=v/72*100+'%';
    if(!earn){el('#eq').textContent='$'+(v-8)+'M';el('#eq-bar').style.width=(v-8)/72*100+'%'}
    el('#model-note').textContent=earn?'$'+n+'M × 8 = $'+v+'M':'$'+v+'M − $12M debt + $4M cash';
  };explore.oninput();
  if(s.type==="offer")return ()=>[+explore.value];
 }
 if(slider){
   slider.oninput=()=>{
     el('#pvalue').textContent=money(+slider.value);el('#yield').textContent=(4000/+slider.value).toFixed(2)+'%';
   };slider.oninput();return ()=>[+slider.value];
 }
 if(s.type==='s')return bindSort(form,s,clear);
 if(s.type==='l'){
   const input=el('#control');
   const sync=()=>{
     const v=+input.value,{result}=solveLab(s,v);
     el('#metric').textContent=money(result);el('#count').textContent=s.unit==='dollars'?money(v):v;
     el('#total').textContent=money(s.rate)+' × '+v+(s.fixed?' − '+money(s.fixed):'');
     el('.profit-track i').style.width=100*v/s.max+'%';
     el('.profit-track').classList.toggle('enough',result>=s.target);clear();
   };
   input.oninput=sync;sync();
   for(const b of form.querySelectorAll('[data-step]'))b.onclick=()=>{input.value=+input.value+Number(b.dataset.step);sync();bounce(b)};
   return ()=>[+input.value];
 }
 const choices=[...form.querySelectorAll('[data-choose]')];
 if(choices.length){
   let selected=null;
   for(const b of choices)b.onclick=()=>{
     const i=selected=+b.dataset.choose;
     choices.forEach(x=>x.setAttribute('aria-pressed',String(b===x)));clear();bounce(s.type==='g'?b.querySelector('i'):b);
     if(s.type==='g')el('.readout output').textContent=s.labels[i]+' · '+s.display[i];
     if(s.type==='m')el('#prediction').setAttribute('d','M146 45L294 '+[84,45,6][i]);
     if(s.type==='c'){
       el('#symbol').textContent=ops[i];
       el('.equation output').textContent='= '+( [s.a+s.b,s.a-s.b,s.a*s.b,s.a/s.b][i].toLocaleString('en-US',{maximumFractionDigits:2}));
     }
   };
   return ()=>selected===null?[]:[selected];
 }
 form.onchange=e=>bounce(e.target.closest('label'));
 return ()=>new FormData(form).getAll('pick').map(Number);
}

