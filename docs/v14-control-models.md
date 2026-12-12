# Control, backup, power and telecommunications models

These four facilities use illustrative layouts. The references establish functions and component relationships. The room plans, furniture, screen content, cable routes, cut sections, names, assignments and event times are teaching choices. The cases give no site-specific operating, handover, isolation or release instructions.

## How to read the models

| Open in Facilities | What to compare | What the learner can conclude |
| --- | --- | --- |
| Control centre | In Equipment, locate traffic, power, station and communications. In Normal, pause after Section 2 reaches the desk and before it reaches the wall. Compare all four displays in Degraded and Recovery. | The wall summarizes reports. Unchanged feeder and lift indications cannot resolve a gap in traffic reporting. A subsequent section report describes the present and leaves the missing interval open. |
| Backup control | Compare the alternate traffic picture, historical record and assigned scope. Rewind the recovery handover and watch the owner change. | A current indication can coexist with a held supervisory role. In this example a confirmed handover covers a named scope. Recovery leaves the log gap visible. |
| Traction power | Compare the transformer section and rectifier. Trace the permanent positive connection to the collector and follow the running rail back to the negative bus. Switch collector types and repeat the feeder trip. | Conductors stay installed when the illustrated load current ceases. Mechanical position and the reported indication change separately. This single-source circuit omits parallel feeds, stored energy, detailed bonding and protection studies. It cannot establish electrical safety. |
| Telecommunications | Compare the populated second route with the spare entry in the single-route room. Follow the passive patch, switch, gateway, rack power and remote check. | A duct cannot carry a service by itself. The dual case assumes a usable alternate. A link indication alone cannot establish end-to-end availability. Shared dependencies and actual physical diversity require separate evidence. |

Anatomy exposes representative assemblies including recorder trays, switch electronics, fibre storage and a sector through nested windings. These exploded views show relationships at enlarged spacing. Common item identities and anchors allow a learner to follow a cabinet or desk between scales. Markers show causal order along a simplified path. They measure neither propagation time nor electrical, optical or human performance.

## Public precedents and limits

* [TransLink control centre interview](https://buzzer.translink.ca/2023/11/translink-podcast-step-inside-the-skytrain-control-centre/), opening exchange with Ron Wainwright. Train operation, power supervision, communications, announcements and alarms give context to the four example desks. The station desk and the staffing split are illustrative.
* [Crossrail human factors study](https://learninglegacy.crossrail.co.uk/documents/a-people-centred-design-human-factors-integration-of-the-crossrail-route-control-centre/), introduction describing the Route Control Centre suite and backup facility, and [VolkerFitzpatrick project description](https://www.volkerfitzpatrick.co.uk/en/projects/crossrail-back-control-facility-and-tuca-training-facility), backup facility scope. These support differentiated operational and supporting spaces and separate fallback provision. [HSE shift handover](https://www.hse.gov.uk/humanfactors/topics/shift-handover.htm), key principles, supports communicating and cross-checking information. The ownership sequence is a constructed case.
* [Transport for NSW, TS 03792, Traction Power Substations](https://standards.transport.nsw.gov.au/_entity/annotation/3ac3825c-8644-17fc-b721-e948fdc866c3#page=17), version 1.0, pp. 17, 19 and 23–24. Compare traction feeders and rail return with separate control, battery and reporting functions. [BART substation overview](https://www.bart.gov/about/projects/substations), entry on third rail and contact shoes, provides the second collection example. The examples combine distinct precedents without implying interchangeability on a real train.
* [Schneider Electric transformer introduction](https://www.se.com/us/en/work/featured-articles/what-is-a-transformer/), “How do transformers work?” identifies the core, insulated windings and magnetic coupling. The cut sector is one possible arrangement. It makes the distinction between transformer windings and rectification visible. Winding dimensions and the exposed internals are schematic.
* [Metrolinx MX-IIT-STD-001](https://assets.metrolinx.com/image/upload/v1737992867/Documents/Engineering/I_IT_Telecommunication_and_Systems_Standard.pdf#page=37), sections 6.2.9.4–6.2.10.1 on fibre enclosure and patch tray connections, and 7.13 on UPS monitoring. [Westermo Lynx 5512](https://www.westermo.com/-/media/Files/Data-sheets/Lynx/westermo_ds_lynx-5512_2501_en_revm.pdf?hash=2E34976BB7FF565EE1DFC37DBBF48927&rev=4f4779d5c48049bb9b340413f3aaa35c), revision M, pp. 1–2, illustrates copper, optical module and power interfaces. [Rittal VX IT 5310.118](https://www.rittal.com/lt-en/products/PG20231215ITI101/PG20240402ITI203/PRO106268?variantId=5310118), product mounting and roof details, informs the cabinet. Circuit boards and patching are generic.

## Reproduction

Run with Node 24 from the project root.

    node scripts/check-control-models14.mjs
    node scripts/check-facilities.mjs

The focused test checks visible scene-graph labels at selected instants, rewind, moving markers, installed components, alternate-route presence and collector bounding surfaces. The broader test exercises the facility catalogue, selection and poses. Neither test judges rendered text legibility, real-device interaction, engineering tolerances, human factors compliance or the accuracy of every component. Browser and physical-device evidence should be recorded separately.
