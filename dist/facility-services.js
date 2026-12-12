// Fictional service sections. One set of positions defines all six scales.
// Phase is a teaching cue, not elapsed time, power, speed or flow rate.
const steel=0x475d6e, navy=0x213950, zinc=0x97acb6, shell=0xe1e7e5;
const tile=0xe5dcca, glass=0x5d879b, white=0xf7f5ed, yellow=0xf4b72f;
const blue=0x1465cf, aqua=0x007f91, copper=0xc77539, purple=0x70449f;
const water=0x58aec4, dirty=0x99602d, alert=0xef9024, green=0x107766;
const TAU=2*Math.PI;
const clamp=t=>Math.max(0,Math.min(1,t));

// Physical services stay in place when movement cues are hidden.
function connections({root,level,flow}){
  return (from,to,points,color,range,label)=>{
    const line=flow(root,from,to,points,color,range,label);
    line.visible=level>=4;
  };
}

function cabinet({box,cylinder,sign},p,x,z,h,legend,lamp=green){
  box(p,[.94,.12,.85],[x,.06,z],steel,'plinth');
  box(p,[.89,h-.12,.8],[x,(h+.12)/2,z],zinc,'cabinet');
  box(p,[.82,h-.22,.045],[x,(h+.12)/2,z+.42],shell,'door');
  box(p,[.7,.29,.045],[x,h-.53,z+.46],steel,'control strip');
  sign(p,legend,[x,h-.22,z+.46],.72,.16);
  box(p,[.25,.12,.018],[x-.13,h-.53,z+.49],0x8fd1df);
  cylinder(p,.06,.02,[x+.19,h-.53,z+.49],lamp,'z','indication');
  box(p,[.045,.24,.055],[x+.31,.86,z+.46],navy);
  for(let j=0;j<4;j++)box(p,[.59,.022,.02],[x,.31+j*.059,z+.45],steel);
}

function entry({group,box,sign},p,x,z,width,label){
  const g=group(p,'door opening',[x,0,z]);
  for(const side of [-1,1])box(g,[.11,2.46,.18],[side*width/2,1.23,0],steel);
  box(g,[width+.11,.31,.18],[0,2.37,0],steel);
  sign(g,label,[0,2.37,.1],width-.06,.28);
}

// A direct-drive plug wheel. The inlet faces the upstream coil. Air enters
// the eye and leaves the blade tips into the downstream pressure plenum.
function fanSection(k,fan,active){
  const {group,box,cylinder,update,path}=k;
  const wheel=group(fan,'impeller',[0,1.46,0]);
  cylinder(wheel,.67,.048,[.31,0,0],steel,'x','back plate');
  cylinder(wheel,.145,.69,[0,0,0],zinc,'x','hub');
  for(let i=0;i<11;i++){
    const blade=group(wheel,'backward blade');
    blade.rotation.x=i*TAU/11;
    box(blade,[.56,.315,.06],[.01,.49,0],i?0x7291a5:yellow).rotation.x=-.5;
  }
  const lip=Array.from({length:25},(_,j)=>[-.27,.59*Math.cos(TAU*j/24),.59*Math.sin(TAU*j/24)]);
  path(wheel,lip,zinc,.042,'inlet ring');
  cylinder(fan,.12,.48,[.54,1.46,0],steel,'x','shaft');
  cylinder(fan,.31,.69,[.93,1.46,0],0x31628e,'x','motor');
  for(let i=0;i<7;i++)cylinder(fan,.344,.04,[.69+i*.086,1.46,0],zinc,'x');
  box(fan,[.8,.74,.45],[.93,.79,0],steel,'mount');
  box(fan,[.95,.1,.79],[.93,.44,0],zinc,'base');
  update(t=>{wheel.rotation.x=active?-TAU*4.25*clamp((t-.24)/.76):0;});
}

function openPanel(k,p,x,h,label,mode){
  // Cabinet cutaway. Separate power and low-level I/O indications
  // intentionally share neither an enclosure nor a time of arrival.
  const {box,cylinder,sign,group}=k;
  const bay=group(p,'open '+mode,[x,0,0]);
  box(bay,[.91,.12,.85],[0,.06,0],steel,'plinth');
  box(bay,[.88,h-.12,.07],[0,(h+.12)/2,-.35],zinc,'back plate');
  for(const y of [.142,h-.042])box(bay,[.91,.079,.81],[0,y,0],steel,'cabinet frame');
  for(const dx of [-.42,.42])box(bay,[.055,h-.12,.81],[dx,(h+.12)/2,0],zinc);
  sign(bay,label,[0,h-.124,.42],.78,.174);
  if(mode==='distribution'){
    for(const dx of [-.217,0,.217]){
      box(bay,[.077,h-.48,.091],[dx,(h+.08)/2,-.176],copper,'busbar');
      for(const y of [.37,.883,1.41]){
        box(bay,[.161,.274,.22],[dx,y,.041],white,'branch module');
        box(bay,[.077,.106,.05],[dx,y,.164],navy,'module handle');
        box(bay,[.119,.038,.021],[dx,y+.091,.164],blue,'circuit tag');
      }
    }
  }else if(mode==='drive'){
    for(const dx of [-.21,0,.21])cylinder(bay,.088,.265,[dx,1.255,-.041],navy,'y','link capacitor');
    for(let i=0;i<8;i++)box(bay,[.028,.506,.234],[i*.086-.301,.753,-.055],zinc,'heat sink fin');
    box(bay,[.608,.251,.115],[0,.767,.095],steel,'power module');
    for(const x of [-.187,0,.187])box(bay,[.093,.117,.071],[x,.765,.18],glass,'power connection');
  }else{
    for(let i=0;i<5;i++){
      const x=-.27+i*.136;
      box(bay,[.123,.55,.31],[x,1.35,-.079],i?aqua:navy,'I/O slice');
      for(let j=0;j<5;j++)box(bay,[.051,.033,.022],[x,1.5-j*.074,.085],j===0?white:zinc,'channel marking');
      k.path(bay,[[x,1.068,-.041],[x,.891,-.041],[x,.485,.108]],purple,.014,'signal loom');
    }
  }
  box(bay,[.72,.16,.14],[0,.407,.126],navy,'terminal rail');
  for(let i=0;i<7;i++)box(bay,[.073,.104,.04],[i*.095-.28,.409,.208],i===0?yellow:shell,'termination');
}

function stationPlant(k){
  const {root,scenario,level,box,group,item,cylinder,path,sign,person,fit,update}=k;
  const run=scenario!==1,section=level===3,site=level===0,connect=connections(k);
  const status=[green,alert,blue][scenario];
  const shellGroup=group(root,'station fabric');
  const slab=(size,at,col,name)=>box(shellGroup,size,at,col,name);
  slab([21.7,.38,12.1],[0,-.21,0],steel,'structural slab');
  slab([21.4,.12,11.9],[0,-.06,0],tile,'finish');
  slab([21.1,.045,5.73],[0,.019,-2.88],0xc6d3d4,'service floor');
  slab([21,.042,1.84],[0,.019,.97],0xa6bec3,'back of house');
  slab([4.77,.044,3.71],[8.12,.019,3.98],0xc2ccd1,'equipment room');
  for(let z=2.67;z<5.95;z+=.77)slab([16,.009,.017],[-2.48,.005,z],zinc);
  for(let x=-10;x<5.45;x+=1.55)slab([.019,.01,3.77],[x,.006,4.03],zinc);
  // Openings for an intake louvre, the station entrance and services.
  const high=site?4.42:2.98;
  for(const [cx,w] of [[-6.86,7.48],[4.36,12.48]]){
    slab([w,high,.19],[cx,high/2,-5.8],shell);
    slab([w,.12,.22],[cx,high,-5.8],navy);
  }
  for(const x of [-10.53,-5.1,5.4,10.53]){
    const h=site?4.42:level===1?1.26:.46;
    slab([.15,h,5.74],[x,h/2,-2.87],shell,'plant partition');
    slab([.18,.06,5.74],[x,h,-2.87],steel);
  }
  const wallHeight=site?3.74:level===1?1.06:.33;
  function partitions(z,intervals){
    for(const [l,r] of intervals){
      slab([r-l,wallHeight,.12],[(l+r)/2,wallHeight/2,z],white);
      slab([r-l,.062,.14],[(l+r)/2,wallHeight,z],steel);
    }
  }
  partitions(0,[[-10.54,-8.52],[-6.68,-.9],[.9,7.04],[8.56,10.52]]);
  partitions(2,[[-10.54,-4.86],[-3.14,7.04],[8.56,10.52]]);
  for(const [x,w,title] of [[-7.6,1.84,'Electrical'],[0,1.8,'Air plant'],[7.8,1.52,'Controls']])if(!section||x!==0)entry(k,shellGroup,x,0,w,title);
  entry(k,shellGroup,-4,2,1.72,'Staff');
  entry(k,shellGroup,7.8,2,1.52,'Comms');
  for(const x of [-10.53,5.55,10.53])slab([.15,wallHeight,3.82],[x,wallHeight/2,3.94],shell);
  for(const x of [-9.85,-3.1,4.8,10.25]){
    slab([.24,4,.24],[x,2,-5.53],zinc);
    slab([.41,.62,.41],[x,.31,-5.53],steel);
  }
  // Keep the cutaway legible in plan. Only the site retains full roof sheets.
  if(site){
    for(const [x,w] of [[-7.9,5.35],[.12,10.36],[7.96,4.96]]){
      slab([w,.16,5.92],[x,4.52,-2.93],zinc,'plant roof');
      for(let i=.25;i<w;i+=.68)slab([.035,.043,5.88],[x-w/2+i,4.62,-2.93],shell);
    }
    slab([21.58,.2,2.23],[0,4.1,1],shell,'access spine');
    slab([24,.2,5.96],[0,-.14,8.96],0xacb9b8,'forecourt');
    for(let i=-11;i<12;i+=1.2)slab([.02,.014,5.78],[i,-.035,8.93],zinc);
    for(const x of [-9.5,-5.6,2.8,5.4]){
      slab([.21,3.45,.21],[x,1.73,6.36],steel);
      slab([.8,.49,.75],[x,.23,6.36],zinc);
    }
    slab([15.6,.23,2.48],[-2.04,3.51,6.64],navy,'entrance canopy');
    sign(root,'Station entrance',[-1.5,3.5,7.901],4.62,.57);
    for(const x of [-3,0,1.55])person(root,[x,-.033,8+Math.abs(x)*.6],x===0?aqua:steel);
  }
  for(const z of [.24,1.73])slab([20.45,.012,.063],[0,.049,z],yellow);
  sign(root,'Service corridor',[-7,.053,1],4,.57,steel,white,'floor');
  person(root,[-2.53,.044,.83],0x285379).rotation.y=.82;
  const transformer=item(root,'transformer','Station transformer','A building supply feeds the station distribution board. Train traction has its own supply path.',[-9,.05,-3.6],[0,2.18,0]);
  box(transformer,[2.37,.22,1.77],[0,.11,0],steel);
  for(const s of [-1,1])box(transformer,[2.29,.2,.66],[0,1.09+s*.77,0],steel,'yoke');
  for(const x of [-.72,0,.72]){
    cylinder(transformer,.305,1.35,[x,1.09,0],copper,'y','cast coil');
    for(let i=0;i<5;i++)cylinder(transformer,.323,.044,[x,.59+i*.235,0],0xe2a767);
    cylinder(transformer,.103,.38,[x,2,0],0x7d5647);
    path(transformer,[[x,2.19,0],[x,2.59,0],[x,2.59,-.84]],steel,.04);
  }
  for(const x of [-1.16,1.16])box(transformer,[.066,2.36,1.61],[x,1.18,0],zinc);
  if(level<2)for(let i=-11;i<=11;i++)box(transformer,[.042,2.36,.07],[i*.1,1.18,.804],steel);
  sign(transformer,'Station supply',[0,2.28,.87],2.28,.36);
  const board=item(root,'board','Low-voltage board','Separate outgoing feeders serve the ventilation drive and the equipment room.',[-6.49,.046,-3.6],[0,2.48,0]);
  cabinet(k,board,-.49,0,2.18,'Incomer');
  if(section)openPanel(k,board,.49,2.18,'Feeders','distribution');
  else cabinet(k,board,.49,0,2.18,'Feeders');
  const drive=item(root,'drive','Fan drive','A speed request arrives from the controller. Power at the drive alone cannot prove that the fan turned.',[-4,.046,-3.6],[0,2.13,0]);
  if(section)openPanel(k,drive,0,1.86,'Fan drive','drive');
  else cabinet(k,drive,0,0,1.86,'Fan drive',status);
  const controller=item(root,'controller','Building control panel','Compare the run request with the measured fan response. Building control here covers ordinary ventilation, outside the smoke-control study.',[7.64,.046,-3.6],[0,2.31,0]);
  cabinet(k,controller,-.53,0,2.07,'Building');
  if(section)openPanel(k,controller,.53,2.07,'Inputs','signals');
  else cabinet(k,controller,.53,0,2.07,'Inputs',status);
  const statusLabels=['Await demand','Run request','Await proof',['Fan running','No response','Trial run'][scenario]]
    .map((text,i)=>sign(controller,text,[0,2.352,.44],1.92,.345,i===3?status:navy));
  for(const x of [-.74,.74])box(controller,[.05,.29,.061],[x,2.164,.36],steel,'display support');
  update(t=>{
    const state=level<4?3:t<.1?0:t<.24?1:t<.8?2:3;
    statusLabels.forEach((label,i)=>{label.visible=i===state;});
  });
  const fan=item(root,'fan','Supply fan','The wheel draws air in through its centre and discharges at the rim. The drive motor sits beyond the back plate.',[1.46,0,-3.6],[0,2.38,0]);
  const process=item(root,'filter','Filter and coil','Pressure taps sit on opposite sides of the folded filter. Their difference depends on airflow as well as resistance. Condensate from the downstream coil collects in the pan.',[-2.03,0,-3.6],[.38,2.45,0]);
  const hall=item(root,'hall','Concourse supply','Three outlets share a duct. During playback the ribbons indicate local air movement qualitatively. Outlet volume requires a separate measurement.',[-2,0,4],[.39,3.42,0]);
  const comms=item(root,'cooling','Equipment-room cooling','A separate room unit takes heat from the rack space. Compare its outdoor unit with the concourse supply fan.',[7.15,0,3.83],[.2,2.59,0]);

  // Draw-through handler. The cabinet and all internal parts share one local frame.
  const ahu=group(root,'draw-through cabinet',[.15,0,-3.6]);
  box(ahu,[6.12,.21,2.12],[0,.27,0],steel);
  for(const x of [-2.89,-.12,2.89])box(ahu,[.17,.18,1.97],[x,.123,0],zinc);
  box(ahu,[6.1,2.17,.08],[0,1.47,-.99],0xb3c6cf);
  if(level<2){
    box(ahu,[6.13,.1,2.11],[0,2.61,0],zinc,'top cover');
    for(let i=0;i<4;i++){
      box(ahu,[1.46,2.09,.09],[-2.28+1.52*i,1.47,1.01],shell,'removable panel');
      box(ahu,[.06,.26,.04],[-1.74+1.52*i,1.38,1.08],navy);
    }
    sign(ahu,'Supply air',[.74,1.98,1.065],2.06,.4);
  }
  for(const x of [-3.02,-1.48,.08,3.02]){
    box(ahu,[.06,2.19,.065],[x,1.47,-.94],steel);
    if(!section)box(ahu,[.065,2.19,.065],[x,1.47,.96],steel);
    box(ahu,[.09,.07,2.03],[x,2.54,0],steel);
  }
  const louvre=group(process,'outdoor intake',[-.43,1.55,-2.16]);
  box(louvre,[1.29,1.73,1.19],[0,0,.53],zinc);
  for(let i=0;i<9;i++)box(louvre,[1.29,.065,.13],[0,-.71+.178*i,-.14],steel).rotation.x=.45;
  const damper=[];
  for(let i=0;i<4;i++)damper.push(box(process,[.47,.054,1.8],[-.14,.73+.49*i,0],aqua,'inlet blade'));
  update(t=>damper.forEach(n=>{n.rotation.z=level<4?0:1.41*(1-clamp((t-.18)/.1));}));
  for(let j=0;j<12;j++){
    const fin=box(process,[.081,1.79,.216],[.56+((j%2)*.12),1.47,-.84+j*.154],j%2?0xb9c5b1:0xe3e7d6,'filter fold');
    fin.rotation.y=(j%2?1:-1)*.65;
  }
  for(const y of [.52,2.4])box(process,[.37,.071,1.95],[.62,y,0],steel);
  for(let j=0;j<9;j++){
    cylinder(process,.043,1.73,[1.46,.72+.18*j,0],copper,'z','coil tube');
    if(j<8)path(process,[[1.46,.72+.18*j,(j%2?-1:1)*.865],[1.46,.9+.18*j,(j%2?-1:1)*.865]],copper,.043);
  }
  for(let j=0;j<17;j++)box(process,[.48,1.69,.019],[1.46,1.45,-.78+j*.0975],0x9db4bf,'coil fin');
  box(process,[.78,.056,1.91],[1.46,.486,0],navy,'condensate pan');
  path(process,[[1.55,.49,.88],[1.55,.49,1.24],[1.55,.14,1.24],[1.55,.14,1.48],[1.55,.29,1.48],[1.55,.29,1.69],[1.55,0,1.69]],zinc,.041,'drain trap');
  for(const [j,y] of [.72,2.16].entries())path(process,[[1.46,y,.85*(j?-1:1)],[1.88,y,.85*(j?-1:1)],[1.88,y,-2.28]],j?blue:steel,.041,'water circuit interface');
  fanSection(k,fan,run);
  box(fan,[.29,.27,.14],[.94,1.99,.18],status,'speed monitor');
  box(fan,[.06,.23,.05],[.94,1.77,.18],steel);
  if(section){
    for(const [x,label,w] of [[-2.29,'Inlet',.93],[-1.48,'Filter',.62],[-.87,'Coil',.57],[1.46,'Fan',.96],[2.46,'Motor',.85]]){
      sign(root,label,[x,.23,-2.519],w,.205);
    }
    fit([.16,1.33,-3.6],8.31,[.54,1.16,1.52]);
  }
  // Connected high-level ductwork, two downstream branches and independent DX unit.
  const duct=(d,p)=>box(root,d,p,0xa3bdc7,'supply duct');
  duct([1.22,.87,.96],[3.78,1.72,-3.6]);
  duct([.8,1.69,.96],[4.04,2.76,-3.6]);
  if(!section){
    duct([.8,.61,7.58],[4.04,3.54,.29]);
    for(const z of [0,2])box(root,[.96,.741,.235],[4.04,3.54,z],steel,'corridor duct sleeve');
  }
  duct([12.18,.61,.8],[-1.65,3.54,4.02]);
  if(!section)for(let i=0;i<6;i++)box(root,[.87,.67,.07],[4.04,3.54,-2.75+i*1.14],steel);
  for(let i=0;i<10;i++)box(root,[.077,.67,.86],[3.5-i*1.2,3.54,4.02],steel);
  for(const x of [-5,.08,4.75]){
    const grille=group(hall,'diffuser sampling point',[x,2.791,.02]);
    box(grille,[.094,.165,.106],[.509,.091,0],navy,'local sensor');
    box(grille,[.068,.088,.026],[.509,.091,.06],white,'observation face');
    // Short textile telltales show local motion, never a calibrated flow.
    for(const dx of [-.21,0,.21]){
      const ribbon=group(grille,'air ribbon pivot',[dx,.166,.27]);
      box(ribbon,[.023,.301,.067],[0,-.151,0],aqua,'discharge ribbon');
      update(t=>{
        const arrival=.54+(4.75-x)*.019;
        ribbon.rotation.z=level>=4&&run ?
          clamp((t-arrival)/.067)*(.48+.108*Math.sin(TAU*6*t+dx*3)) : 0;
      });
    }
    box(hall,[1.1,.19,1.1],[x,3.16,.02],white,'diffuser');
    box(hall,[.94,.087,.94],[x,3.04,.02],zinc);
    for(let i=-2;i<=2;i++)box(hall,[.79,.04,.052],[x,2.99,.02+i*.146],steel);
  }
  for(const x of [-7.5,.5]){
    box(root,[2.56,.115,.59],[x,.54,2.87],copper,'bench');
    for(const dx of [-.92,.92])box(root,[.095,.5,.43],[x+dx,.255,2.87],steel);
    box(root,[2.56,.48,.086],[x,.81,2.61],copper);
  }
  for(const [x,z] of [[-4.48,3.9],[1.49,4],[3.92,5.35]])person(root,[x,.014,z],x<0?blue:0x9f6554);
  sign(root,'Concourse',[-2,.016,5.34],3.08,.67,navy,white,'floor');
  for(const x of [1.2,2.22]){
    cabinet(k,comms,x,0,2.13,x===1.2?'Network':'Radio');
    for(let i=0;i<7;i++)box(comms,[.6,.058,.04],[x,.52+.107*i,.46],navy);
  }
  box(comms,[1.65,2.62,.17],[-.58,1.35,-1.21],zinc,'cooler support');
  box(comms,[1.48,.72,.52],[-.58,2.16,-.89],white,'room unit');
  for(let j=0;j<5;j++)box(comms,[1.22,.023,.06],[-.58,1.93+j*.057,-.608],steel);
  cylinder(comms,.05,.06,[-.04,2.39,-.605],green,'z');
  box(comms,[1.69,.265,1.048],[4.45,-.132,0],steel,'outdoor plant plinth');
  box(comms,[1.51,1.28,.83],[4.45,.64,0],zinc,'heat rejection');
  cylinder(comms,.493,.11,[4.45,.69,.464],navy,'z');
  const prop=group(comms,'room heat rejection fan',[4.45,.69,.537]);
  for(let i=0;i<5;i++){
    const blade=group(prop,'condenser blade');
    blade.rotation.z=i*TAU/5;
    box(blade,[.127,.33,.058],[0,.243,0],zinc).rotation.y=.38;
  }
  cylinder(prop,.108,.09,[0,0,0],steel,'z');
  update(t=>{prop.rotation.z=level>=4?TAU*2.6*t:0;});
  for(let j=0;j<4;j++)box(comms,[.921,.031,.034],[4.45,.69,.65],shell).rotation.z=j*Math.PI/4;
  for(let i=0;i<2;i++)path(comms,[[-.1,2.15+i*.1,-.92],[4.45,2.15+i*.1,-.92],[4.45,.75,-.92],[4.45,.75,-.32]],copper,.036,'refrigerant');

  // A dedicated equipment-room circuit and a separate ordinary air path.
  if(!section){
    for(const [x0,x1,y,z] of [[-6.49,-4,2.93,-3.6],[-4,2.4,2.93,-3.6],[-6.48,6.56,3.02,-.76],[-4,7.11,2.67,-5.13]]){
      box(root,[x1-x0,.045,.139],[(x0+x1)/2,y-.061,z],steel,'cable tray');
      for(let x=x0+.47;x<x1-.18;x+=2.02){
        box(root,[.077,.094,.303],[x,y-.134,z],zinc,'tray cleat');
        if(z===-.76&&Math.abs(x)>1.03)box(root,[.051,y-.16,.058],[x,(y-.16)/2,z-.226],steel,'tray post');
      }
    }
    for(const x of [-6.76,-4.19,.399,3.48]){
      box(root,[.097,.727,.93],[x,3.53,4.02],steel,'duct joint');
      for(const z of [3.56,4.49])box(root,[.047,.487,.036],[x,4.056,z],zinc,'duct hanger');
    }
    for(const z of [3.56,4.49]){
      box(root,[16.03,.1,.079],[-2.49,4.305,z],steel,'roof trimmer');
      for(const x of [-10.457,5.481])box(root,[.079,4.31,.079],[x,2.16,z],steel,'duct support column');
    }
    box(process,[.258,.27,.223],[.52,1.86,1.168],steel,'filter pressure transmitter');
    box(process,[.209,.126,.036],[.52,1.86,1.292],white,'pressure scale');
    for(const x of [.295,.945]){
      const port=x<.52?.445:.595;
      path(process,[[x,1.66,.829],[x,1.66,1.16],[port,1.66,1.16],[port,1.78,1.16]],aqua,.022,'filter pressure tapping');
    }
    path(process,[[.52,1.98,1.16],[.52,2.84,1.16],[.52,2.84,-1.53]],purple,.019,'condition signal');
    path(root,[[-1.51,2.84,-5.13],[8.17,2.84,-5.13],[8.17,2.84,-3.6],[8.17,2.12,-3.6]],purple,.019,'input to controller');
  }
  const mains=[[-9,2.64,-3.6],[-6.49,2.64,-3.6],[-6.49,2.23,-3.6]];
  const branch=[[-6,2.22,-3.6],[-6,2.93,-3.6],[-4,2.93,-3.6],[-4,1.91,-3.6]];
  const wire=[[-4,1.91,-3.6],[-4,2.93,-3.6],[2.4,2.93,-3.6],[2.4,1.76,-3.6]];
  const separate=[[-6.48,2.22,-3.6],[-6.48,3.34,-3.6],[-6.48,3.02,-.76],[6.56,3.02,-.76],[6.56,3.02,2.94],[6.56,2.49,2.94]];
  const signal=[[2.4,1.99,-3.42],[2.4,2.83,-3.42],[2.4,2.83,-4.89],[7.64,2.83,-4.89],[7.64,2.83,-3.6],[7.64,2.12,-3.6]];
  const request=[[7.11,2.12,-3.6],[7.11,2.67,-3.6],[7.11,2.67,-5.13],[-4,2.67,-5.13],[-4,2.67,-3.6],[-4,1.91,-3.6]];
  for(const p of [mains,branch,wire,separate,signal,request])if(!section||p===branch||p===mains)path(root,p,steel,.031,'cable');
  connect('transformer','board',mains,copper,[0,.13],'Station supply');
  connect('board','drive',branch,copper,[.13,.25],'Motor circuit');
  connect('controller','drive',request,purple,[.1,.24],'Run request');
  connect('drive','fan',wire,run?copper:alert,[.25,.36],run?'Motor supply':'Drive response unconfirmed');
  if(run){
    connect('filter','fan',[[-2.46,1.61,-5.76],[-2.46,1.61,-3.6],[1.46,1.61,-3.6]],blue,[.29,.5],'Outdoor air');
    const delivery=[[1.46,1.79,-3.6],[4.04,1.79,-3.6],[4.04,3.95,-3.6],[4.04,3.95,4.02],[-7,3.95,4.02],[-7,2.25,4.02]];
    connect('fan','hall',delivery,blue,[.48,.78],'Concourse supply');
    for(const x of [-1.92,2.75])connect('fan','hall',[[x,3.94,4.02],[x,2.24,4.02]],blue,[.63,.78],'Diffuser branch');
  }
  connect('fan','controller',signal,run?purple:alert,[.66,.84],run?'Speed feedback':'Mismatch indication');
  connect('board','cooling',separate,green,[.81,1],'Separate cooling feeder');
}

// Horizontal end-suction pump on a baseplate. At anatomy scale a section
// removes the front of the volute. The rotor keeps its installed coordinates.
function pump(k,p,run){
  const {box,cylinder,group,path,level,update}=k;
  box(p,[1.39,.19,2.2],[0,.11,-.48],steel,'pump base');
  box(p,[.84,.21,1.03],[0,.295,-.95],zinc,'motor feet');
  cylinder(p,.388,.98,[0,.733,-.95],0x205879,'z','induction motor');
  for(let i=0;i<9;i++)cylinder(p,.404,.038,[0,.733,-.57-i*.093],0x437d97,'z');
  cylinder(p,.106,.61,[0,.733,-.268],zinc,'z','shaft');
  cylinder(p,.19,.14,[0,.733,-.32],yellow,'z','coupling');
  for(const x of [-.34,.34])box(p,[.1,.29,.28],[x,.324,0],steel);
  cylinder(p,.49,.12,[0,.733,-.117],navy,'z','back plate');
  const rotor=group(p,'impeller',[0,.733,0]);
  cylinder(rotor,.357,.034,[0,0,-.029],0x856431,'z','disc');
  cylinder(rotor,.09,.118,[0,0,.04],zinc,'z','shaft end');
  for(let j=0;j<7;j++){
    const vane=group(rotor,'vane');vane.rotation.z=j*TAU/7;
    box(vane,[.039,.236,.104],[0,.218,.04],yellow,'passage wall').rotation.z=.52;
  }
  const casePoints=Array.from({length:27},(_,i)=>{
    const a=i*TAU/26,r=.414+i*.0041;
    return [r*Math.sin(a),.733+r*Math.cos(a),.023];
  });
  path(p,casePoints,0x237789,.058,'volute');
  cylinder(p,.103,.418,[.216,1.25,.023],aqua,'x','tangential discharge');
  if(level!==3){
    cylinder(p,.468,.085,[0,.733,.148],aqua,'z','front cover');
    for(let j=0;j<10;j++)cylinder(p,.025,.054,[.39*Math.cos(j*TAU/10),.733+.39*Math.sin(j*TAU/10),.199],shell,'z');
    cylinder(p,.136,.31,[0,.733,.322],aqua,'z','inlet neck');
  }else{
    for(let j=0;j<3;j++){
      const inlet=group(p,'inlet direction',[0,.733,.236+.095*j]);
      cylinder(inlet,.128-j*.021,.018,[0,0,0],water,'z');
    }
  }
  cylinder(p,.196,.067,[0,.733,.502],steel,'z','suction flange');
  cylinder(p,.155,.065,[.452,1.25,.023],steel,'x','discharge flange');
  for(let i=0;i<6;i++){
    const a=TAU*i/6;
    cylinder(p,.018,.087,[.452,1.25+.12*Math.sin(a),.023+.12*Math.cos(a)],zinc,'x','flange stud');
  }
  if(level===3){
    for(const [x,z] of [[-.25,-.478],[.25,-.478]]){
      cylinder(p,.032,.23,[x,.39,z],zinc,'y','motor fastener');
    }
    cylinder(p,.135,.048,[0,.733,-.207],copper,'z','shaft seal');
    k.sign(p,'Seal',[-.588,1.04,-.245],.49,.155);
    k.sign(p,'Suction',[-.524,.705,.644],.63,.156);
  }else{
    // End view leaves a half-round coupling guard distinct from the motor.
    for(let j=0;j<10;j++){
      const a=(j+.5)*Math.PI/10;
      box(p,[.077,.046,.31],[.24*Math.cos(a),.733+.24*Math.sin(a),-.303],yellow,'coupling guard').rotation.z=a+Math.PI/2;
    }
  }
  update(t=>{rotor.rotation.z=run?-TAU*4.4*t:0;});
}

// Separate electrical, water and air connections from the foreground
// delivery aisle. The three liquid states indicate timing, without a
// quantitative volume inference from a rendered height.
function washConnections(k,{process,reserve,residue,house,skid,contents,hold,normal}){
  const {root,group,box,cylinder,path,sign,level,update}=k;
  const g=group(root,'fixed process services');
  const cut=level===3;
  const spurs=[
    [[-10.1,2.221,.85],[-10.1,3.27,.85],[-6.86,3.27,.85],[-6.86,1.39,.85]],
    [[-9.1,2.221,.85],[-9.1,3.447,.85],[-9.1,3.447,-.59],[5.63,3.447,-.59],[5.63,3.447,3.78],[5.63,1.16,3.78]],
    [[1,3.447,-.59],[1,3.447,.31],[1,.67,.31]],
    [[7.15,3.447,-.59],[7.15,3.447,1.84],[7.15,2.26,1.84]]
  ];
  if(!cut){
    for(const pts of spurs)path(g,pts,copper,.039,'plant distribution cable');
    for(const x of [-9.1,-5.29,-2.1,2.29,5.63,7.15]){
      box(g,[.071,3.46,.071],[x,1.73,-.72],steel,'distribution post');
      box(g,[.19,.061,.48],[x,3.388,-.59],zinc,'support arm');
    }
    box(g,[16.33,.059,.212],[-.96,3.377,-.59],steel,'cable ladder');
    // The operator can compare the outflows at the branch without
    // mistaking the holding vessel for a connection to the wash.
    for(const [x,y,z] of [[7.85,2.52,1.03],[11.53,.58,2.52],[9.42,.763,3.37]]){
      cylinder(g,.127,.285,[x,y,z],steel,x===7.85?'y':'z','flow sensor');
      box(g,[.227,.188,.16],[x+.161,y+.13,z+.04],white,'meter housing');
      box(g,[.162,.089,.021],[x+.161,y+.13,z+.125],glass,'reading face');
    }
    for(const [x,z] of [[6.2,5.55],[8.53,5.55],[9.42,3.71],[9.42,4.93]]){
      box(g,[.24,.085,.24],[x,.05,z],steel,'pipe foot');
      box(g,[.079,.66,.079],[x,.39,z],zinc,'pipe saddle');
    }
  }
  // Sight tube taps enter the tank shell above and below the indicated range.
  for(const y of [.389,2.25])cylinder(reserve,.047,.245,[-.63,y,1.087],steel,'z','sight connection');
  cylinder(reserve,.068,1.88,[-.63,1.313,1.209],navy,'y','sight tube');
  const reading=cylinder(reserve,.045,1,[-.63,.88,1.265],0x60dfef,'y','reuse level');
  for(let j=0;j<6;j++)box(reserve,[.101,.019,.035],[-.749,.49+j*.292,1.274],steel,'sight mark');
  update(t=>{
    const level=1.22+(hold?0:-.41*clamp(t/.33)+.28*clamp((t-.785)/.215));
    reading.scale.y=level;
    reading.position.y=.402+level*.5;
  });
  // Unrelated discharge and fill interfaces are physically distinct.
  cylinder(residue,.107,.41,[.862,.531,0],dirty,'x','waste transfer coupling');
  cylinder(residue,.154,.089,[1.091,.531,0],navy,'x','closed waste cap');
  box(residue,[2.35,.063,2.01],[.088,.039,0],steel,'retaining tray');
  for(const z of [-.972,.972])box(residue,[2.36,.158,.075],[.088,.094,z],yellow,'tray kerb');
  for(const x of [-1.061,1.237])box(residue,[.077,.158,2.01],[x,.094,0],yellow,'tray return');
  // Process sampling point at the membrane header.
  path(process,[[1.12,2.255,0],[1.12,2.52,0],[1.12,2.52,.583],[1.12,2.28,.583]],aqua,.033,'sample spur');
  const flag=sign(process,'Sample',[1.1,2.68,.69],.86,.212,blue);
  update(t=>{flag.visible=!normal&&!hold&&t>=.61;});
  cylinder(house,.146,.08,[4.769,1.74,.52],steel,'z','receiver gauge');
  cylinder(house,.121,.018,[4.769,1.74,.566],white,'z');
  box(house,[.014,.101,.013],[4.733,1.777,.581],navy,'gauge hand').rotation.z=.74;
  for(const x of [-2.77,.04]){
    path(house,[[x,2.518,-.93],[x,2.518,-.17],[x,1.24,-.17]],blue,.041,'shop air drop');
    cylinder(house,.079,.146,[x,1.23,-.106],zinc,'z','air takeoff');
  }
  // The collection pit is below the grated apron. A level float remains
  // visible at the edge through the moving guide stem.
  const float=group(root,'pit level indicator',[-1.215,0,.247]);
  cylinder(float,.123,.162,[0,0,0],yellow,'y','float');
  cylinder(float,.027,1.359,[0,.751,0],zinc,'y','float guide');
  box(float,[.174,.12,.141],[0,1.393,0],yellow,'indicator tab');
  update(()=>{float.position.y=contents.position.y+contents.scale.y/2;});
  box(skid,[.34,.24,.27],[0,1.113,-.939],navy,'motor terminals');
}

function depotUtilities(k){
  const {root,level,scenario,group,box,cylinder,path,sign,person,item,fit,update}=k;
  const site=level===0,cut=level===3,normal=scenario===0,hold=scenario===1;
  const connect=connections(k),status=[green,alert,blue][scenario];
  const g=group(root,'wash hall and process plant');
  const block=(d,p,c,id)=>box(g,d,p,c,id);
  // Omit the trough from the slab itself. The sides and floor of the
  // collection pit are independent solids, never a hole painted on a slab.
  for(const [x,z,w,d] of [[0,-3.63,27,5.46],[-7.7,.3,11.6,2.4],[7.7,.3,11.6,2.4],[0,4,27,5]])
    block([w,.36,d],[x,-.18,z],0xc6d0d0,'wash slab');
  block([27,.035,4.17],[0,.017,-3.85],0x8d9fa4,'wash road');
  block([8.52,.041,2.74],[7.91,.022,1.18],0x99b6b5,'treatment area');
  block([.15,site?3.72:1.12,7.14],[2.93,site?1.86:.56,2.68],white,'utility separation');
  for(const [cx,w] of [[-7.45,10.4],[7.65,10.16]]){
    const h=site?3.72:level===1?1.8:.58;
    block([w,h,.14],[cx,h/2,-.92],white,'utility wall');
    block([w,.08,.16],[cx,h,-.92],steel);
  }
  for(const [cx,w] of [[-8.26,7.1],[7.92,9.86]]){
    block([w,.012,.08],[cx,.007,3.1],yellow);
    block([w,.012,.08],[cx,.007,5.97],yellow);
  }
  if(site){
    block([8.12,.19,5.16],[0,4.94,-3.85],zinc,'wash roof');
    for(let j=0;j<12;j++)block([.07,.044,5.18],[-3.78+.69*j,5.05,-3.85],white);

    sign(root,'Wash road',[0,4.83,-1.245],3.68,.59);
    for(const x of [-8,7.9]){
      block([8.42,.17,4.08],[x,3.87,1.01],zinc);
      for(const u of [-4.04,4.04])block([.19,3.85,.19],[x+u,1.93,2.86],steel);
      sign(root,x<0?'Workshop services':'Water treatment',[x,3.73,3.086],4.78,.58);
    }
    block([27,.2,2.78],[0,-.106,7.9],0x879aa3,'service road');
    for(let i=-12;i<=12;i+=2.5)block([1.18,.02,.065],[i,.009,7.99],white);
  }

  const bay=item(root,'wash','Fixed wash bay','The bay can wash a passing car with paired brushes. Recovered water can supply one stage of the cycle.',[0,0,-3.85],[1.58,4.54,0]);
  for(const side of [-1,1]){
    // Use the washer's origin for the guideway, axle sets and portal.
    // The bearing surface meets the wheel tread at y = .211.
    const rail=side*.79;
    box(bay,[26.9,.12,.176],[0,.095,rail],steel,'embedded rail');
    box(bay,[26.9,.060,.104],[0,.181,rail],zinc,'rail head');
    box(bay,[25.8,.014,.083],[0,.044,2.38*side],yellow,'wash road edge');
    for(const d of [-.136,.136])box(bay,[26.9,.016,.066],[0,.046,rail+d],navy,'flange groove');
    // Wash road gradients and conveyance are schematic.
    for(let x=-3.55;x<=3.56;x+=.44){
      box(bay,[.065,.027,.43],[x,.061,1.923*side],steel,'wash inlet grate');
    }
    box(bay,[7.65,.018,.468],[0,.043,side*1.923],navy,'local runoff gutter');
  }
  // A transverse covered collector at the underside of the road connects
  // both sides of the portal to the process pit. The yard gutters stay separate.
  path(bay,[[.32,-.22,-1.92],[.32,-.31,2.62],[.32,-.48,3.34]],dirty,.087,'wash culvert');
  for(const side of [-1,1]){
    cylinder(bay,.088,.34,[.32,-.132,side*1.92],dirty,'y','runoff downpipe');
    for(const x of [-3.94,3.94]){
      box(bay,[.17,4.71,.17],[x,2.36,2.42*side],steel,'wash frame pier');
      box(bay,[.4,.32,.37],[x,.163,2.42*side],zinc,'wash frame base');
    }
    box(bay,[8.14,.18,.123],[0,4.723,2.42*side],steel,'wash eaves');
    for(const x of [-3.16,3.16]){
      for(let y=.4;y<3.6;y+=.78)box(bay,[1.43,.71,.052],[x,y,side*2.426],0x7696a5,'splash screen');
      box(bay,[1.43,.12,.14],[x,3.882,side*2.426],steel,'splash frame');
    }
  }
  for(const x of [-3.94,3.94])box(bay,[.17,.186,4.86],[x,4.73,0],steel,'wash frame lintel');
  const brushes=[];
  for(const x of [-2.43,2.43]){
    box(bay,[.23,.32,4.36],[x,4.34,0],steel,'portal beam');
    for(const side of [-1,1]){
      const z=2.05*side;
      box(bay,[.194,4.22,.212],[x,2.147,z],steel,'side column');
      box(bay,[.35,.21,.37],[x,.141,z],navy);
      box(bay,[.21,.48,.216],[x,1,z],yellow);
      const bx=x*.69;
      box(bay,[.96,.14,.31],[(x+bx)/2,3.77,side*1.9],steel);
      const roll=group(bay,'side brush',[bx,1.997,1.699*side]);brushes.push([roll,side]);
      cylinder(roll,.085,3.64,[0,0,0],zinc);
      cylinder(roll,.361,2.89,[0,0,0],aqua);
      for(let j=0;j<9;j++)cylinder(roll,.376,.099,[0,-1.29+j*.31,0],j===4?yellow:water);
      for(let j=0;j<3;j++)box(roll,[.057,2.88,.057],[.34*Math.cos(j*TAU/3),0,.34*Math.sin(j*TAU/3)],navy);
      cylinder(bay,.196,.34,[bx,3.96,1.699*side],blue);
    }
  }
  const spray=[[-.17,.56,-1.83],[-.17,4,-1.83],[-.17,4,1.83],[-.17,.56,1.83]];
  path(bay,spray,aqua,.079,'spray arch');
  const jets=group(bay,'water jets');
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      cylinder(bay,.052,.09,[-.17,.76+j*.51,side*1.74],steel,'z');
      path(jets,[[-.17,.76+j*.51,side*1.69],[-.17,.62+j*.51,side*1.32]],blue,.026);
    }
    path(bay,[[-.17,4,1.83*side],[-.17,4.34,1.83*side],[2.43,4.34,1.83*side]],steel,.046);
  }
  // Same rail datum and rolling radius for all eight wheels.
  const car=group(bay,'generic wash car'),wheels=[];
  box(car,[7.08,2.37,2.64],[0,2.16,0],white,'body');
  box(car,[6.97,.21,2.48],[0,3.45,0],zinc,'roof');
  box(car,[6.85,.29,2.24],[0,.84,0],navy,'underframe');
  for(const side of [-1,1]){
    box(car,[7.04,.219,.032],[0,1.376,side*1.33],0x175b86);
    for(let j=-2;j<=2;j++)box(car,[1.02,.88,.033],[j*1.33,2.45,side*1.33],glass,'window');
    box(car,[.07,1.34,2.5],[side*3.543,2.46,0],navy,'cab mask');
    box(car,[.082,.93,2.16],[side*3.548,2.49,0],glass);
    for(const z of [-.91,.91])cylinder(car,.108,.067,[side*3.57,1.46,z],yellow,'x');
    box(car,[1.72,.27,1.94],[side*2.32,.68,0],steel);
    for(const dx of [-.61,.61]){
      const axle=group(car,'wash axle',[side*2.32+dx,.513,0]);wheels.push(axle);
      cylinder(axle,.079,1.69,[0,0,0],steel,'z');
      for(const z of [-.79,.79]){
        cylinder(axle,.302,.16,[0,0,z],navy,'z','wash wheel');
        cylinder(axle,.181,.168,[0,0,z],zinc,'z');
      }
    }
  }
  update(t=>{
    // A clean-water check of the return loop can precede a new wash.
    const x=normal?-7.69+15.38*clamp(t/.62):-7.69;
    car.position.x=x;
    for(const w of wheels)w.rotation.z=-(x+7.69)/.302;
    for(const [b,s] of brushes)b.rotation.y=normal?s*TAU*3.1*clamp((t-.087)/.442):0;
    jets.visible=normal?Math.abs(x+.17)<3.52:!hold&&t>.29&&t<.42;
  });

  const drain=item(root,'drain','Collection channel','A grated channel beside the wash road takes process water into the collection pit. The surface drain at the yard edge has its own outlet.',[0,0,-1.23],[-1,.19,0]);
  box(drain,[4.42,.04,.46],[0,.024,0],navy,'channel');
  for(let i=-15;i<=15;i++)box(drain,[.068,.044,.46],[i*.142,.064,0],zinc);
  const pit=item(root,'pit','Collection pit','A transfer pump lifts collected water to treatment. The yellow stem follows the level in the pit. The pit can retain a limited volume when treatment is on hold.',[0,0,.31],[.79,.63,0]);
  box(pit,[3.86,.16,2.44],[0,-1.68,0],navy,'pit bottom');
  for(const s of [-1,1]){
    box(pit,[.12,1.63,2.38],[s*1.86,-.815,0],steel);
    box(pit,[3.68,1.63,.095],[0,-.815,s*1.136],steel);
    box(pit,[3.86,.119,.167],[0,.058,s*1.129],yellow);
  }
  const contents=box(pit,[3.57,1,2.15],[0,-1.09,0],0x957450,'collected wash water');
  update(t=>{
    const h=hold?1.43:.94+.37*clamp((t-.25)/.23)-.29*clamp((t-.48)/.27);
    contents.scale.y=h;contents.position.y=-1.59+h/2;
  });
  for(let i=-6;i<7;i++){
    const x=i*.269;
    if(Math.abs(x-1)>.258)box(pit,[.049,.059,2.25],[x,.12,0],steel,'removable grating');
    else for(const side of [-1,1])box(pit,[.049,.059,.823],[x,.12,side*.714],steel,'pump clearance grate');
  }
  for(const side of [-1,1])box(pit,[.805,.059,.062],[.942,.122,side*.301],steel,'pump grate frame');
  cylinder(pit,.238,.915,[1,.196,0],0x39617a);
  for(let j=0;j<5;j++)cylinder(pit,.249,.037,[1,.211+.079*j,0],zinc);
  cylinder(pit,.111,1.32,[1,-.83,0],steel);
  cylinder(pit,.281,.286,[1,-1.311,0],steel);

  const process=item(root,'treatment','Water treatment','The tanks and membrane bank represent treatment. The water quality needed for reuse depends on the wash stage and the contaminants present.',[5.34,0,1.03],[.39,2.65,0]);
  const reserve=item(root,'tank','Reuse tank','Treated water collects here. A separate make-up supply can replace losses. The two inlets have different origins. The sight tube shows the sequence of drawdown and refill, without a calibrated quantity.',[9.42,0,1.03],[0,2.29,0]);
  const residue=item(root,'residual','Residuals holding','This covered vessel keeps separated residue apart from reusable water. The tray and capped transfer outlet identify a holding location. Final disposal needs a site-specific waste route.',[11.53,0,4.55],[0,1.51,0]);
  function tank(p,x,r,h,color,legend){
    cylinder(p,r+.1,.15,[x,.133,0],steel);
    cylinder(p,r,h,[x,.22+h/2,0],color);
    for(const y of [.26,.23+h/2,.18+h])cylinder(p,r+.031,.056,[x,y,0],steel);
    cylinder(p,r,.087,[x,h+.25,0],zinc);
    cylinder(p,r*.32,.082,[x,h+.324,0],steel);
    sign(p,legend,[x,.28+h*.63,r+.066],r*1.54,.287,navy);
  }
  tank(process,-.977,.764,2.09,0xc7af92,'Settling');
  tank(reserve,0,1.19,2.21,water,'Reuse');
  tank(residue,0,.793,1.33,0xa1998a,'Residuals');
  box(process,[2.18,.145,1.69],[1.149,.119,0],steel);
  for(const x of [.23,2.07])for(const z of [-.72,.72])box(process,[.085,2.42,.085],[x,1.272,z],steel);
  for(const y of [.357,2.255]){
    cylinder(process,.089,2.048,[1.15,y,0],aqua,'x');
    for(const z of [-.72,.72])box(process,[2.08,.09,.078],[1.148,y,z],steel);
  }
  for(let j=0;j<5;j++){
    const x=.445+.35*j;
    cylinder(process,.143,1.891,[x,1.307,0],white);
    for(const y of [.516,2.11])cylinder(process,.157,.115,[x,y,0],aqua);
  }
  path(process,[[-.977,1.25,0],[-.977,.357,0],[.21,.357,0]],dirty,.091);
  sign(process,hold?'Hold':normal?'Treatment':'Sample check',[1.181,1.25,.78],1.851,.41,status);
  path(reserve,[[2.54,0,0],[2.54,3.04,0],[.854,3.04,0],[.854,2.79,0]],green,.085,'make-up inlet');
  sign(reserve,'Make-up',[2.1,2.71,.13],1.54,.311,green);
  const skid=item(root,'pump','Return pump','The motor turns a shaft and impeller. Water enters at the centre. The casing collects the outward flow and directs it to the wash manifold.',[5.63,.03,4.719],[0,1.51,0]);
  pump(k,skid,!hold);
  if(cut){
    fit([5.65,.85,4.46],4.62,[.86,.62,1.42]);
    sign(skid,'Motor',[0,1.37,-.982],.95,.216);
    sign(skid,'Impeller',[0,.168,.671],1.26,.205);
    sign(skid,'Outlet',[.57,1.57,.205],.832,.194);
  }

  // Keep workshop services and delivery outside the wash and rail clearance.
  const house=item(root,'services','Workshop utilities','The board feeds fixed plant. The compressor and air receiver serve workshop outlets separately from the vehicle air system.',[-9.6,.021,.85],[0,2.33,0]);
  cabinet(k,house,-.5,0,2.2,'Plant');
  cabinet(k,house,.5,0,2.2,'Wash',status);
  box(house,[2,.17,1.23],[2.741,.09,0],steel);
  box(house,[1.744,1.22,1.135],[2.741,.767,0],0x7c99ae,'compressor');
  for(let i=0;i<7;i++)box(house,[1.35,.043,.043],[2.72,.48+i*.092,.582],navy);
  tank(house,4.769,.499,1.66,zinc,'Air');
  path(house,[[3.56,.814,0],[4.769,.814,0],[4.769,2.518,0],[4.769,2.518,-.93],[-2.77,2.518,-.93]],0x3272a9,.065,'compressed air');
  for(const x of [-2.77,4.769])box(house,[.059,2.54,.059],[x,1.27,-1.038],steel);
  const stores=item(root,'supplies','Delivery and stores','A separate service aisle takes packaged consumables to the store. No trolley crosses the wash road.',[-6.9,0,4.39],[-.81,1.45,0]);
  for(const x of [1.68,3.65])for(const z of [-.693,.693])box(stores,[.081,2.3,.081],[x,1.15,z],steel);
  for(const y of [.3,1.21,2.13]){
    box(stores,[2.04,.09,1.42],[2.667,y,0],yellow);
    for(const x of [2.234,3.09]){
      box(stores,[.75,.582,1.044],[x,y+.345,0],0xc99e67);
      box(stores,[.077,.59,1.051],[x,y+.345,0],shell);
    }
  }
  const trolley=group(stores,'delivery cart');
  box(trolley,[1.376,.11,.771],[0,.257,0],yellow);
  for(const x of [-.521,.521])for(const z of [-.298,.298])cylinder(trolley,.129,.099,[x,.13,z],navy,'z');
  box(trolley,[1.104,.743,.715],[0,.68,0],0xc99e67);
  path(trolley,[[-.644,.31,.35],[-.644,1.05,.35],[-.644,1.05,-.35],[-.644,.31,-.35]],steel,.032);
  person(trolley,[-1.067,0,0],0xd87a31).rotation.y=Math.PI/2;
  update(t=>{trolley.position.x=-4.659+5.061*clamp(t/.36);});
  sign(stores,'Receiving',[-2.65,.018,1.036],3.32,.492,steel,white,'floor');

  const pickUp=[[.32,.105,-1.23],[.32,.15,.19],[1,.153,.19]];
  const pumped=[[1,.624,.31],[1,2.65,.31],[4.36,2.65,.31],[4.36,2.65,1.03],[4.36,2.23,1.03]];
  const send=[[7.46,2.255,1.03],[7.85,2.255,1.03],[7.85,2.87,1.03],[8.94,2.87,1.03],[8.94,2.44,1.03]];
  const suction=[[9.42,.763,2.09],[9.42,.763,5.55],[5.63,.763,5.55],[5.63,.763,5.22]];
  const supply=[[6.057,1.28,4.742],[6.69,1.28,4.742],[6.69,3.214,4.742],[2.16,3.214,4.742],[2.16,3.214,-1.61],[-.17,3.214,-1.61],[-.17,4,-1.61],[-.17,4,-2.018]];
  const residual=[[4.36,.58,1.03],[4.36,.58,-.406],[11.53,.58,-.406],[11.53,.58,4.55]];
  const cable=[[-9.1,2.219,.85],[-9.1,3.449,.85],[-9.1,3.449,-1.26],[-2.43,3.449,-1.26],[-2.43,3.449,-1.8]];
  for(const [pipe,col] of [[pumped,dirty],[send,aqua],[suction,blue],[supply,blue],[residual,dirty],[cable,copper]])path(root,pipe,col,level>=4?.027:.069,'service pipe');
  washConnections(k,{process,reserve,residue,house,skid,contents,hold,normal});
  for(const x of [-2,4,8.9]){
    block([1.18,.027,.384],[x,.019,6.25],steel,'surface drain');
    for(let j=0;j<8;j++)block([.047,.014,.31],[x-.49+j*.134,.039,6.25],zinc);
    path(root,[[x,-.08,6.25],[x,-.39,6.25],[x,-.39,6.71]],zinc,.081,'surface runoff outlet');
  }
  sign(root,'Surface water',[1,.021,6.22],3.39,.48,steel,white,'floor');
  connect('services','wash',cable,copper,[0,.13],'Fixed plant supply');
  if(!hold){
    connect('tank','pump',suction,blue,[0,.14],'Stored water');
    connect('pump','wash',supply,blue,[.11,.31],normal?'Wash supply':'Trial supply');
    connect('wash','drain',[[-.17,normal?2.735:4,-2.02],[-.17,.143,-2.02],[-.17,.143,-1.23]],blue,[.295,.417],normal?'Runoff to channel':'Trial water to channel');
    connect('drain','pit',pickUp,dirty,[.38,.512],normal?'Collected water':'Test water');
    connect('pit','treatment',pumped,dirty,[.482,.69],'Lift to treatment');
    connect('treatment','residual',residual,dirty,[.65,.85],'Separated residue');
    connect('treatment','tank',send,aqua,[.77,1],normal?'Water for reuse':'Verified trial batch');
  }else{
    connect('drain','pit',pickUp,alert,[.15,.48],'Remaining runoff');
  }
}

const plant={
  id:'plant',title:'Station plant rooms',subtitle:'Which rooms can still receive cooling if a station fan stops?',
  contexts:['station-plant','air-handler-section','ventilation-unit','station-networks'],
  sources:[
    {label:'Crossrail · Station HVAC control narratives',url:'https://learninglegacy.crossrail.co.uk/documents/control-narratives-heating-ventilation-air-conditioning-system-stations-shafts-portals/',scope:'Run requests, fan feedback and building control responsibilities. The single fan and room arrangement here are fictional.'},
    {label:'Trane · Draw-through air handler, figure 1',url:'https://www.trane.com/content/dam/Trane/Commercial/global/products-systems/education-training/engineers-newsletters/airside-design/admapn064_1217.pdf#page=2',scope:'Filter, coil, drainage and supply fan relationships. The drawing here omits detailed pipework and heat sources.'},
    {label:'Schneider Electric · Low-voltage metering',url:'https://www.electrical-installation.org/enwiki/Functions_of_a_substation_with_LV_metering',scope:'Transformer and main distribution board functions. The specific outgoing circuits are illustrative.'}
  ],
  levels:[
    {title:'Behind the station entrance',text:'Look past the canopy to three roof bays. Their electrical, mechanical and control equipment serves the public hall and a separate communications room.',see:'#explore/station/station/station-egress/all',seeLabel:'Locate the concourse'},
    {title:'One corridor, two environments',text:'Follow the yellow corridor edge from the staff door to the plant. Beyond the third diffuser, the communications room has a separate cooler and outdoor fan.',focus:'hall'},
    {title:'Where does the power divide?',text:'Find the station transformer, then the grey low-voltage board. One branch feeds the fan drive. The other crosses the staff corridor to a separate room unit.',focus:'board',see:'#explore/station/station-plant/station-transformer/electrical',seeLabel:'Inspect the electrical room'},
    {title:'Through the air handler',text:'From left to right, locate the intake blades, folded filter, finned coil and supply fan. The coil pan drains separately. Select the low-voltage board, the fan drive or the control panel for a section through each cabinet.',focus:'fan',see:'#explore/station/air-handler-section/station-hvac/section',seeLabel:'Explore the full air handler'},
    {title:'From a request to air delivery',text:'Trace amber power, violet control signals and blue air delivery. The green line follows the independent cooling feeder. Timing separates the paths for teaching.',focus:'drive'},
    {title:'Which evidence is missing?',text:'Compare a running fan with a lost response and a trial run. Consider what each indication proves at the concourse. This study covers ordinary ventilation only.',focus:'controller'}
  ],
  scenarios:[
    {title:'Ventilation requested',text:'The drive receives power and the controller receives speed feedback. Follow the air into the concourse.',evidence:'Outlet measurements would establish how much air reaches each zone.'},
    {title:'Fan response lost',text:'The controller requests a run but the wheel stays still. The blue delivery trace disappears. The separate cooling branch is still fed. Watch the condenser fan outside the communications room.',evidence:'Drive trouble, a stopped wheel and a feedback fault can all cause a mismatch. The panel indication alone cannot identify which occurred.'},
    {title:'Trial run',text:'The wheel turns again and the panel receives feedback. Compare the electrical indication with the duct outlets before concluding the study.',evidence:'Speed feedback has returned. Delivered air and room conditions still need independent confirmation.'}
  ],
  steps:[
    {title:'Find the supply',text:'Follow the station transformer to the main board.',focus:'transformer',result:'This is a building load. The illustration has no traction conversion stage.'},
    {title:'Compare two inputs',text:'Locate the violet request and the power circuit at the drive.',focus:'drive',result:'A request describes what the controller wants. The drive also needs electrical power.'},
    {title:'Watch the wheel',text:'Trace outdoor air through the filter and coil to the moving wheel.',focus:'fan',result:'The fan draws air through upstream resistance. Delivered volume depends on the whole air path.'},
    {title:'Follow the duct',text:'Follow the blue route above the corridor, then identify the outlets above the public space.',focus:'hall',result:'All three outlets share a trunk. Their individual flow rates can differ.'},
    {title:'Read the response',text:'Compare the panel indication with the fan and the route to the hall.',focus:'controller',result:'A speed signal describes the drive response. It cannot establish air delivery at every outlet.'},
    {title:'Check the next room',text:'Follow the green circuit to the unit beside the communications racks.',focus:'cooling',result:'The feeders share a board. A local fan failure and a loss of the whole board have different consequences.'}
  ],
  build:stationPlant
};

const drainage={
  id:'drainage',title:'Depot utilities and drainage',subtitle:'Which streams can return to the train washer after treatment?',
  contexts:['depot-utilities','depot-wash'],
  sources:[
    {label:'Metrolinx · Rail maintenance and storage facilities',url:'https://assets.metrolinx.com/image/upload/v1738255786/Documents/Engineering/Rail_maintenance_and_storage_facilities_standard.pdf#page=72',scope:'Sections 5.10.37–41 cover wash plant, adjacent services, collection and treatment. This compressed example uses no project dimensions or discharge limits.'},
    {label:'Aquafrisch · Train washing systems',url:'https://www.aquafrisch.com/en/stationary-mobile-and-manual-train-washing-systems/',scope:'Relative motion between train and brushes in a fixed plant. Actual wash stages vary.'},
    {label:'Aquafrisch · Water treatment',url:'https://www.aquafrisch.com/en/water-treatment/',scope:'An example of membrane treatment for recycling. The model condenses multiple process stages into one bank.'},
    {label:'Grundfos · Pump impellers',url:'https://www.grundfos.com/solutions/learn/research-and-insights/impeller',scope:'Energy transfer from the rotating impeller to water. The section shows a generic centrifugal pump.'}
  ],
  levels:[
    {title:'Two approaches to the wash',text:'The train follows the track at the back. Supplies arrive by a separate service lane in front. Compare the two roofed plant areas beside the washer.',see:'#explore/depot/depot-overview/depot-layout/layout',seeLabel:'Trace the depot roads'},
    {title:'Keep the water paths distinct',text:'Look between the washer and the treatment room for the grated pit. The surface drains at the yard edge have separate connections. Outlet symbols stop at the site boundary.',focus:'pit',see:'#explore/depot/depot-utilities/depot-drainage/water',seeLabel:'Compare drainage routes'},
    {title:'A utility room beside a wet process',text:'Identify the board, compressor and air receiver on the left. Across the channel, find treatment, storage and the pump returning water to the spray arch.',focus:'services',see:'#explore/depot/depot-utilities/depot-facility-power/services',seeLabel:'Trace building services'},
    {title:'Inside the return pump',text:'The front cover is cut away. Find the axial inlet and follow the gold impeller vanes outward to the curved casing and tangential outlet. The motor and shaft are behind the wheel.',focus:'pump'},
    {title:'Where does a wash end?',text:'Watch a generic car pass through fixed brushes. Trace blue supply, brown collection and residuals, and teal recovery. The timing illustrates the sequence of functions. It does not predict a water balance.',focus:'wash',see:'#explore/depot/depot-wash/depot-wash-plant/wash',seeLabel:'Inspect the fixed brushes'},
    {title:'Is reuse justified?',text:'Compare the circulating loop with retained runoff and a separate trial batch. A return pipe alone gives no evidence of water quality or permission to discharge.',focus:'treatment',see:'#explore/depot/depot-wash/depot-water-recovery/recovery',seeLabel:'Compare water sources'}
  ],
  scenarios:[
    {title:'Wash in progress',text:'Stored water supplies the arch. The plant separates recoverable water from a residual stream.',evidence:'Losses and fresh make-up prevent the return pipe from establishing a reuse percentage.'},
    {title:'Treatment on hold',text:'The car waits clear of the arch. The return pump is idle and remaining runoff stays in the pit. Supplies can still reach the store.',evidence:'An available pit has finite capacity. The illustration cannot establish spare volume, treatment performance or an acceptable discharge destination.'},
    {title:'Trial batch',text:'The train stays outside. A water-only trial circulates through the plant. The example assumes that the return sample has met the selected wash-stage criteria.',evidence:'Evidence from this batch applies only to the tested conditions. Routine service, residual disposal and any external discharge each have separate requirements.'}
  ],
  steps:[
    {title:'Identify the sources',text:'Find the reuse tank and its separate make-up inlet. Follow the facility supply from the board.',focus:'tank',result:'The stored inventory can contain recovered and fresh water. The model assigns no fixed proportions.'},
    {title:'Supply the arch',text:'Follow the return pump outlet toward the fixed spray arch. Compare the separate delivery cart path.',focus:'pump',result:'The pump transfers energy to the water. Packaged supplies arrive on a separate aisle.'},
    {title:'Collect the runoff',text:'Locate the moving car between the brush pairs and the collection channel beside the track.',focus:'wash',result:'The grated channel serves this wash road. The yard drains in front follow a different path.'},
    {title:'Lift collected water',text:'Trace the brown riser from the collection pit to the settling vessel.',focus:'pit',result:'The pit buffers incoming runoff. Its changing level illustrates storage, without giving a measured volume.'},
    {title:'Separate two outputs',text:'Compare the membrane bank with the brown pipe leading to the covered residuals vessel.',focus:'treatment',result:'Recoverable water and residual waste need different destinations. Treatment does not make the residuals disappear.'},
    {title:'Account for the return',text:'Follow the teal line into storage and compare it with the make-up inlet.',focus:'tank',result:'Reuse for one stage does not establish suitability for a final rinse. The actual process requires water-quality evidence.'}
  ],
  build:depotUtilities
};


const step=(focus,title,text,result)=>({focus,title,text,result});
plant.scenarios[1].steps=[
  plant.steps[0],
  step('drive','Find the request','The controller still calls for ventilation. Follow the demand and the feeder to the drive.','A live supply and a demand can coexist with an idle motor.'),
  step('fan','Look at the wheel','The impeller stays still in this example. Compare it with the moving wheel in Normal.','An open inlet alone cannot move the intended supply volume.'),
  step('hall','Find the missing path','The blue air trace is absent even though the physical duct still reaches all three outlets.','The model withholds evidence of forced delivery. It does not calculate residual air movement.'),
  step('controller','Interpret the mismatch','The panel indicates no response. Which independent observation would help distinguish a stopped fan from lost feedback?','A measurement of actual airflow helps judge delivery. A screen indication alone cannot identify the fault.'),
  step('cooling','Compare the other feeder','The green branch still feeds the communications room. Does the loss of the supply fan imply loss of that cooling unit?','The two loads share an upstream board. This example interrupts just one response. Room temperature is a separate observation.')
];
plant.scenarios[2].steps=[
  plant.steps[0],
  step('drive','Check the trial demand','The drive has supply and receives a new request. Look for a response downstream.','A trial request starts the comparison. Its presence alone says nothing about the fan speed.'),
  step('fan','Watch rotation return','The wheel now rotates. Follow the supply air toward the duct.','Rotation supports a mechanical response. Restrictions can still reduce flow.'),
  step('hall','Compare the three outlets','The teaching trace returns. Think about the measurements needed at the far outlet.','One downstream measurement cannot establish the distribution across all branches.'),
  step('controller','Read the trial response','The panel receives speed feedback. What is still unknown in the hall?','The command and response can agree before space conditions have settled.'),
  step('cooling','Separate the acceptance checks','The second room has its own unit. Compare evidence of its condition with the concourse trial.','The trial concerns the fan. Evidence about room temperature and other services has its own scope.')
];
drainage.scenarios[1].steps=[
  step('services','Find the live branch','The facility board can still supply equipment while treatment is on hold.','Power availability does not establish that a process is ready.'),
  step('supplies','Trace the delivery aisle','The supply cart approaches the store while the wash car remains clear.','Receipt of materials is independent of permission to run the washer.'),
  step('drain','Watch the remaining runoff','The amber marker leads from the channel to the pit. No fresh spray enters the wash bay.','Some runoff can reach collection after a wash stops.'),
  step('pit','Check available storage','The pit already contains water. Find the idle transfer path above it.','The pit has a finite volume. The scene cannot quantify time to overflow.'),
  step('treatment','Find the missing outputs','The hold indication remains. Neither a reuse trace nor a residual transfer is shown.','A treatment hold does not establish where the retained water may go.'),
  step('tank','Check the idle return','The tank is still in place. Is any new batch shown as available for reuse?','The line exists but the model shows no accepted batch passing through it.')
];
drainage.scenarios[2].steps=[
  step('tank','Find the trial supply','The plant contains a water-only trial batch. The car remains outside the wash.','The trial separates the water circuit from the full wash duty.'),
  step('pump','Trace the return line','Follow the blue marker to the arch while the brushes stay still.','A water-path test leaves the brush mechanism and train movement untested.'),
  step('drain','Find the collection point','Water from the trial returns to the grate beside the track. Compare the separate surface drains.','An observed return at this channel does not describe every buried connection.'),
  step('pit','Watch the level respond','Trial water gathers in the pit before the transfer to treatment.','The changing surface is qualitative. Actual pump duty requires flow and head measurements.'),
  step('treatment','Compare the sample','The example assumes that a sample meets the requirements for the chosen stage. Trace the separate residuals line.','One batch result has a defined scope. It cannot establish suitability for every use.'),
  step('tank','Confirm the trial boundary','The trial return reaches the tank while the vehicle remains outside. What still needs its own evidence?','The full wash duty, the quality of subsequent batches and the destination of residuals remain separate questions.')
];

export const facilities=[plant,drainage];
