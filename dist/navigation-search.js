import {experiments,paths} from './lab-data.js';
import {PLACES} from './facility-directory.js';
import {CONTROL_DOMAINS} from './control-interfaces-data.js';
import {PROCESS_REDIRECTS,processFor} from './process-ui.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalized=text=>String(text||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function buildNavigationIndex({views,concepts,tours,processes,domains,roles=[],guides=[]}){
 const result=[];
 for(const [id,v]of Object.entries(views)){
   if(PROCESS_REDIRECTS[id]||id==='station-networks')continue;
   const subtitle=domains.find(d=>d.views.includes(id))?.label||'Railway';
   result.push({kind:'view',id,title:v.label,subtitle,search:[id,v.label,v.title,v.note,...(v.searchTerms||[])].join(' ')});
   for(const variant of v.variants||[]){
     if(v.variants.length<2||variant.presentation==='process'||processFor(id,variant.component,variant.id))continue;
     result.push({kind:'case',id,variant:variant.id,title:variant.label,subtitle:v.label+' · '+subtitle,search:[v.label,variant.label,variant.id,variant.title].join(' ')});
   }
 }
 for(const c of concepts)result.push({kind:'component',id:c.id,title:c.label,subtitle:'Component or function',search:[c.label,c.id,c.summary,c.field?.observe,c.field?.limit].join(' ')});
 for(const [id,p]of Object.entries(processes))result.push({kind:'process',id,title:p.title,subtitle:'People, decisions and evidence',search:[id,p.title,p.summary,p.question].join(' ')});
 for(const [index,t]of tours.entries())result.push({kind:'tour',id:String(index),title:t.label,subtitle:'Guided tour',search:[t.label,t.question,t.title,'guided tour',...(t.searchTerms||[])].join(' ')});
 for(const r of roles)result.push({kind:'role',id:r.id,title:r.label,subtitle:'People and responsibilities',search:[r.label,r.id,r.summary,...(r.responsibilities||[])].join(' ')});
 for(const g of guides)result.push({kind:'guide',id:g.id,title:g.title,subtitle:'Reading guide',search:[g.title,g.id,g.summary].join(' ')});
 for(const d of CONTROL_DOMAINS)result.push({kind:'interface',id:d.id,title:d.label,subtitle:'Control responsibilities and optional interfaces',search:[d.label,d.short,d.local,d.supervisor,d.role,...d.monitor,...d.components].join(' ')});
 for(const lab of experiments)result.push({kind:'experiment',id:lab.id,title:lab.title,subtitle:paths[lab.chain].name+' · Experiment',search:['experiment experiments lab',lab.title,lab.id,lab.control,lab.output,paths[lab.chain].name].join(' ')});
 for(const [id,name] of PLACES){
   const aliases={backup:'alternate fallback control room handover',control:'OCC operations control centre desks wall',station:'underground elevated at grade interchange fare gates',power:'traction power substation',telecom:'telecommunications fibre',drainage:'wash water drainage',workshop:'maintenance bogie crane',plant:'electrical mechanical HVAC'};
   result.push({kind:'facility',id,title:name,subtitle:'Facility · six levels of exploration',search:[id,name,'facility facilities building journey scenario',aliases[id]].join(' ')});
 }
 return result.map(e=>({...e,normalized:normalized(e.search),normalizedTitle:normalized(e.title)}));
}
export function searchNavigation(index,query,limit=24){
 const q=normalized(query),tokens=q.split(' ').filter(Boolean);if(!tokens.length)return[];
 return index.filter(e=>tokens.every(token=>e.normalized.includes(token))).map(e=>({e,score:(e.normalizedTitle===q?100:0)+(e.normalizedTitle.startsWith(q)?40:0)+(e.normalizedTitle.includes(q)?20:0)+(e.kind==='interface'?12:e.kind==='process'?5:0)})).sort((a,b)=>b.score-a.score||a.e.title.localeCompare(b.e.title)).slice(0,limit).map(x=>x.e);
}
export function createNavigationSearch(dialog,{index,onNavigate}){
 const input=dialog.querySelector('input'),results=dialog.querySelector('[data-navigation-results]');
 const labels={experiment:'Experiment',facility:'Facility',interface:'Interface',view:'View',component:'Part / function',tour:'Tour',role:'Role',guide:'Guide',case:'Case',process:'Process'};
 const pageSize=24;
 let matches=[],shown=0;
 function more(){
   const start=shown;
   shown=Math.min(matches.length,start+pageSize);
   results.querySelector('[data-show-more]')?.remove();
   const buttons=matches.slice(start,shown).map((e,i)=>
     `<button data-navigation-result="${start+i}"><span class="search-kind">${labels[e.kind]}</span><span><strong>${esc(e.title)}</strong><small>${esc(e.subtitle)}</small></span></button>`).join('');
   results.insertAdjacentHTML('beforeend',buttons+(matches.length>shown?`<button data-show-more>Show more (${matches.length-shown} remaining)</button>`:''));
   if(start)results.querySelector(`[data-navigation-result="${start}"]`)?.focus();
 }
 function render(){
   shown=0;
   matches=searchNavigation(index,input.value,index.length);
   results.innerHTML=!input.value.trim()?'<p>Find equipment, cases, interfaces, processes, roles, guides or tours. Try “SCADA”, “ventilation”, “bearing” or “handover”.</p>':
     !matches.length?'<p role="status">No match. Try a system, function or part such as “BAS”, “door”, “bearing” or “handover”.</p>':
     `<p class="search-count" role="status">${matches.length} ${matches.length===1?'match':'matches'}</p>`;
   if(matches.length)more();
 }
 function choose(i){const item=matches[i];if(!item)return;dialog.close();onNavigate(item);}
 input.addEventListener('input',render);
 input.addEventListener('keydown',event=>{if(event.isComposing)return;if(event.key==='ArrowDown'){event.preventDefault();results.querySelector('button')?.focus();}if(event.key==='Enter'&&matches.length){event.preventDefault();choose(0);}});
 dialog.addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return;event.stopPropagation();if(b.dataset.navigationResult!==undefined)choose(Number(b.dataset.navigationResult));else if(b.hasAttribute('data-show-more'))more();else if(b.hasAttribute('data-navigation-close'))dialog.close();});
 results.addEventListener('keydown',event=>{const buttons=[...results.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();const next=i+(event.key==='ArrowDown'?1:-1);if(next<0)input.focus();else buttons[Math.min(buttons.length-1,next)]?.focus();}});
 return {open(query=''){input.value=query;render();dialog.showModal();input.focus();}};
}
