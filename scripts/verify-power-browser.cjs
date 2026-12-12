const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.ANATOMY_URL || 'http://127.0.0.1:8843/';

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:['--disable-gpu']});
  try{
    const errors=[];
    const page=await browser.newPage({reducedMotion:'reduce'});
    page.on('pageerror',error=>errors.push(error.message));
    // Opening each study from a fresh page did not exercise diagram ownership.
    // Switch in both directions through the production search from one tab.
    await page.goto(base+'#explore/power/power-transformer/transformer');
    for(const width of [1220,390]){
      await page.setViewportSize({width,height:840});
      for(const view of ['rectifier','transformer']){
        await page.locator('#open-navigator').click();
        await page.locator('#navigator-dialog input').fill(view+' assembly');
        await page.locator('[data-navigation-result]').first().click();
        const selected=page.locator('[data-electrical-view="power-'+view+'"]');
        await selected.waitFor({timeout:10000});
        assert.equal(await page.locator('.electrical-principle').count(),1);
        assert.equal(await page.locator('#component-detail [data-reference]').getAttribute('data-reference'),view);
        assert.match(await selected.locator('#electrical-reading').innerText(),view==='rectifier'?/→ load →/:/Primary/);
        assert(new URL(page.url()).hash.includes('/power-'+view+'/'));
        assert.deepEqual(errors,[]);
      }
    }
    for(const view of ['rectifier','transformer']){
      await page.goto(base+'#explore/power/power-'+view+'/'+view);
      const panel=page.locator('.electrical-principle');
      const angles=panel.locator(view==='rectifier'?'[aria-label=Peak] button':'.electrical-presets button');
      await angles.first().waitFor();
      assert.equal(await angles.count(),6);
      for(const width of [1220,390]){
        await page.setViewportSize({width,height:840});
        for(let i=0;i<6;i++){
          if(view==='rectifier'){
            const handover=panel.locator('[aria-label=Handover] button').nth(i);
            await handover.click();
            const atBoundary=await panel.locator('#electrical-reading').innerText();
            assert.match(atBoundary,/86.6%/);
            assert(atBoundary.includes(i%2?'upper bus':'lower bus'),atBoundary);
            assert.equal(await handover.getAttribute('aria-pressed'),'true');
          }
          const angle=angles.nth(i);
          await angle.click();
          await angle.evaluate(button=>new Promise(resolve=>requestAnimationFrame(resolve)));
          assert.equal(await angle.getAttribute('aria-pressed'),'true');
          const reading=await panel.locator('#electrical-reading').innerText();
          if(view==='rectifier'){
            const [high,low]=['AC','BC','BA','CA','CB','AB'][i];
            assert(reading.includes(high+' → load → '+low));
            assert.match(reading,/100.0%/);
            assert(!reading.includes(' tie '));
            assert.equal(await panel.locator('.conducting').count(),2);
            for(const diode of [high+'+',low+'-'])assert(await panel.locator(`[data-diode="${diode}"].conducting`).isVisible());
          }else{
            assert(reading.split(' · ')[0].endsWith(['1.00','0.71','0.00','-1.00','0.00','1.00'][i]));
          }
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS 4 electrical diagram changes through search and 36 paused electrical samples across desktop and phone widths.');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
