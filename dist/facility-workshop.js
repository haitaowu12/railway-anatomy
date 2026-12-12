const COLOR = {
  paving:0x919b9e, floor:0xd1cec4, joint:0xaba89f, room:0xbec9cc, wall:0xbac6c9, roof:0x78939e,
  steel:0x283e4d, slate:0x406681, bright:0xbac9cd, dark:0x192c37, shade:0x56646a,
  yellow:0xe1b149, amber:0xd3812b, blue:0x2479ba, teal:0x4f877d, olive:0x76836f,
  canvas:0xc3a57d, white:0xf0eee5, red:0xae624c, track:0x566267,
};
const {paving,floor,joint,room,wall,roof,steel,slate,bright,dark,shade,yellow,amber,blue,teal,olive,canvas,white,red,track}=COLOR;
const progress=(t,start,end)=>{
  const p=Math.max(0,Math.min(1,(t-start)/(end-start)));
  return p*p*(3-2*p);
};
const mix=(a,b,p)=>a+(b-a)*p;
const boxAt=(k,parent,x,y,z,w,h,d,paint,name='')=>k.box(parent,[w,h,d],[x,y,z],paint,name);
const link=(view,part,variant)=>`#explore/depot/${view}/${part}/${variant}`;
const references={
  standard:{label:'Metrolinx · Rail Maintenance & Storage Facilities Standard',url:'https://assets.metrolinx.com/image/upload/v1738255786/Documents/Engineering/Rail_maintenance_and_storage_facilities_standard.pdf#page=65',scope:'Sections 5.10.1–5.10.10 distinguish wheel-shop overhead handling, support systems, storage and drop/transfer equipment. This is an original site and uses no specified Metrolinx dimensions or capacities.'},
  drop:{label:'Nencki · Bogie lowering system',url:'https://www.nencki.ch/en/plant-engineering/lifting-and-lowering-system-1/bogie-lowering-system-nbd',scope:'Manufacturer example of a lowering system, transfer, bridge covers and protective railings. The displayed arrangement is generic.'},
  bench:{label:'Mechan · Bogie and wheelset workshop',url:'https://www.mechan.co.uk/rail/bogie-wheelset-workshop/',scope:'Workshop stands, bogie handling, workshop machinery and dedicated support during component work.'},
  inspection:{label:'ÖBB Technical Services · Wheelset overhaul',url:'https://ts.oebb.at/en/products-services/komponenteninstandhaltung/radsaetze',scope:'An operator example with wheelset presses, ultrasonic inspection, lathes and recorded results. The study does not simulate measured defect size or an acceptance threshold.'},
  release:{label:'Office of Rail and Road · Maintenance functions, §8.10',url:'https://www.orr.gov.uk/guide-rogs/8-entities-charge-maintenance-ecm',scope:'A Great Britain mainline example of distinct maintenance delivery documentation and fleet-management responsibilities. Local release and movement rules vary.'},
  rrx:{label:'Siemens Mobility · Dortmund RRX maintenance depot',url:'https://press.siemens.com/global/en/pressrelease/siemens-officially-opens-rrx-maintenance-depot',scope:'A depot precedent with a workshop, warehouse, work orders and wheel inspection. It does not disclose the detailed inventory workflow shown here.'},
};

function curb(k,parent,a,b,z,material=joint){
  boxAt(k,parent,(a+b)/2,.033,z,b-a,.046,.085,material);
}
function stripedEdge(k,parent,a,b,z){
  curb(k,parent,a,b,z,yellow);
  for(let x=a+.25;x<b-.18;x+=.5)boxAt(k,parent,x,.061,z,.15,.011,.09,dark);
}
function safetyRail(k,parent,a,b,z,shade=yellow){
  for(let x=a;x<=b+.02;x+=1.25)boxAt(k,parent,x,.55,z,.065,1.1,.065,shade);
  for(const y of [.54,1.03])boxAt(k,parent,(a+b)/2,y,z,b-a,.05,.065,shade);
}
function trackRoad(k,parent,x0,x1,z,withTies=true){
  const mid=(x0+x1)/2, span=x1-x0;
  if(withTies)for(let x=x0+.22;x<x1-.18;x+=.67)boxAt(k,parent,x,.065,z,.14,.095,2.05,shade);
  for(const side of [-1,1]){
    const rail=z+side*.715;
    boxAt(k,parent,mid,.112,rail,span,.064,.145,steel);
    boxAt(k,parent,mid,.159,rail,span,.075,.049,track);
    boxAt(k,parent,mid,.197,rail,span,.046,.103,bright);
  }
}
function slabs(k,parent,blocks){
  for(const [x0,x1,z0,z1] of blocks){
    boxAt(k,parent,(x0+x1)/2,-.18,(z0+z1)/2,x1-x0,.36,z1-z0,floor,'concrete-floor-slab');
    for(let x=Math.ceil(x0/3)*3+.008;x<x1-.008;x+=3)if(x>x0+.008)boxAt(k,parent,x,.004,(z0+z1)/2,.012,.009,z1-z0,joint);
  }
}
function aisles(k,root,x0,x1,z,width=1.4){
  boxAt(k,root,(x0+x1)/2,.013,z,x1-x0,.018,width,0xaebbb7);
  curb(k,root,x0,x1,z-width/2,white);
  curb(k,root,x0,x1,z+width/2,white);
  for(let x=x0+.65;x<x1-.22;x+=1.55)boxAt(k,root,x,.029,z,.72,.012,.051,white);
}
function wallBays(k,root,{a,b,back,front,height,closed,bay=4.65,railPortal=false}){
  const p=k.group(root,'steel-framed-building');
  const width=b-a,depth=front-back,mid=(a+b)/2;
  boxAt(k,p,mid,.22,back,width,.44,.24,shade);
  for(let i=0;i<Math.ceil(width/bay);i++){
    const start=a+i*bay,end=Math.min(b,start+bay),cx=(start+end)/2,w=end-start;
    boxAt(k,p,start,height*.48,back,.19,height*.96,.22,slate);
    boxAt(k,p,cx,closed?1.32:.66,back,w-.16,closed?1.78:.45,.16,wall);
    if(!closed)continue;
    boxAt(k,p,cx,3.12,back,w-.18,1.7,.13,roof);
    boxAt(k,p,cx,height-.55,back,w-.15,height-4.05,.15,wall);
    for(let d=start+.57;d<end-.35;d+=.68)boxAt(k,p,d,3.12,back+.075,.043,1.72,.042,steel);
  }
  for(const end of [a,b]){
    boxAt(k,p,end,height/2,back,.23,height,.24,steel);
    boxAt(k,p,end,height/2,front,.23,height,.24,steel);
    if(!closed)continue;
    const opening=railPortal?-5.8:.82,half=railPortal?1.95:1.56;
    const staff=railPortal?7.9:6.15;
    const access=[[staff,.8,'Staff']];
    if(railPortal&&end===b)access.unshift([6.04,.875,'Parts']);
    let edge=opening+half;
    const wallRuns=[[back,opening-half]];
    for(const [z,r,title] of access){
      wallRuns.push([edge,z-r]);
      edge=z+r;
      boxAt(k,p,end,(height+2.42)/2,z,.18,height-2.42,2*r,wall,'access lintel');
      for(const side of [-1,1])boxAt(k,p,end,1.2,z+side*r,.24,2.4,.078,slate,'access jamb');
      boxAt(k,p,end,2.45,z,.25,.15,r*2,steel);
      if(end===b)k.sign(p,title,[end+.145,2.69,z],r*1.8,.31,slate,white,'side');
    }
    wallRuns.push([edge,front]);
    for(const [z0,z1] of wallRuns){
      boxAt(k,p,end,height/2,(z0+z1)/2,.18,height,z1-z0,wall);
      for(let z=z0+.46;z<z1-.12;z+=.74)boxAt(k,p,end+(end===a?-.104:.104),height*.62,z,.035,height*.62,.045,roof);
    }
    boxAt(k,p,end,height-.58,opening,.24,1.16,half*2,roof);
    for(const s of [-1,1])boxAt(k,p,end,2.25,opening+s*half,.29,4.5,.26,steel);
    boxAt(k,p,end,4.49,opening,.27,.27,2*half,steel);
  }
  for(let i=0;i<=Math.ceil(width/bay);i++){
    const x=Math.min(b,a+i*bay);
    for(const z of [back,front])boxAt(k,p,x,height*.51,z,.2,height*1.02,.2,steel);
    if(closed){
      boxAt(k,p,x,height-.17,(front+back)/2,.16,.22,depth,steel);
      boxAt(k,p,x,height+.24,back+depth*.73,.085,.11,depth*.47,bright);
    }
  }
  boxAt(k,p,mid,height-.19,back,width,.24,.18,steel);
  boxAt(k,p,mid,height-.19,front,width,.24,.18,steel);
  if(closed){
    // The roof covers the rear bays. A real open strip at the front is cut away to keep the selected road or stock aisle visible.
    boxAt(k,p,mid,height+.07,back+depth*.29,width+.4,.22,depth*.58,roof,'sectioned-roof');
    for(const f of [.18,.36,.53])boxAt(k,p,mid,height+.218,back+depth*f,width+.45,.12,.105,bright);
    boxAt(k,p,mid,height+.12,back+depth*.58,width+.44,.23,.14,steel,'roof-cut-edge');
  }
  return p;
}
function cabinet(k,parent,x,z,{w=.69,h=1.76,paint=slate,screen=false}={}){
  boxAt(k,parent,x,.075,z,w+.1,.15,.56,dark);
  boxAt(k,parent,x,.14+h/2,z,w,h,.53,paint);
  boxAt(k,parent,x,.14+h/2,z+.281,w-.058,h-.08,.028,paint===olive?shade:steel);
  boxAt(k,parent,x+w*.32,.26+h*.49,z+.308,.036,.23,.046,bright);
  for(let i=0;i<3;i++)boxAt(k,parent,x,.33+i*.08,z+.303,w*.65,.025,.018,shade);
  if(screen){
    boxAt(k,parent,x,1.34,z+.315,w*.65,.31,.025,dark);
    boxAt(k,parent,x,1.34,z+.334,w*.56,.23,.014,blue);
    for(const dx of [-.16,-.065,.028])boxAt(k,parent,x+dx,1.11,z+.333,.034,.041,.015,dx<0?teal:yellow);
  }
}
function desk(k,parent,x,z,paint=slate){
  for(const dx of [-.53,.53])for(const dz of [-.23,.23])boxAt(k,parent,x+dx,.48,z+dz,.065,.91,.065,steel);
  boxAt(k,parent,x,.96,z,1.23,.095,.61,paint);
  boxAt(k,parent,x-.17,.994,z+.15,.33,.026,.2,white);
  boxAt(k,parent,x+.25,1.04,z-.07,.25,.061,.16,dark);
  boxAt(k,parent,x+.25,1.25,z-.14,.36,.31,.057,dark);
  boxAt(k,parent,x+.25,1.25,z-.107,.31,.255,.012,blue);
}
function pallets(k,parent,x,z,paint=canvas,{loads=2,width=.89,depth=.8}={}){
  for(const d of [-depth/3,0,depth/3])boxAt(k,parent,x,.05,z+d,width,.1,.1,canvas);
  for(let i=0;i<5;i++)boxAt(k,parent,x+(i-2)*width/5,.123,z,width/5-.012,.075,depth,canvas);
  for(let i=0;i<loads;i++){
    const yy=.16+.24*(i+.5);
    boxAt(k,parent,x,yy,z,width*.82,.24,depth*.71,paint);
    boxAt(k,parent,x,yy,z+depth*.366,.28,.103,.016,white);
    boxAt(k,parent,x,yy,z+depth*.38,.13,.027,.008,shade);
  }
}
function roller(k,parent,x,z){
  boxAt(k,parent,x,.038,z,.24,.073,.42,steel,'roller-foot');
  const rise=.68-Math.sqrt((.46+.108)**2-x*x);
  k.cylinder(parent,.108,.215,[x,rise,z],bright,'z','inspection-cradle-roller');
  for(const s of [-1,1])boxAt(k,parent,x,.14,z+s*.14,.16,.252,.065,slate,'roller-end-bracket');
}
function wheelset(k,parent,x,y,z,name){
  const g=k.group(parent,name,[x,y,z]);
  k.cylinder(g,.109,2.25,[0,0,0],steel,'z','forged-axle');
  for(const s of [-1,1]){
    const zz=s*.715;
    k.cylinder(g,.46,.141,[0,0,zz],shade,'z','wheel-tread');
    k.cylinder(g,.478,.027,[0,0,zz-s*.068],bright,'z','wheel-flange');
    k.cylinder(g,.388,.126,[0,0,zz],slate,'z','wheel-web');
    k.cylinder(g,.178,.206,[0,0,zz],steel,'z','wheel-hub');
    k.cylinder(g,.112,.048,[0,0,s*1.13],bright,'z','axle-end');
    boxAt(k,g,.305,.012,zz+s*.077,.094,.03,.008,white,'inspection-witness');
  }
  return g;
}
function bogieFrame(k,parent){
  const p=k.group(parent,'bogie-frame');
  for(const z of [-.92,.92]){
    boxAt(k,p,0,.96,z,2.72,.24,.29,steel,'bogie-side-member');
    for(const x of [-.94,.94]){
      boxAt(k,p,x,.69,z,.335,.38,.305,slate,'axlebox');
      k.cylinder(p,.13,.24,[x,.884,z],bright,'y','primary-spring-seat');
      for(let j=0;j<5;j++)k.cylinder(p,.126,.033,[x,.77+j*.045,z],dark,'y','spring-turn');
      for(const s of [-1,1])boxAt(k,p,x+s*.29,.69,z,.11,.27,.19,red,'brake-arm');
    }
  }
  for(const x of [-.51,.51])boxAt(k,p,x,.98,0,.29,.25,1.99,steel,'bogie-transom');
  k.cylinder(p,.28,.21,[0,1.12,0],slate,'y','body-support-interface');
  return p;
}
function vehicle(k,parent){
  const g=k.group(parent,'reference-vehicle');
  const body=k.group(g,'supported-vehicle-body');
  boxAt(k,body,0,1.32,0,14.65,.3,2.57,steel,'underframe');
  boxAt(k,body,0,2.61,0,14.45,2.46,2.67,white,'carbody');
  boxAt(k,body,0,3.9,0,14.12,.23,2.52,bright,'roof');
  boxAt(k,body,0,4.06,0,13.8,.13,2.28,roof,'roof-crown');
  for(const side of [-1,1]){
    boxAt(k,body,0,1.74,side*1.356,14.36,.39,.035,slate,'body-skirt');
    boxAt(k,body,0,3.27,side*1.357,14.32,.071,.036,blue,'waist-trim');
    for(let i=0;i<7;i++){
      const x=-6.1+i*2.03;
      boxAt(k,body,x,2.8,side*1.354,1.24,.69,.038,steel,'window');
      boxAt(k,body,x,2.88,side*1.38,1.13,.45,.023,0x7293a0,'glazing');
      boxAt(k,body,x-.62,2.13,side*1.375,.024,.36,.019,shade,'lower-panel-joint');
    }
    for(const x of [-3.55,3.55]){
      boxAt(k,body,x,2.28,side*1.407,1.15,1.82,.079,bright,'door-leaves');
      boxAt(k,body,x,2.28,side*1.453,.038,1.76,.012,steel,'door-leaf-joint');
      for(const s of [-1,1])boxAt(k,body,x+s*.265,2.7,side*1.456,.34,.64,.012,slate,'door-window');
    }
  }
  for(const x of [-7.18,7.18]){
    boxAt(k,body,x,2.66,0,.31,1.98,2.49,bright,'cab-nose');
    boxAt(k,body,x*1.023,3.11,0,.058,.65,2.05,steel,'windscreen');
    for(const z of [-.83,.83])boxAt(k,body,x*1.028,1.99,z,.047,.16,.25,white,'end-light');
    boxAt(k,body,x*1.047,1.15,0,.33,.18,.34,dark,'coupler');
  }
  const other=k.group(g,'retained-bogie',[-5.4,0,0]);
  bogieFrame(k,other);
  for(const x of [-.94,.94])wheelset(k,other,x,.68,0,'retained-wheelset');
  return g;
}
function statusLamp(k,parent,x,y,z){
  const lamp=k.sphere(parent,.098,[x,y,z],shade,'dark');
  const active=k.sphere(parent,.094,[x,y+.018,z+.01],teal,'active');
  const hold=k.sphere(parent,.095,[x,y+.018,z+.01],amber,'hold');
  k.cylinder(parent,.12,.108,[x,y-.092,z],steel,'y','lamp-base');
  return mode=>{active.visible=mode==='active';hold.visible=mode==='hold';lamp.visible=mode==='dark';};
}

function workshopYard(k,root){
  // Keep the transfer chamber open through the site base.
  for(const [x0,x1,z0,z1] of [[-24,-4.07,-13,13],[.27,24,-13,13],[-4.07,.27,-13,-7.48],[-4.07,.27,1.61,13]]){
    boxAt(k,root,(x0+x1)/2,-.87,(z0+z1)/2,x1-x0,.4,z1-z0,olive,'site-base');
    boxAt(k,root,(x0+x1)/2,-.642,(z0+z1)/2,x1-x0,.11,z1-z0,paving,'yard-apron');
  }
  for(const [a,b] of [[-23,-17.7],[17.7,23]]){
    boxAt(k,root,(a+b)/2,-.225,-5.8,b-a,.45,3.2,shade);
    trackRoad(k,root,a,b,-5.8);
  }
  for(const center of [-19.7,19.7]){
    const post=k.group(root,'yard-light',[center,0,4.75]);
    boxAt(k,post,0,2.75,0,.17,5.5,.17,steel);
    boxAt(k,post,0,5.45,0,.65,.18,.33,bright);
    for(const offset of [-.65,.65])boxAt(k,post,offset,.45,.6,.1,.9,.1,yellow);
  }
  for(const end of [-1,1]){
    const ramp=k.group(root,'approach to staff door',[end*20.54,-.298,7.9]);
    ramp.rotation.z=-end*Math.atan(.588/5.68);
    boxAt(k,ramp,0,-.067,0,5.72,.13,1.73,bright,'staff approach');
    for(const side of [-1,1])safetyRail(k,ramp,-2.5,2.5,.828*side,slate);
    for(const x of [-2.33,-1.26,-.19,.88,1.95])boxAt(k,ramp,x,.01,0,.29,.017,1.46,white);
  }
  boxAt(k,root,20.02,-.122,6.04,4.64,.244,1.86,room,'parts transfer apron');
  boxAt(k,root,10,-.561,10.54,17.7,.017,2.75,shade);
}
function buildWorkshop(k){
  const {root,level,scenario}=k;
  const machine=level>=2, animated=level>=4;
  if(level===0)workshopYard(k,root);
  const rooms=k.group(root,'connected-workshop-bays');
  const a=-17.7,b=17.7;
  if(level>0)slabs(k,rooms,[[17.7,22.45,-7.26,-4.32]]);
  slabs(k,rooms,[[a,-4.07,-10,10],[.27,b,-10,10],[-4.07,.27,-10,-7.48],[-4.07,.27,1.61,10]]);
  wallBays(k,rooms,{a,b,back:-10,front:10,height:6.85,closed:level===0,railPortal:true});
  if(level>0){
    for(const [x0,x1,z0,z1,paint] of [[-15.2,-5,-3.22,6.8,0xc0c8c8],[1.5,6.75,1.5,5.48,0xb6c6c7],[7.12,13.55,1.5,5.48,0xc1c6bd],[13.85,17.25,1.5,5.48,0xc6c3b5]]){
      boxAt(k,rooms,(x0+x1)/2,.008,(z0+z1)/2,x1-x0,.012,z1-z0,paint);
      for(const z of [z0,z1])curb(k,rooms,x0,x1,z,white);
    }
    aisles(k,rooms,-16.9,16.95,7.9,1.53);
    k.sign(rooms,'Staff route',[-10,.031,7.9],1.25,.27,slate,white,'floor');
    for(const x of [-16.7,11.3,16.5])k.person(rooms,[x,.03,7.92],slate);
    const tooling=k.group(rooms,'workshop-tool-staging',[-12.3,0,4.48]);
    for(const x of [-1.45,0,1.45])desk(k,tooling,x,-.58,slate);
    cabinet(k,tooling,-2.57,-.57,{h:1.76,paint:olive});
    cabinet(k,tooling,2.53,-.57,{h:1.56,paint:slate});
    pallets(k,tooling,1.69,1.13,canvas,{loads:1});
    pallets(k,tooling,2.77,1.13,slate,{loads:1});
    const serviceCart=cart(k,tooling);
    serviceCart.position.set(-.89,0,1.1);
    for(const x of [-3.12,3.21])boxAt(k,tooling,x,.35,1.74,.1,.7,.1,yellow,'tool-staging-bollard');
    k.sign(tooling,'Tool staging',[0,1.87,-.82],1.31,.27,steel,white);
  }
  const pit=k.item(root,'exchange','Transfer table & vehicle supports','The exchange road supports the parked vehicle at defined points. The support heads retract after refit. The moving table carries the detached bogie out beneath the body.',[-1.9,0,-5.8],[0,.7,2.6]);
  boxAt(k,pit,0,-1.68,2.865,4.34,.22,9.09,shade,'pit-foundation');
  for(const x of [-2.12,2.12]){
    boxAt(k,pit,x,-.797,2.865,.1,1.61,9.09,room,'pit-retaining-wall');
    boxAt(k,pit,x*.731,-1.537,2.865,.105,.066,9.09,bright,'transfer-guide');
  }
  for(const end of [-1.655,7.36])boxAt(k,pit,0,-.797,end,4.34,1.61,.07,room,'pit-end-wall');
  const approach=k.group(root,'workshop-approaches',pit.position.toArray());
  trackRoad(k,approach,-15.8,-2.17,0);
  trackRoad(k,approach,2.17,level===0?19.6:24.35,0);
  trackRoad(k,approach,2.17,4.73,5.58,false);
  const bodySupports=[];
  for(const side of [-1,1])for(const x of [-2.87,2.87]){
    const support=k.group(pit,'independent-carbody-support',[x,0,side*1.33]);
    boxAt(k,support,0,.08,0,.62,.16,.59,steel);
    boxAt(k,support,0,.51,0,.32,.79,.32,yellow);
    const head=k.group(support,'retractable-support-head');
    boxAt(k,head,0,.93,0,.18,.26,.18,bright);
    boxAt(k,head,0,1.11,-side*.061,.34,.12,.278,steel);
    bodySupports.push(head);
  }
  if(machine)for(const x of [-2.21,2.21]){
    for(const d of [2.1,3.35,4.6])boxAt(k,pit,x,.52,d,.07,1.04,.07,yellow);
    for(const y of [.54,1.02])boxAt(k,pit,x,y,3.35,.055,.049,2.5,yellow);
  }
  stripedEdge(k,pit,-1.95,1.95,7.36);
  stripedEdge(k,pit,-1.95,1.95,-1.655);
  const table=k.group(pit,'moving-table-bridge');
  boxAt(k,table,0,-.12,0,4.1,.24,3.18,slate,'table-deck');
  trackRoad(k,table,-2.17,2.17,0,false);
  for(const z of [-1.36,1.36])boxAt(k,table,0,.021,z,3.9,.03,.078,yellow,'table-edge');
  for(const x of [-1.55,1.55]){
    k.cylinder(table,.061,.29,[x,-.28,0],bright,'z','table-carrier');
    for(const z of [-1.07,1.07])boxAt(k,table,x,-.297,z,.23,.11,.34,steel,'lift-guide');
  }
  const frameSupports=[];
  for(const x of [-.48,.48])for(const z of [-1.32,1.32]){
    boxAt(k,table,x,.135,z,.27,.26,.26,steel,'frame-support-footing');
    boxAt(k,table,x,.407,z,.215,.282,.21,slate,'frame-lift-housing');
    const shoe=k.group(table,'frame-lift-shoe',[x,0,z]);
    k.cylinder(shoe,.059,.61,[0,.61,0],bright,'y','lift-rod');
    boxAt(k,shoe,0,.828,-Math.sign(z)*.16,.21,.05,.41,yellow,'frame-lift-arm');
    frameSupports.push(shoe);
  }
  const block=k.item(root,'vehicle','Wheel geometry screening','A measured wheel-profile exception is tied to a vehicle and axle identity before deciding where to send the work.',[-7.3,0,-5.8],[2.5,2.56,0]);
  const vehicleGroup=vehicle(k,block);
  const trigger=k.group(block,'wheel-profile-screening-station',[4.55,0,1.98]);
  cabinet(k,trigger,0,.32,{screen:true});
  const detected=statusLamp(k,trigger,0,1.94,.32);
  const bogie=k.item(root,'bogie','Bogie frame & assembly cell','Frame support, axlebox interfaces, axle load checks and the carried wheels are visible at the removal and reassembly stations.',[-1.9,0,-5.8],[0,.95,0]);
  const frame=bogieFrame(k,bogie);
  const retained=wheelset(k,bogie,-.94,.68,0,'wheelset-that-stays-on-table');
  const axle=k.item(root,'wheelset','Selected wheelset','Follow the same forged axle, paired wheels, treads, flanges and axle ends through the workshop.',[-.96,.68,-5.8]);
  const wheels=wheelset(k,axle,0,0,0,'wheelset-under-work');
  const crane=k.item(root,'crane','Bridge crane & lifting gear','Fixed runway beams carry the bridge. The trolley traverses the bridge and the hoist raises and lowers a load attached via a spreader.',[2.7,0,2.5],[0,5.52,0]);
  const runStart=.48,runEnd=11.65,runLength=runEnd-runStart;
  for(const z of [-4.42,2.55]){
    boxAt(k,crane,(runStart+runEnd)/2-2.7,4.93,z,runLength,.33,.24,steel,'crane-runway-web');
    boxAt(k,crane,(runStart+runEnd)/2-2.7,5.123,z,runLength,.075,.45,bright,'crane-runway-flange');
    for(const x of [-2.15,2.5,8.47]){
      boxAt(k,crane,x,2.35,z,.16,4.7,.2,steel,'runway-support');
      boxAt(k,crane,x,.08,z,.41,.16,.37,shade,'runway-foot');
    }
  }
  const bridge=k.group(crane,'traversing-crane-bridge');
  for(const x of [-.29,.29]){
    boxAt(k,bridge,x,5.44,-.935,.23,.37,7.27,yellow,'bridge-girder');
    boxAt(k,bridge,x,5.64,-.935,.28,.07,7.27,bright,'bridge-trolley-rail');
  }
  for(const z of [-4.42,2.55]){
    boxAt(k,bridge,0,5.27,z,.99,.2,.37,slate,'bridge-end-carriage');
    for(const x of [-.38,.38])k.cylinder(bridge,.09,.25,[x,5.168,z],dark,'z','runway-wheel');
  }
  const hoist=k.group(bridge,'hoist-trolley');
  boxAt(k,hoist,0,5.78,0,.81,.24,.69,steel,'hoist-carriage');
  k.cylinder(hoist,.158,.43,[0,5.593,0],slate,'x','wire-rope-drum');
  for(const side of [-1,1])k.cylinder(hoist,.078,.097,[side*.31,5.67,0],shade,'z','trolley-wheel');
  const rope=k.cylinder(hoist,.025,1,[0,3.5,0],dark,'y','varying-hoist-rope');
  const gear=k.group(hoist,'spreader-and-sling');
  boxAt(k,gear,0,0,0,.105,.119,1.34,yellow,'lifting-spreader');
  k.cylinder(gear,.09,.15,[0,.115,0],steel,'y','swivel');
  const slings=[-1,1].map(s=>k.path(gear,[[0,.028,s*.55],[0,-.6,s*.47],[0,-.66,s*.34]],dark,.021,'lifting-sling'));
  const inspect=k.item(root,'inspection','Wheelset inspection bench','Cradles control the wheelset position while dimensional observations and a separate ultrasonic check are associated with the identified axle.',[4.45,0,2.95],[0,.99,0]);
  for(const x of [-.28,.28])for(const s of [-1,1])roller(k,inspect,x,s*.715);
  desk(k,inspect,1.25,1.23,slate);
  const probe=k.group(inspect,'positioned-axial-probe',[0,.68,1.78]);
  boxAt(k,probe,0,-.42,-.04,.27,.68,.28,steel,'probe-upright');
  k.cylinder(probe,.088,.36,[0,0,-.23],blue,'z','probe-body');
  k.cylinder(probe,.045,.25,[0,0,-.365],bright,'z','probe-tip');
  k.path(inspect,[[0,.81,1.80],[.1,.2,1.75],[.94,.19,1.62],[1.19,.94,1.32]],steel,.024,'probe-lead');
  const inspectionLamp=statusLamp(k,inspect,1.24,1.55,1.24);
  const machineBay=k.item(root,'machining','Wheel reprofiling station','Controlled tool and wheel position shape the tread and flange profile. Whether a wheelset can be machined or must be replaced depends on its measured condition and approved criteria.',[10.65,0,2.95],[0,1.25,0]);
  boxAt(k,machineBay,0,.104,0,2.38,.202,2.85,steel,'lathe-bed');
  for(const s of [-1,1]){
    boxAt(k,machineBay,-.52,.55,s*1.13,.85,.72,.55,slate,'lathe-head');
    boxAt(k,machineBay,-.51,.862,s*1.13,.84,.08,.54,bright,'slide-way');
    k.cylinder(machineBay,.131,.335,[-.002,.68,s*1.285],shade,'z','axle-centre-support');
  }
  const tool=k.group(machineBay,'movable-lathe-tool',[.85,.68,-.715]);
  boxAt(k,tool,.04,-.092,0,.56,.22,.46,steel,'tool-rest');
  boxAt(k,tool,-.145,.035,0,.34,.118,.104,slate,'tool-holder');
  boxAt(k,tool,-.34,.035,0,.088,.042,.11,canvas,'tool-insert');
  cabinet(k,machineBay,1.48,-.55,{screen:true});
  const test=k.item(root,'verification','Bogie load check & recorder','The example checks the assembled bogie at a stationary fixture and retains the observations with the work record. A workshop check and authorization for a later movement are separate.',[-1.9,0,-.22],[0,2.45,0]);
  for(const side of [-1,1]){
    boxAt(k,test,side*2.46,1.585,1.69,.32,3.18,.27,slate,'press-column');
    boxAt(k,test,side*2.46,.055,1.69,.67,.11,.63,steel,'press-foot');
    boxAt(k,test,side*2.46,3.2,.95,.31,.29,1.78,steel,'press-side-beam');
  }
  boxAt(k,test,0,3.2,.106,5.12,.285,.49,steel,'press-crosshead');
  boxAt(k,test,0,3.2,1.69,5.12,.285,.29,steel,'press-brace');
  k.cylinder(test,.174,.34,[0,2.89,0],slate,'y','hydraulic-actuator');
  const ram=k.group(test,'bogie-load-ram',[0,0,0]);
  const ramStem=k.cylinder(test,.089,1,[0,2.433,0],bright,'y','telescoping-ram-rod');
  boxAt(k,ram,0,2.067,0,.53,.095,.45,steel,'load-platen');
  const proof=statusLamp(k,test,0,2.27,1.985);
  const logistics=k.item(root,'services','Workshop services & stores handover','Workshop distribution, overhead extraction and a marked staff route support maintenance. Parts enter through a distinct material handover.',[15.43,0,6.04],[0,1.4,0]);
  cabinet(k,logistics,1.32,-1.1,{h:1.81,paint:olive,screen:true});
  cabinet(k,logistics,.49,-1.1,{h:1.81,paint:olive});
  pallets(k,logistics,-.64,0,canvas,{loads:2});
  pallets(k,logistics,.57,0,slate,{loads:1});
  k.sign(logistics,'Parts handover',[.46,2.11,-.79],1.82,.29,slate,white);
  if(machine){
    for(const x of [-5.8,.75,7.3,13.75]){
      boxAt(k,rooms,x,5.27,-8.21,.084,.12,3.15,slate);
      boxAt(k,rooms,x,5.46,-8.21,2.55,.094,.08,white);
    }
    k.path(rooms,[[16.7,1.78,4.94],[16.7,4.26,4.94],[16.7,4.26,7.12],[-12.6,4.26,7.12]],slate,.067,'electrical-distribution-header');
    k.path(rooms,[[16.13,2,5.21],[16.13,4.03,5.21],[16.13,4.03,7.09],[-12.6,4.03,7.09]],teal,.055,'compressed-air-header');
    for(const x of [3.6,9.7]){
      k.path(rooms,[[x,4.03,7.09],[x,4.03,5.24],[x,1.52,5.24]],teal,.044,'air-drop');
      boxAt(k,rooms,x,.77,5.24,.15,1.54,.14,steel,'service-pedestal');
      k.cylinder(rooms,.16,.12,[x,1.48,5.32],teal,'z','hose-reel');
    }
  }
  const release=k.item(root,'release','Work record, movement & fleet duty','The recorded maintenance release, a valid movement arrangement and the fleet decision to allocate a service duty answer separate questions.',[14.6,0,-5.93],[0,1.65,2.09]);
  desk(k,release,.17,2.25);
  const releaseLights=[-1.05,0,1.05].map((x,i)=>{
    k.sign(release,['Work','Yard','Fleet'][i],[x,1.63,2.97],.73,.228,steel,white);
    return statusLamp(k,release,x,1.94,2.97);
  });
  workshopInterior(k,logistics,release,machineBay,inspect);
  updateWorkshop(k,{level,scenario,table,bodySupports,frameSupports,vehicleGroup,bogie,frame,retained,axle,wheels,bridge,hoist,rope,gear,slings,detected,probe,inspectionLamp,tool,ram,ramStem,proof,releaseLights});
  if(animated)addWorkshopPaths(k,scenario);
  if(level===3)k.fit([4.75,.81,3.35],5.8,[1,.68,1.34]);
}

// The two lanes represent different users. The component cart turns in a
// pocket near the test stand, clear of the straight staff aisle at z=7.9.
function workshopInterior(k,logistics,release,machineBay,inspect){
  const {root,level,scenario}=k;
  const installed=k.group(root,'bay-services-and-partitions');
  const route=k.group(installed,'material-handover-aisle');
  for(const z of [5.59,6.77])curb(k,route,-1.05,14.01,z,yellow);
  for(const x of [-2.58,-1.22])boxAt(k,route,x,.026,4.20,.069,.015,2.77,yellow);
  for(let x=1;x<=12;x+=2){
    for(const side of [-1,1])boxAt(k,route,x,.022,6.18+side*.12,.49,.012,.063,yellow).rotation.y=-side*.56;
  }
  const delivery=cart(k,logistics);
  delivery.name='work-bay-parts-trolley';
  kit(k,k.group(delivery,'bearing-kit-for-refit',[0,.338,0]),{paint:scenario===2?teal:slate});
  k.update(t=>{
    const p=level>=4?workshopPose(t,scenario).p:0;
    delivery.position.set(mix(13.61,-1.9,progress(p,.5,.597))-logistics.position.x,0,
      mix(6.18,2.84,progress(p,.613,.65))-logistics.position.z);
    delivery.rotation.y=-Math.PI/2*progress(p,.597,.613);
  });
  // Enclosed parts bench behind the tooling area with its own access opening.
  const cell=k.group(installed,'component-repair-bench',[-11.6,0,-.42]);
  const h=level===0?3.55:1.27;
  for(const x of [-4.55,4.55])boxAt(k,cell,x,h/2,0,.12,h,4.84,wall,'bench-side-wall');
  boxAt(k,cell,0,h/2,-2.42,9.2,h,.14,room,'bench-back-wall');
  for(const x of [-3.02,3.02])boxAt(k,cell,x,h/2,2.42,3.11,h,.14,wall,'bench-return');
  for(const x of [-1.46,1.46])boxAt(k,cell,x,1.35,2.42,.12,2.7,.16,steel);
  boxAt(k,cell,0,2.65,2.42,3,.24,.16,steel);
  k.sign(cell,'Component repair',[0,2.65,2.51],2.8,.28,slate,white);
  for(const x of [-2.85,0,2.85]){
    const bench=k.group(cell,'bearing-service-stand',[x,0,-1.21]);
    for(const a of [-.95,.95])for(const b of [-.35,.35])boxAt(k,bench,a,.46,b,.083,.92,.081,slate);
    boxAt(k,bench,0,.95,0,2.16,.085,.84,steel,'worktop');
    for(const dx of [-.61,.0,.61]){
      k.cylinder(bench,.215,.22,[dx,1.1,0],bright,'y','bearing-bench-housing');
      k.cylinder(bench,.125,.021,[dx,1.22,0],dark,'y','bearing-bench-bore');
    }
    boxAt(k,bench,0,1.6,-.66,2.13,.69,.08,slate,'backboard');
    for(let j=0;j<5;j++)boxAt(k,bench,-.8+j*.4,1.59,-.54,.345,.23,.26,j===0?yellow:blue,'component-bin');
    for(const dx of [-.87,.87])boxAt(k,bench,dx,.94,-.66,.051,1.88,.052,steel);
  }
  k.person(cell,[.54,.009,.33],blue).rotation.y=Math.PI;
  // A separately entered reporting desk overlooks the road. Keep the bay
  // envelope open over the track, including in the departure animation.
  const post=k.group(release,'reporting-booth',[0,0,3.16]);
  for(const x of [-1.76,1.76]){
    boxAt(k,post,x,.48,0,.09,.96,2.82,wall);
    for(const z of [-1.38,1.38])boxAt(k,post,x,1.31,z,.084,2.62,.084,slate);
    boxAt(k,post,x,2.56,0,.106,.12,2.86,steel);
  }
  for(const z of [-1.38,1.38])boxAt(k,post,0,2.56,z,3.61,.12,.12,steel);
  boxAt(k,post,0,.485,-1.38,3.52,.97,.1,room);
  boxAt(k,post,0,1.036,-1.38,3.52,.09,.16,slate);
  k.sign(post,'Work records',[0,2.53,1.46],1.79,.26,steel,white);
  // Resolve the machine's extraction line to a separate collector and stack.
  const collector=k.group(machineBay,'local-extraction-filter',[6.3,0,-5.53]);
  boxAt(k,collector,0,.10,0,.97,.2,1.32,steel);
  k.cylinder(collector,.432,2.88,[0,1.66,0],slate,'y','dust-collector');
  for(const y of [.51,1.72,2.92])k.cylinder(collector,.451,.122,[0,y,0],bright);
  k.path(collector,[[0,3.1,0],[0,4.45,0]],shade,.17,'hood-to-filter');
  k.path(collector,[[0,2.58,0],[0,2.58,.58],[0,7.41,.58]],slate,.134,'extraction-stack');
  k.cylinder(collector,.29,.088,[0,7.54,.58],steel);
  k.path(installed,[[10.65,2.68,1.79],[10.65,4.45,1.79],[10.65,4.45,-2.58],[16.95,4.45,-2.58]],shade,.17,'local-extraction-duct');
  boxAt(k,machineBay,0,2.47,-1.16,1.51,.35,.71,shade,'extraction-hood');
  if(level>=2){
    for(const x of [-14.9,-9.8,-4.7,.39,5.48,10.57,15.66]){
      boxAt(k,installed,x,4.29,7.1,.08,.08,.52,bright,'service-trapeze');
      for(const z of [6.9,7.3])boxAt(k,installed,x,5.43,z,.027,2.28,.027,steel,'service-rod');
    }
    boxAt(k,installed,0,6.56,7.1,35.4,.163,.54,steel,'service-beam');
    for(const x of [-17.6,17.6])boxAt(k,installed,x,3.27,7.1,.13,6.54,.13,steel,'service-end-column');
    for(const [x,z,h] of [[5.7,4.17,.97],[12.13,2.4,1.88],[-12.4,3.9,.97]]){
      // Machine branch travels below the crane runway, outside the hoist route.
      k.path(installed,[[x,4.26,7.12],[x,4.26,z],[x,h,z]],steel,.035,'machine-power-drop');
    }
  }
  if(level===3){
    k.sign(inspect,'Axle end',[.047,1.064,1.078],.84,.136,slate,white);
    k.sign(inspect,'Probe',[.08,.424,1.945],.61,.134,steel,white);
    for(const x of [-.37,.37])for(const s of [-1,1])
      k.cylinder(inspect,.029,.044,[x,.083,s*.857],bright,'y','cradle-fastener');
  }
}

function workshopPose(t,scenario){
  // Recovery repeats the sample before progress resumes. Degraded holds the original axle at inspection.
  const p=scenario===1?Math.min(t,.378):scenario===2? t<=.38?t:t<.47?.38:.38+(t-.47)*(.62/.53):t;
  const out=progress(p,.168,.232),back=progress(p,.79,.828),departure=progress(p,.941,1);
  const tableZ=mix(0,5.58,out*(1-back));
  const tableY=-1.15*(progress(p,.125,.168)-progress(p,.232,.25)+progress(p,.769,.79)-progress(p,.828,.855));
  const frameY=.67*(progress(p,.254,.276)-progress(p,.675,.7));
  const first=progress(p,.318,.347),across=progress(p,.346,.365),second=progress(p,.437,.479),ret=progress(p,.568,.617),recross=progress(p,.616,.634);
  const lift=progress(p,.3,.318)-progress(p,.365,.375)+progress(p,.42,.437)-progress(p,.479,.498)+progress(p,.55,.568)-progress(p,.635,.649);
  const axleX=-.96,pickupX=1.38,benchX=4.45,toolX=10.65;
  const roll=progress(p,.276,.3)-progress(p,.649,.675);
  const liftX=pickupX+(benchX-pickupX)*first+(toolX-benchX)*second+(pickupX-toolX)*ret;
  const liftZ=-.22+(2.95+.22)*(across-recross);
  const carried=p>=.3&&p<=.649;
  const wheelX=carried?liftX:mix(axleX,pickupX,roll)+20*departure;
  const wheelZ=carried?liftZ:-5.8+tableZ;
  const wheelY=.68+(carried?1.15*lift:tableY);
  return {p,tableZ,tableY,frameY,wheelX,wheelY,wheelZ,departure,roll,
    bridgeX:carried?wheelX:mix(pickupX,2.7,progress(p,.653,.735)),
    trolleyZ:carried?wheelZ:mix(-.22,2.5,progress(p,.653,.735)),carried};
}
function updateWorkshop(k,s){
  const {level,scenario}=s;
  k.update(t=>{
    const reference=level===3?(scenario===2?.38:.375):level===2?(scenario===0?.265:scenario===1?.378:.49):level===1&&scenario>0?.378:0;
    const v=workshopPose(level>=4?t:reference,scenario);
    const p=v.p, hold=scenario===1&&p>=.375 || scenario===2&&t>=.38&&t<.47&&level>=4;
    s.table.position.set(0,v.tableY,v.tableZ);
    s.vehicleGroup.position.x=20*v.departure;
    for(const head of s.bodySupports)head.position.y=-.25*progress(p,.856,.866);
    s.bogie.position.set(-1.9+20*v.departure,v.tableY,-5.8+v.tableZ);
    s.frame.position.y=v.frameY;
    for(const shoe of s.frameSupports)shoe.position.y=v.frameY;
    s.retained.rotation.z=-20*v.departure/.46;
    s.axle.position.set(v.wheelX,v.wheelY,v.wheelZ);
    const inProbe=progress(p,.375,.42),inLathe=progress(p,.498,.55);
    s.wheels.rotation.z=-(2*Math.PI*inProbe+4*Math.PI*inLathe+(20*v.departure+v.roll*2.34)/.46);
    s.bridge.position.x=v.bridgeX-2.7;
    s.hoist.position.z=v.trolleyZ-2.5;
    const pick=progress(p,.272,.296)-progress(p,.653,.704);
    const gearY=v.carried?v.wheelY+.66:mix(4.82,.68+.66,pick);
    s.gear.position.y=gearY;
    s.rope.position.y=(5.52+gearY)/2;
    s.rope.scale.y=Math.max(.08,5.52-gearY);
    for(const sling of s.slings)sling.visible=v.carried&&(p<.374||p>.417&&p<.495||p>.547);
    s.probe.position.z=1.78-.138*(progress(p,.371,.38)-progress(p,.418,.425));
    s.tool.position.x=.85-.106*(progress(p,.499,.522)-progress(p,.541,.55));
    s.ram.position.y=-.79*(progress(p,.695,.733)-progress(p,.752,.770));
    const rodBottom=2.075+s.ram.position.y;
    s.ramStem.position.y=(2.78+rodBottom)/2;
    s.ramStem.scale.y=2.78-rodBottom;
    s.detected(p<.20?'hold':p>=.87?'active':'dark');
    s.inspectionLamp(hold?'hold':p>=.414?'active':'dark');
    s.proof(p>=.744?'active':'dark');
    s.releaseLights.forEach((paint,i)=>paint(hold&&i===0?'hold':p>=[.87,.932,.98][i]?'active':'dark'));
  });
}
function addWorkshopPaths(k,scenario){
  const elapsed=p=>scenario===2&&p>.38?.47+(p-.38)*(.53/.62):p;
  const f=(a,b,points,range,label,paint=blue)=>k.flow(k.root,a,b,points,paint,range.map(elapsed),label);
  f('vehicle','exchange',[[-7.2,.06,-2.91],[-1.9,.06,-2.91]],[0,.125],'Assign the identified vehicle and axle to the protected bay');
  f('exchange','bogie',[[-1.9,.09,-5.8],[-1.9,-1.05,-5.8],[-1.9,-1.05,-.22],[-1.9,.09,-.22]],[.13,.26],'Bogie movement through the transfer channel');
  f('bogie','inspection',[[1.38,1.82,-.22],[4.45,1.82,-.22],[4.45,1.82,2.95],[4.45,.69,2.95]],[.28,.375],'Hoist transfers the selected wheelset');
  if(scenario===1){
    f('inspection','release',[[4.45,.04,5.58],[4.45,.04,6.88],[14.6,.04,6.88],[14.6,.04,-2.7]],[.42,.77],'Result unresolved • work and movement stay on hold',amber);
    return;
  }
  f('inspection','machining',[[4.45,1.82,2.95],[10.65,1.82,2.95]],[.42,.5],'Inspected axle goes to reprofiling');
  f('machining','bogie',[[10.65,1.82,2.95],[1.38,1.82,2.95],[1.38,1.82,-.22]],[.55,.66],'Wheelset returns to its original bogie');
  f('services','bogie',[[13.61,.045,6.18],[-1.9,.045,6.18],[-1.9,.045,2.84]],[.5,.65],'Stores handover supplies the work bay',teal);
  f('bogie','verification',[[-2.54,.032,1.46],[-1.92,.032,1.46],[-1.92,.032,.94]],[.66,.75],'Assembled bogie goes under a load check');
  f('verification','release',[[-1.9,.048,1.28],[-1.9,.048,6.91],[14.6,.048,6.91],[14.6,.048,-2.91]],[.75,.875],'Verification result becomes part of the work record');
  f('release','vehicle',[[14.6,.04,-3.24],[14.6,.04,-3.57],[-2.6,.04,-3.57]],[.88,.944],'Separate yard movement condition');
}

function palletRack(k,parent,x,z,{rows=3,levels=3,empty=-1}={}){
  const size=1.34;
  for(let i=0;i<=rows;i++)for(const s of [-1,1]){
    const xx=x+(i-rows/2)*size,zz=z+s*.49;
    boxAt(k,parent,xx,1.56,zz,.067,3.1,.09,slate,'rack-upright');
    boxAt(k,parent,xx,.487,zz,.14,.95,.12,yellow,'upright-protector');
    boxAt(k,parent,xx,.056,zz,.2,.11,.19,steel,'rack-baseplate');
  }
  for(let l=0;l<levels;l++){
    const h=.4+l*.995;
    boxAt(k,parent,x,h,z,rows*size-.08,.081,.96,shade,'rack-deck');
    for(const s of [-1,1])boxAt(k,parent,x,h,z+s*.5,rows*size,.13,.08,amber,'rack-beam');
    for(let i=0;i<rows;i++){
      if(i===empty&&l===0)continue;
      const off=x+(i-(rows-1)/2)*size;
      boxAt(k,parent,off,h+.103,z,1.072,.102,.84,canvas,'rack-pallet');
      boxAt(k,parent,off,h+.302,z,1.02,.33,.73,[slate,canvas,olive][(i+l)%3],'inventory-bin');
      boxAt(k,parent,off,h+.3,z+.372,.253,.1,.014,white,'inventory-location-tag');
      for(let t=0;t<5;t++)boxAt(k,parent,off-.075+t*.016,h+.3,z+.383,.006,.051,.008,dark,'part-barcode');
    }
  }
}
function cart(k,parent){
  const g=k.group(parent,'powered-parts-trolley');
  boxAt(k,g,0,.185,0,1.53,.19,.97,yellow,'trolley-chassis');
  boxAt(k,g,.06,.2965,0,1.33,.083,.92,steel,'cargo-deck');
  for(const x of [-.54,.54])for(const s of [-1,1]){
    k.cylinder(g,.137,.11,[x,.143,s*.447],dark,'z','trolley-wheel');
    k.cylinder(g,.066,.12,[x,.143,s*.448],bright,'z','trolley-hub');
  }
  for(const z of [-.34,.34])boxAt(k,g,.66,.58,z,.068,.82,.068,slate,'trolley-handle');
  boxAt(k,g,.66,.989,0,.069,.061,.75,slate,'trolley-cross-handle');
  return g;
}
function kit(k,parent,{open=false,paint=slate}={}){
  boxAt(k,parent,0,.062,0,1.03,.124,.79,steel,'sealed-kit-base');
  for(const x of [-.46,.46])boxAt(k,parent,x,.225,0,.09,.29,.79,paint,'case-end');
  for(const z of [-.351,.351])boxAt(k,parent,0,.225,z,.87,.29,.088,paint,'case-side');
  const lid=boxAt(k,parent,0,.399,open?-.65:0,1.02,.089,.78,paint,'packing-lid');
  if(open){lid.rotation.x=.52;lid.position.y=.555;}
  for(const x of [-.3,.3])boxAt(k,parent,x,.285,.403,.085,.09,.029,bright,'case-latch');
  boxAt(k,parent,0,.225,.402,.27,.127,.018,white,'tracked-kit-tag');
  for(let i=0;i<8;i++)boxAt(k,parent,-.09+i*.019,.226,.416,.007,.079,.007,dark,'kit-barcode');
  if(open){
    boxAt(k,parent,0,.148,0,.86,.061,.64,shade,'fitted-case-insert');
    for(const x of [-.228,.225]){
      const spacer=k.cylinder(parent,.102,.212,[x,.221,0],steel,'z','bearing-cartridge');
      spacer.rotation.x=.04;
      k.cylinder(parent,.083,.025,[x,.221,.12],bright,'z','seal-face');
      k.cylinder(parent,.043,.027,[x,.221,.128],dark,'z','inner-ring');
      for(const z of [-.141,.156])boxAt(k,parent,x,.182,z,.277,.093,.065,dark,'foam-protection');
    }
  }
}
function buildStores(k){
  const {root,level,scenario}=k;
  const ground=k.group(root,'stores-site');
  const b=13.4,a=-13.4;
  slabs(k,ground,[[a,b,-7.85,7.85]]);
  wallBays(k,ground,{a,b,back:-7.85,front:7.85,height:4.92,closed:level===0,bay:4.5});
  if(level===0){
    boxAt(k,ground,1.25,-.395,0,43,.42,21,olive,'landscape-plinth');
    boxAt(k,ground,1.25,-.198,0,41,.11,19,paving,'service-apron');
    boxAt(k,ground,17.64,-.1,1.9,8.54,.205,5.74,shade,'truck-apron');
    boxAt(k,ground,-15.4,-.069,1.73,4.1,.16,4.35,room,'workshop-connector');
    for(const x of [14.25,15.2,16.15,17.1,18.05,19,19.95])boxAt(k,ground,x,.026,5.91,.27,.018,1.2,white);
    const truck=k.group(ground,'delivery-vehicle-at-apron',[15.85,0,.83]);
    boxAt(k,truck,1.14,.58,0,6.13,.27,2.35,steel,'chassis');
    boxAt(k,truck,.25,1.89,0,4.58,2.49,2.51,bright,'enclosed-cargo-body');
    boxAt(k,truck,.25,3.171,0,4.61,.101,2.535,roof,'cargo-roof');
    for(const z of [-1.266,1.266]){
      boxAt(k,truck,.25,1.255,z,4.42,.14,.028,slate,'cargo-lower-rail');
      for(const x of [-1.13,-.41,.31,1.03,1.75])boxAt(k,truck,x,2.04,z,.031,1.73,.025,roof,'cargo-panel-joint');
    }
    boxAt(k,truck,3.19,1.625,0,1.53,2.05,2.29,slate,'cab');
    boxAt(k,truck,3.95,2.20,0,.035,.67,1.94,steel,'windscreen');
    for(const z of [-1.16,1.16])boxAt(k,truck,3.34,2.17,z,.68,.55,.04,roof,'side-window');
    for(const x of [-1.26,-.13,3.18])for(const z of [-1.072,1.072]){
      k.cylinder(truck,.455,.232,[x,.46,z],dark,'z','road-tyre');
      k.cylinder(truck,.237,.243,[x,.46,z],shade,'z','road-wheel');
    }
  }
  boxAt(k,ground,0,.008,.8,26.72,.012,3.35,0xb9c3c3,'handling-lane');
  for(const z of [-.88,2.48])curb(k,ground,a,b,z,yellow);
  aisles(k,ground,-13.23,12.98,6.15,1.38);
  if(level>0){
    const office=k.group(ground,'stores-office');
    boxAt(k,office,-5.53,1.015,6.97,4.36,2.03,.075,bright);
    boxAt(k,office,-5.53,1.7,6.94,4.07,.57,.056,roof);
    for(const x of [-7.53,-6.26,-4.82,-3.47])boxAt(k,office,x,1.69,6.89,.053,.59,.095,steel);
    for(const x of [-10.26,-1.16,11.3])k.person(ground,[x,.021,6.24],slate);
  }
  const receiving=k.item(root,'receiving','Delivery & receiving apron','Receipt associates the delivered item with the shipment. A clear unloading lane and separate marked staff route lead to the store.',[12.25,0,.81],[0,1.42,0]);
  boxAt(k,receiving,1.3,.071,0,1.74,.13,2.86,shade,'dock-leveller');
  for(const side of [-1,1]){
    boxAt(k,receiving,.94,1.65,side*1.49,.12,3.3,.13,steel,'dock-post');
    boxAt(k,receiving,-1,.4,side*1.55,.12,.8,.12,yellow,'clearance-bollard');
  }
  boxAt(k,receiving,.94,3.25,0,.15,.13,3.06,steel,'dock-portal');
  pallets(k,receiving,.08,-.87,canvas,{loads:2});
  pallets(k,receiving,.35,.94,olive,{loads:1});
  const acceptance=k.item(root,'check-in','Receipt identity check','The store compares the order, item and traceability record before allowing the stock location or work-order issue to change.',[7.9,0,3.4],[0,1.49,0]);
  desk(k,acceptance,.07,-.08);
  cabinet(k,acceptance,1.05,.36,{h:1.44,paint:olive});
  const scan=k.group(acceptance,'barcode-reader');
  boxAt(k,scan,.4,1.06,.19,.07,.095,.095,dark,'reader-foot');
  boxAt(k,scan,.4,1.24,.16,.095,.27,.08,slate,'reader-support');
  boxAt(k,scan,.4,1.385,.185,.26,.14,.156,steel,'reader-head');
  boxAt(k,scan,.4,1.326,.194,.21,.022,.11,red,'reader-aperture');
  const intakeLamp=statusLamp(k,acceptance,.16,1.57,-.09);
  const holdZone=k.item(root,'hold','Exception & quarantine bay','A mismatched item remains physically separated and unavailable for issue while its identity or disposition is investigated.',[8.05,0,-3.45],[0,1.2,0]);
  boxAt(k,holdZone,0,.012,0,3.15,.015,2.52,0xd4b686,'hold-zone-floor');
  for(const z of [-1.21,1.21])stripedEdge(k,holdZone,-1.53,1.53,z);
  safetyRail(k,holdZone,-1.56,1.56,-1.25,yellow);
  k.sign(holdZone,'Hold',[0,1.22,-1.22],.7,.246,steel,white);
  const holdLamp=statusLamp(k,holdZone,.93,.69,-1.03);
  for(const x of [-1.43,1.43])boxAt(k,holdZone,x,.48,.4,.089,.96,.09,slate);
  const stock=k.item(root,'stock','Identified reserve stock','Protected racks keep items available by verified location. Short-term work staging and quarantined stock occupy separate spaces.',[.72,0,-3.3],[0,1.64,0]);
  palletRack(k,stock,-1.36,0,{rows:4,empty:3});
  palletRack(k,stock,-1.36,-2.8,{rows:4,levels:2});
  palletRack(k,stock,4.31,-2.8,{rows:3});
  if(level>1){
    for(const x of [-3.46,-2.12,-.78,.56])boxAt(k,stock,x,1.23,.562,.265,.125,.025,white,'shelf-location-label');
    k.sign(stock,'Controlled stock',[-.354,3.32,.56],1.67,.27,steel,white);
  }
  const orders=k.item(root,'order','Work-order kitting bench','A task record identifies the required part and work bay. Issue links the verified kit to that work order without closing the maintenance task.',[-4.65,0,3.62],[0,1.44,0]);
  desk(k,orders,-.08,.66);
  boxAt(k,orders,.13,.962,-.455,1.65,.104,1.215,slate,'kit-opening-bench');
  for(const dx of [-.57,.82])for(const dz of [-.92,.034])boxAt(k,orders,dx,.469,dz,.065,.938,.065,steel);
  cabinet(k,orders,-1.1,.59,{h:1.45,paint:slate,screen:true});
  pallets(k,orders,1.1,.42,canvas,{loads:1});
  const issueLamp=statusLamp(k,orders,.34,1.56,.03);
  const goods=k.item(root,'kit','Tagged bearing kit','The reusable case protects the assembly and carries an identifier. A matching location or shape alone is insufficient to identify the component.',[11.23,.338,.82],[0,.31,0]);
  const firstKit=k.group(goods,'received-bearing-kit');
  kit(k,firstKit,{open:level===3,paint:scenario===0?slate:amber});
  k.sign(firstKit,'A17',[.224,.234,.412],.164,.087,steel,white);
  const substitute=k.group(root,'verified-replacement-kit',[-1.35,.338,-1.86]);
  kit(k,substitute,{paint:teal});
  k.sign(substitute,'B24',[.224,.234,.412],.164,.087,steel,white);
  const workshop=k.item(root,'workshop','Workshop handover & protected walkway','The kit is handed over at the workshop material entrance. Staff can use the adjoining marked route without entering the vehicle exchange area.',[-11.82,0,.79],[0,1.25,0]);
  boxAt(k,workshop,-.78,-.037,0,1.54,.086,3.48,room,'connecting-apron');
  for(const z of [-1.46,1.46])boxAt(k,workshop,-.78,1.59,z,.12,3.18,.12,steel,'workshop-jamb');
  boxAt(k,workshop,-.78,3.15,0,.12,.18,3.06,steel,'workshop-header');
  safetyRail(k,workshop,-.78,1.73,1.74);
  pallets(k,workshop,.81,-1.21,canvas,{loads:1});
  k.sign(workshop,'To workshop',[-.78,3.25,.24],1.41,.265,slate,white,'side');
  // Transfer lanes share the cart deck height. The horizontal cart stays
  // in its lane while the case crosses onto the selected roller spur.
  for(const [target,x,stop] of [[stock,1.37,-1.86],[stock,-1.35,-1.86],[holdZone,8.05,-3.38]]){
    const spur=k.group(target,'side-transfer-spur',[x-target.position.x,0,-target.position.z]);
    for(const dx of [-.57,.57]){
      for(const z of [stop-.22,.14])boxAt(k,spur,dx,.155,z,.076,.31,.076,steel);
      boxAt(k,spur,dx,.259,stop/2,.078,.106,.51-stop,slate,'spur-side-member');
      boxAt(k,spur,dx,.382,stop-.42,.06,.32,.071,yellow);
    }
    for(let z=.24;z>stop-.38;z-=.147)k.cylinder(spur,.058,1.10,[0,.28,z],bright,'x','transfer-roller');
    boxAt(k,spur,0,.382,stop-.445,1.19,.17,.061,yellow,'spur-end-stop');
  }
  for(const side of [-1,1]){
    const x=8.05+side*1.48;
    for(const z of [-4.68,-2.29])boxAt(k,ground,x,.818,z,.067,1.64,.067,steel);
    for(const y of [.38,.99,1.56])boxAt(k,ground,x,y,-3.49,.061,.064,2.39,yellow,'segregation-frame');
    for(let j=0;j<10;j++)boxAt(k,ground,x,.962,-4.55+j*.235,.022,1.19,.022,slate);
  }
  for(const [x,title] of [[1.37,'Stock · A'],[-1.35,'Stock · B'],[8.05,'Review']]){
    k.sign(ground,title,[x,.049,1.987],1.42,.365,x===8.05?amber:slate,white,'floor');
  }
  // Pedestrian access and stock records sit beyond the work benches.
  for(const [a,b] of [[-10.0,-6.91],[-2.83,2.05],[3.88,6.39],[10.16,12.53]])safetyRail(k,ground,a,b,5.26,slate);
  const count=k.group(ground,'inventory-reconciliation-office',[2.94,0,3.94]);
  for(const x of [-2.63,2.63]){
    boxAt(k,count,x,.556,0,.09,1.11,2.48,wall);
    for(const z of [-1.24,1.24])boxAt(k,count,x,1.15,z,.083,2.3,.085,steel);
  }
  boxAt(k,count,0,.555,-1.24,5.26,1.11,.1,wall);
  for(const z of [-1.24,1.24])boxAt(k,count,0,2.29,z,5.33,.15,.11,steel);
  for(const x of [-1.38,1.38])desk(k,count,x,-.48);
  k.person(count,[1.37,0,.49],blue).rotation.y=Math.PI;
  k.sign(count,'Stock records',[0,2.3,1.31],2.16,.29,slate,white);
  for(const [x,z] of [[-4.65,3.62],[7.9,3.4],[2.94,3.94]]){
    k.path(ground,[[x,3.6,-6.9],[x,3.6,z],[x,1.02,z]],steel,.026,'stock-records-drop');
  }
  boxAt(k,ground,1.63,3.59,-6.9,13.0,.123,.161,steel,'records-tray');
  for(const x of [-4.65,2.94,7.9])boxAt(k,ground,x,3.6,-7.32,.08,.08,.86,slate,'tray-wall-bracket');
  const deliveryCart=cart(k,root);
  k.update(t=>setStoresPose(k,{t,level,scenario,goods,firstKit,substitute,deliveryCart,intakeLamp,holdLamp,issueLamp}));
  if(level>=4)addStoresPaths(k,scenario);
  if(level===3)k.fit([-4.23,1.06,3.32],4.75,[1,.68,1.35]);
}
function setStoresPose(k,s){
  const {level,scenario}=s;
  const t=level===3?.69:level===2?.395:level>=4?s.t:level===1&&scenario>0?.395:0;
  const received=mix(11.23,scenario?8.05:7.9,progress(t,.035,.2));
  const stock=mix(received,1.37,progress(t,.23,.34));
  const picked=mix(stock,-4.65,progress(t,.49,.61));
  const out=mix(picked,-11.72,progress(t,.7,.985));
  const pending=scenario>0&&t>=.20&&(scenario===1||t<.62);
  const dock=scenario?received:out;
  const offload=scenario?4.20*progress(t,.206,.365):2.68*(progress(t,.344,.4)-progress(t,.43,.49));
  s.goods.position.set(dock,.338,.82-offload);
  s.deliveryCart.position.set(dock,0,.82);
  s.substitute.visible=scenario===2;
  if(scenario===2){
    const fetch=mix(received,-1.35,progress(t,.39,.53));
    const pick=mix(-1.35,-4.65,progress(t,.61,.695));
    const x=mix(pick,-11.72,progress(t,.72,.985));
    s.substitute.position.set(x,.338,mix(-1.86,.82,progress(t,.54,.607)));
    s.deliveryCart.position.x=t<.54?fetch:x;
  }
  if(level===3){
    // The selected kit is a separate bench illustration at anatomy scale.
    s.goods.position.set(-4.49,1.015,3.15);
    s.deliveryCart.position.set(-4.1,0,.82);
  }
  s.intakeLamp(pending?'hold':t>=.2?'active':'dark');
  s.holdLamp(scenario>0&&t>=.237?'hold':'dark');
  s.issueLamp(!pending&&t>=.69?'active':'dark');
}
function addStoresPaths(k,scenario){
  const f=(a,b,points,range,label,paint=blue)=>k.flow(k.root,a,b,points,paint,range,label);
  f('receiving','check-in',[[11.5,.035,.82],[7.9,.035,.82],[7.9,.035,2.65]],[0,.2],'Relate the shipment to the order');
  if(scenario>0)f('check-in','hold',[[7.9,.041,2.59],[8.027,.041,.8],[8.03,.041,-3.38]],[.206,.365],'Physical exception route to quarantine',amber);
  if(scenario===1)return;
  if(scenario===0)f('check-in','stock',[[7.9,.042,.68],[1.37,.042,.68],[1.37,.042,-1.86]],[.23,.4],'Put the verified stock away');
  else f('check-in','stock',[[7.9,.042,2.59],[7.9,.042,1.06],[-1.35,.042,1.06],[-1.35,.042,-1.86]],[.39,.53],'Locate a traceable replacement',teal);
  const x=scenario===2?-1.35:1.37;
  f('stock','order',[[x,.048,-1.86],[x,.048,.88],[-4.65,.048,.88],[-4.65,.048,2.56]],scenario===2?[.54,.69]:[.43,.69],'Link the picked kit to the job');
  f('order','workshop',[[-4.65,.05,2.54],[-4.65,.05,.94],[-11.72,.05,.94]],[.7,1],'Hand the tagged kit to the workshop');
}

const workshop={
  id:'workshop',title:'Rolling-stock workshop',subtitle:'Follow one wheelset from a reported defect through removal, inspection and return to service.',
  contexts:['depot-maintenance','depot-workshop','depot-testing','depot-condition','depot-utilities'],
  sources:[references.standard,references.drop,references.bench,references.inspection,references.release],
  levels:[
    {title:'Connect the depot road and workshop',text:'The generic vehicle enters on a through road. The shorter cross aisle leads from the exchange bay to the wheel shop and parts handover.',focus:'vehicle',see:link('depot-overview','depot-layout','layout'),seeLabel:'Open the depot overview'},
    {title:'Reveal the work bays',text:'Look below the track for the transfer channel. Fixed body supports surround it, the bridge crane serves the shop and a marked pedestrian aisle skirts the heavy handling area.',focus:'exchange',see:link('depot-maintenance','depot-bogie-drop','lifting'),seeLabel:'Inspect the bogie lowering example'},
    {title:'Follow load from one support to the next',text:'The table raises the removed bogie to the assembly cell. Inspect the crane runway, bridge and hoist, then locate the inspection stand, wheel lathe and the load fixture.',focus:'crane',see:link('depot-workshop','depot-bogie-workshop','bogie'),seeLabel:'Open the bogie equipment study'},
    {title:'Look at the axle end and wheel profile',text:'The axle and both wheels stay together as one component. Cradles support the treads, a distinct probe approaches the axle end and a witness mark makes rotation visible.',focus:'wheelset',see:link('depot-workshop','depot-wheelset-inspection','ndt'),seeLabel:'Inspect the ultrasonic fixture'},
    {title:'Track one wheelset through the work',text:'Step from the reported defect to the rebuilt bogie and checked work record. The carbody stays supported while the bogie and wheelset are away.',focus:'vehicle',see:link('depot-workshop','depot-wheel-lathe','u2000'),seeLabel:'Compare an installed underfloor lathe'},
    {title:'Hold a job without the required evidence',text:'Select an inconclusive check to keep the part in the inspection bay. In the recovered case a repeat observation supports continuing the illustrated work.',focus:'inspection',see:link('depot-testing','depot-functional-checks','stationary'),seeLabel:'Explore vehicle test arrangements'},
  ],
  scenarios:[
    {title:'Normal service',text:'Inspection evidence supports reprofiling the selected wheelset. The part returns to its bogie and the workshop checks the assembly before the vehicle leaves.',evidence:'The three panels distinguish recorded maintenance release, yard movement and fleet allocation. The demonstration does not establish operating authority.'},
    {title:'Inspection result inconclusive',text:'The same axle stops in the inspection fixture. The bogie and vehicle wait, and no later operation is depicted.',evidence:'An unresolved item remains associated with the work record. A parked vehicle and a completed handling task supply no inspection result.'},
    {title:'Repeat inspection resolves the hold',text:'The scene pauses with the axle at inspection and depicts a later confirmed observation. The same axle then continues through machining and refit.',evidence:'The repeat result is associated with the same axle. The study shows elapsed ordering and equipment interfaces without determining acceptability.'},
  ],
  steps:[
    {title:'Identify the vehicle and axle',text:'A wheel-profile exception is associated with the parked vehicle and selected wheelset.',focus:'vehicle',result:'The observation justifies a work decision. A screening alert alone leaves cause and remedy open.'},
    {title:'Support the body',text:'The exchange bay keeps the carbody on fixed supports before the detached bogie starts moving.',focus:'exchange',result:'The body and transfer table carry different loads. The other bogie stays under the vehicle.'},
    {title:'Return the bogie to shop level',text:'The table lowers and traverses the channel, then rises beneath the assembly-cell opening.',focus:'bogie',result:'The pit provides separation from the supported body. The receiving opening defines where the table can rise.'},
    {title:'Check the removed wheelset',text:'The hoist takes the selected wheelset to an inspection cradle. Bring the probe to the axle end and follow the result.',focus:'inspection',result:'Compare wheel geometry and material evidence. An inconclusive observation holds further work in this example.'},
    {title:'Reprofile the identified wheel',text:'The crane carries the wheelset to a machine with defined supports. The wheel rotates relative to the cutting tool.',focus:'machining',result:'Reprofiling changes the tread and flange geometry. Inspection and available material guide the decision to repair or replace.'},
    {title:'Set up the refit',text:'The hoist returns the wheelset to its original bogie. The supported frame will settle back over its axlebox interfaces.',focus:'bogie',result:'Track the component identity and support at both ends of the transfer. The case on the service trolley reaches the marked pocket. Delivery alone cannot verify installation.'},
    {title:'Check the assembly',text:'A stationary load fixture engages the rebuilt bogie. The bogie transfer then returns it under the carbody.',focus:'verification',result:'The observation applies to the tested assembly and its conditions. The record retains the associated results.'},
    {title:'Record the maintenance release',text:'After refit the work record and verification travel to the release desk. The vehicle is still on the workshop road.',focus:'release',result:'The release addresses the work and relevant limitations. The yard movement needs its own conditions and authority.'},
    {title:'Depart and allocate a fleet duty',text:'With the yard movement arranged, the vehicle leaves the bay. Fleet planning assigns it to its next duty.',focus:'release',result:'Movement and allocation remain separate decisions. Neither follows from a single workshop indication.'},
  ],
  build:buildWorkshop,
};
const stores={
  id:'stores',title:'Stores and workshop logistics',subtitle:'Follow a tagged component from receiving to the work bay and see where an identity mismatch stops the job.',
  contexts:['depot-support'],
  sources:[references.rrx,references.standard,references.release],
  levels:[
    {title:'Connect delivery to the workshop',text:'The receiving apron and workshop door sit at opposite ends of a marked material route. Inside the store, staff circulation runs separately from the trolley aisle.',focus:'receiving',see:link('depot-overview','depot-stores','layout'),seeLabel:'Locate stores in the depot'},
    {title:'Open receiving, stock and staging',text:'The shortened walls reveal the intake desk, protected pallet racks, quarantine bay and issue desk. Three roller spurs connect the trolley lane to two staging positions and a separate hold bay.',focus:'stock',see:link('depot-support','depot-stores','materials'),seeLabel:'Open the stores equipment view'},
    {title:'Check the stock location and order',text:'Find the printed case identifier, shelf location, scanner and job record. A location helps find a part, while the item identity connects to the work.',focus:'check-in'},
    {title:'Open the reusable bearing case',text:'Formed inserts support the cartridge and protect the seal faces. On this separate bench example, compare the surface tag with the protected parts inside.',focus:'kit',see:link('depot-workshop','depot-wheelset','cartridge'),seeLabel:'Inspect a bearing cartridge example'},
    {title:'Deliver the picked kit',text:'Follow receipt, verification, storage, picking and handover. The same tracked kit goes from the delivery dock to workshop staging in the normal case.',focus:'receiving',see:link('depot-workshop','depot-bogie-workshop','bogie'),seeLabel:'Open the receiving workshop'},
    {title:'Keep suspect stock out of issue',text:'Compare a mismatch with an accepted substitute. The amber A17 case remains in quarantine while the teal B24 case travels from stock to the job.',focus:'hold',see:link('depot-support','depot-work-planning','planning'),seeLabel:'Follow work planning'},
  ],
  scenarios:[
    {title:'Normal service',text:'Receiving verifies the component identity. The cart delivers that kit to stores, retrieves it against a work order and hands it to the workshop.',evidence:'The A17 identifier follows the same case through the roller spur and work-order handover.'},
    {title:'Component identity mismatch',text:'An exception diverts the received case to a separate hold bay. The kit stays there and no shop issue is shown.',evidence:'The hold protects uncertain stock from being issued. A vehicle’s work remains open even when the shipment has been received.'},
    {title:'Verified replacement selected',text:'A17 stays on hold. A separate B24 kit leaves stock for the trolley and receives its own work-order entry before delivery.',evidence:'Two parts retain separate records. The outgoing replacement provides continuity without resolving the held item’s disposition.'},
  ],
  steps:[
    {title:'Receive the shipment',text:'The tagged kit enters the store from the road apron. Keep the delivery location and actual order together.',focus:'receiving',result:'Dock receipt records arrival. It supplies no evidence that the package satisfies the intended work order.'},
    {title:'Check the case identity',text:'The intake desk compares the part identifier with the order and receiving record.',focus:'check-in',result:'The work needs matching identity and applicable evidence. A mismatch sends the item to the hold bay.'},
    {title:'Put away or segregate the kit',text:'In the normal case the trolley stages the case at its stock location. The exception route leads separately to quarantine.',focus:'stock',result:'A verified location helps find the part later. Retain physical separation and an explicit record for suspect items.'},
    {title:'Issue to the task',text:'Pick the kit and record its intended work and receiving bay. The replacement case follows this path only after its own check.',focus:'order',result:'An issue transfers material to the job. Installation, testing and maintenance release still have their own records.'},
    {title:'Hand over at the workshop entrance',text:'The marked material route ends at the workshop handover next to protected staff circulation.',focus:'workshop',result:'The work bay receives known material. A parts delivery neither confirms the repair nor grants authority to move the vehicle.'},
  ],
  build:buildStores,
};
const step=(title,text,focus,result)=>({title,text,focus,result});
workshop.scenarios[1].steps=[
  ...workshop.steps.slice(0,3),
  step('Find the inconclusive reading','The wheelset is in its inspection cradle. The amber state identifies a result that does not support continuing.','inspection','The result applies to this axle and has to remain with its work record.'),
  step('Keep machining on hold','The cutting station stays idle while the selected wheelset remains in the inspection fixture.','machining','No repair or replacement decision is established.'),
  step('Keep the axle identified','The component stays with its inspection cradle and its identification. The empty axle position remains visible at the bogie.','wheelset','Holding the part prevents subsequent work from obscuring the unresolved observation.'),
  step('Leave the rebuilt-assembly check pending','The bogie has no completed refit or load check in this case.','verification','The fixture produces no evidence for a complete assembly.'),
  step('Retain the open work record','The unresolved reading reaches the desk and keeps maintenance release pending.','release','Movement and fleet allocation also remain open in this example.'),
  step('Keep the vehicle in the protected bay','The carbody and bogie remain where the job stopped.','vehicle','The case ends with an unresolved condition.'),
];
workshop.scenarios[2].steps=[
  ...workshop.steps.slice(0,3),
  step('Repeat the check on the same axle','The wheelset remains supported while the original result is reviewed. A later reading allows the work to continue.','inspection','Trace both readings to the same axle and keep their different evidence states.'),
  step('Resume the planned repair','The crane can take the verified wheelset to the reprofiling station after the repeat observation.','machining','Resolve the evidence before proceeding with the selected task.'),
  step('Return the wheelset from machining','The same hoist moves the component back toward the refit station.','crane','The wheelset, lifting gear and returning support must align at the handover.'),
  step('Connect refit and assembly evidence','The frame settles and the load fixture acts on the rebuilt bogie.','verification','Retain the result against this assembly and its observed condition.'),
  step('Return to the supported vehicle','The carriage receives the checked bogie. Maintenance can record a release once the evidence and refit are complete.','exchange','Record the remaining condition and limitations before the next decision.'),
  workshop.steps[8],
];
stores.scenarios[1].steps=[
  stores.steps[0],
  step('Find a mismatch','The identified kit and the order do not agree at the check-in desk.','check-in','The identity exception has to travel with the physical case.'),
  step('Send the case to quarantine','The cart presents the case to the side rollers, which deliver it to the hold area.','hold','The case remains unavailable for issue.'),
  step('Keep the order unfilled','The issue desk stays pending while the held kit is unavailable.','order','A request and a shipment do not establish a verified stock issue.'),
  step('Leave the workshop handover empty','The held case stays in quarantine through the end of the sequence.','workshop','Repair cannot be credited with this material.'),
];
stores.scenarios[2].steps=[
  stores.steps[0],
  stores.scenarios[1].steps[1],
  step('Keep the original case on hold','The amber case remains in quarantine. The materials desk identifies a separately tagged verified replacement.','hold','The original case’s record and disposition remain open.'),
  step('Issue the verified substitute','The separate replacement crosses the stock rollers to the trolley before order issue.','order','The order now names the replacement item that actually goes to the workshop.'),
  stores.steps[4],
];
export const facilities=[workshop,stores];
