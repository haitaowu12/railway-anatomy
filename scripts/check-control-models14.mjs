import assert from 'node:assert/strict';
import {Box3} from '../dist/vendor/three.module.js';
import {byId} from '../dist/facility-catalog.js';
import {makeModel,isShown} from '../dist/facility-model.js';

const make=(id,scenario=0,variant='default',level=5)=>makeModel(byId.get(id),{scenario,variant,level});
function read(m,id,...expected){
  const words=[];
  m.items.get(id).node.traverse(n=>{if(n.userData.text&&isShown(n))words.push(n.userData.text)});
  for(const text of expected)assert.ok(words.includes(text),id+' missing '+text+' in '+words.join(' / '));
}
function find(m,name){
  const n=m.root.getObjectByName(name);
  assert.ok(n,'Missing part '+name);
  return n;
}
const bounds=(m,name)=>new Box3().setFromObject(find(m,name));
const moving=(m,from,to)=>m.links.some(l=>l.from===from&&l.to===to&&isShown(l.marker));

for(const scenario of [0,1,2]){
  const m=make('control',scenario);
  m.seek(.20);
  read(m,'wall','Awaiting section update');
  if(!scenario){
    m.seek(.75);
    read(m,'traffic','S2 · occupied');
    read(m,'wall','Section 2 · waiting');
  }
  m.seek(1);
  for(const id of ['traffic','wall'])read(m,id,['S2 · occupied','S2 · stale','S2 · new report'][scenario]);
  read(m,'power','Feeder 4 · closed');
  read(m,'station','Lift B · available');
  read(m,'comms',['Service brief','Qualify report','Update received'][scenario]);
  if(scenario)read(m,'hosts','LOG · gap');
  m.dispose();
}
for(const scenario of [1,2]){
  const m=make('backup',scenario);
  m.seek(.90);
  if(scenario===2)read(m,'coordination','Review pending');
  m.seek(1);
  read(m,'coordination',scenario===1?'Control held':'Backup owns','Log gap');
  if(scenario===1)read(m,'traffic','S2 · occupied');
  else{
    read(m,'wall','Backup owns selected scope');
    m.seek(.25);
    read(m,'coordination','Review pending');
  }
  m.dispose();
}

for(const variant of ['rail','overhead']){
  const m=make('power',1,variant);
  m.seek(.52);
  read(m,'feeder','Open');
  read(m,'telemetry','Await');
  assert.equal(find(m,'available traction circuit').visible,false);
  m.seek(1);
  read(m,'telemetry','Open');
  for(const part of ['running rail return cable','negative busbar','running rail return lug','permanent traction connections','outgoing cable route'])assert.ok(isShown(find(m,part)),part);
  const gap=variant==='rail'?bounds(m,'third rail').min.z-bounds(m,'supply shoe').max.z
    :bounds(m,'contact wire').min.y-bounds(m,'contact strip').max.y;
  assert.ok(Math.abs(gap)<1e-5,variant+' contact gap '+gap);
  m.dispose();

  const r=make('power',2,variant);
  r.seek(.77);
  read(r,'feeder','Closed');
  read(r,'telemetry','Await');
  assert.ok(moving(r,'feeder','contact'));
  r.seek(.81);
  read(r,'telemetry','Closed');
  r.dispose();
}

for(const variant of ['dual','single']){
  const m=make('telecom',1,variant);
  m.seek(.60);
  assert.equal(moving(m,'fiber-b','patch'),variant==='dual');
  m.seek(1);
  read(m,'monitor',variant==='dual'?'Ready · B':'No path');
  for(const name of ['optical jumper A','UPS rack branch','voice gateway patch cable'])find(m,name);
  for(const name of ['optical jumper B','installed fibre B'])assert.equal(!!m.root.getObjectByName(name),variant==='dual',name);
  m.dispose();
}
const restored=make('telecom',2,'single');
restored.seek(.61);
read(restored,'monitor','Checking');
restored.seek(.81);
read(restored,'monitor','Ready · A');
restored.dispose();

for(const [id,parts] of Object.entries({
  control:['recorder media tray','storage string','switch-electronics','switch patch jumper'],
  power:['magnetic core limb','inner winding','outer winding','resin shell'],
  telecom:['gateway board','switch circuit board','stored fibre loop']
})){
  const m=make(id,0,byId.get(id).variants?.[0].id,3);
  for(const part of parts)find(m,part);
  m.dispose();
}
console.log('Passed control, backup, traction power and telecommunications state and geometry checks.');
