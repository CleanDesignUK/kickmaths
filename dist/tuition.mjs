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
 ${guide?choices:`<details><summary>${signup?'Looking for an online maths tutor?':'Find a maths tutor by area'}</summary>${choices}</details>`}
 </aside>`;
}
export function tutorEvent(target){
 const a=target?.closest?.('a[data-tutor]');
 return a&&providers.some(([key])=>key===a.dataset.tutor)&&placements.includes(a.dataset.placement)
  ?{provider:a.dataset.tutor,placement:a.dataset.placement}:null;
}
