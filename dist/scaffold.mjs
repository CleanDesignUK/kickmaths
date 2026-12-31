import {esc,mathText} from './visuals.mjs?v=8.6.0';
import {welsh,stepFor} from './wales.mjs?v=8.6.0';

// A first prompt must work without reading the answer or the worked solution.
// Leave the meaningful calculation or decision to the pupil.
const cues={};
function cue(ids,text){for(const id of ids.split(' '))cues[id]=text;}
cue('objects1','Touch each ball once as you count. Start at one side so you do not count a ball twice.');
cue('more1','Put your finger on the number. Move just one step in the direction asked.');
cue('count1 count2 count3 count4 sequence5 sequence6','Look at the jump between neighbours. Is it forwards or backwards? Repeat the same jump.');
cue('words1 words2 words3 words5','Say the number in chunks. Leave a zero in each empty place.');
cue('compare1 compare2 compare3 compare4 compare5 decimalOrder4 decimalOrder5','Line up the places. Start on the left. Which is the first place where the digits differ?');
cue('place2 place4 place7','Start on the right with ones. Name each place as you move left. How much is the chosen digit worth there?');
cue('numberline2 numberline4 estimate3','Find the difference between two labels. Count the gaps between them, not the marks. What is one jump worth?');
cue('odd2','Try making pairs. Is there one left over?');
cue('threeAdd2','Can two of the numbers make a full ten? Add that pair first.');
cue('stories1 stories2 calcProblem4','Draw the starting amount. Show what joins or leaves, one change at a time.');
cue('related2','Use a fact you know with ones. What happens if each one becomes a ten?');
cue('inverse2 inverse3','Try putting the gap back into the calculation. Both sides of the equals sign must have the same value.');
cue('groups1 groups2 share1','Draw equal groups. Are you finding the total, the number of groups or the size of one group?');
cue('fraction1 frac2 fracRead3','Count all the equal parts first. Then count just the coloured parts.');
cue('fracAmount1 fracOf3 fracOf4 fracProblem3','Share the total into as many equal groups as the bottom number. How many groups does the top number ask for?');
cue('fracEq2 fracEq3 fracEq4 fracEq5','Compare the two known top or bottom numbers. Use the same scale factor on the other pair.');
cue('tenths3 hundredths4','Each step adds one more part of the same size. What stays the same about the parts?');
cue('fracOrder3 fracOrder5 fracOrder6','Imagine two bars of the same length. Split them into equal-sized pieces before comparing.');
cue('simplify6','Find a factor that divides both numbers. What remains if you divide both by it?');
cue('mixed5','A whole contains as many parts as the denominator. Group the parts into wholes, or split the wholes into parts.');
cue('fracMul5 mixedMul5','Think of repeated groups. Count how many of the same-sized parts there are in total.');
cue('fracMul6','Picture a fraction of a fraction. Shade one fraction across a grid and the other down it. Look for the overlap.');
cue('fracDiv6','Split each part into smaller equal pieces. What happens to the number of pieces in one whole?');
cue('decimalFrac5','Find the place of the last digit. Are you counting tenths, hundredths or thousandths?');
cue('decimal4 fracDecimal6','Can you rename the parts as tenths or hundredths? A fraction bar also means division.');
cue('decimalMeasure4 money2 money3 money4 measure6','Write both amounts in pence. Count up from the price to the amount paid. Check the unit requested.');
cue('thousandths5 decimalPlace6','Move right from the decimal point through tenths, hundredths and thousandths. Name the value of the place.');
cue('decimalCalc5','Line up the decimal points. Fill any empty decimal places with zeros before calculating.');
cue('decimalPower6 powers5','Move the digits on a place-value chart. For each factor of ten, decide whether the value gets larger or smaller.');
cue('round4 round5 round6 decimalRound4 decimalRound5','Which two multiples of the rounding unit surround the number? Compare it with the halfway point.');
cue('estimateCalc3 estimate4 estimate5 estimate6','Round each number to the place asked for before you calculate. Will your estimate be sensible?');
cue('negative4 negative5 negative6','Draw a number line through zero. Mark your starting point and count the steps, including the step to zero.');
cue('roman4 roman5','Read the symbols in pairs. Does a smaller symbol come just before a larger one?');
cue('measure1','Line up the starts. Compare the blue item with the other one.');
cue('metric2','What are you measuring? Think about length, mass or how much a container holds.');
cue('metric3 metric4 metric5 metric6 time5 timeFacts3 imperial5 miles6','Write one conversion you know. Will the same amount need more or fewer of the new units?');
cue('ruler3','Find both ends. Count the spaces between them. Does the object start at zero?');
cue('money1 coins2','Read each coin. Count the largest values first. Check whether the unit is pounds or pence.');
cue('calendar1','Say the days of the week or months of the year in order. What happens at the end of the list?');
cue('clock1 clock2 clock3 amPm3 clockHands1 clockHands2','Use the long hand for minutes and the short hand for hours. Has the short hand reached the next hour yet?');
cue('duration2 duration3 time4 timetable5','Jump forwards to the next hour, then to the finish. If both times are in the same hour, count the minutes between them.');
cue('shape1 shape2 shape4 polygon5 draw3','Trace the outline. Look at the sides and corners. Which lengths or angles match?');
cue('solid1 solid2 solids3 solid5','Imagine turning the object. Check the flat faces, edges and corners you cannot see too.');
cue('symmetry2 symmetry4 transform5 transform6','Find the mirror line or the movement. In a reflection, matching points are equally far from the mirror.');
cue('position1','Find the object named first. Is it higher, lower, to the left or to the right of the other object?');
cue('turn1 turn2','Use a corner of a page for a quarter turn. Keep track of which way you turn.');
cue('patterns2','Look for the shortest group that repeats. Say it again from the beginning.');
cue('lines3 orientation3','Trace the line with your finger. Which way does it go? Would the lines meet if you extended them?');
cue('angle3 angle4 angles5 drawAngle5','Compare the opening with a square corner. If using a protractor, start on the scale that reads zero on the first arm.');
cue('angleFacts5 angles6','Mark the angles you know. Look for a straight line, a full turn or two opposite angles.');
cue('coordinate4 coordinate6 translate4','Start at the origin. Read the horizontal coordinate first and the vertical coordinate second.');
cue('perimeter3 perimeter4 perimeter5','Trace the outside boundary once. Mark each length as you add it.');
cue('area4 area5','How many unit squares cover the inside? Look for full rows or pieces that fit together.');
cue('rectangle5','Mark the equal opposite sides. Which two side lengths together make half the perimeter?');
cue('areaCompare6','Sketch both rectangles. Label the sides that change. Which stays fixed, the boundary length or the space inside?');
cue('volume5 volume6','Count the cubes in one layer. How many equal layers are stacked?');
cue('shape6','Draw diagonals from one vertex to split the polygon into triangles. Share the total angle sum equally.');
cue('nets6','Imagine folding up the sides around one square. Do any two squares try to cover the same face?');
cue('circle6','Mark the centre. Does the length go halfway across, all the way across or around the outside?');
cue('dataBuild2 chartBuild3 chartBuild4 lineBuild6','Read the scale first. Match each label with its value before placing each bar or point.');
cue('pie6 pieBuild6','A full turn represents the whole. What fraction of the total does the sector represent?');
cue('mean6','Imagine pooling the scores and sharing them equally. Count every score, including repeats.');
cue('prime5 primeFactors5','Test for factor pairs. A prime has exactly two different positive factors.');
cue('commonMultiples5 factors5 factors6','Look for factor pairs that divide exactly. If asked for multiples, list the counting sequences instead.');
cue('squarecube5','The small raised number tells you how many copies of the base to multiply together.');
cue('tableStructure4','Think of equal groups. Can you swap or group factors to use a known fact?');
cue('contextDiv5 remainder6','Find the number of complete groups and the leftover. Does the question need another group for the leftover?');
cue('scaling3 scaling4 scale6 rates5','Find the size of one group or the choices for one item. How many copies or combinations are needed?');
cue('problems5 problems6 measure5','Work out the total for the equal groups first. What else does the story ask you to change?');
cue('percent5 percentProblem5 percent6','Think of 100% as the whole. Which fraction of the whole does the percentage represent?');
cue('order6','Look for brackets first. Then do multiplications and divisions from left to right before additions and subtractions.');
cue('ratio6','Draw one box for each part of the ratio. Which boxes does the given colour fill? Find the value of one box.');
cue('share6','Draw one box for every part of both shares. Spread the total equally across all the boxes.');
cue('formula6','Replace each letter with the value given. Which operation should you do first?');
cue('equation6','What was done to the unknown last? Undo that operation on both sides before undoing the multiplication.');
cue('pairs6 possibilities6','Start with zero for one variable. Increase it by one each time and record what happens to the other.');

export function promptFor(q,p={}){
 const id=q.skillId,op=q.op,t=q.prompt||'',e=q.expression||'';
 const early=welsh(p)?stepFor(p)===1:p.year<=2;
 if(q.key.startsWith('column')){
  if(op==='+')return 'Line up the ones. If a column makes ten or more, which place receives the new ten?';
  return 'Start with the ones. If there are too few, exchange from the next non-zero place to the left.';
 }
 if(op==='+'||op==='−'||/^(mental|add20|sub20)/.test(id)){
  const add=op==='+'||e.includes('+'),a=q.a??Number(e.replaceAll(',','').split(' ')[0]);
  const b=q.b??Number(e.replaceAll(',','').split(' ')[2]);
  if(b===0)return 'Think about adding nothing or taking nothing away. Does the starting amount change?';
  if(early&&a<=20&&!(add?a<10&&a+b>=10:a>10&&a-b<=10))return add?'Start at the first number. Count on one step for each extra counter.':'Start at the first number. Count back one step for each counter you remove.';
  if(early&&a<=20)return add?'Start on the first number. Count on. Can you stop at ten on the way?':'Start on the first number. Count back. Can you stop at ten on the way?';
  return 'Split the second number into its place values. Change one place at a time, starting with the largest part.';
 }
 if(/^count[34]$/.test(id)&&!e.includes('?'))return 'Which place changes by one? Check whether the question asks for more or less.';
 if(id==='missing20')return firstStep(q,p).why;
 if(op==='missing−')return 'How far is it from the smaller number to the starting number? Count up to find the missing part.';
 if(op==='bond'||op==='missing+')return 'The two parts make one whole. Which part do you know? Count on from that part to the whole.';
 if(op==='place')return 'Start at the ones on the right. What is one unit worth in the green digit’s column?';
 if(op==='double')return 'Picture two equal rows. Put the same number in each row and count them together.';
 if(op==='half')return 'Share the amount into two equal groups. How many are in just one group?';
 if(op==='×')return early?'Draw equal groups. Count in jumps of the group size.':'Use a nearby fact you know. Add or take away one equal group.';
 if(op==='÷'||op==='missing×')return 'Turn this into a multiplication with one missing factor. Which times table could help?';
 if(id==='fracAmount1')return e.startsWith('1/2')?'Make two equal groups. How many balls are in one?':'Share the balls fairly into four groups. How many are in one?';
 if(id==='mulWritten3')return 'Split the two-digit number into tens and ones. Multiply each part, then add the two results.';
 if(id==='mul4')return 'Start with the ones. Exchange each group of ten for one in the next column.';
 if(/^(mul5|longMul6|decimalMul6)$/.test(id))return 'Multiply by the ones first. When multiplying by tens, make sure the partial product starts in the tens column.';
 if(id==='divWritten3')return 'Use the matching times table. If there are more than ten groups, take out ten groups first.';
 if(id==='divide4')return 'How many tens of groups can you make? Now group the rest and check for leftovers.';
 if(/^(division5|longDiv6|decimalDiv6)$/.test(id))return t.includes('Vans')?'Find the number of full vans. Is anyone still waiting for a seat?':'Work from the left. How many groups fit? Exchange each leftover for ten of the next smaller unit.';
 if(/^fracCalc/.test(id)){
  const ds=[...e.matchAll(/\/(\d+)/g)].map(m=>m[1]);
  return ds[0]===ds[1]?'Each part is the same size. Which number tells you how many parts you have?':'The parts are different sizes. Find a common multiple of the bottom numbers to make the parts match.';
 }
 if(/^(data2|chart[34]|line6|lineGraph5)$/.test(id))return /difference|more/i.test(t)?'Read the two values using the scale. How far apart are they?':/total|altogether/i.test(t)?'Read each value from the scale. Combine the values once each.':'Find the label first. Count in steps of the scale, checking what one mark is worth.';
 if(id==='frac2'&&t.includes('set')||id==='fracEq2'&&t.includes('squares'))return cues.fracAmount1;
 if(id==='area6')return q.visual.triangle?'Imagine joining two identical triangles to make a parallelogram. Which length is perpendicular to the base?':'Slide the end triangle to make a rectangle. Use the height at right angles to the base.';
 if(id==='percent6'&&t==='Find the whole')return 'The amount given is only part of the whole. Divide by the percentage number to find 1%, then build up to 100%.';
 if(id==='percent6'&&t==='What percentage?')return 'Write the part over the total as a fraction. What would that fraction be out of 100?';
 if(id==='remainder6'&&t.includes('fraction'))return 'Use whole-number division first. What fraction of another group does the remainder make?';
 if(id==='angleFacts5'&&t.includes('rectangle'))return 'Which side is opposite the missing side? Think about the lengths of opposite sides.';
 if(id==='sequence6'&&t.includes('10th'))return 'Find the jump between terms. Count the jumps from the first term to the tenth, not the number of terms.';
 if(id==='factors6'&&t.includes('prime'))return cues.prime5;
 if(id==='factors5'&&t.includes('multiple'))return cues.count2;
 if(id==='groups2'&&t.includes('matching'))return 'Swap the number of groups and the number in each group. Does the total change?';
 if(id==='timeFacts3'&&e.includes('days'))return 'Picture a calendar. Find the month or year and check if it is a leap year.';
 if(id==='metric3'&&!t.includes('Convert'))return 'Check that the units match, then decide whether you are finding a total or a difference.';
 if(id==='angleFacts5'&&t.includes('angle'))return 'Find the whole turn or straight angle. Subtract the angle you already know.';
 if(id==='groups1')return 'Draw one circle for each group. Put the same number of dots in every circle, then count them all.';
 if(id==='share1')return 'Give one ball to each player. Keep going round until every ball is shared.';
 if(id==='fracOrder3')return 'Draw two equal bars. Which has the bigger pieces when you cut them into the given numbers of parts?';
 return cues[id];
}

// These are decisions about a method. They never contribute marks or write to
// the pupil's evidence. The order varies deterministically so a saved draft
// keeps the same choices when reopened or rotated.
export function firstStep(q,p={}){
 const id=q.skillId,op=q.op,e=q.expression||'',t=q.prompt||'';
 const early=welsh(p)?stepFor(p)===1:p.year<=2;
 const make=(ask,right,wrong,why,model='')=>{
  const flip=Array.from(q.key).reduce((n,c)=>n+c.charCodeAt(0),0)%2;
  return {ask,choices:flip?[wrong,right]:[right,wrong],correct:flip,why,model};
 };
 if(id==='roman4'||id==='roman5'){
  const pair=e.match(/IV|IX|XL|XC|CD|CM/);
  if(pair)return make(`Look at ${pair[0]}. The smaller symbol comes first. What do you do?`,'Subtract','Add','Subtract the smaller value from the larger one. Treat the pair as one amount.');
  if(e.length>1)return make('No smaller symbol comes immediately before a larger one. How do you combine the values?','Add','Subtract','Read from left to right and keep a running total.');
 }
 if(q.visual?.type==='numberline')return make('What tells you the size of each step?','Count the gaps','Count all the marks','The first mark is where you start. Each gap takes you one step further.');
 if(q.key.startsWith('column')){
  const a=q.a%10,b=q.b%10;
  if(op==='−')return a<b?
   make(`There are ${a} ones. Can you take away ${b} ones yet?`,'Exchange first','Swap the digits',`An exchange adds ten ones and removes one ten. You can now take ${b} from ${a+10}.`):
   make(`You have ${a} ones and need to remove ${b}. What comes first?`,'Subtract the ones','Exchange a ten','There are enough ones already. Keep the tens for their own column.');
  return a+b>=10?make(`What happens when you combine ${a} and ${b} ones?`,'Regroup ten ones','Keep all in ones','Put one new ten in the tens column. Write only the remaining ones in the ones column.'):
   make(`Do ${a} and ${b} ones make a new ten?`,'No new ten','Carry a ten','There are fewer than ten ones. Keep them in the ones column.');
 }
 if(op==='+'||op==='−'||/^(mental|add20|sub20)/.test(id)){
  const [x,y]=e.replaceAll(',','').split(/ [−+] /).map(Number),a=q.a??x,b=q.b??y,add=op==='+'||e.includes('+');
  if(b===0)return make('What does zero change here?','Nothing','It doubles the number','Adding or taking away nothing leaves the same amount.');
  const gap=add?10-a%10:a%10;
  const frame=early&&a<=10&&a>=0?`<div class="cue-frame" role="img" aria-label="${a} counters in a frame of ten">${Array.from({length:10},(_,i)=>`<i class="${i<a?'filled':''}"></i>`).join('')}</div>`:'';
  if(gap>0&&gap<b&&b<10)return make(`How many steps from ${a} to ${add?a+gap:a-gap}?`,String(gap),String(gap+1),`Split ${b} into ${gap} and ${b-gap}. Stop at ${add?a+gap:a-gap}, then move ${b-gap} more.`,frame);
  if(b>=10&&b%10)return make(`Which split keeps the value of ${b}?`,`${b-b%10} + ${b%10}`,`${b-b%10} + ${10+b%10}`,'Keep the ones separate from the full tens. Use both parts in turn.');
  return make(`Start at ${a}. Which way do you move?`,add?'Forwards':'Backwards',add?'Backwards':'Forwards',add?'Move to larger numbers. Count each jump once.':'Move to smaller numbers. Count the jumps, not the starting number.',frame);
 }
 if(op==='×'&&q.a>1&&q.b>1)return make(`Start with ${q.b-1} groups of ${q.a}. What makes one more group?`,`Add ${q.a}`,'Add 1',`Each group contains ${q.a}. Adding one whole group changes the total by ${q.a}.`);
 if(op==='÷')return make('What calculation checks your answer?',`Answer × ${q.b}`,`Answer + ${q.b}`,'The number of groups times the group size gives the starting total.');
 if(id==='missing20'){
  const ask='What does the question mark stand for?';
  if(e.startsWith('? −'))return make(ask,'The start','What was taken away','Start with what is left. Add back what was taken away to find the start.');
  if(e.includes('−'))return make(ask,'What was taken away','The start','Count up from what is left to the starting number. Count the jumps.');
  return make(ask,'One part','The whole','Count on from the part you know to the total. Count the jumps.');
 }
 if(op==='bond'||op==='missing+')return make('Which number is the whole?','The total','The missing part','The two parts together give the total. Count from the known part up to the total.');
 if(/^fracCalc/.test(id)){
  const ds=[...e.matchAll(/\/(\d+)/g)].map(m=>m[1]);
  if(ds.length!==2)return;
  if(ds[0]===ds[1])return make('Which number describes the size of each part?','Bottom number','Top number','Keep the size of the pieces fixed. Only the number of pieces changes.');
  return make('What must match before you combine the parts?','Denominators','Numerators','The denominator names the size of each equal piece. Rename the fractions using the same-sized pieces.');
 }
 if(id==='fracEq2'&&e.includes('='))return make('What happens if you fold each half in half?','Four equal pieces','Three equal pieces','Two of the new pieces cover one half.');
 if(/^fracEq/.test(id)&&e.includes('='))return make('How can both fractions keep the same value?','Scale both numbers','Add the same amount','Split every piece into the same number of smaller pieces. The count and the total pieces must scale together.');
 if(id==='fracAmount1'||id==='share1')return make('What makes sharing fair?','The same in each group','More in the first group','Give one to each group in turn.');
 if(id==='mulWritten3')return make('How can you split the two-digit number?','Tens and ones','Two single digits','Keep the value of the tens. Multiply both parts, then add.');
 if(/^(fracOf|fracAmount|fracProblem)/.test(id)||id==='frac2'&&e.includes(' of '))return make('How do you find one equal part?','Divide by the bottom number','Divide by the top number','The bottom number tells you how many equal groups to make. The top tells you how many to take.');
 if(id==='fracDiv6')return make('What happens to a positive fraction when shared equally between several people?','Each share is smaller','Each share is larger','There are more equal pieces in the same whole. Each piece is smaller.');
 if(id==='order6'&&!e.includes('(')&&/[×÷]/.test(e)&&/[+−]/.test(e))return make('Which operations have priority here?','Multiply or divide','Add or subtract','Handle multiplication and division from left to right. Then do addition and subtraction.');
 if(id==='equation6')return make('Which operation should you undo first?','The added amount','The multiplication','Subtract the same amount from both sides. That leaves a multiple of the unknown.');
 if(id==='mean6')return make('Which divisor shares the total fairly?','How many scores','The biggest score','Each score gets an equal share. Count repeated scores separately.');
 if(id==='ratio6'||id==='share6')return id==='ratio6'?
  make('Which parts have a known value?','The red parts','All the parts','Divide the red amount by the number of red parts before finding the blue amount.'):
  make('What does the total cover?','Both shares','Only the first share','Add the numbers in the ratio to count all the equal parts first.');
 if(id==='area6')return q.visual.triangle?make('How many matching triangles make the parallelogram?','Two','Four','Base times perpendicular height gives the whole parallelogram. You need just one triangle.'):
  make('Which length goes with the base?','Perpendicular height','Sloping side','Slide the end triangle across. The rectangle has the same perpendicular height.');
 if(/^perimeter/.test(id))return make('What are you measuring?','Distance around','Space inside','Follow the boundary and mark each side once.');
 if(/^area[45]$/.test(id))return make('What covers the inside?','Square units','Lengths around the edge','Count rows of squares. A partial square can be paired with another piece.');
 if(id==='contextDiv5'||id==='remainder6'&&t.includes('boxes'))return t.includes('full')?
  make('Does a partly filled box count here?','No','Yes','Only complete groups count as full. Keep the leftovers separate.'):
  make('If some balls are left, where do they go?','Another box','Ignore them','Every ball must fit somewhere. A partly filled box still takes up one box.');
 if(id==='percent6'&&t==='Find the whole')return make('Which percentage stands for the whole?','100%','1%','Find the value of one per cent first, then scale it up to one hundred per cent.');
 if(/^compare|^decimalOrder/.test(id))return make('Which end has the biggest place values?','Left','Right','Line up matching places. The first different digit from the left decides which number is larger.');
 if(/^round|^decimalRound/.test(id))return make('Which digit helps you decide how to round?','One place to the right','One place to the left','The next smaller place tells you whether you reached the halfway point.');
 if(/^clock/.test(id))return make('Which hand counts minutes?','The longer hand','The shorter hand','Each number the long hand passes is another five minutes.');
 if(/^coordinate|^translate/.test(id))return make('Which direction do you read first?','Across','Up or down','The first number describes horizontal position. The second describes vertical position.');
 if(id==='divWritten3')return make('Which fact helps you share equally?','A times table fact','An addition of one','The number of groups times the size of each group gives the total.');
 if(id==='divide4')return make('How big can a remainder be?','Smaller than a group','A whole group or more','If you have enough for a full group, count that group first.');
 if(/^((decimal|long)?[dD]iv|division)/.test(id)&&id!=='division5'&&!op)return make('Where should written division start?','Largest place','Ones','Work from left to right. Regroup what is left before moving to the next digit.');
 if(/^(mulWritten|mul[45]|longMul|decimalMul)/.test(id))return make('Which place should you multiply by first?','Ones','Tens','Begin with the ones in the multiplier. Exchange groups of ten as you go.');
}

export function hintPanel(q,p,choice=null){
 const step=firstStep(q,p),answered=step&&[0,1].includes(choice);
 return `<aside class="coach-cue" tabindex="-1" aria-label="Coach hint">
 <h3>Try one step</h3>
 ${step?`${step.model}<p>${esc(step.ask)}</p>
 <div class="cue-options">${step.choices.map((text,i)=>`<button type="button" data-action="cue-choice" data-choice="${i}" ${answered?'disabled':''} class="${answered&&i===step.correct?'good':''}">${mathText(text)}</button>`).join('')}</div>
 ${answered?`<p role="status"><b>${choice===step.correct?'Yes.':'Look again.'}</b> ${esc(step.why)} Now try the question.</p>`:''}`:`<p>${esc(promptFor(q,p))}</p>`}
 <small>Take your time. This try counts as practice.</small><button type="button" class="cue-reveal" data-action="reveal-working">Show full working</button></aside>`;
}
