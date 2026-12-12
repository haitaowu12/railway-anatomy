# Station review · Railway Anatomy v11

## Coverage

The review covers the 64 effective station concepts in the catalogue, including station communications, life safety, HVAC, plant, power, controls, platform equipment and accessible travel. Each entry in `dist/review-station.js` identifies something to trace, a limit on the inference and source IDs in the catalogue. The review distinguishes signal origin, command, physical movement and returned indication. The lift descriptions now distinguish the stationary landing frames from the sliding panels.

The 11 primary views account for 31 named variants. Two related reference sections add three more. Physical arrangements and sensor choices are separate from these counts.

| View | Variants reviewed | Teaching distinction |
| --- | --- | --- |
| Station | All, passenger, equipment | Platform and concourse levels, travel versus landing equipment, local plant and public endpoints |
| Station networks | Power, station, building | The interface explorer distinguishes local control, monitoring and permitted requests |
| Fire systems | Detect, notify, water | The alarm chain, passenger warning and hydraulic path answer different questions |
| Ventilation unit | Fan, damper, air handler | A rotating shaft, a position indication and a flow measurement convey different information |
| Tunnel ventilation | Normal, smoke objective | The highlighted zone changes the question being studied. The model does not compute smoke movement |
| Station plant | Electrical, air, water | Loads, coil fluid, drainage and fire-water paths |
| Platform interface | Trainway sensing, boarding mechanism, interspace, platform end | Open edge, half-height and full-height barriers. LiDAR and paired radar are alternative sensing examples. An open edge has no train-to-barrier interspace |
| Accessible journey | Available, outage, alternative, aid required, aid placed | Street access, gate, lift, information and vehicle threshold are separate links |
| JM axial fan | Long case | Rotor, fixed support arms and qualitative through-flow |
| Station lift reference | Landing, travel section | Photographed architectural features and illustrative moving cabin |
| EK-EU damper | Equipment, air path | The product view and the generic duct section have distinct scopes |
| Elizabeth line edge screen | Platform, section | Fixed panels, sliding leaves, upper services and track-side extraction |
| Air handler section | Section | Draw-through arrangement with separate air and liquid paths |

## Corrections to the exhibits

- The two half-height pinions now rotate in opposite directions to match their moving racks. The full-height carriage rollers turn with leaf travel and remain supported at both extremes. Train and platform leaves slide on planes clear of the respective fixed walls and posts. Closed and locked states now require the illustrated endpoints.
- The Elizabeth line infill ends at each opening. It previously crossed both open doorways near ankle level. The illustrative LiDAR head now sits on the trainway side of the glazing and has a return terminating on the represented object.
- The accessible journey uses two through cars docked at different edges of the platform. The stairs meet its upper level. The alternative approaches the second car through its open end. The fare reader, audible information point and tactile approach are visible separately. The boarding plate meets both floor edges and the route continues into the car only in the corresponding views.
- The linked damper panels clear the frame throughout travel. The air-handler fan blades meet their hub and tip ring. Coil and pump connections use fluid fittings. The pump inlet meets its cover and the impeller vanes meet their shroud. Pausing the EK-EU duct comparison preserves the arrow positions and hiding flow traces removes them.

## Public evidence and scope

- [FTA Report 0189](https://www.transit.dot.gov/sites/fta.dot.gov/files/2021-03/FTA-Report-No-0189.pdf) describes the Los Angeles transmitter and receiver pairs. [Siemens ODS-P](https://www.mobility.siemens.com/global/en/portfolio/digital-solutions-software/infrastructure/perception-systems-for-railways.html) describes platform LiDAR. [Wabtec](https://transitworld.wabtec.com/portfolio-platform-doors-gates-gap-protector) describes the distinct interspace problem. The [TransLink longer-train case](https://buzzer.translink.ca/2026/04/how-we-fit-new-longer-trains-into-skytrain-stations-built-40-years-ago/) concerns fleet fit and existing station equipment. These are separate examples.
- [Crossrail engineering paper](https://learninglegacy.crossrail.co.uk/wp-content/uploads/2018/07/7K-009-Engineering-design-of-the-platform-edge-screens-for-the-Elizabeth-lines-tunnel-stations.pdf), figures 2–4, locates the upper wall and extraction duct. [Knorr-Bremse](https://rail.knorr-bremse.com/en/de/stories/newsforum/elizabeth-line/) identifies the curved-platform exception. [Portalp](https://www.portalp-railway.com/en/our-solutions/platform-screen-doors/electronic-door-control-board/) identifies door control and locking information. The two generic drive layouts are teaching choices.
- [TransLink’s Metrotown account](https://buzzer.translink.ca/2017/03/metrotown-station-elevator-is-open-for-business-on-march-24-2017/) describes the passenger connection. The [European Union Agency for Railways guide](https://www.era.europa.eu/system/files/2023-12/PRM_TSI_Guide.pdf) supplies accessibility context within its jurisdiction. The generic journey does not establish compliance at Metrotown or elsewhere.
- [ASHRAE on enclosed vehicular facilities](https://handbook.ashrae.org/Handbooks/A19/IP/A19_Ch16/a19_ch16_ip.aspx) separates normal and emergency ventilation objectives. [ASHRAE on controls](https://handbook.ashrae.org/handbooks/F17/SI/F17_Ch07/f17_ch07_si.aspx) addresses damper behaviour and leakage. The latter replaces an unrelated chapter previously linked under N-ASHRAE-DAMPER.
- [Woods JM](https://www.woodsairmovement.com/media/studoker/usa-jm-tube-axial-fan-range-en-us-v2_3-18may2022.pdf), [TROX EK-EU](https://cdn.trox.de/21ca789fdbe9fa25/91adb51dadb9/ek-01.pdf), [Trane figure 1](https://www.trane.com/content/dam/Trane/Commercial/global/products-systems/education-training/engineers-newsletters/airside-design/admapn064_1217.pdf#page=2) and [KSB volute casing pumps](https://www.ksb.com/en-global/centrifugal-pump-lexicon/article/volute-casing-pump-1117514) support component relationships and selected variants.
- [Scottish Government guidance, §2.10.4](https://www.gov.scot/publications/guide-conversion-traditional-buildings-2/pages/25/) compares central and self-contained emergency lighting. The reference concerns how the fittings receive power. [Eaton](https://www.eaton.com/gb/en-gb/markets/buildings/how-we-drive-building-efficiency-and-safety/safe-evacuation/evacuate/basics-emergency-lighting-systems/testing-and-battery-options-for-emergency-lighting.html) distinguishes self-contained and central battery lighting. [ABB](https://new.abb.com/ups/ups-and-power-conditioning/industries/railway/administrative-buildings-and-stations) discusses railway building UPS applications. The served loads determine which functions receive backup.

## Verification and remaining limits

The checks below execute the project geometry and state logic in Node. They can be repeated from the project directory.

| Command | Result |
| --- | --- |
| `node scripts/check-station-platform.mjs` | 28 checks including signed travel, 101 sampled poses for each door arrangement and 101 damper positions, object return, clear thresholds, pump, fan and all five accessible routes |
| `node scripts/check-station-lift-reference.mjs` | 251 passenger and door positions |
| `node scripts/check-ek-eu-damper.mjs` | 201 poses plus pause and flow-visibility checks |
| `node scripts/check-studies.mjs` | 12 study checks passed |
| `node scripts/check-system-diagrams.mjs` | 12 diagram checks passed |
| `node scripts/check-domain-depth.mjs` | 11 checks passed across domains, including the pump cutaway and fixed door guides |

The geometry checks sample selected clearances and interfaces. They do not test every mesh intersection, screen size or label arrangement. CAD tolerances, exact transmission attachments, lift interlocks, platform coverage, evacuation time, fan duty, pump selection and command permissions require installation-specific evidence. The review checked selected public technical references. It did not establish current jurisdictional requirements or independently confirm every legacy external link.
