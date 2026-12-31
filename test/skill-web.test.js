import {test} from 'node:test';
import assert from 'node:assert/strict';
import {treePage,topics,progress,prerequisite} from '../public/course.js';
import {parents,routes,labs,units} from '../public/curriculum.js';

test('six branches, 24 units and every persistent lesson ID appear exactly once',()=>{
 assert.deepEqual([0,...routes.flat()].sort((a,b)=>a-b),topics.map((_,i)=>i));
 assert.equal(units.flat().length,24);
 const markup=treePage({},null);
 assert.equal(markup.match(/data-id=/g).length,49);
 const all=Object.fromEntries(topics.map((_,i)=>['s'+i,{play:true,done:true}]));
 assert.deepEqual(progress(all).scores,[8,8,8,8,8,8]);
 assert.equal(progress(all).complete.size,49);
});
test('original sequence preserved, each fork unlocks independently',()=>{
 for(const [a,b,c,d,e,f,g,h] of routes){
  assert.deepEqual([a,b,c,d,e,f,g,h].map(i=>parents[i]),[0,a,b,c,a,e,b,g]);
  const done=new Set([0,a]);
  assert.equal(prerequisite(b,done),null);
  assert.equal(prerequisite(e,done),null);
  assert.equal(prerequisite(f,done),e);
  assert.equal(prerequisite(h,done),b);
  assert.equal(prerequisite(d,done),b);
 }
});
test('49 readings, finite simulations, locked previews, answer forms and review states',()=>{
 const state={};
 for(const [n,lesson] of topics.entries()){
  const [story,,,min,max,step,start,,,fn,formula]=labs[n];
  assert.ok(story && formula && step>0 && start>=min && start<=max && Number.isFinite(lesson[3]));
  for(let x=min;x<=max;x+=step)assert.ok(Number.isFinite(fn(x)));
  if(n)assert.doesNotMatch(treePage({},n),/id="tree-answer"/);
  const html=treePage(state,n);
  assert.match(html,/id="tree-answer"/);
  assert.doesNotMatch(html,/undefined|NaN/);
  state['s'+n]={play:true,done:true};
  assert.match(treePage(state,n),/Skill complete/);
 }
});
