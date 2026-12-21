import {schoolPlan} from './school.mjs?v=8.6.0';
import {welsh,stepFor} from './wales.mjs?v=8.6.0';
import {skillById,DAY} from './engine.mjs?v=8.6.0';
import {esc,mathText} from './visuals.mjs?v=8.6.0';

// Each problem asks for a prediction before offering explanations. The wrong
// reasons represent plausible errors. They are never assigned to a pupil as a diagnosis.
export function tasks(seed=0){
 const i=seed%4,j=seed%3,n=3+i,a=6+j,b=2+j,d=5+Math.floor(seed/4)%3;
 const cards=[];
 function card(year,id,question,right,other,reason,trap,explain,explore){
  cards.push({year,id,question,right:String(right),other:String(other),reason,trap,explain,explore});
 }
 card(1,'objects1',`I put ${n} balls in a line. Then I spread them out. How many now?`,n,n+1,
  'I only moved them.','A longer line has more balls.',`There are still ${n}. No ball joined or left.`,'Try it with buttons. How could you make the same number look different?');
 card(1,'compare1',`I have ${n} red cones and ${n+1} blue cones. I pair one red with one blue. Which colour has one left?`,'Blue','Red',
  'There is one more blue cone.','Red comes first in each pair.',`${n} pairs use all the red cones. There is one blue cone left.`,'What could you add to make the two sets equal?');
 card(1,'add10',`Sam has ${a} cards. Sam gives one to Mia. Mia gives it back. How many does Sam have now?`,a,a-1,
  'Taking one away and adding one undo each other.','Only the first move counts.',`${a} − 1 = ${a-1}. Then ${a-1} + 1 = ${a}.`,'What if Sam gives away two and gets both back?');
 card(1,'bonds10',`There are ${n} red balls and ${10-n} blue balls. I swap one red for one blue. Are there still ten?`,'Yes','No',
  'One leaves and one joins.','There is one more blue, so there must be eleven.',`Now there are ${n-1} red and ${11-n} blue. That still makes ten.`,'Find another pair that makes ten.');
 card(1,'shape1','A triangle is turned upside down. Is it still a triangle?','Yes','No',
  'It still has three straight sides.','A triangle must point up.','Turning a shape keeps the sides and corners the same.','Trace a triangle and turn the paper. What changes?');
 card(1,'share1',`There are ${2*n} oranges. One player takes ${n+1} and another gets ${n-1}. Is that an equal share?`,'No','Yes',
  'One player has more.','All the oranges are used.',`Move one orange across. Each player now has ${n}.`,'Can you make two equal groups with one extra orange?');

 const two=10*d+b;
 card(2,'place2',`Which is worth more in ${two}, the ${d} or the ${b}?`,`The ${d} in the tens place`,`The ${b} in the ones place`,
  'Each ten is worth ten ones.','The digit on the right is always worth more.',`${d} tens are worth ${d*10}. The ones are worth ${b}.`,'What would happen if you swapped the digits?');
 card(2,'count2',`Start at ${two}. Add ten twice. Does the ones digit change?`,'No','Yes',
  'Only whole tens were added.','Adding must change every digit.',`${two}, ${two+10}, ${two+20}. The ones digit stays ${b}.`,'What if you add eleven instead?');
 card(2,'mental2',`Which gives the same total as ${two} + 9?`,`${two} + 10 − 1`,`${two} + 10 + 1`,
  'Adding ten adds one too many.','Nine is one more than ten.',`${two} + 10 = ${two+10}. Take one away to get ${two+9}.`,'How could you add nineteen using the same idea?');
 card(2,'inverse2',`If ${n} + ${a} = ${a+n}, which calculation checks it?`,`${a+n} − ${a} = ${n}`,`${a+n} + ${a} = ${n}`,
  'Take one part from the whole to find the other.','Add a part to the whole to find the other.',`The whole is ${a+n}. Taking away ${a} leaves ${n}.`,'Can you write the other subtraction?');
 card(2,'shape2','A square is standing on one corner. How many straight sides can you trace?',4,3,
  'Turning it keeps all four sides.','The bottom corner removes a side.','A corner is where two sides meet. Turn the square back to check.','Could a rectangle have the same number of sides?');
 card(2,'groups2',`Which has more cones, ${n} groups of 2 or 2 groups of ${n}?`,'They are equal',`${n} groups of 2`,
  'You can turn the same array around.','More groups always means more cones.',`${n} × 2 = ${n*2} and 2 × ${n} = ${n*2}.`,'Draw both arrays. Where can you see the groups?');

 const three=100*n+10+b;
 card(3,'place3',`From ${three}, add ten and subtract one. Is the result bigger or smaller than the start?`,'Bigger','Smaller',
  'Ten more and one less is nine more.','Subtracting last always makes it smaller than the start.',`${three} + 10 = ${three+10}. Then ${three+10} − 1 = ${three+9}.`,'How could you make the answer nine less?');
 card(3,'mental3',`A team gets ${three} points and then 99 more. Which method works?`,`Add 100 then subtract 1`,`Subtract 100 then add 1`,
  '99 is one less than 100.','99 means move back by almost a hundred.',`${three} + 100 − 1 = ${three+99}.`,'What would you change to add 98?');
 card(3,'colSub1',`In ${a}2 − 17, how many ones are available after exchanging one ten?`,12,5,
  'One ten becomes ten ones.','Subtract the smaller digit from the larger digit.',`${a}2 becomes ${a-1} tens and 12 ones. Now 12 − 7 = 5. The answer is ${10*a-15}.`,'Why must the number of tens also change?');
 card(3,'table4',`There are ${n} rows of four seats. Double the rows. How many seats now?`,n*8,n*4+2,
  'There are two copies of every row.','Doubling means adding two seats.',`${n} × 4 = ${n*4}. Twice that is ${n*8}.`,'Can you keep the rows and double the seats per row instead?');
 card(3,'fracOrder3',`Two identical pizzas are shared equally. Which piece is bigger?`,`1/${n}`,`1/${n+1}`,
  'Fewer equal pieces means larger pieces.','The bigger bottom number makes the piece bigger.',`Cutting the same whole into ${n+1} equal pieces makes each smaller than cutting it into ${n}.`,'Would this still be certain with different-sized pizzas?');
 card(3,'perimeter3',`A ${a} cm by ${b} cm rectangle gets 1 cm longer and 1 cm narrower. What happens to the perimeter?`,'It stays the same','It increases by 1 cm',
  'Two sides gain 1 cm and two lose 1 cm.','Only the longest side matters.',`Both pairs of dimensions add to ${a+b} cm. The perimeter stays ${2*(a+b)} cm.`,'Find another rectangle with this perimeter.');

 card(4,'place4',`A stadium has ${three*10} seats. Ten seats are removed. Which place changes?`,'Tens','Hundreds',
  'One group of ten has been removed.','The zero at the end makes ten into a hundred.',`${three*10} − 10 = ${three*10-10}. Only the tens digit changes.`,'Would only one digit change if the tens digit started at zero?');
 card(4,'round4',`A whole number rounds to ${a*100} to the nearest hundred. Which is the smallest possible number?`,a*100-50,a*100-49,
  'The halfway number rounds up.','The halfway number always rounds down.',`${a*100-50} is exactly halfway between ${(a-1)*100} and ${a*100}. One less rounds down.`,'What is the largest possible number?');
 card(4,'area4',`Two rectangles both have ${n*4} square tiles. One is 4 tiles wide and the other is 2 tiles wide. Which is longer along the other side?`,'The 2-wide rectangle','Both other sides are equal',
  'Halving the width doubles the other side for the same area.','Equal areas mean equal side lengths.',`4 × ${n} and 2 × ${2*n} both give ${4*n} tiles.`,'Draw both rectangles. Do they have the same perimeter?');
 card(4,'tableStructure4',`Which equals ${a} × 9?`,`${a} × 10 − ${a}`,`${a} × 10 − 1`,
  'Remove one whole group.','Remove just one object.',`Ten groups give ${a*10}. Removing a group of ${a} leaves ${9*a}.`,'How could you use ten groups to find eleven groups?');
 card(4,'fracEq4',`Which has the same value as 1/${n}?`,`2/${n*2}`,`2/${n+1}`,
  'Every piece was split in two.','Add one to both numbers.',`Splitting every piece in half gives twice as many pieces. Two new pieces cover one original piece.`,'What happens if you split every piece into three?');
 card(4,'decimal4',`Which is greater, 0.${d} or 0.${d}0?`,'They are equal',`0.${d}0`,
  'The extra zero means zero extra hundredths.','More decimal places means a larger number.',`${d} tenths and ${10*d} hundredths cover the same amount.`,'Write a decimal just one hundredth greater.');

 card(5,'place6',`A number has ${d} hundred thousands and ${b} hundreds. All its other digits are zero. Which number is it?`,d*100000+b*100,d*100000+b*1000,
  'The smaller amount is made of hundreds.','The smaller amount is made of thousands.',`${d*100000} + ${b*100} = ${d*100000+b*100}. The empty places need zeros.`,'How much would moving the hundreds digit one place left add?');
 card(5,'mental5',`A club pays £${a*1000} for kit and gets £${d*10} back. Which is the net cost?`,`£${a*1000-d*10}`,`£${a*1000+d*10}`,
  'A refund reduces the cost.','Every amount mentioned must be added.',`£${a*1000-d*10} + £${d*10} returns to £${a*1000}.`,'How could you estimate the cost first?');
 card(5,'factors5',`Is ${d} a factor of ${d*n+1}?`,'No','Yes',
  'Division leaves one over.','Being close to a multiple is enough.',`${d} × ${n} = ${d*n}. The next multiple is ${d*(n+1)}.`,'Which smaller number is the nearest multiple?');
 card(5,'fracEq5',`A player says ${n}/${2*n} equals ${n+1}/${2*n+1}. Is that true?`,'No','Yes',
  'The first is half. The second is more than half.','Adding one to both numbers keeps a fraction equal.',`Twice ${n+1} is ${2*n+2}, not ${2*n+1}. The second numerator is more than half its denominator.`,'How would you change the second denominator to make the fractions equal?');
 card(5,'contextDiv5',`A minibus seats ${a}. There are ${a*d+1} players. How many minibuses are needed?`,d+1,d,
  'The leftover player needs a seat.','Only full minibuses count.',`${d} buses hold ${a*d}. One more player needs another bus.`,'How many minibuses would be full?');
 card(5,'percent5',`Which is greater, 25% of ${8*d} or half of ${4*d}?`,'They are equal',`Half of ${4*d}`,
  'A quarter of twice as much equals half of the original.','A half always gives more than a quarter.',`${8*d} ÷ 4 = ${2*d}. Also ${4*d} ÷ 2 = ${2*d}.`,'Why does the size of the whole matter?');

 card(6,'place7',`One million is split equally among ${[2,4,5,10][i]} clubs. Which share is correct?`,1000000/[2,4,5,10][i],100000/[2,4,5,10][i],
  'The shares must multiply back to one million.','The shares should total one hundred thousand.',`${1000000/[2,4,5,10][i]} × ${[2,4,5,10][i]} = 1,000,000.`,'What would happen to each share if the number of clubs doubled?');
 card(6,'order6',`Which is larger, ${a} + ${b} × ${d} or (${a} + ${b}) × ${d}?`,'The bracketed one','They are equal',
  'The brackets make the multiplier apply to both numbers.','The order of the numbers is the same.',`Without brackets the value is ${a+b*d}. With brackets it is ${(a+b)*d}. The difference is ${d-1} extra groups of ${a}.`,'Which multiplier would make both calculations equal?');
 card(6,'simplify6',`A player reduces ${4*n}/${6*n} to 4/6. Is it in simplest form?`,'No','Yes',
  'Both numbers still share a factor of two.','Any smaller numerator means the fraction is fully simplified.',`Divide 4 and 6 by 2 to get 2/3. There is no common factor greater than 1.`,'Which single divisor takes the original fraction straight to 2/3?');
 card(6,'ratio6',`Red and blue shirts are in the ratio 2 to 3. There are ${n*2} red shirts. How many blue shirts?`,3*n,n*2+1,
  'Scale both parts by the same factor.','Blue is always one more than red.',`One part is ${2*n} ÷ 2 = ${n}. Three parts make ${3*n}.`,'What fraction of all the shirts is blue?');
 card(6,'equation6',`If ${b} × x + ${n} = ${b*a+n}, which value of x balances the equation?`,a,b*a,
  'Subtract the added amount, then divide by the coefficient.','Subtracting the added amount gives x straight away.',`${b} × x = ${b*a}. Dividing by ${b} gives ${a}. Check by substitution.`,'How would the right side change if x increased by one?');
 card(6,'mean6',`The mean of three scores is ${a}. A fourth score is also ${a}. What happens to the mean?`,'It stays the same','It increases',
  'The extra score equals the old equal share.','A larger total always gives a larger mean.',`The total changes from ${3*a} to ${4*a}. Sharing between four gives ${4*a} ÷ 4 = ${a}.`,'Give three different starting scores with that mean.');
 return cards;
}

const route=p=>welsh(p)?'step'+stepFor(p):'year'+p.year;
export function history(p,now=Date.now()){
 if(!Array.isArray(p.reasoning))return [];
 return p.reasoning.filter(r=>r?.route===route(p)&&skillById(r.id)&&r.at<=now&&r.at>=now-30*DAY&&typeof r.answer==='boolean'&&typeof r.reason==='boolean');
}
export function reasoningTask(p,now=Date.now()){
 const plan=schoolPlan(p,now),past=new Set(plan.past);
 const records=history(p,now);
 const count=id=>records.filter(r=>r.id===id).length;
 const eligible=tasks(0).filter(t=>past.has(t.id)&&(welsh(p)||p.year===t.year));
 const recentlyUsed=new Set(p.sessions.at(-1)?.rows?.map(r=>r.q?.skillId));
 const rank=id=>recentlyUsed.has(id)?0:plan.focus.ids.includes(id)?1:2;
 const task=eligible.sort((a,b)=>count(a.id)-count(b.id)||rank(a.id)-rank(b.id))[0];
 if(!task)return null;
 const turn=count(task.id),card=tasks(turn%12).find(c=>c.id===task.id);
 const flip=n=>((records.length*3+n*11+task.id.length)%7)<3;
 return {...card,profile:p.id,route:route(p),answerFirst:flip(0),reasonFirst:flip(2)};
}
export function recordReason(p,t,now=Date.now()){
 if(p.id!==t.profile||t.route!==route(p)||typeof t.answer!=='boolean'||typeof t.chosenReason!=='boolean'||t.saved)return;
 t.saved=true;
 const existing=Array.isArray(p.reasoning)?p.reasoning.slice(-119):[];
 p.reasoning=[...existing,{route:t.route,id:t.id,at:now,answer:t.answer,reason:t.chosenReason}];
}
export function reasoningButton(p,now=Date.now()){
 if(!reasoningTask(p,now))return '';
 return `<section class="reason-start"><div><b>Can you explain why?</b><p>One problem. Choose an answer, then a reason. No timer.</p></div><button class="btn white" data-action="reason-start" data-id="${esc(p.id)}">Reasoning challenge</button></section>`;
}
export function reasoningReport(p,now=Date.now()){
 const rows=history(p,now);
 if(!rows.length)return '';
 const both=rows.filter(r=>r.answer&&r.reason).length;
 const answerOnly=rows.filter(r=>r.answer&&!r.reason).length;
 const last=rows.at(-1);
 return `<section class="coach-evidence"><h3>Mathematical reasoning</h3>
 <p><b>${both} of ${rows.length}</b> challenges with both the answer and reason correct in the last 30 days. ${answerOnly?consistentPrompt(answerOnly):''}</p>
 <p>Latest topic · ${esc(skillById(last.id).title)}. ${last.reason&&last.answer?'Ask your child to make up another example and explain it without choices.':last.reason?'The reason was correct. Ask your child to check the calculation again.':'Ask your child to show the idea with a drawing or a different example.'}</p></section>`;
}
function consistentPrompt(n){return `On ${n} ${n===1?'occasion':'occasions'}, the answer was correct but the selected reason was not.`;}
export function reasoningView(t){
 const step=t.answer===undefined?1:t.chosenReason===undefined?2:3;
 const readable=text=>mathText(text.replace(/\b\d{4,}\b/g,n=>Number(n).toLocaleString('en-GB')));
 const options=(right,other,first)=>`<div class="reason-options">${(first?[right,other]:[other,right]).map((text,i)=>`<button data-action="reason-pick" data-step="${step}" data-index="${i}">${readable(text)}</button>`).join('')}</div>`;
 const success=t.answer&&t.chosenReason;
 return `<div class="reason-task">
 <span class="eyebrow">${esc(skillById(t.id).title)} · ${step===3?'Review':'Step '+step+' of 2'}</span>
 <h2 id="dialog-title">${step===1?'What do you think?':step===2?'Which reason works?':success?'Both parts correct':t.answer?'Right answer. Check why.':t.chosenReason?'Good reasoning. Check the answer.':'Let’s work it through.'}</h2>
 <p class="reason-question">${mathText(t.question)}</p>
 ${step===1?options(t.right,t.other,t.answerFirst):step===2?`<p>You chose <b>${readable(t.answer?t.right:t.other)}</b>. Think about why before choosing.</p>${options(t.reason,t.trap,t.reasonFirst)}`:
 `<div class="reason-solution"><b>${readable(t.right)}</b><p>${mathText(t.reason)}</p><p>${readable(t.explain)}</p></div>
 <p><b>Try saying it aloud</b></p><p>${esc(t.explore)}</p><button class="btn lime" data-action="close-dialog">Done</button>`}
 </div>`;
}
