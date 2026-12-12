// Optional Playwright acceptance pass. Reads the packaged site in build/ via the same loopback preview as a learner.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {preview} from './preview.mjs';
import {CASES} from '../dist/worked-cases.js';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.EVIDENCE_DIR?resolve(process.env.EVIDENCE_DIR):await mkdtemp(join(tmpdir(),'anatomy-education-'));
await mkdir(out,{recursive:true});
const {server,base,release}=await preview();
let browser;
const errors=[],captures=[];
try{
  browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  console.log(release,'Chromium',browser.version(),out);
  const open=async(width,motion='no-preference')=>{
    const page=await browser.newPage({viewport:{width,height:width>760?960:844},reducedMotion:motion,hasTouch:width<760});
    page.setDefaultTimeout(18000);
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
  async function trace(container){
    await container.locator('.experiment > summary').press('Enter');
    assert.equal(await container.locator('.study-path li').count(),3);
    assert(await container.locator('.study-path').isVisible());
    assert(await container.locator('.study-focus').isHidden());
    const answer={
      'occ-information-quality':'The observation is three minutes old, assuming the clocks agree.',
      'operations-power-control':'I need simultaneous readings from both feeders.',
      'track-point-machine':'The travel time is the same but one lock is missing.',
      'jm-axial-fan':'Nine blades times ten turns gives 90 passages each second.',
      'adhesion-contact':'Yes, available adhesion can differ along the route.'
    }[await container.getAttribute('data-study')];
    assert(answer);
    await container.locator('textarea').fill(answer);
    await container.locator('.outcome > summary').press('Enter');
    assert(await container.locator('.study-focus').isVisible());
    assert.equal(await container.locator('.changed').count(),1);
    assert.equal(await container.locator('textarea').inputValue(),answer);
  }
  await p.goto(base);
  await l('.facilities-link').click();
  await l('#stage canvas').waitFor();
  await l('#equipment [data-item="power"]').press('Enter');
  for(const i of [1,2,0]){
    await l('#inspect [data-task="'+i+'"]').press('Enter');
    await l('#inspect [data-task="'+i+'"][aria-current]').waitFor();
    assert(p.url().endsWith('#control/6/default/'+i+'/570/power'),p.url());
    assert.equal(await l('#phase').inputValue(),'570');
    assert.equal(await l('#equipment [aria-pressed=true]').getAttribute('data-item'),'power');
    if(i===1)await shot(p,'desk-compare','#inspect');
  }
  await l('#inspect .item-deeper > summary').press('Enter');
  await trace(l('#inspect .component-study'));
  await l('#inspect .reading-picks a').first().waitFor();
  await fits(p);
  console.log('PASS home → control desk → three conditions → prediction → source');
  await l('#continue .case-study-link').click();
  await l('#freshness .controls').waitFor();
  for(const c of CASES){
    await l('#index [href="#'+c.id+'"]').press('Enter');
    const panel=l('#'+c.id);
    await panel.locator('.controls').waitFor();
    const value=panel.locator('.finding strong');
    assert.equal(await value.textContent(),c.result(c.start).value);
    const before=await panel.locator('svg').innerHTML();
    await panel.locator('[data-compare]').press('Enter');
    assert.equal(await value.textContent(),c.result(c.compare).value);
    assert.notEqual(await panel.locator('svg').innerHTML(),before);
    if(c.choices)await panel.locator('input').last().check();
    else await panel.locator('input').press('End');
    assert.equal(await value.textContent(),c.result(c.max??2).value);
    if(c.start===c.max){
      assert(await panel.locator('[data-reset]').isDisabled());
      await panel.locator('input').press('Home');
      assert.equal(await value.textContent(),c.result(c.min).value);
    }
    await panel.locator('[data-reset]').click();
    assert.equal(await value.textContent(),c.result(c.start).value);
    await panel.locator('summary').press('Enter');
    assert(await panel.locator('details p').last().isVisible());
    assert.equal(await panel.locator('a[target=_blank]').getAttribute('href'),c.url);
    await fits(p);
    await p.evaluate(()=>scrollTo(0,0));
    await shot(p,'case-'+c.id);
  }
  console.log('PASS all six diagrams, observations, endpoints, reset, explanation and reading');
  await l('#index a[href="#freshness"]').click();
  await l('#freshness .further a').last().click();
  const study='#concept-occ-information-quality .component-study';
  await l(study).waitFor();
  assert.equal(await l('article[data-reading-kind=concept] .component-study').count(),366);
  await trace(l(study));
  await fits(p);
  await l(study).evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)));
  await shot(p,'reading-detail',study);
  await p.goto(base+'reading.html#concept-track-point-machine');
  await l('#concept-track-point-machine a[href*="#explore/"]').first().click();
  await l('#viewer canvas').first().waitFor();
  await trace(l('#component-detail [data-study="track-point-machine"]'));
  await fits(p);
  await l('.main-nav [data-page=reference]').click();
  await l('#reference-results .component-study').first().waitFor({state:'attached'});
  assert.equal(await l('#reference-results .component-study').count(),366);
  await fits(p);
  await l('.main-nav [data-page=learn-index]').click();
  await l('#learning-paths [data-lesson="0"]').click();
  const lesson=l('.lesson-readings:visible');
  await lesson.locator('summary').press('Enter');
  assert.equal(await lesson.locator('.reading-picks a:visible').count(),2);
  await shot(p,'lesson-readings','.lesson-readings:visible');
  await l('.main-nav [data-page=learn-index]').click();
  await l('.facility-callout a[href="./cases.html"]').click();
  await l('#freshness .controls').waitFor();
  console.log('PASS reading → equipment → field guide → Learn → cases');
  await p.close();

  const mobile=await open(390,'reduce');
  await mobile.goto(base+'cases.html#air');
  const air=mobile.locator('#air');
  await air.locator('.controls').waitFor();
  await shot(mobile,'phone-air-start','#air .trial');
  await air.locator('[data-compare]').tap();
  assert.equal(await air.locator('.finding strong').textContent(),'2 m³/s');
  await shot(mobile,'phone-air-change','#air .trial');
  await air.locator('.further a').first().tap();
  await mobile.locator('#stage canvas').waitFor();
  await mobile.locator('#inspect [data-exercise="duty"]').waitFor();
  assert.equal(await mobile.locator('#phase').inputValue(),'745');
  assert(await mobile.locator('#play').isHidden());
  await mobile.locator('#inspect [data-task="2"]').tap();
  await mobile.locator('#inspect [data-task="2"][aria-current]').waitFor();
  await fits(mobile);
  await mobile.locator('#inspect .item-deeper > summary').tap();
  assert(await mobile.locator('#inspect .reading-picks a').first().isVisible());
  await mobile.locator('#inspect .item-deeper a[href*="reading.html#concept-"]').tap();
  await mobile.locator('article:target .component-study').waitFor();
  await trace(mobile.locator('article:target .component-study'));
  assert.equal(await mobile.locator('article:target .study-path li').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  const activity=mobile.locator('article:target .component-study');
  await activity.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  const initial=await activity.boundingBox();
  await shot(mobile,'phone-reading');
  const current=await activity.boundingBox();
  const header=await mobile.locator('.site-header').boundingBox();
  assert(Math.abs(initial.y-current.y)<2&&current.y>=header.y+header.height&&current.y<header.y+header.height+30,JSON.stringify({initial,current,header}));
  await activity.locator('.outcome').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await shot(mobile,'phone-outcome');
  await fits(mobile);
  await mobile.setViewportSize({width:320,height:800});
  await fits(mobile);
  await mobile.goto(base+'cases.html');
  for(const c of CASES){
    await mobile.locator('#index [href="#'+c.id+'"]').tap();
    await mobile.locator('#'+c.id+' .controls').waitFor();
    await mobile.locator('#'+c.id+' summary').tap();
    await fits(mobile);
  }
  await mobile.close();
  console.log('PASS phone widths, touch controls, facility return and reduced motion');
  const plain=await browser.newPage({javaScriptEnabled:false});
  await plain.goto(base+'cases.html');
  assert.equal(await plain.locator('article:visible svg').count(),6);
  assert.equal(await plain.locator('.controls:visible').count(),0);
  await plain.locator('#allocation summary').click();
  assert(await plain.locator('#allocation details p').first().isVisible());
  await plain.goto(base+'reading.html');
  await plain.locator('#concept-adhesion-contact>details>summary').click();
  await trace(plain.locator('#concept-adhesion-contact .component-study'));
  await plain.close();
  assert.deepEqual(errors,[]);
  console.log('PASS static case figures and component exercises with scripting disabled');
}finally{
  await writeFile(join(out,'captures.json'),JSON.stringify({release,captures,errors},null,2)+'\n');
  await browser?.close();
  server.close();
}
