import {VIEWS} from './model.js';
import {TOURS} from './tours.js';
import {READING_GUIDES} from './reading-guides.js';
import {ANATOMY_LEARNING_STUDIES,APPLIED_LEARNING_LABS,learningGuideState} from './learning-guides.js';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// A thin adapter: the app owns every scene mutation and existing study route.
// Exported separately so contracts can verify dispatch without a renderer.
export function dispatchLearningAction(action,handlers={}){
 if(!action||!['play','seek','inspect','variant','technology','experiment','study','lab','paths','tour','reading','next'].includes(action.kind))return false;
 if(action.kind==='seek'&&(!Number.isFinite(action.phase)||action.phase<0||action.phase>1))return false;
 if(action.disabled||typeof handlers[action.kind]!=='function')return false;
 handlers[action.kind](action);return true;
}

export function createLearningGuide(host,handlers={}){
 let current=null,key='',lastDisplay='';
 const $=selector=>host.querySelector(selector);
 const resources=model=>[
  ...model.studyIds.map(id=>({kind:'study',id,label:ANATOMY_LEARNING_STUDIES.find(s=>s.id===id)?.title})),
  ...model.labIds.map(id=>({kind:'lab',id,label:APPLIED_LEARNING_LABS.find(l=>l.id===id)?.title})),
  ...(['communications-scada','communications-network','dependencies','occ-workplace','occ-equipment','ventilation-unit'].includes(model.view)?[{kind:'paths',id:model.view,label:model.view==='communications-scada'?'Compare current, delayed and mismatched records':'Trace dependencies and missing evidence'}]:[]),
  ...model.tourIds.map(id=>({kind:'tour',id,label:TOURS.find(t=>t.id===id)?.label})),
  ...(model.reading?[{kind:'reading',id:model.reading,label:READING_GUIDES.find(g=>g.id===model.reading)?.title}]:[]),
 ].filter(r=>r.label);
 function update(input){
  current=learningGuideState(input);host.hidden=!current||input.active===false||current.surface!=='scene';if(host.hidden)return;
  const nextKey=[current.view,current.variant,current.component,current.contextKey,current.motion].join('/');
  const display=JSON.stringify([nextKey,current.observationLabel,current.observation,current.play,current.step,current.compare,input.showObservation]);
  if(display===lastDisplay)return;
  lastDisplay=display;
  let restoreFocus=null;
  if(key!==nextKey){
   const active=host.ownerDocument?.activeElement;
   if(active&&host.contains(active)&&active.dataset?.learningAction)restoreFocus=`[data-learning-action="${active.dataset.learningAction}"]`;
   const open=$('details')?.open;key=nextKey;
   host.innerHTML=`<header><p class="eyebrow">What to watch</p><h2>${esc(current.question)}</h2></header><div class="learning-guide-actions" role="group" aria-label="Observe the current model"><button data-learning-action="play"></button><button data-learning-action="seek"></button><button data-learning-action="inspect">${esc(current.inspect.label)}</button><button data-learning-action="variant"></button></div><p class="learning-motion-note" hidden>Reduced motion is enabled. Use the named step to inspect each state.</p><div class="learning-observation" aria-live="polite" aria-atomic="true"><strong data-learning-stage></strong><p data-learning-observation></p></div><p class="learning-boundary">${esc(current.boundary)}</p><footer><details ${open?'open':''}><summary>Related lessons &amp; sources</summary><div class="learning-resource-links">${resources(current).map(r=>`<button data-learning-resource="${r.kind}" data-learning-id="${esc(r.id)}"><span>${r.kind==='lab'?'Change an assumption':r.kind==='study'?'Inspect parts':r.kind==='tour'?'Guided tour':r.kind==='paths'?'Trace evidence':'Read'} · </span>${esc(r.label)} →</button>`).join('')}</div></details><button class="learning-next" data-learning-resource="next" data-learning-id="${current.nextView}">Continue to ${esc(VIEWS[current.nextView].label)} →</button></footer>`;
  }
  for(const kind of ['play','seek','variant']){
   const action=kind==='seek'?current.step:kind==='variant'?current.compare:current.play,button=$(`[data-learning-action="${kind}"]`);
   button.hidden=!action;if(action){button.textContent=action.label;button.disabled=Boolean(action.disabled);if(kind==='play')button.setAttribute('aria-pressed',String(current.playing));}
  }
  $('.learning-motion-note').hidden=!current.play?.disabled;
  $('.learning-observation').hidden=input.showObservation===false;
  $('.learning-observation').setAttribute('aria-live',current.playing?'off':'polite');
  $('[data-learning-stage]').textContent=current.observationLabel;
  $('[data-learning-observation]').textContent=current.observation;
  if(restoreFocus){const control=$(restoreFocus);if(control&&!control.hidden&&!control.disabled)control.focus({preventScroll:true});}
 }
 host.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button||!host.contains(button)||!current)return;
  event.stopPropagation();
  const kind=button.dataset.learningAction;
  const action=kind==='seek'?current.step:kind==='variant'?current.compare:kind?current[kind]:{kind:button.dataset.learningResource,id:button.dataset.learningId};
  dispatchLearningAction(action,handlers);
 });
 return {update,getState:()=>current};
}
