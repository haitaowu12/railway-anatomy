// Reading guides. Guided studies share one curriculum in tours.js.
export const STUDY_GUIDES = [
  {
    "id": "electrification-chain",
    "domain": "power",
    "view": "electrification",
    "component": "study-collector",
    "title": "Follow the complete electrification chain",
    "summary": "Trace power from the substation to the train and back, then compare where the four supply arrangements differ.",
    "sections": [
      {
        "heading": "Compare collection and return",
        "text": "Start with Fourth rail · DC, then select Third rail · DC. Both collect power through a shoe touching a conductor rail. Fourth rail has a separate conductor and shoe for the normal return current. Third rail returns through wheel connections and the running rails. Here the two conductors are stacked vertically on one side. London Underground’s composite conductor system places its negative rail between the running rails. Compare the side-contact shoe shown here with the top-contact shoe on Network Rail’s 750 V DC third rail.",
        "sources": [
          "EL01",
          "EL08",
          "EL02",
          "P01"
        ]
      },
      {
        "heading": "A pantograph can collect AC or DC",
        "text": "Compare Overhead · DC with Overhead · AC. Both use a pantograph touching the contact wire and a return through the running rails. The Metrolinx light rail manual specifies 750 V DC overhead in Ontario. Network Rail describes 25 kV AC overhead in Britain. In the DC example, the substation rectifies AC into DC. In the conventional AC example, the train carries a transformer and line converter before the DC link and motor inverter.",
        "sources": [
          "EL03",
          "EL05",
          "EL09",
          "E01",
          "E02",
          "P01"
        ]
      },
      {
        "heading": "Follow the transformer’s two circuits",
        "text": "The pantograph connects to the transformer’s primary winding; wheelsets and running rails complete that supply circuit. Magnetic coupling transfers energy to the separate secondary winding, which feeds the line converter. The line converter converts the secondary AC to DC for the DC link. Amber traces the incoming supply and cyan marks its return. Copper traces the separate transformer secondary circuit. Open the converter enclosure to find the DC-link capacitor bank and motor inverter. The inverter feeds either the rotary motor or linear induction motor (LIM), according to your propulsion choice.",
        "sources": [
          "E02",
          "E03",
          "P04",
          "P02"
        ]
      },
      {
        "heading": "Move between the chain and its equipment",
        "text": "Use the complete chain to locate each electrical function, then open the substation, guideway, vehicle or equipment close-up. The selected supply arrangement follows you between those views. Collection, power conversion and propulsion are separate choices, so changing a pantograph to a shoe keeps the selected motor. The circuits show connections; the static traces do not show the alternating direction or waveform of AC current.",
        "sources": [
          "E02",
          "EL02",
          "EL03",
          "P04"
        ]
      }
    ],
    "sources": [
      "E01",
      "E02",
      "E03",
      "EL01",
      "EL05",
      "EL08",
      "EL09",
      "EL02",
      "EL03",
      "P01",
      "P02",
      "P04"
    ]
  },
  {
    "id": "wheel-rail-response",
    "domain": "vehicle",
    "view": "adhesion",
    "component": "adhesion-contact",
    "title": "Compare wheel rotation with vehicle travel",
    "summary": "Adhesion is the grip at the wheel–rail contact. It links wheel torque to the force that moves or slows the vehicle.",
    "sections": [
      {
        "heading": "Start with rolling, spin and slide",
        "text": "Watch the rim marker and the wheel centre against the fixed stripes. During rolling, rotation follows the distance travelled. During spin, the wheel turns too much for that distance; during slide, it turns too little. The centre follows the same path in these comparisons so the difference is easy to see. The animation illustrates the relationship rather than calculating a stopping distance. It shows rotary traction and friction braking; LIM traction develops thrust through a separate reaction rail.",
        "sources": [
          "H01",
          "P02"
        ]
      },
      {
        "heading": "Compare brake control with sanding",
        "text": "Wheel-slide protection monitors wheel behaviour and changes applied braking effort. In Slide protection, the brake actuator and effort bar vary while the wheel turns. Sanding acts at a different place: the hopper, hose and nozzle deliver sand ahead of the wheel–rail contact to improve grip. Follow both mechanisms and compare their physical paths.",
        "sources": [
          "H01",
          "H02",
          "T08"
        ]
      },
      {
        "heading": "Separate a measurement from the motion it describes",
        "text": "An axle sensor measures rotation. Spin or slide can make a speed estimate based on that measurement differ from the vehicle’s actual speed. The separate travel marker makes that difference visible. Follow the connected localization concepts to see how motion evidence is combined, or open the depot wheelset study to examine the component itself.",
        "sources": [
          "T06",
          "T07",
          "H01"
        ]
      }
    ],
    "sources": [
      "H01",
      "H02",
      "T08",
      "T06",
      "T07",
      "P02"
    ]
  },
  {
    "id": "infrastructure-work",
    "domain": "track",
    "view": "infrastructure-care",
    "component": "route-inspection",
    "title": "Connect an observation with work and follow-up",
    "summary": "Track, ground, drainage and structures meet at the same location, but each observation needs evidence about the part it concerns.",
    "sections": [
      {
        "heading": "Follow support and water through the physical section",
        "text": "Open Structures & drainage. Follow track load through the bridge deck, girders, bearings and abutments. Then inspect the culvert passage beneath the earthwork. Ground condition and water affect the support around the track, while enclosed spaces may need inspection methods that reach beyond the view from track level.",
        "sources": [
          "I01",
          "I02",
          "I03"
        ]
      },
      {
        "heading": "Follow the observation through the process",
        "text": "The Infrastructure inspection & work evidence map begins with a recorded observation and its assessment question. It then connects planned work, the actual end state and follow-up evidence. Select a stage to see the inputs, contributing people and records it produces. The return arrow shows where incomplete work or unsupported claims need further attention.",
        "sources": [
          "I02",
          "Q01",
          "PR06"
        ]
      },
      {
        "heading": "Keep separate issues visible",
        "text": "A drainage check answers a question about the drainage at an identified location. A nearby bearing observation still needs its own review. Keep those continuing actions in the work record. Use the separate worksite handback map for the operational return of a worksite, and Configuration & change for the relationship between an installed item and its records.",
        "sources": [
          "I03",
          "Q01",
          "PR06"
        ]
      }
    ],
    "sources": [
      "I01",
      "I02",
      "I03",
      "Q01",
      "PR06"
    ]
  },
  {
    "id": "service-dependencies",
    "domain": "operations",
    "view": "dependencies",
    "component": "dependency-services",
    "title": "Find what a service needs to keep working",
    "summary": "A second communication path helps with a lost connection, but the service still needs its other dependencies.",
    "sections": [
      {
        "heading": "Trace one service at a time",
        "text": "Start with the station-information application. It has paths A and B. The power-supervision application has only path A in this example, and both applications share a power supply. Select Path A lost: station information retains path B while power supervision loses its connection. Then select Shared power lost to see both applications lose their required supply.",
        "sources": [
          "R01",
          "R02"
        ]
      },
      {
        "heading": "Separate access, live data and recording",
        "text": "Identity unavailable removes the connection needed for a new operator request while keeping field indications available. Recorder unavailable breaks the recording branch while live information remains connected. These selected conditions help distinguish the services. A security zone groups assets with related security needs; a conduit is a communication connection between zones.",
        "sources": [
          "R01",
          "R02"
        ]
      },
      {
        "heading": "Check the recovered state",
        "text": "Compare Restored, unchecked with Evidence checked. The connection returns first, while a configuration mismatch and recording gap remain. The later comparison adds checks of configuration and recording. Restoring recording can capture new events, but does not recreate the missed history. Open Configuration & change to follow how the observed state is compared with its records and supporting evidence.",
        "sources": [
          "R01",
          "Q01",
          "PR01"
        ]
      }
    ],
    "sources": [
      "R01",
      "R02",
      "Q01",
      "PR01"
    ]
  },
  {
    "id": "passenger-journey",
    "domain": "station",
    "view": "accessible-journey",
    "component": "access-entrance",
    "title": "Follow access through the whole journey",
    "summary": "Connect physical passage, usable information, assistance and the boarding interface from street to train.",
    "sections": [
      {
        "heading": "Read the connected route",
        "text": "Follow the entrance through the wide fare gate and near lift to the platform. Tactile surfaces, a display and an audible-information point support the journey. Violet communication links connect information and assistance; the teal line marks the selected step-free route. The example illustrates those connections with schematic dimensions.",
        "sources": [
          "A01"
        ]
      },
      {
        "heading": "Find another route when a lift is unavailable",
        "text": "Lift unavailable stops the highlighted route before the near lift and displays a service message and assistance connection. The stairs remain a separate route. Alternate lift follows a different approach to the second lift while retaining the first lift’s outage marker. The passenger needs both a usable route and information that helps them find it.",
        "sources": [
          "A02"
        ]
      },
      {
        "heading": "Continue through the train doorway",
        "text": "Boarding aid needed reaches the platform but stops at the gap beside the train. Aid in place adds a bridging plate and extends the path into the doorway. Reaching the platform and boarding the train are separate parts of the journey. Ticketing, information, station design, assistance and disruption can each affect whether the complete trip is usable.",
        "sources": [
          "A03",
          "A01"
        ]
      }
    ],
    "sources": [
      "A01",
      "A02",
      "A03"
    ]
  },
  {
    "id": "configuration-handover",
    "domain": "processes",
    "view": "change-evidence",
    "component": "change-test",
    "title": "Match a changed item with its evidence",
    "summary": "Follow the agreed reference, the observed configuration, applicable evidence and the information passed to the receiving team.",
    "sections": [
      {
        "heading": "Identify the item and the reference",
        "text": "Configuration includes hardware, software, settings and documents. A baseline is an agreed configuration used as the reference for controlled change; the installed item and its as-built record show what was actually fitted. The Configuration & change map keeps proposed, recorded and observed states separate. Select a stage to see the people, inputs, actions and outputs involved.",
        "sources": [
          "Q03",
          "PR01"
        ]
      },
      {
        "heading": "Check what the evidence covers",
        "text": "The verification stage connects the identified configuration with a question, results and exceptions. Ask whether the evidence applies to that item, its interfaces and its intended use. A report for version A may apply to B where that link is established; changing the report’s label cannot supply missing coverage. Follow the return arrow when a configuration or evidence mismatch needs more work.",
        "sources": [
          "PR02",
          "Q01"
        ]
      },
      {
        "heading": "Carry conditions into the next handover",
        "text": "Reconciliation brings the actual configuration, its records and the applicable evidence into agreement. It also records remaining issues and conditions. The receiving team needs that information for its decision. Asset handover, maintenance release, worksite handback and a duty handover concern different recipients and responsibilities, so each has a separate process map.",
        "sources": [
          "PR01",
          "PR03",
          "PR04",
          "Q02"
        ]
      }
    ],
    "sources": [
      "Q03",
      "PR01",
      "PR02",
      "PR03",
      "PR04",
      "Q01",
      "Q02"
    ]
  }
];
