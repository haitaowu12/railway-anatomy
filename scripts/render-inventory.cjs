// Serve dist/ with python -m http.server 8718 --directory dist --bind 127.0.0.1
// BROWSER_EXECUTABLE=/path/to/chromium node scripts/render-inventory.cjs
// Default is illustrated at one desktop viewport. STUDIO=1 selects Studio.
// The manifest distinguishes public process/interface redirects from physical views.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path');
const dir=process.env.ARTIFACT_DIR||path.join(require('node:os').tmpdir(),'rail-inventory');
const base=process.env.ANATOMY_URL||'http://127.0.0.1:8718/';
const phase=Number(process.env.PHASE||.57);
const studio=process.env.STUDIO==='1';
const viewport={width:1190,height:900};
(async()=>{
 const {VIEWS,DOMAINS}=await import('../dist/model.js');
 const {processFor}=await import('../dist/process-ui.js');
 const {domainForView}=await import('../dist/navigation.js');
 const cases=Object.entries(VIEWS).flatMap(([view,v])=>(v.variants?.length?v.variants:[{id:'default'}]).map(x=>{
   const component=x.component||v.component,variant=x.id,domain=domainForView(view,DOMAINS,v.domain).id;
   const expectedProcess=processFor(view,component,variant);
   return {domain,view,component,variant,expectedProcess};
 }));
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:['--disable-gpu','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 fs.mkdirSync(dir,{recursive:true});
 const records=[],failures=[];
 let next=0;
 async function worker(){
   let page,errors=[],age=0;
   // Bound retained canvas and browser allocations when rendering long inventories.
   async function openPage(){
     if(page)await page.close();
     age=0;page=await browser.newPage({viewport,reducedMotion:'reduce'});
     await page.addInitScript(()=>localStorage.clear());
     page.setDefaultTimeout(12000);
     page.on('pageerror',e=>errors.push(e.message));
   }
   while(next<cases.length){
     const i=next++,job=cases[i],{domain,view,component,variant,expectedProcess}=job;
     const name=String(i+1).padStart(3,'0')+'_'+view+'_'+variant;
     const file=name+'.jpg',url=new URL(base);
     if(!studio)url.searchParams.set('viewStyle','illustrated');
     url.searchParams.set('presentation','equipment');
     url.hash=['explore',domain,view,component,variant].join('/');
     if(!page||age>=7)await openPage();
     age++;
     fs.rmSync(path.join(dir,file),{force:true});
     const rec=records[i]={...job,file};
     errors=[];
     try{
       await page.goto(url.href,{waitUntil:'domcontentloaded'});
       await page.waitForFunction(()=>history.state?.railway&&(!document.querySelector('#loading')||history.state.railway.page!=='explore'));
       Object.assign(rec,await page.evaluate(async fraction=>{
         const $=s=>document.querySelector(s);
         const {page,view,variant,component,presentation,processId,processStep}=history.state.railway;
         const kind=page==='explore'?presentation:page;
         const pins=$('#toggle-pins');
         if(kind==='equipment'&&pins.getAttribute('aria-pressed')==='true')pins.click();
         const el=$('#phase');
         // Seeking these two electrical lessons would switch the page from hardware to its circuit.
         const circuit=kind==='equipment'&&['power-transformer','power-rectifier'].includes(view);
         const seek=page==='explore'&&!el.disabled&&!circuit;
         if(seek){
           el.value=fraction;el.dispatchEvent(new Event('input',{bubbles:true}));
         }
         await document.fonts.ready;
         await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));
         return {kind,actual:{page,view,variant,component,processId,processStep},route:location.hash,
           renderer:page==='explore'?$('#render-badge').textContent:null,phase:seek?Number(el.value):null};
       },phase));
       const target={equipment:'#viewer',connections:'#connections-view .topology-diagram',interfaces:'.ci-diagram',processes:'.process-diagram'}[rec.kind];
       await page.locator(target).first().screenshot({path:path.join(dir,file),quality:91,animations:'disabled'});
       const expectedPage=expectedProcess?'processes':view==='station-networks'?'interfaces':'explore';
       if(rec.actual.page!==expectedPage||expectedProcess&&rec.actual.processId!==expectedProcess||
         expectedPage==='explore'&&(rec.actual.view!==view||rec.actual.variant!==variant))errors.push('route mismatch');
       if(rec.kind==='equipment'&&!rec.renderer.includes(studio?'Studio':'Illustrated'))errors.push('unexpected renderer');
     }catch(e){age=7;errors.push(e.message.slice(0,220));}
     rec.errors=[...errors];if(errors.length)failures.push(name);
     console.log(name,rec.kind,rec.route,...errors);
   }
   if(page)await page.close();
 }
 try{
   const workers=Number(process.env.WORKERS||4);
   if(!Number.isInteger(workers)||workers<1||!(phase>=0&&phase<=1))throw Error('Choose positive integer WORKERS and PHASE between 0 and 1.');
   await Promise.all(Array.from({length:workers},worker));
   const sheet=await browser.newPage();
   const groupSize=16;
   for(let start=0;start<records.length;start+=groupSize){
     const batch=records.slice(start,start+groupSize);
     const panel=batch.map(({file,kind})=>{
       const p=path.join(dir,file);
       return {title:file.slice(0,-4)+' · '+kind,src:fs.existsSync(p)?'data:image/jpeg;base64,'+fs.readFileSync(p).toString('base64'):''};
     });
     await sheet.setViewportSize({width:1536,height:Math.ceil(panel.length/4)*263});
     const stats=await sheet.evaluate(async panel=>{
       document.body.innerHTML='';
       document.body.style='display:grid;grid-template-columns:repeat(4,384px);margin:0;background:#eef2f5;color:#132a40;font:13px sans-serif';
       return Promise.all(panel.map(async ({title,src})=>{
         const d=document.body.appendChild(document.createElement('div'));
         d.style='height:263px;text-align:center';d.textContent=title;
         if(!src)return null;
         const img=new Image();img.src=src;await img.decode();
         img.style='width:380px;height:239px;display:block;object-fit:contain;margin:auto;background:white';d.prepend(img);
         const c=document.createElement('canvas');c.width=180;c.height=120;
         const ctx=c.getContext('2d');ctx.drawImage(img,0,0,180,120);
         const data=ctx.getImageData(0,0,180,120).data;
         let dark=0;
         for(let j=0;j<data.length;j+=4)if(data[j]+data[j+1]+data[j+2]<530)dark++;
         return {width:img.width,height:img.height,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,inkFraction:dark/(180*120)};
       }));
     },panel);
     batch.forEach((r,j)=>{
       r.pixels=stats[j];
       if(stats[j]&&stats[j].inkFraction<.001){r.errors.push('nearly blank');failures.push(r.file);}
     });
     await sheet.screenshot({path:path.join(dir,'sheet-'+String(1+start/groupSize).padStart(2,'0')+'.jpg'),quality:92});
   }
   const counts={};for(const r of records)counts[r.kind]=(counts[r.kind]||0)+1;
   const summary={views:Object.keys(VIEWS).length,cases:records.length,counts,failures};
   fs.writeFileSync(path.join(dir,'inventory.json'),JSON.stringify({summary,viewport,phase,studio,records},null,2));
   console.log(summary);
   if(failures.length)process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
