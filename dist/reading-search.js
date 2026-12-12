// Progressive lookup for the static reading edition. Every result still points
// to the original article, so source links and no-JavaScript reading stay intact.
const normalize=value=>String(value||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export function searchReading(entries,query,kind='all'){
 const words=normalize(query).split(' ').filter(Boolean),phrase=words.join(' ');
 if(!words.length)return kind==='all'?[]:entries.filter(entry=>entry.kind===kind);
 return entries.filter(entry=>(kind==='all'||entry.kind===kind)&&words.every(word=>entry.search.includes(word)))
  .map(entry=>({entry,score:(normalize(entry.id)===phrase||entry.aliases?.includes(phrase)?200:0)+(entry.titleKey===phrase?100:0)+(entry.titleKey.startsWith(phrase)?40:0)+(entry.titleKey.includes(phrase)?20:0)}))
  .sort((a,b)=>b.score-a.score||a.entry.title.localeCompare(b.entry.title)).map(({entry})=>entry);
}

export function mountReadingSearch(doc= document,win= window){
 const panel=doc.getElementById('reading-search');if(!panel)return;
 const input=doc.getElementById('reading-query'),kind=doc.getElementById('reading-kind'),results=doc.getElementById('reading-results'),status=doc.getElementById('reading-status'),more=doc.getElementById('reading-more'),clear=doc.getElementById('reading-clear');
 const entries=[...doc.querySelectorAll('article[data-reading-kind]')].map(article=>({id:article.id,kind:article.dataset.readingKind,title:article.dataset.readingTitle,aliases:article.dataset.readingKind==='source'?[...article.querySelectorAll('section[id]')].map(s=>normalize(s.id)):[],section:article.dataset.readingSection,titleKey:normalize(article.dataset.readingTitle),search:normalize([article.id,article.dataset.readingSection,article.dataset.readingTitle,article.textContent].join(' '))}));
 const labels={concept:'Component / function',guide:'System guide',source:'Public source',process:'Process map',architecture:'Technology & control',case:'Case reading'};
 let limit=12,matches=[];
 function render(reset=true){
  if(reset)limit=12;
  matches=searchReading(entries,input.value,kind.value);
  clear.hidden=!input.value&&kind.value==='all';
  results.innerHTML=matches.slice(0,limit).map(entry=>`<li><a href="#${escape(entry.id)}"><span class="reading-result-kind">${labels[entry.kind]}</span><strong>${escape(entry.title)}</strong><small>${escape(entry.section)}</small><span class="reading-result-arrow" aria-hidden="true">→</span></a></li>`).join('');
  more.hidden=matches.length<=limit;
  if(!input.value.trim()&&kind.value==='all')status.textContent='Enter a topic or publisher, or choose a category to browse.';
  else if(!matches.length)status.textContent='No matches. Try a shorter term or choose all entries.';
  else status.textContent=`${matches.length} ${matches.length===1?'entry':'entries'} found${matches.length>limit?`, showing ${limit}`:''}.`;
 }
 function reveal(){
  let id;try{id=decodeURIComponent(win.location.hash.slice(1));}catch{return;}
  const target=doc.getElementById(id);if(!target)return;
  const menu=doc.getElementById('contents');
  const section=target.closest('#start > section');
  for(const link of menu.querySelectorAll('a')){
    if(section&&link.hash==='#'+section.id)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  const article=target.closest('article');if(!article)return;
  if(article.dataset.readingKind==='concept')article.querySelector('details').open=true;
  target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});
 }
 input.addEventListener('input',()=>render());
 kind.addEventListener('change',()=>render());
 more.addEventListener('click',()=>{const previousCount=results.querySelectorAll('a').length;limit+=12;render(false);results.querySelectorAll('a')[previousCount]?.focus();});
 clear.addEventListener('click',()=>{input.value='';kind.value='all';render();input.focus();});
 // Clicking an already-current fragment does not emit hashchange.
 const find=doc.getElementById('find-reading');
 if(find)find.hidden=false;
 doc.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(link&&link.hash===win.location.hash)reveal();
 });
 win.addEventListener('hashchange',reveal);
 panel.hidden=false;render();reveal();
}

if(typeof document!=='undefined')mountReadingSearch();
