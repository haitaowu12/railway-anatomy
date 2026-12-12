import {accessNote} from './source-access.js';
// Comparison rows refer to the same case and public evidence as the running
// scene. Only curated contrasts add a second column of interpretation.
import {ELECTRIFICATION_CHOICES} from './electrification.js';
import {technologyControlsFor} from './comparisons.js';
import {processFor} from './process-ui.js';
import {platformVariantAvailable} from './platform-config.js';

export const CONTRASTS={
  'train-detection':{
    question:'What does the equipment establish?',
    columns:['What changes','What the result means'],
    cases:{
      'track-circuit':['A conducting wheelset bridges the running rails.','The relay drops in this example. A circuit fault can also produce an occupied indication.'],
      'axle-counter':['The heads register two entries and then two exits.','The section returns to zero with valid counts. There is no continuous front position.'],
      'axle-counter-stopped':['Only the leading axle passes the exit head.','The difference stays at one. An exit event by itself cannot establish clearance.'],
      balise:['An onboard reader passes a track reference.','The train obtains a position reference. The telegram alone cannot say whether a section is clear.']
    }
  },
  'switch-drive':{
    question:'Which condition prevents a returned indication?',
    columns:['At the end of the throw','What the interlocking receives'],
    cases:{
      proved:['The blades reach setting B, the locks engage and both detector paths agree.','B is indicated. Other route conditions still have to be checked.'],
      unproved:['The blades stop short of the required position.','Neither end is proved. A request to move cannot stand in for a position indication.'],
      'detector-missing':['The blades reach position and lock, but a detector path is missing.','Neither end is proved. The same missing indication can have a different physical cause.']
    }
  },
  'track-support':{
    question:'What supports the rail below its foot?',
    columns:['Follow the load','What to look for'],
    cases:{
      ballasted:['The rail seat transfers load to a sleeper, then to ballast and the layers below.','Check how each sleeper spreads load into the stone bed.'],
      slab:['In this direct-fixation example the rail seat transfers load into a concrete support.','The resilient interface is local to the seat. Other slab tracks can include sleepers.'],
      embedded:['The rail sits in a supported channel with surrounding material.','Look for support along the rail and the clear path left for the wheel flange.']
    }
  },
  'communications-scada':{
    question:'Is this an observation, a request or an old record?',
    columns:['Follow the interface','What remains unknown'],
    cases:{
      status:['A field contact and input module provide a status to the supervisory system.','The display represents the measured condition. It cannot establish every physical condition.'],
      command:['An output requests action from local equipment. Look for the independent feedback path.','Issuing a request does not establish the final position.'],
      stale:['An interrupted path leaves an earlier value on record.','The last known state can remain plausible while the present state is unknown.']
    }
  },
  etcs:{
    question:'How does new information reach the train?',
    columns:['Authority update in this example','Between reference points'],
    cases:{
      'level-1':['The train reads a switchable balise as it passes. This example omits infill.','Onboard supervision continues between telegrams.'],
      'level-2':['A Radio Block Centre transmits a movement authority by radio.','Balises still provide position references. Radio does not determine the trackside detection arrangement.']
    }
  },
  adhesion:{
    question:'Does wheel rotation still represent train travel?',
    columns:['Watch the rim and the wheel centre','Interpretation'],
    cases:{
      rolling:['The rim rotates in step with forward travel.','Use this ideal rolling case as the reference.'],
      spin:['The rim turns faster over the same distance.','Distance inferred from wheel rotation would be too large.'],
      slide:['The train continues moving while the wheel slows under braking.','Wheel rotation alone would underestimate travel.'],
      protection:['Brake effort changes and the wheel resumes rotation.','The animation shows the response principle. It cannot predict a stopping distance.'],
      sanding:['Grains enter the wheel–rail contact ahead of the wheel.','This changes the contact conditions. The brake actuator has a separate role.']
    }
  }
};

export function visibleCases(view,definition,edge){
  return definition.variants?.filter(v=>v.presentation!=='process'&&
    (view!=='platform-interface'||platformVariantAvailable(v.id,edge)));
}

export function comparisonFor(state,definition){
  if(technologyControlsFor(state.view).electrification){
    return {title:'Supply and return',question:'Which parts change when the supply changes?',
      columns:['Collector and return path','Example and limits'],kind:'electrification',
      rows:ELECTRIFICATION_CHOICES.map(p=>({id:p.id,label:p.label,sources:p.sources,active:p.id===state.electrification,
        values:[p.collection+'. '+p.returnPath+'.',p.example]}))};
  }
  const variants=visibleCases(state.view,definition,state.platformEdge)?.filter(v=>!state.turnoutLesson||v.id!=='crossover');
  if(!variants||variants.length<2)return null;
  const detail=CONTRASTS[state.view];
  return {title:definition.label,question:detail?.question||'What changes between these views?',
    columns:detail?.columns||['Focus','How it works'],kind:'variant',
    rows:variants.map(v=>{
      const openBoarding=state.view==='platform-interface'&&v.id==='platform-doors'&&state.platformEdge==='open';
      const values=openBoarding?['Train doors at an open edge','Only the train doors move. Choose a barrier to see the platform drive and its returned indication.']:detail?.cases[v.id]||[v.title,v.description];
      return {id:v.id,label:v.label,process:processFor(state.view,v.component,v.id),sources:openBoarding?['P09']:v.sources,active:v.id===state.variant,values};
    })};
}

// Reuse the explorer controls so transitions, configuration and bookmarks
// remain identical to selecting a case outside the comparison.
export function createComparison(dialog,{escape,sources,onChoose}){
  let current;
  dialog.addEventListener('click',event=>{
    event.stopPropagation();
    const target=event.target.closest('button');
    if(!target)return;
    if(target.hasAttribute('data-close')){dialog.close();return;}
    const row=current.rows.find(r=>r.id===target.dataset.chooseCase);
    if(row){dialog.close();onChoose(current.kind,row.id);}
  });
  return model=>{
    current=model;
    const [a,b]=model.columns.map(escape);
    const rows=model.rows.map(row=>{
      const refs=row.sources.map(id=>sources.get(id)).filter(Boolean);
      return `<tr ${row.active?'class="current"':''}><th scope="row"><button data-choose-case="${escape(row.id)}" ${row.active?'aria-current="true"':''}>${escape(row.label)}<small>${row.active?'In view':row.process?'Follow process →':'Show in model →'}</small></button></th>
        <td data-column="${a}">${escape(row.values[0])}</td><td data-column="${b}">${escape(row.values[1])}
        <details><summary>Evidence (${refs.length})</summary>${refs.map(ref=>`<a href="${escape(ref.url)}" target="_blank" rel="noopener">${escape(ref.title)} ↗</a>${accessNote(ref.id)}<p>${escape(ref.scope)}</p>`).join('')}</details></td></tr>`;
    }).join('');
    dialog.querySelector('.compare-content').innerHTML=`<h3>${escape(model.question)}</h3><table><thead><tr><th scope="col">${escape(model.title)}</th><th scope="col">${a}</th><th scope="col">${b}</th></tr></thead><tbody>${rows}</tbody></table>`;
    dialog.showModal();dialog.scrollTop=0;
  };
}
