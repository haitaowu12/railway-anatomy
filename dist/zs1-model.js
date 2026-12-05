// ABB UniGear ZS1 CSA Rev A, pp. 9–11: single-level compartment layout.
// Original exhibit geometry; not a rating, wiring or operating model.
export function buildZs1Section(parent,api,E){
  const {M,mat,part,group,box,cylinder,shell,explode}=api;
  const g=part(parent,'ac-switchgear');
  g.name='zs1-section-cabinet';g.userData.explorationAssembly='ac-switchgear';
  const paint=mat(0xbac1cb,.56,.30), steel=mat(0x78878f,.42,.47);
  const dark=mat(0x253140,.65,.19), epoxy=mat(0xa8493b,.59,.14);
  const sources=['S-ZS1-ZONES'];
  E.inspect(g,'UniGear ZS1 compartment layout',{sources,description:'Four separate equipment bays beneath the upper duct, following the single-level catalogue section.'});
  const named=(name,label,description)=>E.inspect(group(g,name),label,{sources,description});
  box(g,[1.44,.13,1.85],steel,[0,.065,0]);
  box(g,[1.44,3.03,.06],paint,[0,1.58,-.89]);
  box(g,[.06,3.03,1.80],paint,[-.69,1.58,0]);
  const side=group(g,'zs1-side-cover');box(side,[.06,3.03,1.80],paint,[.69,1.58,0]);shell(side);
  const front=group(g,'zs1-front-cover');shell(front);
  for(const [y,h] of [[.38,.52],[1.33,1.32],[2.49,.85]]){
    box(front,[1.33,h,.07],paint,[0,y,.90]);
    box(front,[.095,.20,.056],dark,[.48,y,.956]);
    for(const x of [-.62,.62])box(g,[.06,h,.11],steel,[x,y,.81]);
  }
  const lv=named('zs1-lv-zone','D · Low-voltage controls','Auxiliary instruments occupy the upper front bay, apart from the three power compartments.');
  box(lv,[1.24,.055,.76],steel,[0,2.0,.48]);
  box(lv,[1.23,.69,.08],steel,[0,2.38,.09]);
  for(const x of [-.40,-.17,.08])box(lv,[.16,.30,.14],dark,[x,2.45,.23]);
  const duct=named('zs1-top-duct','E · Upper duct envelope','The catalogue section shows an upper exhaust duct above the segregated bays.');
  box(duct,[1.42,.055,1.80],steel,[0,2.96,0]);
  for(const x of [-.68,.68])box(duct,[.055,.20,1.8],paint,[x,3.08,0]);
  box(duct,[1.42,.055,1.80],paint,[0,3.20,0]);
  const bus=named('zs1-busbar-zone','B · Rear upper busbar bay','The main busbars are behind and above the breaker and connect to its upper contacts.');
  box(bus,[1.24,.055,.85],steel,[0,1.66,-.40]);
  box(bus,[1.22,1.23,.07],steel,[0,2.28,.02]);
  for(const [y,z] of [[1.90,-.48],[2.22,-.61],[2.54,-.74]])box(bus,[1.23,.068,.104],epoxy,[0,y,z]);
  const cable=named('zs1-cable-zone','C · Lower cable bay','Outgoing terminations occupy the lower rear bay, separate from the breaker truck.');
  box(cable,[1.24,.055,.80],steel,[0,.56,.45]);
  for(const x of [-.36,0,.36]) {
    cylinder(cable,.048,.68,dark,[x,.48,-.54],null,12);
    cylinder(cable,.077,.28,epoxy,[x,.84,-.54],null,16);
  }
  const bay=named('zs1-breaker-bay','A · Front breaker bay','The front middle bay houses a withdrawable vacuum breaker assembly.');
  for(const x of [-.48,.48])box(bay,[.13,.068,.86],steel,[x,.69,.40]);
  const truck=named('zs1-breaker-truck','Three-pole VD4 breaker envelope','Inspect the breaker envelope separately from its enclosing compartments. This separation is an exploded view, not a switching sequence.');
  box(truck,[1.03,.23,.64],steel,[0,.84,.40]);
  box(truck,[1.00,.45,.16],paint,[0,1.13,.70]);
  box(truck,[.26,.1,.035],dark,[0,1.25,.797]);
  for(const x of [-.35,0,.35]){
    cylinder(truck,.104,.70,epoxy,[x,1.28,.33],null,20);
    for(const y of [1.10,1.49]){
      cylinder(truck,.052,.28,M.steel,[x,y,.10],[Math.PI/2,0,0],12);
      cylinder(bay,.095,.18,epoxy,[x,y,-.15],[Math.PI/2,0,0],16);
    }
  }
  explode(truck,[0,0,.79]);
  return g;
}
