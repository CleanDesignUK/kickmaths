// Build the intervening steps from the displayed quantities.
const fmt=n=>n.toLocaleString('en-GB',{maximumFractionDigits:6});
const names=['ones','tens','hundreds','thousands','ten-thousands','hundred-thousands','millions','ten-millions'];
const units=(n,word)=>n+' '+word+(n===1?'':'s');
const result=(title,steps,check='',visual='')=>({title,steps,check,visual});
const roman={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};
export function romanGroups(text){
 const groups=[];
 for(let i=0;i<text.length;i++){
  const symbol=text[i],n=roman[symbol],next=roman[text[i+1]];
  if(n<next)groups.push([symbol+text[++i],next-n,next+' − '+n]);
  else groups.push([symbol,n]);
 }
 return groups;
}
export function explainQuantity(q,year){
 const id=q.skillId,v=q.visual,e=q.expression||'',ans=q.answer;
 if(id==='roman4'||id==='roman5'){
  const groups=romanGroups(e);
  const symbols=[...new Set(e)].map(k=>k+' = '+roman[k]).join(', ');
  if(groups.length===1&&e.length===1)return result('Read a single symbol',[`There is just one symbol, ${e}. Its value is ${ans}.`],'No addition or subtraction is needed.');
  const pairs=groups.filter(g=>g[2]);
  return result('Read the symbols in order',[symbols,
   ...(pairs.length?pairs.map(([k,n,calc])=>`The smaller symbol comes first in ${k}. Subtract it. ${k} = ${calc} = ${n}.`):['No smaller symbol comes just before a larger one. Add the values.']),
   groups.map(g=>g[0]).join(' + ')+' = '+groups.map(g=>g[1]).join(' + ')+(groups.length>1?' = '+ans:'')
  ]);
 }
 if(id==='decimalFrac5'){
  const digits=e.split('.')[1],den=10**digits.length;
  const place=['tenths','hundredths','thousandths'][digits.length-1];
  const num=Number(digits);
  return result('Name the last decimal place',[
   `The last digit is in the ${place} column. One whole has ${den} such parts.`,
   `Read the digits after the point together. ${num} ${num===1?'part':'parts'} out of ${den}.`,
   `${e} = ${num}/${den}`
  ],'Equivalent fractions work too.');
 }
 if(id==='fracDecimal6'){
  const [top,bottom]=e.split('/').map(Number);
  const base=[10,100,1000].find(n=>n%bottom===0);
  if(base){
   const scale=base/bottom;
   return result('Make decimal parts',[`Use ${base===10?'tenths':base===100?'hundredths':'thousandths'}. ${bottom} × ${scale} = ${base}.`,
    `Multiply the numerator by the same number. ${top} × ${scale} = ${top*scale}.`,`${e} = ${top*scale}/${base} = ${ans}`],`${ans} × ${bottom} = ${top}`);
  }
 }
 if(id==='problems6'||id==='problems5'){
  const [packs,size,given]=e.match(/\d+/g).map(Number),tens=size-size%10,ones=size%10;
  const steps=[`Find the total first. There are ${packs} groups of ${size}.`];
  if(ones)steps.push(`${packs} × ${tens} = ${fmt(packs*tens)} and ${packs} × ${ones} = ${fmt(packs*ones)}.`,`${fmt(packs*tens)} + ${fmt(packs*ones)} = ${fmt(packs*size)}`);
  else steps.push(`${packs} × ${size} = ${fmt(packs*size)}`);
  steps.push(`Take away the ${given} used. ${fmt(packs*size)} − ${given} = ${fmt(ans)}`);
  return result('Multiply before taking away',steps,`(${fmt(ans)} + ${given}) ÷ ${packs} = ${size}`);
 }
 if(id==='metric6'&&e.includes('hour')){
  const n=Number(e.split(' ')[0]),whole=Math.floor(n),part=n-whole;
  return result('Change hours into minutes',['One hour is 60 minutes.',`${units(whole,'hour')} = ${whole} × 60 = ${whole*60} minutes.`,
   ...(part?[`${part} of an hour is ${part*60} minutes.`,`${whole*60} + ${part*60} = ${ans} minutes.`]:[])]);
 }
 if(id==='miles6'){
  const n=parseInt(e,10);
  return result('Scale the distance',['5 miles is about 8 kilometres.',`${n} ÷ 5 = ${units(n/5,"group")} of 5 miles.`,`${n/5} × 8 = ${ans}, so the distance is about ${ans} km.`]);
 }
 if(id==='decimalPower6'||id==='powers5'){
  const [amount,operation,factor]=e.split(' '),places=Math.log10(+factor);
  if(Number.isInteger(places)&&places>0)return result('Change each digit’s place',[`${operation==='×'?'Multiplying':'Dividing'} by ${factor} moves the digits ${units(places,'place')} to the ${operation==='×'?'left':'right'}.`,'Keep the decimal point fixed. Use zeros for empty places.',`${e} = ${fmt(ans)}`],`${fmt(ans)} ${operation==='×'?'÷':'×'} ${factor} = ${amount}`);
 }
 if(/^mental[2356]$/.test(id)){
  const [x,op,y]=e.replaceAll(',','').split(' '),n=Number(x),amount=Number(y);
  if(amount>=10&&amount%10===0){
   const place=10**Math.floor(Math.log10(amount)),digit=amount/place;
   const groups=Math.floor(n/place),extra=n%place;
   const changed=groups+(op==='+'?digit:-digit);
   if(year===2&&place===10&&Number.isInteger(digit))return result('Work with tens',[`${n} is ${units(groups,'ten')} and ${units(extra,'one')}.`,`${op==='+'?'Add':'Take away'} ${units(digit,'ten')}. You now have ${units(changed,'ten')}.`,`Keep the ones. ${e} = ${ans}`]);
   if(Number.isInteger(digit))return result('Work with groups of '+fmt(place),[
    `${fmt(n)} = ${groups} × ${fmt(place)} + ${extra}.`,
    `${op==='+'?'Add':'Take away'} ${units(digit,'group')} of ${fmt(place)}. ${groups} ${op} ${digit} = ${changed}.`,
    `Keep the remaining ${extra}. ${changed} × ${fmt(place)} + ${extra} = ${fmt(ans)}.`],`${fmt(ans)} ${op==='+'?'−':'+'} ${fmt(amount)} = ${fmt(n)}`);
  }
 }
 if(id==='objects1'){
  const n=v.n;
  return result('Count each ball once',n?['Start at the top left. Count across each row before going down.',n>5?`${Math.floor(n/5)} full ${n>=10?'rows':'row'} of five${n%5?' and '+n%5+' more':''} make ${n}.`:'The last number you say tells you how many.']:['There are no balls. Write 0.'],'',
   '<div class="count-proof">'+Array.from({length:n},(_,i)=>'<b>'+(i+1)+'</b>').join('')+'</div>');
 }
 if(id==='patterns2'){
  const parts=e.split(' '),size=parts[0]===parts[1]?3:2;
  return result('Spot the repeating group',[`One group is ${parts.slice(0,size).join(' ')}.`,
   size===2?'Two groups are complete. Start the next group.':'Two shapes of the next group are in place. Finish that group.',`The next shape is ${ans}.`]);
 }
 if(id==='shape1'||id==='shape2'){
  const shape=v.shape;
  return result('Follow the outline',[shape==='Circle'?'The edge curves all the way round. There are no straight sides or corners.':
   'Start at one corner. Trace each straight edge once until you are back at the start.',
   ({Square:'Four equal sides and four square corners make a square.',Rectangle:'This rectangle has four square corners, two long sides and two short sides.',Triangle:'Three straight sides make a triangle.',Pentagon:'Five straight sides make a pentagon.',Hexagon:'Six straight sides make a hexagon.',Circle:'A circle has 0 straight sides.'})[shape]]);
 }
 if(id==='solid1'||id==='solid2'){
  const shape=v.shape;
  const features={Cube:['Six equal square faces. Every edge is the same length.', 'Four edges on top, four below and four joining them.', 'Four corners above and four below.'],
  Cuboid:['Three pairs of opposite rectangular faces.', 'Four edges on top, four below and four joining them.', 'Four corners above and four below.'],
  Sphere:['One curved surface. No flat faces.', 'No surfaces meet to make an edge.', 'There are no corners.'],
  Cylinder:['Two flat circles, one at each end.', 'Each circle meets the curved surface along one edge.', 'There are no corners.'],
  Cone:['One flat circle at the base.', 'The base meets the curved surface along one circular edge.', 'The tip is the only vertex.'],
  'Square pyramid':['One square base and four triangular faces.', 'Four edges around the base and four up to the tip.', 'Four corners at the base and one at the tip.']}[shape];
  const i=q.prompt.includes('edges')?1:q.prompt.includes('vertices')?2:0;
  return result('Look at the solid',[features[i],id==='solid1'?`This shape is a ${shape.toLowerCase()}.`:`${shape} · ${i===2?ans+(ans===1?' vertex':' vertices'):units(ans,i?'edge':'flat face')}`]);
 }
 if(id==='symmetry2'){
  return result('Imagine folding the shape',['A line of symmetry makes both halves match exactly when folded.',
   ({Rectangle:'Fold this non-square rectangle across the middle and down the middle. The diagonals do not match.',Square:'Fold side to side, top to bottom and along both diagonals.',Circle:'Every straight line through the centre works. You can always turn it a little further.','Equilateral triangle':'Fold from each corner to the middle of the opposite side. There are three corners.'})[e],`Lines of symmetry: ${ans}.`]);
 }
 if(v?.type==='numberline'){
  const step=(v.hi-v.lo)/10,count=(v.value-v.lo)/step;
  return result('Count the gaps',[`There are ten equal gaps from ${fmt(v.lo)} to ${fmt(v.hi)}. Each gap is worth ${fmt(step)}.`,
   `Start at ${fmt(v.lo)} and count ${units(count,'jump')} to the marker.`,`${fmt(v.lo)} + ${fmt(step*count)} = ${fmt(ans)}`]);
 }
 if(id==='related2'){
  const [l,r]=e.split(' + ').map(n=>Number(n)/10);
  return result('Count tens',[`${l} + ${r} = ${l+r}`,`${units(l,'ten')} + ${units(r,'ten')} = ${units(l+r,'ten')}`,`${e} = ${ans}`]);
 }
 if(/^count[1234]$|^sequence5$/.test(id)){
  const seq=e.match(/^(\d+), (\d+), \?$/);
  if(seq){
   const x=+seq[1],y=+seq[2],jump=Math.abs(y-x);
   return result('Find the size of the jump',[year<=2?`Count ${y>x?'on':'back'} from ${x} to ${y}. That is ${units(jump,'step')}.`:`${fmt(Math.max(x,y))} − ${fmt(Math.min(x,y))} = ${fmt(jump)}`,
    `${y>x?'Add':'Subtract'} ${fmt(jump)} again. ${fmt(y)} ${y>x?'+':'−'} ${fmt(jump)} = ${fmt(ans)}`]);
  }
  if(/^\d+$/.test(e))return result('Change one place',[`Find the ${names[Math.log10(Math.abs(ans-Number(e)))]} column. Move one step ${ans>Number(e)?'up':'down'} in that place.`,`${fmt(+e)} ${ans>Number(e)?'+':'−'} ${fmt(Math.abs(ans-Number(e)))} = ${fmt(ans)}`]);
 }
 if(/^negative[456]$/.test(id)){
  const [start,n]=e.match(/-?\d+/g).map(Number);
  const end=id==='negative6'?n:ans,move=end-start;
  const through=start*end<0;
  const steps=[`Start at ${start}. Move ${move>0?'right':'left'} towards ${id==='negative6'?end:'the '+(move>0?'larger':'smaller')+' numbers'}.`];
  if(through)steps.push(`It takes ${units(Math.abs(start),'step')} to reach 0 and ${units(Math.abs(end),'step')} more to reach ${end}.`);
  steps.push(id==='negative6'?`The increase is ${-start} + ${end} = ${ans}°C.`:`${start} ${move>0?'+':'−'} ${Math.abs(move)} = ${end}`);
  const points=[start,...(through?[0]:[]),end].sort((a,b)=>a-b);
  return result('Move on the number line',steps,'',`<div class="time-jumps">${points.map(n=>`<b>${n}</b>`).join(move>0?'<span>→</span>':'<span>←</span>')}</div>`);
 }
 if(/^clock(Hands)?[123]$/.test(id)){
  const {h,m}=v;
  const steps=[m?`The short hand has passed ${h} but has not reached ${h%12+1}.`:`The short hand points to ${h}.`];
  steps.push(!m?'The long hand points to 12. This means zero minutes past the hour.':id.endsWith('1')?'The long hand points to 6. This means half past, or 30 minutes past the hour.':`${m<5?'Count the minute marks from 12.':'Count in fives from 12 to '+Math.floor(m/5)+(m%5?', then count the extra minute marks.':'.')} ${Math.floor(m/5)} × 5${m%5?' + '+m%5:''} = ${m} minutes.`);
  if(q.prompt.includes('24-hour'))steps.push(`It is after midday. ${h} + 12 = ${h+12}.`);
  steps.push('The time is '+(Array.isArray(ans)?e:ans)+'.');
  return result('Read the two hands',steps);
 }
 if(/^compare[12345]$|^decimalOrder[45]$/.test(id)){
  const [x,y]=e.replaceAll(',','').split(/\s*\?\s*/);
  const width=Math.max(...[x,y].map(t=>t.split('.')[0].length));
  const digits=t=>t.split('.')[0].padStart(width,'0')+(t.split('.')[1]||'').padEnd(3,'0');
  const l=digits(x),r=digits(y),i=[...l].findIndex((n,i)=>n!==r[i]);
  const place=i<width?names[width-i-1]:['tenths','hundredths','thousandths'][i-width];
  return result('Compare matching places',[i<0?'Every matching place has the same value.':`The first difference is in the ${place} column. ${l[i]} ${ans} ${r[i]}.`,`${x} ${ans} ${y}`]);
 }
 if(v?.type==='placeBoard'||q.op==='place'){
  const power=v?.power||q.power,n=v?.value||q.a,digit=Math.floor(n/power)%10;
  if(id==='place2')return result('Bundles of ten',[`Make ${units(Math.floor(n/10),'bundle')} of ten and ${units(n%10,'loose one')}.`,`${units(digit,power===10?"ten":"one")} = ${ans}`],`${n-n%10} + ${n%10} = ${n}`);
  return result('Find the value of the digit',[`Count places from the right, starting with ones. The chosen ${digit} is in the ${names[Math.log10(power)]} column.`,
   `${digit} × ${fmt(power)} = ${fmt(ans)}`],digit===0?'Zero holds the place but adds nothing to the total.':'');
 }
}
