import {divisionWorking,divisionSolution,divisionWorkspace} from './written-work.mjs?v=8.6.4';
import {esc} from './visuals.mjs?v=8.6.0';

// Keep the computed quotient separate from the answer to the story.
export function contextDivision(q){
 const vans=q.skillId==='division5'&&q.prompt.includes('Vans');
 const boxes=['contextDiv5','remainder6'].includes(q.skillId)&&q.prompt.includes('boxes');
 const fraction=q.skillId==='remainder6'&&q.format==='fraction';
 if(!vans&&!boxes&&!fraction)return null;
 const [a,b]=(String(q.expression).match(/\d+/g)||[]).map(Number);
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||b<1||a<b)return null;
 const model=divisionWorking(a,b);
 return {a,b,model,kind:vans?'vans':fraction?'fraction':q.prompt.includes('full')?'full':'needed'};
}
function start({a,b,model}){
 const {index,current}=model.steps[0];
 const prefix=String(a).slice(0,index);
 return (prefix?`${prefix} is smaller than ${b}, so start with ${current}. `:'')+`How many groups of ${b} fit into ${current}?`;
}
function transition({remainder,bring},short){
 if(!remainder)return `Nothing is left over. Move to the next digit, ${bring}.`;
 if(short)return `Exchange ${remainder} for ${10*remainder} in the next column. Add the ${bring} to make ${10*remainder+bring}.`;
 return `Bring down ${bring} beside the remainder ${remainder} to make ${10*remainder+bring}.`;
}
export function integerDivisionLesson(a,b){
 return contextLesson({a,b,model:divisionWorking(a,b),kind:'calculation'});
}
export function contextLesson(task){
 const {model,a,b,kind}=task,{quotient:n,remainder:r}=model;
 const steps=[kind==='calculation'?`Work out ${a} ÷ ${b}. Start on the left.`:kind==='fraction'?`Divide ${a} by ${b} to find the whole part.`:
  `There are ${a} ${kind==='vans'?'players':'balls'} and ${b} per ${kind==='vans'?'van':'box'}. Work out ${a} ÷ ${b}.`];
 for(const [i,s] of model.steps.entries()){
  const place=['ones','tens','hundreds','thousands'][model.digitText.length-s.index-1];
  steps.push(`${i?transition(model.steps[i-1],b<10):start(task)} ${s.current} ÷ ${b} = ${s.digit} remainder ${s.remainder}. Write ${s.digit} in the ${place} column.${s.digit===0?' No whole group fits here. Keep the zero as a placeholder.':''} ${s.digit} × ${b} = ${s.product}, so ${s.current} − ${s.product} = ${s.remainder}.`);
 }
 steps.push(`Read the top row. ${a} ÷ ${b} = ${n} remainder ${r}.`);
 let check=`${n} × ${b} + ${r} = ${a}`;
 if(kind==='calculation')return {title:model.title,steps,check,visual:divisionSolution(model,{showCheck:false})};
 if(kind==='fraction')steps.push(`The remaining ${r} make ${r}/${b} of another group. Write ${n} as ${n*b}/${b}. Add ${r}/${b} to get ${a}/${b}.`);
 else if(kind==='full')steps.push(`There are ${n} full boxes. ${r?('The remaining '+r+(r===1?' ball cannot':' balls cannot')+' fill another box.'):'Nothing is left over.'}`);
 else {
  const vans=kind==='vans',total=n+Number(r>0);
  steps.push(r?`The remaining ${r} ${vans?(r===1?'player needs':'players need'):(r===1?'ball needs':'balls need')} one more ${vans?'van':'box'}. ${n} + 1 = ${total} ${vans?'vans':'boxes'}.`:`Nothing is left over. Use ${n} ${vans?'vans':'boxes'}.`);
  if(vans)check+=`. ${total} vans have ${total*b} seats.`;
 }
 return {title:model.title+' · '+a+' ÷ '+b,steps,check,visual:divisionSolution(model,{showCheck:false})};
}
export function divisionPaper(task,work={},done=false){
 const {model,a,b,kind}=task;
 const board=divisionWorkspace({a,b,type:b<10?'short-division':'long-division'},{notes:work,done,practice:true});
 const label=kind==='vans'?'Vans needed':kind==='full'?'Full boxes only':kind==='needed'?'Boxes for all the balls':'Quotient as a fraction';
 return `<section class="division-practice" aria-label="Division working"><strong>${model.title} · ${a} ÷ ${b}</strong>${board}</section><p class="story-answer">${label}</p>`;
}
export function stepHelp(task,work={}){
 const {model,b,kind}=task;
 for(const [i,s] of model.steps.entries()){
  const key='story-'+s.index,digit=work[key],prior=model.steps[i-1];
  const lead=i?transition(prior,b<10)+' How many groups of '+b+' fit into '+s.current+'?':start(task);
  if(!digit)return {key,text:lead+' Write the digit above '+model.digitText[s.index]+'.'};
  if(Number(digit)!==s.digit)return {key,text:`${digit} × ${b} = ${Number(digit)*b}. ${Number(digit)>s.digit?'That is too much. Try a smaller digit.':'Another group still fits. Try a larger digit.'}`};
  const last=i===model.steps.length-1;
  if(b>=10){
   // Match the long-division rows used by divisionWorkspace, including internal zeros.
   const slot=s.index-String(b).length+1;
   for(const [type,end,value,prompt] of [
    ['back',s.index,s.product,`Write ${s.digit} × ${b} under ${s.current}. Line up the right-hand digits.`],
    ['down',s.index+Number(!last),last?s.remainder:s.remainder*10+s.bring,
     `Subtract ${s.product} from ${s.current}. ${last?'Write the remainder below the line.':'Bring down '+s.bring+' on the right.'}`]
   ]){
    const start=Math.max(0,end-String(b).length+Number(type==='down'&&last));
    const keys=Array.from({length:end-start+1},(_,j)=>type+'-'+slot+'-'+(start+j));
    const entry=keys.map(k=>work[k]||' ').join('').trimStart();
    if(!/^\d+$/.test(entry)||Number(entry)!==value)return {key:keys[Math.max(0,keys.length-String(value).length)],text:prompt};
   }
  }
  const carry=last?'story-rem':b<10?'rem-carry-'+(s.index+1):null;
  if(carry&&(!work[carry]||Number(work[carry])!==s.remainder))return {key:carry,text:`${s.digit} × ${b} = ${s.product}. What is ${s.current} − ${s.product}? ${last?'Write the remainder.':'Carry the remainder beside '+s.bring+'.'} Use 0 if nothing is left.`};
 }
 return {text:kind==='fraction'?'What fraction of one group is left? Write the whole answer as a fraction.':kind==='full'?'Your division works. Count only the full boxes. What should you write below?':'Your division works. Does everyone or everything fit, or do you need one more group?'};
}
export function guidedDivision(task,work){
 const step=stepHelp(task,work);
 return `<aside class="coach-cue" tabindex="-1" aria-label="Coach hint"><h3>Try one step</h3><p role="status" id="division-tip">${esc(step.text)}</p><button type="button" class="btn white" data-action="check-division">Check my step</button><small>The clock is paused. You can still answer.</small><button type="button" class="cue-reveal" data-action="reveal-working">Show full working and end this try</button></aside>`;
}
