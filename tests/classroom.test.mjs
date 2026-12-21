import test from 'node:test';
import assert from 'node:assert/strict';
import {questionPool,newProfile} from '../dist/engine.mjs';
import {lesson} from '../dist/lesson.mjs';
import {romanGroups} from '../dist/explanations.mjs';
import {initLearning,coachEntry,nextAdaptive,recordAttempt,competency,probeIds} from '../dist/adaptive.mjs';
import {methodEntry} from '../dist/difficulty.mjs';
import {schoolPlan} from '../dist/school.mjs';
const now=Date.parse('2026-12-21T12:00:00Z');
const pupil=year=>initLearning(newProfile('Class',year));
const match=()=>({seen:[],rows:[],target:10,retries:[]});
const row=(q,correct=true)=>({q,correct,ms:5000,assisted:false});
test('Roman numeral explanations split subtractive pairs before adding',()=>{
 assert.deepEqual(romanGroups('XCVIII').map(g=>g[1]),[90,5,1,1,1]);
 for(const id of ['roman4','roman5'])for(const q of questionPool(id)){
  const terms=romanGroups(q.expression);
  assert.equal(terms.reduce((s,g)=>s+g[1],0),q.answer);
  assert.ok(lesson(q).steps.join(' ').includes(String(q.answer)));
 }
});
test('sequence steps reconstruct the next number from two terms',()=>{
 for(const id of ['count1','count2','count3','count4','sequence5'])for(const q of questionPool(id)){
  if(!q.expression.includes('?'))continue;
  const [a,b]=q.expression.split(', ').map(Number);
  assert.equal(2*b-a,q.answer);
  const steps=lesson(q).steps.join(' ').replaceAll(',','');
  assert.ok(steps.includes(String(Math.abs(a-b)))&&steps.endsWith(String(q.answer)),steps);
 }
});
test('place-value and number-line explanations agree with the diagram',()=>{
 for(const id of ['estimate3','numberline2','numberline4'])for(const q of questionPool(id)){
  const {lo,hi,value}=q.visual;
  assert.equal(value,q.answer);
  assert.ok(Number.isInteger((value-lo)/((hi-lo)/10)));
  assert.ok(lesson(q).steps.at(-1).replaceAll(',','').endsWith('= '+value));
 }
 for(const id of ['place2','place3','place4','place6','place7'])for(const q of questionPool(id)){
  const power=q.power||q.visual.power,n=q.a||q.visual.value;
  assert.equal(Math.floor(n/power)%10*power,q.answer);
  assert.ok(lesson(q).steps.at(-1).replaceAll(',','').endsWith('= '+q.answer));
 }
});
test('signed number steps and temperatures cross zero in the right direction',()=>{
 for(const id of ['negative4','negative5','negative6'])for(const q of questionPool(id)){
  const [x,y]=q.expression.match(/-?\d+/g).map(Number);
  const expected=id==='negative6'?y-x:x+(q.expression.includes('+')?y:-y);
  assert.equal(expected,q.answer);
  const m=lesson(q);
  assert.ok(m.visual.includes(id==='negative6'||expected>x?'→':'←'));
  assert.ok(m.steps.at(-1).includes('= '+expected));
 }
});
test('every fraction-to-decimal conversion and pack calculation has a valid inverse',()=>{
 for(const q of questionPool('fracDecimal6')){
  const [a,b]=q.expression.split('/').map(Number);
  assert.ok(Math.abs(q.answer*b-a)<1e-9);
  assert.ok(lesson(q).check.endsWith('= '+a));
 }
 for(const id of ['problems5','problems6'])for(const q of questionPool(id)){
  const [n,k,used]=q.expression.match(/\d+/g).map(Number);
  assert.equal((q.answer+used)/n,k);
  assert.ok(lesson(q).check.endsWith('= '+k));
 }
});
test('warm-up avoids trivial place values and zero identities across all six years',()=>{
 for(let y=1;y<=6;y++){
  const p=pupil(y),ids=probeIds(p,now);
  for(let k=0;k<ids.length;k++)for(const rng of [0,.33,.74,.999]){
   const {q}=nextAdaptive(p,{...match(),placement:true,probeIndex:k},now,()=>rng);
   if(q.op==='place'||q.visual?.type==='placeBoard'){
    assert.ok((q.power||q.visual.power)>1);
    assert.notEqual(q.answer,0);
   }
   if(q.visual?.type==='smallCalculation')assert.ok(q.visual.a>=2&&q.visual.b>=2);
  }
 }
});
test('four independent successes can extend a diagnostic by one step without granting mastery',()=>{
 const p=pupil(6),q=questionPool('colAdd0')[0],wins=questionPool('metric6').slice(0,4).map(q=>row(q));
 recordAttempt(p,{...row(q),reason:'probe'},'warm',now);
 assert.equal(coachEntry(p,'colAdd4',wins,now),'colAdd1');
 assert.equal(competency(p,'colAdd0',now).secure,false);
 assert.equal(methodEntry(p,'colAdd4',now),'colAdd0');
 assert.equal(coachEntry(p,'colAdd4',[...wins.slice(1),{...row(q),assisted:true}],now),'colAdd0');
 recordAttempt(p,row(questionPool('colAdd1')[0],false),'miss',now);
 assert.equal(coachEntry(p,'colAdd4',wins,now),'colAdd0');
});
test('an early Year 1 match reuses available skills before unlocking future material',()=>{
 const t=Date.parse('2026-09-06T12:00:00Z'),p=pupil(1),plan=schoolPlan(p,t);
 const s=match();
 for(let i=0;i<10;i++){
  const item=nextAdaptive(p,s,t,()=>.4);
  assert.ok(plan.past.includes(item.q.skillId),item.q.skillId);
  const r={...item,...row(item.q,false)};
  recordAttempt(p,r,'game',t);
  s.rows.push(r);s.seen.push(r.q.key);
 }
});
test('an overdue retry cannot immediately follow two Roman numeral questions',()=>{
 const p=pupil(4),s=match(),[a,b,c]=questionPool('roman4');
 s.rows=[row(a,false),row(b,false)];s.seen=[a.key,b.key];s.retries=[{q:c,at:2}];
 assert.notEqual(nextAdaptive(p,s,now).q.skillId,'roman4');
});
