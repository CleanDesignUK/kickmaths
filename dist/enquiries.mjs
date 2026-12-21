import {enquiries} from './enquiry-bank.mjs?v=8.6.0';
import {esc,mathText} from './visuals.mjs?v=8.6.0';
import {welsh} from './wales.mjs?v=8.6.0';
import {skillById} from './engine.mjs?v=8.6.0';

export const symbols=(target,year)=>`<div class="paper-tools" aria-label="Maths symbols">${(year===1?'+ − = □':year===2?'+ − × ÷ = / □':'+ − × ÷ = / □ < > ° ²').split(' ').map(s=>`<button type="button" data-action="write-symbol" data-field="${target}" data-symbol="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;

export function enquiryLink(p,year=p?.year){
 if(welsh(p)||!year)return '';
 const items=enquiries.filter(t=>t.year===year),again=items.filter(t=>p?.reviews?.[t.key]==='again');
 return `<div class="enquiry-link"><button type="button" class="btn white" data-action="enquiries" data-id="${esc(p?.id||'')}" data-year="${year}">Reasoning &amp; practical maths</button>
 <span>Year ${year} · ${items.length} activities${again.length?' · '+again.length+' to revisit':''}</span></div>`;
}
export function enquiryView(p,year,key,active){
 const items=enquiries.filter(t=>t.year===year),t=items.find(t=>t.key===key);
 const attrs=`data-id="${esc(p?.id||'')}" data-year="${year}"`;
 const status=t=>p?.reviews?.[t.key]==='again'?'Practise again':p?.reviews?.[t.key]==='explained'?'Explained':t.practical?'Practical':'Reasoning';
 if(!t)return `<div class="enquiry"><h2 id="dialog-title">Year ${year} · Reasoning &amp; practical maths</h2>
 <p>Explain aloud, write or draw on paper. Check together. Self-reviews are separate from game scores.</p>
 ${[...new Set(items.map(i=>i.group))].map(group=>`<h3>${esc(group)}</h3>${items.filter(i=>i.group===group).map(i=>`<button class="task-row" data-action="enquiries" ${attrs} data-task="${i.key}">${esc(i.title)}<small>${status(i)}</small></button>`).join('')}`).join('')}</div>`;
 return `<div class="enquiry"><button class="text-btn" data-action="enquiries" ${attrs}>‹ All Year ${year} activities</button>
 <h2 id="dialog-title">${esc(t.title)}</h2><p>${mathText(t.task)}</p>
 <label for="explain-paper">${year<=2?'Tell a grown-up or draw it.':'Show how you know.'} You can also type below.</label>
 <textarea id="explain-paper" rows="4" maxlength="2000" placeholder="My working…" spellcheck="false"></textarea>${symbols('explain-paper',year)}
 <small>Working clears when you leave this activity.</small>
 <details><summary>Check my thinking</summary><p>${mathText(t.solution)}</p>
 ${p?`<p>Save a self-review for ${esc(p.name)}. This does not change scores.</p>
 <div class="paper-tools">${['again','explained'].map((v,j)=>`<button data-action="enquiries" ${attrs} data-task="${t.key}" data-review="${v}" aria-pressed="${p.reviews?.[t.key]===v}">${j?'I can explain it':'Practise again'}</button>`).join('')}</div><span role="status"></span>`:''}
 ${active?`<button class="btn lime" data-action="skill" data-skill="${t.id}">Practise · ${esc(skillById(t.id).title)}</button>`:''}
 </details></div>`;
}
