import {fromExperiment,reminder} from './lab-context.js';
import {safeOrigin} from './case-route.js';
const q=new URLSearchParams(location.search);
const origin=safeOrigin(q.get('via'));
const id=q.get('topic');
if(origin&&id&&/^[a-z0-9-]+$/.test(id)){
  const entry=document.getElementById('concept-'+id)?.querySelector('details');
  if(entry){
    const back=document.createElement('a');
    back.className='facility-study resume-facility';
    const state=new URLSearchParams(q);
    state.delete('via');state.delete('topic');
    back.href='./facilities.html'+(state.size?'?'+state:'')+'#'+origin;
    back.textContent='Return to the selected equipment and condition →';
    entry.querySelector('summary').after(back);
  }
}

const run=fromExperiment(q);
if(run){
  const entry=document.getElementById('concept-'+(id||run.lab.topic))?.querySelector('details>summary');
  if(entry)entry.insertAdjacentHTML('afterend',reminder(q));
}
