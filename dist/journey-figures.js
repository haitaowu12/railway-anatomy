import {DEPOT_ROADS,DEPOT_ROUTES,DEPOT_SEGMENTS,DEPOT_GATE,DEPOT_STOP,DEPOT_ENTRY,depotPosition} from './depot-layout.js';
import {fitGeometry} from './depot-fit.js';
// A second, labelled view of the selected case. Dynamic studies read the same
// normalized position and pure geometry functions as the main viewer.
import {tripAt} from './journeys.js';
import {pointMachineState} from './point-machine.js';
import {detectionPassage,PASSAGE_EVENTS} from './detection-passage.js';
import {branchOffset,turnoutPosition,CROSSING_PARAMETER,CROSSING_X} from './turnout-journey.js';
import {electricalState} from './electrical-explainers.js';
import {liftPose,LIFT_RISE} from './station-lift-reference.js';
import {brakePose} from './axle-brake-reference.js';

const ink='#1d3658',soft='#9cafc6',blue='#224ed2',returnLine='#7350ad',warm='#b9471a',
  light='#dce7fb',white='#fff',pale='#edf2fa';
const n=x=>Math.round(100*x)/100;
const path=(d,c=ink,w=2,fill='none',extra='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const line=(x,y,X,Y,c=ink,w=2)=>path(`M${x} ${y}L${X} ${Y}`,c,w);
const box=(x,y,w,h,f=white,s=ink,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="1.6"/>`;
const circle=(x,y,r,f=white,s=ink,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const label=(x,y,t,c=ink,size=14,a='middle')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="${a}">${t}</text>`;
const arrow=(x,y,X,Y,c=blue,w=2.6)=>line(x,y,X,Y,c,w)+`<path d="M-8 -5L0 0L-8 5" fill="none" stroke="${c}" stroke-width="${w}" transform="translate(${X},${Y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})"/>`;
const cut=(x,y)=>path(`M${x-5} ${y-5}l10 10m0 -10l-10 10`,warm,3);
const group=(x,y,inside,angle=0)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})">${inside}</g>`;
const repeat=(k,draw)=>Array.from({length:k},(_,i)=>draw(i)).join('');
const train=(x,y,c=blue)=>group(x,y,
  path('M0 0V-28Q0-34 6-34H72Q81-34 85-27L92-12V0Z',c,2,white)+
  box(2,-11,87,4,c,c,0)+repeat(4,i=>box(7+i*15,-27,10,9,c,c,1))+
  path('M72-27H81L86-17H72Z',c,1,c)+[14,76].map(a=>circle(a,5,5,ink)+circle(a,5,1.8,white,white,1)).join(''));
const person=(x,y,c=ink)=>group(x,y,circle(0,-24,4,c,c)+path('M0-16V-8L-5 0M0-8L5 0M-6-10L0-17L6-10',c,3));
const wheel=(x,y,r,a=0)=>group(x,y,circle(0,0,r,light,ink,2.3)+circle(0,0,r*.34,white)+line(0,-r*.45,0,-r*.9,warm,3),a);
const out=(picture,caption,frames=[])=>({picture,caption,frames});
const live=(content,title)=>`<svg role="img" aria-label="${title}" viewBox="0 0 340 156" fill="none" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;

function permission(){
  return out(label(60,20,'Driving request')+label(247,20,'Supervised limit',warm)+
    box(12,32,96,28,white,blue)+label(60,51,'ATO',blue)+arrow(109,46,152,46)+
    box(157,32,75,28,light,ink)+label(194,51,'ATP')+arrow(289,47,237,47,warm)+
    path('M289 29V138',warm,2,'none','stroke-dasharray="5 4"')+
    line(12,121,328,121,ink,3)+repeat(20,i=>line(17+i*16,126,17+i*16,133,soft,3))+
    train(36,110)+arrow(145,93,243,93)+label(193,82,'Permitted range',blue,13)+label(285,151,'End of authority',warm,12.5),
    'Protection checks the driving request against a limit. The traction equipment supplies the force.');
}
function bridge(f){
  const d=electricalState('power-rectifier',f);
  return out(repeat(3,i=>{
    const id='ABC'[i],y=41+36*i,active=d.high===id,low=d.low===id,c=active?blue:low?returnLine:soft;
    return label(17,y+5,id,c,16)+circle(41,y,5,c,c)+line(48,y,84,y,c,2.4)+
      (active?path(`M84 ${y}H121V29H234`,white,8)+path(`M84 ${y}H121V29H234`,blue,3)+arrow(177,29,216,29):
      low?path(`M84 ${y}H146V127H234`,white,8)+path(`M84 ${y}H146V127H234`,returnLine,3)+arrow(212,127,173,127,returnLine):circle(84,y,2,white,soft));
  })+path('M234 29H254V50M254 105V127H234',ink,2.3)+box(226,50,56,55,white,ink)+
    path('M254 51V56L245 61L263 69L245 77L263 85L245 93L254 98V104',ink)+
    label(274,35,'+',blue,19)+label(274,133,'−',returnLine,19)+label(311,82,'Load')+
    label(65,16,'AC phases',ink,13)+label(208,16,'DC supply',blue,13)+label(194,149,'Return',returnLine,13),
    `Phase ${d.high} feeds the positive bus. Current returns through phase ${d.low}.`,[[0,'0°'],[1/6,'60°'],[2/6,'120°'],[.5,'180°'],[4/6,'240°'],[5/6,'300°']]);
}
function collector(){
  return out(label(69,19,'Wheel support')+label(232,19,'Onboard circuit')+
    box(21,32,112,21,light,ink,2)+wheel(74,77,24)+
    path('M55 102H92V110H81V133H97V141H51V133H67V110H55Z',ink,2,light)+
    box(181,29,106,29,white,ink)+label(234,48,'Traction load',ink,13)+
    path('M198 59V84H167M272 59V116H301',ink,3)+arrow(198,83,198,64,blue)+arrow(272,67,272,101,returnLine)+
    box(151,73,12,24,blue,blue,2)+box(164,74,7,22,white,ink,1)+
    box(309,104,12,24,returnLine,returnLine,2)+box(301,105,7,22,white,ink,1)+
    label(193,117,'Supply shoe',blue,13)+label(278,149,'Return shoe',returnLine,13)+
    line(170,101,177,108,soft,1.4)+line(303,130,296,137,soft,1.4),
    'The two shoes touch separate conductors. The wheel carries load on the running rail.');
}
function linear(){
  return out(label(80,21,'Vehicle primary')+arrow(173,16,316,16)+label(240,38,'Thrust',blue,13)+
    box(23,35,124,21,ink,ink,2)+repeat(6,i=>box(26+i*20,55,15,13,i%2?light:'#ffdac1',i%2?blue:warm,2))+
    repeat(3,i=>path(`M${33+i*40} 68q0 35 19 35q20 0 20-35`,returnLine,2))+
    box(15,100,307,10,light,ink,1)+box(15,111,307,11,ink,ink,1)+
    path('M169 70h7v28h-7M176 84H208',ink,1.4)+label(248,88,'Air gap')+
    arrow(31,81,143,81,blue,2.4)+label(170,145,'Passive reaction rail'),
    'The travelling field crosses the air gap. Its interaction with induced currents produces thrust.');
}
function energy(s){
  const resistor=s.sink==='resistor';
  return out(label(61,21,'Braking train')+train(16,69)+line(9,80,128,80,ink,3)+
    (resistor?label(266,21,'Wayside resistor')+box(217,41,103,35,white,warm)+
      path('M221 58h9l6-10 10 20 10-20 10 20 10-20 10 20 8-10h21',warm,2.5)+
      repeat(3,i=>path(`M${246+i*22} 39q-5-5 0-12`,warm)):
      label(273,21,'Drawing power')+train(223,69)+line(207,80,330,80,ink,3))+
    path('M63 82V105H269V82',blue,3)+arrow(112,105,224,105)+arrow(269,99,269,83)+
    label(166,132,'Connected DC section',blue,14)+label(166,149,'Energy transfer',ink,12.5),
    resistor?'The resistor converts surplus electrical energy to heat.':'The connected load can absorb some of the recovered energy.');
}
function brake(f){
  const {angle,contact,travel}=brakePose(f),space=travel*154,c=contact?warm:blue;
  return out(label(68,21,'Disc face')+wheel(69,86,45,angle*180/Math.PI)+
    label(244,21,'Edge view')+box(231,36,19,92,light,ink,2)+
    box(196-space,55,35,54,contact?'#fee0c9':white,c,2)+box(250+space,55,35,54,contact?'#fee0c9':white,c,2)+
    (f>.75?(f<1?arrow(180-space,82,142,82,c)+arrow(298+space,82,332,82,c):''):arrow(142,82,180-space,82,c)+arrow(332,82,298+space,82,c))+label(241,148,contact?'Pads in contact':'Pads clear',c),
    contact?(f>=.7?'The disc has stopped. Both pads are still in contact.':'The pads bear on the turning disc. The caliper support stays fixed.'):f>.75?'The pads have released. The disc has stopped.':'The wheel and disc turn together before the pads make contact.',
    [[0,'Free'],[.32,'Contact'],[.7,'Stopped'],[1,'Released']]);
}

function points(f,step,detect){
  const a=pointMachineState(f,step.variant),closed=a.near.closed,missing=!a.far.available;
  const near=92-(1-a.movement)*17,far=42+a.movement*17;
  const indicator=a.indication==='Neither'?warm:blue;
  const lock=x=>group(x,130,box(-8,-4,16,14,a.near.locked?blue:white,blue,2)+
    path(a.near.locked?'M-5-4v-4a5 5 0 0110 0v4':'M-5-4v-7a5 5 0 0110 0',blue,2));
  return out(label(15,18,'Far blade',ink,13,'start')+label(17,143,'Near blade',ink,13,'start')+
    line(14,37,190,37,ink,6)+line(14,97,190,97,ink,6)+
    path(`M36 ${far}Q99 ${far} 188 62M36 ${near}Q99 ${near} 188 75`,blue,4)+
    line(50,far,50,near,ink,3)+circle(50,far,3,white,blue)+circle(50,near,3,white,blue)+
    label(130,18,a.farPosition,blue,13)+label(134,143,a.nearPosition,blue,13)+
    (detect?path(`M74 ${far}V26H209V42H221`,missing?warm:returnLine,2)+
       path(`M92 ${near}V109H209V90H221`,returnLine,2)+(missing?cut(207,26):'')+
       box(221,25,108,83,white,indicator)+label(275,46,missing?'Far missing':'Both inputs',indicator,13)+
       label(275,67,'Indication',ink,12.5)+label(275,94,a.indication,indicator,20):
       box(213,41,112,53,light,ink)+label(269,62,'Drive',ink,14)+label(269,82,a.position,blue,13)+
       path('M212 67H52',ink,2,'none','stroke-dasharray="4 4"'))+
    lock(232)+label(284,132,a.near.locked?'Locked':'Not locked',blue,12),
    detect?(a.proof?'Both detectors agree with the locked position. B is indicated.':missing?'The far detector is unavailable. Neither end is proved.':a.indication==='A'?'A is indicated before movement starts.':'A valid end indication needs both position and locking.'):
    `${a.position} · ${a.locking}. The tie line represents coupled blade movement.`,
    [[0,'Start'],[.45,'Move'],[.72,'At B'],[1,'Locked']]);
}
function interlock(step){
  const missing=step.terminal, c=missing?warm:blue;
  return out(box(8,12,117,57,white,c)+label(66,34,'Point proof')+label(66,55,missing?'Missing':'Received',c,14)+
    box(8,88,117,56,white,soft)+label(66,109,'Other checks')+label(66,130,'Unconfirmed',ink,12.5)+
    (missing?line(126,40,143,40,c)+cut(153,40):arrow(126,40,177,40,c))+
    path('M126 116H148V98H176',soft,2,'none','stroke-dasharray="4 4"')+
    box(180,21,149,111,missing?'#fff0e5':pale,missing?warm:ink)+
    label(254,43,'Interlocking')+line(194,55,314,55,soft,1)+
    (missing?cut(255,76):label(255,83,'?',ink,24))+label(254,110,missing?'Route withheld':'Still to check',missing?warm:ink,14),
    missing?'The missing input rules out this route. No permission follows.':'Point proof is only one input. The other route checks are outside this example.');
}
function crossing(f,detail){
  const move=turnoutPosition(f,'diverging',detail),X=x=>n(146+x*15.5),Y=z=>n(45+z*15.5);
  const track=(side,start=-8.6,end=10.25)=>Array.from({length:61},(_,k)=>{
    const [x,z]=branchOffset(start+(end-start)*k/60,side);
    return (k?'L':'M')+X(x)+' '+Y(z);
  }).join('');
  const x=X(CROSSING_X),y=Y(.9),[cx,cz]=branchOffset(CROSSING_PARAMETER,.6);
  return out(line(13,Y(-.9),309,Y(-.9),soft,3)+line(13,y,309,y,soft,3)+
    path(track(.9),blue,3)+path(track(-.9),blue,3)+circle(x,y,6,white,blue,1.8)+
    path(track(.56,CROSSING_PARAMETER-1.35,CROSSING_PARAMETER+1.35),warm,3)+
    path(`M${x} ${y-7}V22H303`,ink,1.3)+label(254,16,'Crossing')+
    path(`M${X(cx)} ${Y(cz)+6}V133H93`,warm,1.5)+label(108,150,'Opposite check rail',warm)+
    group(X(move.x),Y(move.z),line(0,-15,0,15,ink,4)+[-14,14].map(h=>box(-9,h-4,18,8,ink,ink,2)).join(''),-move.yaw*180/Math.PI),
    'The check rail guides the opposite wheel. The wheelset follows the fixed branch alignment.',
    [[0,'Approach'],[(move.cross-move.start)/(move.finish-move.start),'Crossing'],[1,'Beyond']]);
}
function section(f,s){
  const a=detectionPassage(5*f,s.variant==='axle-counter-stopped'),X=x=>170+x*28;
  return out(box(100,28,140,63,a.occupied?'#ffecdb':light,'none',0)+
    label(99,18,'Entry')+label(241,18,'Exit')+line(8,79,332,79,ink,3)+
    [100,240].map(x=>path(`M${x} 25V95`,blue,2,'none','stroke-dasharray="3 4"')+box(x-7,78,14,8,blue,blue,2)).join('')+
    box(X(a.position)-30,36,60,22,white,ink)+
    a.axles.map((x,i)=>circle(X(x),68,10,a.inside[i]?warm:ink)+circle(X(x),68,3,white,white)).join('')+
    ['Entered','Exited','Inside'].map((k,i)=>label(58+112*i,116,k,ink,13)+label(58+112*i,144,[a.entered,a.exited,a.remaining][i],i===2&&a.occupied?warm:blue,23)).join(''),
    a.occupied?'Occupied in this example. At least one axle remains inside.':'Clear in this example, assuming healthy detection and a valid initial count.',
    [[0,'Before'],[.5,'Both in'],[PASSAGE_EVENTS.firstOut,'First out'],[1,'End']]);
}
function accessMap(s){
  const alt=s.variant==='alternative',failed=s.variant==='outage'||alt;
  const lift=(x,off)=>box(x-16,47,32,69,white,off?warm:blue,2)+
    box(x-11,off?88:53,22,22,off?'#fff0df':light,off?warm:blue,1)+
    (off?cut(x,98):arrow(x,101,x,81));
  return out(path('M12 119H314M69 44H330',ink,3)+
    label(10,147,'Entrance',ink,13,'start')+label(120,27,'Near lift',failed?warm:blue,13)+
    person(38,117)+lift(120,failed)+
    (alt?lift(220,false)+label(219,146,'Second lift',blue,13):'')+
    box(290,9,41,31,light,ink,3)+box(297,14,27,12,white,ink,2)+label(299,63,'Train',ink,13)+
    (alt?path('M46 111H95V129H199V111H220V38H252',blue,3)+arrow(252,38,284,38):
      failed?arrow(46,110,87,110)+cut(95,110):
      path('M46 110H120V38H251',blue,3)+arrow(251,38,284,38)),
    alt?'The detour uses a different lift. Check the entire route again.':failed?'The nearby lift is out. The line stops before the barrier.':'One vertical connection links the entrance and platform. This is a route diagram.');
}
function lift(f){
  const p=liftPose(f),y=125-p.height/LIFT_RISE*69;
  const landing=(h,door)=>line(48,h,175,h,ink,4)+line(240,h,263,h,ink,4)+
    box(163,h-49,6,48*(1-door),ink,ink,1)+label(295,h-12,door>.98?'Open':door<.01?'Closed':'Moving',door>.01?blue:ink,13);
  return out(label(82,24,'Landing doors')+path('M144 21H166V7',ink,1.4)+
    line(235,8,235,137,soft,2)+landing(56,p.upperDoor)+landing(125,p.lowerDoor)+
    box(177,y-46,52,44,light,blue,2)+box(176,y-45,5,42*(1-Math.max(p.lowerDoor,p.upperDoor)),blue,blue,0)+
    person(193-p.riderZ*33,y-4,ink)+label(206,151,'Lift car',blue,13),
    f<.43?'The car and lower landing doors meet at the entrance.':f<.74?'The car travels while both landing entrances stay closed.':'The upper landing stays fixed as the passenger leaves the car.',
    [[0,'Wait'],[.31,'Board'],[.6,'Rise'],[1,'Exit']]);
}
function audio(f){
  const a=f>=.2,b=f>=.42,c=f>=.62;
  return out(label(49,26,'Call station',ink,13)+label(169,26,'Amplifier',ink,13)+label(287,26,'Speaker',ink,13)+
    box(37,39,21,36,a?light:white,a?blue:ink,9)+path('M31 58v5a16.5 16.5 0 0033 0v-5M47.5 80V94M32 94H63',ink,2)+
    arrow(74,65,119,65,a?blue:soft)+box(127,44,83,45,white,ink)+
    repeat(6,i=>box(139+i*10,71-i*3,5,8+i*3,b?blue:soft,'none',1))+
    arrow(216,65,251,65,b?blue:soft)+path('M261 53H273L292 40V90L273 77H261Z',ink,2,c?light:white)+
    (c?repeat(3,i=>path(`M${299+i*9} ${56-i*5}q${9+i*5} ${9+i*5} 0 ${18+i*10}`,blue,2)):'')+
    arrow(168,118,168,96,returnLine)+label(168,139,'Local power',returnLine),
    c?'The driver is active. Audibility and understanding still need separate evidence.':b?'The amplifier channel is active. The source and power paths are distinct.':a?'The call station has been selected.':'A microphone alone cannot drive the passenger speaker.',
    [[0,'Idle'],[.24,'Call'],[.5,'Amplify'],[.76,'Output']]);
}
function boarding(s){
  const active=s.variant==='aid-placed';
  return out(box(7,98,133,38,light,ink,1)+box(212,98,120,38,light,ink,1)+
    path('M213 97V32Q213 17 228 17H330V97',ink,2,white)+box(221,33,40,65,light,ink,1)+box(272,31,49,30,light,ink,3)+
    circle(79,80,16,white,blue,3)+circle(109,91,5,white,blue,2)+circle(73,37,6,ink,ink)+
    path('M73 51L80 72H100L109 84H119M76 59H96',ink,4)+
    label(76,122,'Platform')+label(272,122,'Vehicle')+
    (active?box(128,91,99,7,blue,blue,1)+arrow(121,75,205,75,blue):
      path('M143 100V83H209V100',warm,2)+cut(176,83))+
    label(170,52,active?'Bridge plate':'Gap',active?blue:warm,13),
    active?'The plate spans this gap. Its use still depends on compatibility and assistance.':'A working lift does not remove the boarding gap.');
}

const depotKey={H1:'Workshop road 1',H2:'Workshop road 2',W:'Wash and run-out',S1:'Stabling road 1',S2:'Stabling road 2',S3:'Stabling road 3'};
function plan(id='H2'){
  const X=x=>n(16+(x-DEPOT_ENTRY)*3.91),Y=z=>n(19+(z+15.76)*5.5);
  const d=points=>points.map(([x,z],i)=>(i?'L':'M')+X(x)+' '+Y(z)).join('');
  const zone=(from,to,z,height,fill,stroke)=>box(X(from),Y(z)-height/2,X(to)-X(from),height,fill,stroke,2);
  const c=id[0]==='H'?blue:id==='W'?'#007672':'#ac4d0d';
  return out(zone(-6.5,12.5,-14.25,34,light,blue)+zone(-6,1,-4.2,23,'#c8eee9','#007672')+
    zone(4,18,2.6,51,'#ffead6','#c67730')+
    label(69,18,'Workshop',blue)+line(112,14,184,14,blue,1.3)+
    label(48,60,'Reception')+label(224,63,'Wash','#007672')+
    label(99,148,'Stabling',warm)+line(137,144,222,144,warm,1.4)+
    DEPOT_SEGMENTS.map(e=>path(d(e.nodes),soft,2)).join('')+
    path(d(DEPOT_ROUTES[id]),c,4)+
    line(X(DEPOT_GATE),Y(-4.2)-9,X(DEPOT_GATE),Y(-4.2)+9,ink,2)+
    path(`M${X(DEPOT_GATE)} 97V112H14`,ink,1.5)+label(53,128,'Boundary',ink,13)+
    Object.entries(DEPOT_ROADS).map(([road,z])=>{
      const y=Y(z),col=road===id?c:ink;
      return line(X(DEPOT_STOP),y-5,X(DEPOT_STOP),y+5,col,2.5)+
        label(319,y+4.7,road,col,13);
    }).join('')+
    DEPOT_SEGMENTS.filter(e=>e.startsAtTurnout).map(e=>{
      const [x,z]=e.nodes[0];return circle(X(x),Y(z),3.5,white,ink,1.7);
    }).join(''),depotKey[id]+'. '+(id[0]==='H'?'The first split takes the workshop route.':id==='W'?'The train can clear the washer, but this road ends. Reaching stabling from here requires a reversal.':'The stabling route branches after the workshop route.'));
}
function movement(f,s){
  const hall=s.variant==='hall-arrival',centre=depotPosition(s.variant,f);
  const X=x=>n(hall?13+(x+16)*10:14+(x+52)*13.5);
  const bodyWidth=(hall?7.128*10:8.1*13.5);
  const left=X(centre)-bodyWidth/2,right=X(centre)+bodyWidth/2;
  const g=hall?X(-6.5):X(DEPOT_GATE),end=hall?X(12.5):X(-32);
  return out((hall?box(g,36,end-g,91,light,ink,3)+box(g+14,78,end-g-28,9,'#9fb6cf',ink,1):'')+
    label(g,24,hall?'Portal':'Boundary')+
    (hall?label(228,60,'H2 · Workshop',ink,13):label(239,37,'First split')+line(end,47,end,68,soft))+
    path(`M${g} 31V127`,blue,2,'none','stroke-dasharray="4 5"')+
    [72,94].map(y=>line(9,y,332,y,ink,2.5)).join('')+
    (hall?'':path(`M${end} 72l45 -22M${end} 94l45 -22`,ink,2))+
    box(left,67,bodyWidth,32,white,blue,5)+box(left+6,72,bodyWidth-19,22,light,blue,3)+
    box(right-10,73,6,20,blue,blue,1)+
    label(170,148,hall?'Workshop approach · plan':'Reception road · plan',ink,13),
    hall?(left>g?'The full vehicle is through the portal.':right>g?'The front is in the hall. The rear is still outside.':'The vehicle is on the straight H2 approach.'):
      left>g?'The rear is inside the boundary. The first split is ahead.':right>g?'The train straddles the depot boundary.':'The nose has yet to cross the boundary.',
    [[0,'Approach'],[hall?.38:.45,hall?'Portal':'Boundary'],[1,'Stop']]);
}
function trainFit(f,s){
  const a=fitGeometry(s.variant,f),X=x=>n(12+(x+13)*14.3);
  const count=a.inside.filter(Boolean).length,front=a.axles.at(-1);
  return out(path(`M${X(a.west)} 95V30H${X(a.far)}V95`,soft,2,'none','stroke-dasharray="4 4"')+
    label(185,20,'Hall envelope',ink,13)+
    box(X(a.near),95,X(a.innerFar)-X(a.near),26,light,blue,1)+
    label(179,113,'Pit',blue,13)+line(8,93,331,93,ink,2)+
    a.centres.map(cx=>group(X(cx)-39,0,box(0,43,78,34,white,ink,5)+
        repeat(5,i=>box(5+i*14,50,10,13,light,ink,1)))).join('')+
    a.axles.map((v,i)=>circle(X(v),85,4,a.inside[i]?blue:warm,a.inside[i]?blue:warm,1.4)).join('')+
    (a.stopped?line(X(front),91,X(front),124,a.inside.at(-1)?blue:warm,1.7):'')+
    label(170,146,count+' of 8 axle centres over the pit',count===8?blue:warm),
    !a.stopped?'The dotted outline shows the building. The blue strip marks the pit.':count===8?'The pit extends beyond both outer axles.':'At the stop, the leading axle has passed the pit end.',
    [[0,'Approach'],[.45,'Entering'],[1,'At stop']]);
}
function pit(){
  return out(box(44,12,252,32,light,ink,7)+line(89,63,251,63,ink,6)+
    [0,1].map(i=>{const x=i?246:94;return box(x-8,47,16,31,ink,ink,3)+box(x-12,79,24,8,light,ink,1)+
      box(x-7,87,14,39,white,ink,1)+arrow(x,84,x,119,blue,2.5)}).join('')+
    path('M8 88H81V131H259V88H332',ink,3)+label(170,103,'Open pit')+
    label(170,150,'Recessed floor',blue,13)+label(47,107,'Walkway',ink,12)+label(293,107,'Walkway',ink,12),
    'Cross-section. The support paths pass down both sides of the opening.');
}
export function yardSelector(id){
  return `<div class="depot-routes" role="group" aria-label="Trace a connection on the plan">${Object.entries(depotKey).map(([key,name])=>`<button type="button" title="${name}" data-road="${key}" aria-label="${key} · ${name}" aria-pressed="${key===id}">${key}</button>`).join('')}</div>`;
}
export function selectRoad(host,id){
  if(!Object.hasOwn(depotKey,id))return;
  const scene=plan(id);
  host.querySelector('.trip-drawing').innerHTML=live(scene.picture,depotKey[id]);
  const caption=host.querySelector('figcaption');
  caption.textContent=scene.caption;
  if(id==='W'){
    const source=document.createElement('a');
    source.href='https://assets.metrolinx.com/image/upload/Documents/Metrolinx/AppendixL_MaintenanceFacilityConceptualDesignRpt_Final.pdf#page=27';
    source.target='_blank';source.rel='noopener noreferrer';
    source.textContent='Compare the Metrolinx concept, p. 27 (PDF) ↗';
    caption.append(' ',source);
  }
  for(const b of host.querySelectorAll('[data-road]'))b.setAttribute('aria-pressed',String(b.dataset.road===id));
}
export function renderYardPlan(host,state){
  const show=state.page==='explore'&&!state.trip&&['depot-overview','depot-yard'].includes(state.view);
  host.hidden=!show;
  if(!show){host.replaceChildren();return;}
  const id=state.variant==='night'?'S2':'H2',key=state.view+'/'+state.variant;
  if(host.dataset.plan===key&&host.firstChild)return;
  host.dataset.plan=key;
  const scene=plan(id);
  host.innerHTML=`<h2>Trace a depot road</h2><figure class="trip-figure"><div class="trip-drawing">${live(scene.picture,scene.caption)}</div>${yardSelector(id)}<figcaption>${scene.caption}</figcaption></figure>
  <p>${state.view==='depot-overview'?'Colour follows the road on the plan and model.':'Choose a road on the plan. The model stays on the selected movement.'} Tracing a road does not move points or authorize travel.</p>
  <button class="depot-start" data-trip="depot.0.0">Follow a train to inspection</button>`;
}

export function journeyFrame(key,fraction=0,detail=false){
  const stage=tripAt(key);
  if(!stage)return null;
  const s=stage.step,f=Math.min(1,Math.max(0,Number(fraction)||0));
  const scene=({
    'depot-overview':()=>plan('H2'),'depot-yard':()=>movement(f,s),
    'depot-train-fit':()=>trainFit(f,s),'depot-maintenance':pit,
    control:permission,'power-rectifier':()=>bridge(f),bogie:collector,lim:linear,
    system:()=>energy(s),'axle-disc-brake':()=>brake(f),
    'switch-drive':()=>points(f,s,stage.i===1),interlocking:()=>interlock(s),
    turnout:()=>crossing(f,detail),'train-detection':()=>section(f,s),
    'accessible-journey':()=>stage.i===5?boarding(s):accessMap(s),
    'station-lift-reference':()=>lift(f),'communications-passenger':()=>audio(f)
  })[s.view]();
  return {...scene,picture:live(scene.picture,s.question)};
}
export function studyFigure(key){
  const scene=journeyFrame(key);
  return `<figure class="trip-figure" data-journey-figure="${key}">
    <div class="trip-drawing">${scene.picture}</div>
    ${tripAt(key).step.view==='depot-overview'?yardSelector('H2'):''}
    <figcaption>${scene.caption}</figcaption>
    <div class="trip-keyframes" role="group" aria-label="Show a moment on this drawing and the model" hidden></div>
  </figure>`;
}

export function updateStudyFigure(host,fraction,canSeek,detail=false){
  if(!host)return;
  const id=host.dataset.journeyFigure;
  const step=tripAt(id)?.step;
  if(!step)return;
  const moving=['depot-yard','depot-train-fit','power-rectifier','axle-disc-brake','switch-drive','turnout','train-detection','station-lift-reference','communications-passenger'].includes(step.view);
  if(!moving)return;
  const stamp=[fraction,canSeek,detail].join('/');
  if(host.dataset.stamp===stamp)return;
  host.dataset.stamp=stamp;
  const f=canSeek?fraction:0;
  const scene=journeyFrame(id,f,detail);
  host.querySelector('.trip-drawing').innerHTML=scene.picture;
  host.querySelector('figcaption').textContent=canSeek?scene.caption:'Start of the sequence. Return to the study view to step through it.';
  const row=host.querySelector('.trip-keyframes');
  row.hidden=!canSeek;
  const mode=String(detail);
  if(row.dataset.mode!==mode){
    row.dataset.mode=mode;
    row.innerHTML=scene.frames.map(([phase,title])=>`<button data-study-moment="${phase}">${title}</button>`).join('');
  }
  const active=scene.frames.findLastIndex(([phase])=>f>=phase-.00001);
  Array.from(row.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(active===i)));
}
