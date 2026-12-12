import {labById,labUrl,readRun,format,journey,experiments} from './lab-data.js';
import {esc} from './experiment-plot.js';

export function fromExperiment(params){
  const lab=labById.get(params.get('lab'));
  if(!lab)return;
  const run=readRun(lab,params.get('run'));
  const index=journey(lab.chain).indexOf(lab);
  const x=run[index]??lab.start;
  return {lab,x,back:labUrl(lab,run),recorded:run[index]!=null};
}

export function reminder(params){
  const origin=fromExperiment(params);
  if(!origin)return '';
  const {lab:e,x,back,recorded}=origin;
  return `<section class="lab-context">
    <strong>${recorded?'Recorded':'Starting'} observation · ${esc(e.title)}</strong>
    <p>${esc(e.control)} ${esc(format(x)+' '+e.unit)} → ${esc(e.output)} ${esc(format(e.calc(x))+' '+e.outUnit)}</p>
    <p>The equipment illustrates the physical context. The calculation uses separate teaching values.</p>
    <a href="${esc(back)}">Resume experiment →</a>
  </section>`;
}
export function labLinks(site,item){
  const related=experiments.filter(e=>e.site===site&&e.item===item);
  return related.map(e=>'<a class="facility-study" href="./experiments.html#'+e.id+'">Experiment · '+esc(e.title)+' →</a>').join('');
}
