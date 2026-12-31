import {contextDivision,contextLesson,integerDivisionLesson} from './context-division.mjs?v=8.6.4';
import {explainQuantity} from "./explanations.mjs?v=8.6.0";
import {esc,mathText} from './visuals.mjs?v=8.6.0';
import {workedMarkup} from './experience.mjs?v=8.6.0';
import {explain} from './engine.mjs?v=8.6.0';
import {writtenTask} from './written-work.mjs?v=8.6.0';
import {columnMethod} from './column-method.mjs?v=8.6.0';
import {teachingYear} from './teaching-order.mjs?v=8.6.0';
import {welsh,stepFor} from './wales.mjs?v=8.6.0';

const fmt=n=>n.toLocaleString('en-GB',{maximumFractionDigits:6});
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const model=(title,steps,check='',visual='')=>({title,steps,check,visual});
function strip(parts,filled,label=''){
 if(!Number.isInteger(parts)||parts<1||parts>36||filled>parts)return '';
 return `<div class="fraction-rail" role="img" aria-label="${filled} of ${parts} equal parts shaded">${Array.from({length:parts},(_,i)=>`<span class="${i<filled?'filled':''}">${esc(label)}</span>`).join('')}</div>`;
}
function pairedBars(a,b,c,d){
 if(Math.max(b,d)>36||a>b||c>d)return '';
 return `<div class="paired-bars">${[[a,b],[c,d]].map(([n,m])=>`<div><b>${n}/${m}</b>${strip(m,n)}</div>`).join('')}</div>`;
}
function reduction(n,d){
 const factor=gcd(n,d);
 return factor>1?[`Divide both by ${factor}. ${n}/${d} = ${n/factor}${d===factor?'':'/'+d/factor}.`]:[];
}
function smallSum(a,b,op,answer,year){
 const add=op==='+',sign=add?1:-1;
 const gap=add?10-a:a-10;
 const rows=Array.from({length:Math.ceil(Math.max(a,answer,1)/10)},(_,i)=>
  `<div class="ten-frame">${Array.from({length:10},(_,j)=>{
   const n=i*10+j;
   return `<span class="${n<Math.min(a,answer)?'kept':n<Math.max(a,answer)?add?'extra':'removed':''}"></span>`;
  }).join('')}</div>`).join('');
 const steps=gap>0&&gap<b?[`Split ${b} into ${gap} and ${b-gap}.`,`${a} ${op} ${gap} = 10`,`10 ${op} ${b-gap} = ${answer}`]:
 [b===0?`Zero means nothing changes. Keep ${a}.`:`Start with ${a}. ${add?'Add the blue counters':'Take away the crossed counters'}.`,`${a} ${op} ${b} = ${answer}`];
 return model(gap>0&&gap<b?'Stop at ten':add?'Count on':'Count back',steps,
  year===1?(add?'Count all the counters.':'Count the counters that are left.'):`${answer} ${sign>0?'−':'+'} ${b} = ${a}`,rows);
}
function partition(a,b,op,answer){
 const add=op==='+', gap=add?10-a%10:a%10;
 if(b>0&&b<10){
  if(a<10&&answer<=10)return model(add?'Count on':'Count back',[`Start at ${a} and count ${add?'on':'back'} ${b} ${b===1?'step':'steps'}.`,`${a} ${op} ${b} = ${answer}`],`${answer} ${add?'−':'+'} ${b} = ${a}`);
  const check=`${fmt(answer)} ${add?'−':'+'} ${b} = ${fmt(a)}`;
  if(gap>0&&gap<b){
   const mid=add?a+gap:a-gap;
   return model('Bridge through a multiple of ten',[`Split ${b} into ${gap} and ${b-gap}.`,`${fmt(a)} ${op} ${gap} = ${fmt(mid)}`,`${fmt(mid)} ${op} ${b-gap} = ${fmt(answer)}`],check);
  }
  const ones=a%10;
  if(add&&ones+b===10){
   const tens=Math.floor(a/10);
   return model('Make a new ten',[
    `${ones} + ${b} = 10. Exchange 10 ones for 1 ten.`,
    `You had ${tens} ${tens===1?'ten':'tens'}. Now you have ${tens+1} tens.`+(tens===9?' Exchange 10 tens for 1 hundred.':''),
    `${fmt(a)} + ${b} = ${fmt(answer)}`
   ],check);
  }
  const tip=!add&&!ones?`Exchange one ten for 10 ones. 10 − ${b} = ${10-b}.`:
   `Start with the ones. ${ones} ${op} ${b} = ${add?ones+b:ones-b}.`;
  return model('Work with the ones',[tip,`${fmt(a)} ${op} ${b} = ${fmt(answer)}`],check);
 }
 let running=a;
 const steps=String(b).split('').map((d,i,ds)=>Number(d)*10**(ds.length-1-i)).filter(Boolean).map(part=>{
  const before=running;running+=op==='+'?part:-part;
  return `${fmt(before)} ${op} ${fmt(part)} = ${fmt(running)}`;
 });
 return model('Work by place value',steps.length?steps:[`Adding or subtracting zero leaves ${a}.`],`${fmt(answer)} ${op==='+'?'−':'+'} ${fmt(b)} = ${fmt(a)}`);
}
function counterGroups(g,n){
 return `<div class="counter-groups" aria-label="${g} groups of ${n}" role="img">${`<span>${'<i></i>'.repeat(n)}</span>`.repeat(g)}</div>`;
}
export function lesson(q,p={}){
 const id=q.skillId,year=welsh(p)?[0,1,3,5][stepFor(p)]:p.year||teachingYear(id)||1;
 if(['groups1','share1','groups2'].includes(id)&&q.visual?.type==='groups'){
  const {groups:g,each:n}=q.visual,total=g*n,share=q.prompt.includes('each'),formal=id==='groups2';
  const count=Array(g).fill(n).join(' + ')+' = '+total;
  return model(share?'Share fairly':'Count equal groups',[
   share?`Give one ball to each of the ${g} players. Keep going until all ${total} balls are gone.`:`Draw ${g} circles. Put ${n} dots in each one.`,
   share?`Each player has ${n} balls.`:count,
   ...(formal?[share?`${total} ÷ ${g} = ${n}`:`${g} × ${n} = ${total}`]:[])
  ],share?count:'Count each dot once.',counterGroups(g,n));
 }
 if(id==='missing20'){
  const [left,op,right,,end]=q.expression.split(' ');
  const start=op==='−'&&left==='?',take=op==='−'&&!start;
  const a=Number(take?left:end),b=Number(take?end:left==='?'?right:left);
  const sum=smallSum(a,b,start?'+':'−',q.answer,year);
  const why=start?`There are ${a} left. To undo the subtraction, add back ${b}.`:
   take?`You started with ${a}. Subtract the ${b} left to find how many were taken away.`:
   `The whole is ${a}. Subtract the part you know, ${b}, to find the other part.`;
  return model(start?'Find the starting number':'Find the missing part',[why,...sum.steps],q.expression.replace('?',String(q.answer)),sum.visual);
 }
 if(id==='fracAmount1'){
  const [,parts,total]=q.expression.match(/1\/(\d+) of (\d+)/).map(Number);
  return model(parts===2?'Find a half':'Find a quarter',[
   `Draw ${parts} circles. Share ${total} balls, one at a time.`,
   `Each circle has ${q.answer}. Take one circle.`
  ],Array(parts).fill(q.answer).join(' + ')+' = '+total,counterGroups(parts,q.answer));
 }
 const story=contextDivision(q);if(story)return contextLesson(story);
 const quantity=explainQuantity(q,year);if(quantity)return quantity;
 const expr=String(q.expression||'').replaceAll(',',''),ans=q.answer;
 const nums=(expr.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
 const [a,b,c]=nums;
 if(q.key.startsWith('column')){
  const m=columnMethod(q),exchange=m.exchanges[0];
  const detail=exchange?[`Look at the ${m.steps[exchange.at].place}. ${exchange.before[exchange.at]} is smaller than ${m.steps[exchange.at].b}.`,exchange.text]:
   [q.op==='+'?'Make a group of ten whenever a column reaches ten.':'Line up the ones, tens and hundreds. Subtract from the top number.'];
  return model(year<=3?'Start with the ones':'Line up matching places',detail,'',workedMarkup(q));
 }
 const task=writtenTask(q);
 if(task){
  const {a,b}=task,mul=task.type==='multiply',decimal=id.startsWith('decimal');
  if(mul&&(year<=3||id==='mulWritten3')&&a<100&&b<10){
   const tens=a-a%10,ones=a%10;
   return model('Split into tens and ones',[`${a} = ${tens} + ${ones}`,`${tens} × ${b} = ${tens*b}`,`${ones} × ${b} = ${ones*b}`,`${tens*b} + ${ones*b} = ${ans}`],`${ans} ÷ ${b} = ${a}`,
    `<div class="split-board"><span>${b} × ${tens}</span><span>${b} × ${ones}</span></div>`);
  }
  if(id==='divWritten3'&&a/b>10){
   const tens=Math.floor(a/b/10)*10,first=tens*b,left=a-first;
   return model('Split into friendly multiples',[
    `Share ${first} first. ${first} ÷ ${b} = ${tens}.`,
    `Now share what is left. ${a} − ${first} = ${left}. ${left} ÷ ${b} = ${left/b}.`,
    `Each group gets ${tens} + ${left/b} = ${ans}`
   ],`${ans} × ${b} = ${a}`,`<div class="split-board"><span>${first} ÷ ${b}</span><span>${left} ÷ ${b}</span></div>`);
  }
  if(id==='division5'||id==='longDiv6')return integerDivisionLesson(a,b);
  if(id==='divide4'){
   const quotient=Math.floor(a/b),r=a%b,tens=quotient-quotient%10,ones=quotient%10;
   return model('Make groups by place value',[
    ...(tens?[`10 groups of ${b} use ${10*b}. Count in ${10*b}s without passing ${a}. ${Array.from({length:tens/10},(_,i)=>(i+1)*10*b).join(', ')}. That makes ${tens} groups.`,`${tens} groups take ${tens} × ${b} = ${tens*b}. That leaves ${a-tens*b}.`]:[]),
    `${a-tens*b} gives ${ones} ${ones===1?"group":"groups"} of ${b} with ${r} left.`,
    `In total there are ${quotient} full groups${r?' and '+r+' left over':''}.`
   ],`${quotient} × ${b} + ${r} = ${a}`,workedMarkup(q));
  }
  if(!mul&&(year<=3||id==='divWritten3')&&a%b===0&&a/b<=12)return model('Use the matching times table',
   [`Count groups of ${b} up to ${a}.`,Array.from({length:a/b},(_,i)=>(i+1)*b).join(', '),`There are ${a/b} groups.`],`${a/b} × ${b} = ${a}`,strip(a/b,a/b,b));
  const lead=decimal?(mul?'Multiply as whole numbers first. Put the decimal point back using the number of decimal places in the factors.':'Keep the decimal points in line. Add a zero after the last decimal digit if you need another place.'):
    mul?(b>=10?`The second row multiplies by ${b-b%10}, so its ones digit is zero.`:'Multiply the ones first. Carry each group of ten into the next column.'):
    b>=10?`Build multiples of ${b}. Twice is ${b*2}, five times is ${b*5} and ten times is ${b*10}.`:`Work from the left. Exchange each leftover for ten of the next smaller unit.`;
  return model(mul?'Multiply by place value':'Share from the largest place',[lead],
   mul?`${ans} ÷ ${b} = ${a}`:decimal?`${ans} × ${b} = ${a}`:`${Math.floor(a/b)} × ${b} + ${a%b} = ${a}`,workedMarkup(q));
 }
 const calc=expr.match(/^(\d+) ([+−]) (\d+)$/);
 if(q.op==='+'||q.op==='−'||calc&&/^(mental|add20|sub20)/.test(id)){
  const x=q.a??a,y=q.b??b,op=q.op||calc[2];
  if(year<=2&&Math.max(x,y,ans)<=20)return smallSum(x,y,op,ans,year);
  return partition(x,y,op,ans);
 }
 if(q.op==='×'&&year>=3){
  const x=Math.max(q.a,q.b),y=Math.min(q.a,q.b);
  if(x>5){
   const split=x>10?10:5;
   return model('Use a fact you know',[`Split ${x} into ${split} and ${x-split}.`,`${split} × ${y} = ${split*y}`,`${x-split} × ${y} = ${(x-split)*y}`,`${split*y} + ${(x-split)*y} = ${ans}`],`${ans} ÷ ${x} = ${y}`);
  }
 }
 if(/^\d+\/\d+ of \d+/.test(expr)){
  const part=c/b;
  return model(year<=2?'Share equally':'Find one part first',[`Share ${c} into ${b} equal groups.`,`One group is ${c} ÷ ${b} = ${part}.`,`Take ${a} ${a===1?'group':'groups'}. ${a} × ${part} = ${ans}.`],`${part} × ${b} = ${c}`,strip(b,a,part));
 }
 if(/^fracCalc[3456]$/.test(id)){
  const match=expr.match(/^(?:(\d+) )?(\d+)\/(\d+) ([+−]) (?:(\d+) )?(\d+)\/(\d+)$/);
  if(match){
   const [,w,n,d,op,v,m,e]=match,D=+d,E=+e,N=Number(w||0)*D+ +n,M=Number(v||0)*E+ +m;
   const den=D*E/gcd(D,E),left=N*(den/D),right=M*(den/E),num=left+(op==='+'?right:-right);
   const steps=[];
   if(w)steps.push(`${w} × ${D} + ${n} = ${N}, so ${w} ${n}/${D} = ${N}/${D}.`);
   if(v)steps.push(`${v} ${m}/${E} = ${M}/${E}.`);
   if(D!==E){
    steps.push(`Use equal parts of size 1/${den}.`);
    if(den!==D)steps.push(`Multiply top and bottom by ${den/D}. ${N}/${D} = ${left}/${den}.`);
    if(den!==E)steps.push(`Multiply top and bottom by ${den/E}. ${M}/${E} = ${right}/${den}.`);
   }
   else steps.push(`Both fractions count the same size parts. Keep ${D} on the bottom.`);
   steps.push(`${left} ${op} ${right} = ${num}`,`${left}/${den} ${op} ${right}/${den} = ${num}/${den}`,...reduction(num,den));
   return model(D===E?'Count equal parts':'Make the denominators match',steps,'',strip(den,num));
  }
 }
 if(id==='fracDiv6'||id==='fracMul6'){
  const div=id==='fracDiv6',num=div?a:a*c,den=b*(div?c:nums[3]);
  return model(div?'Share each part equally':'Multiply the parts',div?
   [`Split each of the ${a} shaded parts into ${c} equal pieces. Each piece is now 1/${den} of the whole.`,`${a}/${b} ÷ ${c} = ${a}/${b} × 1/${c} = ${a}/${den}`,...reduction(a,den)]:
   [`Multiply the numerators. ${a} × ${c} = ${num}.`,`Multiply the denominators. ${b} × ${nums[3]} = ${den}.`,`This gives ${num}/${den}.`,...reduction(num,den)],'',strip(den,num));
 }
 if(/^fracEq[345]$/.test(id)&&expr.includes('?/')&&b&&c){
  const scale=c/b;
  return model('Change the size of the parts',[`Each of the ${b} parts splits into ${scale} smaller parts.`,`${b} × ${scale} = ${c}`,`Multiply the top by the same number. ${a} × ${scale} = ${ans}.`],`${a}/${b} = ${ans}/${c}`,pairedBars(a,b,+ans,c));
 }
 if(id==='simplify6'){
  const f=gcd(a,b),num=a/f,den=b/f;
  return model('Group equal pieces together',[
   `Both ${a} and ${b} divide by ${f}. Group the pieces in ${f}s.`,
   `Top number: ${a} ÷ ${f} = ${num}. Bottom number: ${b} ÷ ${f} = ${den}.`,
   `${a}/${b} = ${num}/${den}. The shaded amount stays the same.`
  ],`Multiply both numbers by ${f} to get back to ${a}/${b}.`,pairedBars(a,b,num,den));
 }
 if(id==='fraction1'||id==='fracRead3'||id==='frac2'&&q.visual?.type==='fraction'){
  const {n,d}=q.visual;
  if(id==='fraction1')return model('Look for equal shares',[`There are ${d} equal pieces. One piece is a ${d===2?'half':'quarter'}.`,`${n} out of ${d} pieces shaded gives ${n}/${d}.`],'',strip(d,n));
  return model('Count equal parts',[`The whole has ${d} equal parts. Write ${d} underneath.`,`${n} ${n===1?'part is':'parts are'} shaded. Write ${n} on top.`,`${n}/${d} of the whole is shaded.`,...reduction(n,d)],'',strip(d,n));
 }
 if(id==='fracEq2'&&expr.includes('='))return model('Cover the same amount',['Each half splits into two equal pieces.','Two quarters cover exactly one half.','1/2 = 2/4.'],'',pairedBars(1,2,2,4));
 if(['fracOrder3','fracOrder5','fracOrder6'].includes(id)){
  const d=nums[3],common=b*d/gcd(b,d),left=a*common/b,right=c*common/d;
  if(id==='fracOrder3'&&a===c&&a===1){
   return model('Use two equal wholes',[`Cut one whole into ${b} equal parts and the other into ${d}.`,b===d?'The pieces are the same size.':'More pieces in the same whole means each piece is smaller.',`1/${b} ${ans} 1/${d}`],'',pairedBars(1,b,1,d));
  }
  return model('Compare the same size pieces',[`Use ${common} equal parts in each whole.`,`${a}/${b} = ${left}/${common} and ${c}/${d} = ${right}/${common}.`,`${left} ${ans} ${right}, so ${a}/${b} ${ans} ${c}/${d}.`],'',pairedBars(a,b,c,d));
 }
 if(['mixedMul5','fracMul5'].includes(id)){
  const whole=nums.length===4?a:0,num=whole?b:a,den=whole?c:b,times=nums.at(-1),total=whole*den+num;
  return model('Count copies of the same part',[
   ...(whole?[`${whole===1?"One whole contains":whole+" wholes contain"} ${whole} × ${den} = ${whole*den} parts. Add ${num} more to get ${total}/${den}.`]:[]),
   `Make ${times} groups of ${total} ${total===1?"part":"parts"}. ${times} × ${total} = ${times*total}.`,
   `Each part is still 1/${den}. That gives ${times*total}/${den}.`,...reduction(times*total,den)
  ]);
 }
 if(id==='mixed5'){
  if(q.format==='mixed'){
   const whole=Math.floor(a/b),left=a%b;
   return model('Make whole groups',[`Each whole takes ${b} parts.`,`${a} ÷ ${b} gives ${whole} ${whole===1?"whole":"wholes"} with ${left} ${left===1?"part":"parts"} left.`,`Write the rest as ${left}/${b}. The mixed number is ${ans}.`],`${whole} × ${b} + ${left} = ${a}`);
  }
  return model('Turn the wholes into parts',[`Each whole is ${c}/${c}. ${a===1?"One whole gives":a+" wholes give"} ${a*c} parts.`,`Include ${b} more ${b===1?"part":"parts"}. ${a*c} + ${b} = ${a*c+b}.`,`Write one fraction, ${a*c+b}/${c}.`,...reduction(a*c+b,c)]);
 }
 if(['duration2','duration3','time4','timetable5'].includes(id)){
  const time=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  const [start,end]=id==='timetable5'?expr.split(' → ').map(label=>q.visual.times[q.visual.labels.indexOf(label)]):[a*60+b,c*60+nums[3]];
  if(Number.isFinite(start)&&end>start&&end-start===Number(ans)){
   const points=[start];
   for(let n=(Math.floor(start/60)+1)*60;n<end;n+=60)points.push(n);
   points.push(end);
   const hops=points.slice(1).map((n,i)=>n-points[i]);
   return model('Count on in minutes',hops.map((n,i)=>`From ${time(points[i])} to ${time(points[i+1])} is ${n} minutes.`).concat(hops.length>1?[`${hops.join(' + ')} = ${ans} minutes.`]:[]),`Start at ${time(start)}. Add ${ans} minutes to reach ${time(end)}.`,
    `<div class="time-jumps">${points.map((n,i)=>`${i?`<span>+${hops[i-1]} min →</span>`:''}<b>${time(n)}</b>`).join('')}</div>`);
  }
 }
 if(id==='prime5'||id==='factors6'&&q.prompt.includes('prime')){
  const factors=Array.from({length:Math.floor(Math.sqrt(a))},(_,i)=>i+1).filter(n=>a%n===0);
  return model('Find factor pairs',[`The pairs for ${a} are ${factors.map(n=>n+' × '+a/n).join(', ')}.`,a===1?'One has only one positive factor, so it is not prime.':factors.length===1?`Only 1 and ${a} divide exactly. There are two different factors, so ${a} is prime.`:`${factors[1]} also divides ${a}. There are more than two factors, so ${a} is not prime.`]);
 }
 if(['commonMultiples5','factors6','factors5'].includes(id)&&expr.includes(' and ')){
  const hcf=/factor/i.test(q.prompt);
  const list=n=>hcf?Array.from({length:n},(_,i)=>i+1).filter(i=>n%i===0):Array.from({length:ans/n},(_,i)=>n*(i+1));
  const term=hcf?'Factors':'Multiples';
  return model(hcf?'Find the largest shared factor':'Find the first shared multiple',[`${term} of ${a}: ${list(a).join(', ')}.`,`${term} of ${b}: ${list(b).join(', ')}.`,`The ${hcf?'largest factor':'first positive multiple'} in both lists is ${ans}.`]);
 }
 if(['money4','decimalMeasure4','measure6'].includes(id)){
  const paid=Math.round(a*100),price=Math.round(b*100),change=paid-price;
  return model('Subtract in pence',[`£${a.toFixed(2)} = ${paid}p. £${b.toFixed(2)} = ${price}p.`,`${paid}p − ${price}p = ${change}p.`,`Convert back to pounds. ${change}p = £${(change/100).toFixed(2)}.`],`${price}p + ${change}p = ${paid}p`);
 }
 if(id==='percent6'&&q.prompt==='Find the whole')return model('Build back to 100%',[`${a}% represents ${b}, so 1% represents ${b} ÷ ${a} = ${b/a}.`,`100% is ${b/a} × 100 = ${ans}.`],`${a}/100 × ${ans} = ${b}`);
 if(id==='percent6'&&q.prompt==='What percentage?')return model('How many groups of 1%?',[`The whole is ${b}. One per cent is ${b} ÷ 100 = ${b/100}.`,`${a} ÷ ${b/100} = ${ans}, so ${a} is ${ans}% of ${b}.`],`${ans} × ${b/100} = ${a}`);
 if(id==='order6')return model('Choose the first operation',[expr.includes('(')?'Calculate inside brackets first.':'Multiply or divide before adding or subtracting.',...q.hint]);
 if(id==='equation6')return model('Undo the operations in reverse',[`Subtract ${b} from both sides.`,`${a} × x = ${c} − ${b} = ${c-b}`,`Divide both sides by ${a}. x = ${c-b} ÷ ${a} = ${ans}`],`${a} × ${ans} + ${b} = ${c}`);
 if(id==='share6'||id==='ratio6'){
  const share=id==='share6',red=share?b:a,blue=share?c:b,parts=red+blue,unit=share?a/parts:c/red;
  return model('Find the value of one part',[share?`${red} + ${blue} = ${parts} equal parts.`:`${red} red ${red===1?'part is':'parts are'} worth ${c}.`,`One part is ${share?a:c} ÷ ${share?parts:red} = ${unit}.`,`${share?red:blue} × ${unit} = ${ans}.`],`${red*unit} + ${blue*unit} = ${parts*unit}`,strip(parts,red,unit));
 }
 if(id==='area6')return model('Use the perpendicular height',[`The base is ${a} cm. The height meets the base at a right angle.`,`${a} × ${b} = ${a*b} cm²`,q.visual.triangle?`Two identical triangles make a parallelogram. Halve the area: ${a*b} ÷ 2 = ${ans} cm².`:`Sliding the end across gives a rectangle of area ${ans} cm².`]);
 if(id==='decimalCalc5')return model('Line up the decimal points',['Write both amounts in hundredths.',...q.hint,`Divide the result by 100 to give ${Number(ans).toFixed(2)}.`]);
 if(expr.includes('% of')&&Number.isInteger(a)&&b){
  const f=gcd(a,100),d=100/f,n=a/f;
  return model('Use an equivalent fraction',[`${a}% = ${a}/100 = ${n}/${d}`,`One part is ${b} ÷ ${d} = ${fmt(b/d)}.`,`Take ${n} ${n===1?'part':'parts'}. ${fmt(b/d)} × ${n} = ${ans}.`],'',strip(d,n));
 }
 if(/^round[456]$/.test(id)&&!expr.includes('.')){
  const unit=Number(q.prompt.replace(/\D/g,''));
  if(unit){
   const lo=Math.floor(a/unit)*unit,hi=lo+unit;
   return model('Compare with the halfway point',[`The neighbouring multiples are ${fmt(lo)} and ${fmt(hi)}.`,`Halfway is ${fmt(lo+unit/2)}.`,`${fmt(a)} is ${a>=lo+unit/2?'at or above':'below'} halfway. Round to ${fmt(ans)}.`]);
  }
 }
 if(id==='money3'||id==='money2')return model('Use pence throughout',['One pound is 100 pence.',...q.hint],'Add the change to the cost. It should equal the amount paid.');
 if(id==='mean6')return model('Share the total equally',['Find the total, then count how many scores you have.',...q.hint],`${ans} × 4 = ${fmt(ans*4)}`);
 const visual=workedMarkup(q);
 if(visual)return model(q.op==='bond'?'Find the missing part':year<=2?'Look at the groups':'Connect the facts',[], '',visual);
 const original=q.hint?.length?q.hint:q.op?explain(q).steps:[`The answer is ${String(q.answer)}.`];
 return model(q.prompt||'One step at a time',original);
}
export function lessonHTML(q,p){
 const m=lesson(q,p);
 // The worked board already explains each exchange and ends with its own check.
 if(q.key.startsWith('column'))return `<div class="lesson-guide"><h4>${esc(m.title)}</h4><p>${mathText(m.steps[0])}</p>${m.visual}</div>`;
 return `<div class="lesson-guide"><h4>${esc(m.title)}</h4>${m.visual}<ol>${m.steps.map(s=>`<li>${mathText(s)}</li>`).join('')}</ol>${m.check?`<p><b>Check</b> ${mathText(m.check)}</p>`:''}</div>`;
}
