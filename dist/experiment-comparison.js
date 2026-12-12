import {comparisons} from './evidence-comparisons.js';
import {esc} from './experiment-plot.js';
import {accessNote} from './source-access.js';

export function showComparison(container,chain){
  const c=comparisons[chain];
  container.innerHTML=`<div class="eyebrow">New example · compare the evidence</div>
    <h3 id="comparison-title">${esc(c.title)}</h3><p>${esc(c.premise)}</p>
    <p><strong>${esc(c.ask)}</strong></p>
    <div class="swap">${c.states.map(([label],i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+esc(label)+'</button>').join('')}</div>
    <div role="status" aria-atomic="true"></div>
    <details><summary>Explain the difference</summary>
      ${c.states.map(([key,,reason])=>'<p><strong>'+esc(key)+'</strong> · '+esc(reason)+'</p>').join('')}
      <p><a href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">${esc(c.cite)} ↗</a>${accessNote(c.source)}</p>
      <p>${esc(c.note)}</p>
    </details>`;
  const buttons=[...container.querySelectorAll('button')];
  const change=which=>{
    const [label,values]=c.states[which];
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===which)));
    container.querySelector('[role=status]').innerHTML='<strong>'+esc(label)+'</strong><dl>'+c.labels.map((k,i)=>{
      const delta=values[i]!==c.states[0][1][i];
      return '<div><dt>'+esc(k)+'</dt><dd>'+esc(values[i])+(which?'<small>'+(delta?'Was '+esc(c.states[0][1][i]):'Unchanged')+'</small>':'')+'</dd></div>';
    }).join('')+'</dl>';
  };
  buttons.forEach((b,i)=>b.onclick=()=>change(i));
  change(0);
}
