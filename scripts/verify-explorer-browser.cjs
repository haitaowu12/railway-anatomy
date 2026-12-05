const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const path=require('node:path');
const {mkdirSync}=require('node:fs');
const base=process.env.ANATOMY_URL || 'http://127.0.0.1:8819/build/';
const artifact=process.env.ARTIFACT_DIR || path.join(require('node:os').tmpdir(),'railway-anatomy-browser');
mkdirSync(artifact,{recursive:true});
async function expectTitle(page,re){await page.waitForFunction(({pattern,flags})=>new RegExp(pattern,flags).test(document.querySelector('#scene-title')?.textContent||''),{pattern:re.source,flags:re.flags});}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:['--disable-dev-shm-usage','--use-angle=swiftshader']});
  try{for (const [kind,viewport] of [['desktop',{width:1440,height:960}],['mobile',{width:390,height:844}]]){
    const page=await browser.newPage({viewport,hasTouch:kind==='mobile',reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const view=async(url='index.html')=>page.goto(base+url,{waitUntil:'domcontentloaded'});
    if(process.argv.includes('--baseline')){await view();await page.waitForFunction(()=>document.querySelector('#scene-title')?.textContent.trim());await page.screenshot({path:artifact+'/before-'+kind+'.png'});continue;}
    await view();await page.locator('#study-orientation [data-destination]').first().waitFor();
    assert.equal(await page.locator('#study-orientation [data-destination]').count(),10);
    assert.equal(await page.locator('#view-choice,#equipment-choice,.parts-list').count(),0);
    await expectTitle(page,/Railway overview/);
    await page.screenshot({path:artifact+'/after-start-'+kind+'.png'});
    await page.locator('#study-orientation').scrollIntoViewIfNeeded();
    await page.screenshot({path:artifact+'/after-destinations-'+kind+'.png'});
    const button=page.locator('#study-orientation [data-destination="network-turnback"]');
    await button.focus();await button.press('Enter');
    await expectTitle(page,/turnout/i);
    await page.locator('#return-context').click();
    await expectTitle(page,/Railway overview/);
    const communications=page.locator('#study-orientation [data-destination="network-telecommunications"]');
    await communications.focus();
    await communications.press('Enter');
    await page.locator('#interfaces-page:not([hidden])').waitFor();
    await page.waitForFunction(()=>document.activeElement?.matches('#control-interface-explorer .ci-intro h2'));
    await page.locator('#interface-context-return').click();
    await expectTitle(page,/Railway overview/);
    await page.waitForFunction(()=>document.activeElement?.id==='scene-title');
    await page.locator('#study-orientation [data-destination="network-train"]').click();
    await page.waitForFunction(()=>document.activeElement?.id==="scene-title");

    await page.locator('#model-key-list button[data-component]').first().waitFor({timeout:18000});
    const part=page.locator('#model-key-list button[data-component]').first();
    const id=await part.getAttribute('data-component');
    await part.focus();await part.press('Enter');
    await page.waitForFunction(id=>location.hash.split('/').includes(id),id);
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.component),id);
    await page.locator('#read-selection').click();
    assert.equal(await page.evaluate(()=>document.activeElement.closest('#component-detail')?.id),'component-detail');
    await view('reading.html#guide-point-machine');
    assert.equal(await page.locator('#guide-point-machine .reading-picks a').count(),2);
    await page.locator('#guide-point-machine').getByText('Open the guided study', {exact:false}).click();
    await expectTitle(page,/point machine/i);
    await page.locator('[data-variant="unproved"]').waitFor();
    const set=async id=>{const b=page.locator(`[data-variant="${id}"]`);await b.click();};
    const follow=()=>page.locator('[data-point-chapter="interlocking"]').click();
    const back=()=>page.locator('[data-point-chapter="mechanism"]').click();
    for(const [id,copy] of [['unproved','unproved'],['detector-missing','detector-missing']]){
      await set(id);
      await follow();
      await page.waitForURL(u=>u.searchParams.get('pointCase')===copy&&u.searchParams.get('pointChapter')==='interlocking');
      const shared=page.url();
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator('[data-point-chapter="interlocking"][aria-current="step"]').waitFor();
      assert.equal(new URL(page.url()).searchParams.get('pointCase'),new URL(shared).searchParams.get('pointCase'));
      assert.match(await page.locator('#point-journey').textContent(),/Compare a separate wheel route/);
      assert.match(await page.locator('#point-wheel-boundary').innerText(),/setting A proved/);
      await page.locator('#point-journey [data-turnout-start]').click();
      await page.waitForURL(u=>u.hash==='#learn/turnout-wheels'&&!u.searchParams.has('turnoutRoute'));
      await page.locator('#point-journey [data-return-explore]').click();
      await page.waitForURL(u=>u.searchParams.get('pointCase')===copy&&u.searchParams.get('pointChapter')==='interlocking');
      await page.locator('#point-journey [data-reading-guide="point-machine"]').click();
      await page.locator('#reading-point-machine[open] .reading-picks a').first().waitFor();
      assert.equal(await page.evaluate(()=>document.activeElement.closest('#reading-point-machine')?.id),'reading-point-machine');
      await page.locator('#reference-page .reference-return').click();
      await page.waitForURL(u=>u.searchParams.get('pointCase')===copy&&u.searchParams.get('pointChapter')==='interlocking');
      await back();
    }
    await set('proved');await follow();
    await page.locator('[data-turnout-start]').click();
    await page.waitForURL(u=>u.hash==='#learn/turnout-wheels'&&u.searchParams.get('turnoutRoute')==='diverging');
    await page.screenshot({path:artifact+'/after-wheel-route-'+kind+'.png'});
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
    assert.equal(overflow,false);
    assert.deepEqual(errors,[]);
    console.log(kind+': destination/home, keyboard part/focus, official reading links, three cases, copied link, and wheels route pass');
    await page.close();
  }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
