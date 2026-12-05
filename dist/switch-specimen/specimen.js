import * as T from 'three';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {evaluate,stages} from './motion.js';
const $=id=>document.getElementById(id),panels=[];
function resource(path) {
 const url=new URL(path,import.meta.url);
 url.search=new URL(import.meta.url).search;
 return url;
}
const [brief,track]=await Promise.all(['./brief.json','./track.json'].map(async path=>(await fetch(resource(path))).json()));
const response=await fetch(resource('./model.json.gz'));
if (!response.ok) throw new Error('The model could not load');
const assembly=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
const defs={paint:[0x4b565a,.42,.62],steel:[0x9a9c94,.38,.78],chrome:[0xb3b8be,.27,.87],bronze:[0x947248,.43,.62],dark:[0x272e34,.64,.30],copper:[0xbc7948,.34,.82],rubber:[0x232728,.89,.02],ivory:[0xbfa98e,.58,.15],sleeper:[0x71604f,.96,.01],rust:[0x61463b,.75,.39],red:[0x983e30,.51,.2]};
let seed=7452;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
function finish(grain){
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),ii=x.createImageData(128,128);
 for(let y=0;y<128;y++)for(let z=0;z<128;z++){const q=4*(128*y+z),v=200+(rng()-.45)*grain*.55+(rng()-.5)*grain+10*Math.sin(y*.7+z*.08);ii.data.set([v,v,v,255],q);}
 x.putImageData(ii,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);return t;
}
const bump=finish(54);
function mat(k){const [color,roughness,metalness]=defs[k]??defs.steel;return new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});}
const mats=Object.fromEntries(Object.keys(defs).map(k=>[k,mat(k)]));
for(const k of ['paint','sleeper','rust']){mats[k].roughnessMap=bump;mats[k].bumpMap=bump;mats[k].bumpScale=k==='paint'?.002:.013;}
function textureEnvironment(renderer){const n=256,c=document.createElement('canvas');c.width=n*2;c.height=n;const ctx=c.getContext('2d');let gradient=ctx.createLinearGradient(0,0,0,n);gradient.addColorStop(0,'#c9d9ed');gradient.addColorStop(.46,'#d9dce1');gradient.addColorStop(.57,'#565a57');gradient.addColorStop(1,'#252c32');ctx.fillStyle=gradient;ctx.fillRect(0,0,c.width,n);ctx.fillStyle='#fff8ea';ctx.fillRect(45,52,135,38);ctx.fillStyle='#d0e3ff';ctx.fillRect(340,32,105,55);const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;const pm=new T.PMREMGenerator(renderer),env=pm.fromEquirectangular(tex);tex.dispose();pm.dispose();return env.texture;}
function lamp(s,x,y,z,intensity,color){const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);s.add(l);return l;}
function cast(g, meshmat, parent){const m=new T.Mesh(g,meshmat);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
function box(parent,size,p,key){const m=cast(new T.BoxGeometry(...size),mats[key],parent);m.position.set(...p);return m;}
function rod(parent,a,b,r,key){const va=new T.Vector3(...a),vb=new T.Vector3(...b),d=vb.clone().sub(va);const m=cast(new T.CylinderGeometry(r,r,d.length(),20),mats[key],parent);m.position.copy(va.addScaledVector(d,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
function buildMesh(p){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.p,3));g.setIndex(p.i?.length?p.i:Array.from({length:p.p.length/3},(_,i)=>i));
 if(p.n?.length===p.p.length)g.setAttribute('normal',new T.Float32BufferAttribute(p.n,3));else g.computeVertexNormals();
 const uv=[];for(let i=0;i<p.p.length;i+=3)uv.push(p.p[i]*4,p.p[i+1]*4+p.p[i+2]*3);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g;
}
function rail(parent,z,blade=false){
 const profile=blade?[[-.026,-.05],[.029,-.05],[.021,-.026],[.013,-.024],[.012,.026],[.021,.048],[.035,.058],[-.022,.058],[-.01,.045],[-.004,.024],[-.006,-.022]]:[[-.071,-.064],[.071,-.064],[.07,-.05],[.025,-.04],[.014,-.025],[.012,.025],[.024,.043],[.035,.05],[.035,.062],[.026,.07],[-.026,.07],[-.035,.062],[-.035,.05],[-.024,.043],[-.012,.025],[-.014,-.025],[-.025,-.04],[-.07,-.05]];
 const shape=new T.Shape(profile.map(([u,v])=>new T.Vector2(-u,v)));
 const g=new T.ExtrudeGeometry(shape,{depth:blade?2.87:3.9,bevelEnabled:false});g.translate(0,0,blade?-1.5:-1.95);g.rotateY(Math.PI/2);
 const m=cast(g,mats.rust,parent);m.position.set(0,track.railOriginY,z);
 box(parent,[blade?2.82:3.9,.007,.047],[blade?-.065:0,track.railHeadY,z],'chrome');return m;
}
function scenery(scene){
 box(scene,[9,.19,9],[0,-.31,0],'dark');const ground=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshStandardMaterial({color:0x3f4548,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.214;ground.receiveShadow=true;scene.add(ground);
 box(scene,[3.98,.33,1.70],[0,-.04,1.16],'dark');
 for(const x of track.sleeperCentersX){
  box(scene,[track.sleeperWidth,.145,track.sleeperLength],[x,track.sleeperTopY-.0725,track.sleeperCenterZ],'sleeper');
  for(const z of track.railCentersZ){box(scene,[.15,.005,.235],[x,track.railBaseY-.0025,z],'rust');for(const k of [-.09,.09])rod(scene,[x,track.railBaseY,z+k],[x,track.railBaseY+.032,z+k],.015,'steel');}
 }
 for(const x of [-.47,.47])box(scene,[.16,.21,.69],[x,-.105,0],'sleeper');
 const g=new T.DodecahedronGeometry(1,0), pile=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xa29183,roughness:.98}),520),o=new T.Object3D(),color=new T.Color();
 seed=4008;
 for(let i=0;i<520;i++){const x=(rng()-.5)*4.9,z=(rng()-.28)*3.75;const size=.021+rng()*.059;o.scale.set(size*(.7+rng()),size*.43,size*(.7+rng()));o.position.set(x,(z>.32&&z<2&&Math.abs(x)<1.99?.092:-.163)+rng()*.025,z);o.rotation.set(rng()*4,rng()*4,rng()*4);o.updateMatrix();pile.setMatrixAt(i,o.matrix);color.setHSL(.09+rng()*.04,.08+rng()*.13,.34+rng()*.22);pile.setColorAt(i,color);}
 pile.receiveShadow=true;scene.add(pile);
 for(const z of track.railCentersZ)rail(scene,z);
 const blades=[new T.Group(),new T.Group()];scene.add(...blades);rail(blades[0],0,true);rail(blades[1],0,true);
 const links=new T.Group();scene.add(links);
 return {blades,links};
}
const cylinderUnit=new T.CylinderGeometry(1,1,1,20),boxUnit=new T.BoxGeometry(1,1,1);
const up=new T.Vector3(0,1,0),from=new T.Vector3(),to=new T.Vector3(),vector=new T.Vector3();
function connectRails(p,pose){
 const {links,blades}=p;
 let count=0;
 function link(geometry,key,x,y,z){
   let node=links.children[count++];
   if(!node)node=cast(geometry,mats[key],links);
   node.position.set(x,y,z);return node;
 }
 function block(size,center){
   const node=link(boxUnit,'steel',...center);node.scale.set(...size);
 }
 function cylinder(a,b,r){
   from.set(...a);to.set(...b);vector.subVectors(to,from);
   const node=link(cylinderUnit,'steel',...from.addScaledVector(vector,.5));
   node.scale.set(r,vector.length(),r);node.quaternion.setFromUnitVectors(up,vector.normalize());
 }
 const rise=pose.pos*track.strokeZ,dr=pose.detector*track.strokeZ,zNear=track.bladeCentersZ[0]+rise,zFar=track.bladeCentersZ[1]+rise;
 blades[0].position.z=zNear;blades[1].position.z=zFar;
 const boltZ=zNear+track.attachmentOffsetZ, endZ=zFar-track.attachmentOffsetZ;
 for(const x of [-.37,.02]){
   block([.034,.026,endZ-boltZ],[x,track.linkY,(boltZ+endZ)/2]);
   cylinder([x,track.linkY,boltZ],[x,track.attachmentMaxY,boltZ],.010);
   cylinder([x,track.linkY,endZ],[x,track.attachmentMaxY,endZ],.010);
   block([.029,.020,.058],[x,track.attachmentMaxY-.01,boltZ-.029]);
   block([.029,.020,.058],[x,track.attachmentMaxY-.01,endZ+.029]);
 }
 for(const [i,r] of track.rods.entries()){
   const d=i===2?dr:rise, anchor=track.bladeCentersZ[0]+d+track.attachmentOffsetZ;
   cylinder([r.x,r.y,r.tipZ+d],[r.x,track.linkY,anchor],track.linkRadius);
   if(i===2){
     cylinder([r.x,track.linkY,anchor],[r.x,track.attachmentMaxY,anchor],.010);
     block([.025,.019,.058],[r.x,track.attachmentMaxY-.01,anchor-.029]);
   }
 }
}

const views={cut:{pos:[1.47,1.54,1.85],target:[0,.19,.36],w:2.02},overview:{pos:[2.25,2.85,-2.61],target:[0,.16,.66],w:3.05},detail:{pos:[.84,1.23,1.18],target:[.21,.17,.025],w:.91},under:{pos:[2.1,.40,-.15],target:[-.04,.25,.55],w:1.38}};
function panel(el,assets){
 const render=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});render.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(max-width:740px)').matches?1:1.5));render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.05;
 el.appendChild(render.domElement);const s=new T.Scene();s.background=new T.Color(0x505d65);s.environment=textureEnvironment(render);s.environmentIntensity=.89;s.add(new T.HemisphereLight(0xe1effb,0x5a4c3f,1.05));
 const key=lamp(s,-3.5,5,-4.1,3,0xffedd5); key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-3.5,right:3.5,top:3.5,bottom:-3.5,near:.1,far:12});key.shadow.normalBias=.008; key.shadow.bias=-.00015;lamp(s,2.8,2.1,4,1.35,0xb9d4ff);
 const model=new T.Group();s.add(model);const parts={};for(const [id,data] of Object.entries(assets)){
   if(!brief.parts[id])continue;const g=new T.Group();g.name=id;model.add(g);parts[id]=g;
   for(const sub of data)cast(buildMesh(sub),mats[sub.mat]??mats.steel,g);
 }
 const context=scenery(s),camera=new T.OrthographicCamera();
 const controls=new OrbitControls(camera,render.domElement);
 controls.enablePan=false;controls.minZoom=.8;controls.maxZoom=2.8;
 controls.minPolarAngle=.12;controls.maxPolarAngle=Math.PI*.58;
 controls.addEventListener('change',()=>render.render(s,camera));
 let frame=null,width=0,height=0;
 const paint=(name)=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
   const v=views[name];
   if (name!==frame) {camera.position.set(...v.pos);controls.target.set(...v.target);camera.zoom=1;frame=name;controls.update();}
   if(w!==width||h!==height){width=w;height=h;render.setSize(w,h,false);}
   camera.left=-v.w/2;camera.right=v.w/2;camera.top=v.w*h/w/2;camera.bottom=-camera.top;camera.near=.02;camera.far=40;
   camera.updateProjectionMatrix();render.render(s,camera);
 };
 const out={...context,parts,paint,reset(){frame=null;}};
 new ResizeObserver(()=>{if(panels.length===1)update();}).observe(el);return out;
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let fallback=false;
try { panels.push(panel($('a'),assembly)); }
catch { fallback=true; }
$('a').hidden=fallback;
$('still').hidden=!fallback;
$('model-note').hidden=!fallback;
for (const id of ['cut','overview','detail']) $(id).disabled=fallback;
$('play').disabled=reducedMotion.matches;
let t=0,dir=false,fault=false,open=true,view='cut',running=false,last=0,speed=1,photo=false;
const descriptions=['Throw and lock bars are at the starting end. Only the matching indication is displayed.','The cam retracts. Indication drops before the blades begin to travel.','The drive shifts the throw bar. The detector bar follows its own blade connection.','The cam returns toward the lock slot. The contact response still depends on correspondence.','The matching detector and lock positions allow the end indication to return.'];
for(const [i,label] of stages.entries()){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{running=false;t=[0,.17,.48,.82,1][i];update()};$('steps').appendChild(b);}
function update(){
 const p=evaluate(t,dir,fault);
 $('a').hidden=fallback||photo;
 $('still').hidden=!fallback&&!photo;
 for(const w of panels){for(const [id,g] of Object.entries(w.parts)){
  g.visible=view!=='detail'||!['lid'].includes(id);g.position.set(...brief.parts[id].pivot);g.rotation.set(0,0,0);
  if(id==='lid')g.rotation.x=open?-Math.PI*.72:0;
  if(id==='throw_bar'||id==='lock_bar')g.position.z+=p.pos*track.strokeZ;
  if(id==='detector_bar')g.position.z+=p.detector*track.strokeZ;
  if(id==='cam_bar')g.position.x-=p.cam*.095;
  if(id==='drive_cam')g.rotation.y=p.pos*Math.PI;
  if(id==='followers_a'||id==='inhibitor_a')g.rotation.y=p.proved==='N'?-.24:0;
  if(id==='followers_b'||id==='inhibitor_b')g.rotation.y=p.proved==='R'?.24:0;
  if(id==='contact_a')g.position.x+=p.proved==='N'?.014:0;
  if(id==='contact_b')g.position.x+=p.proved==='R'?.014:0;
 }
 connectRails(w,p); w.paint(view);}
 $('photo').textContent=photo?'Return to 3D':'View studio photo';
 $('photo').setAttribute('aria-pressed',String(photo));
 $('underSection').hidden=view!=='under';$('progress').value=Math.round(t*1000);$('proof').textContent=p.proved==='—'?'No end indication':p.proved==='N'?'Normal proved':'Reverse proved';
 $('desc').textContent=view==='under'?'The transverse links pass below the stock rail foot and rise only on the gauge side.':p.phase===4&&!p.aligned?'Lock bar reached the end. Detector correspondence did not; neither end is indicated.':descriptions[p.phase];
 for(const [i,b] of [...$('steps').children].entries()){b.setAttribute('aria-pressed',p.phase===i);if(i===0)b.textContent=dir?'Locked reverse':'Locked normal';if(i===4)b.textContent=dir?'Prove normal':'Prove reverse';}
 $('cut').setAttribute('aria-pressed',open);$('cut').textContent=open?'Close cover':'Open cover';$('overview').setAttribute('aria-pressed',view==='overview');$('under').setAttribute('aria-pressed',view==='under');$('detail').setAttribute('aria-pressed',view==='detail');$('play').setAttribute('aria-pressed',running);$('play').textContent=running?'Pause throw':'Play throw';$('fault').setAttribute('aria-pressed',fault);$('reverse').setAttribute('aria-pressed',dir);
 document.body.dataset.parts=panels.map(w=>Object.keys(w.parts).length).join(',');document.body.dataset.ready='true'; document.body.dataset.display=fallback?'still':'studio';
}
function step(time){if(!running)return;if(last)t=Math.min(1,t+(time-last)*speed/4700);last=time;if(t>=1)running=false;update();if(running)requestAnimationFrame(step);}
$('play').onclick=()=>{if(reducedMotion.matches)return;photo=false;if(running){running=false;update();return;}if(t>=1)t=0;last=0;running=true;requestAnimationFrame(step);};$('progress').oninput=e=>{running=false;t=+e.target.value/1000;update();};
$('reverse').onclick=()=>{running=false;dir=!dir;t=0;update();};$('fault').onclick=()=>{fault=!fault;update();};
$('cut').onclick=()=>{photo=false;open=!open;if(open)view='cut';update();};$('overview').onclick=()=>{photo=false;view=view==='overview'?'cut':'overview';update()};$('under').onclick=()=>{photo=false;view=view==='under'?'cut':'under';update()};$('detail').onclick=()=>{photo=false;view=view==='detail'?'cut':'detail';open=true;update()};
$('photo').disabled=fallback;
$('photo').onclick=()=>{photo=!photo;if(photo)stopMotion();update();};
$('reset-view').disabled=fallback;
$('reset-view').onclick=()=>{photo=false;panels.forEach(w=>w.reset());update();};
$('speed').onchange=e=>{const value=Number(e.target.value);speed=[.5,1,1.5].includes(value)?value:1;};
function stopMotion(){if(running){running=false;last=0;update();}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMotion();});
reducedMotion.addEventListener('change',()=>{$('play').disabled=reducedMotion.matches;if(reducedMotion.matches)stopMotion();});
update();
