import {safeOrigin} from './case-route.js';
const q=new URLSearchParams(location.search);
const origin=safeOrigin(q.get('via'));
const id=q.get('topic');
if(origin&&id&&/^[a-z0-9-]+$/.test(id)){
  const entry=document.getElementById('concept-'+id)?.querySelector('details');
  if(entry){
    const back=document.createElement('a');
    back.className='facility-study resume-facility';
    back.href='./facilities.html#'+origin;
    back.textContent='Return to the selected equipment and condition →';
    entry.querySelector('summary').after(back);
  }
}
