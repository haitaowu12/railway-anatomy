// Two fictional facilities. Equipment identities and room coordinates are shared
// by the site, cutaway, anatomy and operating studies.
const wall = 0xe5dfd1;
const floor = 0xcec9bb;
const curb = 0xa6a1a0;
const graphite = 0x334653;
const dark = 0x243443;
const metal = 0x8397a3;
const trim = 0x426778;
const tint = 0x416579;
const copper = 0xb26a44;
const yellow = 0xdca94e;
const blue = 0x1670bd;
const cyan = 0x267f89;
const violet = 0x6851ac;
const green = 0x318766;
const alarm = 0xe59a42;

const clamp = n => Math.min(1, Math.max(0, n));
const transition = (t, from, to) => {
  const u = clamp((t - from) / (to - from));
  return u * u * (3 - 2 * u);
};
const glow = (T, color) => new T.MeshBasicMaterial({color});
const setLamp = (lamp, color) => lamp.material.color.setHex(color);

function base(k, w, d, col = floor) {
  const {root, box} = k;
  box(root, [w, .38, d], [0, -.22, 0], curb, 'thick concrete plinth');
  box(root, [w - .14, .055, d - .14], [0, -.034, 0], col, 'floor finish');
}

function marks(k, parent, x1, x2, z1, z2, color = yellow) {
  const {box} = k;
  for (const z of [z1,z2]) box(parent, [x2 - x1, .016, .037], [(x1 + x2) / 2, .005, z], color);
  for (const x of [x1,x2]) box(parent, [.037, .016, z2 - z1], [x, .005, (z1 + z2) / 2], color);
}

function doors(k, p, width, height, z) {
  const {box,cylinder} = k;
  for (const [x,w] of [[-.49 * width,.07],[.49 * width,.07],[0,.05]])
    box(p, [w,height,.055], [x,height/2,z], metal);
  for (const x of [-.25 * width,.25 * width]) {
    box(p, [width*.46,height-.09,.045], [x,height/2,z], tint);
    box(p, [width*.36,height*.50,.015], [x,height*.66,z+.027], 0x88a6b4);
    box(p, [.031,height*.15,.056], [x-Math.sign(x)*width*.12,height*.45,z+.05], graphite);
    for (const y of [.25,height-.25]) cylinder(p,.027,.09,[x+Math.sign(x)*width*.19,y,z+.025],metal);
  }
}

function louvre(k,p,x,y,z,w,h) {
  k.box(p,[w,h,.06],[x,y,z],graphite);
  for(let i=0;i<7;i++)k.box(p,[w-.04,.029,.022],[x,y+(i-3)*h*.135,z+.034],metal);
}

function roof(k,p,width,depth,height,z) {
  const {box} = k;
  box(p,[width+.27,.23,depth+.32],[0,height,z],graphite);
  box(p,[width+.36,.055,depth+.43],[0,height+.135,z],metal);
  for(let x=-width/2+.36;x<width/2;x+=.67)
    box(p,[.027,.021,depth+.30],[x,height+.171,z],0xa9b5ba);
}

function cutoffWalls(k, p, width, d, z, h, partitions, facade = wall) {
  const {box,level} = k;
  const rear = z - d/2, front = z + d/2;
  const tall = level===0 ? h : level===1 ? 1.15 : .58;
  const end = level===0 ? h : level===1 ? .56 : .28;
  for (const x of [-width/2,width/2])
    box(p,[.21,end,d],[x,end/2,z],facade);
  box(p,[width,tall,.22],[0,tall/2,rear],facade);
  box(p,[width,.135,.145],[0,tall+.017,rear+.12],trim);
  for (const x of partitions) {
    box(p,[.18,tall,d-.96],[x,tall/2,z-.43],facade);
    box(p,[.205,.032,d-.92],[x,tall+.014,z-.43],trim);
    box(p,[.20,.022,.82],[x,.01,front-.45],metal);
  }
  box(p,[width,.21,.22],[0,.105,front],trim);
  if(level===0) {
    box(p,[width,h-.18,.16],[0,(h-.18)/2+.16,front],facade);
    for (let x=-width/2+.35;x<width/2;x+=.41)
      box(p,[.023,h-.24,.024],[x,h/2,front+.083],0xbabbb3);
    roof(k,p,width,d,h+.1,z);
  }
}

function cabinet(k,p,{w=1.08,h=2.04,d=.97,skins=true,col=trim}={}) {
  const {box} = k;
  for(const y of [.075,h-.07]) box(p,[w,.14,d],[0,y,0],graphite);
  box(p,[w,h-.24,.075],[0,h/2,-d/2+.042],col);
  for(const x of [-w/2+.044,w/2-.044]) {
    for(const z of [-d/2+.057,d/2-.057])
      box(p,[.09,h-.19,.115],[x,h/2,z],col);
    if(skins) box(p,[.053,h-.23,d-.13],[x,h/2,0],col);
  }
  if(skins) {
    box(p,[w-.15,h-.23,.053],[0,h/2,d/2-.069],col);
    box(p,[.037,.18,.052],[w*.32,h*.53,d/2-.025],metal);
    louvre(k,p,0,h*.23,d/2-.032,w*.72,.22);
  }
  return {w,h,d};
}

function indicator(k,p,x,y,z,color=green) {
  k.cylinder(p,.038,.022,[x,y,z-.012],dark,'z');
  return k.cylinder(p,.022,.023,[x,y,z],glow(k.T,color),'z');
}

// ---------- Traction substation ----------

const powerPoints = {
  incoming: [-8.9,0,-1.82], transformer: [-5.95,0,-1.87],
  rectifier: [-2.96,0,-1.87], feeder: [.31,0,-1.87],
  contact: [3.7,0,4.65], train: [.3,0,4.0], return: [2.17,0,-1.90],
  battery: [5.18,0,-2.1], telemetry: [7.7,0,-2.05]
};

function tractionRailway(k, p) {
  const {box,cylinder,path} = k;
  box(p,[21.4,.116,5.82],[0,.027,5.48],0x9c9690,'railway corridor');
  for (const center of [4,7.05]) {
    for(let x=-10.45;x<=10.45;x+=.46)
      box(p,[.23,.107,1.91],[x,.125,center],0xacab9d,'concrete sleeper');
    for (const z of [center-.57,center+.57]) {
      box(p,[21.5,.028,.12],[0,.191,z],graphite,'rail foot');
      box(p,[21.5,.095,.042],[0,.24,z],metal,'rail web');
      box(p,[21.5,.064,.079],[0,.32,z],0xafb9b9,'rail head');
    }
  }
  if(k.variant==='overhead') {
    for(const x of [-8.8,-.9,7.0]) {
      box(p,[.38,.20,.41],[x,.138,2.63],curb);
      box(p,[.17,4.05,.17],[x,2.25,2.63],metal);
      path(p,[[x,4.26,2.63],[x,4.16,4],[x,3.74,4]],metal,.035);
      path(p,[[x,3.77,2.63],[x,4.16,3.97]],metal,.032);
      for(let j=0;j<4;j++)cylinder(p,.074,.025,[x,4.16,2.74+j*.039],wall,'z');
    }
    path(p,[[-10.65,4.16,4],[-8.8,4.16,4],[-4.8,3.80,4],[-.9,4.16,4],[3.05,3.80,4],[7,4.16,4],[10.62,4.02,4]],copper,.023,'messenger');
    for(let i=0;i<16;i++) {
      const x=-9.9+i*1.31;
      const offset=Math.abs((x+8.8)/7.9-Math.round((x+8.8)/7.9));
      path(p,[[x,3.74,4],[x,4.16-offset*.72,4]],metal,.014,'dropper');
    }
  } else {
    for(let x=-10;x<=10;x+=1.33) {
      box(p,[.28,.11,.2],[x,.226,4.80],curb);
      cylinder(p,.075,.12,[x,.335,4.80],wall);
    }
  }
}

function powerExterior(k) {
  const {root,box,cylinder,group,sign,person,level}=k;
  base(k,23.8,16.9,0xc1c4b7);
  box(root,[19.7,.07,6.39],[0,.012,-2.59],floor,'building floor');
  box(root,[21.8,.034,1.45],[0,.01,1.55],0xa7aeb0,'access apron');
  box(root,[1.56,.04,6.7],[10.62,.017,-2.18],0xa7aeb0,'vehicle approach');
  const room=group(root,'modular enclosure');
  cutoffWalls(k,room,19.7,6.33,-2.59,3.1,[-7.25,-4.48,-1.46,3.62],0xd5d7d0);
  for(let x=-9.4;x<9.5;x+=.67)
    box(root,[.015,.01,1.34],[x,.036,1.53],curb);
  if(level===0){
    for (const x of [-8.65,-5.95,-2.94,.13,5.36,7.99]){
      const entry=group(room,'service entry',[x,0,.682]);
      doors(k,entry,1.53,2.22,0);
      box(room,[1.81,.13,.31],[x,2.24,.79],graphite);
    }
    for(const x of [-7.18,-4.25,-1.21,1.18,3.28,8.95]) louvre(k,room,x,2.68,.677,.63,.36);
    sign(room,'TRACTION POWER',[2.11,2.72,.699],2.34,.39,dark);
    for(const x of [-11.03,10.96]) {
      box(root,[.10,.86,6.97],[x,.52,-2.3],0xabb9af);
      for(let z=-5.8;z<1.54;z+=1.2)cylinder(root,.05,1.36,[x,.70,z],metal);
    }
  } else {
    for(const [x1,x2] of [[-9.53,-7.66],[-7.01,-4.71],[-4.22,-1.74],[-1.18,2.91],[3.91,9.13]]){
      box(root,[x2-x1,.010,.93],[(x1+x2)/2,.055,-3.73],0xbbb8ae);
      marks(k, root,x1,x2,-2.98,-.80);
    }
    for(let i=0;i<25;i++)
      box(root,[.084,.018,.27],[-7.5+i*.54,.052,-.27],metal,'trench cover');
  }
  for(const x of [-9.42,-6.92,-4.35,-1.25,3.46,9.38])
    cylinder(root,.075,.73,[x,.39,1.05],yellow,'y','bollard');
  if(level<=2) person(root,[9.45,.055,2.0],trim).rotation.y=-.55;
  tractionRailway(k,root);
}

function castCoil(k,p,detail) {
  const {box,cylinder,path} = k;
  for(const x of [-.71,.71])box(p,[.17,.15,1.1],[x,.1,0],metal);
  for(const y of [.31,1.84]) {
    box(p,[2.12,.15,.60],[0,y,-.04],graphite);
    for(const z of [-.37,.32])
      box(p,[2.19,.13,.073],[0,y,z],metal);
  }
  for (const x of [-.66,0,.66]) {
    cylinder(p,.255,1.32,[x,1.075,-.02],0x8f5142);
    for(const y of [.408,1.738]) cylinder(p,.264,.046,[x,y,-.02],0x69463c);
    for(const y of [.51,1.65]) box(p,[.29,.052,.22],[x,y,.239],0xa76651);
    for(const y of [.84,1.42]) {
      cylinder(p,.057,.12,[x+.051,y,.275],wall,'z');
      cylinder(p,.031,.055,[x+.051,y,.35],copper,'z');
    }
    for(const z of [-.24,.22]) cylinder(p,.028,.07,[x,1.94,z],metal);
    if(detail) {
      box(p,[.12,.057,.012],[x,1.09,.244],yellow);
      path(p,[[x,1.43,.38],[x+.05,1.99,.44],[x+.05,2.03,-.11]],copper,.021);
    }
  }
  for(const x of [-1.03,1.03])for(const y of [.32,1.83]) cylinder(p,.037,.029,[x,y,.37],metal,'z');
}

function rectifierBay(k,p,detail) {
  const {box,cylinder,path} = k;
  cabinet(k,p,{w:1.47,h:2.23,d:1.15,skins:false});
  box(p,[1.20,.10,.85],[0,.48,0],metal);
  for(const row of [0,1])for(let i=0;i<3;i++){
    const x=(i-1)*.388, y=1.14+row*.49;
    box(p,[.29,.26,.12],[x,y,-.20],metal);
    for(let j=0;j<(detail?8:4);j++)
      box(p,[.021,.27,.26],[x+(j-((detail?8:4)-1)/2)*(detail?.031:.066),y,-.028],0xa8b8bf);
    cylinder(p,.10,.076,[x,y,.166],graphite,'z');
    for(const z of [.116,.21])cylinder(p,.115,.022,[x,y,z],copper,'z');
    if(detail)for(const xx of [-.105,.105])box(p,[.02,.28,.12],[x+xx,y,.22],metal);
  }
  for(const [y,co] of [[1.96,copper],[.89,cyan]]) {
    box(p,[1.14,.061,.071],[0,y,.278],co);
    for(let i=-1;i<=1;i++)path(p,[[i*.388,y,.278],[i*.388,y>.99?1.63:1.14,.278],[i*.388,y>.99?1.63:1.14,.21]],copper,.019);
  }
  box(p,[1.19,.26,.075],[0,.30,.395],trim);
  louvre(k,p,0,.29,.44,.82,.18);
}

function dcBreaker(k,p,detail) {
  const {box,group,cylinder,path,sign,level} = k;
  cabinet(k,p,{w:1.24,h:2.39,d:1.27,skins:!detail});
  const side=group(p,'auxiliary compartment',[-.85,0,-.06]);
  cabinet(k,side,{w:.44,h:2.28,d:1.12,skins:true,col:graphite});
  sign(side,'CTRL',[0,1.85,.507],.33,.12,dark);
  const live = indicator(k,side,.045,1.67,.525);
  const gap = group(p,'moving breaker arm');
  if(detail){
    box(p,[.92,.13,.88],[0,.46,-.03],metal);
    box(p,[.68,.11,.74],[0,1.25,-.07],0x68747a);
    cylinder(p,.17,.146,[0,1.12,.35],graphite,'z','spring and actuator casing');
    cylinder(p,.06,.17,[0,1.12,.48],metal,'z');
    for(const x of [-.32,.32]){
      box(p,[.091,.47,.36],[x,1.88,.066],0xbfae93,'arc chamber side wall');
      for(const y of [.83,1.50,1.63])cylinder(p,.053,.038,[x,y,.275],wall,'z');
    }
    for(let i=0;i<10;i++) {
      const y=1.70+i*.038;
      box(p,[.54,.016,.26],[0,y,.084],metal,'arc splitter plate');
      for(const side of [-1,1])
        box(p,[.171,.017,.126],[side*.185,y,.27],metal,'splitter side');
    }
    box(p,[.52,.072,.24],[0,1.62,.27],0x907b63,'arc chamber mouth');
    path(p,[[0,1.49,-.08],[0,1.49,.20],[.28,1.49,.33]],copper,.037,'fixed bus');
    box(p,[.104,.079,.154],[.250,1.49,.291],copper,'fixed contact');
    cylinder(p,.045,.25,[-.25,1.49,.27],metal,'z','arm pivot');
    gap.position.set(-.25,1.49,.266);
    box(gap,[.385,.047,.097],[.206,0,0],copper,'moving contact arm');
    box(gap,[.097,.065,.129],[.399,0,.017],0xc88756,'moving contact');
    box(p,[.65,.26,.09],[0,.61,.46],trim);
    for(const x of [-.24,.24])cylinder(p,.039,.026,[x,.61,.51],metal,'z');
    for(let i=0;i<6;i++)cylinder(p,.041,.047,[.23,1.49,-.37+i*.06],wall,'z');
  } else if (level>0){
    sign(p,'DC FEEDER',[0,1.92,.599],.88,.23,dark);
    box(p,[.36,.24,.035],[0,1.45,.596],dark);
    box(p,[.26,.078,.018],[0,1.46,.622],0x79abb5);
    for(const x of [-.12,0,.12])cylinder(p,.028,.04,[x,1.32,.625],metal,'z');
  }
  return {live,gap};
}

function powerEquipment(k) {
  const {root,level,variant,item,box,cylinder,path,sign,group}=k;
  const detail=level>=2;
  const make=(id,label,description,anchor)=>item(root,id,label,description,powerPoints[id],anchor);
  const incoming=make('incoming','Incoming AC switchgear','Connects the electricity network to the substation transformer. A utility intake indication and an outgoing feeder indication describe different equipment.',[0,2.15,.65]);
  cabinet(k,incoming,{w:1.35,h:2.25,d:1.18,col:graphite});
  for(const x of [-.35,0,.35]) {
    cylinder(incoming,.07,.25,[x,2.36,-.32],wall);
    if(detail)path(incoming,[[x,2.49,-.32],[x,2.61,-.48],[x,2.67,-.93]],copper,.035);
  }
  if(level!==0)sign(incoming,'AC INTAKE',[0,1.91,.57],.97,.22,dark);

  const transformer=make('transformer','Dry traction transformer','The primary and secondary are electrically separate. A shared magnetic core couples them and the output feeds the rectifier.',[0,1.93,.57]);
  castCoil(k,transformer,detail);

  const rectifier=make('rectifier','Diode rectifier','Three AC phase inputs feed a diode assembly. Separate output busbars supply positive DC and receive traction return. The heat sinks reject electrical losses.',[0,2.23,.54]);
  rectifierBay(k,rectifier,detail);

  const feeder=make('feeder','DC feeder breaker','An illustrative air-break assembly separates conducting contacts. The chamber above the contacts shows where arc control belongs. The returned position, feeder current and independent safe-work evidence each answer a different question.',[0,2.37,.61]);
  const {live,gap}=dcBreaker(k,feeder,level>=3);

  const ret=make('return','Traction return bus','The wheelsets and bonded running rails complete the traction circuit back to the substation. The cyan path shows the designed traction return.',[0,1.45,.51]);
  cabinet(k,ret,{w:1.19,h:1.64,d:.95,col:trim,skins:!detail});
  box(ret,[.928,.085,.093],[0,1.06,.24],cyan);
  for(const x of [-.31,0,.31]){
    path(ret,[[x,1.06,.238],[x,.62,.24],[x,.43,.39]],copper,.034);
    cylinder(ret,.048,.029,[x,1.06,.301],metal,'z');
  }
  if(level>0)sign(ret,'RETURN',[0,1.43,.416],.89,.18,dark);

  const contact=make('contact',variant==='overhead'?'DC contact wire':'DC conductor rail',variant==='overhead'?'The roof pantograph slides on the contact wire. The train collects DC in this variant.':'A vehicle shoe makes sliding contact with the separate DC conductor. The loading rails still support the wheels and carry the normal return in this variant.',[0,variant==='overhead'?3.78:.43,.15]);
  if(variant==='overhead') {
    path(contact,[[-14.28,3.74,-.65],[6.99,3.74,-.65]],copper,.031,'contact wire');
  } else {
    box(contact,[21.30,.093,.095],[-3.7,.436,.15],copper,'third rail');
    box(contact,[21.30,.058,.166],[-3.7,.524,.15],graphite,'illustrative protection cover');
  }

  const train=make('train','Generic EMU traction load','Collected DC powers the vehicle converter. Follow the collector and then leave the train through the wheelset return. The model holds the train still so the circuit is easier to trace.',[0,2.47,.66]);
  box(train,[6.25,.22,1.41],[0,.76,0],graphite,'underframe');
  box(train,[6.15,1.78,1.38],[0,1.70,0],0xcbd5cf,'carbody');
  box(train,[6.03,.105,1.26],[0,2.60,0],metal,'roof edge');
  box(train,[5.61,.104,1.09],[0,2.67,0],trim,'roof');
  for(const z of [-.705,.705]){
    box(train,[6.01,.156,.021],[0,1.17,z],trim);
    for(let i=0;i<7;i++){
      const x=(i-3)*.72;
      box(train,[.57,.55,.023],[x,1.91,z],tint);
      box(train,[.562,.043,.027],[x,2.16,z],0x96b8c2);
    }
    for(const x of [-1.46,1.46]) {
      box(train,[.55,1.36,.027],[x,1.65,z],metal);
      box(train,[.018,1.32,.028],[x,1.65,z+Math.sign(z)*.017],dark);
      box(train,[.33,.475,.027],[x,1.93,z+Math.sign(z)*.017],tint);
    }
  }
  for(const x of [-3.079,3.079]){
    box(train,[.022,.61,1.17],[x,1.98,0],dark);
    for(const z of [-.45,.45])cylinder(train,.049,.026,[x+Math.sign(x)*.026,1.31,z],0xe1bf7d,'x');
  }
  for(const x of [-1.895,1.895]) {
    for (const z of [-.40,.40]) box(train,[.93,.104,.15],[x,.695,z],graphite,'bogie side frame');
    for (const z of [-.36,.36]) cylinder(train,.08,.11,[x,.773,z],metal,'y','body support');
  }
  for(const x of [-2.2,-1.59,1.59,2.2]) {
    cylinder(train,.066,1.26,[x,.575,0],metal,'z');
    for(const z of [-.57,.57]) {
      cylinder(train,.223,.101,[x,.575,z],graphite,'z');
      cylinder(train,.082,.119,[x,.575,z],metal,'z');
    }
  }
  if(variant==='overhead'){
    box(train,[.59,.061,.51],[.25,2.754,0],graphite);
    for(const x of [-.21,.21])cylinder(train,.069,.12,[.25+x,2.828,0],wall);
    path(train,[[.05,2.87,0],[.59,3.28,0],[.26,3.68,0]],graphite,.035);
    path(train,[[.36,2.87,0],[.69,3.28,0],[.26,3.68,0]],metal,.024);
    box(train,[.27,.042,.63],[.26,3.72,0],graphite,'pantograph head');
  }else{
    path(train,[[.18,.72,.575],[.18,.514,.63],[.18,.44,.653]],metal,.032);
    box(train,[.36,.053,.115],[.18,.44,.695],copper,'supply shoe');
  }

  const battery=make('battery','Control DC supply','The charger and battery support selected controls, protection and indicators. They do not replace the traction transformer or keep train motors supplied.',[0,1.8,.55]);
  cabinet(k,battery,{w:1.34,h:1.97,d:.79,skins:false,col:graphite});
  const batteryLamp=indicator(k,battery,.31,1.68,.393);
  box(battery,[1.01,.30,.64],[0,1.68,.01],trim);
  for(const y of [.38,.81,1.24]){
    box(battery,[1.13,.035,.63],[0,y-.15,.016],metal);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.244;
      box(battery,[.205,.249,.49],[x,y,.019],dark);
      for(const dx of [-.051,.051])cylinder(battery,.029,.038,[x+dx,y+.143,.16],dx>0?copper:metal);
    }
  }
  if(level>0)sign(battery,'CONTROL DC',[0,1.69,.394],.73,.171,dark);

  const telemetry=make('telemetry','Protection and telemetry','Independent observations reach an operator through local acquisition and a communications link. A fresh position update reports the apparatus state, while an acknowledgement reports receipt of a message.',[0,2.1,.61]);
  cabinet(k,telemetry,{w:1.15,h:2.12,d:.91,skins:true,col:graphite});
  box(telemetry,[.56,.36,.032],[0,1.66,.437],dark);
  box(telemetry,[.48,.27,.03],[0,1.66,.464],0x84a7b8);
  for(let i=0;i<3;i++)box(telemetry,[.35-i*.057,.019,.01],[-i*.027,1.72-i*.066,.483],tint);
  const telemetryLamp=indicator(k,telemetry,.33,1.45,.474);
  if(level>0)sign(telemetry,'EVENTS',[0,1.97,.443],.74,.17,dark);
  return {live,gap,batteryLamp,telemetryLamp};
}

function powerScene(k) {
  const {root,level,variant,scenario,group,path,flow,fit,update} = k;
  powerExterior(k);
  const {live,gap,batteryLamp,telemetryLamp} = powerEquipment(k);
  if(level===3)fit([.05,1.35,-1.82],5.15,[.72,.98,1.47]);

  // These are qualitative traces of distinct circuit and information paths.
  // Only the outgoing DC segment depends on this illustrative feeder pole.
  const active=group(root,'available traction circuit');
  if(level>=4) {
    const y=variant==='overhead'?3.745:.47;
    const cz=variant==='overhead'?4:4.8;
    const fx=powerPoints.feeder[0], rx=powerPoints.return[0], trainX=variant==='overhead'?.55:.48;
    flow(root,'incoming','transformer',[[-8.9,2.38,-1.72],[-8.9,2.63,-.91],[-5.95,2.63,-.91],[-5.95,1.63,-1.30]],blue,[0,.18],'AC to primary terminals');
    flow(root,'transformer','rectifier',[[-5.95,1.58,-1.22],[-5.95,2.42,-.76],[-2.96,2.42,-.76],[-2.96,1.62,-1.30]],blue,[.19,.38],'Coupled energy through the secondary');
    flow(root,'rectifier','feeder',[[-2.96,1.95,-1.56],[-2.96,.11,-.35],[fx,.11,-.35],[fx,1.52,-1.58]],blue,[.38,.57],'DC output available up to the feeder');
    const feedRoute=[[fx,1.50,-1.57],[fx,.13,.28],[3.7,.13,.28],[3.7,.13,2.24],[3.7,y,2.24],[3.7,y,cz]];
    path(root,feedRoute,0x777f82,.045,'outgoing cable route');
    flow(active,'feeder','contact',feedRoute,blue,[.52,.72],'DC feeder to collector segment');
    flow(active,'contact','train',[[3.7,y,cz],[trainX,y,cz],[trainX,variant==='overhead'?2.75:.77,variant==='overhead'?4:4.62],[trainX,1.20,4]],blue,[.66,.83],'Current reaches the vehicle drive');
    flow(active,'train','return',[[trainX,.75,4],[1.89,.56,4.565],[1.89,.36,4.565],[rx,.36,4.565],[rx,.12,.07],[rx,1.06,-1.66]],cyan,[.83,1],'Wheelset and running-rail return');
    flow(active,'return','rectifier',[[rx,1.06,-1.66],[rx,.15,-.13],[-2.96,.15,-.13],[-2.96,.89,-1.52]],cyan,[.87,1],'Negative bus closes the circuit');
    flow(root,'battery','telemetry',[[5.18,1.63,-1.72],[5.18,2.55,-.81],[7.7,2.55,-.81],[7.7,1.64,-1.59]],violet,[.45,.70],'Separate control DC supply');
    flow(root,'feeder','telemetry',[[fx,1.68,-1.43],[fx,2.72,-.65],[7.7,2.72,-.65],[7.7,1.49,-1.57]],violet,[.62,.95],'Protection and measured position report');
  }
  update(t => {
    const clock=level<4 ? 1 : t;
    const open=scenario===1 ? transition(clock,.35,.47) : scenario===2 ? 1-transition(clock,.54,.73) : 0;
    gap.rotation.z=-.68*open;
    active.visible=open<.000001;
    setLamp(live,active.visible?green:alarm);
    setLamp(batteryLamp,green);
    setLamp(telemetryLamp,scenario===1&&clock>.47 || scenario===2&&clock<.81?alarm:green);
  });
}

// ---------- Telecommunications equipment room ----------

const telecomPoints = {
  endpoint:[-7.02,0,4.04], 'fiber-a':[-5.02,0,-2.18], 'fiber-b':[-5.02,0,-.67],
  patch:[-3.15,0,-1.53], switch:[-1.45,0,-1.53], gateway:[.15,0,-1.53],
  ups:[3.09,0,-1.53], cooling:[5.07,0,-1.5], monitor:[6.54,0,3.06]
};

function telecomExterior(k) {
  const {root,group,box,cylinder,path,person,sign,level}=k;
  base(k,18.6,13.2,0xd7d4ca);
  box(root,[16.54,.058,5.82],[0,.002,-1.97],floor,'building floor');
  box(root,[16.54,.045,4.79],[0,.003,3.24],0xdad6c7,'platform access');
  box(root,[17.8,.23,.21],[0,.024,5.82],graphite,'platform edge section');
  for(let i=0;i<34;i++){
    const x=-8.30+i*.50;
    box(root,[.49,.044,.35],[x,.115,5.28],yellow,'tactile strip');
    if(level<=1)for(const j of [-1,1])cylinder(root,.025,.012,[x,.141,5.28+j*.107],0xc7903a);
  }
  const enclosure=group(root,'telecommunications suite');
  cutoffWalls(k,enclosure,16.55,5.81,-2.01,3.22,[-6.06,1.49,4.21],0xdfded2);
  for(const x of [-4.10,-.66,2.90,5.73]){
    if(level===0) {
      const entry=group(enclosure,'technical suite entry',[x,0,.988]);
      doors(k,entry,1.70,2.23,0);
      box(enclosure,[1.93,.11,.4],[x,2.27,1.13],trim);
    }
    if(level===0)louvre(k,enclosure,x,2.69,.999,.91,.25);
  }
  if(level===0) {
    sign(enclosure,'TELECOMMUNICATIONS',[-1.36,2.74,1.015],2.65,.32,dark);
    for(const x of [-8.1,-6.5,-4.5,-2.5,-.5,1.5,3.5,5.5,7.5])
      box(root,[.09,.095,3.77],[x,3.34,3.03],trim);
    for(const x of [-8.1,.55,7.56])
      box(root,[.12,3.16,.13],[x,1.62,2.04],graphite);
    box(root,[16.5,.13,1.04],[0,3.47,1.58],metal,'partial canopy');
  }
  if(level>=1) {
    for(let i=0;i<17;i++) {
      box(root,[.015,.012,3.67],[-6.01+i*.62,.039,-1.62],0xb8b2a7);
      if(i<6)box(root,[14.41,.012,.016],[.356,.040,-3.63+i*.61],0xb8b2a7);
    }
    for(const [x1,x2] of [[-5.65,1.17],[1.82,3.88],[4.56,6.0]])
      marks(k,root,x1,x2,-.57,.62);
    const tray=group(root,'overhead ladder tray');
    for(const z of [-3.20,-2.89])box(tray,[10.95,.065,.058],[-.81,2.62,z],metal);
    for(let i=0;i<27;i++)box(tray,[.028,.036,.37],[-6.21+i*.40,2.63,-3.045],metal);
    for(const x of [-5.62,-3.4,-.93,1.02,3.86])
      path(tray,[[x,2.59,-3.045],[x,2.59,-4.61],[x,2.85,-4.61]],graphite,.029);
  }
  for(const x of [-7.42,7.57]){
    box(root,[.18,.07,.39],[x,.069,3.61],curb);
    box(root,[.118,2.84,.115],[x,1.53,3.61],metal);
    box(root,[.575,.06,.118],[x-.13,2.91,3.61],graphite);
    box(root,[.43,.025,.075],[x-.11,2.861,3.61],0xf4ecd1);
  }
  if(level<=2)person(root,[4.84,.061,4.52],trim).rotation.y=-.25;
}

function portFace(k,p, x,y,z,kind,count,spacing) {
  const {box,cylinder} = k;
  const face = kind==='optical'?0x598f8f:graphite;
  for(let i=0;i<count;i++){
    const px=x+(i-(count-1)/2)*spacing;
    box(p,[.052,.041,.016],[px,y,z],face);
    box(p,[.036,.027,.024],[px,y,z+.009],dark);
    if(kind==='optical') {
      for(const dx of [-.011,.011]) cylinder(p,.0073,.012,[px+dx,y,z+.023],0xb7d4cb,'z');
    }else{
      for(const dx of [-.008,0,.008])box(p,[.0027,.008,.027],[px+dx,y-.009,z+.011],copper);
    }
  }
}

function rack(k,p,{style='patch',anatomy=false}={}) {
  const {box,cylinder,path,group} = k;
  const body=cabinet(k,p,{w:.82,h:2.14,d:.95,skins:false,col:graphite});
  for(const x of [-.329,.329]){
    box(p,[.045,1.96,.058],[x,1.071,.362],metal);
    for(let i=0;i<(anatomy?29:12);i++)
      box(p,[.014,.014,.010],[x,.172+i*(anatomy?.063:.156),.395],dark);
  }
  const extract=group(p,'serviceable rack component');
  const shown=style==='patch'?[1.79,1.58,1.21]:style==='switch'?[1.69,1.38,1.12]:[1.72,1.38,1.16];
  for(const [i,y] of shown.entries()){
    const primary=i===0;
    const leaf=primary?extract:p;
    if(anatomy&&primary){
      box(leaf,[.622,.039,.686],[0,y-.071,.020],metal);
      for(const x of [-.30,.30])box(leaf,[.022,.104,.698],[x,y-.02,.018],metal);
    }else box(leaf,[.615,.116,.740],[0,y,.006],i===1?trim:graphite);
    box(leaf,[.676,.116,.062],[0,y,.392],i===1?trim:metal);
    for(const x of [-.309,.309])cylinder(leaf,.015,.025,[x,y,.428],metal,'z');
    const n=style==='patch'?8:style==='switch'?(primary?4:6):4;
    portFace(k,leaf,style==='switch'&&primary?-.098:0,y,.425,style==='patch'||style==='switch'&&primary?'optical':'copper',n,style==='patch'?.071:.078);
    if(style==='switch'&&primary)portFace(k,leaf,.177,y,.425,'copper',3,.073);
  }
  for(const [x,y] of [[-.186,1.789],[.03,1.583],[.137,1.789]]){
    if(style==='patch'){
      const attachment=y>1.7?extract:p;
      path(attachment,[[x,y,.449],[x,y-.062,.53],[x+.079,y-.145,.58],[x+.101,y-.226,.48]],violet,.013,'fibre patch lead');
    }
  }
  if(anatomy&&style==='patch'){
    for(const side of [-1,1]){
      box(extract,[.178,.022,.33],[side*.16,1.756,-.027],graphite);
      for(let n=0;n<3;n++){
        const radius=.059+n*.013;
        const pts=Array.from({length:25},(_,i) => {
          const angle=i*Math.PI/12;
          return [side*.16+radius*Math.cos(angle),1.78+n*.009,-.042+radius*Math.sin(angle)];
        });
        path(extract,pts,violet,.006,'stored fibre loop');
      }
      path(extract,[[side*.16,1.787,.05],[side*.196,1.787,.22],[side*.196,1.79,.397]],violet,.010,'fibre to adapter');
    }
  }else if(anatomy&&style==='switch'){
    box(extract,[.536,.018,.57],[0,1.631,.046],0x3a6b59,'switch circuit board');
    box(extract,[.146,.031,.152],[.06,1.656,.05],graphite,'switch silicon');
    for(let i=0;i<9;i++){
      box(extract,[.13,.041,.008],[.06,1.681,.001+i*.015],metal,'heat sink fin');
      box(extract,[.025,.020,.046],[-.225+i*.052,1.654,-.135],dark);
      path(extract,[[-.225+i*.052,1.650,-.11],[-.15+i*.038,1.650,.165],[-.13+i*.035,1.650,.307]],0xc28c50,.004);
    }
    const optics=group(extract,'pluggable optical transceiver',[-.217,1.688,.310]);
    box(optics,[.073,.049,.263],[0,0,.056],metal);
    box(optics,[.053,.034,.13],[0,0,.123],graphite);
    box(optics,[.052,.009,.083],[0,.026,.127],copper);
    portFace(k,optics,0,0,.196,'optical',1,.07);
    return {extract,optics};
  }
  for(const z of [-body.d/2+.048,.36])box(p,[.73,.068,.075],[0,2.15,z],graphite);
  return {extract,optics:null};
}

function fiberEntry(k,p,bottom,installed) {
  const {box,cylinder,path,sign}=k;
  box(p,[1.03,.106,.71],[0,.035,0],trim,'duct entry plate');
  for(const x of [-.26,0,.26]){
    cylinder(p,.078,.14,[x,.12,-.08],graphite,'y','duct stub');
    cylinder(p,.061,.02,[x,.192,-.08],dark);
  }
  const color=installed?(bottom?violet:blue):metal;
  if(installed) {
    for(const x of [-.16,.02,.20])path(p,[[x,.18,-.08],[x,.46,-.12],[x,1.29,-.22],[x+.11,2.53,-.5]],color,.018,'entry fibre');
  }
  sign(p,installed?(bottom?'BACKBONE B':'BACKBONE A'):'SPARE ENTRY',[0,.32,.18],.88,.155,dark);
  return indicator(k,p,.39,.20,.28,installed?green:0x627178);
}

function endpoint(k,p) {
  const {box,cylinder,path,sign}=k;
  box(p,[.49,.10,.43],[0,.056,.0],metal);
  box(p,[.14,1.32,.17],[0,.70,0],copper);
  box(p,[.63,.76,.21],[0,1.42,0],trim);
  box(p,[.54,.62,.023],[0,1.46,.117],metal);
  box(p,[.31,.062,.021],[0,1.62,.137],graphite);
  for(let i=0;i<6;i++)cylinder(p,.008,.018,[(i-2.5)*.042,1.619,.155],dark,'z');
  cylinder(p,.071,.041,[0,1.371,.149],dark,'z');
  cylinder(p,.053,.05,[0,1.371,.163],glow(k.T,blue),'z');
  for(let i=0;i<5;i++)box(p,[.202,.012,.023],[0,1.258+i*.014,.14],dark);
  sign(p,'HELP POINT',[0,1.91,.101],.63,.142,dark);
  path(p,[[.13,.36,-.04],[.13,.059,-.04],[.68,.039,-.04]],metal,.024,'station endpoint conduit');
  return indicator(k,p,.195,1.372,.15);
}

function monitor(k,p) {
  const {box,cylinder,sign}=k;
  box(p,[2.0,.10,1.45],[0,.04,.10],0xb9c6c7,'remote observer insert');
  box(p,[1.57,.083,.78],[0,.89,.06],wall);
  for(const x of [-.68,.68])for(const z of [-.24,.32])
    box(p,[.06,.86,.059],[x,.442,z],graphite);
  box(p,[.71,.49,.083],[0,1.32,-.13],dark);
  box(p,[.636,.403,.017],[0,1.33,-.074],0x709aab);
  box(p,[.048,.24,.047],[0,1.002,-.13],graphite);
  box(p,[.55,.023,.026],[0,1.476,-.059],trim);
  for(let i=0;i<4;i++)box(p,[.326-i*.033,.014,.029],[-.088+i*.013,1.399-i*.072,-.056],tint);
  box(p,[.52,.035,.17],[-.10,.953,.226],dark);
  for(let i=0;i<10;i++)box(p,[.032,.012,.092],[-.319+i*.048,.973,.229],metal);
  box(p,[.107,.034,.165],[.39,.949,.214],graphite);
  sign(p,'SERVICE VIEW',[.0,1.65,-.078],.70,.104,dark);
  return indicator(k,p,.24,1.21,-.053);
}

function telecomEquipment(k) {
  const {root,item,variant,level,box,cylinder,path,group,sign} = k;
  const make=(id,label,d,a)=>item(root,id,label,d,telecomPoints[id],a);
  const client=make('endpoint','Station help point','The button starts a request for assistance. Conversation needs an available service and an answering endpoint. This diagram traces connectivity rather than illustrating call handling.',[0,1.89,.2]);
  const request=endpoint(k,client);
  const entry1=make('fiber-a','Backbone entry A','One incoming fibre route reaches a passive termination in the room. A physical route and the service travelling on it have distinct states.',[0,1.69,-.1]);
  const entry2=make('fiber-b','Backbone entry B','The second entry is available in the dual-route variant. The other variant shows a spare duct and no alternate backbone path.',[0,1.53,.0]);
  const primary=fiberEntry(k,entry1,false,true);
  const reserve=fiberEntry(k,entry2,true,variant!=='single');
  const patch=make('patch','Fibre patch rack','Cable fibres end at passive adapter ports. The tray protects stored fibre and short jumpers connect adapters to the optical transceiver.',[0,1.83,.51]);
  const patchUnit=rack(k,patch,{style:'patch',anatomy:level===3});
  const sw=make('switch','Ethernet switch rack','Pluggable optical modules connect fibre to the electronics. The switch and station distribution ports need power and an available uplink for the illustrated service.',[0,1.74,.52]);
  const switchUnit=rack(k,sw,{style:'switch',anatomy:level===3});
  const gw=make('gateway','Service gateway','This gateway connects the local network to the central voice service. A transport path can return before the service itself is checked.',[0,1.82,.51]);
  rack(k,gw);
  const swLamp=indicator(k,sw,.327,1.695,.458);
  const gwLamp=indicator(k,gw,.327,1.72,.457);

  const ups=make('ups','Rack UPS','The battery and conversion equipment maintain selected electronics when a supply is interrupted. Both backbone options share the illustrated room supply downstream.',[0,1.76,.53]);
  cabinet(k,ups,{w:1.17,h:1.99,d:.95,skins:false,col:graphite});
  for (const y of [.35,.74,1.09]) {
    box(ups,[.98,.087,.68],[0,y-.10,.034],metal);
    for(let j=0;j<3;j++){
      const x=(j-1)*.287;
      box(ups,[.224,.167,.49],[x,y,.04],dark);
      cylinder(ups,.027,.034,[x-.062,y+.10,.15],metal);
      cylinder(ups,.027,.034,[x+.062,y+.10,.15],copper);
    }
  }
  box(ups,[.99,.55,.75],[0,1.49,-.031],trim);
  box(ups,[.39,.132,.017],[0,1.56,.360],0x8caebb);
  indicator(k,ups,.349,1.561,.373);
  for(const x of [-.3,0,.3])louvre(k,ups,x,1.37,.356,.20,.10);
  if(level>0)sign(ups,'UPS',[0,1.81,.391],.60,.12,dark);

  const cooling=make('cooling','Room cooling unit','Cooling removes the equipment heat load. A powered cabinet or link light does not establish that enough cooling is available.',[0,1.9,.73]);
  cabinet(k,cooling,{w:1.15,h:2.12,d:.84,skins:false,col:trim});
  for(const y of [.53,1.26]) {
    box(cooling,[.81,.51,.085],[0,y,.208],graphite);
    for(let i=0;i<14;i++)box(cooling,[.026,.425,.23],[(i-6.5)*.052,y,.065],metal);
  }
  const fan=group(cooling,'cooling rotor',[0,1.771,.321]);
  cylinder(fan,.195,.09,[0,0,0],metal,'z');
  cylinder(fan,.168,.092,[0,0,.015],dark,'z');
  for(let i=0;i<6;i++) {
    const blade=group(fan,'impeller blade');
    blade.rotation.z=i*Math.PI/3;
    box(blade,[.060,.111,.041],[.024,.079,.072],metal);
  }
  cylinder(fan,.054,.045,[0,0,.103],graphite,'z');
  const display=make('monitor','Remote service check','This desk is a cutaway insert for a remote observer. End-to-end call availability is separate from the room equipment links and the stale or fresh state of reported information.',[0,1.64,.03]);
  const observed=monitor(k,display);
  return {primary,reserve,request,swLamp,gwLamp,observed,fan,patchUnit,switchUnit};
}

function telecomScene(k) {
  const {root,level,variant,scenario,group,path,flow,fit,update,box}=k;
  telecomExterior(k);
  const {primary,reserve,request,swLamp,gwLamp,observed,fan,patchUnit,switchUnit}=telecomEquipment(k);
  if(level===3)fit([-2.28,1.17,-1.19],4.85,[.71,.63,1.62]);
  const routeA=group(root,'backbone A available');
  const routeB=group(root,'backbone B carrying the service');
  const connected=group(root,'end-to-end path available');
  const failed=group(root,'loss of backbone A');
  if(level>=4) {
    const a=[[-5.02,1.55,-2.38],[-5.02,2.66,-3.12],[-3.15,2.66,-3.12],[-3.15,1.78,-1.10]];
    const b=[[-5.02,1.52,-.87],[-4.60,2.39,-.87],[-3.15,2.39,-.87],[-3.15,1.60,-1.10]];
    path(root,a,metal,.026,'installed fibre A');
    if(variant!=='single')path(root,b,metal,.026,'installed fibre B');
    flow(routeA,'fiber-a','patch',a,blue,[.22,.43],'Live optical path A');
    if(variant!=='single')flow(routeB,'fiber-b','patch',b,violet,[.27,.47],'Alternate optical path B');
    flow(root,'endpoint','switch',[[-7.02,1.37,4.17],[-7.02,.14,3.76],[-7.02,.14,.77],[-1.45,.14,.77],[-1.45,1.69,-1.09]],blue,[0,.22],'Local station data');
    flow(connected,'patch','switch',[[-3.15,1.79,-1.08],[-3.15,2.14,-.83],[-1.45,2.14,-.83],[-1.45,1.69,-1.08]],blue,[.34,.52],'Patch lead to optical switch port');
    flow(connected,'switch','gateway',[[-1.45,1.69,-1.075],[-1.45,2.30,-.72],[.15,2.30,-.72],[.15,1.73,-1.075]],blue,[.52,.70],'Transport reaches the service gateway');
    flow(connected,'gateway','monitor',[[.15,1.68,-1.06],[.15,.163,.72],[6.54,.163,.72],[6.54,.163,2.55],[6.54,1.32,2.966]],blue,[.72,1],'Remote service outcome');
    flow(root,'ups','switch',[[3.09,1.44,-1.13],[3.09,.088,-.51],[-1.45,.088,-.51],[-1.45,1.11,-1.11]],yellow,[.38,.63],'Shared rack power');
    flow(root,'ups','gateway',[[3.16,1.18,-1.10],[3.16,.08,-.39],[.15,.08,-.39],[.15,1.16,-1.09]],yellow,[.45,.64],'Shared gateway power');
    for(const turn of [-1,1])box(failed,[.34,.054,.055],[-5.03,1.87,-2.58],alarm).rotation.z=turn*Math.PI/4;
  }
  update(t=>{
    const clock=level<4?1:t;
    const fault=scenario===1 ? clock>=.26 : scenario===2&&clock<.48;
    const recovered=scenario===2&&clock>=.79;
    const alternate=variant!=='single'&&((scenario===1&&clock>=.54)||(scenario===2&&!recovered));
    const service=!fault&&scenario!==2 || alternate || recovered;
    routeA.visible=!fault&&!alternate;
    routeB.visible=alternate;
    connected.visible=service;
    failed.visible=fault;
    setLamp(primary,fault?alarm:green);
    setLamp(reserve,variant==='single'?0x627178:alternate?green:0x79958c);
    setLamp(request,service?green:alarm);
    setLamp(swLamp,green);
    setLamp(gwLamp,service?green:alarm);
    setLamp(observed,service?green:alarm);
    if(level>=4)fan.rotation.z=-Math.PI*4*t;
    if(level===3) {
      patchUnit.extract.position.z=.22;
      switchUnit.extract.position.z=.18;
      if(switchUnit.optics)switchUnit.optics.position.z=.453;
    }
  });
}

export const facilities = [
  {
    id:'power',
    title:'Traction power substation',
    subtitle:'Follow the energy and the independent control signals from one modular substation to a train.',
    variants:[
      {id:'rail',label:'DC conductor rail'},
      {id:'overhead',label:'DC overhead wire'}
    ],
    contexts:['substation-building','substation','power-transformer','power-rectifier','power-switchgear','electrification','communications-scada'],
    sources:[
      {label:'Siemens Mobility · Kitchener–Waterloo ION case',url:'https://www.mobility.siemens.com/ca/en/portfolio/references/powering-light-rail-expansion-in-kitchener-waterloo.html',scope:'Shows modular substation delivery on a light rail project. The modeled site and cabinet layout are fictional.'},
      {label:'PLUTON · Traction substation photographs',url:'https://pluton-polska.pl/p/brochures/doc/Traction%20substations_EN_polska_1.0_2020_web.pdf#page=3',scope:'Low modular shells and aligned cabinet rows inform the spatial cues. Photographs do not establish the illustrated layout.'},
      {label:'Siemens Mobility · DC traction power supply',url:'https://www.mobility.siemens.com/us/en/portfolio/rail-infrastructure/electrification/dc-traction-power-supply.html',scope:'Illustrates the transformer–rectifier group, supply-side equipment, DC switchgear and supervision functions.'},
      {label:'Transport for NSW · Traction Power Substations',url:'https://standards.transport.nsw.gov.au/_entity/annotation/3ac3825c-8644-17fc-b721-e948fdc866c3',scope:'Identifies feeder protection and designated control DC loads. The exhibit uses no project-specific switching settings or procedures.'},
      {label:'Sécheron · Air-cooled rectifiers',url:'https://www.secheron.com/products-solutions/pcs/rectifiers/air-cooled-rectifiers/',scope:'Disc devices, cooling, integrated-switch options and six-, twelve- and twenty-four-pulse variants. Cabinet dimensions and circuits here are illustrative.'},
      {label:'Sécheron · Substation DC circuit breakers',url:'https://www.secheron.com/products-solutions/ess/dc-circuit-breakers/for-traction-substations-en-iec/',scope:'Provides product context for fixed DC interruption equipment. The air-break cutaway illustrates contact and arc-control functions without reproducing a specific breaker design.'},
      {label:'Siemens Mobility · Contact lines',url:'https://www.mobility.siemens.com/global/en/portfolio/rail-infrastructure/electrification/contact-lines.html',scope:'Overhead contact system context. The span illustrates suspended wire and a pantograph without specifying a line design.'}
    ],
    levels:[
      {title:'Site and railway',text:'Look from the modular building to the running tracks. Both models use a DC substation, even though the collector changes from a shoe to a pantograph.',see:'#explore/power/substation-building/substation-envelope/exterior',seeLabel:'Open modular substation'},
      {title:'Building cutaway',text:'Follow the bays from the utility intake through conversion and feeder distribution. The separate control DC and telemetry equipment occupy the right end.',focus:'transformer',see:'#explore/power/substation-building/substation-gallery/gallery',seeLabel:'Inspect a cabinet gallery'},
      {title:'Equipment interfaces',text:'Compare cast-resin coils, the rectifier cooling banks and the outgoing feeder cabinet. Use Return bus to identify where the railway completes the circuit.',focus:'rectifier',see:'#explore/power/power-rectifier/rectifier/default',seeLabel:'Step around an ideal diode bridge'},
      {title:'DC breaker anatomy',text:'The section keeps the fixed bus, moving arm and arc chamber in view. Compare the open and closed scenarios to see why contact position matters.',focus:'feeder',see:'#explore/power/power-switchgear/breaker-arc-chute/dc',seeLabel:'Inspect the arc chute'},
      {title:'Energy and evidence',text:'Track the outgoing supply in blue and the rail return in teal. Compare the purple control supply and reported position with the traction circuit.',focus:'contact',see:'#explore/power/electrification/study-collector/chain',seeLabel:'Compare supply and return profiles'},
      {title:'Service conditions',text:'Select the feeder trip and recovery cases. Watch contact position, vehicle supply and the returned indication change at different moments.',focus:'telemetry',see:'#explore/communications/communications-scada/scada-information-quality/stale',seeLabel:'Explore reporting quality'}
    ],
    scenarios:[
      {title:'Normal service',text:'The DC feeder is available. Energy can reach the train and the normal return runs through the wheelsets and running rails.',evidence:'The feeder shows a closed position and the circuit has a modeled load. This sequence uses one feeder and one train.'},
      {title:'Feeder trip',text:'The selected breaker opens. Its outgoing path and return current disappear in this one-source model while control DC and telemetry remain available.',evidence:'The returned position changes after the contact opens. Position alone cannot establish an electrically safe work condition.',steps:[
        {title:'Start with supply available',text:'Locate the upstream equipment at the start of the sequence.',focus:'incoming',result:'The utility supply is initially available in this example.'},
        {title:'Watch the feeder',text:'Find the breaker before the modeled trip.',focus:'feeder',result:'The closed pole provides a conducting path at this point in the sequence.'},
        {title:'Protection opens the pole',text:'Look for separation between the moving and fixed contacts.',focus:'feeder',result:'The movement begins first. The separate reporting path updates later.'},
        {title:'The train path goes dark',text:'Inspect the broken traction circuit at the collector.',focus:'contact',result:'This single-feeder example has no other supply for the shown train.'},
        {title:'Control power remains',text:'Find the charger and battery on the right.',focus:'battery',result:'The battery serves designated control loads. It supplies no traction current.'},
        {title:'Read the returned position',text:'Follow the measured open position to telemetry.',focus:'telemetry',result:'The position is an observation about the breaker. Establishing a safe work condition requires separate evidence.'}
      ]},
      {title:'Verified restoration example',text:'The sequence starts with an open feeder. A separate restoration point then permits the contacts to close and a later observation confirms ordinary service in the model.',evidence:'An available supply and fresh observation are represented separately. The sequence gives no site-specific switching order or authorization.',steps:[
        {title:'Start with the feeder open',text:'Find the gap at the feeder and the disabled outgoing trace.',focus:'feeder',result:'The upstream equipment remains present while the outgoing path is unavailable.'},
        {title:'Keep observing the supply',text:'Find the separate control supply and reporting path.',focus:'battery',result:'The example assumes that control power is available while traction power is disconnected.'},
        {title:'Check the restoration boundary',text:'The model holds the contacts open at this moment.',focus:'telemetry',result:'A restoration decision depends on appropriate evidence, permission and local arrangements outside this model.'},
        {title:'Contacts begin closing',text:'Follow the arm back towards the fixed contact.',focus:'feeder',result:'The model keeps the outgoing trace disabled until the contacts meet.'},
        {title:'The train path returns',text:'Confirm that the selected collector has a complete modeled energy path.',focus:'train',result:'The conductor and running-rail return can carry the load in this simplified circuit.'},
        {title:'Verify the fresh report',text:'Look at the restored circuit and the updated telemetry separately.',focus:'telemetry',result:'The return of the illustrated load and arrival of a current indication are distinct observations.'}
      ]}
    ],
    steps:[
      {title:'Receive AC',text:'Find the incoming switchgear and follow its connection to the primary winding.',focus:'incoming',result:'The upstream electrical supply and outgoing DC feeder are separate parts of the building.'},
      {title:'Change the voltage',text:'Find three cast coil columns and trace their link to the rectifier bay.',focus:'transformer',result:'Magnetic coupling transfers energy between primary and secondary circuits. No conductor joins the two winding circuits in this example.'},
      {title:'Convert and switch',text:'Compare the diode banks and their output bus with the downstream feeder pole.',focus:'rectifier',result:'The diode bridge converts AC to DC. The breaker interrupts the outgoing circuit when commanded by appropriate protection.'},
      {title:'Reach the train',text:'Follow the supply connection from the feeder to the selected collector.',focus:'contact',result:'Both variants feed the train with DC. Wire versus conductor rail describes collection, while DC describes the supply.'},
      {title:'Close the circuit',text:'Find the return path from the wheelsets to the negative bus.',focus:'return',result:'A normal traction circuit needs a return to its source. Protective bonding addresses a separate engineering function.'},
      {title:'Read the reported state',text:'Follow the feeder indication to the local control and reporting cabinet.',focus:'telemetry',result:'An indication concerns a measured condition at a stated time. Read it alongside the source and separate evidence of service.'}
    ],
    build:powerScene
  },
  {
    id:'telecom',
    title:'Telecommunications equipment room',
    subtitle:'Follow a station help point through a passive patch, a powered switch and a remote service check.',
    variants:[
      {id:'dual',label:'Two backbone routes'},
      {id:'single',label:'One backbone route'}
    ],
    contexts:['communications-network','communications-telephony','communications-scada','dependencies'],
    sources:[
      {label:'Metrolinx · I&IT Telecommunications and Systems Standard',url:'https://www.metrolinx.com/en/metrolinx-technical-standards/other-technical-standards/innovation-information-technology',scope:'Provides operator context for telecommunications rooms, racks, cabling and station information services. The teaching suite is fictional.'},
      {label:'Rittal · VX IT cabinet 5310.118',url:'https://www.rittal.com/lt-en/products/PG20231215ITI101/PG20240402ITI203/PRO106268?variantId=5310118',scope:'Reference for enclosure frame, mounting levels and serviceable cabinet construction. Illustrative rack interiors do not reproduce this product.'},
      {label:'Westermo · Lynx 5512 Ethernet switch',url:'https://www.westermo.com/-/media/Files/Data-sheets/Lynx/westermo_ds_lynx-5512_2501_en_revm.pdf?hash=2E34976BB7FF565EE1DFC37DBBF48927&rev=4f4779d5c48049bb9b340413f3aaa35c',scope:'Documents copper ports, pluggable optical ports and a separate supply interface. The open chassis here is a generic representation.'},
      {label:'ABB · UPS for railway buildings and stations',url:'https://new.abb.com/ups/ups-and-power-conditioning/industries/railway/administrative-buildings-and-stations',scope:'Examples of backup power for selected station electronics. The display models no battery runtime or product capacity.'}
    ],
    levels:[
      {title:'Station and room',text:'Start at the platform help point and locate the communications rooms behind the public area. The far-right desk is a separate insert for the remote observer.',focus:'endpoint',see:'#explore/communications/communications-telephony/help-point-electronics/help-point',seeLabel:'Open the help-point anatomy'},
      {title:'Room cutaway',text:'Find the two entries, the rack row, the UPS and the cooling unit. Room services support the equipment that joins a station endpoint to its application.',focus:'patch',see:'#explore/communications/communications-network/telecom-rack/station',seeLabel:'Open the station rack'},
      {title:'Rack interfaces',text:'The patch rack terminates the fibres, while the switch and service gateway need power. Compare the active devices with the rack UPS.',focus:'switch',see:'#explore/communications/communications-network/communications-power/station',seeLabel:'Inspect rack power'},
      {title:'Patch tray and transceiver',text:'Look down into the partly withdrawn tray to see stored fibre and adapters. Compare the powered switch chassis, exposed board and pulled optical module beside it.',focus:'switch',see:'#explore/communications/communications-network/optical-transceiver/station',seeLabel:'Inspect an optical module'},
      {title:'Request and service path',text:'Follow the local help-point request and the service gateway. The optical markers approach the switch from the backbone. A live link can carry messages in both directions, while the yellow lines show the shared room power.',focus:'gateway',see:'#explore/communications/communications-telephony/help-point-electronics/help-point',seeLabel:'Follow a request through the call service'},
      {title:'Service conditions',text:'Interrupt backbone A and compare the single and dual variants. A surviving link and an available end-to-end service are two separate observations.',focus:'monitor',see:'#explore/operations/dependencies/dependency-network/network-loss',seeLabel:'Compare shared service dependencies'}
    ],
    scenarios:[
      {title:'Normal service',text:'Backbone A carries the link. The patch, switch and gateway support the help-point connection.',evidence:'A link light reports a local interface. The remote observation represents a separate check that the service can be reached.'},
      {title:'Backbone A unavailable',text:'The dual-route room can use B after an interruption. The single-route room loses its illustrated remote service, although the switch retains power.',evidence:'Observe the alternate path in violet, the local equipment indication and the service check. Real failover time and reachability depend on the installed design.',steps:[
        {title:'Confirm the starting path',text:'Look for backbone A carrying the connection.',focus:'fiber-a',result:'Both room variants start on the same primary route.'},
        {title:'Watch the transition',text:'Look at the A landing as the primary route becomes unavailable.',focus:'fiber-a',result:'Losing the fibre path leaves the station switch powered.'},
        {title:'Inspect the alternate',text:'Compare the populated B path with the spare duct in the single-route room.',focus:'fiber-b',result:'An unconnected spare duct provides no alternate network path.'},
        {title:'Check the common supply',text:'Follow the yellow line to the switch and gateway.',focus:'ups',result:'Both optical routes still use common room equipment. A second fibre route protects against only some failures.'},
        {title:'Read the service result',text:'Compare the remote result in each variant.',focus:'monitor',result:'The dual-route example recovers over B. The single-route service stays unavailable.'}
      ]},
      {title:'Backbone restored and checked',text:'Link A returns before the modeled service verification. In the dual-route example the station can continue on B during this interval.',evidence:'Look for the move back to A and the fresh service observation. Both paths still share common room equipment and power.',steps:[
        {title:'Start after loss of A',text:'Find the amber primary route. Check whether an alternate appears.',focus:'fiber-a',result:'Dual-route service can continue through B. The single-route example has no alternate while A is absent.'},
        {title:'Observe room equipment',text:'Find the powered switch and the state shown at the gateway.',focus:'switch',result:'The rack can remain powered and still have an unavailable upstream path.'},
        {title:'A becomes physically available',text:'Watch the primary link indication recover.',focus:'fiber-a',result:'In the dual-route example the service continues over B during the verification interval.'},
        {title:'Check end-to-end service',text:'Compare restored physical connectivity with the service observation.',focus:'gateway',result:'A connected interface alone says little about the availability of the remote voice service.'},
        {title:'Return to the verified path',text:'See the result after the model has moved back to A.',focus:'monitor',result:'The fresh service observation follows restoration. The room’s common equipment and power dependencies still apply.'}
      ]}
    ],
    steps:[
      {title:'Start at the endpoint',text:'Locate the help point and trace its local connection towards the room.',focus:'endpoint',result:'The button starts a request. Transport and the answering application must still be available.'},
      {title:'Enter on fibre A',text:'Follow the route from the incoming duct to the passive termination.',focus:'fiber-a',result:'The duct, cable and patch rack provide the physical optical path.'},
      {title:'Cross the patch',text:'Follow the short optical connection through the adapters and into the switch.',focus:'patch',result:'The patch panel has no traffic forwarding function. Its connection reaches a powered optical transceiver.'},
      {title:'Reach the gateway',text:'Locate the active switch and follow its path to the service equipment.',focus:'gateway',result:'The switch forwards traffic on the local network. The gateway supplies a defined boundary to the illustrated voice service.'},
      {title:'Check the service',text:'Compare the remote result with the local link and power indications.',focus:'monitor',result:'Reachability, shared room power and source freshness are separate facts. A surviving route can use the same vulnerable equipment.'}
    ],
    build:telecomScene
  }
];
