import {newProfile} from '../dist/engine.mjs';
import {initLearning,nextAdaptive,recordAttempt} from '../dist/adaptive.mjs';
import {routeIds} from '../dist/wales.mjs';
import {teachingYear} from '../dist/teaching-order.mjs';
import {schoolPlan} from '../dist/school.mjs';
let seed=111;const rng=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
let n=0;const errs={},tally={};
for(const day of ['2026-09-06','2026-11-12','2026-12-21','2027-01-28','2027-03-18','2027-05-08','2027-06-15','2027-08-11'])
for(let route=1;route<=9;route++)for(let ability of [0,.4,.8,1,'hint']){
 const p=initLearning(newProfile('A',Math.min(route,6)));p.placementComplete=true;
 if(route>6)Object.assign(p,{pathway:'wales',step:route-6});
 const log=k=>errs[k]=(errs[k]||0)+1;
 for(let i=0;i<3;i++){
  const now=Date.parse(day)+i*86400000,plan=schoolPlan(p,now);
  const s={rows:[],target:10,seen:[],retries:[],id:String(i)};
  for(let j=0;j<10;j++){
   const r=nextAdaptive(p,s,now,rng),q=r.q,assisted=ability==='hint',correct=assisted||rng()<ability;n++;
   if(!q?.key)throw Error(JSON.stringify(r));
   tally[r.reason]=(tally[r.reason]||0)+1;
   if(route>6&&!routeIds(p).includes(q.skillId))log('Wales '+route+' '+r.reason+': '+q.skillId);
   if(route<=6&&teachingYear(q.skillId)>route)log('higher '+route+' '+r.reason+': '+q.skillId);
   if(route<=6&&teachingYear(q.skillId)===route&&r.reason!=='stretch'&&!plan.past.includes(q.skillId))log('early '+route+' '+r.reason+': '+q.skillId);
   if(s.seen.includes(q.key)){
    const prev=s.rows.find(row=>row.q.key===q.key).q;
    if(prev.op===q.op)log('repeated task '+q.key);
    else log('inverse fact '+q.skillId);
   }
   if((!correct||assisted)&&!['stretch','repair','support'].includes(r.reason))s.retries.push({at:j+3,q});
   if(r.retryKey)s.retries=s.retries.filter(t=>t.q.key!==r.retryKey);
   let row={...r,assisted,correct,ms:5000};s.seen.push(q.key);s.rows.push(row);recordAttempt(p,row,s.id,now)
  }
  p.sessions.push({...s,complete:true,endedAt:now});
 }
}
console.log(n,tally,Object.entries(errs).sort((a,b)=>b[1]-a[1]).slice(0,50))
if(n!==10800||Object.keys(errs).some(k=>!k.startsWith('inverse fact ')))throw Error('Unexpected route or date selection');
