// Fixed destinations. No profile, inferred location or report data is used here.
export const providers=[
 ['cumbria','Cumbria Tutoring','cumbriatutoring.com'],
 ['lincolnshire','Lincolnshire Tutoring','lincolnshiretutoring.com'],
 ['northamptonshire','Northamptonshire Tutoring','northamptonshiretutoring.com'],
 ['north_wales','North Wales Tutoring','northwalestutoring.com'],
 ['south_wales','South Wales Tutoring','southwalestutoring.com'],
 ['wiltshire','Wiltshire Tutors','wiltshiretutors.com'],
 ['uk','North Wales Tutoring Group · UK enquiries','nwttutoring.com','contact-tutoring-company-in-uk.html']
];
const placements=['signup','progress','report','parents','guide'];
const message='Hi North Wales Tutoring, I found you through KickMaths. Could you let me know about online maths tuition, prices and available times?';
export function tuition(placement){
 if(!placements.includes(placement))return '';
 const links=providers.map(([id,name,domain,path='contact.html'])=>{
  const url='https://'+domain+'/'+path+'?utm_source=kickmaths&amp;utm_medium=referral&amp;utm_campaign=parent_tuition&amp;utm_content='+placement;
  return `<a href="${url}" rel="sponsored noopener noreferrer" target="_blank" data-tutor="${id}" data-placement="${placement}">${name}<span aria-hidden="true">↗</span></a>`;
 }).join('');
 const signup=placement==='signup',guide=placement==='guide';
 const choices=`<p>Choose a team to ask about online one-to-one maths lessons, fees and availability. Each link opens an enquiry page in a new tab.</p><div class="tuition-links">${links}</div>
 <small>Paid tuition is optional. We don’t send your player profile, answers or report to these sites.</small>`;
 return `<aside class="tuition" aria-label="Tutoring advertisement for parents"><span class="tuition-label">Advertisement · For parents and carers</span>
 ${signup?'':`<h2>${guide?'Enquire about a primary maths tutor':'Would a one-to-one lesson help?'}</h2><p>${guide?'Our tutoring teams can help with a particular topic or regular weekly practice.':'If your child gets stuck on the same step, a tutor can watch their method, explain it another way and give them a similar question to try independently.'}</p>`}
 <a class="tuition-wa" href="https://wa.me/447480231362?text=${encodeURIComponent(message)}" rel="sponsored noopener noreferrer" target="_blank" data-whatsapp data-placement="${placement}"><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 17a10 10 0 1 1 4 4l-6 1 2-5Z"/><path fill="currentColor" stroke="none" d="M7 6h2l1.5 3-1.4 1.6a10 10 0 0 0 4.4 4.3l1.6-1.5 3 1.5c.5 1.9-1.4 3.3-3 3-4.4-.7-8.4-4.7-9.1-9C5.9 7.7 6.4 6.7 7 6Z"/></svg>WhatsApp North Wales Tutoring</a>
 <small>Ask about fees and times. You can edit the message before sending.</small>
 ${guide?choices:`<details><summary>Visit a tutoring website by area</summary>${choices}</details>`}
 </aside>`;
}
export function tutorEvent(target){
 const a=target?.closest?.('a[data-tutor],a[data-whatsapp]');
 if(a?.hasAttribute('data-whatsapp')&&placements.includes(a.dataset.placement))return {provider:'north_wales',placement:a.dataset.placement,whatsapp:true};
 return a&&providers.some(([key])=>key===a.dataset.tutor)&&placements.includes(a.dataset.placement)
  ?{provider:a.dataset.tutor,placement:a.dataset.placement}:null;
}
