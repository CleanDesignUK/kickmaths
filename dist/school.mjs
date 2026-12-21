import {welsh,stepFor,routeIds,groupsFor,walesDates} from './wales.mjs?v=8.2.1';
// England. Block order and source dates are documented in docs/TEACHING.md.
// Each half term is an ordered set of topic groups, not a statutory deadline.
export const terms=['Autumn 1','Autumn 2','Spring 1','Spring 2','Summer 1','Summer 2'];
const basics='add10 sub10 bonds10 bridgeAdd bridgeSub bonds20 doubles missing';
const facts='table2 table5 table10';
const all=facts+' table1 table3 table4 table6 table7 table8 table9 table11 table12 mixAll divAll';
const map=[null,[
 ['Counting and comparing:objects1 more1 compare1','Adding within 10:add10 bonds10'],
 ['Addition and subtraction:sub10 add10 bonds10','Shape:shape1 solid1'],
 ['Numbers to 20:words1 more1 objects1','Calculating to 20:'+basics+' add20 sub20 missing20 stories1'],
 ['Numbers to 50:count1 more1','Comparing measures:measure1'],
 ['Equal groups:groups1 share1 doubles','Halves and quarters:fraction1 fracAmount1','Position and direction:position1 turn1'],
 ['Numbers to 100:count1 more1','Money:money1','Time:calendar1 clock1 clockHands1']
],[
 ['Place value:count2 place2 words2 compare2 numberline2','Addition and subtraction:'+basics+' mental2'],
 ['Calculation:threeAdd2 related2 inverse2 stories2','Shape:shape2 solid2 symmetry2 patterns2'],
 ['Money:coins2 money2','Equal groups:groups2 odd2 '+facts+' mix2510 div2510'],
 ['Multiplication and division:'+facts+' div2510 groups2','Measures:metric2'],
 ['Fractions:frac2 fracEq2','Time:clock2 clockHands2 duration2'],
 ['Statistics:data2 dataBuild2','Position and direction:turn2 patterns2']
],[
 ['Place value:place3 count3 words3 compare3 estimate3','Calculation:'+basics+' mental3 colAdd0 colSub0 colAdd1 colSub1'],
 ['Written methods:colAdd2 colSub2 estimateCalc3 inverse3','Multiplication and division:'+facts+' table3 table4 table8 mix348 div348'],
 ['Multiplication and division:mulWritten3 divWritten3 scaling3 mix348 div348','Length and perimeter:ruler3 perimeter3'],
 ['Fractions:tenths3 fracRead3 fracEq3 fracOrder3','Mass and capacity:metric3'],
 ['Fractions:fracCalc3 fracOf3 fracProblem3','Money:money3','Time:clock3 amPm3 timeFacts3 duration3'],
 ['Time:clock3 duration3','Shape:draw3 solids3 angle3 lines3 orientation3','Statistics:chart3 chartBuild3']
],[
 ['Place value:count4 place4 compare4 numberline4 round4 roman4 negative4','Calculation:'+basics+' colAdd3 colSub3 estimate4 calcProblem4'],
 ['Calculation:colAdd3 colSub3','Area:area4','Multiplication and division:tableStructure4 '+all],
 ['Multiplication and division:mul4 divide4 scaling4','Length and perimeter:metric4 perimeter4','Fractions:fracEq4 fracOf4'],
 ['Fractions:fracEq4 fracOf4 fracCalc4','Decimals:hundredths4 decimal4'],
 ['Decimals:decimalRound4 decimalOrder4 decimalMeasure4','Money:money4','Time:time4'],
 ['Consolidation:time4 money4','Shape:shape4 angle4 symmetry4','Statistics:chart4 chartBuild4','Position and direction:coordinate4 translate4']
],[
 ['Place value:place6 compare5 words5 sequence5 round5 roman5','Calculation:'+basics+' colAdd4 colSub4 mental5 estimate5 problems5','Factors and multiples:factors5 prime5'],
 ['Factors and multiples:factors5 commonMultiples5 primeFactors5 prime5 powers5 squarecube5 '+all,'Fractions:fracRead3 fracEq3 fracEq5 mixed5 fracOrder5 fracCalc5'],
 ['Multiplication and division:mul5 division5 contextDiv5 rates5','Fractions:fracOf3 fracMul5 mixedMul5','Decimals:decimalFrac5 thousandths5'],
 ['Decimals and percentages:decimalFrac5 thousandths5 decimalRound5 decimalOrder5 percent5 percentProblem5','Perimeter and area:perimeter5 area5','Statistics:lineGraph5 timetable5'],
 ['Shape:solid5 angles5 drawAngle5 angleFacts5 rectangle5 polygon5','Position and direction:transform5','Decimals:decimalCalc5'],
 ['Decimals:decimalCalc5','Negative numbers:negative5','Converting units:metric5 imperial5 time5 measure5','Volume:volume5']
],[
 ['Place value:place7 round6 negative6','Four operations:colAdd4 colSub4 mental6 order6 estimate6 problems6 longMul6 longDiv6 remainder6 factors6 '+all],
 ['Four operations:mental6 order6 factors6','Fractions:simplify6 fracOrder6 fracCalc6 fracMul6 fracDiv6','Converting units:metric6 miles6 measure6'],
 ['Ratio:ratio6 scale6 share6','Algebra:formula6 sequence6 equation6 pairs6 possibilities6','Decimals:decimalPlace6 decimalPower6 decimalMul6 decimalDiv6'],
 ['Fractions, decimals and percentages:fracDecimal6 percent6','Area and volume:areaCompare6 area6 volume6','Statistics:pie6 pieBuild6 line6 lineBuild6 mean6'],
 ['Shape:shape6 nets6 angles6 circle6','Position and direction:coordinate6 transform6'],
 ['Secondary transition:ratio6 equation6 sequence6 negative6 coordinate6','Problem solving:problems6 pairs6 possibilities6 scale6 mean6']
]];
// Six relative teaching weeks per half term. Stretch shorter/longer calendars proportionally.
const pace=[null,
 ['000001','000011','000111','001111','000112','000122'],
 ['000011','000111','001111','011111','000111','000111'],
 ['000111','001111','000111','000111','001122','011222'],
 ['000011','012222','000112','000111','001122','011233'],
 ['000112','001111','000112','001122','000112','001223'],
 ['001111','011112','001122','001122','000011','000111']
];
export function blocks(year,index){
 return map[year][index].map(item=>{
  const [title,skills]=item.split(':');
  return {title,ids:skills.split(' ')};
 });
}
const dates={
 2026:'0901 1023 1102 1218 0104 0212 0222 0325 0412 0528 0607 0721',
 2027:'0901 1022 1101 1217 0104 0211 0221 0331 0418 0526 0605 0721'
};
const assessments={
 2026:['2027-05-12','2027-05-13','2027-06-07'],
 2027:['2028-05-08','2028-05-11','2028-06-05'],
 2028:['2029-05-14','2029-05-17','2029-06-04']
};
const london=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
const day=86400000;
export const ukDay=now=>london.format(now).split('/').reverse().join('-');
export function calendar(now=Date.now(),isWales=false){
 const iso=ukDay(now),year=+iso.slice(0,4)-Number(+iso.slice(5,7)<9);
 const source=isWales?walesDates:dates;
 const list=(source[year]||'0901 1023 1102 1218 0105 0212 0222 0331 0419 0527 0607 0720').split(' ')
  .map((x,i)=>Date.UTC(year+Number(i>=4),+x.slice(0,2)-1,+x.slice(2)));
 const today=Date.parse(iso);
 let index=5;
 while(index>0&&today<list[index*2])index--;
 const start=list[index*2],end=list[index*2+1];
 const weekAt=d=>1+Math.floor(((d-start)/day+(new Date(start).getUTCDay()+6)%7)/7);
 const holiday=today<start||today>end||['2027-05-03','2028-05-01'].includes(iso);
 return {year,index,holiday,iso,approx:!source[year],week:weekAt(Math.min(today,end)),weeks:weekAt(end)};
}
export function schoolPlan(p,now=Date.now()){
 const cal=calendar(now,welsh(p)),y=p.year||1,school=p.schoolYear||y;
 if(welsh(p)){
  const parts=groupsFor(p),pos=((cal.index*6+cal.week-1)%4+4)%4;
  return {...cal,school,parts,focus:parts[pos],next:parts[(pos+1)%4],past:routeIds(p),term:'Wales · Step '+stepFor(p),exam:null};
 }
 const override=p.planYear===cal.year&&Number.isInteger(p.block)&&p.block>=0&&p.block<6;
 const index=override?p.block:cal.index;
 const parts=blocks(y,index);
 const pos=Number(pace[y][index][Math.min(5,Math.floor((cal.week-.5)*6/cal.weeks))]);
 const focus=parts[pos],next=parts[pos+1]||(index===5?focus:blocks(y,index+1)[0]);
 const previous=Array.from({length:index},(_,i)=>blocks(y,i)).flat();
 const past=[...new Set([...previous,...parts.slice(0,pos+1)].flatMap(x=>x.ids))];
 const due=assessments[cal.year];
 let exam=null;
 if(due&&(school===4||school===6)){
  const mtc=school===4,start=mtc?due[2]:due[0];
  const days=(Date.parse(start)-Date.parse(cal.iso))/day;
  const end=mtc?Date.parse(start)+11*day:Date.parse(due[1]);
  const finished=Date.parse(cal.iso)>end;
  const label=mtc?'Year 4 tables check':cal.year===2026?'Year 6 maths SATs':'KS2 test week';
  const limit=days>84?0:days>56?1:days>28?2:days>7?3:1;
  exam={label,start,days,finished,limit:finished||school!==y||cal.holiday?0:limit};
 }
 return {...cal,index,override,school,focus,next,past,exam,parts,term:terms[index]};
}
