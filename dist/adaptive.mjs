import {sameTask,followUps} from './transfer.mjs?v=8.5.0';
import {welsh,routeIds,groupsFor} from './wales.mjs?v=8.5.0';
import {schoolPlan,blocks} from './school.mjs?v=8.5.0';
import {patterns} from './patterns.mjs?v=8.5.0';
import {skillById,questionPool,selectQuestion,recordFact,localDay,DAY,skillStats} from './engine.mjs?v=8.5.0';
import {syllabusIds,domainFor} from './curriculum.mjs?v=8.5.0';
import {focusTables,tableEvidence,tableQuestion} from './tables.mjs?v=8.5.0';

import {writtenTask} from './written-work.mjs?v=8.5.0';
import {METHOD_LADDERS,methodEntry,questionDemand,practicePool,practiceQuestion,recoveryStep,methodVariant} from './difficulty.mjs?v=8.5.0';

import {requirements,validateTeachingOrder,teachingYear} from './teaching-order.mjs?v=8.5.0';
export {requirements,REQUIREMENTS} from './teaching-order.mjs?v=8.5.0';
export const validateLearningGraph=validateTeachingOrder;

export function initLearning(p){
 if(!p.familyVersion){for(const [key,f] of Object.entries(p.facts||{})){f.forms||={};if(key.startsWith('×:')&&f.history?.some(h=>h.correct))f.forms.multiply=true;const m=key.match(/^÷:(\d+):(\d+)/);if(m&&f.lastCorrect){const a=Number(m[1]),b=Number(m[2]),other=a/b,k=`×:${Math.min(b,other)}:${Math.max(b,other)}`;if(p.facts[k]){p.facts[k].forms||={};p.facts[k].forms[`divide:${b}`]=true;}}}p.familyVersion=4;}
 if(p.learning){
  if(p.remainderEvidenceVersion!==2){
   const current=new Set(questionPool('divide4').map(q=>q.key));
   const old=p.learning.divide4;
   if(old?.keys.some(key=>!current.has(key))){
    delete p.learning.divide4;p.remainderEvidenceUpdated=true;
    for(const match of p.sessions||[])for(const row of match.rows||[])if(row.q?.skillId==='divide4'&&current.has(row.q.key))updateLearning(p,row.q,row.correct,!!row.assisted,row.ms||0,match.id,match.endedAt||Date.now(),row.reason==='probe',!!row.unknown,row.coachFor);
   }
   p.remainderEvidenceVersion=2;
  }
  return p;
 }
 p.learning={};p.remainderEvidenceVersion=2;
 for(const s of p.sessions||[])for(const r of s.rows||[])if(r.reason!=='stretch'&&r.q?.skillId&&skillById(r.q.skillId)){
  if(r.q.skillId==='divide4'&&!questionPool('divide4').some(q=>q.key===r.q.key)){p.remainderEvidenceUpdated=true;continue;}
  updateLearning(p,r.q,r.correct,!!r.assisted,r.ms||0,s.id,s.endedAt||Date.now(),r.reason==='probe',!!r.unknown,r.coachFor);
 }
 p.placementComplete=!!p.placementComplete||(p.sessions||[]).some(s=>s.mode==='check'&&s.complete);
 return p;
}
function updateLearning(p,q,correct,help,ms,sessionId,now,probe,unknown,coachFor){
 const st=p.learning[q.skillId]||{n:0,correct:0,recent:[],keys:[],days:[],probes:[],firstAt:now};
 st.n++;st.correct+=correct&&!help?1:0;st.lastAt=now;
 st.recent=[...st.recent.slice(-19),{key:q.key,correct:correct&&!help,help,ms,at:now,variant:q.factFormat??q.variant??q.op,methodVariant:methodVariant(q),sessionId,probe,unknown,coachFor}];
 if(!unknown&&!st.keys.includes(q.key))st.keys.push(q.key);
 if(correct&&!help&&!st.days.includes(localDay(now)))st.days.push(localDay(now));
 if(probe&&correct&&!help&&!st.probes.includes(q.key))st.probes.push(q.key);
 p.learning[q.skillId]=st;return st;
}
export function recordLearning(p,q,correct,help,ms,sessionId,now=Date.now(),probe=false,unknown=false,coachFor){
 initLearning(p);
 if(!unknown)recordFact(p,q,correct,help,ms,now);
 const result=updateLearning(p,q,correct&&!unknown,help,ms,sessionId,now,probe,unknown,coachFor);
 if(q.factFamily&&q.tableFocus&&q.skillId!==`table${q.tableFocus}`)updateLearning(p,{...q,skillId:`table${q.tableFocus}`},correct&&!unknown,help,ms,sessionId,now,probe,unknown);
 return result;
}
// Optional previews belong to the game result, outside normal attainment.
export function recordAttempt(p,row,sessionId,now=Date.now()){
 if(row.reason==='stretch'){
  p.previews=Array.isArray(p.previews)?p.previews.slice(-19):[];
  p.previews.push({id:row.q.skillId,key:row.q.key,at:now,solo:!!independent(row)});
  return null;
 }
 return recordLearning(p,row.q,row.correct,row.assisted,row.ms,sessionId,now,row.reason==='probe',row.unknown,row.coachFor);
}
export function competency(p,id,now=Date.now()){
 initLearning(p);
 const st=p.learning[id]||{n:0,recent:[],keys:[],days:[],probes:[]};
 const pool=questionPool(id),last=st.recent.slice(-10),correct=last.filter(r=>r.correct&&!r.help&&!r.unknown);
 const accuracy=last.length?correct.length/last.length:0;
 const learned=st.keys.filter(key=>p.facts[key]?.history?.some(row=>row.correct));
 const ready=(last.length>=6&&accuracy>=.83&&learned.length>=Math.min(5,pool.length))||(st.probes.length>=3&&accuracy>=.9);
 const days=[...st.days].sort(),span=days.length?Date.parse(days.at(-1))-Date.parse(days[0]):0;
 const sessions=new Set(correct.map(r=>r.sessionId)).size;
 const exact=skillById(id)?.category==='tables'||['add10','sub10','bonds10','bonds20','bridgeAdd','bridgeSub'].includes(id);
 const forms=new Set(correct.map(r=>r.variant));
 const requiredForms=Math.min(2,new Set(pool.map(q=>q.variant??q.op)).size);
 const methods=[...new Set(pool.filter(q=>writtenTask(q)).map(methodVariant))];
 const lookup=new Map(pool.map(q=>[q.key,q]));
 const shownMethods=new Set(st.recent.filter(r=>r.correct&&!r.help&&!r.unknown&&lookup.has(r.key)).map(r=>methodVariant(lookup.get(r.key))));
 const check=(label,value,target,met=value>=target)=>({label,value,target,met});
 const common=[check('Recent independent accuracy (%)',Math.round(accuracy*100),90),check('Different successful practice days',days.length,3),check('Days between first and latest successful recall',Math.floor(span/DAY),4),check('Independent sessions in the last ten answers',sessions,3)];
 let checks=[...common,
  exact?check('Facts secure through spaced recall (%)',skillStats(p,id,now).percent,90):check('Different independently answered questions',learned.length,Math.min(8,pool.length)),
  check('Different successful question forms',forms.size,requiredForms),
  ...methods.length>1?[check('Written method types checked',methods.filter(v=>shownMethods.has(v)).length,methods.length)]:[]];
 if(/^table\d+$/.test(id)){
  const table=tableEvidence(p,Number(id.slice(5)),now);
  checks=[check('Multiplication facts checked',table.direct,table.total),check('Related division facts checked',table.inverse,table.total),check('Facts secure on later days',table.secure,table.total)];
 }else if(skillById(id)?.kind==='div')checks=[...common,check('Focus tables secure with inverse facts',focusTables(p.year||1).filter(t=>tableEvidence(p,t,now).matchFit).length,focusTables(p.year||1).length)];
 const secure=ready&&checks.every(rule=>rule.met);
 return {ready,secure,checks,accuracy:st.n?Math.round(accuracy*100):null,n:st.n,coverage:Math.round(st.keys.length/pool.length*100),level:secure?'Match fit':ready?'Improving':st.n?'Training':'New',lastAt:st.lastAt};
}
export const LEARNING_WINDOW=30*DAY;
export const independent=row=>row.correct&&!row.assisted&&!row.help&&!row.unknown;
export const recentEvidence=(p,id,now)=>(p.learning?.[id]?.recent||[]).filter(row=>row.at>=now-LEARNING_WINDOW&&row.at<=now);
const tableOf=q=>q?.tableFocus||q?.table||(q?.op==='÷'?q.b:null);
function familyKey(q){
 if(q.op==='÷'&&q.key.startsWith('÷:'))return `×:${Math.min(q.b,q.answer)}:${Math.max(q.b,q.answer)}`;
 return q.key;
}
function repeatedDifficulty(sample){
 const missed=sample.filter(row=>!independent(row));
 return new Set(missed.map(row=>row.key)).size>=2&&missed.length>=sample.length/2;
}
export const recentDifficulty=(p,id,now)=>repeatedDifficulty(recentEvidence(p,id,now).slice(-5));
function foundationStatus(p,id,now){
 const sample=recentEvidence(p,id,now).slice(-5);
 if(sample.at(-1)?.coachFor&&!independent(sample.at(-1)))return 'practice';
 if(repeatedDifficulty(sample))return 'practice';
 const correct=sample.filter(independent);
 if(new Set(correct.map(row=>row.key)).size>=3&&sample.length-correct.length<=1)return 'known';
 return 'check';
}

export function coachRecommendation(p,id,now=Date.now(),question=null){
 initLearning(p);
 const table=tableOf(question);
 const candidates=skillById(id)?.tables?.includes(table)?[`table${table}`]:requirements(id);
 const steps=candidates.map(req=>({id:req,target:id,kind:foundationStatus(p,req,now)}));
 return steps.find(step=>step.kind==='practice')||steps.find(step=>step.kind==='check')||{id,target:id,kind:'retry'};
}

export function teachingRoute(p,target,now=Date.now(),question=null){
 const path=[target];
 let step=coachRecommendation(p,target,now,question);
 while(step.kind!=='retry'){
  path.push(step.id);
  // A single check can suggest practice. Only repeated difficulty warrants
  // tracing further back, and an untested step must be checked first.
  if(step.kind==='check'||!recentDifficulty(p,step.id,now))break;
  const earlier=coachRecommendation(p,step.id,now);
  if(earlier.kind==='retry')break;
  step=earlier;
 }
 return {...step,target,path};
}

function foundationNeeded(p,id,now,question=null){
 const step=coachRecommendation(p,id,now,question);
 if(step.kind==='retry')return false;
 const linkedCheck=recentEvidence(p,step.id,now).at(-1);
 const missedLinkedCheck=linkedCheck?.coachFor===id&&!independent(linkedCheck);
 return missedLinkedCheck||recentDifficulty(p,id,now);
}

export function resolvePrerequisite(p,id,now=Date.now()){
 return foundationNeeded(p,id,now)?teachingRoute(p,id,now).id:id;
}
const PROBES3=['add10','sub10','table3','bonds10','table4','bridgeAdd','table8','bridgeSub','place3','colAdd0','colSub0','div348'];
const PROBES5=['place3','colAdd0','colSub0','table6','mulWritten3','divWritten3','place6','fracEq3','decimal4','clock3','solids3','chart3'];
// The chosen year sets the destination. Warm-up checks foundations before it
// assumes fluency with four-digit written methods or unlike fractions.
const PROBE_YEARS={1:['objects1','more1','add10','sub10','bonds10','add20','sub20','groups1','fraction1','clock1','shape1','position1'],2:['place2','add20','sub20','mental2','table2','table5','table10','frac2','money2','clock2','shape2','data2'],3:PROBES3,4:['place3','add20','sub20','table4','colAdd0','colSub0','mulWritten3','divWritten3','fracRead3','decimal4','clock3','chart3'],5:PROBES5,6:['place3','colAdd0','colSub0','table7','mulWritten3','divWritten3','place6','fracEq4','decimal4','clock3','solids3','chart4']};
export function probeIds(p,now=Date.now()){
 if(welsh(p)){
  const groups=groupsFor(p);
  return Array.from({length:12},(_,i)=>{
   const ids=groups[i%4].ids;
   return ids[Math.floor(i/4)%ids.length];
  });
 }
 const base=[...(PROBE_YEARS[p.year]||PROBES3)],plan=schoolPlan(p,now);

 if(p.year<=2){
  const earlier=[...new Set([...base.filter(id=>plan.past.includes(id)),...plan.focus.ids,...plan.past])];
  const chosen=earlier.slice(0,12);
  for(const id of plan.focus.ids.slice(0,2))if(!chosen.includes(id)){chosen.splice(9,1);chosen.push(id);}
  if(plan.index>=2)return Array.from({length:12},(_,i)=>chosen[i%chosen.length]);
 }
 if(p.year===1&&plan.index<2)return ['objects1','more1','add10','sub10','bonds10','compare1','objects1','more1','add10','sub10','bonds10',plan.index?'shape1':'compare1'];
 if(p.year===2&&plan.index<2)return ['place2','add20','sub20','mental2','count2','words2','compare2','numberline2','related2','inverse2','threeAdd2',plan.index?'shape2':'stories2'];
 // Retain short foundation checks, then sample current and earlier blocks.
 if(p.year===3&&!plan.past.includes('table3'))base[2]='table2';
 const slots=p.year===3?[3,4,5,6,7,11]:[6,7,8,9,10,11];
 const fixed=base.filter((_,i)=>!slots.includes(i));
 const pool=[...new Set([...plan.focus.ids.slice(0,3),...plan.past,...plan.focus.ids])].filter(id=>
  teachingYear(id)===p.year&&!fixed.includes(id)&&id!=='table1'&&!/^(long|col|mulWritten|divWritten|divide4|division5|mul[45]$)/.test(id));
 for(const slot of slots){
  const choice=pool.shift();
  if(choice)base[slot]=choice;
  else if(teachingYear(base[slot])===p.year&&!plan.past.includes(base[slot]))base[slot]=fixed[slot%fixed.length];
 }
 return base;
}
function weakest(p,ids){
 return [...new Set(ids)].sort((a,b)=>{
   const x=competency(p,a),y=competency(p,b);
   const score=(c,id)=>(c.accuracy===null?40:100-c.accuracy)+(!c.ready?30:0)-(p.learning[id]?.n||0)*.75;
   return score(y,b)-score(x,a);
 })[0];
}
export function laneFocus(p,lane,now=Date.now(),deferred=new Set()) {
 initLearning(p);
 const year = p.year || 1;
 const available=ids=>ids.filter(id=>!deferred.has(id));
 if (lane === 'foundation') {
  const targets = year <= 2 ? ['add20','sub20','missing20','bonds20'] : year === 3 ? ['bridgeAdd','bridgeSub','bonds20','missing'] : year === 4 ? ['round4','decimal4'] : year === 5 ? ['mental5','decimalCalc5'] : ['mental6','order6'];
  const gaps = available(targets.filter(id=>!competency(p,id,now).ready));
  return weakest(p,gaps.length?gaps:available(targets));
 }
 if (lane === 'tables') {
  const tables = available(focusTables(year).map(n=>`table${n}`));
  if (!focusTables(year).length) return available(['groups1'])[0];
  const gaps = tables.filter(id => !tableEvidence(p,Number(id.slice(5)),now).complete);
  if (gaps.length) return weakest(p, gaps);
  return available([year===2?'mix2510':year===3?'mix348':'mixAll',...tables])[0];
 }
 if (lane === 'written') {
  const targets = year === 1 ? ['stories1','missing20'] : year === 2 ? ['mental2','inverse2','threeAdd2'] : year === 3 ? ['colAdd2','colSub2'] : year === 4 ? ['colAdd3','colSub3','mul4','divide4'] : year === 5 ? ['colAdd4','colSub4','mul5','division5'] : ['longMul6','longDiv6'];
  return weakest(p,available(targets));
 }
 const ids = syllabusIds(year).filter(id => skillById(id).extra);
 return available(ids).sort((a,b) => {
  const x = competency(p,a,now), y = competency(p,b,now);
  return Number(x.secure) - Number(y.secure) || x.n - y.n;
 })[0];
}
const LANES=['foundation','tables','written','curriculum'];
export function planSummary(p){
 const now=Date.now();
 if(welsh(p))return groupsFor(p).map(group=>({lane:group.title,id:pickSkill(p,group.ids,now,new Set(),[]),why:group.task}));
 return LANES.map(lane=>{
  const target=lane==='curriculum'?schedule(p,[],now)?.id||laneFocus(p,lane,now):laneFocus(p,lane,now),id=resolvePrerequisite(p,target,now);
  const why=id!==target?`A step towards ${skillById(target).title}`:lane==='foundation'?'Build strong number skills':lane==='tables'?'Build individual recall before mixing':lane==='written'?'Use facts in a written method':'Keep the wider curriculum in practice';
  return {lane,id,why};
 });
}

function practisedQuestions(profile,id) {
 const known=new Set(profile.learning[id]?.recent.filter(row=>row.correct).map(row=>row.key)||[]);
 return questionPool(id).filter(q=>known.has(q.key));
}
export function progressCheckQuestions(profile, ids) {
 initLearning(profile);
 return [...new Map(ids.flatMap(id=>practisedQuestions(profile,id)).map(q=>[q.key,q])).values()];
}
export function progressCheckPlan(profile) {
 const skills = (welsh(profile)?routeIds(profile):syllabusIds(profile.year || 1)).map(id => ({id, ...competency(profile, id)}));
 const practised = skills.filter(skill => skill.n >= 3 && skill.accuracy >= 60 && practisedQuestions(profile,skill.id).length >= 3);
 const ordered = practised.sort((a,b) => Number(a.secure) - Number(b.secure) || b.n - a.n).map(skill => skill.id);
 const domains = [...new Set(ordered.map(id => domainFor(skillById(id))))];
 const varied = domains.map(domain => ordered.find(id => domainFor(skillById(id)) === domain));
 return [...varied, ...ordered.filter(id => !varied.includes(id))].slice(0,6);
}

export function learningNotes(profile,now=Date.now()) {
 initLearning(profile);
 return syllabusIds(profile.year || 1).flatMap(id => {
  const recent = recentEvidence(profile,id,now).slice(-8);
  const missed = recent.filter(row=>!independent(row));
  const sessions = new Set(missed.map(row=>row.sessionId));
  const difficulties = missed.length;
  if (recent.length < 6 || sessions.size < 2 || difficulties / recent.length < .5) return [];
  const recommendation=teachingRoute(profile,id,now);
  return [{id,title:skillById(id).title,difficulties,attempts:recent.length,next:recommendation.id,kind:recommendation.kind,path:recommendation.path}];
 }).sort((a,b) => b.difficulties / b.attempts - a.difficulties / a.attempts);
}

export function matchRecommendation(p,rows,now=Date.now()) {
 initLearning(p);
 const handled=new Set();
 let recommendation=null;
 for(const row of [...rows].reverse()){
  if(!skillById(row?.q?.skillId))continue;
  const id=row.reason==='support'?row.coachFor:row.q.skillId;
  if(!skillById(id)||handled.has(id))continue;
  handled.add(id);
  if(row.reason==='support'){
   if(!independent(row)&&foundationStatus(p,row.q.skillId,now)!=='known'){
    const checked=row.q.skillId;
    const earlier=recentDifficulty(p,checked,now)?teachingRoute(p,checked,now,row.q):null;
    if(earlier&&earlier.kind!=='retry')return {...earlier,target:id,path:[id,...earlier.path]};
    return {id:checked,target:id,kind:'practice',path:[id,checked]};
   }
   recommendation??={id,target:id,kind:'retry',path:[id]};
  }else if(!independent(row)){
   recommendation??=teachingRoute(p,id,now,row.q);
  }
 }
 return recommendation;
}

export function roundRecommendation(p,round,now=Date.now()) {
 if(!round||round.endedAt<now-LEARNING_WINDOW)return null;
 const rows=round.rows||[];
 if(!round.coachDrill||!skillById(round.manual))return matchRecommendation(p,rows,now);
 const path=coachPathFor(round.manual,round.coachTarget,round.coachPath);
 const lastTwo=rows.slice(-2);
 const finishedIndependently=lastTwo.length===2&&lastTwo.every(row=>row?.q&&independent(row))&&lastTwo[0].q.key!==lastTwo[1].q.key;
 const earlier=path.slice(0,-1);
 if(round.complete&&finishedIndependently){
  return earlier.length?{id:earlier.at(-1),target:earlier[0],kind:'retry',path:earlier}:null;
 }
 const next=matchRecommendation(p,rows,now);
 if(next&&next.id!==round.manual)return {...next,target:path[0],path:[...earlier,...next.path]};
 return {id:round.manual,target:path[0],kind:'practice',path};
}

export function coachPathFor(skill,target,path){
 if(Array.isArray(path)&&path.at(-1)===skill&&new Set(path).size===path.length&&path.every(skillById))return path;
 return target!==skill&&skillById(target)?[target,skill]:[skill];
}

// In open practice only, leave space for a pupil to think about something
// else before another attempt. A matched pair may still be useful.
function needsBreak(rows,id){
 const same=r=>r.q?.skillId===id;
 return rows.filter(same).length>=3||rows.length>=2&&rows.slice(-2).every(same);
}
function informative(pool){
 const meaningful=pool.filter(q=>{
  if(q.op==='place'||q.visual?.type==='placeBoard')return (q.power||q.visual.power)>1&&q.answer!==0;
  if(q.visual?.type==='smallCalculation')return Math.min(q.visual.a,q.visual.b)>=2&&q.answer>=2;
  if(q.skillId==='ratio6'||q.skillId==='share6'){
   const [a,b]=q.expression.match(/(\d+)\s*:\s*(\d+)/).slice(1).map(Number);
   return a!==b&&a>1&&b>1;
  }
  if(q.skillId==='divWritten3')return q.answer>=5&&q.b!==1;
  return true;
 });
 return meaningful.length?meaningful:pool;
}

function samplePool(id) {
 const pool=questionPool(id);
 if(id==='add10')return pool.filter(q=>q.a>=3&&q.b>=2&&q.answer>=7);
 if(id==='sub10')return pool.filter(q=>q.a>=7&&q.b>=2&&q.answer>=2);
 if(id==='bonds10')return pool.filter(q=>q.a>=3&&q.a<=8);
 if(/^table\d+$/.test(id))return pool.filter(q=>q.b>=6&&q.b!==10);
 return pool;
}

export function nextFoundationCheck(p,s,now=Date.now(),planned=null) {
 if(s.manual||s.placement||s.progressCheck||s.promotion||s.tableChallenge)return null;
 initLearning(p);
 const rows=s.rows||[],seen=s.seen||[],last=rows.at(-1);
 const checks=rows.filter(row=>row.reason==='support');
 if(checks.length>=2||rows.length>=s.target)return null;
 const build=source=>{
  const step=coachRecommendation(p,source.skillId,now,source);
  if(welsh(p)&&!routeIds(p).includes(step.id))return null;
  if(!welsh(p)&&p.year===1&&!schoolPlan(p,now).past.includes(step.id))return null;
  if(needsBreak(rows,step.id)||step.kind==='retry'||checks.some(row=>row.coachFor===step.target||row.q.skillId===step.id))return null;
  const pool=samplePool(step.id).filter(q=>familyKey(q)!==familyKey(source)&&!seen.includes(q.key));
  return pool.length?{...step,pool,source}:null;
 };
 if(planned)return foundationNeeded(p,planned.skillId,now,planned)?build(planned):null;
 if(last?.q&&!independent(last)&&!['support','repair','stretch','bridge'].includes(last.reason))return build(last.q);
 if(!rows.length&&p.placementComplete){
  for(const id of new Set([...probeIds(p,now),...Object.keys(p.learning)])){
   if(welsh(p)&&!routeIds(p).includes(id))continue;
   const gap=recentEvidence(p,id,now).at(-1);
   if(!gap?.probe||independent(gap))continue;
   const source=questionPool(id).find(q=>q.key===gap.key);
   const step=source&&build(source);
   if(step&&!recentEvidence(p,step.id,now).some(row=>row.coachFor===id&&row.at>=gap.at))return step;
  }
 }
 return null;
}

function supportSelection(p,check,seen,now,rng){
 const {id,target,pool,source}=check;
 const q=selectQuestion(p,[id],seen,now,rng,pool);
 return {q,coachFor:target,coachSource:source,reason:'support',label:'Skill check',detail:'A quick check of a skill that helps with the original question.'};
}

function replayQuestion(p,s,retry,seen,now,rng){
 const original=retry.q,id=original.skillId;
 const excluded=new Set([...seen,original.key]);
 if(skillById(id)?.category==='tables'){
  const mode=original.factFormat||(original.op==='÷'?'divide':original.op==='missing×'?'missing':'multiply');
  const table=tableOf(original);
  excluded.add(familyKey(original));
  for(const row of s.rows||[])if(row.q)excluded.add(familyKey(row.q));
  return tableQuestion(p,[id],seen,now,rng,mode,s,q=>!excluded.has(q.key)&&(!table||q.tableFocus===table));
 }
 const bank=!s.manual&&(p.year===1||welsh(p))&&skillById(id).extra?yearOnePool(p,id,now):questionPool(id);
 const pool=bank.filter(q=>!excluded.has(q.key)&&sameTask(q,original));
 if(!pool.length)return null;
 const band=new Set(practicePool(p,id,now,seen).map(q=>q.key));
 const similar=pool.filter(q=>band.has(q.key));
 const choices=similar.length?similar:pool;
 const fresh=choices.filter(q=>!(p.facts[q.key]?.lastAt>now-DAY));
 return selectQuestion(p,[id],seen,now,rng,fresh.length?fresh:choices);
}

// A successful diagnostic can justify trying the next step. It never
// certifies a skill or changes the evidence required by methodChecked.
export function coachEntry(p,target,rows,now){
 const entry=methodEntry(p,target,now);
 if(entry===target||welsh(p)||p.year<3||rows.length<4||!rows.slice(-4).every(independent))return entry;
 const ladder=METHOD_LADDERS.find(ids=>ids.includes(entry));
 if(!ladder)return entry;
 const last=recentEvidence(p,entry,now).at(-1);
 const next=ladder[ladder.indexOf(entry)+1];
 if(!last||!independent(last)||!next||recentDifficulty(p,entry,now))return entry;
 const higher=recentEvidence(p,next,now).at(-1);
 if(higher&&!independent(higher)||needsBreak(rows,next))return entry;
 return next;
}

function pickSkill(p,ids,now,deferred,rows){
 // Count what the pupil will actually receive. Several later methods can
 // all lead to the same entry exercise, which must not look unattempted.
 const ranked=ids.filter(id=>!deferred.has(id)).map(id=>{
  const entry=coachEntry(p,id,rows,now);
  const actual=welsh(p)&&!routeIds(p).includes(entry)?id:entry;
  return {id,actual,used:rows.filter(r=>r.q?.skillId===actual).length,
   secure:!!p.learning[actual]?.n&&competency(p,actual,now).secure,n:p.learning[actual]?.n||0};
 }).filter(x=>!deferred.has(x.actual));
 return ranked.sort((a,b)=>a.used-b.used||Number(a.secure)-Number(b.secure)||a.n-b.n)[0]?.id;
}
export function schedule(p,rows,now,deferred=new Set()){
 const plan=schoolPlan(p,now),i=rows.length%10;
 const pick=ids=>pickSkill(p,ids,now,deferred,rows);
 const onLevel=ids=>welsh(p)?ids:ids.filter(id=>teachingYear(id)===p.year&&id!=='table1');
 const relevant=ids=>pick(onLevel(ids))||pick(ids);
 const gaps=Object.keys(p.learning||{}).filter(id=>(welsh(p)?plan.past.includes(id):teachingYear(id)<=p.year&&(plan.past.includes(id)||teachingYear(id)<p.year))&&recentDifficulty(p,id,now));
 const target=patterns(p,now).find(x=>!deferred.has(x.id)&&(welsh(p)?plan.past.includes(x.id):plan.past.includes(x.id)||teachingYear(x.id)<p.year));
 const exam=plan.exam;
 if(i===1&&target)return {id:target.id,label:'Coach practice',why:target.tip};
 if(exam?.limit&&[0,4,7].indexOf(i)>=0&&[0,4,7].indexOf(i)<exam.limit){
  const familiar=exam.days<=7;
  const arithmetic=['mental6','order6','fracCalc6','decimalMul6','longDiv6','longMul6','percent6'];
  const reasoning=['problems6','share6','ratio6','scale6','measure6','area6','mean6','pairs6'];
  const pool=p.year===4?focusTables(4).filter(n=>n>1).map(n=>'table'+n):
   ([0,4,7].indexOf(i)+(p.sessions?.length||0))%2?[...reasoning]:[...arithmetic];
  const need=pool.filter(id=>gaps.includes(id));
  const ids=familiar?pool.filter(id=>recentEvidence(p,id,now).some(independent)):exam.days<=28&&need.length?need:pool;
  const id=pick(ids);
  if(id)return {id,label:p.year===4?'Tables recall':'SATs practice',direct:p.year===4,why:familiar?'Revisit a familiar skill before the check.':'Prepare with a short assessment question.'};
 }
 if([1,6].includes(i)||plan.holiday&&i===8){
  const id=pick(gaps);
  if(id)return {id,label:'Coach practice',why:'Two recent questions needed support.'};
 }

 // Keep written arithmetic in the holiday mix when a child is coping.
 if(plan.holiday&&!welsh(p)&&p.year>=3&&i===5&&rows.filter(independent).length>=3){
  const id=pick(plan.past.filter(id=>/^(colAdd|colSub|longMul|longDiv|mulWritten|divWritten|mul4|mul5|divide4|division5)/.test(id)));
  if(id)return {id,label:'Written practice',why:'Check a written method from an earlier block.'};
 }
 if(plan.holiday){
  const known=plan.past.filter(id=>p.learning[id]?.n);
  const topic=onLevel(plan.focus.ids);
  const fresh=ids=>pick(ids.filter(id=>!rows.some(r=>r.q?.skillId===id)));
  const id=([0,6].includes(i)&&fresh(topic))||([1,8].includes(i)&&fresh(onLevel(known)))||relevant(plan.past);
  if(id)return {id,label:'Holiday recap',why:'Revisit earlier learning at your own pace.'};
 }
 if([0,2,6,9].includes(i)){
  return {id:relevant(plan.focus.ids),label:plan.term,why:plan.focus.title};
 }
 if(i===8&&plan.exam?.finished&&p.year===6)return {id:pick(blocks(6,5)[0].ids),label:'Next steps',why:'Prepare for secondary maths.'};
 if(!welsh(p)&&p.year>=4&&[5,7].includes(i)){
  const methods=plan.past.filter(id=>/^(mul4|divide4|mul5|division5|longMul6|longDiv6)$/.test(id));
  const id=pick([...new Set(methods.map(id=>methodEntry(p,id,now)))]);
  if(id)return {id,label:'Written methods',why:'Build up to this year’s calculations.'};
 }
 if(p.year>=3||i===3||i===5||i===7)return {id:relevant(plan.past),label:'Mixed practice',why:'Build fluency across earlier topics.'};
 return null;
}
function yearOnePool(p,id,now){
 const plan=schoolPlan(p,now);
 const max=welsh(p)?20:[10,10,20,50,50,100][plan.index];
 return questionPool(id).filter(q=>{
  if(id==='objects1')return q.answer<=max;
  if(id==='more1')return +q.expression<=max&&q.answer<=max;
  if(id==='compare1')return q.expression.split(' ? ').every(x=>+x<=max);
  if(id==='count1'&&max<100)return q.expression.split(', ').slice(0,2).every(x=>+x<=max)&&q.answer<=max;
  return true;
 });
}

// Only Coach games can preview upcoming work. A supported shot ends the preview.
function stretchShot(p,s,now,rng){
 if(s.manual||s.placement||s.tableChallenge)return null;
 const rows=s.rows||[],seen=s.seen||[],last=rows.at(-1);
 const tried=rows.filter(r=>r.reason==='stretch');
 const failed=tried.find(r=>!independent(r));
 const back=failed&&failed===last;
 if(failed&&!back)return null;
 if(!back){
  const wins=rows.slice(-3);
  const earned=wins.length===3&&wins.every(r=>r.q&&independent(r)&&!['bridge','ease','support'].includes(r.reason))&&new Set(wins.map(r=>r.q.key)).size===3;
  if(!(s.stretch&&!rows.length)&&!(earned&&[4,8].includes(rows.length)))return null;
 }
 const plan=schoolPlan(p,now),focus=plan.focus.ids;
 const later=welsh(p)?plan.next.ids: Array.from({length:6-plan.index},(_,i)=>blocks(p.year,i+plan.index))
  .flat().flatMap(b=>b.ids).filter(id=>!plan.past.includes(id)&&teachingYear(id)===p.year);
 const previews=(Array.isArray(p.previews)?p.previews:[]).filter(r=>r&&r.at<=now&&now-r.at<DAY);
 const eligible=ids=>[...new Set(ids)].filter(id=>id!=='table1'&&!recentDifficulty(p,id,now)&&
  !recentEvidence(p,id,now).slice(-1).some(r=>!independent(r)&&now-r.at<DAY)&&
  !previews.some(r=>r.id===id&&!r.solo)&&!tried.some(r=>r.q.skillId===id)&&methodEntry(p,id,now)===id);
 const known=rows.filter(r=>independent(r)&&plan.past.includes(r.q.skillId)).map(r=>r.q.skillId).reverse();
 // Vary upcoming tasks within a small window before reaching further ahead.
 const exposure=id=>recentEvidence(p,id,now).length+previews.filter(r=>r.id===id).length;
 const preview=eligible(later).slice(0,5).sort((a,b)=>exposure(a)-exposure(b));
 const ids=back?[...known,...focus,...plan.past]:[...preview,...eligible(focus),...eligible(plan.past)];
 for(const id of new Set(ids)){
  if(back&&id===failed.q.skillId)continue;
  const pool=(back?practicePool(p,id,now,seen):questionPool(id)).filter(q=>!seen.includes(q.key));
  if(back&&(p.year===1||welsh(p))&&skillById(id).extra){
   const allowed=new Set(yearOnePool(p,id,now).map(q=>q.key));
   for(let i=pool.length-1;i>=0;i--)if(!allowed.has(pool[i].key))pool.splice(i,1);
  }
  if(!pool.length)continue;
  pool.sort((a,b)=>questionDemand(a)-questionDemand(b));
  const fresh=pool.filter(q=>!(p.facts[q.key]?.lastAt>now-DAY)&&!previews.some(r=>r.key===q.key));
  const available=fresh.length?fresh:pool;
  const richer=informative(available);
  const band=back?available:richer.slice(Math.floor(richer.length*.55));
  const q=selectQuestion(p,[id],seen,now,rng,band);
  return {q,reason:back?'return':'stretch',label:back?'Back to practice':'Challenge',detail:back?'Try a familiar skill again.':'Try a harder question. Your level stays the same.'};
 }
 return null;
}

// Give a pupil who is stuck a short run on connected, accessible examples.
// Keep warm-ups, chosen drills and assessments comparable.
function confidenceStep(p,s,now,rng){
 const rows=s.rows||[],last=rows.at(-1);
 if(s.manual||s.placement||s.progressCheck||s.promotion||s.tableChallenge||
    !last?.q||rows.length<2||rows.filter(r=>r.reason==='bridge').length>=3)return null;
 const pair=rows.slice(-2);
 if(!pair.every(r=>r.q&&!independent(r))&&!(last.reason==='bridge'&&independent(last)))return null;
 if(pair.every(independent))return null;
 const seen=s.seen||[],allowed=welsh(p)?routeIds(p):p.year===1?schoolPlan(p,now).past:null;
 const target=last.q.skillId;
 const ids=independent(last)?[target]:[...requirements(target),target];
 // A known successful skill is a fallback when there is no suitable new example.
 ids.push(...rows.filter(r=>r.q&&independent(r)).reverse().map(r=>r.q.skillId));
 for(const id of new Set(ids)){
  if(allowed&&!allowed.includes(id))continue;
  if(needsBreak(rows,id))continue;
  const pool=(p.year===1||allowed)&&skillById(id).extra?yearOnePool(p,id,now):questionPool(id);
  const available=pool.filter(q=>!seen.includes(q.key)&&!rows.some(r=>r.q&&familyKey(r.q)===familyKey(q)))
    .sort((a,b)=>questionDemand(a)-questionDemand(b));
  if(!available.length)continue;
  const band=available.slice(0,Math.max(3,Math.ceil(available.length*.2)));
  const q=selectQuestion(p,[id],seen,now,rng,band);
  return {q,reason:'bridge',label:'One step at a time',coachFor:last.coachFor||target,
   detail:'Try a smaller step. You can ask for a hint and take your time.'};
 }
 return null;
}

export function nextAdaptive(p,s,now=Date.now(),rng=Math.random){
 initLearning(p);const seen=s.seen||[],rows=s.rows||[],recent=new Set(seen.slice(-3));
 if(Number.isInteger(s.fixture)&&s.fixture>=0&&s.fixture<=5&&s.weeklySkills?.length===5&&s.weeklySkills.every(skillById)){
  const cup=s.fixture===5;
  const id=s.weeklySkills[cup?rows.length%5:s.fixture];
  const pool=(p.year===1||welsh(p))&&skillById(id).extra?yearOnePool(p,id,now):practicePool(p,id,now,seen);
  const q=skillById(id).category==='tables'?tableQuestion(p,[id],seen,now,rng,'auto',s):selectQuestion(p,[id],seen,now,rng,pool);
  return {q,reason:cup?'cup':'chosen',newFact:!p.facts[q.key],label:cup?'Weekly cup':'Weekly training',detail:skillById(id).title};
 }
 if(s.progressCheck){
  const used=new Set(seen);
  const pool=s.checkQuestions||progressCheckQuestions(p,s.checkPlan);
  const ids=[...s.checkPlan.slice(rows.length%s.checkPlan.length),...s.checkPlan.slice(0,rows.length%s.checkPlan.length)];
  for(const id of ids){
   const known=pool.filter(q=>q.skillId===id&&!used.has(q.key));
   if(known.length)return {q:selectQuestion(p,[id],seen,now,rng,known),reason:'check-in',label:'Progress check',detail:'A question you have answered independently.'};
  }
  return null;
 }
 if(s.promotion){const ids=syllabusIds(s.curriculumYear||p.year),domains=[...new Set(ids.map(id=>domainFor(skillById(id))))],domain=domains[rows.length%domains.length],candidates=ids.filter(id=>domainFor(skillById(id))===domain),id=candidates[Math.floor(rows.length/domains.length)%candidates.length],sk=skillById(id),q=sk.category==='tables'?tableQuestion(p,[id],seen,now,rng,'mixed',s):selectQuestion(p,[id],seen,now,rng);return {q,reason:'promotion',label:'Promotion match',detail:'Independent mixed retrieval after practice and practical checks.'};}
 const stretch=stretchShot(p,s,now,rng);
 if(stretch)return stretch;
 const check=nextFoundationCheck(p,s,now);
 if(check)return supportSelection(p,check,seen,now,rng);
 const bridge=confidenceStep(p,s,now,rng);
 if(bridge)return bridge;
 const recovery=recoveryStep(p,s,now,rng);
 if(recovery&&(s.manual||!needsBreak(rows,recovery.q.skillId))&&(!welsh(p)||s.manual||routeIds(p).includes(recovery.q.skillId)))return recovery;
 const deferred=new Set(rows.filter(row=>row.reason==='support'&&row.coachFor&&!independent(row)).map(row=>row.coachFor));
 if(!s.placement&&!s.manual&&!s.tableChallenge){
  for(const row of rows)if(row.q&&needsBreak(rows,row.q.skillId))deferred.add(row.q.skillId);
 }
 if(!s.placement&&rows.filter(row=>row.reason==='repair').length<2){
  for(const retry of s.retries||[]){
   if(retry.at>rows.length||deferred.has(retry.q.skillId))continue;
   if(!s.manual&&rows.slice(-2).some(row=>row.q?.skillId===retry.q.skillId))continue;
   const q=replayQuestion(p,s,retry,seen,now,rng);
   if(q)return {q,reason:'repair',label:'Second chance',detail:'A fresh question on the same skill, after a few other shots.',retryKey:retry.q.key};
  }
 }
 if(s.manual){const q=skillById(s.manual).category==='tables'?tableQuestion(p,[s.manual],seen,now,rng,s.tableMode||'auto',s):practiceQuestion(p,s.manual,seen,now,rng);return {q,newFact:!p.facts[q.key],reason:'chosen',label:'Training',detail:'The exercise selected on the syllabus page.'};}
 if(s.placement){
  const ids=probeIds(p,s.startedAt||now),index=s.probeIndex||0;
  if(index<ids.length){
   const id=ids[index];let pool=(p.year===1||welsh(p))&&skillById(id).extra?yearOnePool(p,id,now):samplePool(id);
   const unseen=pool.filter(q=>!seen.includes(q.key));if(unseen.length)pool=unseen;
   pool=informative(pool);
   const samples=new Set(pool.map(q=>q.key));
   const band=practicePool(p,id,now,seen).filter(q=>samples.has(q.key));
   const fluent=rows.length>=2&&rows.slice(-2).every(independent);
   const range=fluent?pool.slice().sort((a,b)=>questionDemand(a)-questionDemand(b)).slice(Math.floor(pool.length*.4)):band.length?band:pool;
   const q=selectQuestion(p,[id],seen,now,rng,range);
   return {q,reason:'probe',label:'Warm-up',detail:'Start with number facts and smaller methods. The chosen year sets the learning destination.',advanceProbe:true};
  }
 }
 const plan=schoolPlan(p,now);
 // Carry an unfinished check into a later Coach game. Give the pupil
 // two intervening shots and never replace a dedicated assessment or drill.
 if(!s.tableChallenge&&rows.length===2&&!rows.some(r=>r.reason==='repair')){
  const allowed=new Set(plan.past);
  const checks=followUps(p,now).filter(x=>!x.later&&allowed.has(x.id)&&!deferred.has(x.id)&&
   !rows.some(r=>r.q?.skillId===x.id)&&!foundationNeeded(p,x.id,now,x.q)&&
   (!x.solo||now-x.solo.at>=DAY));
  checks.sort((a,b)=>Number(!!b.solo)-Number(!!a.solo)||Number(b.help)-Number(a.help));
  for(const item of checks){
   const exclude=item.solo?[...seen,item.solo.q.key]:seen;
   const q=replayQuestion(p,s,item,exclude,now,rng);
   if(q&&sameTask(q,item.q)&&(!item.solo||sameTask(q,item.solo.q)))return {
    q,reason:'transfer',label:item.solo?'Remember the method':'Try it yourself',
    detail:item.solo?'A new example after a gap.':'Use the same method with a different question.'
   };
  }
 }
 const reviewCount=rows.filter(r=>r.reason==='review').length;
 if(!s.tableChallenge&&reviewCount<(plan.holiday?4:2)&&((plan.holiday?[2,3,5,7]:[3,5]).includes(rows.length%10))){
  const ids=welsh(p)?plan.past:[...new Set([...plan.past,...Object.keys(p.learning).filter(id=>teachingYear(id)<p.year)])];
  const due=ids.filter(id=>!deferred.has(id)).flatMap(questionPool).filter(q=>{
   const fact=p.facts[q.key];
   return fact&&fact.due<=now&&(!fact.lastAt||now-fact.lastAt>=DAY)&&!seen.includes(q.key)&&!recent.has(q.key)&&!foundationNeeded(p,q.skillId,now,q);
  });
  const usedSkills=new Set(rows.map(r=>r.q?.skillId));
  const unique=[...new Map(due.filter(q=>!usedSkills.has(q.skillId)).map(q=>[q.key,q])).values()];
  unique.sort((a,b)=>p.facts[a.key].due-p.facts[b.key].due);
  if(unique.length)return {q:{...unique[0]},reason:'review',label:'Match recall',detail:'This fact is due for spaced retrieval.'};
 }
 const year=p.year||1;
 const lanes=year===1?['foundation','curriculum','foundation','tables','curriculum','foundation','written','curriculum','foundation','curriculum']:year>=4?['curriculum','written','tables','curriculum','foundation','written','curriculum','tables','written','curriculum']:['foundation','tables','curriculum','tables','written','tables','foundation','curriculum','tables','curriculum'];
 let lane=s.tableChallenge?'tables':lanes[rows.length%lanes.length];
 let id=lane==='tables'&&s.focusTable&&!deferred.has(s.focusTable)?s.focusTable:laneFocus(p,lane,now,deferred);
 for(const fallback of LANES){
  if(id)break;
  id=laneFocus(p,fallback,now,deferred);
  lane=fallback;
 }
 const scheduled=!s.tableChallenge&&schedule(p,rows,now,deferred);
 if(scheduled?.id)id=scheduled.id;
 else if(!s.tableChallenge&&(!plan.past.includes(id)||deferred.has(id))){
  // In September there may be only three covered skills. Relax the variety
  // cap before considering any unintroduced block.
  const other=plan.past.filter(candidate=>candidate!==rows.at(-1)?.q?.skillId);
  id=pickSkill(p,plan.past,now,deferred,rows)||pickSkill(p,other,now,new Set(),rows)||plan.past[0];
 }
 const requested=id;id=s.tableChallenge?methodEntry(p,id,now):coachEntry(p,id,rows,now);
 if(welsh(p)&&!s.tableChallenge&&!plan.past.includes(id))id=requested;
 const targeted=skillById(id),reason=recentDifficulty(p,id,now)?'weakness':competency(p,id,now).n?'practice':'new';
 let q=targeted.category==='tables'?tableQuestion(p,[id],seen,now,rng,scheduled?.direct?'multiply':s.tableMode||'auto',s):
  (year===1||welsh(p))&&targeted.extra?selectQuestion(p,[id],seen,now,rng,yearOnePool(p,id,now)):practiceQuestion(p,id,seen,now,rng);
 if(!s.tableChallenge&&seen.includes(q.key)&&!q.factFamily){
  const pool=(year===1||welsh(p))&&targeted.extra?yearOnePool(p,id,now):questionPool(id);
  const fresh=pool.filter(item=>!seen.includes(item.key));
  if(fresh.length&&!writtenTask(q))q=selectQuestion(p,[id],seen,now,rng,fresh);
 }
 const plannedCheck=nextFoundationCheck(p,s,now,q);
 if(plannedCheck)return supportSelection(p,plannedCheck,seen,now,rng);
 return {q,newFact:!p.facts[q.key],reason,coachFor:id!==requested?requested:undefined,label:scheduled?.id?scheduled.label:lane==='tables'?'Ball control':lane==='written'?'Set piece':reason==='new'?'New move':'Training',detail:scheduled?.id?`${scheduled.why} · ${targeted.title}`:`${lane}: ${targeted.title}. ${reason==='new'?'Not yet sampled.':'Selected from recent accuracy and prerequisite evidence.'}`};
}
