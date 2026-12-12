import {studyFigure} from './journey-figures.js';
import {JOURNEYS,tripAt,tripKey,stepConfiguration} from './journeys.js';

// Scalable illustrations for the studies. All motion is optional.
const artwork={
  depot:`<path d="M5 39H232M5 45H232M58 39Q68 39 78 26T100 13H232M58 45Q68 45 78 32T100 19H232M80 45Q91 45 101 57T124 69H232M80 39Q91 39 101 51T124 63H232"/>
   <path d="M134 26V6H204V26Z" fill="white"/><path d="M140 26V11H198V26M140 17H198M38 30V54"/>
   <path class="circuit" d="M5 42H58Q68 42 78 29T100 16H232"/>
   <path class="solid" d="M148 62H188V70H148Z"/>`,

  traction:`<path d="M6 54h230M6 62h230M28 71h170v-9M21 54V15h28v39M21 36h28M35 36v18"/>
    <path class="circuit" d="M35 36v12h90v-6M160 53v18H28V55"/>
    <g class="train"><path fill="white" d="M96 44V21q0-6 6-6h68q8 0 11 6l7 14v9Z"/>
    <path class="solid" d="M104 22h12v8h-12Zm19 0h12v8h-12Zm19 0h12v8h-12Zm24 0h12l5 11h-17Z"/>
    <path d="M96 37h92"/><circle cx="112" cy="49" r="5"/><circle cx="172" cy="49" r="5"/></g>`,
  points:`<path d="M6 53h228M6 62h228M83 53c56 0 64-35 119-35h32M83 62c56 0 64-35 119-35h32"/>
    <path stroke-dasharray="2 9" stroke-width="18" opacity=".26" d="M6 58h228"/>
    <path fill="white" d="M53 16h45v19H53Z"/><path d="M60 22h8v7h-8ZM76 21h15M76 28h15M77 35v21M86 35v22"/>
    <path class="circuit" d="M6 57h79c56 0 64-35 119-35h30"/>`,
  access:`<path d="M8 62h85V16h41v46h98M8 55h85m41-25h98M134 24h98M48 55 86 21h7M39 55 85 15h8M158 24V8h69v16"/>
    <g class="lift"><rect x="100" y="24" width="27" height="25" fill="white"/><path d="M113 24v25"/></g>
    <path class="circuit" d="M8 68h105V36h121"/><circle class="solid" cx="191" cy="16" r="3"/>`
};
export function tripCards(esc){
  return JOURNEYS.map((j,i)=>`<button type="button" class="journey-card j-${j.id}" data-trip="${tripKey(j.id)}">
   <svg viewBox="0 0 240 80" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${artwork[j.id]}</svg>
   <span><small>0${i+1} &nbsp; / &nbsp; ${j.stages.length} stages</small><strong>${esc(j.title)}</strong><span>${esc(j.subtitle)}</span></span></button>`).join('');
}
export function renderTrip(state,host,aside,esc){
  const model=tripAt(state.trip);
  host.hidden=aside.hidden=!model;
  if(!model){host.replaceChildren();aside.replaceChildren();return;}
  const {trip,stages,i,code,available,step}=model;
  const target=stepConfiguration(state.trip);
  const same=state.variant===step.variant&&
    (trip.id!=='traction'||state.electrification===target.electrification&&state.technology.propulsion===target.technology.propulsion&&
     (!['system','lim','bogie'].includes(state.view)||state.mode===target.mode)&&
     (state.view!=='system'||state.sink===target.sink))&&
    (trip.id!=='points'||state.technology.control===target.technology.control);
  const key=(index,bits=code)=>tripKey(trip.id,index,bits);
  const controls=!same?'':`<div class="journey-actions">${i?`<button type="button" data-trip="${key(i-1)}">Back</button>`:''}
    ${step.terminal?`<button data-trip="${key(1)}">Review detection</button>`:i===available-1?`<button data-open-trips>Other journeys</button>`:`<button data-trip="${key(i+1)}">Next · ${esc(stages[i+1].tab)} →</button>`}</div>`;
  const markup=`<div class="journey-top"><button data-open-trips>${esc(trip.title)} ▾</button>
    <span>${i+1} / ${stages.length}</span><button data-leave-trip>Exit journey</button></div>
    <nav class="journey-steps" aria-label="Journey stages">${stages.map((s,n)=>`<button data-trip="${key(n)}" ${n===i?'aria-current="step"':''} ${n>=available||(!same&&n>i)?'disabled':''}><span>${n+1}</span>${esc(s.tab)}</button>`).join('')}</nav>
    <button class="journey-question" data-trip-focus>${same?esc(step.question):'Restore the study to continue'} <span aria-hidden="true">↓</span></button>`;
  const stamp=state.trip+same;
  if(host.dataset.key!==stamp||!host.firstChild){
    host.innerHTML=markup;host.dataset.key=stamp;
    const active=host.querySelector('[aria-current=step]');
    active.parentElement.scrollLeft=Math.max(0,active.offsetLeft-active.parentElement.clientWidth/2+active.offsetWidth/2);
  }
  host.classList.toggle('halted',!!step.terminal);
  const copy=`<span class="eyebrow">Follow the connection</span>
    <h2 tabindex="-1">${esc(step.question)}</h2>
    ${step.choices?`<div class="journey-options">${step.choices.map((label,n)=>`<button data-trip="${key(i,(code&~(1<<i))|(n<<i))}" aria-pressed="${Boolean(code&(1<<i))===Boolean(n)&&same}">${esc(label)}</button>`).join('')}</div>`:''}
    ${!same?`<p>You changed the arrangement. Return to the study case to follow its explanation.</p><button class="trip-restore" data-trip="${state.trip}">Restore this case</button>`:
    `${studyFigure(state.trip)}<p>${esc(step.observation)}</p>
    <details ${step.terminal?'open':''}><summary>${step.terminal?'Why this route stops':'What can you conclude?'}</summary><p>${esc(step.conclusion)}</p></details>`}
    ${controls}`;
  if(aside.dataset.key!==stamp||!aside.firstChild){aside.dataset.key=stamp;aside.innerHTML=copy;}
}
