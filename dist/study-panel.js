import {chapterStudy} from './chapter-study.js';
import {CASES} from './worked-cases.js';
import {studyById} from './study-data.js';
import {facilityTargets} from './facility-exercises.js';

const escape=value=>String(value).replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]));
export function traceMarkup(study){
  const {path,change}=study;
  return '<ol class="study-path" aria-label="Trace the relationship">'+path.map((name,i)=>
    '<li'+(change===i?' class="changed"':'')+'><b>'+(i+1)+'</b><span>'+escape(name)+'</span></li>').join('')+'</ol>';
}
export function studyPanel(id,{inFacility=false}={}){
  const a=studyById.get(id);
  if(!a)return '';
  const exercise=CASES.find(c=>c.topic===id);
  const targets=facilityTargets.get(id)||[];
  const jump=inFacility?'':targets.map(({facility,item,label,variant})=>'<a class="facility-study" href="./facilities.html#'+facility+'/3/'+variant+'/0/0/'+item+'">Find it in '+escape(label)+(variant==='default'?'':' · '+variant)+' →</a>').join('');
  return `<section class="component-study" data-study="${id}" aria-label="Engineering detail and activity">
    <h3>Engineering detail</h3>
    <p>${escape(a.why)}</p>
    <details class="experiment">
      <summary>Trace the relationship</summary>
      ${traceMarkup(a)}
      <p class="study-prompt">Predict the outcome</p>
      <p>${escape(a.predict)}</p>
      <label class="study-notes">Your prediction <span>· optional, stays on this page</span>
        <textarea rows="2" maxlength="800" autocomplete="off" spellcheck="false"></textarea>
      </label>
      <details class="outcome">
        <summary>Compare your prediction</summary>
        <p class="study-focus">Examine step ${a.change+1} · ${escape(a.path[a.change])}</p>
        <p>${escape(a.result)}</p>
        <h4>Evidence to look for</h4>
        <p>${escape(a.evidence)}</p>
      </details>
    </details>${chapterStudy(id)}${jump}${exercise?'<a class="facility-study" href="./cases.html#'+exercise.id+'">Try the worked case · '+escape(exercise.title)+' →</a>':''}
  </section>`;
}
