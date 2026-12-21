import test from 'node:test';
import assert from 'node:assert/strict';
import {newProfile,questionPool,skillById,SKILLS,initialData,validateImport,DAY} from '../dist/engine.mjs';
import {lesson,lessonHTML} from '../dist/lesson.mjs';
import {schoolPlan} from '../dist/school.mjs';
import {routeIds,groupsFor} from '../dist/wales.mjs';
import {fixtures,fixtureOptions,form,weekPlan,collection,monday} from '../dist/training.mjs';
import {initLearning,probeIds,nextAdaptive,recordLearning} from '../dist/adaptive.mjs';
import {parentReport} from '../dist/parent-report.mjs';
import {sheetItems,worksheet} from '../dist/worksheets.mjs';
import {reportContent,syllabusView} from '../dist/academy-ui.mjs';
import {yearProgress} from '../dist/promotion.mjs';
import {readFileSync} from 'node:fs';
const now=Date.parse('2027-01-06T14:00:00Z');
const player=(year,step)=>Object.assign(initLearning(newProfile('Private nickname',year)),{placementComplete:true,...step?{pathway:'wales',step}:{}});
const round=()=>({seen:[],rows:[],target:10,retries:[]});
test('Coach renders every generated family, with a real method or diagram',()=>{
 let count=0;
 for(const skill of SKILLS)for(const q of questionPool(skill.id)){
  const p={year:skill.year||3};
  const m=lesson(q,p);
  assert.ok(m.steps.length||m.visual,q.key);
  assert.doesNotMatch(lessonHTML(q,p),/undefined|NaN|Infinity|\[object Object\]/,q.key);
  count++;
 }
 assert.ok(count>10000);
});
test('same calculation has early counters, later partitioning and inverse checks',()=>{
 const q=questionPool('bridgeAdd').find(x=>x.a===7&&x.b===5);
 assert.ok(lesson(q,{year:1}).visual.includes('ten-frame'));
 assert.match(lesson(q,{year:1}).steps.join(' '),/7 \+ 3 = 10/);
 assert.match(lesson(q,{year:4}).steps.join(' '),/7 \+ 3 = 10 10 \+ 2 = 12/);
 assert.equal(lesson(q,{year:4}).check,'12 − 5 = 7');
 assert.match(lesson(q,{year:6,pathway:'wales',step:1}).visual,/ten-frame/);
 const sub={skillId:'colSub2',key:'column−:300:148',a:300,b:148,answer:152,op:'−'};
 assert.match(lesson(sub,{year:3}).steps.join(' '),/hundred for 10 tens.*ten for 10 ones/);
});
test('fraction models, ratios and inverse algebra follow actual operands',()=>{
 for(const id of ['fracCalc3','fracCalc4','fracCalc5','fracCalc6','fracDiv6','fracMul6']){
  for(const q of questionPool(id)){
   const steps=lesson(q,{year:6}).steps;
   assert.ok(steps.at(-1).includes(String(q.answer)),q.expression);
  }
 }
 for(const q of questionPool('equation6'))assert.ok(lesson(q,{year:6}).check.includes('× '+q.answer+' +'));
 for(const q of questionPool('share6'))assert.match(lesson(q,{year:6}).visual,/equal parts/);
});
test('Welsh dates, different spring break, no English exam or automatic progression',()=>{
 for(const y of [4,6]){
  const p=player(y,2);
  assert.equal(schoolPlan(p,Date.parse('2027-02-10')).holiday,true);
  assert.equal(schoolPlan(player(y),Date.parse('2027-02-10')).holiday,false);
  assert.equal(schoolPlan(p,Date.parse('2027-04-06')).holiday,false);
  assert.equal(schoolPlan(p,Date.parse('2028-01-05')).holiday,true);
  assert.equal(schoolPlan(p,Date.parse('2027-05-04')).exam,null);
  assert.equal(yearProgress(p).eligible,false);
 }
});
for(const step of [1,2,3])test('Welsh step '+step+' drives warm-ups, programme, report and unit selection',()=>{
 const p=player(4,step),ids=routeIds(p);
 assert.ok(ids.every(skillById));
 assert.equal(groupsFor(p).length,4);
 assert.equal(probeIds(p,now).length,12);
 assert.ok(probeIds(p,now).every(id=>ids.includes(id)));
 assert.deepEqual(parentReport(p,now).current.map(s=>s.id),ids);
 assert.match(syllabusView(p),new RegExp('Wales · Step '+step));
 const html=reportContent(p,undefined,now);
 assert.match(html,/Statistics and probability/);
 assert.doesNotMatch(html,/tables check|Cambridgeshire|maths SATs/);
 const m=round();
 for(let i=0;i<10;i++){
  const item=nextAdaptive(p,m,now,()=>.43);
  assert.ok(item.q.key);m.rows.push({...item,correct:true});m.seen.push(item.q.key);
  recordLearning(p,item.q,true,false,1000,'one',now);
 }
});
test('weekly plan survives a save and delayed play across UK midnight',()=>{
 assert.equal(monday(Date.parse('2027-06-06T23:01:00Z')),'2027-06-07');
 const p=player(5);p.trainingWeek=weekPlan(p,now);
 const original=structuredClone(p.trainingWeek);
 recordLearning(p,questionPool(original.skills[0])[0],false,false,5000,'retry',now);
 const data=initialData();data.profiles=[p];
 const restored=validateImport(JSON.parse(JSON.stringify(data))).profiles[0];
 assert.deepEqual(weekPlan(restored,now+2*DAY),original);
 assert.equal(weekPlan(restored,now+7*DAY).skills[0],original.skills[0]);
 assert.equal(restored.learning[original.skills[0]].n,1);
});
test('five independent drills unlock a mixed cup, helped answers and repeats cannot farm trophies',()=>{
 const p=player(3);p.trainingWeek=weekPlan(p,now);
 const play=(i,help)=>{
  const opts=fixtureOptions(p,i,now);
  const m={...round(),...opts,target:opts.length,complete:true,endedAt:now};
  for(let n=0;n<m.target;n++){
   const item=nextAdaptive(p,m,now,()=>.37);
   assert.equal(item.q.skillId,opts.weeklySkills[i===5?n%5:i]);
   m.rows.push({...item,correct:true,assisted:n<help,ms:4500});m.seen.push(item.q.key);
  }
  p.sessions.push(m);
 };
 play(0,2);assert.equal(fixtures(p,now).list[0].done,false);
 for(let i=0;i<5;i++){assert.equal(fixtureOptions(p,5,now),null);play(i,1);}
 assert.ok(fixtures(p,now).ready);
 play(5,3);assert.equal(form(p,now).cups,0);
 play(5,2);play(5,0);assert.equal(form(p,now).cups,1);
 assert.equal(fixtures(p,now+7*DAY).ready,false);
 assert.match(collection(p,now),/Cup winner/);
});
test('six independent practice sheets and anonymous targeted answers',()=>{
 for(let year=1;year<=6;year++){
  const html=readFileSync('dist/practice/year-'+year+'.html','utf8');
  assert.equal(html,worksheet({year},0,true));
  assert.equal(sheetItems({year},0,true).length,6);
  for(const step of [null,1,2,3]){
   const p=player(year,step);
   const sheet=worksheet(p,now);
   assert.doesNotMatch(sheet,/Private nickname|undefined|NaN|https?:|<script|<p><\/p>/);
   assert.match(sheet,/Worked answers/);
  }
 }
});
test('a repeated difficulty influences the private worksheet without disclosing the child',()=>{
 const p=player(4);
 for(const q of questionPool('mental2').slice(0,3))recordLearning(p,q,false,false,2000,'recent',now);
 assert.ok(sheetItems(p,now).some(x=>x.id==='mental2'));
});
