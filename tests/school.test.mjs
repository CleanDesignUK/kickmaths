import test from 'node:test';
import assert from 'node:assert/strict';
import {newProfile,SKILLS,questionPool,DAY,validateImport,initialData} from '../dist/engine.mjs';
import {syllabusIds,answerMatches} from '../dist/curriculum.mjs';
import {blocks,schoolPlan,calendar} from '../dist/school.mjs';
import {confirmSchool,metrics} from '../dist/insights.mjs';
import {responsePattern,patterns} from '../dist/patterns.mjs';
import {initLearning,nextAdaptive,recordLearning,probeIds,schedule} from '../dist/adaptive.mjs';
import {reportContent} from '../dist/academy-ui.mjs';
import {practicePool} from '../dist/difficulty.mjs';
const date=s=>Date.parse(s+'T12:00:00Z');
const now=date('2027-01-06');
const make=y=>initLearning(newProfile('Trial',y));
const match=()=>({rows:[],seen:[],target:10,retries:[]});
test('UK calendar follows BST, adjacent school years and actual holiday boundaries',()=>{
 assert.equal(calendar(Date.parse('2026-08-31T23:01:00Z')).year,2026);
 for(const [s,index,holiday] of [
  ['2026-10-23',0,false],['2026-10-26',0,true],['2026-11-02',1,false],
  ['2026-12-21',1,true],['2027-01-04',2,false],['2027-02-17',2,true],
  ['2027-03-25',3,false],['2027-03-26',3,true],['2027-04-12',4,false],
  ['2027-05-03',4,true],['2027-06-07',5,false],['2027-07-22',5,true],
  ['2027-09-01',0,false],['2028-04-17',3,true],['2028-04-18',4,false]
 ]){
  const c=calendar(date(s));assert.deepEqual([c.index,c.holiday],[index,holiday],s);
 }
 assert.ok(calendar(date('2031-04-15')).approx);
 assert.equal(schoolPlan(make(6),date('2031-04-15')).exam,null);
});
const starts=['2026-09-02','2026-11-02','2027-01-04','2027-02-22','2027-04-12','2027-06-07'];
const anchors=[
 ['objects1','sub10','words1','count1','groups1','count1'],
 ['place2','threeAdd2','money2','groups2','frac2','data2'],
 ['place3','colAdd2','mulWritten3','fracRead3','fracCalc3','clock3'],
 ['place4','colAdd3','mul4','fracEq4','decimalOrder4','time4'],
 ['place6','factors5','mul5','decimalFrac5','angles5','decimalCalc5'],
 ['place7','order6','ratio6','percent6','nets6','equation6']
];
for(let y=1;y<=6;y++){
 test('Year '+y+' includes all practice families, in the intended teaching blocks',()=>{
  const mapped=new Set();
  for(let i=0;i<6;i++){
   const plan=schoolPlan(make(y),date(starts[i]));
   assert.ok(plan.focus.ids.includes(anchors[y-1][i]),plan.focus.title);
   for(const part of blocks(y,i))for(const id of part.ids)mapped.add(id);
  }
  assert.deepEqual(mapped,new Set(syllabusIds(y)));
  for(let t=date('2026-09-01');t<date('2028-09-01');t+=DAY){
   const plan=schoolPlan({year:y},t);
   assert.ok(plan.focus.ids.length&&plan.next.ids.length&&plan.past.length);
  }
 });
 test('Year '+y+' warm-ups and Coach rounds run across all terms and holidays',()=>{
  for(const s of [...starts,'2026-12-21','2027-03-30','2027-05-05','2027-08-15']){
   const t=date(s),p=make(y),r=match();
   r.placement=true;r.startedAt=t;
   for(let i=0;i<12;i++){
    r.probeIndex=i;
    const item=nextAdaptive(p,r,t,()=>.42);
    assert.equal(item.q.skillId,probeIds(p,t)[i]);r.seen.push(item.q.key);
    recordLearning(p,item.q,true,false,1000,'check',t,true);
   }
   p.placementComplete=true;
   const m=match();
   for(let i=0;i<10;i++){
    const item=nextAdaptive(p,m,t,()=>.42);
    assert.ok(item.q?.key,s);m.seen.push(item.q.key);
    m.rows.push({...item,correct:i%4!==1});
    recordLearning(p,item.q,i%4!==1,false,1000,'game',t);
   }
   assert.match(reportContent(p,undefined,t),/Half-term skills secure/);
  }
 });
}
test('school year is stable when practice advances, overrides expire, old backups keep progress',()=>{
 const p=make(4);confirmSchool(p,4,3,now);p.year=5;
 assert.equal(schoolPlan(p,now).school,4);
 assert.equal(schoolPlan(p,now).index,3);
 assert.equal(schoolPlan(p,date('2027-09-01')).index,0);
 assert.equal(schoolPlan(p,date('2027-05-10')).exam.limit,0);
 const raw=initialData();raw.profiles=[p];delete p.schoolYear;
 recordLearning(p,questionPool('place4')[0],true,false,100,'one',now);
 const restored=validateImport(JSON.parse(JSON.stringify(raw))).profiles[0];
 assert.equal(restored.schoolYear,5);assert.equal(restored.learning.place4.n,1);
});
test('KS2 maths and tables preparation has dated stages, no stale windows or fabricated results',()=>{
 for(const [s,n] of [['2027-01-05',0],['2027-02-18',0],['2027-03-01',1],['2027-03-22',2],['2027-04-26',3],['2027-05-07',1],['2027-05-14',0]])
  assert.equal(schoolPlan(make(6),date(s)).exam.limit,n,s);
 const p=make(4),t=date('2027-05-20');
 assert.equal(schoolPlan(p,t).exam.start,'2027-06-07');
 assert.equal(schoolPlan(p,date('2027-06-18')).exam.finished,false);
 assert.equal(schoolPlan(p,date('2027-06-19')).exam.finished,true);
 const q=nextAdaptive(p,match(),t,()=>.6).q;
 assert.equal(q.op,'×');assert.equal(q.factFormat,'multiply');
 assert.equal(schedule(make(6),[],date('2027-04-20')).label,'SATs practice');
 assert.equal(schedule(make(6),Array(8).fill({}),date('2027-05-20')).label,'Next steps');
});
test('every generated answer round-trips, with finite values and no long floating-point artefacts',()=>{
 let count=0;
 for(const skill of SKILLS){
  const qs=questionPool(skill.id);assert.ok(qs.length,skill.id);
  for(const q of qs){
   assert.ok(answerMatches(q,q.format==='drawing'?true:q.answer),q.key);
   assert.doesNotMatch(JSON.stringify([q.answer,q.expression,q.hint]),/NaN|undefined|Infinity|\.\d{7}/,q.key);
   if(q.options)assert.ok(q.options.map(String).includes(String(q.answer)),q.key);
   count++;
  }
 }
 assert.ok(count>10000);console.log('Verified generated answer formats:',count);
});
test('independent calculation checks for adjusted bounds and division families',()=>{
 for(const [id,max] of [['compare1',20],['compare2',100],['compare4',9999]]){
  for(const q of questionPool(id)){
   const [a,b]=q.expression.replaceAll(',','').split('?').map(Number);
   assert.ok(Math.max(a,b)<=max&&Math.min(a,b)>=0);assert.equal(q.answer,a>b?'>':a<b?'<':'=');
  }
 }
 for(const q of questionPool('mental3'))assert.ok(q.answer>=0&&q.answer<=1000);
 for(const q of questionPool('mental2'))assert.ok(q.answer>=0&&q.answer<=100);
 assert.ok(practicePool(make(4),'divide4',now).every(q=>q.format!=='remainder'));
 assert.ok(questionPool('divide4').some(q=>q.format==='remainder'));
 for(const q of questionPool('divide4')){
  const [a,b]=q.expression.split(' ÷ ').map(Number);
  assert.equal(String(q.answer),String(Math.floor(a/b))+(a%b?' r '+a%b:''));
 }
 for(const q of questionPool('contextDiv5')){
  const [a,b]=q.expression.match(/\d+/g).map(Number);assert.ok(b<=9);
  assert.equal(q.answer,q.prompt.includes('full')?Math.floor(a/b):Math.ceil(a/b));
 }
 for(const q of questionPool('problems6')){
  const [a,b,c]=q.expression.match(/\d+/g).map(Number);assert.ok(b<=99);assert.equal(q.answer,a*b-c);
 }
 const decimals=questionPool('round6').filter(q=>q.format==='decimal');
 assert.ok(decimals.length>=20);
 for(const q of decimals){
  const scale=q.prompt.endsWith('hundredth')?100:q.prompt.endsWith('tenth')?10:1;
  assert.equal(q.answer,Math.round((+q.expression+1e-10)*scale)/scale);
 }
});
test('specific response patterns require repeated independent evidence and clear after success',()=>{
 const p=make(3);
 assert.equal(responsePattern({a:52,b:28,op:'−',answer:24},36),'exchange');
 assert.equal(responsePattern({a:52,b:28,op:'−',answer:24},24),undefined);
 assert.equal(responsePattern({a:12,b:8,op:'+',answer:20},10),'carry');
 assert.equal(responsePattern({expression:'1/4 + 2/4',answer:'3/4'},'3/8'),'fraction');
 const qs=questionPool('colSub1').slice(0,2);
 for(const q of qs)recordLearning(p,q,false,false,2000,'abc',now).recent.at(-1).pattern='exchange';
 assert.equal(patterns(p,now).length,1);
 assert.equal(schedule(p,[{}],now).id,'colSub1');
 assert.equal(patterns(p,now+31*DAY).length,0);
 for(const q of qs)recordLearning(p,q,true,false,1000,'def',now+1);
 assert.equal(patterns(p,now+1).length,0);
});
test('weekly practice includes untimed responses and delayed recall uses the preceding attempt',()=>{
 const p=make(5),q=questionPool('place6')[0];
 const add=(d,assisted)=>p.sessions.push({endedAt:now-d*DAY,elapsed:0,rows:[{q,correct:true,assisted,ms:20000}]});
 add(18,false);add(3,false);add(0,true);
 const m=metrics(p,now);
 assert.deepEqual(m.delayed,[true]);assert.deepEqual(m.attempts,[true,true,false]);assert.equal(m.seconds,20);
});
