import {extension,parents,units,routes,labs} from './curriculum.js?v=web9';
import {webMarkup,bindWeb,earned} from './web.js?v=web9';
import { caseFor } from './cases.js?v=web9';
import {lessonFor,dayLabel} from './data.js?v=web9';
import {icon} from './ui.js?v=web9';

export const branches=['Accounting','Valuation','Investing','Corporate finance','Markets','Finance math'];
// Each row is a self-contained lesson, application, hint and worked answer.
export const topics=[
  ['Profit basics','Revenue records sales earned, even if customers pay later. Subtract expenses from revenue to find profit. A business can sell more and still earn less if costs rise faster.','A café sells $500 of drinks and spends $380. How many dollars of profit remain?',120,'USD','Subtract the cost of running the café.','$500 − $380 = $120.'],
  ['Profit margin','A margin expresses profit as a share of sales. Divide profit by revenue and multiply by 100.','A store keeps $60 from $400 in sales. What is its profit margin?',15,'%','Use revenue as the denominator.','60 ÷ 400 × 100 = 15%.'],
  ['Gross profit','Cost of goods sold covers what you spent on products sold. Gross profit subtracts this cost from sales before overhead.','A retailer sells $900 of stock that cost $540. Rent was $80. Find gross profit in dollars.',360,'USD','Leave rent out at this step.','$900 − $540 = $360 before rent.'],
  ['Operating income','An income statement moves from gross profit to operating income by subtracting operating expenses such as rent, wages and depreciation.','Gross profit is $600. Wages are $180 and rent is $70. What is operating income in dollars?',350,'USD','Deduct both operating costs.','$600 − $180 − $70 = $350.'],
  ['EBITDA','EBITDA is earnings before interest, taxes, depreciation and amortization. Here operating income equals EBIT. Add back depreciation and amortization already expensed to estimate EBITDA. Cash spending on equipment still matters.','Operating income is $350 after $40 depreciation and $10 amortization. Find EBITDA in dollars.',400,'USD','Add both noncash charges back once.','$350 + $40 + $10 = $400.'],
  ['Time value','A dollar invested today can grow. Multiply today’s value by one plus the annual return as a decimal to find its value after one year.','What is $200 worth after one year at 5%?',210,'USD','Use a growth factor of 1.05.','$200 × 1.05 = $210.'],
  ['Present value','Discounting reverses growth. Divide a future payment by one plus the discount rate for each year you wait.','At a 10% annual discount rate, what is $121 due in two years worth today?',100,'USD','Divide by 1.10 twice.','$121 ÷ 1.10² = $100.'],
  ['Free cash flow','In a simplified business with no debt, subtract spending on long-lived assets from operating cash flow to estimate free cash flow.','A debt-free firm generates $185 from operations and spends $64 on equipment. Find free cash flow.',121,'USD','Equipment purchases use cash.','$185 − $64 = $121 available after reinvestment.'],
  ['DCF valuation','A discounted cash flow model adds the present values of expected future cash flows. For a finite project with no resale value, discount each year separately and add the results.','A project pays $110 in year one and $121 in year two, then ends. At 10%, what is its value today?',200,'USD','Divide $110 by 1.1 and $121 by 1.1².','$100 + $100 = $200. The later cash flow needs another year of discounting.'],
  ['Share ownership','Each ordinary share represents part of a company. Divide your shares by the total outstanding and multiply by 100.','You own 20 of 500 shares. What percentage do you own?',4,'%','Divide 20 by 500.','20 ÷ 500 × 100 = 4%.'],
  ['Market cap','Market capitalization measures the market value of equity. Multiply the share price by shares outstanding.','A company has 1,000 shares at $18 each. What is its market cap in dollars?',18000,'USD','Use all outstanding shares.','1,000 × $18 = $18,000.'],
  ['Earnings per share','Basic EPS divides earnings available to common shareholders by weighted average common shares outstanding.','Earnings available to common holders are $900 and shares stayed at 300. Find EPS.',3,'USD','Spread earnings over all 300 shares.','$900 ÷ 300 = $3 per share.'],
  ['P/E multiple','The price-to-earnings ratio compares share price with annual earnings per share. A higher multiple means paying more for each dollar of earnings.','A stock trades at $36 with $3 annual EPS. What is its P/E multiple?',12,'×','Divide price by EPS.','$36 ÷ $3 = 12 times earnings.'],
  ['Cash runway','Runway is how long cash lasts when spending exceeds receipts. Divide cash on hand by the monthly shortfall.','A firm has $800 and uses $200 net per month. How many months can it operate?',4,'months','Divide reserves by monthly net cash use.','$800 ÷ $200 = 4 months.'],
  ['Capital structure','A company can finance assets through debt and equity. Divide debt by the sum of debt and equity to find the debt weight.','A company uses $300 of debt and $700 of equity. What percent is debt?',30,'%','Total financing is $1,000.','$300 ÷ $1,000 × 100 = 30%.'],
  ['Cost of debt','If interest is fully deductible, multiply the interest rate by one minus the tax rate to find the after-tax cost of debt.','A firm borrows at 8% with a 25% tax rate and full deductibility. Find its after-tax cost of debt.',6,'%','Keep 75% of the interest rate.','8% × 0.75 = 6%.'],
  ['WACC','The weighted average cost of capital combines the required equity return and after-tax cost of debt using their market-value weights.','A firm is 60% equity costing 10% and 40% debt costing 5% after tax. Find WACC.',8,'%','Weight each rate before adding.','0.60 × 10% + 0.40 × 5% = 8%.'],
  ['Market balance','At the current price, excess demand equals quantity demanded minus quantity supplied. A positive gap is a shortage.','Buyers want 150 units. Sellers offer 115. How many units is the shortage?',35,'units','Subtract supply from demand.','150 − 115 = 35 unfilled orders.'],
  ['Bond coupons','The annual coupon rate applies to a bond’s face value. A change in market price does not change a fixed coupon.','A $1,000 face-value bond has a 6% fixed annual coupon. Find the annual payment.',60,'USD','Multiply face value by 0.06.','$1,000 × 0.06 = $60.'],
  ['Current yield','Current yield compares annual coupon income with the price you pay. It excludes gains or losses at maturity.','A bond pays $60 a year and trades for $750. What is its current yield?',8,'%','Divide the annual coupon by market price.','$60 ÷ $750 × 100 = 8%.'],
  ['Yield curve','A yield curve compares similar bonds across maturities. The 10-year minus 2-year spread is often quoted in basis points. One percentage point equals 100 basis points.','The 10-year yield is 4.5% and the 2-year yield is 3.8%. Find the spread in basis points.',70,'bp','Subtract the shorter yield first.','4.5 − 3.8 = 0.7 percentage points, or 70 basis points.'],
  ['Percent change','Measure the difference against the original value. Divide the change by the starting amount and multiply by 100.','Revenue grew from $80 to $100. What was the growth rate?',25,'%','Use $80 as the base.','20 ÷ 80 × 100 = 25%.'],
  ['Weighted average','Multiply each outcome by its share of the total, then add the results. Larger groups carry more weight.','Three tickets sell for $8 and one sells for $16. What is the average price?',10,'USD','Divide total revenue by four tickets.','($24 + $16) ÷ 4 = $10.'],
  ['Compounding','When returns stay invested, each year starts from the previous year’s ending balance. Multiply by the growth factor once per year.','Invest $100 for two years at 10% compounded annually. Find the final balance.',121,'USD','Multiply by 1.1 twice.','$100 grows to $110, then $121.'],
  ['Net present value','Net present value subtracts the initial investment from the present value of future cash flows. Positive NPV indicates value above the assumed required return.','Pay $90 now to receive $121 in two years. Using 10% annual discounting, what is NPV?',10,'USD','Discount twice before deducting $90.','$121 ÷ 1.1² − $90 = $10.']
];
topics.push(...extension);
const credit={'Profit margin':1,'Cash runway':13,'Percent change':21,'Weighted average':22,'Friday case · Rising sales':3};
export function progress(state) {
  const complete=new Set();
  const activity=new Map();
  for(const [key,item] of Object.entries(state)) {
    const tree=key.startsWith('s');
    if(!item.play) continue;
    const scenario=key.startsWith('c');
    const title=scenario?caseFor(key)?.title:tree?topics[Number(key.slice(1))]?.[0]:lessonFor(Number(key)).title;
    if(!title) continue;
    if(item.done && !scenario) {
      if(tree) complete.add(Number(key.slice(1)));
      else if(credit[title]!==undefined) complete.add(credit[title]);
      if(title==='Profit margin'||title==='Friday case · Rising sales') complete.add(0);
    }
    const start=item.started??(tree||scenario?null:Number(key));
    const finish=item.done?(item.finished??start):null;
    for(const d of new Set([start,finish])) {
      if(d==null) continue;
      if(!activity.has(d)) activity.set(d,[]);
      activity.get(d).push({title,done:d===finish,tries:item.tries});
    }
  }
  const scores=routes.map(ids=>ids.filter(i=>complete.has(i)).length);
  return {complete,activity,scores};
}
export function prerequisite(n,done){
 if(!n)return null;
 const p=parents[n];
 return prerequisite(p,done)??(done.has(p)?null:p);
}
const branchOf=n=>routes.findIndex(ids=>ids.includes(n));
const slug=n=>'#tree/'+n;
function format(n,unit){
 const v=Number(n.toFixed(2)).toLocaleString('en-US');
 return unit.startsWith('$')?('$'+v+(unit==='$m'?'m':'')):v+unit;
}
function experiment(n,x){
 const [,name,u,min,max,step,start,result,v,fn,formula]=labs[n];
 const baseline=start===min?start+step:start-step;
 const values=[baseline,x];
 const low=Math.min(0,fn(min),fn(max)),high=Math.max(0,fn(min),fn(max)),range=high-low||1;
 return `<div class="lab-legend"><span>${name}</span><span>${result}</span></div>
 ${values.map((i,k)=>`<div class="lab-line${fn(i)<0?" loss":""}"><span>${format(i,u)}</span><div><i style="margin-left:${(Math.min(fn(i),0)-low)/range*100}%;width:${Math.abs(fn(i))/range*100}%"></i></div><strong>${format(fn(i),v)}</strong></div>`).join('')}
 <div class="equation">${formula}</div>`;
}
export function treePage(state,selected,branch){
 const {complete,scores}=progress(state);
 if(selected==null)return webMarkup(branches,topics,complete,prerequisite,state);
 const b=selected?branchOf(selected):branch??0;
 const ids=routes[b],pos=ids.indexOf(selected);
 const [title,definition,question,,measure,hint,solution]=topics[selected];
 const [story,name,u,min,max,step,start]=labs[selected];
 const done=complete.has(selected),need=done?null:prerequisite(selected,complete);
 const open=n=>!complete.has(n)&&prerequisite(n,complete)===null;
 const next=ids.find(n=>parents[n]===selected&&open(n))??ids.find(open);
 const url=i=>i===0?'#tree/0/'+b:slug(i);
 const link=i=>`<a href="${url(i)}" ${i===selected?'aria-current="step"':''}>
 <i>${icon(complete.has(i)?'check':prerequisite(i,complete)!==null?'lock':i===selected?'skill':'play')}</i>${topics[i][0]}</a>`;
 const locked=need!==null;
 return `<div class="lesson-top"><a href="#tree">${icon('prev')} Skill tree</a>
 <select aria-label="Choose branch">${branches.map((label,i)=>`<option value="${i}" ${b===i?'selected':''}>${label}</option>`).join('')}</select>
 <span>${scores[b]} of 8 skills</span><progress max="8" value="${scores[b]}"></progress></div>
 <div class="study-grid"><aside class="panel syllabus"><button aria-expanded="false" aria-controls="chapters">Course outline ${icon('chevron')}</button><h2>Course outline</h2>
 <div id="chapters"><div class="core-link">${link(0)}</div>
 ${units[b].map((label,j)=>`<details ${(Math.max(pos,0)>>1)===j?'open':''}><summary><small>Unit ${j+1}</small>${label}${icon('chevron')}</summary>${ids.slice(j*2,j*2+2).map(link).join('')}</details>`).join('')}</div></aside>
 <section class="panel reader"><div class="stages">${['Read','Explore','Quick check'].map((s,i)=>`<button data-stage="${i}" aria-pressed="${!i}" ${locked&&i===2?'disabled':''}>${icon(['skill','comparison',locked?'lock':'target'][i])}${s}</button>`).join('')}</div>
 <div class="lesson-content"><div class="lesson-tag">${!selected?'Shared foundation':'Unit '+(1+(pos>>1))+' · Lesson '+(1+pos%2)} <span>·</span> ${done?'Completed':locked?'Preview':'1 min read'}</div>
 <h1 tabindex="-1">${title}<span>.</span></h1>
 <div data-pane="0">${locked?`<a class="prereq" href="${url(need)}">${icon("lock")} Start with ${topics[need][0]} ${icon("arrow")}</a>`:""}<p>${definition}</p><p>${story}</p>
 <div class="lab">${experiment(selected,start)}</div>
 <div class="reader-actions"><button class="btn primary" data-go="1">Explore the numbers ${icon('arrow')}</button></div></div>
 <div data-pane="1" hidden><p>${story}</p>
 <div class="lab"><div id="live-bars">${experiment(selected,start)}</div>
 <label for="assume">${name}<output for="assume">${format(start,u)}</output></label>
 <input id="assume" type="range" min="${min}" max="${max}" step="${step}" value="${start}">
 <div class="ends"><span>${format(min,u)}</span><span>${format(max,u)}</span></div></div>
 ${locked?`<p>Complete <b>${topics[need][0]}</b> to unlock the next step.</p><div class="reader-actions"><a class="btn primary" href="${url(need)}">Go to prerequisite ${icon('arrow')}</a></div>`:
 `<div class="reader-actions"><button class="btn primary" data-go="2">${done?'Review answer':'Quick check'} ${icon('arrow')}</button></div>`}</div>
 <div data-pane="2" hidden>${locked?'':`<p>${question}</p>
 ${done?`<div class="lab solved">${icon('check')}<strong>Skill complete</strong><p>${solution}</p></div>
 <div class="reader-actions"><a href="#tree">View map</a><a class="btn primary" href="${next!=null?url(next):'#tree'}">${next!=null?'Next · '+topics[next][0]:'Branch complete'} ${icon('arrow')}</a></div>`:
 `<form id="tree-answer"><label>Answer (${measure})<input name="value" type="number" required step="any" inputmode="decimal" autocomplete="off"></label>
 <button class="btn primary">Check answer ${icon('arrow')}</button></form>
 <p role="status" class="response"></p><details><summary>Show hint</summary><p>${hint}</p></details>`}`}</div>
 </div></section></div>`;
}
export function bindTree(main,n,state,change,refresh){
 if(n==null)return bindWeb(main);
 const {complete}=progress(state),key='s'+n;
 const outline=main.querySelector('.syllabus button');
 outline.onclick=()=>outline.setAttribute('aria-expanded',outline.getAttribute('aria-expanded')!=='true');
 main.querySelector('.lesson-top select').onchange=e=>{
  const ids=routes[+e.target.value];
  location.hash=slug(ids.find(i=>!complete.has(i)&&prerequisite(i,complete)===null)??ids.find(i=>!complete.has(i))??ids[0]);
 };
 function show(stage){
  for(const pane of main.querySelectorAll('[data-pane]'))pane.hidden=pane.dataset.pane!==stage;
  for(const btn of main.querySelectorAll('[data-stage]'))btn.setAttribute('aria-pressed',btn.dataset.stage===stage);
  main.querySelector('.lesson-tag').hidden=stage!=='0';
  main.querySelector('h1').focus({preventScroll:true});
  const reader=main.querySelector('.reader');
  if(reader.getBoundingClientRect().top<0) reader.scrollIntoView({block:'start'});
  if(!state[key]?.play&&prerequisite(n,complete)===null)change(key,()=>({play:true}));
 }
 main.querySelectorAll('[data-stage],[data-go]').forEach(btn=>btn.onclick=()=>show(btn.dataset.stage??btn.dataset.go));
 const slider=main.querySelector('#assume');
 slider.oninput=()=>{
  main.querySelector('#live-bars').innerHTML=experiment(n,+slider.value);
  main.querySelector('output').value=format(+slider.value,labs[n][2]);
  slider.setAttribute('aria-valuetext',format(+slider.value,labs[n][2])+', '+labs[n][7]+' '+format(labs[n][9](+slider.value),labs[n][8]));
 };
 const form=main.querySelector('#tree-answer');
 if(!form)return;
 form.onsubmit=e=>{
  e.preventDefault();
  const value=form.elements.value.valueAsNumber;
  const done=value===topics[n][3];
  change(key,old=>old.done?{}:{play:true,done,last:value,tries:old.tries+1});
  if(done){
   earned(n); refresh();main.querySelector('[data-stage="2"]').click();
   main.querySelector('.solved').setAttribute('role','status');
   main.querySelector('.solved + div .primary').focus({preventScroll:true});
  }else{
   main.querySelector('.response').textContent='Try again. '+topics[n][5];
   form.elements.value.select();
  }
 };
}

export function glossaryPage() {
  return `<div class="page-head"><h1 tabindex="-1">Finance glossary</h1></div><section class="panel block glossary">
    <input type="search" aria-label="Search terms" placeholder="Search terms or definitions">
    ${topics.map(([name,definition],i)=>`<details><summary>${name}</summary><p>${definition}</p><a class="small-link" href="#tree/${i}">View skill</a></details>`).sort().join('')}
    <p hidden>No matches. Try a shorter term.</p></section>`;
}

const definitions = [
  'Accounting records what a business earns, spends, owns and owes. Its financial statements tell you how the business is doing.',
  'Valuation estimates what a business or investment is worth today from the cash it could generate in the future.',
  'Investing means putting money into assets such as stocks or bonds and weighing potential returns against the risk of loss.',
  'Corporate finance is how companies decide which projects to fund and how much to borrow or raise from investors.',
  'Financial markets bring buyers and sellers together to trade assets. Their trades help set prices and interest rates.',
  'Finance math uses percentages, averages and compounding to compare amounts of money across time.'
];

export function bindPreviews(main) {
  const card = document.createElement('aside');
  card.id='concept-preview';
  card.hidden=true;
  card.innerHTML='<b></b><p></p><a class="small-link"></a>';
  main.append(card);
  let current, dismiss, touch=false;
  function hide() {
    clearTimeout(dismiss);
    current?.removeAttribute('aria-describedby');
    current=null;
    card.hidden=true;
  }
  function leave() {
    clearTimeout(dismiss);
    dismiss=setTimeout(()=>{
      if (!card.matches(':hover,:focus-within') && !current?.matches(':focus-visible,:hover')) hide();
    },150);
  }
  function show(link) {
    clearTimeout(dismiss);
    if(current===link) return;
    hide();
    current=link;
    const branch=link.dataset.branch;
    const topic=topics[link.dataset.skill];
    card.querySelector('b').textContent=topic?topic[0]:branches[branch];
    card.querySelector('p').textContent=topic?topic[1].split('. ')[0].replace(/\.?$/,'.'):definitions[branch];
    const more=card.querySelector('a');
    more.href=link.getAttribute('href');
    more.textContent=topic?'View skill':'Explore branch';
    card.hidden=false;
    current.setAttribute('aria-describedby',card.id);
    const rect=link.getBoundingClientRect();
    const left=Math.min(innerWidth-card.offsetWidth-14,Math.max(14,rect.left+(rect.width-card.offsetWidth)/2));
    const top=rect.top>card.offsetHeight+26?rect.top-card.offsetHeight-10:rect.bottom+10;
    card.style.left=left+'px';
    card.style.top=Math.max(8,Math.min(innerHeight-card.offsetHeight-8,top))+'px';
  }
  for(const link of main.querySelectorAll('[data-branch],[data-skill]')) {
    link.onpointerenter=e=>{if(e.pointerType==='mouse') show(link);};
    link.onpointerleave=e=>{if(e.pointerType==='mouse') leave();};
    link.onfocus=()=>{if(link.matches(':focus-visible')) show(link);};
    link.onblur=leave;
    link.onpointerdown=e=>touch=e.pointerType==='touch' && current!==link;
    link.onclick=e=>{
      if(touch) {
        e.preventDefault();
        touch=false;
        show(link);
      } else hide();
    };
  }
  card.onpointerenter=()=>clearTimeout(dismiss);
  card.onpointerleave=leave;
  card.onfocusout=leave;
  card.onclick=hide;
  main.onpointerdown=e=>{if(!e.target.closest('[data-skill],[data-branch],#concept-preview')) hide();};
  main.onkeydown=e=>{if(e.key==='Escape') hide();};
  main.querySelector('.viewport')?.addEventListener('scroll',hide);
  return hide;
}
