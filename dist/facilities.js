import {labLinks,reminder,fromExperiment} from './lab-context.js';
import {casePlace,safeOrigin} from './case-route.js';
import {figure} from './case-figures.js';
import {studyById} from './study-data.js';
import {CASES,caseFor} from './worked-cases.js';
import {taskFor} from './facility-exercises.js';
import {studyPanel} from './study-panel.js';
import {CONCEPTS,SOURCES} from './catalog.js';
import {readingPicksFor,readingPicksMarkup} from './reading-guides.js';
import {accessNote} from './source-access.js';
const topics=new Map(CONCEPTS.map(c=>[c.id,c])),readings=new Map(SOURCES.map(s=>[s.id,s]));
import {FACILITIES,byId} from './facility-catalog.js';
import {DIRECTORY,PLACES,NEXT} from './facility-directory.js';
import {LEVELS,CONDITIONS,journeyLinks,isShown,snapTime,makeModel} from './facility-model.js';
import {createStage} from './facility-viewer.js';

const $=selector=>document.querySelector(selector);
const esc=value=>String(value??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const pressed=b=>'aria-pressed="'+Boolean(b)+'"';
const current=b=>b?'aria-current="step"':'';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const query=new URLSearchParams(location.search);
const drawing=query.get('draw')==='illustrated';
const stage=createStage($('#stage'),id=>select(id),drawing);
const variants=f=>f.variants?.length?f.variants:[{id:'default',label:'Standard'}];
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="1.7"><path d="'+d+'"/></svg>';
const focusNode=el=>el?.focus({preventScroll:true});
const clamp=(n,max)=>Math.min(max,Math.max(0,n||0));
const titleOf=id=>PLACES.find(p=>p[0]===id)?.[1]||byId.get(id)?.title;
const deep=(see,label)=>see?'<a href="./index.html'+esc(see)+'">'+esc(label||'Explore this equipment')+' ↗</a>':'';
let pinsChoice,manual='';
const dot=link=>'<i aria-hidden="true" style="--line:#'+Number(link.color).toString(16).padStart(6,'0')+'"></i>';
let f,model,paths,level,variant,scenario,selected='',t=0,moment=-1,playing=false,loop=0,lastTime=0;
function hash(id=f.id,l=level,v=variant,c=scenario,time=t,part=selected){
  return '#'+[id,l+1,v,c,Math.round(time*1000),part].join('/').replace(/\/$/,'');
}
function save(){if(f){
  if(location.hash!==hash())history.replaceState(null,'',hash());
  if(level>=4)for(const a of document.querySelectorAll('#levels [data-level="4"],#levels [data-level="5"]'))a.href=hash(f.id,Number(a.dataset.level),variant,scenario,t,'');updateReturnLinks();}}
function route(h){if(h!==location.hash)location.hash=h;}
function menu(filter=''){
  const words=filter.toLowerCase().trim().split(/\s+/);
  $('#places').innerHTML=DIRECTORY.map(([title,list])=>{
    const rows=list.filter(([id,name])=>{
      const facility=byId.get(id);
      if(!facility)return false;
      const search=[name,facility.title,facility.subtitle,...facility.levels.map(s=>s.title),...variants(facility).map(v=>v.label)].join(' ').toLowerCase();
      return words.every(w=>search.includes(w));
    });
    return !rows.length?'':'<h3>'+title+'</h3>'+rows.map(([id,name,d])=>'<a href="#'+id+'" '+(f?.id===id?'aria-current="page"':'')+'>'+icon(d)+name+'</a>').join('');
  }).join('')||'<p class="note">No matching facility. Try a room or a system.</p>';
}
$('#place').innerHTML=DIRECTORY.map(([title,list])=>'<optgroup label="'+title+'">'+list.map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</optgroup>').join('');
$('#place').onchange=e=>route('#'+e.target.value);
$('#search').oninput=e=>menu(e.target.value);
$('#search').onkeydown=e=>{if(e.key==='Enter')$('#places a')?.click();};
function showObservation(){
  const trial=CASES.find(c=>c.id===query.get('trial'));
  const host=$('#case-observation');
  host.hidden=true;
  if(!trial){
    const origin=fromExperiment(query);
    if(origin&&origin.lab.site===f.id&&origin.lab.item===selected){
      if(host.dataset.view!=='lab'){host.dataset.view='lab';host.innerHTML=reminder(query);}
      host.hidden=false;
    }
    return;
  }
  const a=casePlace(trial,query.get('value'));
  if(f.id!==a.site)return;
  const same=hash().slice(1)===a.route;
  const r=trial.result(a.n);
  const params=new URLSearchParams({trial:trial.id,value:a.n});
  const via=safeOrigin(query.get('via'));
  if(via)params.set('via',via);
  if(host.dataset.view!==trial.id+same){
    host.dataset.view=trial.id+same;
    host.innerHTML='<div class="eyebrow">'+(same?'Your observation':'Separate comparison')+'</div><h3>'+esc(trial.title)+'</h3>'+
      (same?figure(trial,a.n)+'<strong>'+esc(r.value)+'</strong><p>'+esc(r.summary)+'</p><p>'+esc(a.note)+'</p>':
      '<p>You moved away from the case. This scene uses its own conditions.</p><a href="#'+a.route+'">Restore the case view →</a>')+
      '<a href="./cases.html?'+esc(params.toString())+'#'+trial.id+'">Return to your input →</a>';
  }
  host.hidden=false;
}
const section=$('#section-controls'),isolate=$('#isolate'),depth=$('#section-depth');
function sectionView(alone,value){
  depth.value=value;
  $('#section-value').value=value+'%';
  isolate.setAttribute('aria-pressed',String(alone));
  stage.inspect(alone,Number(value)/100);
}
isolate.onclick=()=>sectionView(isolate.getAttribute('aria-pressed')!=='true',0);
depth.oninput=()=>sectionView(true,depth.value);

function anatomyContext(entry){
  const info=f.levels[3];
  section.hidden=!entry;
  const other=entry&&selected!==info.focus;
  sectionView(Boolean(other),0);
  const task=entry&&taskFor(f.id,selected,variant);
  const related=task&&model.items.get(task.peer);
  const study=task&&studyById.get(task.concept);
  $('#context').innerHTML='<p class="eyebrow">Anatomy · 4 / 6</p><h2>'+esc(other?entry.label:info.title)+'</h2>'+
    (other?'<p>'+esc(study.why)+'</p>':'<p>'+esc(info.text)+'</p>'+deep(info.see,info.seeLabel))+
    (study?'<p class="part-chain">'+study.path.map(esc).join(' → ')+'</p><p>Compare with '+esc(related.label)+'. '+esc(task.question)+'</p>':'')+
    (other?'<button class="anatomy-reset" data-item="'+info.focus+'">View '+esc(model.items.get(info.focus).label)+'</button>':'');
}
function updateReturnLinks(){
  const here=hash().slice(1),via=encodeURIComponent(here);
  const a=$('#continue .case-study-link');
  const trial=caseFor(f.id);
  if(a&&trial)a.href='./cases.html?via='+via+'#'+trial.id;
  const entry=$('#inspect [data-reading-topic]');
  if(entry){
    const ref=new URLSearchParams(query);
    ref.delete('draw');
    ref.set('via',here);ref.set('topic',entry.dataset.readingTopic);
    entry.href='./reading.html?'+ref+'#concept-'+entry.dataset.readingTopic;
  }
  const mode=new URLSearchParams(query);
  mode.set('draw',stage.gpu?'illustrated':'studio');
  $('#mode').href='?'+mode+hash();
  showObservation();
}

function activity(entry){
  const task=taskFor(f.id,entry.id,variant);
  if(!task)return '';
  const {concept,time,peer,question,answer}=task;
  const topic=topics.get(concept);
  const position=time/1000;
  const buttons=CONDITIONS.map((label,i)=>{
    const here=level===5&&scenario===i&&Math.abs(t-position)<.00051;
    return '<a data-task="'+i+'" href="'+hash(f.id,5,variant,i,position,entry.id)+'" '+(here?'aria-current="step"':'')+'>'+label+'</a>';
  }).join('');
  return `<section class="item-task" data-exercise="${entry.id}">
    ${labLinks(f.id,entry.id)}
    <h4>Compare in the model</h4>
    <p>${esc(question)}</p>
    <p class="caption">Watch ${esc(entry.label)} alongside ${esc(model.items.get(peer).label)} at ${Number((time/10).toFixed(1))}%.</p>
    <div class="task-links">${buttons}</div>
    <details><summary>Explain the comparison</summary><p>${esc(answer)}</p><button data-item="${peer}">Inspect ${esc(model.items.get(peer).label)}</button></details>
    <details class="item-deeper"><summary>Related principle · ${esc(topic.label)}</summary>
    <p>${esc(topic.summary)}</p>${studyPanel(concept,{inFacility:true})}
    ${readingPicksMarkup(readingPicksFor(concept),readings,esc)}
    <a data-reading-topic="${concept}" href="./reading.html#concept-${concept}">Open the full entry →</a></details>
  </section>`;
}
function inspector(){
  const entry=model.items.get(selected);
  for(const b of document.querySelectorAll('#equipment button'))b.setAttribute('aria-pressed',String(b.dataset.item===selected));
  if(level===3)anatomyContext(entry);
  stage.highlight(selected);
  $('#subject').hidden=!entry;
  $('#subject').textContent=entry?([...model.items.keys()].indexOf(selected)+1)+' · '+entry.label:'';
  for(const a of document.querySelectorAll('#levels a')){
    const i=Number(a.dataset.level);
    a.href=hash(f.id,i,variant,scenario,level>=4&&i>=4?t:0,i<4?manual:'');
    if(i===level+1&&level<3)$('#continue .action').href=a.href;
  }
  $('#inspect').innerHTML=entry?'<h3><span class="number">'+([...model.items.keys()].indexOf(selected)+1)+'</span>'+esc(entry.label)+'</h3><p>'+esc(entry.description)+'</p><button id="zoom-item">Look closer</button><button id="clear-item">Clear</button>'+activity(entry):'';
}
function select(id){
  if(!model.items.has(id))return;
  stop();manual=selected=id;inspector();save();
  if(level===3)$('#stage').scrollIntoView({block:'nearest'});
  else if(document.body.classList.contains('big'))stage.highlight(id,true);
  else if(innerWidth<=900||$('#stage').getBoundingClientRect().bottom<50)$('#inspect').scrollIntoView({block:'nearest'});
}
function changeStep(i){
  const row=(f.scenarios[scenario].steps||f.steps)[i];
  moment=i;
  $('#moment').innerHTML='<p class="eyebrow">Step '+(i+1)+' of '+f.steps.length+'</p><h3>'+esc(row.title)+'</h3><p>'+esc(row.text)+'</p><details><summary>What does this show?</summary><p>'+esc(row.result)+'</p></details>';
  for(const b of document.querySelectorAll('.stops button')){
    if(Number(b.dataset.step)===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  }
  const next=row.focus;
  manual='';
  if(model.items.has(next)){selected=next;inspector();}
  $('#prev').disabled=i===0&&t===0;$('#next').disabled=i===f.steps.length-1&&t===1;
}
function sample(time){
  t=snapTime(clamp(time,1),f.steps.length);
  model.seek(t);stage.invalidate();
  if(level<4)return;
  const n=f.steps.length,i=Math.min(n-1,Math.floor(t*(n-1)+.00051));
  if(moment!==i)changeStep(i);
  $('#prev').disabled=t<=0;$('#next').disabled=t>=1;
  $('#phase').value=Math.round(t*1000);$('#phase').setAttribute('aria-valuetext',(f.scenarios[scenario].steps||f.steps)[i].title+' · '+Math.round(t*100)+'%');
  $('#position').value=Math.round(t*100)+'%';
  if(!$('#case-observation').hidden)showObservation();
  const chosen=$('#inspect [data-task][aria-current]');
  if(chosen&&chosen.hash!==hash())chosen.removeAttribute('aria-current');
  const live=[];
  for(const [j,b] of Array.from(document.querySelectorAll('#links [data-link]')).entries()){
    const link=model.links[j],active=isShown(link.marker);
    if(active)live.push(link);
    if(b.dataset.live!==String(active))b.dataset.live=String(active);
  }
  const title=(f.scenarios[scenario].steps||f.steps)[i].title;
  const caption='<strong>'+esc(title)+'</strong>'+live.map(link=>'<span>'+dot(link)+esc(link.label)+'</span>').join('');
  const signal=$('#signal');
  if(signal.dataset.last!==caption){signal.innerHTML=caption;signal.dataset.last=caption;}
}
function setPlay(){
  $('#play').textContent=playing?'Pause':t>=1?'Replay':'Play';
  $('#play').setAttribute('aria-pressed',String(playing));
  $('#play').hidden=reduced.matches;$('#reduced').hidden=!reduced.matches;
}
function stop(){
  cancelAnimationFrame(loop);playing=false;lastTime=0;setPlay();
}
function tick(now){
  if(!playing)return;
  const dt=lastTime?Math.min(160,now-lastTime):0;lastTime=now;
  sample(t+dt/(Math.max(4,f.steps.length-1)*3200));
  if(t>=1){stop();save();return;}
  loop=requestAnimationFrame(tick);
}
function seek(time){stop();sample(time);setPlay();save();}
$('#play').onclick=()=>{
  if(playing){stop();save();return;}
  if(reduced.matches)return;
  if(t===1)sample(0);
  playing=true;setPlay();loop=requestAnimationFrame(tick);
};
$('#phase').oninput=e=>seek(Number(e.target.value)/1000);
$('#prev').onclick=()=>seek((Math.ceil(t*(f.steps.length-1)-.001)-1)/(f.steps.length-1));
$('#next').onclick=()=>seek((Math.floor(t*(f.steps.length-1)+.001)+1)/(f.steps.length-1));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();save();}});
reduced.addEventListener('change',()=>{stop();save();});
function render(){
  stop();
  const [id,l,v,c,time,part]=location.hash.slice(1).split('/');
  f=byId.get(id)||FACILITIES[0];level=clamp(parseInt(l,10)-1,5);
  const arrangements=variants(f);
  variant=arrangements.find(x=>x.id===v)?.id||arrangements[0].id;
  scenario=clamp(parseInt(c,10),2);
  if(!part||part!==manual)manual='';
  selected='';moment=-1;
  const levelInfo=f.levels[level],sc=f.scenarios[scenario];
  $('#title').textContent=f.title;$('#subtitle').textContent=f.subtitle;
  document.title=f.title+' · '+LEVELS[level]+' · Railway Anatomy';
  $('#place').value=f.id;$('#search').value='';menu();
  $('#variants').hidden=arrangements.length<2;
  $('#variants').innerHTML=arrangements.map(a=>'<button data-variant="'+a.id+'" '+pressed(a.id===variant)+'>'+esc(a.label)+'</button>').join('');
  $('#levels').innerHTML=LEVELS.map((label,i)=>'<a data-level="'+i+'" href="'+hash(f.id,i,variant,scenario,0,'')+'" '+current(i===level)+'><b>'+(i+1)+'</b>'+label+'</a>').join('');
  $('#cases').hidden=level<4&&scenario===0;
  $('#cases').innerHTML='<strong>Compare conditions</strong>'+CONDITIONS.map((s,i)=>'<button data-case="'+i+'" '+pressed(scenario===i)+'>'+s+'</button>').join('');
  $('#context').innerHTML='<p class="eyebrow">'+LEVELS[level]+' · '+(level+1)+' / 6</p><h2>'+esc(levelInfo.title)+'</h2><p>'+esc(levelInfo.text)+'</p>'+
    (level===5||scenario?'<div class="case-text"><h3>'+esc(sc.title)+'</h3><p>'+esc(sc.text)+'</p><details><summary>Evidence and limits</summary><p>'+esc(sc.evidence)+'</p></details></div>':'')+
    deep(levelInfo.see,levelInfo.seeLabel);
  $('#moment').replaceChildren();
  $('#continue').innerHTML=(level<5?'<a class="action" href="'+hash(f.id,level+1,variant,scenario,0,'')+'">Next · '+LEVELS[level+1]+' →</a>':'<a class="action" href="'+hash(f.id,0,variant,0,0,'')+'">Return to site</a>')+
    (level<4?'<a href="'+hash(f.id,4,variant,0,0,'')+'">Follow the journey</a>':'');
  const exercise=caseFor(f.id);
  if(exercise)$('#continue').insertAdjacentHTML('beforeend','<a class="case-study-link" href="./cases.html#'+exercise.id+'">Worked case · '+esc(exercise.title)+' →</a>');
  $('#player').hidden=level<4;
  $('.stops').innerHTML=(sc.steps||f.steps).map((s,i)=>'<button data-step="'+i+'">'+(i+1)+' · '+esc(s.title)+'</button>').join('');
  $('#connections').innerHTML=NEXT[f.id].map(next=>'<a href="#'+next+'">'+esc(titleOf(next))+' →</a>').join('')+
    (['workshop','stores','drainage'].includes(f.id)?'<a href="./index.html?trip=depot.0.0#explore/depot/depot-yard/depot-reception/reception">Trace the depot roads ↗</a><a href="./index.html#processes/maintenance-release/need">Work record to allocation ↗</a>':'')+
    (['control','backup'].includes(f.id)?'<a href="./index.html#processes/incident-coordination/report">Incident coordination ↗</a>':'')+
    (f.id==='station'?'<a href="./index.html?trip=access.0.0#explore/station/accessible-journey/access-entrance/available">Lift outage study ↗</a>':'');
  $('#references').open=false;
  $('#references ul').innerHTML=f.sources.map((s,i)=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+' ↗</a> · '+esc(s.scope)+accessNote('facility/'+f.id+'/'+i)+'</li>').join('');
  model=makeModel(f,{level,variant,scenario});
  paths=level<4?journeyLinks(f,variant,scenario):model.links;
  section.hidden=true;
  stage.load(model,level===3);
  setPins(pinsChoice??(level<3&&innerWidth>700));
  $('#equipment').innerHTML=Array.from(model.items.values(),(a,i)=>'<button data-item="'+esc(a.id)+'"><span class="number">'+(i+1)+'</span>'+esc(a.label)+'</button>').join('');
  $('#connection-note').textContent=level>=4?'Select a path to inspect its destination.':'Select a connection to open the journey where it occurs.';
  $('#links').innerHTML=paths.map((link,i)=>'<button data-link="'+i+'">'+esc(model.items.get(link.from)?.label)+' → '+esc(model.items.get(link.to)?.label)+' <small>'+dot(link)+esc(link.label)+'</small></button>').join('')||'<a href="'+hash(f.id,4,variant,scenario,0,'')+'">Open journey →</a>';
  selected=model.items.has(levelInfo.focus)?levelInfo.focus:'';
  sample(level>=4?parseInt(time,10)/1000:0);
  if(model.items.has(part))selected=part;
  if(part&&model.items.has(part))manual=selected;
  inspector();setPlay();save();
  $('#mode').textContent=stage.gpu?'Illustrated':'Try Studio';
  $('#fault').hidden=true;
}
function enter(){
  const active=document.activeElement,fromTask=active?.dataset?.task,wasPlace=active?.closest('#places');
  const key=['case','variant','level'].find(k=>active?.dataset?.[k]!=null);
  const value=active?.dataset?.[key];
  try{
    render();
    if(wasPlace)focusNode($('#places [aria-current]'));
    if(key)focusNode(document.querySelector('[data-'+key+'="'+value+'"]'));
    if(fromTask!=null){
      focusNode(document.querySelector('[data-task="'+fromTask+'"]'));
      if(innerWidth<=900)$('#stage').scrollIntoView({block:'start'});
    }else if(key!=='case')window.scrollTo(0,0);
  }catch(err){
    console.error(err);$('#fault').textContent='The model could not be drawn. Try another facility or switch to Illustrated.';$('#fault').hidden=false;
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  const b=button.dataset;
  if(b.variant)route(hash(f.id,level,b.variant,scenario,t,selected));
  if(b.case!=null)route(hash(f.id,level,variant,Number(b.case),t,manual));
  if(b.camera)stage.reset(b.camera);
  if(b.item)select(b.item);
  if(b.step!=null)seek(Number(b.step)/(f.steps.length-1));
  if(b.link!=null){
    const link=paths[Number(b.link)],middle=(link.range[0]+link.range[1])/2;
    if(level<4)route(hash(f.id,4,variant,scenario,middle,link.to));
    else{seek(middle);select(link.to);}
  }
  if(button.id==='zoom-item'){stage.highlight(selected,true);$('#stage').scrollIntoView({block:'nearest'});}
  if(button.id==='clear-item'){manual=selected='';inspector();stage.reset();save();}
});
$('#out').onclick=()=>stage.zoom(.8);$('#in').onclick=()=>stage.zoom(1.25);
function setPins(on){stage.usePins(on);$('#pins').setAttribute('aria-pressed',String(on));}
$('#pins').onclick=e=>{pinsChoice=e.currentTarget.getAttribute('aria-pressed')!=='true';setPins(pinsChoice);};
function expand(){
  const big=document.body.classList.toggle('big');
  $('#expand').setAttribute('aria-pressed',String(big));$('#expand').textContent=big?'Restore':'Enlarge';
  for(const selector of ['header','aside','.heading','#levels','#cases','#guide','.lower','#more','#references','#place'])$(selector).inert=big;
}
$('#expand').onclick=expand;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('big')){expand();$('#expand').focus();}});
window.addEventListener('hashchange',enter);
enter();
