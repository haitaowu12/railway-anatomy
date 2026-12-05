/* Public-reference-informed architectural details for fictional learning scenes. */
export function facilityDetails({group,box,mat,cylinder}) {
  const zinc=mat(0xa7b1bf,.62,.3), seam=mat(0x57677a,.74,.12), glass=mat(0x455c70,.24,.28);
  const asphalt=mat(0x384251,.96,0), paint=mat(0xe3dccb,.86,0), amber=mat(0xcf9c41,.63,.07);
  const concrete=mat(0xa4a19a,.93,0), gravel=mat(0x85817b,.95,0);
  function road(parent,x,z,w,d){
    box(parent,[w,.025,d],asphalt,[x,.03,z]);
    for(let i=-w/2+1;i<w/2-.5;i+=2.5)box(parent,[1.45,.008,.045],paint,[x+i,.047,z]);
  }
  function roof(parent,w,d,y,{pitch=.06,spacing=2.1}={}) {
    for(const side of [-1,1]){
      const g=group(parent,'folded-metal-roof',[0,y,-side*d*.25]);
      g.rotation.x=side*pitch;
      box(g,[w,.09,d/2+.08],zinc);
      box(g,[w,.045,.05],seam,[0,.04,side*d/4]);
      for(let x=-w/2+.35;x<w/2-.2;x+=spacing)box(g,[.034,.03,d/2-.04],seam,[x,.05,0]);
    }
    box(parent,[w,.08,.16],zinc,[0,y+d*.25*Math.sin(pitch),0]);
  }
  function shop(parent,w,d,h){
    const a=group(parent,'workshop-side-elevation');
    // Keep the near elevation and track doorways open so inspection is possible.
    box(a,[w-.24,h-.2,.065],zinc,[0,h*.5,-d/2+.03]);
    for(let x=-w/2+.22;x<w/2;x+=.55)box(a,[.025,h-.22,.03],seam,[x,h*.5,-d/2+.07]);
    box(a,[w-.6,.52,.045],glass,[0,h*.73,-d/2+.08]);
    for(let x=-w/2+.45;x<w/2-.25;x+=1.35)box(a,[.045,.59,.022],seam,[x,h*.73,-d/2+.11]);
    for(const side of [-1,1]){
      for(const z of [-d/2+.2,d/2-.2])box(a,[.105,h,.11],seam,[side*(w/2-.14),h/2,z]);
      box(a,[.09,.28,d-.15],concrete,[side*(w/2-.14),h-.27,0]);
      for(const z of [-d/2+.24,d/2-.24])box(a,[.08,.65,.08],amber,[side*(w/2-.27),.33,z+.03]);
    }
  }
  function lighting(parent,x,z,h=3.4){
    box(parent,[.31,.10,.31],concrete,[x,.1,z]);
    cylinder(parent,.045,h,seam,[x,h*.5,z],null,8);
    box(parent,[.18,.06,.34],zinc,[x,h,z-.10]);
    box(parent,[.12,.014,.24],paint,[x,h-.038,z-.12]);
  }
  function yardMast(parent,x,z,h=4.8){
    const mast=group(parent,'yard-high-mast',[x,0,z]);
    box(mast,[.38,.14,.38],concrete,[0,.07,0]);
    cylinder(mast,.065,h,seam,[0,h/2,0],null,10);
    box(mast,[.67,.065,.15],zinc,[0,h,0]);
    for(const dx of [-.245,.245]){
      const head=box(mast,[.21,.13,.24],seam,[dx,h-.04,-.12],[.37,0,0]);
      head.name='aimed-floodlight';
      box(mast,[.17,.035,.025],paint,[dx,h-.073,-.242],[.37,0,0]);
    }
  }
  function inspectionExterior(parent,w,d,h){
    const a=group(parent,'inspection-envelope-exterior');
    const pearl=mat(0xc0c2c1,.74,.14), cobalt=mat(0x2e526f,.55,.25);
    // Keep both longitudinal rail doorways entirely clear.
    box(a,[w,h-.25,.11],pearl,[0,h*.5-.09,-d/2]);
    box(a,[w,.61,.08],cobalt,[0,h*.68,-d/2-.08]);
    box(a,[w,.22,.047],glass,[0,h*.76,-d/2-.135]);
    for(let x=-w/2+.32;x<w/2-.21;x+=.72)box(a,[.025,h-.31,.03],seam,[x,h/2-.09,-d/2-.075]);
    for(const x of [-w/2+.07,w/2-.07]){
      for(const side of [-1,1])box(a,[.13,h-.17,.50],pearl,[x,h/2,side*(d/2-.23)]);
      box(a,[.17,.64,d-.10],cobalt,[x,h-.43,0]);
    }
    // On the open inspection side, keep the high fascia and skinny posts
    // visible without replacing the cutaway with a blank wall.
    box(a,[w,.37,.105],cobalt,[0,h-.21,d/2-.02]);
    for(const x of [-w/2+.2,-w*.18,w*.18,w/2-.2])
      box(a,[.088,h-.40,.10],pearl,[x,h*.46,d/2-.10]);
    for(const x of [-w*.3,w*.26]){
      box(a,[.82,.12,.51],concrete,[x,h+.15,-d*.25]);
      box(a,[.62,.28,.40],zinc,[x,h+.35,-d*.25]);
      for(let j=0;j<4;j++)box(a,[.54,.025,.026],seam,[x,h+.25+j*.051,-d*.25+.212]);
    }
    return a;
  }
  // Generic track-facing hall. The swept train corridor is open at both
  // longitudinal ends. Its near elevation is open as a teaching cutaway.
  function inspectionHall(parent,w,d,h,{lowWing=true}={}) {
    const body=group(parent,'inspection-hall-structure');
    const upper=mat(0x858d97,.78,.16), base=mat(0xd0ceca,.9,.03);
    const dark=mat(0x454d59,.76,.14), truss=mat(0xbcc2c6,.68,.2);
    const header=h*.82, depth=d*.5;
    box(body,[w,.17,.55],base,[0,.085,-depth+.23]);
    box(body,[w,h*.52,.09],base,[0,h*.26,-depth]);
    box(body,[w,h*.27,.10],upper,[0,h*.865,-depth]);
    box(body,[w-.34,h*.15,.07],glass,[0,h*.61,-depth-.027]);
    for(let i=0;i<7;i++) {
      const x=(i/6-.5)*(w-.2);
      box(body,[.047,h*.16,.035],truss,[x,h*.61,-depth-.07]);
    }
    for(const f of [-.48,-.31,-.15,0,.15,.31,.48]){
      const x=w*f;
      const frame=group(body,'transverse-roof-frame',[x,0,0]);
      for(const sign of [-1,1])box(frame,[.12,header,.15],truss,[0,header/2,sign*(depth-.17)]);
      box(frame,[.1,.13,d-.19],truss,[0,header,0]);
      for(const s of [-1,1])box(frame,[.07,.10,d*.52],truss,[0,h*.925,s*d*.245],[s*.22,0,0]);
    }
    for(const s of [-1,1]){
      const x=s*(w*.5-.045);
      const entrance=group(body,'open-track-portal',[x,0,0]);
      box(entrance,[.15,h-header,d],upper,[0,(h+header)/2,0]);
      box(entrance,[.17,.12,d-.24],dark,[0,header+.04,0]);
      const halfClear=d*.32, pier=d*.5-halfClear;
      for(const zSign of [-1,1]){
        box(entrance,[.14,header-.08,pier],base,[0,header/2,zSign*(halfClear+pier/2)]);
        box(entrance,[.18,header-.1,.10],amber,[s*.035,header/2,zSign*halfClear]).name='portal-jamb';
        box(entrance,[w*.14,.084,pier],concrete,[s*w*.07,.045,zSign*(halfClear+pier/2)]).name='split-approach-apron';
      }
    }
    const canopy=group(parent,'removable-inspection-hall-roof');
    roof(canopy,w+.38,d+.24,h+.05,{pitch:.18,spacing:w/9});
    // A narrow raised ridge monitor stays readable from the overview.
    box(canopy,[w*.69,.21,d*.20],dark,[0,h+d*.046+.18,0]);
    box(canopy,[w*.71,.075,d*.235],zinc,[0,h+d*.046+.30,0]);
    if(lowWing){
      // Smaller side volume, out of the moving envelope.
      const wing=group(body,'lower-clad-service-wing',[w*.11,0,-depth-.31]);
      box(wing,[w*.57,h*.44,.58],base,[0,h*.22,0]);
      box(wing,[w*.61,.074,.72],upper,[0,h*.45,0]);
      box(wing,[w*.37,.23,.03],glass,[0,h*.34,-.308]);
    }
    return canopy;
  }
  // A section through a fictional through-shed. Both ends and the rail
  // supports share the same transverse datum as the adjoining track.
  function serviceHall(parent,w,d,h,roads,{detailPit=true}={}) {
    const body=group(parent,'inspection-hall-structure');
    const canopy=group(parent,'removable-inspection-hall-roof');
    const clad=mat(0xc7c9c7,.64,.17), beam=mat(0xc6cbce,.76,.08);
    const recess=mat(0x383c41,.92,0), lamp=mat(0xfff1d2,.36,.02);
    const edge=d/2, header=h*.78, width=1.25;
    box(body,[w,h*.55,.12],clad,[0,h*.275,-edge]);
    box(body,[w,h*.24,.12],clad,[0,h*.88,-edge]);
    box(body,[w,h*.22,.065],glass,[0,h*.65,-edge-.04]);
    box(canopy,[w,h*.55,.12],clad,[0,h*.275,edge]);
    box(canopy,[w,h*.24,.12],clad,[0,h*.88,edge]);
    box(canopy,[w,h*.22,.065],glass,[0,h*.65,edge+.04]);
    for(let i=0;i<7;i++){
      const x=(i/6-.5)*(w-.34), sk=group(body,'transverse-roof-frame',[x,0,0]);
      for(const side of [-1,1]){
        box(sk,[.12,header,.18],beam,[0,header/2,side*(edge-.17)]);
        box(canopy,[.062,h*.22,.09],zinc,[x,h*.65,side*(edge+.05)]);
      }
      box(sk,[.10,.16,d-.22],beam,[0,header,0]);
      for(const z of roads)for(const off of [-.94,.94]) {
        box(sk,[w/7-.20,.055,.075],recess,[0,header-.12,z+off]);
        box(sk,[w/7-.28,.026,.05],lamp,[0,header-.16,z+off]);
      }
    }
    const slabs=[-edge,...roads.flatMap(z=>[z-width/2,z+width/2]),edge];
    for(let i=0;i<slabs.length;i+=2) {
      const [a,b]=slabs.slice(i,i+2);
      box(body,[w,.55,b-a],concrete,[0,-.17,(a+b)/2]).name='hall-side-platform';
    }
    if(detailPit)for(const z of roads) {
      const pit=group(body,'hall-inspection-pit',[0,0,z]);
      box(pit,[w-2,.11,width],recess,[0,-.62,0]).name='hall-pit-floor';
      for(const side of [-1,1]) {
        box(pit,[w-2,.66,.18],concrete,[0,-.30,side*width/2]).name='hall-pit-wall';
        box(pit,[w-2,.07,.16],zinc,[0,.077,side*.58]).name='hall-rail-bearing';
        box(body,[w-2,.011,.045],amber,[0,.112,z+side*(width/2+.18)]);
      }
      for(const x of [-w/2+.5,w/2-.5])box(pit,[1,.55,width],concrete,[x,-.17,0]);
    }
    for(const side of [-1,1]){
      const entrance=group(body,'open-track-portal',[side*(w/2-.06),0,0]);
      box(entrance,[.16,h-header,d],clad,[0,(h+header)/2,0]);
      box(entrance,[.20,.13,d],seam,[0,header+.03,0]);
      const halfPortal=roads.length===1?1.42:1.21;
      const posts=[-edge,...roads.flatMap(z=>[z-halfPortal,z+halfPortal]),edge];
      for(let i=0;i<posts.length;i+=2) {
        const [a,b]=posts.slice(i,i+2);
        box(entrance,[.19,header,b-a],clad,[0,header/2,(a+b)/2]).name='portal-jamb';
      }
      for(const z of roads) {
        box(entrance,[.24,.18,halfPortal*2+.032],zinc,[0,header-.05,z]);
        for(const off of [-halfPortal,halfPortal])
          box(entrance,[.25,header-.13,.078],seam,[0,(header-.13)/2,z+off]);
        box(entrance,[.262,.13,.15],amber,[0,.25,z+halfPortal+.12]);
      }
    }
    roof(canopy,w+.28,d+.28,h+.065,{pitch:.083,spacing:w/11});
    const wing=group(body,'lower-clad-service-wing',[w*.12,0,-edge-.57]);
    box(wing,[w*.56,h*.31,1.12],clad,[0,h*.155,0]);
    box(wing,[w*.57,.088,1.21],zinc,[0,h*.32,0]);
    return canopy;
  }
  function yardFrontage(parent,w,d,h) {
    const upper=mat(0x7d8792,.78,.17), base=mat(0xc8c5be,.9,.02);
    box(parent,[w,h,d],base,[0,h*.5,0]);
    box(parent,[w,.95,.05],upper,[0,h-.56,d*.5+.022]);
    box(parent,[w-.52,.23,.035],glass,[0,h-.84,d*.5+.053]);
    for(let i=0;i<10;i++) {
      const x=(i/9-.5)*(w-.58);
      box(parent,[.047,.25,.04],zinc,[x,h-.84,d*.5+.071]);
    }
    roof(parent,w+.23,d+.17,h+.05,{pitch:.16,spacing:2.1});
    const highBay=group(parent,'stepped-high-bay',[-w*.22,h,-.04]);
    box(highBay,[w*.47,.54,d*.84],upper,[0,.28,0]);
    roof(highBay,w*.49,d*.89,.61,{pitch:.13,spacing:2.1});
    for(const x of [-w*.29,w*.35]){
      box(parent,[.67,1.17,.07],seam,[x,.65,d*.5+.024]);
      box(parent,[.59,.13,.03],glass,[x,.86,d*.5+.079]);
      box(parent,[.84,.065,.37],concrete,[x,.027,d*.5+.19]);
    }
  }
  return {road,roof,shop,lighting,yardMast,inspectionExterior,inspectionHall,serviceHall,yardFrontage,asphalt,paint,amber,concrete,gravel,zinc,seam,glass};
}
