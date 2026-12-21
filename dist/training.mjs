import {avatarSVG} from './avatar.mjs?v=8.5.0';
import {teachingYear} from './teaching-order.mjs?v=8.5.0';
import {schoolPlan,ukDay} from './school.mjs?v=8.5.0';
import {welsh,stepFor} from './wales.mjs?v=8.5.0';
import {skillById,DAY,questionPool} from './engine.mjs?v=8.5.0';
import {methodEntry} from './difficulty.mjs?v=8.5.0';
import {recentDifficulty,resolvePrerequisite} from './adaptive.mjs?v=8.5.0';
import {esc,icon} from './visuals.mjs?v=8.5.0';

const clean=r=>r.correct&&!r.assisted&&!r.unknown;
const route=p=>welsh(p)?'w'+stepFor(p):'e'+p.year;
export function monday(now){
 const t=Date.parse(ukDay(now));
 return new Date(t-((new Date(t).getUTCDay()+6)%7)*DAY).toISOString().slice(0,10);
}
export function weekPlan(p,now=Date.now()){
 const week=monday(now),cal=schoolPlan(p,now),key=route(p)+'-'+p.year+'-'+(cal.override?cal.index:'auto');
 const previous=p.trainingWeek;
 if(previous?.week===week&&previous.key===key&&Array.isArray(previous.skills)&&previous.skills.length===5&&previous.skills.every(skillById))return previous;
 const available=cal.past,known=available.filter(id=>p.learning?.[id]?.n);
 const attempts=id=>p.learning?.[id]?.n||0;
 const ranked=ids=>{
  const n=Math.floor(Date.parse(week)/(7*DAY));
  const offset=n%Math.max(1,ids.length);
  const priority=id=>welsh(p)?0:id==='table1'?2:teachingYear(id)===p.year?0:1;
  return [...ids.slice(offset),...ids.slice(0,offset)].sort((a,b)=>priority(a)-priority(b)||attempts(a)-attempts(b));
 };
 const gaps=known.filter(id=>recentDifficulty(p,id,now));
 const due=known.filter(id=>questionPool(id).some(q=>p.facts[q.key]?.due<=now));
 const skills=[];
 const choose=ids=>{
  const order=[...new Set([...ids,...ranked(available)])];
  const choices=order.map(id=>{
   const step=methodEntry(p,resolvePrerequisite(p,id,now),now);
   return welsh(p)&&!available.includes(step)?id:step;
  });
  skills.push(choices.find(id=>id&&!skills.includes(id))||choices[0]);
 };
 const missed=previous?.key===key&&Array.isArray(previous.skills)&&previous.skills.length===5?previous.skills.filter((id,i)=>available.includes(id)&&!p.sessions.some(m=>m.weekKey===previous.week&&m.weekRoute===key&&m.fixture===i&&won(m))):[];
 choose([...gaps,...missed,...ranked(cal.holiday?known:cal.focus.ids)]);
 choose(ranked(cal.focus.ids));
 choose([...due,...ranked(available.filter(id=>/table|mental/i.test(id))),...ranked(available.filter(id=>/bonds|groups/i.test(id)))]);
 choose([...missed,...ranked(available.filter(id=>/frac|calc|col|div|mul|share/i.test(id)))]);
 choose(ranked(available.filter(id=>/money|shape|chart|metric|time|data|problem|stor|pattern/i.test(id))));
 return {week,key,skills};
}
const won=m=>m.complete&&m.rows.length===m.target&&m.rows.filter(clean).length>=(m.fixture===5?4:2);
export function fixtures(p,now=Date.now()){
 const plan=weekPlan(p,now);
 const matches=p.sessions.filter(m=>m.weekKey===plan.week&&m.weekRoute===plan.key);
 const list=[...plan.skills,null].map((id,i)=>{
  const games=matches.filter(m=>m.fixture===i);
  return {id,i,done:games.some(won),best:Math.max(0,...games.map(m=>m.rows.filter(clean).length))};
 });
 return {plan,list,ready:list.slice(0,5).every(x=>x.done)};
}
export function fixtureOptions(p,i,now=Date.now()){
 const {plan,list,ready}=fixtures(p,now);
 if(!p.placementComplete||!list[i]||i===5&&!ready)return null;
 return {fixture:i,weekKey:plan.week,weekRoute:plan.key,weeklySkills:plan.skills,length:i===5?6:3,coachDrill:i!==5};
}
const names=['Pace','Shooting','Vision','Stamina','Passing','Ball control'];
const evidence=['Fluent number facts','Independent calculations','Reasoning and patterns','Different practice days','Applied problems','Successful recall'];
const goals=[12,12,6,5,6,8];
const cards=['Quick feet','Sharp shooter','Playmaker','Engine','Assist king','First touch'];
export function form(p,now=Date.now()){
 const stats=names.map(()=>new Set()),months=new Map(),weeks=new Set(),seasons=new Map();
 const history=p.sessions.filter(m=>m.complete&&m.endedAt<=now).sort((a,b)=>a.endedAt-b.endedAt);
 let comeback=false,previous=null,best=0;
 for(const m of history){
  const date=ukDay(m.endedAt),month=date.slice(0,7);
  const good=m.rows.filter(r=>clean(r)&&skillById(r.q?.skillId));
  if(m.fixture===5&&won(m)&&m.weekKey){
   weeks.add(m.weekKey);
   const season=schoolPlan(p,m.endedAt);
   const stamp=season.year+'-'+Math.floor(season.index/2);
   if(!seasons.has(stamp))seasons.set(stamp,new Set());
   seasons.get(stamp).add(m.weekKey);
  }
  if(!good.length)continue;
  if(previous&&m.endedAt-previous>=7*DAY)comeback=true;
  previous=m.endedAt;
  if(m.target>=6)best=Math.max(best,good.length);
  stats[3].add(date);
  if(!months.has(month))months.set(month,new Set());
  months.get(month).add(date);
  for(const r of good){
   const q=r.q,id=q.skillId,key=q.key;
   if(r.ms>0&&r.ms<=6000&&/^(table|mix|bonds|add10|sub10)/.test(id))stats[0].add(key);
   if(/^(col|mental|add|sub|mul|div|long|decimal|bridge|fracCalc)/.test(id))stats[1].add(key);
   if(/^(pattern|shape|compare|sequence|missing|pair|equation|frac|odd|more|position|angle)/.test(id))stats[2].add(key);
   if(/^(stor|problem|measure|money|metric|scal|ratio|share|chart|data|time|clock|coins|group)/.test(id))stats[4].add(key);
   if(r.reason==='review'||r.reason==='check-in')stats[5].add(key);
  }
 }
 const levels=stats.map((s,i)=>({name:names[i],why:evidence[i],value:s.size,goal:goals[i],card:cards[i]}));
 const calendar=schoolPlan(p,now),term=calendar.year+'-'+Math.floor(calendar.index/2);
 return {levels,best,comeback,cups:weeks.size,termCups:seasons.get(term)?.size||0,seasonWins:[...seasons.values()].filter(s=>s.size>=3).length,
  monthDays:months.get(ukDay(now).slice(0,7))?.size||0,awards:[...months.values()].filter(s=>s.size>=8).length};
}
function ground(stage){
 const stands=Array.from({length:stage},(_,i)=>{
  const y=64-i*15;
  return `<rect y="${y}" width="450" height="14" fill="#274969"/><path stroke="#ceff85" stroke-width="3" stroke-dasharray="5 3" d="M0 ${y+4}H450"/><path stroke="#88b5e2" stroke-width="3" stroke-dasharray="5 3" d="M4 ${y+10}H450"/>`;
 }).join('');
 const lights=[35,390].map(x=>`<path d="M${x+12} 80V17" stroke="#aecbdb" stroke-width="3"/><rect x="${x}" y="9" width="24" height="14" rx="3" fill="#ffec9e"/><path d="M${x} 20L${x-60} 96H${x+90}L${x+24} 20Z" fill="#fff9c2" opacity=".12"/>`).join('');
 return `<svg class="ground-view" viewBox="0 0 450 126" aria-hidden="true"><rect width="450" height="126" fill="#162c46"/><circle cx="332" cy="20" r="11" fill="#ffe9b0"/>${stands}<path fill="#127565" d="M0 78H450V126H0Z"/>${stage>=2?lights:''}
 <g fill="none" stroke="#ebf8ee" stroke-width="1.7"><path d="M46 83H404L445 121H5ZM225 83V121M34 94H72L61 110H17M416 94H378L389 110H433"/><ellipse cx="225" cy="101" rx="33" ry="9"/></g>
 ${stage===3?'<path d="M0 26H450L420 32H30Z" fill="#d3ff78"/>':''}</svg>`;
}
export function collection(p,now=Date.now()){
 const f=form(p,now);
 const badges=f.levels.map(v=>[v.card,v.value>=v.goal,v.why+' · '+v.goal]);
 badges.push(['Cup winner',f.cups>0,'Win a weekly cup'],['Back in action',f.comeback,'Return after a week away'],['Player of the month',f.awards>0,'Play on eight days in one month'],['Season champion',f.seasonWins>0,'Win three cups in a term'],['Graduate',!!p.graduated,'Complete the academy']);
 const earned=badges.filter(x=>x[1]).length;
 const stadium=['Training ground','Club stand','City stadium','National arena'][Math.min(3,Math.floor(earned/3))];
 return `<section class="form-book"><div class="form-top"><div><small>CLUB CAREER · ${earned}/${badges.length} CARDS</small><h2>${stadium}</h2></div>${icon('trophy',36)}</div>
 ${ground(Math.min(3,Math.floor(earned/3)))}
 <p>${f.cups} weekly cups · ${f.termCups}/3 this term · ${f.monthDays}/8 days this month</p>
 <p>Best independent goals in one match of six or more shots: ${f.best}. Each three new cards upgrade your ground.</p>
 <div class="attributes">${f.levels.map(v=>`<div><strong>${v.name} · ${v.value}/${v.goal}</strong><progress max="${v.goal}" value="${Math.min(v.goal,v.value)}"></progress><small>${v.why}</small></div>`).join('')}</div>
 <h3>Player cards</h3><p>Different questions count once per skill attribute. Pace counts recall within six seconds. Take your time on other questions. Based on your last 500 saved matches.</p>
 <div class="player-deck">${badges.map(([title,done,rule])=>`<div class="${done?'earned':''}">${done?avatarSVG(p,{size:82}):icon('shield',24)}<strong>${title}</strong><small>${done?'Collected':rule}</small></div>`).join('')}</div></section>`;
}
export function weeklyMarkup(p,now=Date.now()){
 const {list,ready,plan}=fixtures(p,now);
 const total=list.filter(x=>x.done).length;
 const next=list.find(x=>!x.done);
 return `<section class="weekly-box"><div class="form-top"><div><small>WEEK OF ${new Date(plan.week).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'long'}).toUpperCase()} · ${total}/6</small><h2>Training plan</h2></div>
 <button class="text-btn" data-action="cards">My cards ${icon('star',15)}</button></div>
 <p>${!p.placementComplete?'Finish your warm-up to start training.':ready?'The cup is open. Score four of six without help.':'Score two of three without help in each drill. Play on any day.'}</p>
 <div class="fixture-list">${list.map(x=>`<button data-action="fixture" data-index="${x.i}" class="${x.done?'won':x===next?'up-next':''}" ${!p.placementComplete||x.i===5&&!ready?'disabled':''}>
 <b>${x.done?'✓':x.i===5?icon('trophy',17):x.i+1}</b><span>${x.id?esc(skillById(x.id).title):'Weekly cup'}</span><small>${x.done?'Won':x.i===5&&!ready?'Locked':x.best?x.best+'/'+(x.i===5?6:3)+' · Retry':x===next?'Play now':'Play'}</small></button>`).join('')}</div>
 <small>Missed a day? Keep going. Unfinished skills can return next week.</small></section>`;
}
