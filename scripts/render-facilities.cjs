// Produce repeatable contact sheets of the production viewer without application chrome.
// Serve dist/ with any local HTTP server and set ANATOMY_URL to its address.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path');
const base=process.env.ANATOMY_URL||'http://127.0.0.1:8843/';
const dir=process.env.ARTIFACT_DIR||path.join(require('node:os').tmpdir(),'facilities');
const views=['station','station-networks','station-plant','fire-systems','tunnel-ventilation','ventilation-unit','operations-centre','occ-workplace','occ-equipment','platform-interface','accessible-journey','edge-screen-study','air-handler-section','station-lift-reference','jm-axial-fan','ek-eu-damper'];
const w=720,h=446;
(async()=>{
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:['--disable-gpu','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
 const p=await browser.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/facility-sheet',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><div id="model" style="height:100vh"></div><script type="importmap">{"imports":{"three":"./vendor/three.module.js"}}</script>'}));
 await p.goto(new URL('facility-sheet',base).href);
 const rows=await p.evaluate(async ({views,selected,studio})=>{
   const {createViewer}=await import('./viewer.js');
   const {VIEWS,cutawayFor}=await import('./model.js');
   window.v=createViewer(document.querySelector('#model'),{initialView:'station',realistic:studio});
   return views.filter(id=>!selected.length||selected.includes(id)).flatMap(id=>VIEWS[id].variants.filter(x=>x.presentation!=='process'&&!['handover','incident'].includes(x.id)).map(x=>({id,variant:x.id,cutaway:cutawayFor(id)})));
 },{views,selected:process.argv.slice(2),studio:process.env.STUDIO==='1'});
 const images=[];
 for(const {id,variant,cutaway} of rows){
   const mode=await p.evaluate(async ({id,variant,cutaway,camera,phase})=>{
     v.setView(id);v.setVariant(variant);v.setCutaway(cutaway);
     v.setPlatform({platformEdge:'full-height',platformSensor:'lidar'});v.setPhase(phase);v.setCameraPreset(camera);
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
     return v.getRenderDiagnostics().renderer;
   },{id,variant,cutaway,camera:process.env.CAMERA||'isometric',phase:Number(process.env.PHASE||2.6)});
   const name=id+'_'+variant;
   const jpeg=await p.screenshot({path:path.join(dir,name+'.jpg'),quality:89,type:'jpeg'});
   images.push({name,src:'data:image/jpeg;base64,'+jpeg.toString('base64')});
   console.log(name,mode);
 }
 if(errors.length)throw Error(errors.join('; '));
 await p.close();
 for(let start=0;start<images.length;start+=9){
   const batch=images.slice(start,start+9);
   const sheet=await browser.newPage({viewport:{width:1200,height:Math.ceil(batch.length/3)*280}});
   await sheet.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(3,1fr);font:16px sans-serif">'+batch.map(({name,src})=>'<div><img width="398" src="'+src+'"><br>'+name+'</div>').join('')+'</body>');
   await sheet.screenshot({path:path.join(dir,'sheet-'+start+'.jpg'),quality:92,type:'jpeg'});await sheet.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
