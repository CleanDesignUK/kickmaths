// A five-shot warm-up without a player account, saved scores or adverts.
export function kickQuestions(table,random=Math.random){
 const pool=Array.from({length:12},(_,i)=>i+1);
 const take=a=>a.splice(Math.floor(random()*a.length),1)[0];
 return Array.from({length:5},()=>{
  const n=take(pool),right=n*table;
  const answers=[right,(n===1?3:n-1)*table,(n===12?10:n+1)*table];
  return {n,right,options:[take(answers),take(answers),take(answers)]};
 });
}
export function initFreeKick(root){
 if(!root)return;
 const get=s=>root.querySelector(s),pick=get('select'),targets=get('.fk-targets'),pitch=get('.fk-pitch');
 const next=get('.fk-next'),feedback=get('.fk-feedback'),question=get('.fk-question'),score=get('.fk-score');
 let table,shots,index,goals,locked;
 function show(){
  locked=false;next.hidden=true;
  pitch.classList.remove('taken','goal');
  const q=shots[index];
  feedback.textContent='Choose the answer to shoot.';
  score.textContent='Shot '+(index+1)+' of 5 · Goals '+goals;
  question.textContent=q.n+' × '+table+' = ?';
  targets.replaceChildren(...q.options.map((number,i)=>{
   const button=document.createElement('button');
   button.type='button';button.textContent=number;
   button.addEventListener('click',()=>{
    if(locked)return;
    locked=true;
    const correct=number===q.right;
    if(correct)goals++;
    for(const b of targets.children){
     b.disabled=true;
     if(Number(b.textContent)===q.right)b.classList.add('right');
    }
    pitch.style.setProperty('--aim', [19,50,81][i]+'%');
    pitch.classList.toggle('goal',correct);pitch.classList.add('taken');
    const split=q.n>10?10:q.n>5?5:1;
    const explanation=q.n===1?'One group is '+table+'.':
     q.n+' groups = '+split*table+' + '+(q.n-split)*table+' = '+q.right+'.';
    feedback.textContent=(correct?'Goal! ':'Saved. ')+q.n+' × '+table+' = '+q.right+'. '+(correct?q.right+' ÷ '+table+' = '+q.n+'.':explanation);
    score.textContent=(index===4?'Full time':'Shot '+(index+1)+' of 5')+' · Goals '+goals;
    next.hidden=false;next.textContent=index===4?'Play again':'Next free kick';
    next.focus({preventScroll:true});
   });
   return button;
  }));
 }
 function reset(){table=Number(pick.value);shots=kickQuestions(table);index=0;goals=0;show();}
 next.addEventListener('click',()=>{
  if(!locked)return;
  if(++index===5)reset();else show();
  targets.firstChild.focus({preventScroll:true});
 });
 pick.addEventListener('change',reset);reset();root.hidden=false;
}
