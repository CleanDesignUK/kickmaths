import {welsh} from './wales.mjs?v=8.2.0';
import {schoolPlan,calendar,terms,ukDay} from './school.mjs?v=8.2.0';
import {patterns} from './patterns.mjs?v=8.2.0';
import {esc} from './visuals.mjs?v=8.2.0';
import {skillById,DAY} from './engine.mjs?v=8.2.0';
import {focusTables,tableEvidence} from './tables.mjs?v=8.2.0';

const dayLabel=iso=>new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
export function preferences(p){
 const plan=schoolPlan(p);
 return `<div class="field-row"><label for="school-year">School year in ${plan.year}/${(plan.year+1)%100}</label>
 <select class="field" id="school-year">${terms.map((_,i)=>`<option value="${i+1}" ${i+1===plan.school?'selected':''}>Year ${i+1}</option>`).join('')}</select></div>
 <div class="field-row" id="block-picker" ${welsh(p)?'hidden':''}><label for="school-block">Teaching sequence</label>
 <select class="field" id="school-block"><option value="-1">Automatic · England</option>${terms.map((t,i)=>`<option value="${i}" ${plan.override&&plan.index===i?'selected':''}>${t}</option>`).join('')}</select>
 <small>Change the focus if your school teaches topics in a different order. Resets in September.</small></div>`;
}
export function confirmSchool(p,year,block,now=Date.now()){
 p.schoolYear=year;p.planYear=calendar(now).year;p.block=block;
}
export function focusMarkup(p,now=Date.now()){
 const plan=schoolPlan(p,now),exam=plan.exam;
 const review=p.planYear!==plan.year;
 const title=plan.holiday?'Holiday recap':plan.focus.title;
 return `<section class="study-focus" aria-label="Learning focus"><div><small>${plan.term} · ${plan.override?'Custom focus':plan.holiday?'School break':'Week '+plan.week}</small>
 <strong>${title}</strong><span>${plan.holiday?'Revisit skills from this year.':'Coach also checks earlier skills.'}${exam?.limit?' '+(p.year===4?'Tables recall':'SATs practice')+' included.':''}</span></div>
 <button class="text-btn" data-action="edit-player" data-id="${esc(p.id)}">${review?'Confirm school year':'Adjust focus'}</button></section>`;
}
export function metrics(p,now){
 const attempts=[],last=new Map(),delayed=[];
 let seconds=0;
 const today=Date.parse(ukDay(now)),monday=today-((new Date(today).getUTCDay()+6)%7)*DAY;
 for(const match of [...p.sessions].sort((a,b)=>a.endedAt-b.endedAt)){
  if(!match.endedAt||match.endedAt>now)continue;
  if(Date.parse(ukDay(match.endedAt))>=monday)seconds+=Number(match.elapsed)||match.rows.reduce((t,r)=>t+(Number(r.ms)||0)/1000,0);
  for(const row of match.rows){
   const key=row.q?.key;
   if(!key)continue;
   const independent=!!row.correct&&!row.assisted&&!row.unknown;
   if(match.endedAt>=now-30*DAY){
    attempts.push(independent);
    const earlier=last.get(key);
    if(earlier?.independent&&match.endedAt-earlier.at>=14*DAY)delayed.push(independent);
   }
   last.set(key,{at:match.endedAt,independent});
  }
 }
 return {attempts,delayed,seconds};
}
const rate=rows=>rows.length?`${Math.round(100*rows.filter(Boolean).length/rows.length)}% (${rows.filter(Boolean).length}/${rows.length})`:'Awaiting evidence';
export function insights(p,report,now){
 const plan=schoolPlan(p,now),exam=plan.exam;
 const {attempts,delayed,seconds}=metrics(p,now);
 const term=new Set(plan.parts.flatMap(x=>x.ids));
 const covered=report.current.filter(s=>plan.past.includes(s.id)&&s.level!=='unseen');
 const secure=report.current.filter(s=>term.has(s.id)&&s.level==='secure');
 const needs=patterns(p,now).filter(x=>!welsh(p)||plan.past.includes(x.id)).slice(0,2);
 const tables=welsh(p)?plan.past.filter(id=>/^table\d+$/.test(id)).map(id=>+id.slice(5)):focusTables(p.year);
 const top=needs[0]?.id||report.priorities[0]?.route.id||plan.focus.ids[0];
 const stat=(name,value)=>`<div><dt>${name}</dt><dd>${value}</dd></div>`;
 return `<section class="study-summary">
 <small>School Year ${plan.school}${p.planYear!==plan.year?' (please confirm in Edit player)':''} · Practice Year ${p.year} · ${plan.term}</small>
 <h3>${plan.holiday?'Holiday recap':plan.focus.title}</h3>
 <p>${plan.override?'Custom half term':plan.approx?'Approximate term dates':welsh(p)?'Anglesey term dates':'Cambridgeshire term dates'}. Schools vary. Change the suggested focus in Edit player.</p>
 ${exam?`<p>${exam.label} · ${exam.finished?'Assessment window closed':(plan.school===4?'Two weeks from ':'Starts ')+dayLabel(exam.start)+(plan.year===2026&&plan.school===6?' · Paper 3 on 13 May':'')}${plan.school!==p.year?' · Practice follows the chosen practice year.':''}</p>`:''}
 <dl>${stat(welsh(p)?'Step skills tried':'Planned skills tried so far',covered.length+' / '+plan.past.length)}${stat(welsh(p)?'Step practice secure':'Half-term skills secure',secure.length+' / '+term.size)}
 ${stat('Independent answers',rate(attempts))}${stat('Recall after 14+ days',rate(delayed))}
 ${stat('This week',seconds>0&&seconds<60?'Under 1 min':Math.floor(seconds/60)+' min')}
 ${tables.length?stat('Tables with all facts recalled both ways',tables.filter(t=>tableEvidence(p,t,now).complete).length+' / '+tables.length):''}</dl>
 <p>Independent accuracy counts correct answers without help out of all attempts in saved matches over 30 days. Recall checks the same fact after a gap of at least 14 days following independent success. These are practice measures, not school grades.</p>
 ${needs.map(x=>`<p><b>Check together · ${esc(skillById(x.id).title)}</b> (${x.keys.size} different questions). ${x.tip}</p>`).join('')}
 <p><b>Next session</b> · Spend five minutes on “${esc(skillById(top).title)}”. Ask for one explanation, then try a fresh example without help.</p></section>`;
}
