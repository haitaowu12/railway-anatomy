// Run against a local dist/ or build/ server. No third-party links are opened.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.ANATOMY_URL || 'http://127.0.0.1:8843/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:['--use-angle=swiftshader']});
 try{
  for(const [width,javaScriptEnabled] of [[1320,true],[390,true],[320,false]]){
   const page=await browser.newPage({viewport:{width,height:844},javaScriptEnabled,reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   page.setDefaultTimeout(15000);
   await page.goto(new URL('reading.html',base).href);
   await page.evaluate(()=>document.fonts.ready);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal(await page.locator('#find-reading').isVisible(),javaScriptEnabled);
   if(javaScriptEnabled){
    await page.locator('#reading-query').fill('point machine');
    await page.locator('#reading-results a').first().click();
   }else{
    await page.locator('#contents a[href="#domain-track"]').click();
    await page.locator('#concept-track-point-machine summary').click();
   }
   await page.locator('#concept-track-point-machine details[open]').waitFor();
   await page.locator('#concept-track-point-machine a[href="#PM01"]').click();
   await page.waitForURL(url=>url.hash==='#PM01');
   const top=await page.locator('#PM01').evaluate(el=>el.getBoundingClientRect().top);
   assert(top>=await page.locator('.site-header').evaluate(el=>el.offsetHeight)&&top<300,'Source hidden behind header');
   await page.locator('#PM01 .uses summary').click();
   await page.locator('#PM01 .uses a[href="#guide-point-machine"]').click();
   await page.waitForURL(url=>url.hash==='#guide-point-machine');
   if(javaScriptEnabled){
    await page.locator('#find-reading').click();
    await page.locator('#reading-clear').click();
    await page.locator('#reading-kind').selectOption('process');
    assert.equal(await page.locator('#reading-results a').count(),await page.locator('#processes article').count());
    await page.goto(new URL('reading.html#concept-platform-radar',base).href);
    await page.locator('#concept-platform-radar .study').click();
    await page.waitForURL(url=>url.hash.includes('/platform-radar/')&&url.searchParams.get('platformSensor')==='radar');
    await page.waitForFunction(()=>history.state?.railway?.platformSensor==='radar');
    await page.goBack();
    await page.locator('#concept-platform-radar details[open]').waitFor();
   }
   assert.deepEqual(errors,[]);await page.close();
   console.log(`PASS reading, sources and return navigation at ${width}px, JavaScript ${javaScriptEnabled?'enabled':'disabled'}`);
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
