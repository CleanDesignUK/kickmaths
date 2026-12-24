import {explain,questionPool,skillById} from './engine.mjs?v=8.6.0';
import {lesson} from './lesson.mjs?v=8.6.4';
import {parentReport} from './parent-report.mjs?v=8.6.0';
import {schoolPlan} from './school.mjs?v=8.6.0';
import {stepFor,welsh} from './wales.mjs?v=8.6.0';
import {esc} from './visuals.mjs?v=8.6.0';
import {writtenTask,divisionWorking} from './written-work.mjs?v=8.6.0';
import {columnSteps} from './engine.mjs?v=8.6.0';

const checks=[null,
 ['add10','sub10','bonds10','more1','add20','fracAmount1'],
 ['mental2','inverse2','table2','table5','money2','frac2'],
 ['mental3','colSub2','table8','mulWritten3','fracOf3','money3'],
 ['round4','colAdd3','table7','mul4','fracCalc4','decimal4'],
 ['mental5','mul5','division5','fracCalc5','decimalCalc5','percentProblem5'],
 ['order6','longDiv6','fracCalc6','percent6','share6','equation6']
];
const needsPicture=/^(draw|chart|data|line|objects|shape|position|clock|ruler|solid|nets|turn|plot|symmetry|transform|coordinate|angleFacts|area5|coins|timetable|estimate3|fraction1|fracRead|money1|duration3|measure1|patterns)/;
function printable(q){
 return !needsPicture.test(q.skillId)&&!['plot','clock','drawing','bars','angle'].includes(q.format)&&
  (!q.visual||['written','groups','smallCalculation','countObjects','fraction','money','integerline','areaShape'].includes(q.visual.type))&&
  (q.op||q.expression&&q.expression.length<=95&&(!q.options||q.options.length<=5));
}
function wording(q){
 if(q.op==='bond')return `${q.a} + □ = ${q.total}`;
 if(q.op==='missing+')return `□ + ${q.b} = ${q.total}`;
 if(q.op==='missing−')return `${q.a} − □ = ${q.total}`;
 if(q.op==='place')return `What is the value of the ${q.b} in the ${q.power}s place of ${q.a}?`;
 if(q.op==='half'||q.op==='double')return q.op==='half'?'Half of '+q.a:'Double '+q.a;
 if(q.op)return `${q.a} ${q.op} ${q.b}`;
 return [q.prompt,q.expression,q.options?.join('  /  ')].filter(Boolean).join(' · ');
}
export function sheetItems(p,now=Date.now(),sample=false){
 const plan=schoolPlan(p,now),priorities=sample?[]:parentReport(p,now).priorities;
 const targets=priorities.slice(0,3).flatMap(x=>[x.route.id,x.id]);
 const yearMix=welsh(p)?plan.parts.flatMap(group=>group.ids.slice(0,2)):checks[p.year].filter(id=>plan.past.includes(id));
 const pool=sample?checks[p.year]:[...targets,...plan.focus.ids.slice(0,1),...yearMix,...plan.past];
 let tables=0;
 const items=[],seen=new Set();
 const sources=[...new Set(pool)];
 for(const id of sample?sources:[...sources,...sources,...sources]){
  if(!sample&&items.length>=6)break;
  const isTable=skillById(id).category==='tables';
  if(isTable&&tables>=2)continue;
  const max=sample?100:welsh(p)?20:[10,10,20,50,50,100][plan.index];
  const choices=questionPool(id).filter(printable).filter(q=>{
   if(isTable)return q.a>1&&q.b>1&&q.answer>1;
   if(id==='more1')return +q.expression<=max&&q.answer<=max;
   if(id==='compare1'||id==='count1')return Math.max(...q.expression.match(/\d+/g).map(Number),Number(q.answer)||0)<=max;
   if(q.op==='+'||q.op==='−')return q.a>0&&q.b>0;
   return true;
  });
  if(!choices.length)continue;
  const offset=sample?Math.floor(choices.length*.61):Math.floor(now/86400000)+items.length*7+(p.learning?.[id]?.n||0);
  const q=[...choices.slice(offset%choices.length),...choices.slice(0,offset%choices.length)].find(x=>!seen.has(x.key));
  if(!q||seen.has(q.key))continue;
  seen.add(q.key);if(isTable)tables++;
  const coach=lesson(q,p);
  let steps=q.key.startsWith('column')?columnSteps(q).map(s=>s.text):coach.steps.length?coach.steps:q.hint||[];
  const task=writtenTask(q);
  if(task&&task.type!=='multiply'&&!['division5','longDiv6'].includes(id)){
   const work=divisionWorking(task.a,task.b,task.decimalPlaces||0);
   steps=[...coach.steps,...work.steps.map(s=>`${s.current} ÷ ${task.b} = ${s.digit} remainder ${s.remainder}.`)];
  }else if(task?.type==='multiply')steps=[...coach.steps,...(q.hint||[])];
  if(!steps.length&&q.op)steps=explain(q).steps;
  if(coach.visual.includes('ten-frame')){
   steps=steps.map(s=>s.replace('Add the blue counters','Count on '+(q.b??q.expression.split(' ')[2])).replace('Take away the crossed counters','Count back '+(q.b??q.expression.split(' ')[2])));
   coach.check='Draw the counters to check your answer.';
  }
  if(q.op==='×'&&!steps.length)steps=[`${q.a} groups of ${q.b}. ${Array(q.a).fill(q.b).join(' + ')} = ${q.answer}.`];
  items.push({id,title:skillById(id).title,question:wording(q),answer:(q.unit==='£'?'£':'')+String(q.answer)+(q.unit&&q.unit!=='£'?' '+q.unit:''),steps,check:coach.check});
  if(items.length===6)break;
 }
 return items;
}
export function worksheet(p,now=Date.now(),sample=false){
 const title=welsh(p)?'Wales · Step '+stepFor(p):'Year '+p.year;
 const items=sheetItems(p,now,sample);
 const list=items.map(x=>`<li><strong>${esc(x.title)}</strong><p>${esc(x.question)}</p></li>`).join('');
 return `<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KickMaths · ${title}</title>
 <style>@page{size:A4;margin:15mm}body{font:16px/1.4 Arial,sans-serif;color:#122f35;margin:auto;max-width:740px;padding:18px}h1{font-size:26px}small,strong{color:#10634f}li{break-inside:avoid;margin-bottom:14px}li p{margin:4px 0}section{break-before:page}main li{min-height:96px;border-bottom:1px dashed #789}section li{font-size:14px}button{padding:10px 18px;background:#173733;color:white;border:0;border-radius:9px} @media print{body{padding:0}button{display:none}}</style>
 <body><button onclick="window.print()">Print / Save as PDF</button><main><small>KICKMATHS · ${title}</small><h1>${sample?'Six-question check':'Your practice sheet'}</h1><p>Show your working. Put a star beside any question you would like to discuss.</p><ol>${list}</ol></main>
 <section><small>KICKMATHS · ${title}</small><h1>Worked answers</h1><ol>${items.map(x=>`<li><strong>${esc(x.answer)}</strong><p>${esc(x.steps.join('  '))}</p>${x.check?`<p>Check · ${esc(x.check)}</p>`:''}</li>`).join('')}</ol></section></body></html>`;
}
