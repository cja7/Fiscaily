import test from 'node:test';
import assert from 'node:assert/strict';
import {calendar,examples,solveLab,explainMistake,equation} from '../public/daily.js';
import {caseFor,matchesAnswer,practiceCases} from '../public/cases.js';
import {recordAttempt,reviewItems} from '../public/case-view.js';
import {controls,explore} from '../public/interact.js';
import {showDashboard,catalogue} from '../public/dashboard.js';
test('sixty distinct cases with no adjacent repeat and balanced rolling weeks across cycles',()=>{
 const titles=calendar.map(c=>c.title);
 assert.equal(new Set(titles).size,60);
 assert.equal(new Set(examples.map(c=>c.kind)).size,8);
 assert.equal(new Set([...titles,...examples.map(c=>c.title)]).size,68);
 const kinds=calendar.map(c=>c.steps[0].type);
 assert.deepEqual([...'daglscmf'].map(k=>kinds.filter(t=>k===t).length),[12,9,9,9,6,6,6,3]);
 for(let i=23;i<23+365;i++){
  const days=Array.from({length:60},(_,j)=>caseFor('c'+(i+j)));
  assert.equal(new Set(days.map(c=>c.title)).size,60);
  const week=days.slice(0,7).map(c=>c.steps[0].type);
  assert.equal(new Set(week.slice(0,3)).size,3);
  assert.ok([3,4].includes(week.filter(k=>'lagc'.includes(k)).length));
  assert.ok(week.filter(k=>k==='c').length<=2);
 }
});
test('interactive tasks render and every wrong response has relevant feedback',()=>{
 for(const c of [caseFor('c22'),...calendar,...practiceCases]){
  assert.ok(c.level&&c.concept&&c.kind);
  for(const s of c.steps){
   assert.doesNotMatch(explore(s)+controls(s),/NaN|undefined/);
   let attempts=[];
   if(s.type==='s'){
     attempts=s.cards.map((_,i)=>s.correct.map((v,j)=>i===j?1-v:v));
   }else if(s.type==='l'){
     const range=Array.from({length:s.max+1},(_,i)=>i);
     assert.deepEqual(range.filter(n=>solveLab(s,n).ok),s.correct);
     attempts=range.map(i=>[i]);
   }else if(s.slider)attempts=[[750],[850]];
   else if(s.type==='offer')attempts=[[5],[6],[7],[8],[9],[10]];
   else attempts=Array.from({length:s.type==='c'?4:(s.options||s.labels).length},(_,i)=>[i]);
   if(s.type==='g'){
    const idx=s.values.findIndex(v=>s.mode==='peak'?v===Math.max(...s.values):s.mode==='low'?v===Math.min(...s.values):s.mode==='above'?v>s.limit:v<s.limit);
    assert.equal(idx,s.correct[0]);
   }
   if(s.type==='c')assert.ok(s.why.includes(equation(s,s.correct[0]))||s.unit==='months');
   for(const answer of attempts){
     if(s.type!=='s'&&s.correct.includes(answer[0]))continue;
     assert.ok(!matchesAnswer(s,answer));
     const feedback=explainMistake(s,answer);
     assert.ok(feedback&&feedback!==s.hint,c.title);
     assert.doesNotMatch(feedback,/undefined|NaN/);
   }
  }
 }
});
test('wrong answers remain reviewable after completion, reviews and replays grant no duplicate progress',()=>{
 const state={c22:{play:true,tries:0}};
 const mark=(...args)=>Object.assign(state.c22,recordAttempt(state.c22,...args));
 mark(0,false,false);mark(0,true,false);mark(1,true,false);mark(2,false,true);mark(2,true,true);
 assert.deepEqual(reviewItems(state,22).map(r=>r.i),[0,2]);
 assert.equal(state.c22.tries,3);
 mark(0,false,false,true);mark(0,true,false,true);mark(2,true,true);
 assert.deepEqual(reviewItems(state,22).map(r=>r.cleared),[true,false]);
 assert.equal(state.c22.tries,3);assert.ok(state.c22.done);
 assert.equal(reviewItems(state,21).length,0);
});
test('dashboard footer stays visible and all practice formats are linked',()=>{
 const main={querySelector(){return {value:'16'}},querySelectorAll(){return []}};
 showDashboard(main,22,{},'');
 assert.match(main.innerHTML,/<strong>About Fiscaily<\/strong>/);
 assert.doesNotMatch(main.innerHTML,/<summary>About/);
 for(const c of examples)assert.ok(main.innerHTML.includes('#challenge/'+c.id));
 assert.equal(catalogue(22).filter(c=>c.day>22).length,0);
});
