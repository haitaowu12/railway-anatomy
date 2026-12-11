# Learning coverage in the current workspace

Baseline: main `89b76a7e33d0d1312033ebd23c8cda9176c01b9e` plus the reviewed point exercise `f536e24392644c43905cb16a4073a8ec8d6930e6`. This update connects the existing atlas and applied studies. It adds no numerical physics, equipment geometry, external runtime or application workspace.

## What is reachable

The shipping registry exports `learningCoverage()` from [learning-guides.js](../dist/learning-guides.js): 71 scene or redirect routes in 9 domains, 6 workspace journeys, 32 tours, 15 anatomy studies, 10 applied studies, 15 interface functions, 8 process maps and 12 representative roles.

The main workspace now includes the newer suspension, brake, trailer bogie, train-fit, transformer, rectifier-cabinet, fan, damper, lift, substation-building and elevated-guideway references. Whole railway remains the home entry. Existing process and Interfaces redirects remain in force. MK V and the withdrawn OCC application / Locations & connections workspace are not restored.

## Interaction contract

- A question and named observation action sit beside the current concept. Play and Step are supplied only by the app’s actual `canAnimateState()` and `guideForState()`; information-only equipment and static diagrams retain inspection/comparison without an invented timeline.
- Current observations use the selected stage, variant and configuration. Point indication and axle-count readouts call the same pure models as the scene. Selected service mechanisms have their own questions and boundaries.
- Phase updates preserve the guide’s controls. A final named stage before phase 1 advances to the static endpoint before offering a return to the start. Reduced motion keeps every manual stage available.
- “Investigate this question” opens existing part studies, a specific applied case, dependency/point records, a related tour or the reading guide. A direct lab route selects that lab, including when several labs share a workspace.
- Interfaces retains its native responsibility/architecture/connection model. Named playback, step and scenario comparison act on that controller; changing a condition restarts the trace. Playback retains keyboard focus and does not move outside focus at completion.
- People links into actual process responsibilities. Process controls follow authored handoff, conditional, parallel and rework edges; choosing a stage inspects it and never approves work.
- The earlier point prediction remains an optional collapsed exercise. The physical point/turnout journeys retain their existing stage and mechanism readouts rather than duplicate those observations in the guide.

## Scene and redirect coverage

The table is derived from the shipping registry and model descriptions. “Named sequence” means stages exist in the indicated arrangement; the app still checks the current presentation, component and configuration before showing playback. Static arrangement text is labelled as an inspection relationship, not a live result.

| View | Learning question | Observation route | Continue to |
|---|---|---|---|
| Railway overview (`railway`) | How do movement, energy and information connect the same railway? | Named sequence: Two trains, three station stops | Vehicle systems · teaching model |
| Vehicle systems · teaching model (`vehicle`) | Where do body support, traction equipment and passenger systems meet? | Inspect selected parts and current system relationship | Bogie & sensors |
| Bogie & sensors (`bogie`) | Which parts carry body load, and which parts rotate or transmit torque? | Named sequence: Wheelset, bearing and drive relationships | SF7000 trailer bogie |
| SF7000 trailer bogie (`trailer-bogie`) | How do two suspension stages separate wheel motion from body motion? | Named sequence: Two stages between the wheels and body | Secondary air spring |
| Secondary air spring (`secondary-suspension`) | What supports the body when the air-supported stage settles? | Named sequence: Air support and alternate support | Axle-disc caliper |
| Axle-disc caliper (`axle-disc-brake`) | How do opposed pads meet the rotating disc and then release it? | Named sequence: Opposed pads on an axle disc | Wheel–rail response |
| Linear motor (`lim`) | How does an onboard primary act across a gap on a passive reaction rail? | Named sequence: Travelling field and the passive reaction rail | Guideway |
| Inside the vehicle (`services`) | How do auxiliary power, air, braking and passenger systems support the same vehicle? | Named sequence: Installed door: unlock, drive, close and observe | Component maintenance |
| Wheel–rail response (`adhesion`) | What changes when wheel rotation no longer matches vehicle travel? | Named sequence: Read rotation against travel | Axle-disc caliper |
| Whole system (`system`) | Where does traction energy go during motoring and braking? | Inspect selected parts and current system relationship | Power path · generic substation |
| Power path · generic substation (`substation`) | Which equipment converts, distributes and protects the traction supply? | Inspect selected parts and current system relationship | Transformer assembly |
| Electrification chain (`electrification`) | How do supply, collection, conversion and return form one complete arrangement? | Inspect selected parts and current system relationship | Switchgear assembly |
| Guideway (`guideway`) | Which rails support, propel, supply and return in this arrangement? | Inspect selected parts and current system relationship | Track support |
| Transformer assembly (`power-transformer`) | How does changing magnetic flux couple two electrically separate windings? | Named sequence: One AC cycle through an ideal transformer | Rectifier assembly |
| Hi-T Plus cast-coil transformer (`cast-coil-transformer`) | Which visible parts belong to the transformer, and which belong to a generic supply path? | Named sequence: From AC supply to DC return | REC-D rectifier cabinet |
| Rectifier assembly (`power-rectifier`) | Which diode pair conducts as the three phase voltages change? | Named sequence: One three-phase cycle through a diode bridge | REC-D rectifier cabinet |
| REC-D rectifier cabinet (`rectifier-cabinet`) | How do the enclosure, cooling surfaces and compartments fit around conversion equipment? | Named sequence: Enclosure, cooling and separate compartments | Switchgear assembly |
| Switchgear assembly (`power-switchgear`) | How do switching, interruption and isolation fit into the supply path? | Inspect / compare: DC feeder; Three-phase AC; ZS1 cabinet section | Whole system |
| Traction substation · building and gallery (`substation-building`) | What does the enclosure locate, and what must the electrical diagram explain? | Inspect / compare: Modular exterior; Cabinet gallery | Power path · generic substation |
| Elevated guideway (`elevated-guideway`) | How does the deck transfer support into the piers before track is fitted? | Inspect / compare: From below; From the deck | Track support |
| Track support (`track-support`) | How does the rail load reach the formation in different track constructions? | Inspect / compare: Ballasted; Slab / direct fixation; Embedded | Rail fastening |
| Rail fastening (`rail-fastening`) | Which parts retain the rail, support its foot and separate electrical interfaces? | Inspect / compare: Sleeper seat; Direct fixation; 60E1 reference seat | Turnout / crossover |
| Turnout / crossover (`turnout`) | How do both wheels follow the selected route through switch and crossing? | Named sequence: From approach to departure; A wheelset across two linked turnouts | Point machine |
| Point machine (`switch-drive`) | What must agree before movement becomes a returned point indication? | Named sequence: Move, lock and detect both blades | Interlocking |
| Crossing detail (`crossing`) | How does wheel support transfer across the gap at a crossing? | Named sequence: How both wheels cross the gap | Detection |
| Structures & drainage (`infrastructure-assets`) | How do formation, drainage and structures support the track as one installation? | Inspect selected parts and current system relationship | Infrastructure maintenance |
| Infrastructure maintenance (`infrastructure-care`) | How does an asset observation become bounded work and follow-up evidence? | Process: infrastructure-maintenance | Track support |
| Control architecture (`control`) | Who supervises movement, who drives, and who regulates the service? | Inspect selected parts and current system relationship | ATC / CBTC |
| ATC / CBTC (`cbtc-network`) | How do onboard, wayside and supervisory responsibilities exchange information? | Inspect selected parts and current system relationship | Detection |
| Conventional (`signalling`) | How does a section occupation change the conditions shown to a following train? | Inspect / compare: Clear section; Occupied section | Interlocking |
| ETCS alternatives (`etcs`) | What changes between intermittent transmission and a radio-based authority path? | Inspect / compare: Level 1; Level 2 | Detection |
| Hitachi SelTrac (`seltrac`) | Which responsibilities stay recognizable when the transmission architecture changes? | Inspect / compare: Legacy loop; Radio communications; G9 publication | ATC / CBTC |
| Interlocking (`interlocking`) | Why is point proof only one input to a route decision? | Inspect / compare: Conditions proved; Proof incomplete; One detector missing | Detection |
| Detection (`train-detection`) | What does this device establish: occupation, an axle count, or a position reference? | Named sequence: Wheelset shunt and track-circuit indication; Entry, exit and remaining axle counts; Compare counts when the second axle stays inside; A passing reference followed by odometry | Conventional |
| Network equipment (`communications-network`) | Which physical path carries the service, and which path reports equipment health? | Named sequence: Front-door opening; Rear-door opening | SCADA interfaces |
| SCADA interfaces (`communications-scada`) | How does a field condition become a named, timed and qualified supervisory point? | Named sequence: Illustrative indication path; Illustrative request and returned state | Shared dependencies |
| Calls & radio (`communications-telephony`) | How does a request for a call become an established conversation? | Named sequence: Illustrative help-point call states | Network equipment |
| Information & audio (`communications-passenger`) | How does information or audio reach the passenger, and what remains unproved? | Named sequence: Illustrative content delivery; Illustrative audio relationship | Video & access |
| Video & access (`communications-security`) | Which equipment captures a scene, transports it and retains a record? | Named sequence: Illustrative door-state distinction | Shared dependencies |
| Communication paths (`communications`) | How do onboard services share a network while retaining different jobs? | Inspect selected parts and current system relationship | Network equipment |
| Station overview (`station`) | How does a passenger route meet the equipment that supports the station? | Named sequence: Cabin movement between two landings | Platform & boarding edge |
| Platform & boarding edge (`platform-interface`) | Which zone is observed, and which part of the boarding condition remains separate? | Named sequence: Object, evidence and reported location; Request, movement, closed contact and lock; Interspace evidence and report; End-gate latch, hinge and position contact | Elizabeth line edge screen |
| Elizabeth line edge screen (`edge-screen-study`) | How do paired door leaves travel inside a platform-edge installation? | Named sequence: Paired leaf travel | Accessible journey |
| Accessible journey (`accessible-journey`) | Where does a continuous route break when one facility or boarding interface is unavailable? | Inspect / compare: Route available; Lift unavailable; Alternate lift; Boarding aid needed; Aid in place | Metrotown · glass lift landing |
| Metrotown · glass lift landing (`station-lift-reference`) | Which landing and car interfaces must align before a passenger can cross? | Named sequence: Street to platform | Station overview |
| Plant rooms (`station-plant`) | How do electrical, air and water services support the same station? | Named sequence: Plant air-handler: fan and stationary sections; Pump working section: shaft, impeller and fixed casing | Air-handler cutaway |
| Air-handler cutaway (`air-handler-section`) | What does the air encounter between inlet and supply outlet? | Named sequence: Supply air through four sections | Fan / damper / AHU |
| Fan / damper / AHU (`ventilation-unit`) | How does a rotating or positioning device change the available air path? | Named sequence: Axial fan rotor and fixed air path; Actuator, common linkage and open-position indication; Air-handler blower and treatment sections | JM axial fan cutaway |
| JM axial fan cutaway (`jm-axial-fan`) | Which parts rotate, which stay fixed, and where does the air pass? | Named sequence: From fixed shell to axial flow | EK-EU · smoke-control damper |
| EK-EU · smoke-control damper (`ek-eu-damper`) | How does blade angle change the opening inside a fixed case? | Named sequence: One blade, one fixed case; An open path, then a closed face | Tunnel ventilation |
| Tunnel ventilation (`tunnel-ventilation`) | Why can the same fan equipment serve different operating objectives? | Inspect / compare: Normal objective; Smoke-management objective | Fire & life safety |
| Fire & life safety (`fire-systems`) | How do detection, notification and water provision play different roles? | Named sequence: Pump working section: shaft, impeller and fixed casing | Plant control interfaces |
| Plant control interfaces (`station-networks`) | Who owns local plant control when a common supervisory view is present? | Interfaces: local/native/common control | Plant rooms |
| Control room (`operations-centre`) | How does a control-room workplace connect people to their assigned systems? | Inspect / compare: Room view; Equipment layout; Incident coordination; Duty handover | Console & workstation |
| Console & workstation (`occ-workplace`) | How do display, input, voice and physical connections support one working position? | Inspect / compare: Room overview; Seated sightline; Local computer; Remote computer; Duty handover | Technical equipment |
| Technical equipment (`occ-equipment`) | What connects workstation hardware to shared equipment and network services? | Inspect selected parts and current system relationship | Network equipment |
| Incident coordination (`occ-incident`) | How do reported evidence and parallel responsibilities change an incident picture? | Process: incident-coordination | Control room |
| Shared dependencies (`dependencies`) | Which shared dependency can interrupt one service without proving every other service has failed? | Inspect / compare: Connected; Path A lost; Shared power lost; Identity unavailable; Recorder unavailable; Restored, unchecked; Evidence checked | SCADA interfaces |
| Whole depot (`depot-overview`) | How do arrival, access, maintenance and testing connect across a depot? | Inspect / compare: Facility layout; Stabling | Arrival & yard |
| Arrival & yard (`depot-yard`) | What changes between reaching the yard and fitting into a work location? | Named sequence: Arrival on the reception road; Approach to inspection pit | Train fit & pit coverage |
| Train fit & pit coverage (`depot-train-fit`) | Which wheelsets reach the inspection pit for each declared train length? | Named sequence: Follow the train into the inspection hall | Maintenance hall |
| Inspection & diagnosis (`depot-condition`) | How does a measurement relate to an identified item and competing explanations? | Named sequence: Illustrated passage through fixed sensors; Vehicle-to-diagnosis information path | Wheel & bogie shop |
| Maintenance hall (`depot-maintenance`) | Which access arrangement reaches the equipment that needs examination? | Named sequence: Lower one bogie, then transfer the carrier; Synchronized saddles raise the body; Installed wheelset and underfloor lathe | Wheel & bogie shop |
| Wheel & bogie shop (`depot-workshop`) | Which parts move during wheel or bogie work, and which interfaces must be examined? | Named sequence: Installed wheelset and underfloor lathe; Fixed bed, driven wheelset, separate measurement; Wheel, hub and stationary outer rings; Wheelset and fixed inspection fixture | Component maintenance |
| Component maintenance (`depot-components`) | How does a component’s working mechanism relate to the function being checked? | Named sequence: Illustrative brake application and release; Illustrative sliding-door cycle; Sliding-plug motion; Supply-air path through the cutaway unit; Illustrative converter diagnostic response | Functional checks |
| Functional checks (`depot-testing`) | What does this check observe, and what claim can its record support? | Named sequence: Illustrative measurement-to-record connection; Illustrative movement on a separate test road | Work zones & energy |
| Wash plant (`depot-wash`) | How do relative movement and the water circuit change across washing arrangements? | Named sequence: Vehicle moving through fixed brushes; Side gantries beside a stationary vehicle | Facility services |
| Facility services (`depot-utilities`) | Which facility services support the work independently of the vehicle’s own equipment? | Inspect / compare: Power & air; Water & drainage | Work zones & energy |
| Stores & work planning (`depot-support`) | How do material identity and controlled information stay connected to the work subject? | Inspect / compare: Materials; Work & release | Configuration & handover |
| Work zones & energy (`depot-protection`) | Why must movement, energy and access boundaries be examined separately? | Process: work-protection | Functional checks |
| Configuration & handover (`change-evidence`) | What must match between an installed item, its baseline and its evidence? | Process: configuration-change | Stores & work planning |

## Existing applied questions, connected to their equipment

| Study | Direct equipment context | Observation / intervention |
|---|---|---|
| `electrical-sections` | Whole system | Change boundary coupling, assumed feeder opening and record age; compare circuit voltage/current with supervisory evidence. |
| `fan-working-point` | Fan / damper / AHU | Change fan speed and filter/coil/damper resistance; inspect the intersection of declared fan and system curves. |
| `wheel-rail-response` | Wheel–rail response | Change declared braking demand and adhesion; compare wheel speed, vehicle speed and slip. |
| `measurement-evidence` | Inspection & diagnosis | Change measurement uncertainty and observations; retain competing explanations. |
| `announcement-acoustics` | Information & audio | Compare signal/noise and reverberation effects without a compliance score. |
| `radio-moving-timeline` | Calls & radio | Inspect radio access, transfer evidence and fixed transport as separate dependencies. |
| `drainage-observations` | Track support | Change the water balance while retaining independent structural observations. |
| `change-impact-evidence` | Stores & work planning | Follow a changed item into affected interfaces and missing test evidence. |
| `point-record` | SCADA interfaces | Compare current, delayed, mismatched and qualified records without changing source identity or inventing a freshness limit. |
| `dependency-cases` | Network equipment | Remove a declared prerequisite and inspect which functions lose their inputs; restoration does not prove the service has been checked. |

## Separate learning surfaces

| Surface | Complete current inventory | Direct observation |
|---|---|---|
| Interfaces | telecom, traction, building, tunnel, station-smoke, fire, drainage, vertical, platform, signalling, passenger, radio, security, network, auxiliary | All 15 functions retain normal, link-loss, local-mode and feedback-missing scenarios, explicit connection modes and both indication/request traces. |
| Process maps | configuration-change, asset-handover, worksite-handback, maintenance-release, duty-handover, incident-coordination, infrastructure-maintenance, work-protection | Every authored stage and graph edge is reachable, including rework and parallel branches. |
| People | traffic-coordinator, signalling-controller, power-controller, station-team, incident-coordinator, depot-coordinator, fleet-maintenance, maintenance-work, verification-team, asset-responsibility, configuration-engineer, onboard-operator | The selected role’s responsibilities, inputs, outputs and related process routes remain visible. |

## Limits retained

| Area | What this update deliberately does not calculate |
|---|---|---|
| Vehicle and track | Calibrated ride response, spring rates, tooth/contact stress, wear, stopping distances or acceptance limits. Existing dimensionless/declared examples retain their assumptions. |
| Energy | Switching procedures, protection settings, transient fault clearing, thermal performance or proof of electrical isolation. An open feeder may retain another feed in the existing coupled example. |
| Air and water | Site ventilation or smoke-control performance, leakage, room thermal response, pump acceptance or fire-system design. The existing fan study declares its own curves and units. |
| Information and control | Real point databases, network recovery timing, radio coverage, operational authority or service completion inferred from a link, acknowledgement or command acceptance. |
| Access and maintenance | Facility availability, safe lifting/access, work permission, certification, release or operational allocation. The models and process maps retain those boundaries. |

## Verification

`node scripts/check-learning-guides.mjs` checks exact inventory coverage, every model variant’s step behaviour, selected mechanisms, phase/current-state agreement, reduced-motion access, actual guide/Interfaces listeners, direct lab selection and graph-based process routes. It is included in `npm run check`.

Required release gates are `npm run check`, `npm run build`, and `npm run check:release` with Node 24. Existing geometry, physical/evidence evaluators, navigation, reading and release checks remain in use. GPU/DOM boundaries in the existing viewer harness are substitutes, not a browser screenshot.

Rendered browser acceptance remains blocked in this environment: the connected browser has no originating context; the cloud browser cannot reach the executor loopback; the official local Chromium download returned HTTP 403. No alternate download or network bypass was attempted. Desktop/phone visual acceptance is still required before calling the layout verified.
