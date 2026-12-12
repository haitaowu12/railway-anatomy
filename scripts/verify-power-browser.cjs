const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.ANATOMY_URL || 'http://127.0.0.1:8843/';

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:['--disable-gpu']});
  try{
    const errors=[];
    const page=await browser.newPage({reducedMotion:'reduce'});
    page.on('pageerror',error=>errors.push(error.message));
    for(const view of ['rectifier','transformer']){
      await page.goto(base+'#explore/power/power-'+view+'/'+view);
      const panel=page.locator('.electrical-principle');
      const angles=panel.locator('.electrical-presets button');
      await angles.first().waitFor();
      assert.equal(await angles.count(),6);
      for(const width of [1220,390]){
        await page.setViewportSize({width,height:840});
        for(let i=0;i<6;i++){
          const angle=angles.nth(i);
          await angle.click();
          await angle.evaluate(button=>new Promise(resolve=>requestAnimationFrame(resolve)));
          assert.equal(await angle.getAttribute('aria-pressed'),'true');
          const reading=await panel.locator('#electrical-reading').innerText();
          if(view==='rectifier'){
            const [high,low]=['AC','BC','BA','CA','CB','AB'][i];
            assert(reading.includes(high+' → load → '+low));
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
    console.log('PASS 24 paused electrical samples across desktop and phone widths.');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
