import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {practiceSet} from '../dist/free-kick.mjs';
import {safePage} from '../dist/usage.mjs';
test('Five unique questions with three distinct valid choices, a correct model and an inverse check',()=>{
 for(const mode of ['half','quarter','ten',...Array.from({length:12},(_,i)=>String(i+1))]){
  const seen=new Set();
  for(let k=0;k<120;k++){
   const set=practiceSet(mode,()=>k/120);
   assert.equal(new Set(set.map(q=>q.question)).size,5);
   for(const q of set){
    assert.equal(new Set(q.options).size,3);
    assert.ok(q.options.every(n=>n>=0&&Number.isInteger(n)));
    assert.ok(q.options.includes(q.right));
    const size=q.rows*q.cols;
    if(mode==='ten'){
     assert.equal(q.right+q.filled,10);
     if(q.right===1)assert.match(q.method,/last gap\./);
     if(q.filled>5 && q.right>1)assert.ok(q.method.includes(q.right+' gaps.'));
    }
    else if(['half','quarter'].includes(mode))assert.equal(q.right*(mode==='half'?2:4),size);
    else assert.equal(q.right,size);
    assert.ok(q.method&&q.hint&&q.check);seen.add(q.n);
   }
  }
  assert.equal(seen.size,Number(mode)?12:9);
 }
});
test('Wales has a distinct discoverable source, no commercial prompts, private analytics path',()=>{
 const html=fs.readFileSync('dist/primary-maths-wales/index.html','utf8');
 assert.match(html,/href="https:\/\/kickmaths.co.uk\/primary-maths-wales\/"/);
 assert.match(html,/hwb.gov.wales/);assert.match(html,/pathway=wales/);
 assert.doesNotMatch(html,/data-tutor=|data-whatsapp/);
 assert.match(fs.readFileSync('dist/sitemap.xml','utf8'),/primary-maths-wales/);
 assert.equal(safePage(new URL('https://kickmaths.co.uk/primary-maths-wales/?x=private#shots')).url,'https://kickmaths.co.uk/primary-maths-wales/');
});
