import {DAY,skillById} from './engine.mjs?v=8.3.0';
import {methodVariant} from './difficulty.mjs?v=8.3.0';
import {esc} from './visuals.mjs?v=8.3.0';

// A new set of operands is evidence only when the mathematical task still
// matches. Keep division with remainders separate from exact division, etc.
export function sameTask(a,b){
 if(!a||!b||a.skillId!==b.skillId||a.key===b.key||methodVariant(a)!==methodVariant(b))return false;
 if(a.op==='+'&&a.a===b.b&&a.b===b.a)return false;
 if(a.op==='place'&&a.power!==b.power)return false;
 if(a.visual?.type==='placeBoard'&&a.visual.power!==b.visual?.power)return false;
 if(a.prompt!==b.prompt&&a.prompt&&b.prompt&&a.prompt.replace(/\d+/g,'#')!==b.prompt.replace(/\d+/g,'#'))return false;
 if(a.prompt&&a.prompt===b.prompt&&a.expression&&a.expression===b.expression&&!a.visual&&!b.visual)return false;
 if(a.op==='÷'||a.op==='×'||a.op==='missing×'){
  const table=q=>q.tableFocus||q.table||(q.op==='÷'?q.b:q.a);
  if(table(a)!==table(b)||a.op!==b.op)return false;
 }
 if(a.expression&&b.expression){
  if(/^fracCalc/.test(a.skillId)){
   const kind=q=>{
    const parts=[...q.expression.matchAll(/\/(\d+)/g)].map(m=>m[1]);
    return [parts[0]===parts[1],q.expression.includes('+'),/\d+ \d+\//.test(q.expression)].join();
   };
   if(kind(a)!==kind(b))return false;
  }
  if(/^mental|^decimalCalc/.test(a.skillId)&&a.expression.includes('+')!==b.expression.includes('+'))return false;
 }
 return true;
}

const unaided=r=>r.correct&&!r.assisted&&!r.unknown&&!r.help;
export function followUps(p,now=Date.now()){
 const pending=new Map(),history=new Map();
 for(const match of [...p.sessions].filter(m=>m.endedAt>=now-30*DAY&&m.endedAt<=now).sort((a,b)=>a.endedAt-b.endedAt)){
  for(const r of match.rows||[]){
   const q=r.q,id=q?.skillId;
   if(!q?.key||!skillById(id)||r.reason==='stretch')continue;
   const last=pending.get(id);
   if(!unaided(r)){
    const item={id,q,at:match.endedAt,help:!!r.assisted,attempted:!!r.hint&&!r.unknown,matched:!!r.correct};
    pending.set(id,item);history.set(id,item);
   }else if(last&&sameTask(q,last.q)){
    if(!last.solo){last.solo={q,at:match.endedAt};}
    else if(match.endedAt-last.solo.at>=DAY&&sameTask(q,last.solo.q)){
     last.later=match.endedAt;pending.delete(id);
    }
   }
  }
 }
 return [...history.values()].sort((a,b)=>b.at-a.at);
}
export function evidenceMarkup(p,now,allowed){
 const list=followUps(p,now).filter(x=>allowed.has(x.id)&&x.help).slice(0,4);
 if(!list.length)return '';
 return `<section class="coach-evidence"><h3>From help to independence</h3>
 <p>We look for a different question using the same method, then another at least a day later.</p>
 <ul>${list.map(x=>`<li><b>${esc(skillById(x.id).title)}</b><span>${x.later?'Solved independently again after a day or more':x.solo?'Solved a different question independently. Check again another day.':x.attempted&&x.matched?'Correct with a hint. Try a fresh question without help.':'Used Coach. Still to check independently.'}</span></li>`).join('')}</ul></section>`;
}
