// A short, untimed round. No player profiles or individual answers are stored.
const take=(a,r)=>a.splice(Math.floor(r()*a.length),1)[0];
function options(right,a,b,r){
 const nums=[right,a,b];
 return [take(nums,r),take(nums,r),take(nums,r)];
}
export function kickQuestions(table,random=Math.random){
 const pool=Array.from({length:12},(_,i)=>i+1);
 return Array.from({length:5},()=>{
  const n=take(pool,random),right=n*table;
  return {n,right,options:options(right,(n===1?3:n-1)*table,(n===12?10:n+1)*table,random)};
 });
}
export function practiceSet(mode,r=Math.random){
 if(/^([1-9]|1[0-2])$/.test(mode)){
  const t=Number(mode);
  return kickQuestions(t,r).map(q=>{
   const {n,right}=q,split=n>10?10:n>5?5:n>1?Math.floor(n/2):1;
   return {...q,question:n+' × '+t+' = ?',rows:n,cols:t,split,
    hint:'Count '+n+(n===1?' row':' rows')+' of '+t+'.',
    method:n===1?'One row of '+t+' makes '+t+'.':split+' × '+t+' = '+split*t+'. Add '+(n-split)+' × '+t+' = '+(n-split)*t+'. So '+split*t+' + '+(n-split)*t+' = '+right+'.',
    check:right+' ÷ '+t+' = '+n+'.'};
  });
 }
 const bond=mode==='ten',half=mode==='half';
 if(!bond&&!half&&mode!=='quarter')throw new RangeError('Unsupported activity');
 const pool=Array.from({length:9},(_,i)=>i+1);
 return Array.from({length:5},()=>{
  const n=take(pool,r),d=half?2:4,right=bond?10-n:n,total=n*d;
  return {n,right,options:options(right,right-1,right+1,r),
   question:bond?n+' + ? = 10':(half?'½':'¼')+' of '+total+' = ?',
   rows:bond?2:d,cols:bond?5:n,split:1,filled:bond?n:undefined,
   hint:bond?'Count the empty spaces in the two rows of five.':'Share '+total+' equally between '+d+' rows. Count one row.',
   method:bond?(n<5?'Fill the first row with '+(5-n)+' more. Add the second row of 5.':n===5?'One row of five is full. Fill the other row.':'The top row is full. Count '+(n-5)+' in the bottom row. '+(right===1?'Fill the last gap.':'Fill the '+right+' gaps.')):'Each of the '+d+' equal rows has '+right+'. One '+(half?'half':'quarter')+' of '+total+' is '+right+'.',
   check:bond?'10 − '+n+' = '+right+'.':right+' × '+d+' = '+total+'.'};
 });
}
export function initFreeKick(root,onEvent=()=>{}){
 if(!root)return;
 const get=s=>root.querySelector(s),pick=get('select'),targets=get('.fk-targets'),pitch=get('.fk-pitch');
 const next=get('.fk-next'),feedback=get('.fk-feedback'),question=get('.fk-question'),score=get('.fk-score');
 const hint=get('.fk-hint'),model=get('.fk-model'),review=get('.fk-review');
 let shots,index,goals,locked,missed,replay,started;
 function visual(q){
  const frame=document.createElement('span');
  frame.className='fk-dots';
  frame.style.setProperty('--cols',q.cols);
  frame.setAttribute('role','img');
  frame.setAttribute('aria-label',q.filled===undefined?q.rows+' rows of '+q.cols:q.filled+' filled spaces out of ten');
  for(let i=0;i<q.rows*q.cols;i++){
   const dot=document.createElement('i');
   dot.className=q.filled===undefined?(i<q.cols*q.split?'light':'blue'):(i<q.filled?'light':'empty');
   frame.append(dot);
  }
  model.replaceChildren(frame,document.createTextNode(q.hint));model.hidden=false;
  hint.hidden=true;
 }
 function show(){
  locked=false;next.hidden=true;model.hidden=true;hint.hidden=false;review.hidden=true;
  pitch.classList.remove('taken','goal');
  const q=shots[index];
  feedback.textContent='Choose the answer to shoot.';
  const count=()=> 'Shot '+(index+1)+' of '+shots.length+' · Goals '+goals;
  score.textContent=(replay?'Practice · ':'')+count();
  question.textContent=q.question;
  targets.replaceChildren(...q.options.map((number,i)=>{
   const button=document.createElement('button');
   button.type='button';button.textContent=number;
   button.addEventListener('click',()=>{
    if(locked)return;
    locked=true;
    if(!replay&&index===0)started=onEvent('free_kick_start');
    const correct=number===q.right;
    if(correct)goals++;else{missed.push(q);visual(q);}
    for(const b of targets.children){
     b.disabled=true;
     if(Number(b.textContent)===q.right)b.classList.add('right');
    }
    pitch.style.setProperty('--aim',[19,50,81][i]+'%');
    pitch.classList.toggle('goal',correct);pitch.classList.add('taken');
    feedback.textContent=(correct?'Goal! ':'Let’s work it out. ')+q.question.replace('?',q.right)+'. '+(correct?q.check:q.method);
    const done=index===shots.length-1;
    score.textContent=done?'Full time · '+goals+' out of '+shots.length:count();
    if(done&&!replay&&started)onEvent('free_kick_complete');
    if(done&&missed.length){
     review.textContent='Retry missed questions ('+missed.length+')';
     review.hidden=false;
    }
    next.hidden=false;next.textContent=done?'Play a new round':'Next free kick';
    (review.hidden?next:review).focus({preventScroll:true});
   });
   return button;
  }));
 }
 function reset(){shots=practiceSet(pick.value);index=0;goals=0;missed=[];replay=false;started=false;show();}
 hint.onclick=()=>{visual(shots[index]);if(!locked)targets.firstChild.focus({preventScroll:true});};
 review.onclick=()=>{
  if(!locked||!missed.length)return;
  shots=missed.map(q=>({...q,options:[...q.options.slice(1),q.options[0]]}));
  index=goals=0;missed=[];replay=true;show();targets.firstChild.focus({preventScroll:true});
 };
 next.addEventListener('click',()=>{
  if(!locked)return;
  if(++index===shots.length)reset();else show();
  targets.firstChild.focus({preventScroll:true});
 });
 const requested=new URLSearchParams(location.search).get('table');
 if(/^([1-9]|1[0-2])$/.test(requested)&&pick.querySelector('option[value="'+requested+'"]'))pick.value=requested;
 pick.addEventListener('change',reset);reset();root.hidden=false;
 if(location.hash==='#shots')root.scrollIntoView({block:'start'});
}
