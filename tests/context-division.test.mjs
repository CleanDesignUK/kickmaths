import test from 'node:test';
import assert from 'node:assert/strict';
import {questionPool} from '../dist/engine.mjs';
import {answerMatches} from '../dist/curriculum.mjs';
import {contextDivision,divisionPaper,stepHelp,guidedDivision} from '../dist/context-division.mjs';
import {lesson} from '../dist/lesson.mjs';
import {writtenAllowance} from '../dist/written-work.mjs';

const example=questionPool('contextDiv5').find(q=>q.expression.startsWith('1249 '));
test('1249 ÷ 7 starts with 12 and lets pupils calculate 178 before interpreting 3',()=>{
 const task=contextDivision(example),work={};
 assert.match(divisionPaper(task),/story-1/);
 assert.doesNotMatch(guidedDivision(task,work),/178|179/);
 assert.match(stepHelp(task,work).text,/start with 12/);
 assert.match(stepHelp(task,{'story-1':'2'}).text,/too much/);
 for(const [key,value] of Object.entries({'story-1':'1','rem-carry-2':'5','story-2':'7','rem-carry-3':'5','story-3':'8','story-rem':'3'})){
  assert.equal(stepHelp(task,work).key,key);
  work[key]=value;
 }
 assert.match(stepHelp(task,work).text,/only the full boxes/);
 const {steps}=lesson(example);
 assert.match(steps.join(' '),/1249 ÷ 7.*12 ÷ 7 = 1 remainder 5.*54 ÷ 7 = 7 remainder 5.*59 ÷ 7 = 8 remainder 3.*178 full boxes/);
 assert.ok(!steps.slice(0,4).join(' ').includes('178'));
 assert.equal(answerMatches(example,'179'),false);
});
for(const id of ['contextDiv5','division5','remainder6']){
 test(id+' teaches each division step and distinguishes the required answer',()=>{
  const cases=questionPool(id).filter(q=>id!=='division5'||q.prompt.includes('Vans'));
  assert.ok(cases.length>0);
  for(const q of cases){
   const task=contextDivision(q),{a,b,model}=task;
   const n=Math.trunc(a/b),r=a-b*n;
   const expected=q.format==='fraction'?a+'/'+b:q.prompt.includes('full')?n:Math.ceil(a/b);
   assert.ok(answerMatches(q,String(expected)),q.expression);
   assert.ok(writtenAllowance(q)>=45);
   assert.equal(model.quotient,n);assert.equal(model.remainder,r);
   const {steps,visual}=lesson(q),html=divisionPaper(task),work={};
   assert.match(visual,/worked-board/);
   assert.doesNotMatch(html,/class="column-digit|value="[0-9]/);
   assert.ok(steps[0].includes(a+' ÷ '+b)||steps[0].includes(a+' by '+b));
   let current=0;
   for(const [i,s] of model.steps.entries()){
    current=i?current*10+Number(model.digitText[s.index]):Number(model.digitText.slice(0,s.index+1));
    assert.equal(s.current,current);
    const d=Math.floor(current/b);
    current-=d*b;
    assert.ok(steps[i+1].includes(s.current+' ÷ '+b+' = '+d+' remainder '+current));
    assert.equal(stepHelp(task,work).key,'story-'+s.index);
    work['story-'+s.index]=String(d);
    if(b>=10){
     for(const [end,v] of [[s.index,d*b],[s.index+Number(s.bring!==null),s.bring===null?current:current*10+s.bring]]){
      const {key}=stepHelp(task,work);
      assert.ok(html.includes('data-work="'+key+'"'));
      const prefix=key.slice(0,key.lastIndexOf('-')+1);
      [...String(v)].reverse().forEach((ch,j)=>work[prefix+(end-j)]=ch);
     }
    }else if(s.bring!==null)work['rem-carry-'+(s.index+1)]=String(current);
   }
   assert.equal(stepHelp(task,work).key,'story-rem');
   work['story-rem']=String(r);
   assert.equal(stepHelp(task,work).key,undefined);
  }
 });
}
test('zero quotient digits stay visible and exact fits need no extra box',()=>{
 for(const [a,total] of [[707,101],[708,102]]){
  const q={...example,expression:a+' balls. 7 fit in each box.',prompt:'How many boxes are needed?',answer:total};
  const m=lesson(q);
  assert.ok(m.steps.some(s=>s.includes('0 ÷ 7 = 0')));
  assert.ok(m.steps.at(-1).includes(total+' boxes'));
 }
});

test('ordinary short and long division derive every digit before the inverse check',()=>{
 for(const id of ['division5','longDiv6']){
  const tasks=questionPool(id).filter(q=>q.expression.includes('÷'));
  assert.ok(tasks.length);
  for(const q of tasks){
   const [a,b]=q.expression.split(' ÷ ').map(Number);
   const m=lesson(q),n=Math.floor(a/b),r=a%b;
   let left=a;
   for(const [i,digit] of [...String(n)].entries()){
    const scale=10**(String(n).length-i-1),current=Math.floor(left/scale);
    left-=Number(digit)*b*scale;
    const step=m.steps[i+1];
    assert.ok(step?.includes(current+' ÷ '+b+' = '+digit+' remainder '+Math.floor(left/scale)),q.expression);
    if(digit==='0')assert.match(step,/place holder|placeholder/);
   }
   assert.equal(left,r);
   assert.equal(m.check,n+' × '+b+' + '+r+' = '+a);
  }
 }
});
test('6367 ÷ 9 explains why the zero belongs in the tens column',()=>{
 const q=questionPool('division5').find(q=>q.expression==='6367 ÷ 9');
 const m=lesson(q,{year:5});
 assert.match(m.steps.join(' '),/63 ÷ 9 = 7 remainder 0.*6 ÷ 9 = 0 remainder 6.*0 in the tens column.*67 ÷ 9 = 7 remainder 4/);
 assert.match(m.steps.at(-1),/707 remainder 4/);
 assert.doesNotMatch(m.steps.join(" "),/Exchange 0 for 0/);
});
test('Coach counts groups of ten in Year 4 and saves the inverse check until after division',()=>{
 const q=questionPool('divide4').find(q=>q.expression==='255 ÷ 9');
 assert.match(lesson(q).steps.join(' '),/10 groups of 9 use 90.*90, 180.*20 groups.*75.*8 groups.*3 left/);
 for(const q of [example,questionPool('division5').find(q=>q.expression==='6367 ÷ 9')]){
  const m=lesson(q);
  assert.ok(!m.visual.includes('worksheet-caption'));
  assert.ok(m.check.includes('×'));
 }
});
test('printed division solutions do not append a second copy of each step',async()=>{
 const {sheetItems}=await import('../dist/worksheets.mjs');
 for(const year of [5,6]){
  const item=sheetItems({year},0,true).find(x=>['division5','longDiv6'].includes(x.id));
  assert.match(item.steps.at(-1),/^Read the top row/);
 }
});
