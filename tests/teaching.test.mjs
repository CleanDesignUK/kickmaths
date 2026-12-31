import test from 'node:test';
import assert from 'node:assert/strict';
import {newProfile,questionPool as pool,SKILLS,DAY,initialData,validateImport} from '../dist/engine.mjs';
import {answerMatches,fractionFormMessage} from '../dist/curriculum.mjs';
import {initLearning,recordLearning,nextAdaptive,independent} from '../dist/adaptive.mjs';
import {firstStep,promptFor,hintPanel} from '../dist/scaffold.mjs';
import {lesson} from '../dist/lesson.mjs';
import {rewardCandidate} from '../dist/rewards.mjs';
import {clockDelta} from '../dist/progression.mjs';
import {sameTask,followUps,evidenceMarkup} from '../dist/transfer.mjs';
import {tasks,reasoningTask,reasoningView,recordReason,history} from '../dist/reasoning.mjs';
import {schoolPlan} from '../dist/school.mjs';
import {responsePattern} from '../dist/patterns.mjs';
import {teachingYear} from '../dist/teaching-order.mjs';

const now=Date.parse('2026-12-21T12:00:00Z');
const profile=year=>Object.assign(initLearning(newProfile('Player',year)),{placementComplete:true});
const round=()=>({target:10,rows:[],seen:[],retries:[]});

test('all initial prompts work without reading the solution and all scaffold decisions have distinct options',()=>{
 let guided=0;
 for(const s of SKILLS)for(const q of pool(s.id)){
  const p={year:teachingYear(s.id)},clean={...q};
  delete clean.answer;delete clean.hint;
  assert.ok(promptFor(clean,p)?.length>10,s.id);
  assert.equal(promptFor(clean,p),promptFor(q,p));
  assert.deepEqual(firstStep(clean,p),firstStep(q,p));
  const step=firstStep(q,p);
  if(step){
   guided++;
   assert.equal(new Set(step.choices).size,2);
   assert.ok(step.choices[step.correct]);
   assert.ok(!hintPanel(q,p).includes('role="status"'));
   assert.match(hintPanel(q,p,step.correct),/Yes\./);
   assert.match(hintPanel(q,p,1-step.correct),/Look again/);
  }
  assert.doesNotMatch(hintPanel(q,p,0),/undefined|NaN|Infinity|null/,q.key);
 }
 assert.ok(guided>4000);
});
test('guided attempts stop the clock without awarding independent points',()=>{
 const p=profile(3),q=pool('bridgeAdd')[0],s={...round(),phase:'question',hintOpen:true};
 assert.equal(clockDelta(s,150),0);
 assert.equal(rewardCandidate(p,q,s,{correct:true,assisted:true,now}),0);
 recordLearning(p,q,true,true,3000,'m',now);
 assert.equal(p.learning.bridgeAdd.correct,0);
 assert.equal(p.facts[q.key].stage,0);
 assert.equal(independent({correct:true,assisted:true}),false);
});
test('all simplifications require lowest terms and ordinary fractions still accept equivalents',()=>{
 for(const q of pool('simplify6')){
  assert.equal(answerMatches(q,q.expression),false);
  assert.equal(answerMatches(q,q.answer),true);
  assert.match(fractionFormMessage(q,q.expression),/factor/);
  assert.match(lesson(q,{year:6}).steps.join(' '),/Multiply|Group/);
 }
 for(const q of pool('mixed5')){
  assert.equal(answerMatches(q,q.expression),false);
  assert.equal(answerMatches(q,q.answer),true);
 }
 const q={format:'fraction',answer:'1/2'};
 assert.ok(answerMatches(q,'2/4'));
 assert.ok(!answerMatches(q,'500000001/1000000000'));
 assert.ok(!answerMatches(q,'1/0'));
 assert.ok(!answerMatches(q,'0.5'));
});
test('coaching gives specific feedback only for matching wrong responses',()=>{
 const examples=[
  ['order6','3 + 4 × 5',23,35,'precedence'],
  ['ratio6','Red : blue = 2 : 3. Red = 12.',18,13,'ratio'],
  ['equation6','3 × x + 4 = 19',5,15,'opposite'],
  ['mean6','12, 8, 8, 9',9.25,37,'mean'],
  ['duration2','9:45 to 10:15',30,70,'minutes'],
  ['fracEq4','1/3 = ?/6',2,4,'scale'],
  ['money4','Pay £0.60. Cost £0.55.',.05,5,'unit']
 ];
 for(const [skillId,expression,answer,wrong,code] of examples){
  const q={skillId,expression,answer};
  assert.equal(responsePattern(q,wrong),code);
  assert.equal(responsePattern(q,answer),undefined);
  assert.equal(responsePattern(q,'999999'),undefined);
 }
 for(const s of SKILLS)for(const q of pool(s.id))assert.equal(responsePattern(q,q.answer),undefined);
});
test('clock jumps, factor pairs and fraction bars match the given quantities',()=>{
 for(const id of ['duration2','duration3','time4','timetable5'])for(const q of pool(id)){
  const l=lesson(q,{year:5});
  const total=[...l.visual.matchAll(/\+(\d+) min/g)].reduce((n,m)=>n+Number(m[1]),0);
  assert.equal(total,q.answer,JSON.stringify(q));
 }
 for(const q of pool('prime5')){
  const n=Number(q.expression),l=lesson(q,{year:5});
  const count=Array.from({length:n},(_,i)=>i+1).filter(x=>n%x===0).length;
  assert.equal(q.answer==='Prime',count===2);
  for(const [,a,b] of l.steps[0].matchAll(/(\d+) × (\d+)/g))assert.equal(+a*+b,n);
 }
 for(const id of ['fracOrder3','fracOrder5','fracOrder6'])for(const q of pool(id)){
  const [a,b,c,d]=q.expression.match(/\d+/g).map(Number);
  assert.equal(q.answer,a*d===b*c?'=':a*d>b*c?'>':'<');
  assert.ok(lesson(q,{year:6}).steps.at(-1).includes(q.answer));
 }
});
test('fresh evidence needs the same task, a new example and a separate delayed success',()=>{
 const p=profile(3),[a,b,c]=pool('bridgeAdd').filter(q=>q.a===8);
 assert.ok(!sameTask(a,{...a,key:'other',a:a.b,b:a.a}));
 const play=(q,at,assisted=false)=>p.sessions.push({rows:[{q,correct:true,hint:assisted,assisted}],endedAt:at});
 play(a,now,true);play(a,now+1);
 assert.equal(followUps(p,now+1)[0].solo,undefined);
 play(b,now+2);play(c,now+DAY);
 assert.equal(followUps(p,now+DAY)[0].later,undefined);
 play(c,now+DAY+3);
 assert.equal(followUps(p,now+DAY+3)[0].later,now+DAY+3);
 assert.match(evidenceMarkup(p,now+DAY+3,new Set(['bridgeAdd'])),/independently again/);
 play(c,now+2*DAY,true);
 assert.equal(followUps(p,now+2*DAY)[0].solo,undefined);
 assert.deepEqual(followUps(p,now+33*DAY),[]);
});
test('unfinished help transfers to a new eligible question, never hijacks a manual match',()=>{
 const p=profile(2),q=pool('mental2')[0];
 p.sessions=[{rows:[{q,correct:false,assisted:true}],endedAt:now-10000}];
 const s={...round(),rows:[{q:pool('place2')[0],correct:true},{q:pool('count2')[0],correct:true}]};
 const next=nextAdaptive(p,s,now,()=>.3);
 assert.equal(next.reason,'transfer');
 assert.ok(sameTask(q,next.q));
 assert.equal(nextAdaptive(p,{...s,manual:'odd2'},now).q.skillId,'odd2');
});
test('reasoning prompts stay within covered units and both routes have activities year-round',()=>{
 for(let seed=0;seed<12;seed++){
  const cards=tasks(seed);
  assert.equal(cards.length,36);
  assert.equal(new Set(cards.map(c=>c.id)).size,36);
  for(const c of cards){
   assert.notEqual(c.right,c.other);
   assert.notEqual(c.reason,c.trap);
   assert.doesNotMatch(reasoningView(c),/undefined|NaN|Infinity/);
   assert.ok(!reasoningView(c).includes(c.explain));
  }
 }
 for(let y=1;y<=9;y++){
  const p=y<=6?profile(y):Object.assign(profile(3),{pathway:'wales',step:y-6});
  for(let day=0;day<365;day+=7){
   const t=Date.parse('2026-09-01')+day*DAY,task=reasoningTask(p,t);
   assert.ok(task&&schoolPlan(p,t).past.includes(task.id),y+' '+day);
   if(y<=6)assert.equal(task.year,y);
  }
 }
});
test('reasoning records both decisions once and stays separate from fluency and XP',()=>{
 const p=profile(4),t=reasoningTask(p,now);
 t.answer=true;recordReason(p,t,now);
 assert.deepEqual(history(p,now),[]);
 t.chosenReason=false;recordReason(p,t,now);recordReason(p,t,now);
 assert.equal(history(p,now).length,1);assert.equal(history(p,now)[0].reason,false);
 assert.equal(p.sessions.length,0);assert.deepEqual(p.learning,{});
 const copy=validateImport({...initialData(),profiles:[p],activeId:p.id});
 assert.deepEqual(history(copy.profiles[0],now),history(p,now));
 assert.deepEqual(history({...p,year:5},now),[]);
});
test('successful Year 6 Coach matches vary the challenge and do not loop on earlier written methods',()=>{
 const p=profile(6),challenges=new Set();
 let prior=0;
 for(let i=0;i<12;i++){
  const s=round(),t=now+Math.floor(i/4)*DAY;
  for(let j=0;j<10;j++){
   const row=nextAdaptive(p,s,t,()=>.4);
   if(row.reason==='stretch')challenges.add(row.q.skillId);
   if(teachingYear(row.q.skillId)<6)prior++;
   s.rows.push({...row,correct:true});s.seen.push(row.q.key);
   recordLearning(p,row.q,true,false,1200,String(i),t);
  }
  p.sessions.push({...s,endedAt:t,complete:true});
 }
 assert.ok(prior<24,prior);assert.ok(challenges.size>=4);
});

test('missing numbers distinguish the starting whole from a missing part in every layout',()=>{
 const layouts=new Set();
 for(const q of pool('missing20')){
  const [left,op,right,,end]=q.expression.split(' ');
  const start=left==='?'&&op==='−',subtract=op==='−';
  layouts.add(op+left.startsWith('?'));
  const step=firstStep(q,{year:1}),m=lesson(q,{year:1});
  assert.equal(step.choices[step.correct],start?'The start':subtract?'What was taken away':'One part',q.expression);
  assert.match(step.why,start?/add back/i:/count|subtract/i);
  assert.equal(m.check,q.expression.replace('?',String(q.answer)));
  const part=Number(left==='?'?right:left);
  const expected=start?Number(end)+part:subtract?part-Number(end):Number(end)-part;
  assert.equal(q.answer,expected);
  assert.ok(m.steps.at(-1).endsWith('= '+expected));
  assert.ok(!answerMatches(q,String(expected+1)));
 }
 assert.equal(layouts.size,4);
});

test('undoing subtraction starts with the amount left and shows how to cross ten',()=>{
 const q=pool('missing20').find(q=>q.expression==='? − 6 = 13'),p={year:1};
 assert.doesNotMatch(hintPanel(q,p)+promptFor(q,p),/19|up to the total/);
 assert.match(lesson(q,p).steps.join(' '),/13.*add back 6.*13 \+ 6 = 19/i);
 const bridge=pool('missing20').find(q=>q.expression==='? − 6 = 5');
 assert.match(lesson(bridge,p).steps.join(' '),/5 \+ 5 = 10.*10 \+ 1 = 11/);
});

test('Coach regroups the new ten and explains each exchange only once',async()=>{
 const {lessonHTML}=await import('../dist/lesson.mjs');
 const q=pool('mental2').find(q=>q.expression==='98 + 2');
 assert.match(lesson(q,{year:2}).steps.join(' '),/8 \+ 2 = 10.*10 ones for 1 ten.*10 tens for 1 hundred.*98 \+ 2 = 100/);
 const zero=pool('colSub3').find(q=>q.a===1000&&q.b===27);
 const html=lessonHTML(zero,{year:4});
 assert.equal(html.split('Exchange 1 thousand for 10 hundreds').length,2);
 assert.match(html,/0 is smaller than 7.*10 − 7 = 3.*9 − 2 = 7.*973 \+ 27 = 1000/);
});
