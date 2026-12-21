import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {providers,tuition} from '../dist/tuition.mjs';
import {kickQuestions} from '../dist/free-kick.mjs';
test('five different shots have exactly one right choice for every table',()=>{
 for(let t=1;t<=12;t++)for(let i=0;i<12;i++){
  const shots=kickQuestions(t,()=>i/12);
  assert.equal(new Set(shots.map(q=>q.n)).size,5);
  for(const q of shots){
   assert.equal(q.right,t*q.n);
   assert.equal(new Set(q.options).size,3);
   assert.ok(q.options.includes(q.right)&&q.options.every(x=>x>=t&&x<=12*t&&x%t===0));
  }
 }
});
test('only parent marketing pages advertise and every destination has a fixed, non-personal campaign',()=>{
 const read=path=>readFileSync('dist/'+path,'utf8');
 for(const {slug} of JSON.parse(read('marketing-pages.json'))){
  const html=read((slug?slug+'/':'')+'index.html');
  assert.equal(html.includes('data-tutor='),['parents','primary-maths-tutors'].includes(slug),slug);
 }
 for(const placement of ['signup','parents','guide','progress','report']){
  const html=tuition(placement);
  assert.match(html,/Advertisement/);
  assert.equal((html.match(/rel="sponsored noopener noreferrer"/g)||[]).length,8);
  const urls=[...html.matchAll(/href="([^"]+)"/g)].map(m=>new URL(m[1].replaceAll('&amp;','&')));
  const wa=urls.shift();
  assert.equal(wa.origin+wa.pathname,'https://wa.me/447480231362');
  assert.match(wa.searchParams.get('text'),/^Hi North Wales Tutoring, I found you through KickMaths/);
  assert.deepEqual(urls.map(u=>u.hostname),providers.map(p=>p[2]));
  for(const url of urls)assert.deepEqual(Object.fromEntries(url.searchParams),{utm_source:'kickmaths',utm_medium:'referral',utm_campaign:'parent_tuition',utm_content:placement});
 }
 for(const view of ['match','home','practice','results','worksheet','free-kick'])assert.equal(tuition(view),'');
});
