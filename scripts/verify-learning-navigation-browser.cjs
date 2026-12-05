const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.ANATOMY_URL || 'http://127.0.0.1:8843/';
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:['--use-angle=swiftshader']});
  try{
    for(const [width,height,reducedMotion] of [[1440,960,'no-preference'],[390,844,'reduce']]){
      const page = await browser.newPage({viewport:{width,height},reducedMotion});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base,{waitUntil:'domcontentloaded'});
      await page.getByRole('button',{name:'Learn',exact:true}).click();
      await page.waitForURL(u=>u.hash==='#learn');
      assert.equal(await page.locator('#learn-index [data-lesson]').count(),32);
      assert.equal(await page.evaluate(()=>document.activeElement.id),'learn-index-title');
      await page.reload();await page.locator('#learn-index:not([hidden])').waitFor();
      const lesson=page.locator('#learning-paths button').filter({hasText:'Follow a point machine'});
      await lesson.click();await page.waitForURL(u=>u.hash==='#learn/point-proof');
      await page.locator('#quick-step:enabled').waitFor({timeout:25000});
      assert(await page.locator('#motion-entry').isVisible());
      const prior = await page.locator('#phase-value').innerText();
      if(reducedMotion==='reduce'){
        assert.equal(await page.locator('#quick-play').isVisible(),false);
        await page.locator('#quick-step').click();
      }else{
        await page.locator('#quick-play').click();
        await page.waitForFunction(()=>document.querySelector('#quick-play').getAttribute('aria-pressed')==='true');
        await page.waitForTimeout(1250);
        await page.locator('#quick-play').click();
      }
      const current = await page.locator('#phase-value').innerText();
      if(current===prior)await page.locator('#quick-step').click();
      assert.notEqual(await page.locator('#phase-value').innerText(),prior);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      await page.getByRole('button',{name:'Learn',exact:true}).click();await page.waitForURL(u=>u.hash==='#learn');
      await page.getByRole('button',{name:'Browse the reference index'}).click();await page.locator('#reference-page:not([hidden])').waitFor();
      await page.locator('#reference-page .reference-return').click();await page.waitForURL(u=>u.hash==='#learn');
      assert.deepEqual(errors,[]);
      console.log(`PASS ${width}px: Learn, named lesson, playback or stepping, accessible reference return, and no overflow`);
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
