import * as T from '../../dist/vendor/three.module.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const blob=gunzipSync(readFileSync(new URL('../../dist/switch-specimen/model.json.gz',import.meta.url)));
const geo=JSON.parse(blob);
const c=readFileSync(new URL('../../dist/switch-specimen/brief.json',import.meta.url),'utf8');
const brief=JSON.parse(c.replace(/([,\[])\s*(-?)\.(\d+)/g,'$1$20.$3'));
const passes=[];function check(x,name){assert.ok(x,name);passes.push(name)}
function intersections(id,origin,direction,axis){
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(), hit=new T.Vector3();
 const ray=new T.Ray(new T.Vector3(...origin),new T.Vector3(...direction));
 const dst=new Set();
 for(const mesh of geo[id])for(let j=0;j<mesh.i.length;j+=3){
  a.fromArray(mesh.p,mesh.i[j]*3);b.fromArray(mesh.p,mesh.i[j+1]*3);c.fromArray(mesh.p,mesh.i[j+2]*3);
  if(ray.intersectTriangle(a,b,c,false,hit))dst.add(+hit.getComponent(axis).toFixed(6))
 }
 return [...dst]
}
check(Object.keys(geo).sort().join('|')===Object.keys(brief.parts).sort().join('|'),'All 16 independently movable/static subjects mapped');
for(const [x,name] of [[-.37,'throw'],[.02,'lock'],[.29,'detector']]){
 check(!intersections('frame',[x,.038,.42],[0,0,-1],2).some(z=>z>.268&&z<.317),name+' axis passes through the modeled frame front slot');
}
check(intersections('frame',[.12,.038,.42],[0,0,-1],2).some(z=>z>.268&&z<.317),'Solid face between the shaft slots (countercheck)');
check(Math.max(...intersections('frame',[-.28,.3,.001],[0,-1,0],1))<0,'Tray cavity open from above at sample');
const bot=z=>Math.min(...intersections('lock_bar',[.005,.2,z],[0,-1,0],1));
const top=z=>Math.max(...intersections('lock_bar',[.005,.2,z],[0,-1,0],1));
check(bot(-.201)>-.015 && bot(-.096)>-.015,'Both lower lock bar recesses reduce the lower face depth');
check(bot(-.15)<-.025,'Intervening lock bar face stays full depth');
check(top(-.155)<.021 && top(-.207)>.025,'Top correspondence groove is recessed relative to adjacent face');
const spread=z=>Math.max(...intersections('detector_bar',[.001,.18,z],[0,-1,0],1));
check(spread(-.185)<.013 && spread(-.02)>.017,'Detector notch is a reduced neck, not a material change');
const report={passed:passes.length,checks:passes,sha256:createHash('sha256').update(blob).digest('hex')};console.log(JSON.stringify(report,null,2))
