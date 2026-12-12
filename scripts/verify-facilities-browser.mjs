// Optional Playwright acceptance pass. Reads the packaged site in build/ via the same loopback preview as a learner.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {preview} from './preview.mjs';
import {FACILITIES,byId} from '../dist/facility-catalog.js';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.EVIDENCE_DIR?resolve(process.env.EVIDENCE_DIR):await mkdtemp(join(tmpdir(),'anatomy-facilities-'));
await mkdir(out,{recursive:true});
const {server,base,release}=await preview();
let browser;
const errors=[],captures=[];
try{
  browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  console.log(release,'Chromium',browser.version(),out);
  const open=async(width,motion='no-preference')=>{
    const page=await browser.newPage({viewport:{width,height:width>760?960:844},reducedMotion:motion,hasTouch:width<760});
    page.setDefaultTimeout(60000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.url()+' '+r.status());});
    return page;
  };
  async function shot(p,key,stage=false){
    await p.evaluate(()=>document.fonts.ready);
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
    const file=key+'.png',path=join(out,file);
    if(stage)await p.locator('#stage').screenshot({path});
    else await p.screenshot({path});
    captures.push({file,route:p.url().slice(base.length),...p.viewportSize()});
  }
  async function fits(p){
    const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert(over<=1,'horizontal overflow '+over+'px at '+p.url());
  }
  async function ready(p,id,level){
    await p.locator('#stage canvas').waitFor();
    await p.waitForFunction(([id,level])=>document.querySelector('#place')?.value===id&&document.querySelector('#levels [aria-current]')?.dataset.level===String(level-1)&&location.hash.startsWith('#'+id+'/'+level+'/'),[id,level]);
    assert(await p.locator('#fault').isHidden(),id+' rendering error');
    await fits(p);
  }
  async function stop(p,id,c,i){
    const f=byId.get(id),step=(f.scenarios[c].steps||f.steps)[i];
    const b=p.locator('[data-step="'+i+'"]');
    await b.press('Enter');
    assert.equal(await p.locator('#moment h3').textContent(),step.title);
    assert.equal(await p.locator('#moment details p').textContent(),step.result);
    assert.equal(await p.locator('#equipment [aria-pressed=true]').getAttribute('data-item'),step.focus);
    assert((await p.locator('#phase').getAttribute('aria-valuetext')).startsWith(step.title));
    assert.equal(await p.locator('#links [data-live=true]').count(),await p.locator('#signal span').count());
  }
  const p=await open(1440);
  const l=s=>p.locator(s);
  await p.goto(base);
  await l('.facilities-link').click();
  await ready(p,'control',1);
  assert.equal(await l('.renderer').innerText(),'Studio 3D');
  console.log('PASS home → facilities');
  await shot(p,'control-site');
  await l('#links button').first().click();
  await ready(p,'control',5);
  assert(Number(await l('#phase').inputValue())>0);
  await l('[data-level="0"]').click();
  await ready(p,'control',1);
  await l('[data-item="traffic"]').click();
  await l('[data-level="1"]').press('Enter');
  await ready(p,'control',2);
  assert.equal(await l('[data-item="traffic"]').getAttribute('aria-pressed'),'true');
  await l('#clear-item').click();
  await l('#pins').click();
  await shot(p,'control-cutaway');
  for(const level of [3,4,5,6]){
    await l('[data-level="'+(level-1)+'"]').press('Enter');
    await ready(p,'control',level);
    if(level===4)await shot(p,'control-anatomy');
    if(level===5){
      assert.equal(await l('#phase').inputValue(),'0');
      await l('#play').click();
      await p.waitForFunction(()=>Number(document.querySelector('#phase').value)>20);
      await l('#play').click();
      assert.equal(await l('#play').getAttribute('aria-pressed'),'false');
      const paused=await l('#phase').inputValue();
      await p.waitForTimeout(200);
      assert.equal(await l('#phase').inputValue(),paused);
      await l('#expand').click();
      await p.keyboard.press('Escape');
      assert.equal(await l('#expand').getAttribute('aria-pressed'),'false');
    }
  }
  for(const c of [0,1,2]){
    await l('[data-case="'+c+'"]').press('Enter');
    await l('[data-case="'+c+'"][aria-pressed=true]').waitFor();
    for(let i=0;i<5;i++)await stop(p,'control',c,i);
    await l('#moment summary').click();
    await shot(p,'control-case-'+c);
  }
  console.log('PASS six levels, persistent selection, play, pause, Escape, 15 control stops');
  for(const f of FACILITIES.slice(1)){
    await l('#places [href="#'+f.id+'"]').click();
    await ready(p,f.id,1);
    await l('[data-level="1"]').click();
    await ready(p,f.id,2);
    for(const a of f.variants||[{id:'default'}]){
      if(f.variants){
        await l('[data-variant="'+a.id+'"]').click();
        await l('[data-variant="'+a.id+'"][aria-pressed=true]').waitFor();
      }
      await shot(p,f.id+'-'+a.id,true);
    }
    await l('[data-level="5"]').click();
    await ready(p,f.id,6);
    await l('[data-case="1"]').click();await l('[data-case="1"][aria-pressed=true]').waitFor();
    await stop(p,f.id,1,f.steps.length-1);
    if(['workshop','station','backup'].includes(f.id))await shot(p,f.id+'-held');
    await l('[data-case="2"]').click();await l('[data-case="2"][aria-pressed=true]').waitFor();
    await stop(p,f.id,2,f.steps.length-1);
    if(['workshop','station','backup'].includes(f.id))await shot(p,f.id+'-recovery');
    await l('#references summary').click();
    assert.equal(await l('#references li a').count(),f.sources.length);
    console.log('PASS',f.id,'cutaways, hold, recovery and sources');
  }
  await p.goto(base+'facilities.html#workshop/6/default/0/0');
  await ready(p,'workshop',6);
  for(let i=0;i<9;i++){
    await stop(p,'workshop',0,i);
    if([0,4,7,8].includes(i))await shot(p,'maintenance-'+i);
  }
  await l('header nav a').first().click();
  await l('#viewer canvas:visible').first().waitFor();
  await l('#open-navigator').click();
  await l('#navigation-search').fill('facility backup');
  await l('[data-navigation-result]').filter({hasText:'Backup control'}).first().click();
  await ready(p,'backup',1);
  await l('.return').click();
  await l('a[href*="facilities.html"]').first().click();
  await l('#stage canvas').waitFor();
  await p.close();
  console.log('PASS maintenance through allocation, Find anything and reading return');
  const mobile=await open(390,'reduce');
  const q=s=>mobile.locator(s);
  await mobile.goto(base);
  await q('.facilities-link').click();
  await ready(mobile,'control',1);
  await q('#place').selectOption('station');await ready(mobile,'station',1);
  await q('[data-level="5"]').press('Enter');await ready(mobile,'station',6);
  assert(await q('#play').isHidden());
  await q('[data-case="1"]').press('Enter');
  await q('[data-case="1"][aria-pressed=true]').waitFor();
  await stop(mobile,'station',1,2);
  await q('#cases').scrollIntoViewIfNeeded();
  await shot(mobile,'phone-station');
  await q('#mode').click();
  await ready(mobile,'station',6);
  assert.equal(await q('.renderer').innerText(),'Illustrated');
  assert.equal(await q('#phase').inputValue(),'400');
  await q('#place').selectOption('workshop');await ready(mobile,'workshop',1);
  await q('[data-level="4"]').click();await ready(mobile,'workshop',5);
  await stop(mobile,'workshop',0,5);
  const hash=new URL(mobile.url()).hash;await mobile.reload();
  await ready(mobile,'workshop',5);assert.equal(new URL(mobile.url()).hash,hash);
  await q('#next').press('Enter');
  assert.equal(await q('#phase').inputValue(),'750');
  await mobile.setViewportSize({width:320,height:740});
  await fits(mobile);
  await shot(mobile,'phone-workshop');
  await mobile.close();
  assert.deepEqual(errors,[]);
  console.log('PASS mobile reduced motion, keyboard, renderer change, restored stops, 320px layout');
}finally{
  await writeFile(join(out,'captures.json'),JSON.stringify({release,captures,errors},null,2)+'\n');
  await browser?.close();
  server.close();
}
