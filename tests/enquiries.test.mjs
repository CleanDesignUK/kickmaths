import test from 'node:test';
import assert from 'node:assert/strict';
import {enquiries} from '../dist/enquiry-bank.mjs';
import {enquiryView,enquiryLink} from '../dist/enquiries.mjs';
import {syllabusIds} from '../dist/curriculum.mjs';
import {lesson} from '../dist/lesson.mjs';
import {questionPool} from '../dist/engine.mjs';
import {firstStep,promptFor} from '../dist/scaffold.mjs';

// Source lines from the statutory lists only, including parent bullets.
const refs=[122,123,124,125,126,139,140,141,142,153,167,168,175,176,177,178,179,180,181,182,183,184,185,186,187,188,201,202,203,212,223,224,225,226,227,228,237,238,239,240,241,242,243,244,245,246,247,256,257,258,259,269,270,278,279,280,281,282,283,284,285,297,298,299,300,309,310,320,321,322,338,339,340,341,342,343,354,355,356,357,358,359,360,369,370,371,381,382,383,384,385,386,387,401,402,403,404,405,406,407,419,420,421,422,431,432,443,444,445,446,447,448,449,450,451,463,464,465,472,473,474,475,476,489,490,491,492,493,494,495,496,497,498,517,518,519,520,521,522,536,537,538,539,550,551,552,560,561,579,580,581,582,583,584,595,596,597,598,607,608,609,610,611,612,613,614,615,616,617,633,634,635,636,637,638,639,640,641,642,643,644,671,672,673,674,675,676,677,689,690,691,692,693,694,695,696,697,708,717,718,731,732,733,734,742,743,744,745,746,747,748,749,750,766,767,768,769,770,771,772,773,774,775,776,791,792,793,794,807,808,809,810,811,824,825,826,827,828,829,830,844,845,846,847,848,860,861,870,871];
test('statutory mapping has no missing lines, cross-year links or duplicate keys',()=>{
 assert.deepEqual(enquiries.flatMap(t=>t.refs).sort((a,b)=>a-b),refs);
 assert.equal(new Set(enquiries.map(t=>t.key)).size,enquiries.length);
 for(const t of enquiries){
  assert.ok(t.refs.every(n=>[219,333,439,575,726,900].findIndex(limit=>n<limit)+1===t.year));
  assert.ok(syllabusIds(t.year).includes(t.id),t.id);
  assert.ok(t.title&&t.task&&t.solution&&t.group);
  const p={year:t.year,id:'a',name:'<child>'},html=enquiryView(p,t.year,t.key,true);
  assert.ok(html.includes('<details><summary>Check my thinking')&&html.includes('&lt;child&gt;'));
  assert.ok(html.includes('data-skill="'+t.id+'"'));
  assert.ok(!enquiryView(p,t.year,t.key,false).includes('data-skill='));
  assert.equal(enquiryLink({...p,pathway:'wales'}),'');
 }
});
test('coaching builds from sharing and tens to partitioning, remainders and context',()=>{
 for(const id of ['share1','groups1','fracAmount1','fraction1','place2']){
  for(const q of questionPool(id)){
   const p={year:id==='place2'?2:1};
   assert.doesNotMatch(JSON.stringify([lesson(q,p),promptFor(q,p),firstStep(q,p)]),/[×÷]/);
  }
 }
 const qs=questionPool('divWritten3');
 assert.ok(qs.some(q=>q.answer>12));
 for(const q of qs){
  const [n,d]=q.expression.split(' ÷ ').map(Number);
  assert.ok(n<=99&&q.answer*d===n);
  if(q.answer>10)assert.match(lesson(q).steps.at(-1),new RegExp('= '+q.answer+'$'));
 }
 for(const q of questionPool('division5').filter(q=>q.prompt.includes('Vans'))){
  const [n,d]=q.expression.match(/\d+/g).map(Number);
  assert.equal(q.answer,Math.ceil(n/d));
  assert.match(lesson(q).check,/seats/);
 }
});
test('decimal coaching uses the precision displayed, including thousandths',()=>{
 for(const q of questionPool('decimalFrac5')){
  const places=q.expression.split('.')[1].length;
  const last=lesson(q,{year:5}).steps.at(-1);
  assert.ok(last.endsWith('/'+10**places));
  const [num,den]=last.split(' = ')[1].split('/').map(Number);
  assert.equal(num/den,Number(q.expression));
 }
});
