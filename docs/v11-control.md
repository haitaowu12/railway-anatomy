# Control and communications review for v11

The review covers all 34 control concepts and 35 communications concepts assigned by `domainFor`. Each entry has a specific observation, an inference limit and source identifiers. The 69 entries cite 62 distinct records in the project bibliography. The notes supplement the reference and the selected component in the viewer.

Fifteen entries also change the underlying explanation or qualification. They address ATO and ETCS, the zone controller, wheel rotation, inertial sensing, CBTC, movement authority, interlocking, axle counting, lineside signals, moving block, odometry, braking curves, integrity, ETCS Level 1 and train radio. The audio amplifier entry separately corrects the source of loudspeaker power.

## Views and variants examined

| Study | Cases and comparisons |
| --- | --- |
| Control architecture and CBTC | Protection, driving, supervision, onboard and wayside functions, radio transport, route information and localisation. The bogie and guideway supply physical context for sensors and loop equipment. |
| Conventional signalling and interlocking | Clear and occupied section, conditions proved, stopped short and one detector missing. The switch drive study supplies the common end-state logic. |
| Train detection | Track circuit, axle counter, second axle retained and passing balise. The example assumes a healthy two-axle passage with valid initial conditions. |
| ETCS and SelTrac | Level 1 and Level 2, legacy loop, radio and G9 hosting. The alternatives distinguish transmission, application and hosting. |
| Communications | Train-to-wayside data and passenger-service paths, station rack, VX IT front and rear, onboard consist and train backbone. |
| Supervisory interfaces | Field indication, request and feedback, stale indication. The station network comparison covers power, station supervision and building automation. |
| Passenger and security services | Passenger help point, operational cab radio, passenger information delivery, announcement, video chain and door state. |
| Control interface explorer | 15 functions across three teaching architectures, four information conditions and indication or request traces. Application privileges are specific to each interface. |

## Findings and changes

- **Missing detector.** The equipment scene previously fell back to the proved case. It now uses the same end-state calculation as the point indication diagram. A stopped throw remains short of B. With one detector missing, the blades reach B but the indication, permissive lamp and movement trace stay withheld. The proved equipment example assumes all other route conditions are satisfied. The detailed point study deliberately leaves other conditions open.
- **Signal and mechanism.** The conventional example now routes the interlocking cue to the signal whose state changes. The simplified switch blades, stretcher and drive share lateral displacement. Use the dedicated turnout and point studies for wheel guidance and locking. The interlocking overview is schematic.
- **Field condition and reported value.** The four parallel blades share equal cranks and a translating bar. The actuator aligns with one spindle and the contact illustrates operation near the end of travel. The guide separates contact operation, input acquisition and presentation. The field-indication case omits an operator request. A lost link leaves an earlier indication on screen.
- **Motion and navigation.** Equipment controls now expose the damper indication and request cases, help point, display update, announcement and access-door sequence. The information display uses state changes. Physical motion belongs to the other five cases. Equipment and connection highlights share a timeline. The two rack door cases remain mechanical studies. Interrupted paths lose directional arrows in the diagram and in the compact and expanded lists. The control explorer routes data radios to network management, cab speech to operational radio and signalling assets to their signalling context.
- **Limits of evidence.** The notes distinguish product announcements, operator accounts and project design narratives. They remove references to absent controls, status badges and plotted curves. No timetable performance, measured headway, actual installation, contractual allocation or operating rule is inferred from an illustration.

## Evidence and scope

The source identifiers below refer to the live project catalogue. These publications were checked for the specific claims listed here.

- The European Commission’s [ETCS levels and modes](https://transport.ec.europa.eu/transport-modes/rail/ertms/what-ertms-and-how-does-it-work/etcs-levels-and-modes_en) (S15) explains continuous supervision and the 2023 change to Level 2. Its [subsystems and constituents](https://transport.ec.europa.eu/transport-modes/rail/ertms/what-ertms-and-how-does-it-work/subsystems-and-constituents-ertms_en) (S16) describes the LEU, balise, radio block centre and ATO interfaces. S08 supplies ATO development context. ERA’s [braking curves](https://www.era.europa.eu/domains/european-rail-traffic-management-system/braking-curves) (S07) describe a predicted speed–distance relationship.
- Alstom’s [Urbalis portfolio](https://www.alstom.com/solutions/signalling/urban-signalling/communications-based-train-control-world-leading-high-capacity-signalling) (S05) discusses moving block, optimised fixed block and train-centric allocation. The [G9 publication](https://www.hitachirail.com/blog/signaling-hitachi-rail-at-innotrans-2026/) (S04) is evidence about a product architecture. The [UniAC example](https://www.voestalpine.com/railway-systems/en/products/uniac1-axle-counter/) (S14) supports directional counting and evaluation.
- Transport for NSW [TS 03865](https://standards.transport.nsw.gov.au/_entity/annotation/9b648150-ce31-542c-9e35-9f042bbe5826) (CM01, sections 6.3–6.4) separates digital indications and controls in electrical SCADA. The damper transfers that distinction to an original teaching example. Crossrail’s [control narrative](https://learninglegacy.crossrail.co.uk/documents/control-narratives-heating-ventilation-air-conditioning-system-stations-shafts-portals/) (CI01) and [engineering case study](https://learninglegacy.crossrail.co.uk/documents/enhance-service-reliability-safety-critical-mechanical-installations/) (CI05) distinguish management, control and plant responsibilities within that project.
- The [AXIS A1210 documentation](https://help.axis.com/en-us/axis-a1210) (CM11) identifies lock outputs and door-monitor inputs. The [Bosch PA overview](https://www.boschbuildingtechnologies.com/de/de/loesungen-und-services/brandschutz/sprachalarmierung/praesensa/) (CM08) distinguishes network audio, amplification, electrical supply and loudspeaker circuits. The visible devices are generic teaching assemblies.

## Verification and remaining limits

Run `node scripts/check-v11-control.mjs` from the project root. It verifies integrated note coverage and sources, selected context links, unavailable-path symbols, directed timeline highlights, eight animated equipment cases and the three point end states. It exercises the shipping geometry in two detail modes, checking blade and pin alignment, lock-indication consequences, contact timing and stale state. Companion checks cover communications, control interfaces, information paths, system diagrams, detection geometry, motion and model construction.

The geometry harness substitutes the renderer and DOM. It does not establish pixel-level appearance. The examples omit engineering tolerances, actuation times, signalling application data, degraded operating procedures, environmental qualification and safety validation. The review checks the educational content and the cited distinctions. It does not independently validate every product installation or edition of every publication.
