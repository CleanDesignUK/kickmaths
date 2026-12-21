// A practice selection for four statements of what matters, not age-based levels.
// Adults choose the step. School year is independent of that decision.
const strands=['Number and money','Algebra and patterns','Geometry and measurement','Statistics and probability'];
const steps=[
 ['objects1 more1 compare1 count1 words1 add10 sub10','patterns2 more1','measure1 position1 shape1 solid1 calendar1','data2 dataBuild2'],
 ['place2 place3 words3 compare3 count3 odd2 mental2 add20 sub20 bonds20 bridgeAdd bridgeSub table2 table5 table10 groups2 frac2 fracEq2 money2 coins2','patterns2 missing missing20 inverse2 related2','metric2 metric3 clock2 clockHands2 duration2 shape2 symmetry2 turn2 perimeter3','data2 dataBuild2 chart3 chartBuild3'],
 ['place4 place6 negative5 round5 colAdd3 colSub3 mul4 division5 table3 table4 table6 table7 table8 table9 table11 table12 divAll fracOf3 fracEq4 fracCalc5 decimalCalc5 percent5 money4','sequence5 inverse3 equation6 formula6','metric5 time5 perimeter5 area5 volume5 shape4 angles5 coordinate4 translate4 transform5','chart4 chartBuild4 lineGraph5 timetable5 mean6']
];
const investigations=[
 ['Show two ways to make five with real objects.','Make a repeating pattern with two colours. What comes next?','Compare two toys. Which is longer? How could you check?','Sort toys by colour. Count each group and explain how you sorted them.'],
 ['Use coins to make the same amount in two ways.','Extend a growing pattern and describe what changes.','Estimate a length before measuring it in centimetres.','Tally favourite activities. Which was most common? Describe something certain and something impossible.'],
 ['Compare two shopping offers using the cost per item.','Grow a pattern of square tiles and explain a rule for the next term.','Measure a room and sketch a scale plan.','Predict the chance of heads. Toss a coin 20 times. Compare your results with your prediction.']
];
export const welsh=p=>p?.pathway==='wales';
export const stepFor=p=>[1,2,3].includes(p?.step)?p.step:2;
export const groupsFor=p=>steps[stepFor(p)-1].map((ids,i)=>({title:strands[i],ids:ids.split(' '),task:investigations[stepFor(p)-1][i]}));
export const routeIds=p=>[...new Set(groupsFor(p).flatMap(b=>b.ids))];
export const walesDates={
 2026:'0901 1023 1102 1218 0104 0205 0215 0319 0405 0528 0607 0720',
 2027:'0902 1022 1101 1222 0106 0218 0228 0407 0424 0526 0605 0719'
};
export function pathwayFields(p={}){
 return `<div class="field-row"><label for="pathway">Curriculum</label><select class="field" id="pathway">
 <option value="england">England</option><option value="wales" ${welsh(p)?'selected':''}>Curriculum for Wales</option></select></div>
 <div class="field-row" id="step-picker" ${welsh(p)?'':'hidden'}><label for="learning-step">Progression step</label>
 <select class="field" id="learning-step">${['Counting and sorting','Place value and groups','Calculations and relationships'].map((label,i)=>`<option value="${i+1}" ${stepFor(p)===i+1?'selected':''}>${i+1} · ${label}</option>`).join('')}</select>
 <small>Choose by current understanding. The step is independent of age. Activities are in English.</small></div>`;
}
export function walesSummary(p,report){
 if(!welsh(p))return '';
 return `<section class="study-summary"><h3>Curriculum for Wales · Step ${stepFor(p)}</h3><p>Use these activities to discuss progress. The counts show game practice only. They cannot certify a progression step.</p>${groupsFor(p).map(group=>{
 const skills=report.current.filter(s=>group.ids.includes(s.id));
 return `<p><strong>${group.title} · ${skills.filter(s=>s.level==='secure').length}/${skills.length} secure</strong><br>${group.task}</p>`;
 }).join('')}</section>`;
}
