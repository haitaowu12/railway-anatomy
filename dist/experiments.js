import {showComparison} from './experiment-comparison.js';
import {joint} from './linked-observations.js';
import {CONCEPTS,SOURCES} from './catalog.js';
import {paths,experiments,labById,journey,readRun,encodeRun,format,values} from './lab-data.js';
import {plot,esc} from './experiment-plot.js';
import {PLACES} from './facility-directory.js';
import {accessNote} from './source-access.js';

const $=s=>document.querySelector(s);
const lookup=new Map(SOURCES.map(s=>[s.id,s]));
const records=new Map(),notes=new Map();
const quantities=(x,unit)=>esc(format(x)+' '+unit);
const sign=x=>x>0?'+':'';
let lab,route,index,run,rows,settings;
$('#journey').innerHTML=Object.entries(paths).map(([k,p])=>'<option value="'+k+'">'+esc(p.name)+'</option>').join('');
$('#journey').onchange=()=>{location.hash=journey($('#journey').value)[0].id;};
$('#directory div').innerHTML=Object.entries(paths).map(([name,path])=>'<section><h3>'+esc(path.name)+'</h3>'+journey(name).map((e,i)=>'<a href="#'+e.id+'">'+(i+1)+' · '+esc(e.title)+'</a>').join('')+'</section>').join('');

function updateOutput(x,record){
  if(record)run[index]=x;
  const actual=lab.calc(x),change=actual-lab.calc(lab.start);
  $('#change').value=x;
  $('#change').setAttribute('aria-valuetext',format(x)+' '+lab.unit);
  $('#input-value').value=format(x)+' '+lab.unit;
  $('#chart').innerHTML=plot(lab,x);
  $('#measure').textContent=format(actual)+' '+lab.outUnit;
  $('#difference').textContent=change===0?'Starting result':sign(change)+format(change)+' '+lab.outUnit+' from the start';
  $('#interpretation').textContent=lab.interpret(x);
  const linked=joint(lab,run,x);
  if(linked){
    const [name,result,note]=linked.description;
    const panel=$('#linked');
    panel.hidden=false;
    panel.innerHTML='<h3>'+esc(name)+'</h3><div>'+linked.inputs.map(row=>'<a href="#'+row.id+'">'+esc(row.label)+' · '+esc(row.value)+' ('+row.state+')</a>').join('')+'</div><strong>'+esc(result)+'</strong><p>'+esc(note)+'</p>';
  }
  const query=new URLSearchParams({run:encodeRun(lab,run)});
  history.replaceState(null,'','?'+query+'#'+lab.id);
  query.set('lab',lab.id);
  $('#facility').href='./facilities.html?'+query+'#'+lab.site+'/4/default/0/0/'+lab.item;
  $('#reading').href='./reading.html?'+query+'#concept-'+lab.topic;
  $('#record').textContent=run[index]==null?'Record starting result':'Recorded · update with slider';
  $('#record').disabled=run[index]!=null;
  $('#steps-recorded').textContent=run.filter(v=>v!=null).length+' of '+run.length+' recorded';
  $('#sequence [aria-current]').classList.toggle('done',run[index]!=null);
  $('#evidence').innerHTML=rows.map((row,i)=>'<li><a href="#'+row.id+'">'+esc(route.steps[i])+'</a><span>'+(run[i]==null?'No observation':quantities(run[i],row.unit)+' → '+quantities(row.calc(run[i]),row.outUnit))+'</span></li>').join('');
}

function choose(first=false){
  lab=labById.get(location.hash.slice(1))||experiments[0];
  route=paths[lab.chain];rows=journey(lab.chain);index=rows.indexOf(lab);
  if(!records.has(lab.chain))records.set(lab.chain,readRun(lab,new URLSearchParams(location.search).get('run')));
  run=records.get(lab.chain);
  settings=values(lab);
  const source=lookup.get(lab.source),topic=CONCEPTS.find(c=>c.id===lab.topic),town=PLACES.find(r=>r[0]===lab.site);
  document.title=lab.title+' · Railway Anatomy';
  document.documentElement.style.setProperty('--path',route.color);
  $('#journey').value=lab.chain;
  $('#sequence').innerHTML=rows.map((row,i)=>`<a href="#${row.id}" ${i===index?'aria-current="step"':''} class="${run[i]==null?'':'done'}"><b>${i+1}</b>${esc(route.steps[i])}</a>`).join('');
  const previous=index>0&&run[index-1]!=null?rows[index-1]:null;
  const earlier=previous?`<div class="previous">Previous observation · ${esc(previous.output)} <strong>${quantities(previous.calc(run[index-1]),previous.outUnit)}</strong><p>${esc(route.connect[index-1])}</p></div>`:'';
  const [question,one,two,correct,why]=route.test;
  $('#step').innerHTML=`
    <div class="experiment-grid">
      <div class="problem">
        <div class="eyebrow">${esc(route.title)} · ${index+1} / ${rows.length}</div>
        <h2 id="lab-title">${esc(lab.title)}</h2>
        ${earlier}
        <p class="question">${esc(lab.predict)}</p><p>${esc(lab.setup)}</p>
        <details class="prediction"><summary>Write your prediction</summary><label>What will change and why?<textarea id="note" rows="2" maxlength="700"></textarea></label><small>Optional. Your text stays on this page.</small></details>
      </div>
      <div class="plot">
        <div id="chart"></div>
        <div class="legend"><span>□ Start</span><span>● Selected</span></div>
        <div class="adjust">
          <label for="change"><span id="variable">${esc(lab.control)}</span> <output id="input-value" for="change"></output></label>
          <input type="range" id="change" aria-labelledby="variable" min="${lab.min}" max="${lab.max}" step="${lab.step}">
          <div class="actions"><button id="try-value">Try ${quantities(lab.compare,lab.unit)}</button><button id="reset-value">Reset</button>
            <button id="record">Record starting result</button></div>
        </div>
        <div class="finding" role="status" aria-atomic="true"><strong id="measure"></strong> <span id="difference"></span><p id="interpretation"></p></div>
      </div>
      <div class="explain">
        <details id="reason"><summary>Calculation and limits</summary>
          <p class="formula">${esc(lab.formula)}</p><p>${esc(lab.limit)}</p>
          <p>Check the calculation at ${quantities(lab.check[0],lab.unit)}. Expect ${quantities(lab.check[1],lab.outUnit)}.</p>
        </details>
        <details id="observations"><summary>Read the graph as a table</summary>
          <div class="table-scroll" tabindex="0" role="region" aria-label="Values for every slider setting"><table><thead><tr><th>${esc(lab.control)} (${esc(lab.unit)})</th><th>${esc(lab.output)} (${esc(lab.outUnit)})</th></tr></thead>
          <tbody>${settings.map(x=>'<tr><td>'+format(x)+'</td><td>'+format(lab.calc(x))+'</td></tr>').join('')}</tbody></table></div>
        </details>
        <details id="lab-source"><summary>Source and scope</summary><p>${esc(lab.locator)}</p>
          <a href="${esc(source?.url||lab.source)}" rel="noopener noreferrer" target="_blank">${esc(source?.title||new URL(lab.source).hostname)} ↗</a>${accessNote(lab.source)}
        </details>
        <div class="links"><a id="reading">Study ${esc(topic.label)} →</a><a id="facility">Locate equipment · ${esc(town[1])} →</a>
          <small>The facility locates the example. Your measurements travel with you as a separate record.</small></div>
      </div>
    </div>
    <section id="linked" hidden></section>
    ${index===rows.length-1?'<section id="comparison" aria-labelledby="comparison-title"></section>':''}
    <div class="carry"><h3>${index===rows.length-1?'Interpret the journey':'Follow the connection'}</h3><p>${esc(route.connect[index])}</p>
      <div class="actions">
        ${index?'<a href="#'+rows[index-1].id+'">← '+esc(route.steps[index-1])+'</a>':''}
        ${index<rows.length-1?'<a id="forward" href="#'+rows[index+1].id+'">Next · '+esc(route.steps[index+1])+' →</a>':'<a id="forward" href="#'+rows[0].id+'">Review from the start →</a>'}
      </div>
    </div>
    <details id="journal" ${index===rows.length-1?'open':''}><summary>Journey record · <span id="steps-recorded"></span></summary>
      <p>Each row is a separate experiment. The record follows this journey in the page address. Changing a slider updates that row.</p>
      <ol id="evidence"></ol>
      <fieldset><legend>${esc(question)}</legend>
        ${[one,two].map((s,i)=>'<label><input type="radio" name="review" value="'+i+'"> '+esc(s)+'</label>').join('')}
        <p id="assessment" role="status"></p>
      </fieldset>
    </details>`;
  if($('#comparison'))showComparison($('#comparison'),lab.chain);
  $('#note').value=notes.get(lab.id)||'';
  $('#note').oninput=event=>notes.set(lab.id,event.target.value);
  $('#change').oninput=event=>updateOutput(Number(event.target.value),true);
  $('#try-value').onclick=()=>updateOutput(lab.compare,true);
  $('#record').onclick=()=>updateOutput(lab.start,true);
  $('#reset-value').onclick=()=>updateOutput(lab.start,true);
  $('#journal fieldset').onchange=event=>{
    $('#assessment').textContent=(Number(event.target.value)===correct?'Correct. ':'Reconsider. ')+why;
  };
  updateOutput(run[index]??lab.start,false);
  if(!first){
    $('#step').focus({preventScroll:true});
    $('#sequence').scrollIntoView({block:'start'});
  }
}
choose(true);
addEventListener('hashchange',()=>choose());
