import {experiments,format,paths,journey} from '../dist/lab-data.js';
import {casePlace} from '../dist/case-route.js';
import {createHash} from 'node:crypto';
// Optional Playwright acceptance pass. Reads the packaged site in build/ via the same loopback preview as a learner.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {preview} from './preview.mjs';
import {CASES} from '../dist/worked-cases.js';
const engine=process.env.BROWSER_ENGINE||'chromium';
assert(['chromium','webkit','firefox'].includes(engine));
const engines=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.EVIDENCE_DIR?resolve(process.env.EVIDENCE_DIR):await mkdtemp(join(tmpdir(),'anatomy-connected-'));
await mkdir(out,{recursive:true});
const {server,base,release}=await preview();
let browser;
const errors=[],captures=[];
try{
  browser=await engines[engine].launch(engine==='chromium'?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
  console.log(release,engine,browser.version(),out);
  const open=async(width,motion='no-preference')=>{
    const page=await browser.newPage({viewport:{width,height:width>760?960:844},reducedMotion:motion,hasTouch:width<760});
    page.setDefaultTimeout(35000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.url()+' '+r.status());});
    return page;
  };
  async function shot(p,key,selector=''){
    await p.evaluate(()=>document.fonts.ready);
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
    const file=key+'.png',path=join(out,file);
    if(selector)await p.locator(selector).screenshot({path});
    else await p.screenshot({path});
    captures.push({file,route:p.url().slice(base.length),...p.viewportSize()});
  }
  async function fits(p){
    const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert(over<=1,'horizontal overflow '+over+'px at '+p.url());
  }
  const p=await open(1440);
  const l=s=>p.locator(s);
  const waitLevel=async i=>l('#levels [data-level="'+(i-1)+'"][aria-current]').waitFor();
  const hashImage=async()=>createHash('sha256').update(await l('#stage').screenshot()).digest('hex');
  await p.goto(base);
  await l('.facilities-link').click();
  await l('#stage canvas').waitFor();
  await l('#levels [data-level="2"]').press('Enter');
  await waitLevel(3);
  await l('#equipment [data-item="traffic"]').click();
  await l('#levels [data-level="3"]').click();
  await waitLevel(4);
  await p.mouse.move(1,1);
  assert.equal(await l('#context h2').textContent(),'Traffic supervision');
  assert.equal(await l('#isolate').getAttribute('aria-pressed'),'true');
  await shot(p,'traffic-anatomy');
  const start=await hashImage();
  await l('#section-depth').press('ArrowRight');
  await l('#section-depth').press('ArrowRight');
  await l('#section-depth').press('ArrowRight');
  await shot(p,'traffic-cut','#stage');
  assert.notEqual(await hashImage(),start);
  await l('#section-depth').press('Home');
  assert.equal(await hashImage(),start,'reset must restore the uncut geometry');
  await l('#isolate').click();
  await shot(p,'traffic-context','#stage');
  assert.notEqual(await hashImage(),start);
  console.log('PASS selected desk, clipping, reset and context');
  for(const [site,variant,item] of [['power','overhead','contact'],['guideway','surface','structure'],['guideway','surface','ground'],['guideway','tunnel','structure'],['guideway','tunnel','ground']]){
    const dest=[site,3,variant,0,0,item].join('/');
    await p.goto(base+'facilities.html#'+dest);
    await l('#inspect [data-exercise="'+item+'"] .item-deeper>summary').click();
    await l('#inspect [data-reading-topic]').click();
    await l('article:target .resume-facility').waitFor();
    assert(await l('article:target .facility-study[href="./facilities.html#'+dest+'"]:not(.resume-facility)').count()>0);
    await l('article:target .resume-facility').press('Enter');
    await l('#inspect [data-exercise="'+item+'"]').waitFor();
    assert(p.url().endsWith('#'+dest),p.url());
  }
  console.log('PASS five arrangement-specific round trips');
  for(const c of CASES){
    await p.goto(base+'cases.html#'+c.id);
    await l('#'+c.id+' [data-compare]').click();
    await l('#'+c.id+' .further a').first().click();
    await l('#case-observation strong').waitFor();
    assert.equal(await l('#case-observation strong').textContent(),c.result(c.compare).value);
    assert(p.url().endsWith('#'+casePlace(c,c.compare).route),p.url());
    if(c.id==='allocation'){
      assert.equal(await l('#moment h3').textContent(),'Record the maintenance release');
      await shot(p,'allocation-handoff');
    }
    await l('#case-observation a').last().press('Enter');
    await l('#'+c.id+' .controls').waitFor();
    assert.equal(await l('#'+c.id+' .finding strong').textContent(),c.result(c.compare).value);
  }
  console.log('PASS case inputs, compatible condition and return for all six cases');
  await p.goto(base);
  await l('.main-nav [data-page=learn-index]').click();
  await l('.facility-callout a[href="./experiments.html"]').click();
  await l('#measure').waitFor();
  for(const [key,path] of Object.entries(paths)){
    await l('#journey').selectOption(key);
    const rows=journey(key);
    for(const [i,e] of rows.entries()){
      await p.waitForFunction(id=>location.hash==='#'+id&&document.querySelector('#sequence [aria-current]')?.hash==='#'+id,e.id);
      assert.equal(await l('#lab-title').innerText(),e.title);
      await l('#try-value').press('Enter');
      assert.equal(await l('#measure').textContent(),format(e.calc(e.compare))+' '+e.outUnit,e.id);
      assert((await l('#chart svg').getAttribute('aria-label')).includes(format(e.calc(e.compare))),e.id);
      await l('#reason summary').click();
      assert((await l('#reason').innerText()).includes(e.formula),e.id);
      await l('#observations summary').click();
      assert.equal(await l('tbody tr').count(),Math.round((e.max-e.min)/e.step)+1);
      await l('#observations summary').click();
      if(i===2){
        await p.mouse.move(1,1);
        await p.evaluate(()=>scrollTo(0,0));await shot(p,'journey-'+key);
      }
      await fits(p);
      if(i<6)await l('#forward').press('Enter');
    }
    assert.equal(await l('#steps-recorded').textContent(),'7 of 7 recorded');
    assert(await l('#linked').isVisible());
    await l('#journal input').nth(path.test[3]).check();
    assert.match(await l('#assessment').textContent(),/^Correct/);
    const original=await l('#comparison dl').innerText();
    await l('#comparison button').last().press('Enter');
    assert.notEqual(await l('#comparison dl').innerText(),original);
    assert((await l('#comparison dl').innerText()).includes('Unchanged'));
    await l('#comparison summary').click();
    assert(await l('#comparison a').isVisible());
    if(key==='maintenance')await shot(p,'load-comparison','#comparison');
    await l('#comparison button').first().click();
    assert.equal(await l('#comparison dl').innerText(),original);
    if(key==='environment')await shot(p,'balance-review','#journal');
  }
  await l('#facility').click();
  await l('#case-observation .lab-context a').click();
  await l('#measure').waitFor();
  assert.equal(await l('#steps-recorded').textContent(),'7 of 7 recorded');
  await l('#reading').press('Enter');
  await l('article:target .chapter-study summary').click();
  assert.equal(await l('article:target .tiers li').count(),3);
  await shot(p,'reading-tiers','article:target .chapter-study');
  await l('article:target .lab-context a').press('Enter');
  await l('#measure').waitFor();
  assert.equal(await l('#steps-recorded').textContent(),'7 of 7 recorded');
  console.log('PASS 42 input changes, tables, plots, six journeys and round trips');
  await p.close();
  const mobile=await open(390,'reduce');
  const m=s=>mobile.locator(s);
  await mobile.goto(base+'experiments.html#lift-batch');
  await m('#try-value').tap();
  await fits(mobile);
  await shot(mobile,'phone-lift','.plot');
  await mobile.setViewportSize({width:320,height:810});
  for(const e of experiments){
    await mobile.goto(base+'experiments.html#'+e.id);
    await mobile.waitForFunction(s=>document.querySelector('#lab-title')?.textContent===s,e.title);
    await m('#change').press('End');
    assert.equal(await m('#measure').textContent(),format(e.calc(e.max))+' '+e.outUnit);
    await m('#lab-source summary').click();
    const tree=await m('#step').ariaSnapshot();
    assert(tree.includes('slider')&&tree.includes(e.control)&&tree.includes(e.title),e.id);
    const clips=await m('#chart text').evaluateAll(nodes=>nodes.filter(el=>{const box=el.getBoundingClientRect();return box.left<0||box.right>innerWidth;}).map(el=>el.textContent));
    assert.deepEqual(clips,[],e.id+' chart label');
    if(await m('#comparison').count()){
      await m('#comparison button').last().tap();
      await m('#comparison summary').tap();
      assert(await m('#comparison a').isVisible());
    }
    await fits(mobile);
  }
  await mobile.setViewportSize({width:768,height:1024});
  await mobile.goto(base+'experiments.html#recovered-energy');
  await m('#comparison button').last().tap();
  await fits(mobile);
  await shot(mobile,'tablet-energy','#comparison');
  await mobile.setViewportSize({width:320,height:810});
  await mobile.goto(base+'facilities.html?draw=illustrated#control/4/default/0/0/traffic');
  await m('#section-depth').waitFor();
  assert.equal(await m('#isolate').getAttribute('aria-pressed'),'true');
  await m('#section-depth').press('ArrowRight');
  await fits(mobile);
  await shot(mobile,'phone-desk','#stage');
  await mobile.close();
  assert.deepEqual(errors,[]);
  console.log('PASS 320px layout and keyboard changes for all 42, 390px touch, reduced motion and Illustrated');
}finally{
  await writeFile(join(out,'captures.json'),JSON.stringify({release,engine,version:browser?.version(),captures,errors},null,2)+'\n');
  await browser?.close();
  server.close();
}
