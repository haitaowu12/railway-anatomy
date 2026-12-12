import {CASES} from './worked-cases.js';
import {figure} from './case-figures.js';

for(const c of CASES){
  const article=document.getElementById(c.id);
  const find=selector=>article.querySelector(selector);
  const label=n=>c.choices?.[n]??(c.format?c.format(n):n+' '+c.unit);
  function observe(n){
    const r=c.result(n);
    if(c.choices)find('input[value="'+n+'"]').checked=true;
    else{
      find('input').value=n;
      find('input').setAttribute('aria-valuetext',label(n));
      find('output').value=label(n);
    }
    find('.figure').innerHTML=figure(c,n);
    find('.finding').dataset.alert=r.alert;
    find('.finding strong').textContent=r.value;
    find('.finding p').textContent=r.summary;
    find('[data-reset]').disabled=n===c.start;
    find('[data-compare]').disabled=n===c.compare;
  }
  find('[data-compare]').textContent='Try '+label(c.compare);
  find('[data-compare]').onclick=()=>observe(c.compare);
  find('[data-reset]').onclick=()=>observe(c.start);
  find('.controls').oninput=e=>{if(e.target.matches('input'))observe(Number(e.target.value));};
  observe(c.start);
  find('.controls').hidden=false;
}
function showCase(){
  const id=location.hash.slice(1);
  const target=CASES.find(c=>c.id===id)||CASES[0];
  for(const article of document.querySelectorAll('article'))article.hidden=article.id!==target.id;
  for(const a of document.querySelectorAll('#index a')){
    if(a.hash==='#'+target.id)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
}
showCase();
addEventListener('hashchange',()=>{
  showCase();
  document.querySelector('article:not([hidden]) h2').focus({preventScroll:true});
  document.querySelector('#index').scrollIntoView({block:'nearest'});
});
