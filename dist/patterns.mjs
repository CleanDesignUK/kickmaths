// Classify observable responses only. Never infer attention, intent or a diagnosis.
export const tips={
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
 if(!v||v===String(q.answer))return;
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
