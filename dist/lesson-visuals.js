// Small comparative figures for the guided lessons. Each pair illustrates a
// relationship in the lesson independently of the live model and quiz.
const navy='#1a3558', blue='#2258ca', pale='#e1ecff', amber='#a64710', gold='#ffead2',
      steel='#627996', light='#edf2f8', edge='#b5c4d7', white='#fff', violet='#7044ad';
const group=(x,y,body,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${body}</g>`;
const p=(d,c=navy,w=2,f='none',dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
const box=(x,y,w,h,fill=light,stroke=steel,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" rx="${r}"/>`;
const dot=(x,y,r,fill=white,c=navy,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const text=(x,y,s,c=navy,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}">${s}</text>`;
function arrow(x,y,X,Y,c=blue,dashed=false){
  return p(`M${x} ${y}L${X} ${Y}`,c,2.5,'none',dashed?'5 5':'')+
    group(X,Y,p('M-7 -4 0 0 -7 4Z',c,1,c),Math.atan2(Y-y,X-x)*180/Math.PI);
}
const node=(x,y,w,title,c=navy,f=white)=>box(x-w/2,y-14,w,28,f,c,6)+text(x,y+4.5,title,c);
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const cross=(x,y)=>group(x,y,dot(0,0,10,gold,amber)+p('M-4 -4 4 4m0 -8-8 8',amber,2.5));
const radio=(x,y,c=blue)=>group(x,y,p('M0 0V23M-7 23H7',navy)+dot(0,0,2,c,c)+
  p('M-5 -5Q-10 0 -5 5M5 -5Q10 0 5 5M-10 -10Q-19 0 -10 10M10 -10Q19 0 10 10',c));
const display=(x,y)=>group(x,y,box(0,0,49,27,navy,navy)+p('M6 7h21m7 0h8M6 13h21m7 0h8M6 19h21m7 0h8',white,1.8));
const speaker=(x,y)=>group(x,y,p('M0 -6H7L19 -15V15L7 6H0Z',navy,2,pale)+p('M25 -6Q31 0 25 6M30 -12Q42 0 30 12',amber,2.5));
function car(x,y,w=86){
  return group(x,y,p(`M0 29V5Q0 0 5 0H${w-14}Q${w-6} 0 ${w-4} 8L${w} 21V29Z`,navy,1.6,white)+
    p(`M0 22H${w-1}`,blue,3)+box(6,5,11,23,pale,navy,1)+p('M11.5 6V28',steel,1)+
    times(Math.floor((w-36)/12),i=>box(22+12*i,6,8,8,navy,navy,1))+
    p(`M${w-13} 5h6l4 10h-10Z`,navy,1,navy)+dot(13,33,4,steel)+dot(w-14,33,4,steel));
}
const rail=(x,y)=>group(x,y,p('M-10 0Q-12 0-12 3V8L-4 11V30L-18 34V39H18V34L4 30V11L12 8V3Q12 0 10 0Z',navy,1.6,'#cfdae9'));
const wheel=(x,y,a=0)=>group(x,y,dot(0,0,18,white)+dot(0,0,13,light,edge)+p('M0 -17V-5',blue,4)+dot(0,0,4,pale),a);
// Use the same 18-unit rolling radius as wheel(). A clockwise sweep makes
// the difference visible even where the marker has passed the bottom.
function wheelSweep(x,y,angle){
  const r=11, X=r*Math.sin(angle), Y=-r*Math.cos(angle);
  return group(x,y,p(`M0 -${r}A${r} ${r} 0 ${angle>Math.PI?1:0} 1 ${X} ${Y}`,amber,2.4)+
    group(X,Y,p('M-4 -3 1 0 -4 3Z',amber,1,amber),angle*180/Math.PI));
}
const line=(y=111)=>p('M15 '+y+'H305',steel,2);
const fan=(x,y)=>group(x,y,dot(0,0,19,white)+times(5,i=>group(0,0,p('M0 0Q-10 -9 -4 -15L4 -14Q-1 -7 3 0Z',blue,1,pale),i*72))+dot(0,0,4,navy));
const signal=(x,y)=>group(x,y,box(-7,-21,14,24,navy,navy,6)+dot(0,-14,3,gold,amber,1)+dot(0,-4,3,edge,edge,1)+p('M0 3V14',navy,3));
const pair=(a,b,first,second,draw)=>({choices:[a,b],notes:[first,second],draw});
const diagrams={
  'station-context':pair('Display path','Sound path',
    'Trace the information to the screen. The arrow marks the direction of delivery.',
    'Trace the audio through the amplifier to the loudspeaker.',
    audio=>text(62,23,'Equipment room')+text(255,23,'Platform')+
    p('M180 10V136',edge,1.5,'none','4 4')+
    node(58,55,92,'Player',audio?steel:blue,audio?white:pale)+arrow(105,55,228,55,audio?edge:blue)+display(231,42)+
    node(58,111,92,'Audio',audio?amber:steel,audio?gold:white)+arrow(105,111,130,111,audio?amber:edge)+
    node(153,111,42,'Amp',audio?amber:steel)+arrow(175,111,230,111,audio?amber:edge)+speaker(236,111)),
  'accessible-journey':pair('Gap open','Plate in place',
    'Follow the path from the lift to the platform edge. Where does it stop?',
    'The plate spans this illustrative gap. Check the next interface inside the vehicle.',
    aid=>box(14,20,62,108,white,steel,1)+box(21,31,48,52,pale,blue,2)+p('M45 31V82',blue)+
      text(46,17,'Lift')+arrow(45,119,45,91)+box(76,82,112,43,light,steel,0)+box(229,82,77,43,pale,navy,0)+
      p('M229 82V24H306V82',navy,2,white)+text(267,44,'Train')+text(130,109,'Platform')+
      arrow(49,68,aid?279:177,68)+
      (aid?box(179,77,59,6,gold,amber,1)+text(209,48,'Plate',amber)+p('M209 52v21',amber,1):
        text(209,48,'Gap',amber)+p('M193 81V66H224V81',amber,2))),
  'platform-zones':pair('Open edge','With barrier',
    'In this section the shaded area represents one trainway sensing zone.',
    'Locate the narrow space between platform doors and the vehicle side.',
    barrier=>box(10,85,109,39,light,steel,1)+text(64,109,'Platform')+box(119,124,192,10,light,edge,0)+
      p('M173 119h27m-13 0v-9m-9 0h18M254 119h27m-13 0v-9m-9 0h18',navy,4)+
      (barrier?box(109,31,10,54,white,blue,1)+box(121,34,37,50,gold,amber,0)+
        box(160,27,133,63,white,navy,5)+box(172,36,94,24,pale,steel,2)+dot(187,100,10,steel)+dot(267,100,10,steel)+
        text(224,80,'Train')+text(139,17,'Interspace',amber)+p('M139 20V45',amber)+text(54,45,'Barrier',blue)+p('M80 42H107',blue):
        p('M119 84H296V105H119Z',blue,1.5,pale,'5 4')+text(207,61,'Trainway zone',blue)+p('M207 66V95',blue)+text(75,62,'Edge')+p('M95 59H119V80',navy,1))),
  'station-announcements':pair('Audio signal','Supply',
    'Compare the low-level audio with the electrical signal driving the speaker.',
    'An amplifier also needs electrical power. Follow the separate supply connection.',
    supply=>node(52,78,82,'Channel')+arrow(96,78,141,78,supply?edge:blue)+
      p('M145 50V106L201 78Z',navy,2,pale)+text(164,82,'Amp')+
      p('M202 78h9l5 -13 7 26 8 -26 7 13h11',supply?edge:blue,2)+speaker(251,78)+
      node(170,20,78,'Power',amber,supply?gold:white)+arrow(170,35,170,59,supply?amber:edge)+text(268,118,'Speaker')),
  'depot-journey':pair('Maintenance','Stabling',
    'Follow the selected route from the shared throat into the hall.',
    'The same arrival can lead to a different road. This is a route sketch.',
    stable=>box(213,30,95,40,light,edge,3)+text(260,22,'Hall')+text(256,92,'Stabling')+
      p('M13 50H300M101 50C141 50 148 111 205 111H300',steel,9)+
      p('M13 50H300M101 50C141 50 148 111 205 111H300',white,6)+
      p(stable?'M14 50H101C141 50 148 111 205 111H271':'M14 50H271',blue,3.5)+
      arrow(268,stable?111:50,289,stable?111:50)+p('M299 42V58M299 103V119',navy,3)+
      text(51,35,'Reception')+text(100,99,'Throat')+p('M100 82V58',navy,1.3)),
  'track-foundations':pair('Ballasted','Direct fixation',
    'Follow the load from the foot through the sleeper and into the stone bed.',
    'Follow the corresponding load through this baseplate and concrete support.',
    slab=>rail(148,22)+arrow(148,5,148,19)+box(124,61,48,6,gold,amber,0)+
      (slab?box(105,68,86,10,pale,blue,1)+box(89,79,119,27,light,steel,0)+box(23,106,273,24,light,steel,0)+text(248,71,'Plate',blue)+text(149,123,'Slab'):
        box(70,68,159,21,light,steel,2)+text(264,81,'Sleeper')+
        times(2,j=>times(13,i=>group(17+i*22+7*j,98+j*16,p('M0 -7 8 -4 10 4 -1 8 -9 3 -7 -5Z',steel,1.1,i%2?light:white),i*19))))+
      text(202,36,'Rail')+text(91,51,'Pad',amber)+p('M107 48 129 60',amber,1)+
      arrow(143,71,114,102,blue)+arrow(153,71,182,102,blue)),
  'rail-seat':pair('Clip and toe','Pad and foot',
    'Locate the contact between the clip toe and the insulating piece over the foot.',
    'Look below the rail foot. Changing the pad also changes the seat geometry.',
    lower=>box(25,105,268,23,light,steel,0)+text(159,121,'Sleeper')+
      group(152,17,'<g transform="scale(2)">'+rail(0,0)+'</g>')+
      box(107,95,90,9,lower?gold:white,amber,1)+p('M84 105V82Q84 56 108 64L127 76',lower?steel:blue,8)+
      p('M117 80L137 74',amber,7)+text(62,41,'Clip toe',blue)+p('M82 45 118 70',blue,1)+
      text(58,19,'Insulator',amber)+p('M94 15H108L132 72',amber,1)+
      text(245,69,'Rail foot')+p('M212 66 179 87',navy,1)+text(251,101,'Pad',amber)+p('M230 98H201',amber,1)),
  'point-proof':pair('Drive rods','Detector rods',
    'Two drive rods transmit movement from the machine to the blades.',
    'Two separate rods follow blade position back to the machine. Inspect locking separately.',
    detect=>text(91,18,'Blade pair')+p('M13 33H184M13 84H184',steel,6)+
      p('M14 46H175M14 71H175',navy,4)+box(197,92,108,40,light,navy,6)+text(252,116,'Machine')+
      p('M36 46V101H196M82 71V110H196',detect?edge:blue,3)+
      p('M124 46V119H196M162 71V128H196',detect?amber:edge,3)+
      times(2,i=>dot(36+i*46,46+i*25,4,pale,blue)+dot(124+i*38,46+i*25,4,gold,amber))+
      (detect?arrow(164,119,191,119,amber)+arrow(164,128,191,128,amber):arrow(190,101,165,101)+arrow(190,110,165,110))+
      text(250,55,detect?'Follow':'Move',detect?amber:blue)+text(249,72,'the blades')),
  'four-rail-roles':pair('Linear drive','Rotary drive',
    'The reaction plate sits between the running rails. Compare the separate collector contacts.',
    'Track the two supply conductors while changing motor type in this example.',
    rotary=>rail(66,90)+rail(207,90)+wheel(66,72)+wheel(207,72)+p('M66 72H207',navy,7)+
      (rotary?box(92,51,87,25,pale,blue)+text(135,68,'Motor',blue):
        box(94,79,85,20,pale,blue)+text(136,94,'Primary',blue)+box(93,106,87,9,gold,amber,0)+text(137,136,'Reaction plate',amber))+
      p('M196 40H237M216 40V53L253 62M233 40V95L253 109',navy)+
      times(2,i=>box(259,54+i*47,30,16,pale,blue,1)+box(251,55+i*47,8,14,gold,amber,1))+
      text(98,29,'Running wheels')+text(251,26,'DC shoes',amber)+text(303,66,'+',blue)+text(303,113,'−',blue)),
  'turnout-wheels':pair('Guidance','Support',
    'Inspect the back of the left flange. The guide lies inside the running rail.',
    'On the crossing side, follow support as it transfers between wing and nose.',
    support=>text(64,23,'Guide side')+text(248,23,'Crossing side')+
      p('M52 64H262',navy,9)+p('M23 40H71V102H60V87H23ZM292 40H244V102H255V87H292Z',navy,2,light)+
      p('M29 88H57V103H29ZM259 88H287V103H259Z',navy,2,steel)+
      box(74,86,15,25,support?white:gold,amber,1)+
      (support?arrow(273,59,273,85)+text(244,129,'Wing or nose',blue):
        arrow(115,91,76,91,amber)+text(82,130,'Check rail',amber))+
      text(157,51,'Axle')),
  'wheel-rail-response':pair('Rolling','Slide',
    'The wheel turns about 286° clockwise. Compare the starting and ending rim marks.',
    'The centre moves just as far while the wheel turns only about 100° clockwise.',
    (slide,angle=(slide?0.35:1)*90/18)=>line(100)+wheel(112,82)+wheel(202,82,angle*180/Math.PI)+
      wheelSweep(202,82,angle)+text(262,87,'≈ '+Math.round(angle*180/Math.PI)+'°',amber)+
      arrow(112,45,202,45)+text(157,30,'Centre travel')+text(112,124,'Start')+text(202,124,'End')+
      times(9,i=>p('M'+(37+i*30)+' 103v6',steel,1.5))),
  'infrastructure-follow-up':pair('Drain','Bearing',
    'Follow the drain beneath the deck. What observation belongs in this record?',
    'Locate the small bearing between superstructure and pier. Identify the record for this part.',
    bearing=>box(23,35,271,15,light,navy,1)+box(103,63,69,18,light,steel,1)+box(121,81,31,53,light,steel,0)+
      box(115,51,45,11,bearing?gold:white,bearing?amber:steel,0)+p('M53 35V79Q53 88 64 88H81V121',bearing?steel:blue,8)+
      text(48,21,'Drain',blue)+text(245,92,'Bearing',amber)+p('M209 90 159 57',amber,1.5)+
      (bearing?arrow(185,56,164,56,amber):arrow(81,121,81,139))),
  'energy-journey':pair('Fourth rail','Third rail',
    'Follow the current through a supply shoe and a separate return shoe in this DC example.',
    'Follow the return from the train into the running rails. The arrows show conventional current.',
    third=>box(13,34,81,84,white,navy)+text(53,81,'Rectifier')+text(81,53,'+',blue)+text(81,109,'−',amber)+
      p('M94 48H263V61',blue,3)+arrow(151,48,192,48)+text(177,30,'Supply rail',blue)+
      box(222,62,83,26,pale,blue,4)+text(263,80,'DC link')+
      p('M263 89V103H94',amber,3)+arrow(190,103,149,103,amber)+
      (third?dot(263,96,7,white,navy,2):p('M251 99H275',amber,4))+
      p('M251 53H275',blue,4)+text(172,127,third?'Running rails':'Return rail',amber)),
  'linear-motor':pair('Field','Force pair',
    'Compare the travelling field with the fixed plate across the air gap.',
    'Compare the longitudinal forces on the vehicle and the fixed reaction plate during propulsion.',
    force=>box(54,40,184,30,light,navy)+times(7,i=>box(64+i*24,46,18,19,gold,amber,6))+
      box(54,91,184,12,pale,blue,1)+text(67,26,'Primary')+text(72,129,'Fixed plate')+
      text(271,84,'Air gap')+p('M234 72v17m-4 -17h8m-8 17h8',navy,1)+
      (force?arrow(126,22,222,22)+arrow(222,125,126,125,amber):
        arrow(126,22,222,22)+times(3,i=>group(85+54*i,69,p('M-13 0V19Q0 32 13 19V0',blue,2,'none','4 3'))))),
  'braking-destinations':pair('Train load','Resistor',
    'Power flows through the connected DC section to the train drawing traction power.',
    'In this case the wayside resistor converts electrical energy into heat.',
    heat=>car(17,42)+text(61,30,'Braking')+p('M59 82V115H258V84',blue,2.8)+arrow(114,115,198,115)+
      text(159,137,'DC section')+(heat?box(222,62,72,23,gold,amber)+p('M226 74h8l6 -8 8 14 8 -14 8 14 8 -14 6 8h12',amber)+
        times(3,i=>group(241+i*16,56,p('M0 0C7 -7 -6 -10 1 -18',amber)))+text(256,24,'Heat',amber)+arrow(258,109,258,87):
        car(214,42)+arrow(258,109,258,82)+text(257,30,'Motoring'))),
  'onboard-services':pair('Power','Feedback',
    'Follow the supply to the door controller and the separate lighting branch.',
    'Follow the closure indication from the door contact towards the controller.',
    feedback=>node(58,76,96,'Auxiliary')+node(188,36,91,'Lighting')+node(187,112,95,'Controller')+
      p('M107 76H122V36H135M122 76V112H135',feedback?edge:blue)+arrow(127,36,140,36,feedback?edge:blue)+arrow(127,112,137,112,feedback?edge:blue)+
      box(255,37,44,57,pale,navy,2)+p('M277 37V94',navy)+text(277,25,'Door')+dot(277,93,4,gold,amber)+
      p('M277 98V112H239',feedback?amber:edge,2,'none','4 4')+arrow(259,112,238,112,feedback?amber:edge,true)),
  'electrification-chain':pair('Overhead AC','Overhead DC',
    'Trace supply to the onboard transformer. A line converter feeds the DC link.',
    'The wayside rectifier feeds the wire in this example. The train receives DC at the collector.',
    dc=>p('M115 10V137',edge,1.5,'none','5 4')+text(59,21,'Wayside')+text(217,21,'On train')+
      node(57,61,92,dc?'Rectifier':'AC feed',blue,pale)+p('M104 61H127V38H303',blue)+
      p('M164 39H191M177 39 161 51 177 63H166M177 63H188M177 63V69',navy)+text(252,56,dc?'DC wire':'AC wire',blue)+
      (dc?p('M177 63V90H224',blue)+arrow(199,90,222,90)+node(265,90,74,'DC link',blue,pale):
        node(174,83,104,'Transformer')+arrow(174,98,174,109)+node(176,125,96,'Converter')+
        arrow(226,125,237,125)+node(271,125,65,'DC link',blue,pale))),
  'control-responsibilities':pair('Service target','Protection limit',
    'Trace the service objective to driving, then the driving request to the vehicle.',
    'Trace the supervised limit and the separate protection path to the vehicle.',
    protect=>node(53,37,78,'ATS')+node(162,37,78,'ATO')+node(269,37,82,'Vehicle')+
      node(162,114,78,'ATP',amber,protect?gold:white)+
      arrow(94,37,121,37,protect?edge:blue)+arrow(203,37,226,37,protect?edge:blue)+
      arrow(162,98,162,54,protect?amber:edge)+p('M202 114H269V60',protect?amber:edge)+arrow(269,78,269,54,protect?amber:edge)+
      text(198,79,'Limit',amber)+text(53,72,'Target',blue)+text(267,134,'Intervention',amber)),
  'cbtc-layers':pair('Report','Movement limit',
    'Position travels from train to wayside. A separate input describes route conditions.',
    'Follow the movement information back to the train for onboard supervision.',
    back=>car(12,65)+p('M10 103H107',navy)+radio(75,39)+radio(236,39)+
      (back?arrow(215,39,94,39,amber,true):arrow(95,39,215,39,blue,true))+
      text(156,24,back?'Limit':'Position',back?amber:blue)+node(246,85,110,'Wayside')+
      node(108,125,99,'Route input')+p('M159 125H246V108',steel)+arrow(246,121,246,101,steel)),
  'detect-reference':pair('Section count','Location reference',
    'Two axle detectors delimit a section. Compare entry and exit events in the model.',
    'The balise exchanges information at a known location. Look for the onboard antenna.',
    balise=>p('M13 87H307',navy,3)+car(110,49,108)+
      (balise?box(150,79,30,4,pale,blue,0)+box(150,97,30,9,gold,amber,2)+
        arrow(165,97,165,85,amber)+text(164,129,'Balise',amber)+text(221,25,'Train antenna')+p('M213 30 231 38V82H182',navy,1.2):
        times(2,i=>box(48+i*215,82,10,13,pale,blue,2))+
        p('M53 71V29H268V71',blue,1.8)+text(161,21,'Section',blue)+text(53,115,'Entry')+text(267,115,'Exit'))),
  'odometry-error':pair('Bias +10%','Bias −10%',
    'The wheel estimate reaches 110 m. Compare its end mark with the 100 m reference.',
    'The estimate now reaches 90 m against the same 100 m reference. The bias is imposed.',
    negative=>p('M260 38V118',steel,1.4,'none','4 3')+text(20,31,'Reference',navy,'start')+text(260,31,'100 m')+
      box(20,38,240,16,light,steel,2)+text(20,84,'Wheel estimate',blue,'start')+
      box(20,91,negative?216:264,16,pale,blue,2)+text(negative?236:284,128,negative?'90 m':'110 m',blue)),
  'seltrac-generations':pair('Inductive loop','Radio',
    'Look for the onboard pickup and the loop in the track.',
    'Now locate the onboard radio and the wayside antenna. Compare hosting separately in G9.',
    wireless=>car(34,59,101)+line(97)+
      (wireless?radio(100,34)+radio(237,34)+p('M237 57V97',navy,4)+p('M118 34H219',blue,2.5,'none','4 4')+
        text(237,121,'Wayside')+text(72,121,'Train'):
        box(68,89,35,5,pale,blue,0)+
        p('M25 111Q84 96 151 111T295 111Q309 120 295 126Q218 111 151 126T25 126Q10 118 25 111Z',blue,2.5)+
        text(72,37,'Pickup')+p('M102 33H148V91H105',navy,1.2)+text(237,77,'Loop',blue)+p('M237 82V107',blue,1))),
  'etcs-supervision':pair('Level 1','Level 2',
    'In this example the lineside electronic unit selects a telegram. The train reads it at the balise.',
    'Here the Radio Block Centre supplies information by radio. Locate the balise still used as a reference.',
    level2=>car(199,45,102)+p('M164 85H311',navy,3)+box(235,96,29,8,gold,amber,1)+arrow(249,95,249,83,amber)+text(248,128,'Balise',amber)+
      (level2?box(13,15,123,57,white,navy)+text(74,39,'Radio Block')+text(74,57,'Centre')+p('M136 37H158V24',blue)+
        arrow(158,24,235,24,blue,true)+radio(250,22)+text(167,59,'Radio',blue):
        signal(42,45)+p('M42 59V87',steel)+node(66,101,101,'Lineside unit')+arrow(119,101,230,101))),
  'communications-roles':pair('Station rack','On board',
    'Trace the fibre from the panel to the optical module in the switch.',
    'Compare the connection between vehicle sections with a branch to one display.',
    onboard=>onboard?car(15,66,133)+car(171,66,133)+line(104)+
      p('M37 58H282M245 58V36',blue,3)+dot(245,58,4,white,blue)+display(220,9)+
      text(86,38,'Backbone',blue)+text(244,130,'Local display'):
      box(31,12,252,124,light,steel,3)+times(4,i=>dot(41+232*(i%2),23+Math.floor(i/2)*102,2,white,steel,1))+
      box(55,24,196,28,white,navy,1)+text(111,43,'Fibre panel')+times(5,i=>box(165+i*15,33,8,9,pale,blue,1))+
      box(55,95,196,28,white,navy,1)+text(97,114,'Switch')+box(181,91,40,24,pale,blue,2)+
      p('M199 43C254 54 256 78 201 90',blue,3)+text(128,79,'Optical module',blue)+p('M181 76 197 90',blue,1)),
  'supervisory-boundaries':pair('Summary','Selected request',
    'Trace the reported state from the field through local control to the display.',
    'Trace a request to the local controller. Compare this with the feedback path.',
    request=>display(29,45)+text(53,98,'SCADA')+node(160,59,86,'Local BAS')+fan(266,59)+
      arrow(244,58,205,58,request?edge:blue)+arrow(115,58,82,58,request?edge:blue)+
      p('M53 44V25H160V35',request?amber:edge,2,'none','5 4')+arrow(160,29,160,42,request?amber:edge)+
      text(111,17,'Request',request?amber:steel)+text(266,98,'Plant')+text(161,122,'Feedback',blue)+
      p('M161 106V92H100V65',blue,1)),
  'fire-functions':pair('Alarm path','Water path',
    'Trace the detector signal to the panel and notification equipment.',
    'In this conventional example, locate the water connection and the thermal element at the head.',
    water=>box(21,22,59,10,white,navy,1)+p('M26 33L37 44H63L74 33Z',navy,1.5,light)+
      text(52,65,'Detector')+arrow(82,29,125,29,water?edge:blue)+node(160,29,66,'Panel')+
      arrow(196,29,238,29,water?edge:blue)+speaker(244,29)+
      p('M21 91H258V102',water?blue:steel,7)+text(73,118,'Water supply',water?blue:steel)+
      p('M246 102H270L261 122H255ZM244 123H272',navy,2)+p('M258 104V118',amber,4)+
      text(159,136,'Thermal element',amber)+p('M220 131 255 114',amber,1.4)),
  'ventilation-objectives':pair('Equipment','Air path',
    'Locate the fan and the damper in the shaft.',
    'Follow one illustrative path from tunnel to shaft. Air quantity is not calculated.',
    flow=>p('M11 84H186V13M11 131H307M253 13V84H307',navy,3)+fan(219,37)+
      p('M195 71L213 59M225 71L243 59',amber,4)+text(110,38,'Fan')+p('M131 34H196',navy,1)+
      text(110,68,'Damper',amber)+p('M144 64H191',amber,1)+text(61,114,'Tunnel')+
      (flow?arrow(101,109,172,109)+arrow(219,109,219,78)+arrow(219,32,219,8):
        text(285,34,'Shaft'))),
  'platform-feedback':pair('Closed contact','Bolt seated',
    'The door leaves have met. Locate the bolt above the keeper.',
    'Look at the mechanical engagement. Compare the timing of the returned indication in the lesson.',
    locked=>box(58,53,56,75,white,navy,2)+box(115,53,56,75,white,navy,2)+
      times(2,i=>box(65+i*57,65,42,34,pale,steel,3))+
      box(103,46,23,13,gold,amber,2)+box(110,locked?24:11,9,33,locked?amber:white,amber,1)+
      text(177,26,'Bolt',amber)+p('M158 22 120 '+(locked?31:20),amber,1.3)+
      text(236,57,'Keeper')+p('M203 54 129 52',navy,1.3)+
      p('M171 112H194V94H205',blue,2)+dot(194,112,3,pale,blue)+text(247,99,'Contact',blue)),
  'depot-energy':pair('Movement','Energy',
    'Identify the approach road and its movement boundary.',
    'Identify a separate energy interface on the vehicle. The highlighted areas are conceptual.',
    energy=>box(133,27,170,93,light,edge,3)+car(164,58,110)+line(96)+signal(96,76)+
      (energy?p('M144 38H290V105H144Z',amber,2,'none','5 4')+box(193,50,44,8,gold,amber,1)+
        text(216,21,'Vehicle equipment',amber)+p('M216 24V47',amber,1.3):
        arrow(23,72,76,72)+p('M119 29V123',blue,2,'none','5 4')+
        text(72,20,'Road boundary',blue))+
      text(214,137,'Work area')),
  'depot-water':pair('Fixed plant','Moving gantry',
    'The train moves relative to the brush supports.',
    'Track the travelling brush supports relative to the stationary doorway.',
    mobile=>car(57,58,205)+line(96)+
      box(111,39,22,72,pale,blue,3)+box(106,36,32,10,white,navy,2)+
      times(7,i=>p('M104 '+(51+i*8)+'h36',blue,2.5))+
      (mobile?arrow(112,25,199,25)+text(259,29,'Gantry',blue)+text(161,133,'Stationary train'):
        arrow(190,44,270,44)+text(230,29,'Train',blue)+text(123,133,'Fixed support'))),
  'shared-dependencies':pair('Information','Supply',
    'Trace A to both applications. Then find the second input to the station application.',
    'Follow the supply branches into both applications. The data routes are hidden.',
    power=>node(239,40,128,'Station')+node(239,111,128,'Power SCADA')+
      (power?node(70,75,109,'Supply',amber,gold)+p('M125 75H145V40H169M145 75V111H169',amber)+
        dot(145,75,4,amber,amber)+arrow(146,40,172,40,amber)+arrow(146,111,172,111,amber):
        node(62,40,88,'Path B',violet)+node(62,111,88,'Path A',blue)+
        arrow(109,40,172,40,violet)+arrow(109,111,172,111)+dot(136,111,3,pale,blue)+
        p('M136 111V64H215',blue)+arrow(215,64,215,56))),
  'configuration-evidence':pair('Earlier test','Revised item',
    'Compare the message transition with the reference event in version A.',
    'The same value can arrive later. The time axis is illustrative.',
    revised=>text(21,23,'Reference event',navy,'start')+p('M151 12V122',steel,1.5,'none','4 4')+
      text(49,61,'A')+text(49,99,'B')+
      p('M75 63H182V41H291',blue,3)+
      (revised?p('M75 103H246V81H291',amber,3)+p('M182 73V92M246 73V92M182 76H246',amber,1.5):
        text(207,101,'Timing to review',steel))+
      arrow(74,121,294,121,navy)+text(171,139,'Time')),
};

// Native grouped radio inputs keep the figure operable with an arrow key,
// including in the process and interface lesson hosts. It is a sketch, so
// switching it never changes the learner's selected case, answer or progress.
export function lessonVisual(lesson){
  const id=lesson?.id;
  if(!Object.hasOwn(diagrams,id))return '';
  const d=diagrams[id];
  return `<figure class="lesson-visual" data-lesson-sketch="${id}">
    <fieldset><legend>Compare the sketches</legend>
      <div class="lv-choices">${d.choices.map((label,i)=>`<label><input type="radio" name="lv-${id}" aria-describedby="lv-${id}-note-${i}" value="${i}" ${!i?'checked':''}><span>${label}</span></label>`).join('')}</div>
      ${d.choices.map((label,i)=>`<div class="lv-view lv-view-${i}">
        <svg viewBox="0 0 320 146" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round">${d.draw(i===1)}</svg>
        <div class="lv-caption" id="lv-${id}-note-${i}">${d.notes[i]}</div></div>`).join('')}
    </fieldset></figure>`;
}
