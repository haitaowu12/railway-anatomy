# How the research informed v14

A single GPT-6 Pro research request covered the 11 facility types, six teaching journeys, mechanics, electricity, monitoring, accessibility, environmental services, maintenance evidence and learner validation. It returned 48 possible activities and a register of 22 sources. The response provided leads. The application has its own 42 numerical experiments and six paired evidence exercises. These are separate inventories.

## What changed after checking the sources

| Journey | Source and locator | How to read the comparison |
| --- | --- | --- |
| Traction | [Kobayashi et al., 2020](https://www.jstage.jst.go.jp/article/ieejjia/9/1/9_92/_article), abstract, and [Cressall](https://www.cressall.com/applications/rail-traction-dynamic-braking/), dynamic braking | An accelerating train can receive energy from another vehicle. The 8 kWh example uses ideal transfer and a hypothetical store. A braking measurement alone leaves grid export unresolved. |
| Movement | [Mitsubishi Electric](https://www.mitsubishielectric.com/traffic/products/operation/), radio train control, wayside and onboard functions | The product example explains the data exchange. Two invented motion histories share one original report. The difference after five seconds follows from prescribed motion. |
| Access | [ORR review](https://www.orr.gov.uk/communications-between-stations-when-assisting-passengers), executive summary | Compare a boarding message with evidence of assistance at the destination. The published findings concern five British stations. The comparison illustrates the evidence gap and prescribes no local process. |
| Maintenance | [RAIB report 03/2015](https://www.gov.uk/raib-reports/derailment-of-an-empty-passenger-train-at-paddington-station), findings on uneven wheel loading. [ORR guide to ROGS](https://www.orr.gov.uk/guide-rogs/8-entities-charge-maintenance-ecm), section 8.10, functions 3 and 4 | An indirect geometric check can miss a loading problem. The app uses a separate static example and an illustrative maintenance record. Technical completion, return and allocation ask different questions. No universal signatory count follows. |
| Control | [OPC UA Part 4](https://reference.opcfoundation.org/specs/OPC-10000-4/7.11), 7.11.3–4 | The time a value last changed can differ from the time a server last knew it was accurate. Compare this case with the experiment’s periodic samples. A restored link also leaves historical gaps and responsibility open. |
| Building services | [ASHRAE chapter 21](https://handbook.ashrae.org/Handbooks/S16/SI/s16_ch21/s16_ch21_si.aspx), fan and system curves. [EnergyPlus 25.2](https://bigladdersoftware.com/epx/docs/25-2/engineering-reference/basis-for-the-zone-and-air-system-integration.html), zone heat balance | Holding total flow constant can hide a different branch distribution. The classroom split assumes continuity. A fan rating cannot supply an installed operating point on its own. The steady hall calculation omits storage, humidity and interzone effects. |

For installation evidence, see the [station, tunnel and guideway](../v14-civil-models.md), [control, backup, substation and communications](../v14-control-models.md) and [workshop, stores, wash and station plant](../v14-depot-models.md) notes. No ownership-specific capacity, clearance, emergency threshold, site plan or takeover time is inferred. Recovery of a volume of wash water also leaves water quality and permitted use unresolved.

## Link review on 12 December 2026

The [HTTP register](link-check.json) groups 349 distinct URLs after stripping fragments. It includes the catalogue, facility precedents, cases, chapter readings, experiments, comparisons and alternatives. The audit retained prior same-day successes and retried unresolved or new URLs. It checks response headers and at most the first 35,000 bytes. There were 315 HTTP 200 responses. Among the other 34 there were 22 HTTP 403, ten missing usable responses, one HTTP 406 and one HTTP 202. No remaining HTTP 404 was observed. An obsolete EnergyPlus address was replaced for both affected studies.

A [separate text review](reading-review.json) found readable material for 24 of the original 31 inconclusive URLs, including the [door exchange study](https://journals.sagepub.com/doi/10.1177/03611981241240762) and the [wheel monitoring paper](https://www.mdpi.com/1424-8220/23/4/2138). The readings support the choice of variables and phenomenon. The numerical examples use invented conditions.

- The search index surfaced text for F20, OC11 and MD11. Direct requests were inconclusive. The supplemental EUR-Lex page asked for reader verification.
- For CI10 the [manufacturer lesson](https://www.grundfos.com/uk/learn/ecademy/all-courses/lc-level-controllers/an-introduction-to-the-lc-level-controller) distinguishes the compact and cabinet controllers. The original PDF remains open for checking.
- For E03 the [publisher index](https://rb.indianrailways.gov.in/public/cms/viewContents?documentMasterId=13455) lists the booklet for 2019–20. Its full text remains unconfirmed. For RDX05 the indexed [HTML report](https://www.tsb.gc.ca/eng/rapports-reports/rail/2023/r23d0108/r23d0108.html) covers the affected lighting, doors and communication in section 1.3.
- These last three alternatives were added to the app. They account for the increase from 31 to 34 inconclusive automated requests. The notices stay visible because access may vary. The total 349 includes those alternatives.

The review distinguishes finding a document from verifying every passage, figure and inference. The remaining editorial work includes checking source editions and locators against each study and recording practitioner decisions against the named component and arrangement.
