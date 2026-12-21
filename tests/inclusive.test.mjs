import test from 'node:test';
import assert from 'node:assert/strict';
import {questionPool,newProfile,DAY,initialData,validateImport} from '../dist/engine.mjs';
import {initLearning,recordAttempt,nextAdaptive,independent,recentDifficulty} from '../dist/adaptive.mjs';
import {answerMatches,validDrawing,pairValues,parseNumber} from '../dist/curriculum.mjs';
import {parentReport} from '../dist/parent-report.mjs';
import {parentOverview} from '../dist/academy-ui.mjs';
import {diagram} from '../dist/visuals.mjs';
import {schoolPlan} from '../dist/school.mjs';
import {routeIds} from '../dist/wales.mjs';
import {followUps} from '../dist/transfer.mjs';
import {practicePool} from '../dist/difficulty.mjs';
const now=Date.parse('2026-12-21T12:00:00Z');
const pupil=y=>Object.assign(initLearning(newProfile('Player',y)),{placementComplete:true});
const fresh=()=>({rows:[],seen:[],target:10,retries:[]});
const attempt=(q,correct,extra={})=>({q,correct,assisted:false,ms:2500,reason:'new',...extra});
function play(p,s,correct,extra={}){
 const sel=nextAdaptive(p,s,now,()=>.45);
 const row=attempt(sel.q,correct,{...sel,...extra});
 recordAttempt(p,row,'session',now);
 s.seen.push(row.q.key);s.rows.push(row);
 return row;
}
test('01–03 a supported pupil gets a bounded bridge with distinct examples and no acceleration from this alone',()=>{
 for(let year=1;year<=6;year++){
  const p=pupil(year),s=fresh();
  for(let i=0;i<10;i++)play(p,s,false);
  const steps=s.rows.filter(r=>r.reason==='bridge');
  assert.ok(steps.length>0&&steps.length<=3);
  for(const row of steps)assert.ok(!s.seen.slice(0,s.rows.indexOf(row)).includes(row.q.key));
  assert.equal(s.rows.some(r=>r.reason==='stretch'),false);
  const r=fresh();r.rows=questionPool('add10').slice(0,4).map(q=>attempt(q,true,{reason:'bridge'}));
  assert.notEqual(play(p,r,true).reason,'stretch');
 }
});
test('04–06 opt-in challenges step back after help or mistakes without grading the preview as ordinary work',()=>{
 for(let y=1;y<=6;y++)for(const how of ['help','miss','solo']){
  const p=pupil(y),s={...fresh(),stretch:true};
  const first=play(p,s,how!=='miss',{assisted:how==='help'});
  assert.equal(first.reason,'stretch');
  assert.equal(p.learning[first.q.skillId],undefined);
  assert.equal(p.facts[first.q.key],undefined);
  assert.equal(parentReport(p,now).priorities.length,0);
  assert.equal(p.previews[0].solo,how==='solo');
  assert.match(parentOverview(p,now),/Extra challenges/);
  if(how!=='solo'){
   const next=play(p,s,true);
   assert.equal(next.reason,'return');
   assert.ok(schoolPlan(p,now).past.includes(next.q.skillId));
   assert.notEqual(play(p,{...fresh(),stretch:true},true).q.skillId,first.q.skillId);
  }
  assert.equal(p.year,y);
 }
});
test('07 a child exploring a future year does not get it listed as a current gap',()=>{
 const p=pupil(2);
 for(const q of questionPool('ratio6').slice(0,3))recordAttempt(p,attempt(q,false),'one',now);
 assert.equal(parentReport(p,now).priorities.length,0);
 assert.equal(p.learning.ratio6.n,3);
});
test('08 Welsh support remains inside the chosen step even after repeated errors',()=>{
 for(let step=1;step<=3;step++){
  const p=Object.assign(pupil(6),{pathway:'wales',step}),s=fresh();
  for(let i=0;i<10;i++)assert.ok(routeIds(p).includes(play(p,s,false).q.skillId));
 }
});
test('09 new fractions have one equal part shaded in different places',()=>{
 const bank=questionPool('fraction1');
 assert.equal(bank.length,12);
 for(const q of bank){
  assert.equal(q.answer,'1/'+q.visual.d);
  assert.equal((diagram(q.visual).match(/class="filled"/g)||[]).length,1);
  assert.ok((q.visual.offset||0)<q.visual.d);
 }
});
test('10 a pupil must sometimes describe the box relative to the ball',()=>{
 const bank=questionPool('position1');
 assert.equal(bank.length,8);
 for(const q of bank)assert.equal(q.answer,q.prompt.includes('box')?{left:'right',right:'left',above:'below',below:'above'}[q.visual.direction]:q.visual.direction);
});
test('11–12 non-visual counters and colour-independent bar comparisons give the operands',()=>{
 for(const q of questionPool('objects1'))assert.equal((diagram(q.visual).match(/aria-label="([^"]+)"/)[1].match(/\bball\b/g)||[]).length,q.answer);
 for(const q of questionPool('measure1').filter(q=>q.visual?.type==='compareBars')){
  assert.match(q.prompt,/bar A/);
  assert.ok(diagram(q.visual).includes('Bar A is '+q.visual.a));
 }
});
test('13–14 do not misread punctuation in thousands, decimals or negative coordinates',()=>{
 assert.equal(parseNumber('12,345.06'),12345.06);
 for(const bad of ['1,2','2,,000','6%7','2,'])assert.ok(Number.isNaN(parseNumber(bad)));
 assert.deepEqual(pairValues('(−3, 5)'),[-3,5]);
 for(const bad of ['1 2,5','(2,5','(2,5))','2,','2,3,4'])assert.equal(pairValues(bad),null);
});
test('15 accept every non-collinear unit triangle, including half-square area',()=>{
 for(const corners of [[[0,0],[1,0],[0,1]],[[1,1],[1,0],[0,1]],[[3,2],[3,3],[4,2]]])assert.ok(validDrawing(corners,3));
 assert.ok(!validDrawing([[0,0],[1,1],[2,2]],3));
 assert.ok(!validDrawing([[0,0],[0,0],[1,1]],3));
});
test('16 empty bars do not mean zero',()=>{
 assert.equal(answerMatches({format:'bars',answer:[0,2]},['',2]),false);
 assert.equal(answerMatches({format:'bars',answer:[0,2]},[0,2]),true);
});
test('17–19 a slip on one question, help, and delayed performance are distinct',()=>{
 const p=pupil(3),[a,b,c]=questionPool('add10').filter(q=>q.a===2&&q.b>=3);
 const helped=attempt(a,true,{assisted:true});
 assert.equal(independent(helped),false);
 for(let i=0;i<3;i++)recordAttempt(p,helped,'first',now);
 assert.equal(recentDifficulty(p,'add10',now),false);
 p.sessions=[{rows:[helped,attempt(b,true)],endedAt:now},{rows:[attempt(c,true)],endedAt:now+DAY}];
 assert.equal(followUps(p,now)[0].later,undefined);
 assert.equal(followUps(p,now+DAY)[0].later,now+DAY);
});
test('20 progress survives reload with pace preference and preview history isolated by profile',()=>{
 const p=pupil(5),other=pupil(1);
 p.ownPace=true;play(p,{...fresh(),stretch:true},true);
 const result=validateImport(JSON.parse(JSON.stringify({...initialData(),profiles:[p,other]})));
 assert.equal(result.profiles[0].previews.length,1);
 assert.equal(result.profiles[0].ownPace,true);
 assert.equal(result.profiles[1].previews,undefined);
 assert.equal(result.profiles[1].ownPace,undefined);
});
test('21 a tiny first variant cannot lock a pupil out of the next type of problem',()=>{
 const p=pupil(2),id='frac2',first=practicePool(p,id,now)[0].variant;
 for(const q of questionPool(id).filter(q=>q.variant===first))recordAttempt(p,attempt(q,true),'r',now);
 assert.notEqual(practicePool(p,id,now)[0].variant,first);
});
