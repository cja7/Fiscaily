import test from 'node:test';
import assert from 'node:assert/strict';
import { caseFor, matchesAnswer, launchDay, practiceCases } from '../public/cases.js';
import { catalogue, todayKey, showDashboard } from '../public/dashboard.js';
import { progress, topics } from '../public/course.js';
import { dayAt } from '../public/data.js';

test('Dec 26 starts with the new case without replacing the old worksheet',()=>{
  const current=dayAt(new Date('2026-12-26T15:00:00Z'));
  assert.equal(current,launchDay);
  assert.equal(caseFor(todayKey(current)).title,'What’s a company worth?');
  const past=catalogue(current);
  assert.equal(past.filter(x=>!x.key.startsWith('c')).length,23);
  assert.equal(past.find(x=>x.key==='22').title,'Profit margin');
  assert.equal(new Set(past.map(s=>s.key)).size,past.length);
  assert.equal(caseFor('c23').title,'The free trial rush');
  assert.equal(todayKey(21),'21');
});
test('each scheduled question and practice case has a valid answer for one year',()=>{
  const year=Array.from({length:365},(_,i)=>caseFor('c'+(i+launchDay)));
  assert.ok(new Set(year.map(i=>i.kind)).size>=7);
  assert.equal(practiceCases.length,14);
  for(const c of [...year,...practiceCases]) {
    assert.ok(c.steps.length>0&&c.mins>0);
    assert.deepEqual(c,caseFor(c.key));
    for(const s of c.steps) {
      assert.ok(s.q && s.why && s.hint && s.story);
      assert.ok(matchesAnswer(s,s.correct));
      assert.ok(!matchesAnswer(s,[]));
      if(s.slider) {
        assert.equal(s.correct[0]%25,0);
        assert.ok(s.correct[0]>=500 && s.correct[0]<=1500);
        assert.equal((s.coupon||40)*100/s.correct[0],s.coupon?4:5);
      } else if(s.options) {
        assert.ok(s.correct.every(n=>s.options[n]));
        assert.equal(new Set(s.options).size,s.options.length);
        assert.ok(!matchesAnswer(s,s.options.map((_,i)=>i).filter(i=>!s.correct.includes(i))));
      }
    }
  }
});
test('legacy credits survive case completion without granting unrelated tree skills',()=>{
  const old={22:{play:true,done:true,tries:2,finished:22},s5:{play:true,done:true,tries:1,finished:20}};
  const result=progress({...old,c22:{step:3,play:true,done:true,started:22,finished:23,tries:1}});
  assert.deepEqual(result.complete,progress(old).complete);
  assert.equal(result.activity.get(22).length,2);
  assert.equal(result.activity.get(23)[0].title,caseFor('c22').title);
  assert.equal(topics.length,49);
});
test('the dashboard handles first visits, earlier progress, calendar changes and future dates',()=>{
  for(const day of [22,23,24,25,26,27,28,29,30,31,32,134,211,365,498]) {
    const els={}; const main={querySelector(s){return els[s]??={value:'16'}},querySelectorAll(){return []}};
    showDashboard(main,day,{},'');
    assert.ok(main.innerHTML.includes('0 of 7 days'));
    assert.ok(!main.innerHTML.includes('undefined'));
    assert.equal((els['#activity'].innerHTML.match(/data-day=/g)||[]).length,112);
    assert.ok(els['#activity'].innerHTML.includes('data-day="'+day+'" class="d0 currentday"'));
    showDashboard(main,day,{c22:{play:true,done:true,finished:day,tries:1}},'');
    assert.ok(main.innerHTML.includes('1 of 7 days'));
    assert.ok(main.innerHTML.includes('100%'));
  }
});
test('the valuation case uses the displayed figures and the old brand case is absent',()=>{
  const sample=caseFor('c'+launchDay);
  assert.ok(sample.valuation);
  const ev=7*8;
  const equity=ev-12+4;
  const revised=7*6-12+4;
  assert.deepEqual(sample.steps.slice(0,2).map(s=>s.options[s.correct[0]]),[ev,equity].map(n=>'$'+n+' million'));
  assert.equal(sample.steps[2].correct[0]*7-12+4,revised);
  assert.equal(caseFor('mcd'),undefined);
  assert.doesNotMatch(JSON.stringify(catalogue(launchDay+365)),/mcdonald|franchise|mcd123/i);
});
