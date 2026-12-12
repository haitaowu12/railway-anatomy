const TAU = Math.PI * 2;
const clamp = value => Math.max(0, Math.min(1, Number(value) || 0));
const clean = value => Math.abs(value) < .00001 ? 0 : value;
export const ELECTRICAL_SOURCES = [
  {id:'EM01',title:'Electromagnetic Field Theory — Chapter 6, ideal transformers',publisher:'MIT OpenCourseWare',url:'https://ocw.mit.edu/courses/res-6-002-electromagnetic-field-theory-a-problem-solving-approach-spring-2008/resources/res6_002_s_08_coursetextbook_pdf/',description:'Open the textbook and find Chapter 6, Figure 6-13 (printed pages 413–416). Compare the ideal transformer with the equivalent circuit that includes losses.',scope:'The animation applies the ideal single-phase transformer relationship with relative values and a 2:1 turns ratio.'},
  {id:'EM02',title:'Three-Phase Diode Bridge Rectifier',publisher:'Plexim',url:'https://docs.plexim.com/plecs-demos/basic-topologies/three-phase-diode-bridge-rectifier/',description:'An original simulation example explaining a three-phase bridge, six output pulses and the effects of load and commutation.',scope:'The example uses an ideal bridge with zero source inductance and continuous conduction to show the six conducting intervals.'},
];

export const ELECTRICAL_STUDIES = {
  'power-transformer': {title:'Changing flux links two winding circuits',sources:['EM01'],animation:{label:'One AC cycle through an ideal transformer',duration:14,steps:[
    {at:0,label:'Flux is changing',description:'At 0° the flux passes through zero at its fastest rate of increase, so the primary voltage peaks. Watch the slope flatten as the flux rises.'},
    {at:.25,label:'Flux reaches a peak',description:'At 90° the flux peaks, so its rate of change is zero. Both voltages cross zero and become negative as flux falls.'},
    {at:.5,label:'Polarity reverses',description:'At 180° the flux falls through zero. Both voltages reach their negative peaks. The secondary voltage is half the primary voltage for the turns ratio shown.'},
    {at:.75,label:'Opposite flux peak',description:'At 270° the flux reaches its negative peak and both winding voltages cross zero. The flux then rises and the voltages become positive.'},
    {at:1,label:'Cycle complete',description:'The waveforms repeat. The illustrated 2:1 turns ratio gives half the primary voltage at the secondary, using matching terminal-polarity conventions.'},
  ]}},
  'power-rectifier': {title:'Six diodes select the instantaneous phase pair',sources:['EM02'],animation:{label:'One three-phase cycle through a diode bridge',duration:18,steps:[
    {at:0,label:'A → C',description:'Just after 0° the highest phase is A and the lowest is C. Trace the highlighted path up from A, through the load and back to C.'},
    {at:1/6,label:'B → C',description:'B takes over the positive bus as it becomes the highest phase. C remains the return phase.'},
    {at:2/6,label:'B → A',description:'A becomes the lowest phase, so the lower conducting diode changes. The output polarity stays the same.'},
    {at:3/6,label:'C → A',description:'C is now the highest phase. Compare the conducting pair with the three AC waveforms.'},
    {at:4/6,label:'C → B',description:'B becomes the return phase. The DC voltage is the difference between the highest and lowest instantaneous phase voltages.'},
    {at:5/6,label:'A → B',description:'A returns to the positive bus. This is the sixth conducting interval in one AC cycle.'},
    {at:1,label:'Six-pulse cycle',description:'The same phase pair is reached again. The output remains positive but has ripple: six pulses for one input cycle in this ideal bridge.'},
  ]}},
};
export const electricalStudy = view => ELECTRICAL_STUDIES[view] || null;
export function electricalState(view, fraction) {
  const p = clamp(fraction), angle = TAU * p;
  if (view === 'power-transformer') return {fraction:p,primary:clean(Math.cos(angle)),flux:clean(Math.sin(angle)),secondary:clean(.5*Math.cos(angle))};
  // At an ideal commutation two phases tie. Rank those phases by their
  // slopes to show the incoming pair without perturbing the sampled voltage.
  const values = ['A','B','C'].map((id,i)=>{
    const theta=angle-i*TAU/3;
    return {id,value:Math.cos(theta),slope:-Math.sin(theta)};
  });
  const ranked=[...values].sort((a,b)=>Math.abs(a.value-b.value)<1e-12?b.slope-a.slope:b.value-a.value);
  const [high,,low]=ranked;
  return {fraction:p,values,high:high.id,low:low.id,dc:(high.value-low.value)/Math.sqrt(3)};
}
export function applyElectricalStudies(views) {
  for(const [id,study] of Object.entries(ELECTRICAL_STUDIES)){
    const view=views[id];view.motion=true;view.animation=study.animation;view.defaultPresentation='connections';
    for(const variant of view.variants||[]){variant.motion=true;variant.animation=study.animation;variant.sources=[...new Set([...variant.sources,...study.sources])];}
  }
}
export function applyElectricalCatalog(sources,concepts) {
  for(const source of ELECTRICAL_SOURCES)if(!sources.some(s=>s.id===source.id))sources.push(source);
  for(const id of ['transformer','transformer-core','transformer-primary-winding','transformer-secondary-winding']){
    const c=concepts.find(c=>c.id===id);if(c&&!c.sources.includes('EM01'))c.sources.push('EM01');
  }
  const rectifier=concepts.find(c=>c.id==='rectifier');rectifier.sources.push('EM02');
  rectifier.details.push('The electrical-principle view follows an ideal six-diode bridge for one three-phase cycle. The phase at the highest voltage feeds the positive bus; the lowest phase provides the return. The DC output has six ripple pulses per input cycle.');
}
function pathFor(fn,{x=130,y=84,w=670,h=32}={}){return Array.from({length:181},(_,i)=>`${i?'L':'M'}${(x+w*i/180).toFixed(2)},${(y-h*fn(i/180)).toFixed(2)}`).join(' ');}
const axes=(y)=>`<path class="wave-axis" d="M130 ${y} H800"/>`;
const cursor=(height,keys)=>`<g class="electrical-cursor"><path d="M130 23 V${height}"/>
  <text x="137" y="17">0°</text>
  ${keys.map(k=>`<circle cx="130" r="8" class="sample-${k}" data-sample="${k}" />`).join('')}</g>`;
function bridgeSamples(){
  return `<div class="bridge-samples">${[
    ['Handover', [0,60,120,180,240,300]],
    ['Peak', [30,90,150,210,270,330]],
  ].map(([label,angles])=>`<div class="bridge-row"><strong>${label}</strong>${presets(angles,label)}</div>`).join('')}</div>`;
}
function presets(angles,label='Inspect an electrical angle'){
  return `<div class="electrical-presets" role="group" aria-label="${label}">${angles.map(a=>
    `<button type="button" data-motion-phase="${a/360}" aria-label="Inspect ${a} degrees">${a}°</button>`
  ).join('')}</div>`;
}
function transformerMarkup(){
  const coils=(x,turns)=>Array.from({length:turns},(_,i)=>`<ellipse cx="${x}" cy="${85+i*15}" rx="32" ry="7"/>`).join('');
  return `<div class="electrical-principle" data-electrical-view="power-transformer"><div class="principle-circuit"><svg viewBox="0 0 510 270" role="img" aria-label="Two electrically separate windings link the same magnetic core"><path class="transformer-core" d="M145 60 H365 V220 H145 Z"/><path class="flux-path" d="M145 60 H365 V220 H145 Z"/><path class="flux-direction" d="M245 60 l-13 -8 v16 Z"/><g class="primary-coil">${coils(145,8)}</g><g class="secondary-coil">${coils(365,4)}</g><text x="48" y="38">Primary · N₁</text><text x="484" y="38" text-anchor="end">Secondary · N₂</text><text x="255" y="136" text-anchor="middle">Flux Φ</text><text x="255" y="166" text-anchor="middle" class="flux-value">0.00</text></svg><p class="turns-ratio">Illustrative turns ratio N₁:N₂ = 2:1</p><div class="principle-parts"><button data-component="transformer-primary-winding">Primary winding</button><button data-component="transformer-core">Magnetic core</button><button data-component="transformer-secondary-winding">Secondary winding</button></div></div><div class="principle-waveforms"><svg viewBox="0 0 830 320" role="img" aria-label="Primary voltage, shared flux and secondary voltage over one AC cycle"><text x="10" y="72">V₁</text>${axes(80)}<path class="wave-primary" d="${pathFor(p=>Math.cos(TAU*p),{y:80})}"/><text x="10" y="167">Flux Φ</text>${axes(175)}<path class="wave-flux" d="${pathFor(p=>Math.sin(TAU*p),{y:175})}"/><text x="10" y="262">V₂</text>${axes(270)}<path class="wave-secondary" d="${pathFor(p=>.5*Math.cos(TAU*p),{y:270})}"/>${cursor(300,['primary','flux','secondary'])}<text class="wave-zero" x="130" y="318">0°</text><text class="wave-zero" x="453" y="318">180°</text><text class="wave-zero" x="776" y="318">360°</text></svg>${presets([0,45,90,180,270,360])}<p class="electrical-reading" id="electrical-reading"></p></div></div><p class="principle-note">V₁ and V₂ use the same voltage scale and corresponding winding polarities. Flux uses its own peak as the reference. The ideal single-phase example omits losses. The equipment view shows a separate three-limb assembly.</p>`;
}
function rectifierMarkup(){
  const legs=['A','B','C'].map((id,i)=>{
    const x=95+i*123;
    return `<g class="bridge-phase" data-phase="${id}" transform="translate(${x},0)">
      <text text-anchor="end" x="-46" y="143">${id}</text>
      <path class="bridge-wire" d="M-38 135 H0"/><circle cy="135" r="6"/>
      ${['+','-'].map((sign,j)=>`<g data-diode="${id}${sign}" transform="translate(0,${j?135:39})">
        <path class="bridge-wire" d="M0 0 V34 M0 63 V96"/>
        <path class="diode-symbol" d="M-15 63 H15 L0 34 Z M-17 33 H17"/>
      </g>`).join('')}
    </g>`;
  }).join('');
  const phasePaths=['A','B','C'].map((id,i)=>`<path class="wave-phase phase-${id}" d="${pathFor(p=>Math.cos(TAU*p-i*TAU/3),{y:90,h:55})}"/>`).join('');
  return `<div class="electrical-principle" data-electrical-view="power-rectifier"><div class="principle-circuit"><svg viewBox="0 0 590 275" role="img" aria-label="Three-phase bridge with three upper and three lower diodes and a DC load"><path class="bridge-bus" d="M95 39 H470 V96 M95 231 H470 V174"/>
  ${legs}<path class="bridge-in"/><path class="bridge-out"/>
  <rect class="bridge-load" x="455" y="96" width="30" height="78"/>
  <path class="load-direction" d="M470 109 V156 M462 145 L470 156 L478 145"/>
  <text x="497" y="144">Load</text><text x="396" y="28">+ DC</text><text x="396" y="262">− DC</text></svg><div class="principle-parts"><button data-component="rectifier-diode-stack">Diode stacks</button><button data-component="rectifier-busbar">DC busbars</button><button data-component="rectifier-cooling">Cooling assembly</button></div></div><div class="principle-waveforms"><svg viewBox="0 0 830 320" role="img" aria-label="Three sinusoidal phase voltages and the positive six-pulse DC output"><text x="10" y="70">AC</text><text class="phase-A" x="10" y="95">A</text><text class="phase-B" x="35" y="95">B</text><text class="phase-C" x="60" y="95">C</text>${axes(90)}${phasePaths}<text x="10" y="218">DC</text><path class="wave-axis" d="M130 280 H800"/><text class="wave-zero" x="112" y="284">0</text><path class="wave-dc" d="${pathFor(p=>electricalState('power-rectifier',p).dc,{y:280,h:80})}"/>${cursor(293,['A','B','C','dc'])}<text class="wave-zero" x="130" y="318">0°</text><text class="wave-zero" x="453" y="318">180°</text><text class="wave-zero" x="776" y="318">360°</text></svg>${bridgeSamples()}<p class="electrical-reading" id="electrical-reading"></p></div></div><p class="principle-note">The AC traces share a phase-voltage scale. The DC trace uses the peak line-to-line voltage. The six peaks assume continuous conduction and zero source inductance. In a real bridge, transfer can overlap and filtering changes the ripple.</p>`;
}
export function electricalMarkup(view){
  const study=electricalStudy(view);
  if(!study)return '';
  const transformer=view==='power-transformer';
  const prompt=transformer?'Compare 0° and 90°. Does peak flux coincide with peak voltage?':'Choose a handover and the next peak. Which diode changes at the following handover? Trace the amber supply and blue return.';
  return `<header class="topology-heading"><p class="eyebrow">Electrical principle</p><h2>${study.title}</h2><p>${prompt}</p></header>${transformer?transformerMarkup():rectifierMarkup()}`;
}
export function updateElectricalDiagram(host,view,fraction){
  // A frame or a controls update may arrive while the previous diagram is mounted.
  // Bind the whole update to a single scene before touching its cursor or its nodes.
  if(!host||!electricalStudy(view))return;
  const mounted=host.querySelector('.electrical-principle');
  if(mounted?.dataset.electricalView!==view)return;
  host=mounted;
  const state=electricalState(view,fraction),x=130+670*state.fraction;
  const sample=(id,y)=>host.querySelector(`[data-sample="${id}"]`)?.setAttribute('cy',y);
  host.querySelectorAll('.electrical-presets button').forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(state.fraction-Number(b.dataset.motionPhase))<1e-6)));
  const cursor=host.querySelector('.electrical-cursor');if(cursor){cursor.setAttribute('transform',`translate(${x-130} 0)`);const label=cursor.querySelector('text');label.textContent=`${Math.round(state.fraction*360)}°`;label.setAttribute('text-anchor',state.fraction>.85?'end':'start');label.setAttribute('x',state.fraction>.85?'123':'137');}
  const reading=host.querySelector('#electrical-reading');if(!reading)return;
  if(view==='power-transformer'){
    host.querySelector('.flux-path').style.opacity=String(.18+.82*Math.abs(state.flux));
    host.querySelector('.flux-direction').setAttribute('transform',state.flux<0?'rotate(180 245 60)':'');
    host.querySelector('.flux-direction').style.opacity=String(Math.abs(state.flux)<.04?0:1);
    host.querySelector('.flux-value').textContent=state.flux.toFixed(2);
    sample('primary',80-32*state.primary);
    sample('flux',175-32*state.flux);
    sample('secondary',270-32*state.secondary);
    reading.textContent=`Primary V₁ ${state.primary.toFixed(2)} · Flux Φ ${state.flux.toFixed(2)} · Secondary V₂ ${state.secondary.toFixed(2)}`;
  }else{
    host.querySelectorAll('[data-diode]').forEach(node=>node.classList.toggle('conducting',node.dataset.diode===state.high+'+'||node.dataset.diode===state.low+'-'));
    const legX=id=>95+123*'ABC'.indexOf(id);
    const from=legX(state.high),to=legX(state.low);
    host.querySelector('.bridge-in').setAttribute('d',`M${from-38} 135 H${from} M${from} 39 H470 V96`);
    host.querySelector('.bridge-out').setAttribute('d',`M470 174 V231 H${to} M${to} 135 H${to-38}`);
    for(const {id,value} of state.values)sample(id,90-55*value);
    sample('dc',280-80*state.dc);
    const tied=state.values.filter(p=>state.values.some(q=>p!==q&&Math.abs(q.value-p.value)<1e-12));
    const handover=tied.length?` · ${tied.map(p=>p.id).join(' and ')} tie at the ${tied.some(p=>p.id===state.high)?'upper':'lower'} bus. The incoming pair is shown.`:'';
    reading.textContent=`${state.high} → load → ${state.low} · DC output = V${state.high} − V${state.low} · ${(state.dc*100).toFixed(1)}% of peak${handover}`;
  }
}
