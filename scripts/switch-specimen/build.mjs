import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import * as T from '../../dist/vendor/three.module.js';
import {setOfPieces} from './geometry-kit.mjs';
const root=dirname(fileURLToPath(import.meta.url));
const brief=JSON.parse(readFileSync(resolve(root,'../../dist/switch-specimen/brief.json'),'utf8').replace(/([,\[])\s*(-?)\.(\d+)/g,'$1$20.$3'));
const result={};
function part(id,build){const s=setOfPieces();build(s);result[id]=s.out();}
function plate(s,profile,x,w,mat){
 // Sketch in (machine Z, world Y), extrude and rotate to machine X.
 const a=new T.Shape();a.moveTo(...profile[0]);profile.slice(1).forEach(v=>a.lineTo(...v));a.closePath();
 const z=new T.ExtrudeGeometry(a,{depth:w,bevelEnabled:false});
 z.rotateY(-Math.PI/2);s.add(z,mat,x+w/2,0,0)
}
part('frame',s=>{
 s.bevel(1.2,.04,.62,0,-.12,0,'paint',.008).bevel(1.15,.034,.571,0,-.088,0,'steel',.007);
 s.bevel(1.177,.216,.031,0,.006,-.294,'paint',.006);
 for(const x of [-.578,.578])s.bevel(.043,.218,.603,x,.003,0,'paint',.008);
 const slots=[[-.405,-.335],[-.022,.062],[.251,.329]];
 s.bevel(1.15,.093,.035,0,-.058,.29,'paint',.004);
 s.bevel(1.15,.036,.034,0,.111,.29,'paint',.005);
 let left=-.57;
 for(const [a,b] of [...slots,[.57,.57]]){
  if(a>left)s.bevel(a-left,.105,.034,(left+a)/2,.043,.29,'paint',.004);
  left=b;
 }
 for(const x of [-.46,.46])for(const z of [-.25,.25]){
  s.bevel(.22,.022,.09,x,-.117,z,'paint',.009).cyl(.032,.100,x,-.038,z,'paint').screw(x,.016,z,.014);
 }
 for(const z of [-.278,.294])s.bevel(1.13,.008,.011,0,.132,z,'rubber',.002);
 for(const x of [-.56,.56])s.bevel(.012,.009,.558,x,.132,.008,'rubber',.002);
 for(const x of [-.36,-.18,0,.18,.36])s.bevel(.015,.061,.044,x,-.04,-.273,'paint',.003);
 for(const x of [-.51,.51])for(const z of [-.32,.32]){
  s.bevel(.14,.027,.072,x,-.121,z,'paint',.009).ring(.019,.008,.008,x,-.101,z,'steel').screw(x,-.091,z,.013)
 }
});
part('lid',s=>{
 s.bevel(1.2,.042,.62,0,.005,.31,'paint',.012);
 s.bevel(1.13,.009,.56,0,.029,.312,'dark',.003);
 s.bevel(1.106,.009,.532,0,.035,.312,'paint',.003);
 for(const x of [-.438,-.31,-.182,-.054,.074,.202,.33,.458])s.bevel(.027,.012,.460,x,.044,.312,'paint',.004);
 for(const x of [-.54,.54])for(const z of [.055,.564])s.screw(x,.038,z,.009);
 for(const x of [-.42,.42]){
  s.cyl(.023,.093,x,-.007,.018,'dark','x').cyl(.015,.112,x,-.007,.018,'steel','x');
 }
 s.cable([[-.078,.038,.505],[-.072,.082,.52],[0,.089,.52],[.072,.082,.52],[.078,.038,.505]],.01,'dark');
 s.bevel(.12,.004,.07,.31,.041,.362,'ivory',.001);
 for(const x of [.268,.28,.292,.31,.325,.339])s.box(.005,.001,.036,x,.044,.362,'dark');
});
part('motor',s=>{
 s.cyl(.064,.204,-.034,0,0,'dark','x',48);
 for(let j=0;j<10;j++) s.ring(.074,.057,.008,-.122+j*.019,0,0,'steel','x');
 s.cyl(.068,.017,-.143,0,0,'paint','x',48).cyl(.052,.014,-.155,0,0,'steel','x',42);
 s.bevel(.097,.143,.156,.107,0,0,'paint',.012).cyl(.049,.020,.163,0,0,'steel','x',42);
 s.cyl(.018,.030,.18,0,0,'chrome','x').bevel(.092,.035,.058,-.045,.061,.017,'paint',.005);
 for(const z of [-.054,.054]){
  s.bevel(.220,.012,.037,-.019,-.065,z,'steel',.003);
  for(const x of [-.104,.062])s.screw(x,-.056,z,.008);
 }
 for(let j=0;j<6;j++){const r=2*Math.PI*j/6;s.screw(.157,.056*Math.cos(r),.056*Math.sin(r),.007,'x')}
 s.cable([[-.077,.076,.041],[-.067,.095,.058],[.023,.083,.081],[.13,.038,.082],[.189,.023,.106]],.005,'rubber')
});
part('drive_cam',s=>{
 s.cyl(.055,.019,0,-.019,0,'steel').cyl(.046,.023,0,.002,0,'chrome').cyl(.023,.026,0,.025,0,'dark');
 s.bevel(.040,.019,.076,.013,.032,-.004,'bronze',.004).cyl(.013,.039,.024,.039,-.027,'chrome').screw(.024,.061,-.027,.010);
 for(let j=0;j<4;j++){const a=2*Math.PI*j/4;s.screw(.034*Math.cos(a),.016,.034*Math.sin(a),.007)}
});
function clevis(s,z,h=.040,w=.066){
 s.bevel(w,.034,.045,0,0,z-.014,'steel',.005);
 for(const y of [-h/2,h/2])s.bevel(w,.012,.084,0,y,z+.041,'steel',.004);
 s.cyl(.011,h+.026,0,0,z+.064,'chrome', 'y').screw(0,h/2+.019,z+.064,.010);
 s.ring(.018,.011,.004,0,-h/2-.010,z+.064,'dark');
}
part('throw_bar',s=>{
 s.bevel(.042,.036,.805,0,0,-.052,'steel',.005);
 s.bevel(.050,.045,.105,0,0,-.279,'dark',.003);
 s.bevel(.048,.044,.100,0,0,.326,'steel',.004);
 s.screw(0,.026,-.277,.009).screw(0,.023,.307,.007);
 clevis(s,.369,.044,.048)
});
part('lock_bar',s=>{
 plate(s,[[-.460,-.031],[-.223,-.031],[-.223,-.010],[-.180,-.010],[-.180,-.031],[-.116,-.031],[-.116,-.010],[-.076,-.010],[-.076,-.031],[.351,-.031],[.351,.030],[-.142,.030],[-.142,.018],[-.191,.018],[-.191,.030],[-.46,.030]],0,.065,'steel');
 s.bevel(.083,.064,.075,0,0,-.391,'dark',.004);
 s.screw(0,.033,-.390,.010);
 s.bevel(.072,.049,.070,0,0,.320,'chrome',.004);clevis(s,.373,.042,.068);
});
part('detector_bar',s=>{
 for(const [a,b,r] of [[-.475,-.218,.019],[-.218,-.150,.011],[-.150,.360,.019]]){
  s.cyl(r,b-a,0,0,(a+b)/2,'chrome','z',40);
 }
 for(const z of [-.224,-.144,.332,.345])s.ring(.022,.016,.008,0,0,z,'steel','z');
 s.bevel(.048,.045,.070,0,0,.323,'steel',.005);clevis(s,.384,.034,.054)
});
part('cam_bar',s=>{
 s.bevel(.60,.038,.078,0,-.018,0,'steel',.006);
 s.bevel(.405,.024,.055,-.05,.009,0,'dark',.003);
 s.bevel(.208,.029,.064,.108,.019,0,'chrome',.006);
 s.bevel(.082,.040,.072,-.248,.017,0,'steel',.007);
 s.bevel(.054,.033,.068,.251,.016,0,'bronze',.007);
 for(const x of [-.252,.241])s.screw(x,.039,0,.009);
});
for(const [side,sgn] of [['a',1],['b',-1]]){
 part('followers_'+side,s=>{
  s.cyl(.026,.043,-.069,.001,0,'steel', 'y', 24).cyl(.014,.060,-.069,.002,0,'chrome');
  s.bevel(.144,.017,.045,-.007,-.009,0,'steel',.007);
  s.bevel(.074,.015,.042,.038,.004,sgn*.031,'bronze',.004);
  s.cyl(.015,.023,.063,-.020,sgn*.031,'chrome');
  s.ring(.021,.009,.010,.060,.017,sgn*.031,'chrome');
  s.screw(-.069,.029,0,.010).screw(.036,.019,sgn*.032,.008);
  s.bevel(.052,.010,.017,.064,.020,-sgn*.015,'copper',.003)
 });
 part('inhibitor_'+side,s=>{
  s.bevel(.157,.014,.042,0,0,0,'steel',.005);
  s.bevel(.056,.028,.070,.054,-.004,sgn*.007,'dark',.006);
  s.cyl(.018,.027,-.063,.006,0,'chrome').screw(-.063,.025,0,.009);
  s.cyl(.014,.028,.054,.009,sgn*.015,'chrome');
 });
 part('contact_'+side,s=>{
  s.bevel(.062,.016,.031,0,0,0,'ivory',.004);
  s.cyl(.007,.019,-.039,0,0,'chrome','x');
  s.bevel(.019,.017,.027,.021,0,0,'copper',.003)
 });
}
part('contacts',s=>{
 s.bevel(.153,.019,.248,0,-.039,0,'steel',.004);
 for(const z of [-.074,.074]){
  s.bevel(.113,.062,.069,-.013,0,z,'dark',.006);
  s.bevel(.100,.009,.056,-.013,.034,z,'ivory',.002);
  s.bevel(.028,.031,.048,.065,-.004,z,'rubber',.004);
  for(const d of [-.021,.021]){
   s.screw(.057,.020,z+d,.007,'y','copper');
   s.cable([[.053,.014,z+d],[.079,.014,z+d],[.090,-.007,z+d*1.3],[.096,-.026,z*.75],[.116,-.037,z*.45]],.0035,'rubber');
  }
 }
 for(const z of [-.106,.106])s.screw(-.057,-.024,z,.008)
});
part('guide_mounts',s=>{
 for(const [x,y,r] of [[-.37,.020,.033],[.02,0,.042],[.29,.045,.032]]){
  s.ring(r+.014,r,.018,x,y,.046,'steel','z');
  s.ring(r+.007,r-.003,.043,x,y,.006,'bronze','z');
  s.ring(r+.006,r-.001,.032,x,y,.032,'rubber','z');
  for(const a of [-1,1])s.screw(x+a*(r+.004),y-.019,.053,.006,'z');
 }
});
const wanted=Object.keys(brief.parts);
if(Object.keys(result).sort().join(',')!==wanted.sort().join(','))throw new Error('Unexpected part set');

const out=resolve(root,'../../dist/switch-specimen/model.json.gz');
const bytes=Buffer.from(JSON.stringify(result));
if(process.argv.includes('--write'))writeFileSync(out,gzipSync(bytes,{level:9}));
else assert.deepEqual(gunzipSync(readFileSync(out)),bytes,'The checked-in model must match its authored geometry');
console.log(`Switch specimen: ${Object.keys(result).length} regenerated groups; ${bytes.length} model bytes.`);
