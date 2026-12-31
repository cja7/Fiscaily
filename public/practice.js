import { formatNumber } from './data.js?v=web9';

export function explain(lesson) {
  const [word, meaning] = lesson.term;
  return '<p>'+lesson.method.replace(word,'<button type="button" class="term" aria-expanded="false" aria-controls="definition">'+word+'</button>')+'</p><p id="definition" hidden>'+meaning+'</p>';
}
function sheet(a) {
  if (!a.rows) return '';
  const periods = a.rows[0].length === 3;
  return `<fieldset class="sheet"><legend>${a.prompt}</legend>
    ${periods?'<div class="accounts"><span>Statement</span><span>Last</span><span>Now</span></div>':''}
    ${a.rows.map(([name,...values],i)=>`<label class="accounts"><span><input type="checkbox" name="row" value="${i}"> ${name}</span>${values.map(v=>'<span>$'+formatNumber(v)+'</span>').join('')}</label>`).join('')}
    </fieldset>`;
}
function builder(a) {
  if (!a.formula) return '';
  const order = a.order || [2,1,0];
  return `<fieldset class="builder"><legend>${a.order?'Rank from lowest to highest unit price.':'Build the formula. Tap or drag the terms in order.'}</legend>
    <div class="slots">${a.requiredOrder.map((_,i)=>`${i?'<span>'+a.operator+'</span>':''}<button type="button" data-slot="${i}" aria-label="Clear slot ${i+1}">…</button>`).join('')}</div>
    <div class="tokens">${order.map(i=>`<button type="button" draggable="true" data-piece="${i}">${a.formula[i]}</button>`).join('')}</div></fieldset>`;
}
function answerField(lesson, initial) {
  const { label } = lesson.activity;
  const currency = lesson.unit === 'USD';
  return `<label for="guess">${label}</label>
    <div class="form-line">
      <div class="guess-wrap">
        ${currency ? '<span aria-hidden="true">$</span>' : ''}
        <input id="guess" aria-describedby="answer-unit answer-feedback" type="number"
          inputmode="decimal" required min="0" max="1000000000" step="any"
          placeholder="${currency ? '0.00' : '0'}" value="${initial ?? ''}">
        ${currency ? '' : '<span aria-hidden="true">%</span>'}
        <span class="sr" id="answer-unit">${currency ? 'US dollars' : 'Percent'}</span>
      </div>
      <button type="submit" class="btn primary">Check answer</button>
    </div>`;
}

function model(lesson, initial) {
  const a = lesson.activity;
  const zero = 8 + 84 * lesson.answer / a.max;
  const readout = `<div class="readout"><label for="guess">${a.label}</label><output id="estimate" for="guess"></output></div>`;
  const graphic = a.circle
    ? `<div class="dial">
        <svg class="split" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <linearGradient id="pistachio" gradientTransform="rotate(45 .5 .5)">
              <stop stop-color="#f1ffe2"/><stop offset="1" stop-color="#91e5b1"/>
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="57" stroke="#90bfab" stroke-opacity=".45" stroke-width="2" pathLength="100" stroke-dasharray=".28 1.72"/>
          <circle cx="60" cy="60" r="47" stroke="#426859" stroke-width="11"/>
          <circle class="share" cx="60" cy="60" r="47" pathLength="100" stroke-dasharray="100" transform="rotate(-90 60 60)"/>
          <circle class="dial-tip" cx="60" cy="13" r="3.5" fill="#f1ffe2" stroke="#47735c" stroke-width="1.3"/>
        </svg>
        ${readout}
      </div>`
    : `<svg class="runway" viewBox="0 0 300 102" role="img">
        <path d="M0 ${zero}H300" stroke="#8eaa96" stroke-dasharray="4 4"/>
        <path d="M0 8L300 92" stroke="#577566" fill="none"/>
        <g transform="translate(0 8)">
          <path class="balance" d="M0 0L300 84" pathLength="100" stroke-dasharray="100" stroke-width="2" fill="none"/>
          <circle class="point" r="4" fill="#ddf4d8"/>
        </g>
      </svg>`;
  return `<div class="model${a.circle ? ' allocation' : ''}">
    ${a.circle ? '' : readout}
    <div id="visual">${graphic}<div class="bars">
      ${a.bars(0).map(([name],i)=>`<div class="barline"><span>${a.line && i===1 ? 'Cash left' : name}</span><b></b></div>`).join('')}
    </div></div>
    <div class="adjust">
      <button type="button" data-step="-1" aria-label="Decrease estimate">−</button>
      <div class="rail">
      <input id="guess" type="range" min="0" step="${a.step}" max="${a.max}" value="${initial ?? 0}" aria-describedby="answer-feedback">
      ${a.circle ? '<div class="scale" aria-hidden="true"><span>0%</span><span>25</span><span>50</span><span>75</span><span>100%</span></div>' : ''}
      </div>
      <button type="button" data-step="1" aria-label="Increase estimate">+</button>
    </div>
  </div><button type="submit" class="btn primary">Check answer</button>`;
}

export function controls(lesson, entry) {
  const a = lesson.activity;
  const field = a.circle || a.line ? model : answerField;
  return `<form id="answer" tabindex="-1">${sheet(a)}${builder(a)}${field(lesson,entry?.last)}</form>
    <p id="answer-feedback" role="status" class="feedback"></p>
    <details class="hint"><summary>Hint</summary><p>${a.clue}</p><details><summary>Show the calculation</summary><p>${lesson.hint}</p></details></details>`;
}

function draw(form, lesson) {
  const a = lesson.activity;
  const slider = form.querySelector('#guess');
  const v = slider.valueAsNumber;
  const estimate = v + (a.circle ? '%' : v === 1 ? ' month' : ' months');
  const output = form.querySelector('#estimate');
  if (estimate === output.textContent) return;
  if (output.textContent && !slider.matches(':active') && !(document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    output.getAnimations().forEach(animation => animation.cancel());
    output.animate([{transform:'translateY(2px) scale(.97)',opacity:.7},{transform:'none',opacity:1}],{duration:165,easing:'ease-out'});
  }
  output.textContent = estimate;
  slider.setAttribute('aria-valuetext',estimate);
  const bars = a.bars(v);
  const fraction = v / a.max;
  slider.style.setProperty('--fill', (100 * fraction) + '%');
  if (a.circle) {
    form.querySelector('.dial-tip').style.transform = 'rotate(' + (360 * fraction) + 'deg)';
    form.querySelector('.allocation').style.setProperty('--ratio', fraction);
  }
  const amount = n => (n<0?'−':'')+'$'+formatNumber(Math.abs(n));
  form.querySelector('.share, .balance').style.strokeDashoffset = 100*(1-fraction);
  if (a.line) {
    const remaining = bars[0][1]-bars[1][1];
    bars[1][1] = remaining;
    form.querySelector('.point').style.transform = `translate(${300*fraction}px,${84*fraction}px)`;
    form.querySelector('.runway').setAttribute('aria-label','Cash remaining at month '+v+': '+amount(remaining));
  }
  form.querySelectorAll('.barline b').forEach((el,i)=>el.textContent=amount(bars[i][1]));
  form.querySelector('[data-step="-1"]').disabled = v === 0;
  form.querySelector('[data-step="1"]').disabled = v === a.max;
}
export function validate(form, a) {
  if (a.rows) {
    const checked = [...form.querySelectorAll(':checked')].map(el=>Number(el.value));
    if (checked.length !== a.required.length) return 'Select '+a.required.length+' rows before checking your answer.';
    if (checked.some(i=>!a.required.includes(i))) return a.clue;
  }
  if (a.formula) {
    const selected = [...form.querySelectorAll('[data-slot]')].map(b=>b.dataset.choice);
    if (selected.includes(undefined)) return 'Fill every slot first.';
    if (selected.some((id,i)=>Number(id)!==a.requiredOrder[i])) return a.order?'Divide each price by the pack size and compare.':'The first slot should be the amount you are spreading across the tickets.';
  }
  return '';
}
export function bindPractice(main,lesson) {
  const term=main.querySelector('.term');
  term?.addEventListener('click',()=>{
    const definition=main.querySelector('#definition');
    definition.hidden=!definition.hidden;
    term.setAttribute('aria-expanded',String(!definition.hidden));
  });
  const form=main.querySelector('#answer');
  if (!form) return;
  const slider=form.querySelector('#guess');
  function update() {
    main.querySelector('#answer-feedback').textContent='';
    if (slider.type === 'range') draw(form,lesson);
  }
  update();
  form.addEventListener('input',update);
  form.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
    slider.stepUp(Number(b.dataset.step));
    update();
  });
  const slots=[...form.querySelectorAll('[data-slot]')];
  const pieces=[...form.querySelectorAll('[data-piece]')];
  function put(slot,piece) {
    if (!slot) return;
    if (piece) slot.dataset.choice=piece.dataset.piece;
    else delete slot.dataset.choice;
    const text = document.createElement('span');
    text.textContent = piece?.textContent || '…';
    slot.replaceChildren(text);
    slot.setAttribute('aria-label',piece?'Remove '+piece.textContent:'Empty slot '+(Number(slot.dataset.slot)+1));
    pieces.forEach(b=>b.disabled=slots.some(s=>s.dataset.choice===b.dataset.piece));
    update();
  }
  for (const b of pieces) {
    b.onclick=()=>put(slots.find(s=>s.dataset.choice===undefined),b);
    b.ondragstart=e=>e.dataTransfer.setData('text/plain',b.dataset.piece);
  }
  for (const s of slots) {
    s.onclick=()=>put(s);
    s.ondragover=e=>e.preventDefault();
    s.ondrop=e=>{
      e.preventDefault();
      const b=pieces.find(b=>!b.disabled && b.dataset.piece===e.dataTransfer.getData('text/plain'));
      if (b) put(s,b);
    };
  }
}

export async function resultCard(title,number,tries) {
  await document.fonts.ready;
  const card=document.createElement('canvas');
  card.width=1080;
  card.height=1350;
  const ctx=card.getContext('2d');
  await document.fonts.load('700 80px Inter').catch(()=>{});
  const white='#f7f8fa', mint='#d0fbb9', gray='#b9bbc2';
  function label(value,x,y,size,weight,color,align='left'){
    ctx.textAlign=align;
    ctx.font=weight+' '+size+'px Inter, sans-serif';
    ctx.fillStyle=color;
    ctx.fillText(value,x,y);
  }
  function line(x,y,w){
    ctx.fillStyle='#ffffff29';
    ctx.fillRect(x,y,w,2);
  }
  function ring(r,stroke,width,fill){
    ctx.beginPath();
    ctx.arc(540,478,r,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    ctx.strokeStyle=stroke;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  const wash=ctx.createRadialGradient(450,255,30,500,420,945);
  wash.addColorStop(0,'#303238');
  wash.addColorStop(1,'#0d0e11');
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,1080,1350);
  const logo=new Image();
  logo.src='./assets/fiscaily.svg';
  await logo.decode();
  ctx.drawImage(logo,76,76,55,64);
  label('Fiscaily',150,129,57,720,white);
  label('DAILY CHALLENGE',820,119,26,650,gray,'right');
  label('#'+String(number).padStart(3,'0'),1004,122,36,650,white,'right');
  line(76,204,928);
  ring(219,'#ffffff13',2);
  ctx.setLineDash([3,9]);
  ring(185,'#ffffff4a',15);
  ctx.setLineDash([]);
  ring(153,'#ffffff28',2,'#ffffff06');
  const metal=ctx.createLinearGradient(470,360,615,595);
  metal.addColorStop(0,'#efffe6');
  metal.addColorStop(1,'#a9ed8e');
  ctx.shadowColor='#b9ff922e';
  ctx.shadowBlur=64;
  ring(121,'#eaffdb',3,metal);
  ctx.shadowBlur=0;
  ctx.beginPath();
  ctx.moveTo(486,478);ctx.lineTo(525,517);ctx.lineTo(597,439);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle='#192119';ctx.lineWidth=21;ctx.stroke();
  let rows=[],size=94;
  for(;size>20;size-=2){
    ctx.font='700 '+size+'px Inter, sans-serif';
    rows=[];
    for(const word of title.trim().split(/\s+/)){
      const last=rows.length-1;
      if(last>=0 && ctx.measureText(rows[last]+' '+word).width<=922) rows[last]+=' '+word;
      else rows.push(word);
    }
    if(rows.length*size*1.1<=270 && rows.every(row=>ctx.measureText(row).width<=922)) break;
  }
  rows.forEach((row,i)=>label(row,540,858+size*(.34+1.1*(i-(rows.length-1)/2)),size,700,white,'center'));
  const result='Solved in '+tries+(Number(tries)===1?' try':' tries');
  ctx.font='600 42px Inter, sans-serif';
  const w=ctx.measureText(result).width+94;
  ctx.beginPath();ctx.roundRect(540-w/2,1023,w,96,48);
  ctx.fillStyle='#cbffaf12';ctx.fill();
  ctx.lineWidth=2;ctx.strokeStyle='#cbffaf40';ctx.stroke();
  label(result,540,1086,42,600,mint,'center');
  line(76,1190,928);
  label('One finance skill a day.',76,1280,35,500,gray);
  label('@fiscaily',1004,1280,35,600,white,'right');
  const link=document.createElement('a');
  link.download='Fiscaily-'+number+'.png';
  link.href=card.toDataURL();
  link.className='btn secondary';
  link.textContent='Download PNG';
  const image=new Image();
  image.src=link.href;
  image.alt=title+' · Solved in '+tries+(tries===1?' try':' tries');
  image.style.cssText='display:block;width:min(100%,320px);margin:12px 0;border-radius:15px';
  const target=document.getElementById('share-feedback');
  if (target) {
    target.replaceChildren(image,link);
    link.focus();
  }
}
