import test from 'node:test';
import assert from 'node:assert/strict';
import {newProfile,questionPool} from '../dist/engine.mjs';
import {initLearning,recordLearning,nextAdaptive,probeIds} from '../dist/adaptive.mjs';
import {teachingYear} from '../dist/teaching-order.mjs';
import {schoolPlan} from '../dist/school.mjs';
import {practicePool,questionDemand} from '../dist/difficulty.mjs';
import {parentOverview} from '../dist/academy-ui.mjs';
import {readFileSync} from 'node:fs';
const now=Date.parse('2026-12-21T12:00:00Z');
const pupil=y=>Object.assign(initLearning(newProfile('Player',y)),{placementComplete:true});
const match=options=>({target:10,rows:[],seen:[],retries:[],...options});
function shoot(p,s,t,answer={correct:true}){
 const r=nextAdaptive(p,s,t,()=>.47);
 s.seen.push(r.q.key);s.rows.push({...r,...answer});
 recordLearning(p,r.q,answer.correct,answer.assisted,1000,'test',t,false,answer.unknown);
 return r;
}
test('Next game precedes the presentation and secondary options',()=>{
 const code=readFileSync('dist/app.mjs','utf8').split('function renderResult()')[1].split('function confetti')[0];
 assert.match(code,/header\(false\)/);
 assert.match(code,/data-action="next-match">Next game/);
 for(const part of ['harder-game','fullTimeShowcase','result-locker','result-home'])assert.ok(code.indexOf('next-match')<code.indexOf(part));
});
test('holiday practice can move beyond the warm-up and samples the current year',()=>{
 for(let y=3;y<=6;y++){
  const p=pupil(y),s=match(),ids=probeIds(p,now);
  assert.ok(ids.filter(id=>teachingYear(id)===y).length>=6);
  for(const id of ids)recordLearning(p,questionPool(id)[0],true,false,1000,'warm',now,true);
  for(let i=0;i<10;i++)shoot(p,s,now);
  assert.ok(s.rows.some(r=>r.reason!=='stretch'&&!ids.includes(r.q.skillId)));
  assert.ok(s.rows.filter(r=>teachingYear(r.q.skillId)===y).length>=6);
 }
});
test('independent wins earn a preview, a miss returns to familiar practice and blocks further previews',()=>{
 for(let y=1;y<=6;y++){
  const p=pupil(y),s=match(),plan=schoolPlan(p,now);
  for(let i=0;i<4;i++)shoot(p,s,now);
  const item=shoot(p,s,now,{correct:false});
  assert.equal(item.reason,'stretch');assert.ok(!plan.past.includes(item.q.skillId));
  const back=shoot(p,s,now);
  assert.equal(back.reason,'return');assert.ok(plan.past.includes(back.q.skillId));
  for(let i=6;i<10;i++)assert.notEqual(shoot(p,s,now).reason,'stretch');
  assert.equal(p.year,y);
 }
});
test('a requested challenge adjusts after help, a skip or a wrong answer across term dates and both pathways',()=>{
 for(const date of ['2026-09-07','2026-12-21','2027-02-24','2027-04-19','2027-07-26']){
  const t=Date.parse(date);
  for(let y=1;y<=9;y++){
   const p=y<=6?pupil(y):Object.assign(pupil(4),{pathway:'wales',step:y-6});
   for(const answer of [{correct:false},{correct:true,assisted:true},{correct:false,unknown:true}]){
    const s=match({stretch:true}),q=shoot(p,s,t,answer),back=shoot(p,s,t);
    assert.equal(q.reason,'stretch');assert.equal(back.reason,'return');
    assert.notEqual(q.q.skillId,back.q.skillId);
    assert.ok(schoolPlan(p,t).past.includes(back.q.skillId));
    if(y>6)assert.ok(schoolPlan(p,t).past.includes(q.q.skillId));
   }
  }
 }
});
test('assisted answers cannot earn stretch and manual practice stays on topic',()=>{
 const p=pupil(6),s=match();
 for(let i=0;i<4;i++)shoot(p,s,now,{correct:true,assisted:true});
 assert.notEqual(shoot(p,s,now).reason,'stretch');
 const manual=match({manual:'ratio6',stretch:true});
 for(let i=0;i<10;i++)assert.equal(shoot(p,manual,now).q.skillId,'ratio6');
});
test('strong independent evidence moves the difficulty floor up',()=>{
 const p=pupil(5),id='colAdd4';
 const floor=()=>Math.min(...practicePool(p,id,now).map(questionDemand));
 const before=floor();
 for(const q of questionPool(id).slice(0,5))recordLearning(p,q,true,false,900,'one',now);
 assert.ok(floor()>before);
});
test('Parents shows evidence, distinguishes isolated errors and offers a drill',()=>{
 const p=pupil(5);
 for(const q of questionPool('prime5').slice(0,3))recordLearning(p,q,true,false,1200,'one',now);
 const qs=questionPool('mental5');
 recordLearning(p,qs[0],false,false,1200,'one',now);
 const a=parentOverview(p,now);
 assert.match(a,/Strengths/);assert.match(a,/3\/3 independently correct/);assert.match(a,/One question/);
 recordLearning(p,qs[1],false,false,1200,'one',now);
 const b=parentOverview(p,now);
 assert.match(b,/Areas to improve/);assert.match(b,/0\/2 independently correct/);
 assert.match(b,/What to practise next/);assert.match(b,/support-practice/);
});
