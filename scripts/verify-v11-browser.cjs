/** Exercise the served application, including repeated changes in one loaded viewer.
 * Requires Playwright. Set ANATOMY_URL to a served build directory with trailing slash.
 */
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.ANATOMY_URL||'http://localhost:8843/';
const errors=[];
const options={viewport:{width:390,height:844},reducedMotion:'reduce'};

async function open(browser,url){
  const p=await browser.newPage(options);
  p.setDefaultTimeout(7000);
  p.on('pageerror',e=>errors.push([p.url(),e.stack?.slice(0,360)||e.message]));
  await p.goto(base+url);
  return p;
}

async function journeys(browser){
  const p=await open(browser,'index.html');
  const {JOURNEYS,tripAt}=await import('../dist/journeys.js');
  const {journeyFrame}=await import('../dist/journey-figures.js');
  await p.locator('#viewer canvas').first().waitFor();
  async function check(key){
    const {step}=tripAt(key);
    const link=new URL(p.url());
    const [, ,view,part,variant='default']=link.hash.slice(1).split('/');
    assert.equal(link.searchParams.get('trip'),key);
    assert.deepEqual([view,part,variant],[step.view,step.component,step.variant],key);
    assert.equal(await p.locator('#trip-copy h2').innerText(),step.question,key);
    assert.equal(await p.locator('#trip-strip [aria-current=step]').getAttribute('data-trip'),key);
    assert.equal(await p.locator('#trip-copy .trip-restore').count(),0,key);
    const figure=p.locator('#trip-copy [data-journey-figure="'+key+'"]');
    assert(await figure.locator('svg[role=img]').isVisible(),key+' missing figure');
    assert.equal(await figure.locator('svg').getAttribute('aria-label'),step.question);
    if(step.view==='depot-overview'){
      const visited=new Set();
      for(const road of ['H1','S1','S2','W','S3','H2']){
        await figure.locator('[data-road="'+road+'"]').click();
        assert.equal(await figure.locator('button[aria-pressed=true]').getAttribute('data-road'),road);
        assert.equal(await figure.locator('figcaption a[href$="#page=27"]').count(),road==='W'?1:0);
        visited.add(await figure.locator('figcaption').textContent());
      }
      assert.equal(visited.size,6);
    }
    const {frames}=journeyFrame(key);
    if(frames.length){
      await figure.locator('.trip-keyframes:visible').waitFor();
      assert.equal(await figure.locator('[data-study-moment]').count(),frames.length,key);
      for(const [fraction] of [frames[0],frames.at(-1)]){
        const control=figure.locator('[data-study-moment="'+fraction+'"]');
        await control.click();
        assert.equal(await control.getAttribute('aria-pressed'),'true',key+' at '+fraction);
        assert.equal(await figure.locator('figcaption').textContent(),journeyFrame(key,fraction).caption,key);
      }
    }
    assert.equal(await p.locator('#model-error').isVisible(),false,key);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key);
  }
  for(const j of JOURNEYS){
    await p.locator('#choose-journey').click();
    await p.locator('#journey-dialog [data-trip="'+j.id+'.0.0"]').click();
    for(let i=0;i<j.stages.length;i++){
      const key=j.id+'.'+i+'.0';
      if(i)await p.locator('#trip-copy .journey-actions [data-trip="'+key+'"]').click();
      await check(key);
      if(j.id==='traction'&&i===3){
        await p.locator('#scenario-buttons [data-experiment="isolated"]').click();
        assert.equal(await p.locator('#trip-strip button:disabled').count(),2);
        assert.equal(await p.locator('#trip-copy .journey-actions').count(),0);
        assert(!(await p.locator('#trip-copy').innerText()).includes('inverter supplies'));
        await p.locator('#trip-copy .trip-restore').click();
        await check(key);
      }
      if(j.id==='points'&&i===2){
        const cases=p.locator('#scenario-buttons');
        await cases.locator('[data-variant="detector-missing"]').click();
        await check('points.2.2');
        assert.equal(await p.locator('#trip-strip button:disabled').count(),2);
        await cases.locator('[data-variant="unproved"]').click();
        assert.equal(await p.locator('#trip-strip button:disabled').count(),2);
        await cases.locator('[data-variant="proved"]').click();
        await check(key);
      }
      if(!j.stages[i].choices)continue;
      const alt=j.id+'.'+i+'.'+(1<<i);
      await p.locator('#trip-copy .journey-options [data-trip="'+alt+'"]').click();
      if(journeyFrame(key).frames.length)assert.equal(await p.locator('#trip-copy [data-study-moment="1"]').getAttribute('aria-pressed'),'true',alt+' retain position');
      await check(alt);
      if(j.id==='points'&&i===1){
        await p.locator('#trip-strip [data-trip="points.2.2"]').click();
        await check('points.2.2');
        await p.reload();
        await p.locator('#trip-copy h2').waitFor();
        await check('points.2.2');
        assert.equal(await p.locator('#trip-strip button:disabled').count(),2);
        await p.locator('#trip-strip [data-trip="points.1.2"]').click();
      }else{
        await p.reload();
        await p.locator('#trip-copy h2').waitFor();
        await check(alt);
      }
      await p.locator('#trip-copy .journey-options [data-trip="'+key+'"]').click();
      await check(key);
    }
    await p.locator('[data-leave-trip]').click();
    assert.equal(await p.locator('#trip-strip').isVisible(),false);
    console.log('PASS',j.title,j.stages.length,'stages and branch reloads');
  }
  await p.close();
}

// Exercise every in-site destination published by the directory. Use popstate to
// reach the same renderer as browser history without waiting for 437 cold loads.
async function directory(browser){
  const p=await open(browser,'reading.html');
  const links=await p.evaluate(()=>[...document.querySelectorAll('a[href^="./index.html"]')].filter(a=>a.hash).map(a=>a.href));
  assert(links.length>=437);
  await p.close();
  const failed=[];
  let index=0;
  async function visit(){
    while(index<links.length){
      const batch=links.slice(index,index+24);
      index+=batch.length;
      const page=await open(browser,'index.html#explore/control/train-detection/track-circuit/track-circuit');
      await page.locator('#viewer canvas').first().waitFor();
      const failures=await page.evaluate(urls=>{
        const out=[];
        const canonical=hash=>hash.replace(/\/default$/,'');
        for(const href of urls){
          const u=new URL(href);
          history.replaceState(null,'',u.href);
          dispatchEvent(new PopStateEvent('popstate',{state:null}));
          const [section,,,id]=u.hash.slice(1).split('/');
          const detail=document.querySelector('#component-detail [data-reference]')?.dataset.reference;
          const back=document.querySelector('#entry-link')?.getAttribute('href');
          const bad=section==='explore'&&(detail!==id||back!=='./reading.html#concept-'+id);
          if(canonical(u.hash)!==canonical(location.hash)||bad||!document.querySelector('#model-error').hidden||document.documentElement.scrollWidth>innerWidth+1){
            out.push([u.hash,location.hash,bad,detail,document.documentElement.scrollWidth]);
          }
        }
        return out;
      },batch);
      failed.push(...failures);
      await page.close();
    }
  }
  await Promise.all([visit(),visit()]);
  assert.deepEqual(failed,[]);
  console.log('PASS',links.length,'reading destinations, return links and viewport checks');
}
// Use the actual row controls, including cases that leave the 3D environment.
async function comparisons(browser){
  const {VIEWS,DOMAINS,defaultVariant}=await import('../dist/model.js');
  const {comparisonFor}=await import('../dist/variant-guide.js');
  const {PROCESS_REDIRECTS}=await import('../dist/process-ui.js');
  const {domainForView}=await import('../dist/navigation.js');
  const cases=[];
  for(const [view,definition] of Object.entries(VIEWS)){
    if(PROCESS_REDIRECTS[view]||view==='station-networks')continue;
    const domain=domainForView(view,DOMAINS).id;
    const variant=defaultVariant(view);
    const comparison=comparisonFor({view,variant,platformEdge:'full-height',electrification:'fourth-rail-dc'},definition);
    if(!comparison)continue;
    const address='?platformEdge=full-height#explore/'+[domain,view,definition.component,variant].join('/');
    for(const row of comparison.rows)cases.push({view,address,id:row.id,process:row.process,kind:comparison.kind});
  }
  const failed=[];
  for(let i=0;i<cases.length;i+=24){
    const p=await open(browser,'index.html#explore/control/train-detection/track-circuit/track-circuit');
    await p.locator('#viewer canvas').first().waitFor();
    const results=await p.evaluate(list=>{
      const out=[];
      for(const {view,address,id,kind,process} of list){
        history.replaceState(null,'',address);
        dispatchEvent(new PopStateEvent('popstate',{state:null}));
        const dialog=document.querySelector('#comparison-dialog');
        const trigger=document.querySelector('#compare-cases');
        if(!trigger.hidden)trigger.click();
        const button=dialog.querySelector('[data-choose-case="'+id+'"]');
        if(!dialog.open||!button){out.push([view,id,'missing',location.hash]);dialog.close();continue;}
        if(dialog.scrollWidth>dialog.clientWidth+1)out.push([view,id,'dialog overflow']);
        button.click();
        const [,,section,,actual='default']=location.hash.slice(1).split('/');
        const chosen=kind==='electrification'?document.querySelector('#electrification-choice').value:actual;
        const ok=process?location.hash.startsWith('#processes/'+process+'/'):section===view&&chosen===id;
        if(!ok||dialog.open||!document.querySelector('#model-error').hidden||document.documentElement.scrollWidth>innerWidth+1)out.push([view,id,location.hash,chosen,document.documentElement.scrollWidth]);
      }
      return out;
    },cases.slice(i,i+24));
    failed.push(...results);
    await p.close();
  }
  assert.equal(cases.length,156);
  assert.deepEqual(failed,[]);
  console.log('PASS',cases.length,'comparison row actions across',new Set(cases.map(c=>c.view)).size,'views');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:['--disable-dev-shm-usage']});
  try{
    const groups={journeys,directory,comparisons};
    if(process.argv[2])await groups[process.argv[2]](browser);
    else for(const group of Object.values(groups))await group(browser);
  }finally{await browser.close();assert.deepEqual(errors,[]);}
})().catch(err=>{console.error(err);process.exitCode=1;});
