import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const origin=process.env.ROOT_URL||'http://127.0.0.1:8836';
const debugPort=process.env.DEBUG_PORT||'9239';
const output=process.env.CAPTURE_DIR;
if(!output)throw new Error('Set CAPTURE_DIR to a scratch directory before running browser QA');
mkdirSync(output,{recursive:true});
const targets=await (await fetch('http://127.0.0.1:'+debugPort+'/json/list')).json();
const ws=new WebSocket(targets.find(x=>x.type==='page').webSocketDebuggerUrl);
await new Promise(res=>ws.addEventListener('open',res,{once:true}));
const pending=new Map(),errors=[],issues=[];let seq=0;
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(x=>x.description||x.value));if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')issues.push(m.params.entry.text);if(!pending.has(m.id))return;const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(m.error):r(m.result);});
const call=(method,params={})=>new Promise((r,j)=>{pending.set(++seq,[r,j]);ws.send(JSON.stringify({id:seq,method,params}));});
const f=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const delay=n=>new Promise(r=>setTimeout(r,n));
const check=async expression=>{for(let i=0;i<100;i++){if(await f(expression))return;await delay(170);}throw Error(expression+' '+JSON.stringify({errors,issues,state:await f('document.body?.innerText.slice(0,900)')}));};
const image=async name=>{const {data}=await call('Page.captureScreenshot',{format:'png'});writeFileSync(output+'/'+name+'.png',Buffer.from(data,'base64'));};
const click=selector=>f(`document.querySelector(${JSON.stringify(selector)}).click()`);
await call('Page.enable');await call('Page.navigate',{url:'about:blank'});await call('Runtime.enable');await call('Log.enable');
const captures=new Set(process.env.FOCUS?.split(',')||[]);
const go=async (path,condition)=>{await call('Page.navigate',{url:'about:blank'});await call('Page.navigate',{url:origin+'/'+path});await check(condition);await delay(350);};
const studio="document.querySelector('#render-badge')?.textContent==='Studio equipment view' && !!document.querySelector('#viewer canvas')";
errors.length=issues.length=0;
const out=[];
try {
for(const [width,height] of [[1380,1000],[390,915]]){
 await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
 if(!captures.size||captures.has('point')){
 await go('index.html#learn/point-proof',studio);
 assert(await f("document.querySelector('#motion-rate')?.options.length===3"));
 assert(await f("document.querySelector('[data-camera=rear]')?.offsetWidth>0"));
 assert(await f("document.querySelector('[href*=switch-specimen]')?.offsetWidth>0"));
 await f("document.querySelector('.stage').scrollIntoView({block:'start'})");await delay(220);await image('point-'+width);
 await click('[data-camera=rear]');await delay(400);await image('point-rear-'+width);
 await click('[data-camera=isometric]');await click('#motion-next');
 assert.equal(await f("document.querySelectorAll('#motion-steps button[aria-pressed=true]').length"),1);
 out.push(width+' point journey: studio, rear and reset cameras, stepped controls, source-backed specimen link');
 }
 if(!captures.size||captures.has('specimen')){
 await go('switch-specimen/index.html',"document.body?.dataset.ready==='true'");
 assert.equal(await f("document.body.dataset.parts"),'16');assert.equal(await f("document.body.dataset.display"),'studio');
 assert.equal(await f("document.documentElement.scrollWidth<=innerWidth"),true);
 await image('specimen-'+width);
 await click('#photo');await check("!document.querySelector('#still').hidden && document.querySelector('#still').naturalWidth>0");
 await click('#photo');await check("!document.querySelector('#a').hidden");await click('#reset-view');
 if(width===1380){
 const b=await f("document.querySelector('#a').getBoundingClientRect().toJSON()");
 await call('Input.dispatchMouseEvent',{type:'mousePressed',x:b.x+b.width/2,y:b.y+b.height/2,button:'left',buttons:1,clickCount:1});
 await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:b.x+b.width/2+120,y:b.y+b.height/2+6,button:'left',buttons:1});
 await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:b.x+b.width/2+120,y:b.y+b.height/2+6,button:'left',buttons:0,clickCount:1});
 await image('specimen-orbit');await click('#reset-view');
 }
 await click('#steps button:last-child');assert.equal(await f("document.querySelector('#proof').textContent"),'Reverse proved');
 await click('#fault');assert.equal(await f("document.querySelector('#proof').textContent"),'No end indication');
 await click('#fault');await click('#reverse');await click('#steps button:last-child');assert.equal(await f("document.querySelector('#proof').textContent"),'Normal proved');
 await click('#under');assert.match(await f("document.querySelector('#desc').textContent"),/below the stock rail foot/);await check("document.querySelector('#underSection').naturalWidth>0");
 await f("document.querySelector('#underSection').scrollIntoView({block:'center'})");await delay(180);await image('below-rail-'+width);await f("scrollTo(0,0)");
 await f("const rate=document.querySelector('#speed');rate.value='.5';rate.dispatchEvent(new Event('change'))");
 await click('#play');await delay(650);assert((await f("+document.querySelector('#progress').value"))>0);
 await click('#play');const paused=await f("+document.querySelector('#progress').value");await delay(240);assert.equal(await f("+document.querySelector('#progress').value"),paused);
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await check("document.querySelector('#play').disabled");await click('#steps button:nth-child(3)');assert.equal(await f("document.querySelector('#proof').textContent"),'No end indication');
 await call('Emulation.setEmulatedMedia',{features:[]});
 out.push(width+' specimen: 16 groups, both throw directions, mismatch, section, slow play, pause, reduced motion steps');
 }
 if(!captures.size||captures.has('plug-door')){
   await go('index.html#explore/depot/depot-components',studio);
   await click('[data-variant=doors]');
   await check("document.querySelector('#motion-steps button:nth-child(2)')");
   await click('[data-variant=sliding-plug]');
   await check("location.hash.endsWith('/sliding-plug')");
   await check("Array.from(document.querySelectorAll('#motion-steps button')).some(b=>b.textContent.includes('Outboard'))");
   assert(await f("document.documentElement.scrollWidth<=innerWidth"));
   await f("document.querySelector('.stage').scrollIntoView({block:'start'})");
   await click('#motion-steps button:first-child');await delay(300);await image('plug-closed-'+width);
   await click('#motion-steps button:nth-child(2)');await delay(300);await image('plug-outboard-'+width);
   await click('#motion-steps button:nth-child(3)');await delay(300);await image('plug-open-'+width);
   await click('#motion-steps button:last-child');await delay(300);await image('plug-return-'+width);
   await click('[data-variant=doors]');
   await check("location.hash.endsWith('/doors')");
   out.push(width+' plug door: compare straight-sliding rig, closed, outward, open and return steps');
 }
 if(!captures.size||captures.has('detection')){
   await go('index.html#explore/control/train-detection/axle-counter/axle-counter',studio);
   assert.equal(await f("document.querySelector('#axle-readout').hidden"),false);
   await click('#wheel-head-camera');
   await f("document.querySelector('.stage').scrollIntoView({block:'start'})");await delay(320);
   await image('mounted-sensor-'+width);
   await click('[data-camera=isometric]');
   await click('#motion-steps button:last-child');
   assert.deepEqual(await f("[...document.querySelectorAll('#axle-readout dd')].map(x=>x.textContent)"),['2','2','0','Clear']);
   await click('[data-variant=axle-counter-stopped]');
   await check("location.hash.endsWith('/axle-counter-stopped')");
   assert.equal(await f("document.querySelector('#axle-entered').textContent"),'0');
   await click('#motion-steps button:last-child');
   assert.deepEqual(await f("[...document.querySelectorAll('#axle-readout dd')].map(x=>x.textContent)"),['2','1','1','Occupied']);
   await f("document.querySelector('#axle-readout').scrollIntoView({block:'center'})");
   await image('detected-counts-'+width);
   await click('#motion-steps button:nth-child(2)');
   assert.equal(await f("document.querySelector('#axle-remaining').textContent"),'1');
   await click('#motion-steps button:last-child');
   assert.equal(await f("document.querySelector('#axle-section').textContent"),'Occupied');
   assert(await f("document.documentElement.scrollWidth<=innerWidth"));
   await click('[data-variant=balise]');
   assert.equal(await f("document.querySelector('#axle-readout').hidden"),true);
   out.push(width+' axle counter: complete vs interrupted, forward/backward replay and no count overlay on balise');
 }
 if(!captures.size||captures.has('gallery')){
   await go('studio/index.html',"document.querySelectorAll('article').length===13 && document.querySelector('article img').naturalWidth>0");
   assert(await f("document.documentElement.scrollWidth<=innerWidth"));
   await image('gallery-'+width);
   await check("document.querySelectorAll('.directory-area li a').length>75");
   const directory=await f("[...document.querySelectorAll('.directory-area li a')].map(x=>[x.textContent,x.href])");
   assert.equal(directory.length, new Set(directory.map(x=>x[1])).size);
   assert(directory.some(([name,url])=>name.includes('second axle stays')&&url.endsWith('/axle-counter-stopped')));
   const links=await f("[...document.querySelectorAll('article .action')].map(x=>x.getAttribute('href'))");
   for(const link of links){assert.equal(typeof link,'string');}
   const interior=await f("document.querySelector('#air-compressor .action').href");
   await click('#air-compressor .action');await check(studio);assert.equal(await f('location.hash'),new URL(interior).hash);
   out.push(width+' studio gallery: thirteen rendered exhibits and deep link into the compressor');
 }
 if(width===1380&&(!captures.size||captures.has('atlas'))){
 for(const [domain,view] of [['track','rail-fastening'],['track','turnout'],['vehicle','bogie'],['vehicle','services'],['power','substation'],['station','station-plant'],['station','ventilation-unit'],['depot','depot-workshop'],['operations','occ-equipment'],['communications','communications-network'],['control','train-detection'],['power','power-switchgear'],['station','platform-interface'],['track','track-support']]){
 await go('index.html#explore/'+domain+'/'+view,studio);
 await f("document.querySelector('.stage').scrollIntoView({block:'start'})");await delay(260);await image(view+'-1380');
 out.push('1380 '+view+': studio screenshot');
 }
 }
}
if(captures.has('all-equipment')){
 await call('Emulation.setDeviceMetricsOverride',{width:1180,height:850,deviceScaleFactor:1,mobile:false});
 await go('studio/index.html',"document.querySelectorAll('.directory-area li a').length>75");
 const urls=await f("[...document.querySelectorAll('.directory-area li a')].map(a=>a.href)");
 await go('index.html',studio);
 for(const u of urls){
   const parsed=new URL(u),route=parsed.hash;
   if(parsed.search)await call('Page.navigate',{url:u});else await f(`location.hash=${JSON.stringify(route)}`);
   const wanted=route.split('/').filter(Boolean),variant=wanted[4];
   await check(`location.hash.startsWith(${JSON.stringify(wanted.slice(0,3).join('/'))}) && ${studio} && document.querySelector('#discovery-home')?.hidden!==false`);
   // Some aliases canonicalize the primary component; the selected equipment
   // view and nondefault variant must survive the user's click.
   if(variant!=='default')await check(`location.hash.endsWith(${JSON.stringify('/'+variant)})`);
   assert(!(await f("!document.querySelector('#model-error').hidden")),u);
 }
 out.push(urls.length+' directory equipment destinations rendered with their in-scope variants');
}
if(!captures.size||captures.has('fallback')){
 await go('index.html?viewStyle=illustrated#learn/point-proof',"document.querySelector('#render-badge')?.textContent==='Illustrated teaching model'");
 out.push('illustrated fallback preserves point lesson');
 await go('index.html#learn/point-proof',studio);
 assert.equal(await f(`(()=>{const canvas=document.querySelector('#viewer canvas'),gl=canvas.getContext('webgl2'),ext=gl?.getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();return true;})()`),true);
 await check("!document.querySelector('#model-error').hidden");
 await click('#illustrated-recovery');
 await check("document.querySelector('#render-badge')?.textContent==='Illustrated teaching model'");
 assert.equal(await f("location.hash.startsWith('#learn/point-proof')"),true);
 out.push('actual WebGL loss: illustrated recovery retains the point lesson');
}
assert.deepEqual(errors,[]);
assert.deepEqual(issues.filter(x=>!/favicon/.test(x)),[]);
} finally {writeFileSync(output+'/receipt.json',JSON.stringify({out,errors,issues},null,2)+'\n');console.log(out.join('\n'));ws.close();}
