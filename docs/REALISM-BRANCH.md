# Equipment realism

This branch adds the studio renderer to the atlas's existing equipment scenes and retains the illustrated renderer for compatibility. The same model tree drives labels, pick targets, cutaways, separation and animation. Logical, electrical-principle, process and evidence views retain their own representations. In the current inventory, 86 of 142 configurations across 58 routes default to equipment; an equipment render does not turn a schematic model into an as-built one.

## Asset coverage

| Family | Physical detail on this branch | Remaining fidelity work |
|---|---|---|
| Track and turnout | Metallic running surface separate from the weathered rail web and foot; track seating aggregate; distinct rail-seat clip, shoulder, pad and insulator; turnout and crossing geometry retain the existing motion checks. The trackside point-machine specimen exposes 16 groups, below-foot links, gauge-side attachments, reverse throw and withheld indication. | Stock-rail profile, crossing castings, rail seats and turnout variants need configuration-specific drawn/photo comparisons before claiming supplier fidelity. |
| Vehicle and running gear | Installed disc, caliper and pad interfaces; flat annular friction faces; piston, crank, rods and air-treatment separation; compressor motor cooling fins and dished receiver. Vehicle cutaway and bogie/door/HVAC/LIM studies retain named parts and motion. | Vehicle and door hardware, bearings, suspension, traction motor and collector need a matched two-view source comparison for each model being represented. |
| Traction power | Transformer core, windings, bushings and separated interfaces receive a close-up. Switchgear, rectifier and distribution remain explorable where physical context is useful. Electrical principles still use diagrams. | Model specific switchgear, rectifier cooling stacks, supports and terminations from one documented configuration before a hardware likeness claim. |
| Detection and signalling | Existing track-circuit, axle-counter and balise equipment use shared lighting; the separate point-machine specimen distinguishes the drive, lock and detector. | Add equipment-level photo/section checks for mounted sensor bodies, return cable and cabinet interfaces. Interlocking logic is not a physical assembly. |
| Station and platform | Source-led pump and axial-fan close-ups; individual rotor, casing, shaft and support interfaces; pitched fan blade loft. Existing platform, lift, ventilation and fire-system cases remain separate. | Platform door hardware, lift guides, dampers and air-handler panels need reference-matched details. Do not infer pressure, airflow or equipment performance from render motion. |
| Communications and OCC | Rack close-up shows mounted equipment, separate power, bonding and data; existing physical workstations and service diagrams remain distinct. | Verify console and actual rack layouts before replicating a named facility. Keep information routes separate from representative cable dressing. |
| Depot and facilities | Lathe still includes the actual axle selected by the teaching model. Existing lifting, wash and shop arrangements use the studio view without inventing new maintenance steps. | Reconstruct a documented lathe, jacks, wash and condition-monitoring installations; verify supports before detail styling. Whole-network scale remains illustrative. |

The switch specimen is a teaching reconstruction from [Alstom EP 3412535 A1](https://patentimages.storage.googleapis.com/78/f7/46/808f9f0df86bef/EP3412535A1.pdf), separate from the existing four-rod case. It omits the auxiliary maintenance plate/latch and does not establish the actual drive coupling, dimensions or identity of a commercial machine. The section and conservative swept checks apply only to this teaching geometry. For other assemblies, start with the atlas's linked sources. Examples: [Network Rail track](https://www.networkrail.co.uk/our-work/looking-after-the-railway/track/), [Knorr-Bremse brake actuation](https://rail.knorr-bremse.com/en/ca/portfolio/products-and-systems/braking-systems/actuation/), and [KSB volute pump anatomy](https://www.ksb.com/en-global/centrifugal-pump-lexicon/article/volute-casing-pump-1117514).

## Review and rebuild

The studio gallery is at `studio/index.html` within the build. Its seven equipment stills are Cycles renders of the same branch geometry in inspected poses. The eighth, the trackside switch-machine still, comes from the corrected source trial and uses the same version of the specimen mesh. No raw third-party photographs are shipped. The local browser substitutes only the renderer; labels, chronology and physical mechanisms use the same source state. On a narrow layout the studio caps pixel density and shadow resolution. An illustrated view remains available if WebGL is unavailable or is lost.

- `npm run check`, `npm run build`, `npm run check:release` (Node 24).
- `node scripts/switch-specimen/build.mjs` checks the released specimen against the editable geometry; add `--write` when intentionally updating it. `node scripts/switch-specimen/verify.mjs` checks apertures, cavity, locking recesses and detection neck geometrically.
- `node scripts/export-studio-scenes.mjs /tmp/equipment-stills`, then Blender 4.5+ `-b --python scripts/render-studio-scenes.py -- /tmp/equipment-stills` rebuilds the seven posed source scenes. Convert the PNGs to optimized JPEG before copying into the gallery.
- For browser review, serve `build/` in an isolated local HTTP session and run `CAPTURE_DIR=/tmp/anatomy-captures ROOT_URL=http://127.0.0.1:8836 DEBUG_PORT=9239 node scripts/check-studio-browser.mjs` against a dedicated debugging-enabled Chrome instance. Do not use a personal browser profile for the test.

When promoting another model to equipment-realistic, require both neutral reference angles and a close-up through the highest-risk spatial interface before lighting. Check the moving and stationary sets, actual sweep and correspondence, the 390 px view and reduced motion. A brighter shader or more triangles is not evidence of likeness.

## Branch verification

Build `657041eb9e52dbb9`: 42 aggregated local checks passed and the release checked 176 versioned dependencies. The specimen clearance test passed 27,876 assertions across the three bars, both directions and both mismatch conditions. Mesh regeneration matched the checked-in specimen byte-for-byte after decompression, and ten independent ray/shape checks passed.

The release build completed 22 Chrome check groups with no reported application or resource errors. The switch journey, photo/3D switch, gallery, specimen controls and reduced-motion behavior were exercised at desktop and 390 px. Fourteen other desktop equipment routes loaded and were captured for review. A deliberate WebGL context loss led to the illustrated version of the same lesson. This does not establish performance on the user's phone or photographic fidelity of unreviewed equipment.

## Expanded review build

The equipment directory opens all 87 equipment configurations directly. Platform links include the physical edge required by each case. The directory does not turn logical, process or evidence views into equipment scenes.

- **Wheel detection:** a sealed wheel head, under-foot claw, continuous rails and a pluggable lead reflect the visible arrangement in the [Frauscher Denmark case, p. 2](https://a.storyblok.com/f/290506/x/8140e9cb72/2024-08-frauscher-denmark-case-study-renewal-signalling-fadc-rsr123-en.pdf#page=2). Use Wheel head to frame the hardware without the explanatory overlays. The model of section state uses a separate synthetic passage equation. The complete passage ends 2 entered, 2 exited; the stopped case ends 2 entered, 1 exited and occupied. No real detection settings or device internals are inferred.
- **AC cabinet:** the supervisory, apparatus and cable front sections follow the visible zoning in [ABB UniGear ZS1, p. 9](https://library.e.abb.com/public/288e35c43e6f41ab85779efc2feb8600/UniGear%20ZS1_Catalogue_EN_1YHA000372_REV%20A%2011-2023.pdf#page=9). The cutaway still uses the atlas's generic three-phase teaching interior; the DC feeder is unchanged.
- **Track and rolling stock:** new path-traced exhibits show the profiled rail on its fastening, the full LIM teaching bogie with its supports, and the installed-geometry sliding-door drive. The multi-material exporter retains the rail head, web and foot; the rail-seat render fails rather than silently dropping its rail. The bogie is not a reconstruction of a particular fleet or the Ottawa Iponam assembly.
- The gallery has 13 exhibits with 14 renders. Visual fidelity varies by equipment. These are educational views, not as-built, fabrication or operating evidence.

Run `node scripts/check-mounted-sensor.mjs` for independent shuffled-seek, contact-clearance and route checks. Run `FOCUS=point,specimen,detection,gallery,atlas,fallback,all-equipment node scripts/check-studio-browser.mjs` with the browser settings above. The built release is the deployment input; the owner-only Site uses a separate repository and does not update the public preview.

## Main view and yard upgrade

The main railway now has profiled straight rails, tangent-oriented curved sleepers and rail offsets, platform furnishings and station access details, plus track-adjacent roads and visible maintenance-shed structure. Movement now includes timed stops at three platforms rather than a train rocking in place. Overview and depot reference imagery is credited in NET02 and NET05; it supports appearance cues, not the fictional scene layout.

The depot overview and yard show road markings, area lights, corrugated metal roofing and a cutaway shop elevation. The reception and dispatch variants roll separately with the existing axle animation; the handover vehicle stays fixed. Castings, electrification clearances and facility dimensions are not inferred from those views. These additions do not establish an OEM likeness or an as-built facility.

Remaining fidelity gates: source-matched details for representative bogie, door drive, switchgear interiors, wash and lifting equipment, building services, and control/communications hardware. Match the specific equipment and viewpoint before labelling an asset as matched. Preserve schematic views for functional relationships where a physical model would be misleading.

## Depot equipment close-ups

- **Vehicle lift:** The column and top drive use the public workshop photograph in the Pfaff workshop-equipment catalogue, p. 6 (D12). The modeled saddle maintains geometric contact during the illustrated lift, with both bogies remaining at track height. The mounting, internal mechanics and dimensions are not claimed to be a specific Pfaff installation.
- **Mobile wash:** The mobile example uses two track-mounted side gantries, each with its own brush, arm and spray manifold, following the arrangement described by Aquafrisch (D13). The rigid frames stay outside the stationary carbody; the brushing path and simplified motion do not prescribe a wash programme. Drive-through and recovery remain distinct views.

## Photographic precedents for overview and depot

[The original Edmonds station photographs](https://www.subwaynut.com/canada/vancouver/expo_line/edmonds/index.php)
show side platforms connected above the running tracks. The fictional overview
now uses paired side platforms, a separate bridge with stairs and access
towers, and coupled cars rather than single block vehicles. The near and far
platforms clear the carbody at tested intermediate motion positions; the
footbridge clears both tracks. The application keeps the same movement,
power and information routes.

[TransLink's depot overhaul](https://buzzer.translink.ca/2026/05/laying-tracks-for-tomorrow-inside-skytrains-omc-overhaul/)
and [Northwest's public yard photograph](https://commons.wikimedia.org/wiki/File:SkyTrain_Edmonds_Operations_and_Maintenance_Centre.jpg)
support three visible cues: coupled consists on parallel roads, tall area
lighting, and the wide workshop apron/frontage. The scale, cars, track
layout, and operational arrangement are authored teaching geometry. No photo
pixels, copied textures or surveyed layout are in the package.

Matched in-app browser comparisons used the same isometric preset and desktop
viewport in the previous build f4deeb628e044d7d and candidate 02cfdf06965a5949.
The side-platform and bridge silhouette, multi-car stabling and distinct
workshop/apron read at the overview scale. The broad geometry and materials
still look like an interactive teaching diorama, not a photograph. Verified
the middle-stop selection, depot navigation and the explicitly selected
illustrated fallback; no physical phone test.

## Three reference-led equipment comparisons

| Compare in the atlas | What the source establishes | What the exhibit tests |
|---|---|---|
| Component maintenance → Sliding-plug door, alongside Door rig | IFE RLS product text and double-leaf product image (MD10): one upper guide serving glazed leaves with both transverse and longitudinal movement. | The leaves clear the body before sliding and reseat on return. Actual model swept against the body at 201 sampled poses. The drive envelope, links and timing are illustrative. |
| Wheel & bogie shop → Inboard bearing cartridge | TSB advisory 617-02/21 (MD11): Fig. 2 identifies the Iponam case; the text referring to Fig. 3 establishes the two inboard cartridges, two bearing rows per cartridge and outboard wheels at their hubs. | Rotating axle, hubs and wheels are distinct from the stationary cartridge outer housing. Sectioned rings reveal bearing-row placement. Fig. 3 itself was not visually verified; no spline, roller or OEM fit fidelity is claimed. |
| Switchgear assembly → ZS1 cabinet section | ABB's single-level UniGear ZS1 catalogue section: upper front low-voltage bay, rear upper busbars, front breaker truck, lower rear cable bay and top duct. | Section/restore keeps the cabinet and generic AC/DC examples separate. Inspect the three-pole breaker apart from the fixed bays; geometry is not a wiring, clearances or operation model. |

Desktop images were inspected and representative sequence/section controls were exercised in the 390 px browser viewport. The established depot rigs and generic three-phase and DC switchgear remain selectable. These are source-informed teaching exhibits, not manufacturer replicas. Next physical subjects needing their own verified counterparts include station plant and platform machinery, telecom racks and OCC consoles.

## Station reference comparisons

The **Elizabeth line edge screen** compares one common reference assembly
in two views. Use *Platform face* for doors, fixed infill, curved lining and
information header; use *Track-side section* for the support frame and
separate over-track duct. Public Crossrail figures 2–4 and the Knorr-Bremse
installed-module account establish the layout. The door sequence is
illustrative and does not describe the railway's control system.

The **Air-handler cutaway** follows Trane's published draw-through layout:
angled filtration, distinct heating and cooling coils, a condensate tray
and downstream supply fan. The moving cue follows the path through the
bays rather than measuring airflow. It is not a named rail installation.

The [coverage register](REALISM-COVERAGE.md) separates the remaining
facility, equipment and mechanism comparisons from schematic lanes.

### Rack enclosure and control workplace

- [Rittal VX IT 5310.118 technical views](https://www.rittal.com/imf/none/3_9121/5310118_Technical_details_EN/), pp. 1–2: nominal 600 × 2000 × 1200 mm cabinet, one vented front leaf, split vented rear leaves, roof entry and two mounting levels. The illustrated 465 mm horizontal fastener spacing and 720 mm level spacing are distinct from the enclosure and nominal rack-size dimensions. Internal devices, ventilation details and cable dressing are illustrative, not a vendor assembly specification.
- [Network Rail NOC](https://www.networkrail.co.uk/stories/whats-the-national-operations-centre-and-how-does-it-help-passengers/), in-article control-room photograph: task monitor banks are in front of a higher shared display wall. [Crossrail human-factors case](https://learninglegacy.crossrail.co.uk/documents/a-people-centred-design-human-factors-integration-of-the-crossrail-route-control-centre/) supports reviewing layout from the workplace. The two camera angles use one fictional room section with synthetic displays; dimensions, tallies and layout do not describe either installation.
- The rack's front and rear camera options use the same closed geometry. Each leaf swings around a fixed hinge on its own side; the payload and frame do not move. Cutaway removes the near side panel, not the moving leaves. The seated room view retains the physical desk and walls of the overview.

### Named running rail and ballastless seat

- [60E1 dimensioned section](https://www.voestalpine.com/highperformancemetals/argentina/app/uploads/sites/264/2024/09/voestalpine-60E1.pdf): 172 mm height, 72 mm maximum head width, 16.5 mm web and 150 mm foot. The modeled perimeter samples the established section features and is not the manufacturing profile.
- [KE1/4 MOST fastening](https://www.voestalpine.com/railway-systems/en/products/ke-1-4-most-rail-fastening-systems/): the assembled/component views and 2024 datasheet establish the ballastless pairing with the 60E1 rail and the nominal rail inclination. Materials, contours and interfaces distinguish the moving inspection parts from the fixed support. Other parts and thicknesses are illustrative. Existing ballasted, direct-fixation and turnout studies remain separate.

### Fixed-crossing wheelset close-up

[Milosevic et al., Figures 1, 3 and 8](https://www.mdpi.com/1424-8220/22/3/1012)
establish the relationship of the check rail, wheelset, wing and nose in a
VAD 131 crossing-panel study. [Torstensson et al., Figure 2](https://research.chalmers.se/publication/511438/file/511438_Fulltext.pdf#page=4)
shows one trailing transfer with an intermediate shared-support region. This
exhibit traces the facing direction, wing to nose. It shows one geometric
example, not a reconstruction, contact solver, or statement of transition
location, forces, installation clearances or performance. The opposite tread
continues to bear on its running rail; the check rail is a lateral surface.
The geometry suite samples 161 positions, checks the selected flange lane,
and requires both opposite tread and a crossing-side surface throughout.
The full turnout, diamond and 60E1 seat remain separate.

### Secondary suspension cutaway

[ContiTech's DE202011110308U1, Fig. 1 and description](https://patentimages.storage.googleapis.com/f5/3d/0f/cbfd5bdfae0c86/DE202011110308U1.pdf#page=7)
show the cover cavity, rolling bellows, lower rim and two elastomers. The
section distinguishes the air-supported state from contact of the internal
cover-mounted stop with the lower rim. Both paths retain the same lower
series spring. The cover and stop move together; the mating seat does not
move. No dimensions, rates, forces or vehicle installation are asserted.
This example is separate from the generalised bogie and the Iponam cartridge.

### Axle-disc caliper

[Knorr-Bremse P-1265 p.3](https://rail.knorr-bremse.com/media/2000-products/product-broschures/p-1265-wheelact-axleact.pdf#page=3)
shows the axle-specific WZT in the left figure; the other two images are
wheel-disc variants. The WZT silhouette, ribbed compact body and top mount
inform the exterior. The annular disc, illustrative carrier detail and
bogie-side fixture do not identify a vehicle installation. The pads remain
separate from the fixed carrier: the sequence closes and restores each gap
with the wheelset stationary. The brake applies no simulated force or
performance. Existing generic bogie and depot brake examples remain intact.

### Yard materials and train fit

[TransLink’s May 2026 OMC upgrade article](https://buzzer.translink.ca/2026/05/laying-tracks-for-tomorrow-inside-skytrains-omc-overhaul/) distinguishes a new shop from the separate cleaning/inspection building extension. Its interior photo shows track pits, pale steel portals and wall glazing, high yellow members and retractable services. The [operator’s late-2024 aerial](https://buzzer.translink.ca/2025/01/steel-topping-ceremony-celebrates-milestone-as-skytrain-expansion-continues/) informs muted roofs and blue metal frontage, not a final layout. The project keeps these as appearance cues; neither current placement nor fleet fit is reproduced. The fit lesson changes the far building and pit ends while holding the same train and approach constant. A clearance or operational approval cannot be inferred from the comparison.

### Underfloor wheel lathe

The [Hegenscheidt-MFD U2000-400 brochure, p.1](https://www.hegenscheidt.com/fileadmin/hegenscheidt/2_maschinenportfolio/1_Maschinen_zur_Radsatzbearbeitung/1_Unterflurmaschinen/Typ_U2000-400/2019_HMFD_Flyer_U2000-400_EN.pdf#page=1) shows the bilateral bed, side external heads, access steps and central panel. [BLS](https://www.bls.ch/en/unternehmen/drittkunden/instandhaltung-rollmaterial/schienenfahrzeuge/unterflurdrehbank) documents a real below-rail application and lists both U2000-400 and type 105; the installation photo is not used to identify the machine configuration in a named workshop. The selected close-up separates fixed bed and profiling slides, paired tangent rollers and a measuring head. Roller geometry and head travel are illustrative, not the machine's design, cutting programme or setup. The generic under-vehicle and separate removed-wheelset alternatives remain.

### REC-D rectifier enclosure

[Sécheron REC-D D04, p. 6](https://www.secheron.com/wp-content/uploads/2026/08/SG825863BEN_D04_Brochure_EFFICIENT_REC-D_07-2026.pdf#page=6), lower photograph, establishes the paired vented doors, upper diode blocks and separate lower disconnect. The upper photographs on the same page depict other variants and are not blended into this scene. The exterior animation only moves the two virtual doors; the blue convection markers explain heat transfer at fixed fins without predicting flow. The lower compartment is not operated. Terminal regions are illustrative, and the previously qualified six-pulse lesson remains separate.
