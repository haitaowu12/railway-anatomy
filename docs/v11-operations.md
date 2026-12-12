# Railway Anatomy v11 · Operations, depot and process review

## Scope and findings

The merged catalogue assigns 42 concepts to operations and 51 to depot. Each now has an observation, an inference limit and a set of source IDs in `dist/review-operations.js`. The review covered the effective labels, summaries, details and caveats, the variant descriptions and their relationships to the models and process routes. The 19 linked view families below contain 63 variant records, including 36 depot variants. Some records open process studies or represent a shared family owned by another domain. Counting these as individual 3D models would overstate the coverage.

| View family | Alternatives examined | Engineering distinction |
| --- | --- | --- |
| Station networks | Power, station and building | Field reporting and control scope depend on the specific interface. |
| Operations centre | Room, equipment, incident and handover | A physical workplace gives context for distinct human responsibilities. |
| OCC workplace | Room reference, seated reference, local computer, remote computer and handover | A remote keyboard, video and mouse receiver and a picture distributor serve different functions in the model. |
| OCC equipment | Equipment arrangement | Separate host, recording, switching, interface and power hardware can support the same desk. |
| Incident links | Reported, acknowledged and coordinated | The links lead into human coordination. Attention to an alarm cannot establish recovery. |
| Dependencies | Normal, path loss, power loss, identity loss, recording loss, restored and checked | An available picture need not mean that all supporting functions or historic records are available. |
| Change evidence | Installed, baseline matched, test recorded and reviewed | Each legacy link concerns a different evidence question in the configuration study. |
| Depot overview | Day and night | A change of lighting leaves the track connectivity unchanged. |
| Depot yard | Reception, hall arrival, work handover and departure | The last two link to a process. The revised text removes claims of a physical switch change or depicted departure. |
| Maintenance hall | Inspection, bogie drop, vehicle lift and installed lathe | Different structures carry the vehicle, body and wheel loads in each arrangement. |
| Train fit | Short and long pit | The same car and stop position separate pit coverage from building length. |
| Wheel and bogie workshop | Installed, U2000-400, removed, inboard cartridge, non-destructive inspection and bogie stand | Wheel shape, bearing location, machining and internal examination have distinct evidence. |
| Condition | Roll-by and stationary | Vehicle identity and measurement context matter in both settings. |
| Components | Brake, sliding door, sliding-plug door, HVAC and traction converter | A bench observation applies to the parts and conditions exercised. |
| Testing | Stationary and moving | A bounded test road supports a different set of observations. |
| Wash | Fixed, travelling and recovery | Fixed equipment sees a complete vehicle pass. Side carriages make a return sweep beside a stationary vehicle. |
| Utilities | Power and air, water and drainage | Building services, process supply and waste flows have different boundaries. |
| Support | Materials, work and release | Availability of parts, delivery of work, return and allocation are distinct. |
| Protection | Work zone and indication | The process distinguishes movement protection, energy hazards, access and indication quality. |

## Physical corrections

- Common depot rail heads now terminate at the rolling datum, and the train-fit cars use the actual track datum. Each moving axle uses its own scaled radius. The installed lathe roller centres follow the tangent condition for the illustrated radii.
- The drive-through wash once reversed before most of the vehicle had passed both brushes. The extended track and one-way sequence now show approach, one brush pair, both pairs, the final pair and complete clearance. The travelling arrangement hides the fixed spray arch. The return main crosses below the track. The visual trace indicates process order only.
- The desk model now places the local computer clear of the support leg. The keyboard and video leads pass through one opening and the monitor supply passes through the other. The wall and rack controller have their own picture input, output pair, board and cover. The remote desk retains a single keyboard, video and mouse receiver. Real products can combine these functions.

## Illustrative process records

Each stage in the eight studies has a fictional record, a question and a folded explanation. The 42 examples concern interpretation of evidence. The named roles, record identifiers and circumstances do not establish an operating sequence or the duties at any particular site.

| Study | Stages | Continuing question |
| --- | ---: | --- |
| Configuration change | 6 | Did the report exercise the input map actually fitted to the trial car? |
| Asset handover | 5 | Can a new pump’s alarm be traced to the right asset, spare and owner? |
| Worksite handback | 5 | Does one team’s completion report cover the shared path still used by another team? |
| Maintenance release | 5 | How far does an actuator bench test extend to the fitted door and the whole car? |
| Duty handover | 4 | Did a successful call resolve an intermittent link, and does its ticket even name the right location? |
| Incident coordination | 6 | Which evidence can operational, passenger and technical teams contribute in parallel when displays disagree? |
| Infrastructure maintenance | 6 | What does a dry-weather visit establish about recurrent ponding after rain? |
| Work protection | 5 | Which people, energy sources and current conditions fall outside the meaning of one road indication? |

## Public evidence sampled

- [TransLink’s SkyTrain Control Centre account](https://buzzer.translink.ca/2023/11/translink-podcast-step-inside-the-skytrain-control-centre/) gives one operator’s account of distinct responsibilities. [HSE shift handover](https://www.hse.gov.uk/humanfactors/topics/shift-handover.htm) describes preparation, two-way exchange and incoming cross-checks.
- [Metrolinx LRT Design Criteria Manual](https://assets.metrolinx.com/image/upload/Documents/Engineering/LRT_Design_Criteria_Manual_DCM_LRT-001_REV01.pdf), section C2.2.14 on printed page C2-18, includes communications equipment monitoring. It does not establish access to calls or control of every device. [Barco CTRL](https://www.barco.com/en/products/control-room-software/barco-ctrl) provides one example of shared and workstation presentation technology.
- [ORR guidance on entities in charge of maintenance](https://www.orr.gov.uk/guide-rogs/8-entities-charge-maintenance-ecm), section 8.10, distinguishes maintenance delivery and fleet maintenance management in Great Britain’s mainline context. [IRSE’s Dry Creek abstract](https://irse.org.au/resource/2011-july-zhang-baulderstone-rail-car-depot-infrastructure-the-dry-creek-experience/) illustrates a depot and mainline interface.
- [Metrolinx’s facility standard](https://assets.metrolinx.com/image/upload/v1738255786/Documents/Engineering/Rail_maintenance_and_storage_facilities_standard.pdf) describes a specific facility context. [Aquafrisch](https://www.aquafrisch.com/en/stationary-mobile-and-manual-train-washing-systems/) illustrates fixed and mobile washes. [Nencki](https://www.nencki.ch/en/plant-engineering/lifting-and-lowering-system-1/bogie-lowering-system-nbd) illustrates bogie lowering. [ÖBB](https://ts.oebb.at/en/products-services/komponenteninstandhaltung/radsaetze) distinguishes wheelset maintenance and inspection activities.
- [Sentric](https://www.sentricsafetygroup.com/us/applications/depot-personnel-protection-system/) and [Zonegreen](https://zonegreen.com/products/electronic-interlocking/) describe supplier protection examples. [Crossrail’s certification package process](https://learninglegacy.crossrail.co.uk/wp-content/uploads/2023/05/CRL1-XRL-O4-GUI-CR001-50009-Rev-2.0-Certification-Package-Compilation-Process.pdf) is one project’s evidence framework.

## Reproducible checks and remaining limits

Run `node scripts/check-processes.mjs`, `node scripts/check-depot.mjs`, `node scripts/check-occ.mjs`, `node scripts/check-component-motion.mjs`, `node scripts/check-domain-depth.mjs` and `node scripts/check-facility-form.mjs` from the repository root. The new assertions compare the effective concept set with the notes, resolve source IDs, render each selected process stage, exercise the two scaled train-fit poses, sample 21 wash positions and check actual cable paths against the desktop openings.

These checks exercise data and geometry. They do not simulate vehicle dynamics, lifting forces, electrical isolation, pump hydraulics, alarm logic or the rules applicable at an installation. The examples use compressed proportions, illustrative timing and selected cable connections. External evidence was sampled. Source ID resolution does not establish continuous URL availability, independent verification of every claim or validation of the fictional scenes by a railway. A qualified local reviewer would need the applicable procedures, design records and operating context before adapting any of this material for work instructions.
