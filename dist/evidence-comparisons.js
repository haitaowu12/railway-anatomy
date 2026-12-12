// All figures and records are invented for comparison. The sources explain
// the physical mechanism, evidence distinction or reported investigation.
export const comparisons={
  traction:{
    title:'Where did the braking energy go?',
    premise:'A train releases 8 kWh at its DC terminals. The two cases change the receiving path. Assume an ideal link with no losses and no grid export.',
    labels:['Train A','Train B','Wayside storage'],
    states:[
      ['Accelerating neighbour',['8 kWh out','8 kWh in','0 kWh in'],'The neighbour takes the entire 8 kWh during the same interval. Its meter supplies evidence for local reuse.'],
      ['Neighbour coasting',['8 kWh out','0 kWh in','8 kWh in'],'A receptive store accepts the energy instead. Later use depends on its losses and discharge. Neither record credits energy to the utility.']
    ],
    ask:'Which meter changes even though the braking train gives the same reading?',
    source:'https://www.jstage.jst.go.jp/article/ieejjia/9/1/9_92/_article',
    cite:'Kobayashi et al. (2020), abstract on transfer to an accelerating train',
    note:'The storage alternative is an invented comparison outside the paper’s example.'
  },
  movement:{
    title:'How far did the train travel after the report?',
    premise:'A wayside desk holds the last position report. Compare two invented traces over the next 5 seconds on a straight line.',
    labels:['Radio sample','Following 5 s','Position at 5 s'],
    states:[
      ['Waiting',['100 m','At rest','100 m'],'With zero speed the position stays at the reported point. The desk alone cannot establish that it remained there.'],
      ['Moving',['100 m','Steady 8 m/s','140 m'],'An independent trace adds 8 m/s × 5 s = 40 m. Both original reports have the same age and value. Neither gives the later position without evidence of motion.']
    ],
    ask:'Can a time stamp alone tell you the distance travelled since the report?',
    source:'https://www.mitsubishielectric.com/traffic/products/operation/',
    cite:'Mitsubishi Electric, Radio Train Control Systems, wayside and onboard equipment',
    note:'The product description identifies the exchange of data. The traces omit acceleration and positioning uncertainty.'
  },
  passenger:{
    title:'Did assistance reach the destination?',
    premise:'A passenger boards with help. The journey log records a message to the receiving station. Compare what is known about arrival.',
    labels:['At departure','Destination desk','At the train'],
    states:[
      ['Message only',['Boarded','Message received','No observation'],'Receipt documents communication. The log leaves the outcome open. Missing evidence cannot tell us whether someone met the passenger.'],
      ['Handover observed',['Boarded','Message received','Passenger met'],'The arrival observation corroborates the handover. The route from the platform to the exit and any onward assistance still need checking.']
    ],
    ask:'Which observation changes your conclusion about the transfer?',
    source:'https://www.orr.gov.uk/communications-between-stations-when-assisting-passengers',
    cite:'Office of Rail and Road, communications between stations, executive summary',
    note:'The review concerns British stations. The teaching log omits local arrangements and personal information.'
  },
  maintenance:{
    title:'Does the same ride height imply the same wheel loads?',
    premise:'Compare two invented static measurements on a simplified supported body. Total vertical load stays at 100 kN. The height indicator rounds to the same mark.',
    labels:['Height indicator','Left reaction','Right reaction'],
    states:[
      ['Case A',['At mark','50 kN','50 kN'],'The reactions sum to 100 kN and are equal here. One height observation cannot establish the distribution.'],
      ['Case B',['At mark','35 kN','65 kN'],'With an offset load the sum can stay at 100 kN while the reactions differ by 30 kN. The measured reactions expose the difference. A separate record must establish the applicability of the inspection to the fitted assembly.']
    ],
    ask:'Which measurement would reveal an unequal load distribution?',
    source:'https://www.gov.uk/raib-reports/derailment-of-an-empty-passenger-train-at-paddington-station',
    cite:'RAIB report 03/2015, Paddington, investigation summary',
    note:'The investigation discusses wheel unloading and inadequate checks. This two-support example uses a different mechanism and supplies no acceptance limit.'
  },
  reporting:{
    title:'Is the old time stamp a fault?',
    premise:'An OPC UA value has remained at 22 °C since 10:00. At 10:05 the server reports the time it last knew the value was accurate. Compare two records with aligned clocks.',
    labels:['Source change','Server evidence','Desk at 10:05'],
    states:[
      ['Recent confirmation',['10:00','10:05','22 °C'],'The value can remain unchanged while the server obtains newer evidence. A five-minute-old change time alone cannot prove stale data.'],
      ['No newer check',['10:00','10:00','22 °C'],'The same display now lacks newer confirmation. Check the status and source of the observation before drawing a conclusion. A second desk may share that source.']
    ],
    ask:'Which time refers to the last change and which to the server’s knowledge?',
    source:'https://reference.opcfoundation.org/specs/OPC-10000-4/7.11',
    cite:'OPC UA Part 4, sections 7.11.3 and 7.11.4, source and server timestamps',
    note:'These meanings belong to this data model. Other protocols and sampling arrangements may differ.'
  },
  environment:{
    title:'Which room receives the air?',
    premise:'Both branches together carry 4 m³/s. Assume steady, equal-density flow with no leaks. Change the branch split while holding total flow fixed.',
    labels:['Main duct','Hall branch','Office branch'],
    states:[
      ['Split equally',['4 m³/s','2 m³/s','2 m³/s'],'Branch readings add to the measured total. Equal flow says little about the different heat gains or occupancy of the rooms.'],
      ['Split unevenly',['4 m³/s','1 m³/s','3 m³/s'],'The same total now conceals a halving of hall supply. Check the individual outlets. A motor reading cannot resolve this distribution.']
    ],
    ask:'Can the main duct measurement identify a change in the hall supply?',
    source:'https://handbook.ashrae.org/Handbooks/S16/SI/s16_ch21/s16_ch21_si.aspx',
    cite:'ASHRAE Handbook, chapter 21, fan and system characteristics',
    note:'The selected splits illustrate conservation. Determining a real operating point requires fan and system data.'
  }
};
