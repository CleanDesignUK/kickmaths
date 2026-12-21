// Classify observable responses only. Never infer attention, intent or a diagnosis.
export const tips={
 precedence:'Check the brackets. Without brackets, multiply before you add. With brackets, start inside them.',
 triangle:'Base times perpendicular height gives the parallelogram. Two matching triangles fit inside it.',
 ratio:'Use the same multiplier for both parts of a ratio. Adding the same amount to both can change their relative size.',
 percentage:'A percentage of the whole is only a part. Find 1% first, then build up to 100%.',
 mean:'You have the total. Share it equally between all of the scores.',
 unit:'There are 100 pence in £1. Look at the unit requested before entering the change.',
 minutes:'An hour has 60 minutes. Count up to the next hour, then on to the finish.',
 scale:'The top and bottom must both be multiplied by the same factor. Adding the same number to both changes the size.',
 opposite:'Subtract the added number from both sides, then divide both sides by the multiplier.',
 exchange:'Exchange one ten for ten ones. Subtract the bottom digit from the top digit in each column.',
 carry:'Make a new ten when the ones total ten or more. Include it in the tens column.',
 place:'Read the column first. For example, a 4 in the hundreds column is worth 400.',
 fraction:'For equal-sized parts, keep the denominator and combine only the numerators.',
 multiply:'Check the operation. Count equal groups instead of adding the two factors.',
 box:'Check whether the question asks for full boxes or enough boxes for everything left over.',
 signs:'Read from left to right. The open end of the sign faces the greater value.',
 remainder:'Multiply the quotient by the divisor and subtract that product from the original number to find the remainder.'
};
export function responsePattern(q,value){
 const v=String(value??'').trim(),n=Number(v),a=q.a,b=q.b;
 if(!v||v===String(q.answer)||Number.isFinite(n)&&n===Number(q.answer))return;
 if(Number.isFinite(n)&&q.expression){
  const [x,y,z,end]=q.expression.replaceAll(',','').match(/\d+(?:\.\d+)?/g)?.map(Number)||[];
  if(q.skillId==='order6'&&n===(q.expression.includes('(')?x+y*z:(x+y)*z))return 'precedence';
  if(q.skillId==='area6'&&q.visual?.triangle&&n===x*y)return 'triangle';
  if(q.skillId==='ratio6'&&n===z+y-x)return 'ratio';
  if(q.skillId==='equation6'&&n===z-y)return 'opposite';
  if(q.skillId==='percent6'&&q.prompt==='Find the whole'&&n===y*x/100)return 'percentage';
  if(q.skillId==='mean6'&&n===Number(q.answer)*4)return 'mean';
  if(['money4','decimalMeasure4','measure6'].includes(q.skillId)&&n===Math.round(Number(q.answer)*100))return 'unit';
  if(['duration2','duration3','time4'].includes(q.skillId)&&n===(z-x)*100+end-y)return 'minutes';
  if(/^fracEq[345]$/.test(q.skillId)&&n===x+z-y)return 'scale';
  if(q.visual?.type==='placeBoard'&&q.visual.power>1&&n===Number(q.answer)/q.visual.power)return 'place';
 }
 if(q.op==='−'&&a>=10&&a>=b&&a%10<b%10){
  const top=String(a),bottom=String(b).padStart(top.length,'0');
  if(n===Number([...top].map((x,i)=>Math.abs(x-bottom[i])).join('')))return 'exchange';
 }
 if(q.op==='+'&&a%10+b%10>=10&&n===a+b-10)return 'carry';
 if(q.op==='place'&&q.power>1&&n===b&&b!==0)return 'place';
 if(q.op==='×'&&n===a+b&&n!==a*b)return 'multiply';
 if(q.format==='choice'&&['<>','><'].includes(v+q.answer))return 'signs';
 if(q.format==='remainder'&&v.split(/\s*r\s*/i)[0]===String(q.answer).split(' ')[0])return 'remainder';
 if(/^contextDiv5|^remainder6/.test(q.skillId)&&/boxes/.test(q.prompt)&&n===q.answer+(q.prompt.includes('full')?1:-1))return 'box';
 const f=q.expression?.match(/^(\d+)\/(\d+) \+ (\d+)\/\2$/);
 if(f&&v===(+f[1]+ +f[3])+'/'+(2*f[2]))return 'fraction';
}
export function patterns(p,now){
 const found=new Map();
 for(const [id,st] of Object.entries(p.learning||{})){
  const recent=st.recent.filter(x=>x.at<=now&&x.at>=now-30*86400000).slice(-6);
  if(recent.length>=2&&recent.slice(-2).every(r=>r.correct&&!r.help))continue;
  for(const r of recent){
   if(!Object.hasOwn(tips,r.pattern)||r.help||r.unknown||r.correct)continue;
   const group=found.get(r.pattern)||{keys:new Set(),at:0,tip:tips[r.pattern]};
   group.keys.add(r.key);
   if(r.at>=group.at)Object.assign(group,{at:r.at,id});
   found.set(r.pattern,group);
  }
 }
 return [...found.values()].filter(x=>x.keys.size>=2).sort((a,b)=>b.at-a.at);
}
