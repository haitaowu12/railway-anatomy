# Railway Anatomy v11 · Power and network review

## Coverage

The effective catalogue assigns 46 concepts to power and 11 to network. Each has a new observation, a limit on what can be inferred and one or more source IDs in `dist/review-electrical.js`. All 57 assignments matched the merged catalogue. Each cited ID resolved in the source index and appeared on the corresponding concept.

| View | Cases reviewed | Question for the learner |
| --- | --- | --- |
| Railway overview | Movement, power, information | Which connections carry trains, which carry current and which carry messages? |
| Power system | All four supplies | Where is the first conversion, and what completes the supply circuit? |
| Substation | All four supplies | Which stages disappear when the railway takes AC directly from a feeder transformer? |
| Guideway | All four supplies | Which surfaces carry wheel loads, collect energy or provide a return? |
| Electrification chain | All four supplies, equipment and connections | Can you find the line-side return without passing through the motor? |
| Switchgear | DC feeder, generic three-phase supply, ABB UniGear ZS1 example | Which parts switch current and which transmit mechanical force? |
| Transformer | Construction and ideal single-phase cycle | Why does peak sinusoidal flux coincide with zero induced voltage? |
| Rectifier | Construction and ideal six-pulse cycle | Which conducting leg changes at each handover? |
| REC-D cabinet | Integrated disconnect | How do the semiconductor assemblies, cooling surfaces and disconnect differ in function? |
| Cast-coil transformer | Physical example and separate district circuit | Which winding connections would need a manufacturer diagram? |
| Substation building | Exterior and gallery | Which electrical connections cannot be inferred from the cabinet order? |

The four supply examples are fourth-rail DC, third-rail DC, overhead DC and overhead AC. The shared profile checks also cover the vehicle and bogie, with both rotary and linear induction propulsion. A comparison of supply choices holds the propulsion choice fixed.

## Corrections and examples

- **Turnback and motion.** The former straight beyond the terminal junction was shorter than one illustrated train. The revised single tail track fits either two-car train clear of the modelled junction. The wheel rotations now follow distance travelled in both directions. The animation stops at the terminal platforms. The tail track illustrates the separate reversal function described by [Metrolinx](https://www.metrolinx.com/en/projects-and-programs/scarborough-subway-extension/an-update-on-the-latest-work-happening-at-sheppard-and-mccowan). The fictional railway omits route release, train protection margins and a reversal sequence.
- **Fleet and depot.** [TransLink’s Edmonds upgrade](https://buzzer.translink.ca/2026/05/laying-tracks-for-tomorrow-inside-skytrains-omc-overhaul/) included a cleaning and inspection building extension of about 28 m to accommodate a full Mark V train. This illustrates how a change of fleet can affect several facilities. The overview is an invented layout.
- **Conversion and circuit closure.** The AC connections scene now separates the onboard transformer, line converter, DC link and motor inverter. The return branches at the primary circuit. The three DC cases show a DC-side return. A separate substation terminal keeps the return line distinct from the outgoing feeder. During braking, the recipient is either another load or a resistor. A return conductor closes the circuit and does not describe where the energy is used.
- **Bonding.** The revised explanation distinguishes the normal traction return from protective bonding. [Siemens Mobility](https://www.mobility.siemens.com/global/en/portfolio/rail-infrastructure/electrification/planning-and-consulting.html) describes project studies of return current, rail potential, touch voltage and stray current. The simplified paths cannot establish safe access, electrical isolation or an earthing design.
- **Collector variants.** [TfL’s composite layout](https://foi.tfl.gov.uk/FOI-3494-2526/G3212_Redacted.pdf#page=4) places a conductor between the running rails. The app stacks two conductors to one side. [Network Rail’s third rail](https://www.networkrail.co.uk/our-work/looking-after-the-railway/track/third-rail/) uses top contact. The model uses side contact. The examples compare functions without claiming the geometry of either network.
- **Transformer.** The obsolete direct PDF link now opens the [MIT OpenCourseWare textbook resource](https://ocw.mit.edu/courses/res-6-002-electromagnetic-field-theory-a-problem-solving-approach-spring-2008/resources/res6_002_s_08_coursetextbook_pdf/). See chapter 6, printed pages 413–416, figure 6-13. In the app the normalised flux is sin θ, primary voltage is cos θ and secondary voltage is 0.5 cos θ for matching polarities. The ideal 2:1 example does not specify a photographed unit.
- **Rectifier.** Following the [Plexim three-phase bridge example](https://docs.plexim.com/plecs-demos/basic-topologies/three-phase-diode-bridge-rectifier/), the diagram assumes balanced phases, continuous conduction, ideal diodes and zero source inductance. The instantaneous DC voltage is the highest phase voltage minus the lowest. With the chosen phase origin it reaches √3/2 of its peak at 0° and every 60° thereafter, and its peak 30° later. The six handover buttons show the incoming pair and explicitly identify tied phases. Real commutation can involve overlap.

## Reproducible checks

| Check under `scripts/` | Observed result |
| --- | --- |
| `check-network-traces.mjs` | Two trains fit the modelled berth separately. All 32 running wheels follow railhead height, distance and rewind. Both parked loads connect to both buses. Network overlay stages and replay passed. |
| `check-power-interfaces.mjs` | Three overhead spans, carbon strip contact, dropper endpoints, six phase handovers and crests, eight braking destinations, stale diagram guards and four circuit topologies passed. |
| `check-electrification.mjs` | 48 combinations of view, supply and propulsion passed, including collector alignment, circuit separation and profile resets. |
| `check-studies.mjs` and `check-system-diagrams.mjs` | 12 checks in each suite passed, including model visibility and diagram endpoint resolution. |
| `check-interactions.mjs` | Playback, crowded pins, ideal transformer relationship and bridge intervals passed. |
| `verify-power-browser.cjs` | Chromium passed all four same-tab search transitions between transformer and rectifier and 36 paused readings at 1220 and 390 CSS pixels. The update guard rejects a frame belonging to a different mounted diagram. |

The browser review also sampled 29 equipment configurations across the 11 views above and phone presentations of the overview and both electrical principles. A separate Chromium pass selected all 30 nodes across the four supply connection diagrams (nine AC, seven in each DC case). Every selection opened its matching component, retained its supply profile and kept the diagram visible. These are visual and functional checks of a teaching model. They do not establish installation clearances, protection settings, power-system ratings, train performance or compliance with a particular railway’s rules. The evidence review checked the revised claims and examples. It did not requalify every inherited source or certify the design.
