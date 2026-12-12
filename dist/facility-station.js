// The stations share a teaching route and equipment identities. Each is a
// composite arrangement with its own relationship to the street and rail.
const arrangements = {
  underground: { concourse: -3.55, platform: -8.1, roof: 2.8 },
  elevated: { concourse: 3.35, platform: 8.2, roof: 11.6 },
  'at-grade': { concourse: 4.45, platform: 0, roof: 3.42 },
};

const material = {
  stone: 0xd8d4c9, terrazzo: 0xf4efe4, concrete: 0xa6a9a6,
  kerb: 0xbeb9a9, slate: 0x61788a, graphite: 0x243945, track: 0x39464d,
  frame: 0x314451, glazing: 0x86aeb9, trim: 0xbfd5d6, steel: 0x84949a,
  dark: 0x152d3c, porcelain: 0xe8e8e0, timber: 0xa27d5b, green: 0x52796a,
  tree: 0x62886d, yellow: 0xddb74e, amber: 0xe49a41, blue: 0x2879b5,
  cyan: 0x70d1cd, warm: 0xffe4b4, grass: 0xa0ac91, earth: 0x948572,
};

const assets = {
  interchange: ['Bus interchange', 'A sheltered bus arrival connects to the station entrance by a continuous paved pedestrian approach.'],
  entrance: ['Street entrance', 'The stationhouse brings the forecourt, steps and entrance lift together. The entrance lift connects the public street with the concourse.'],
  'fare-line': ['Fare line and concourse', 'Ticket equipment, readers and a supervised wide gate sit across the boundary between the unpaid and paid concourse.'],
  escalators: ['Escalators and fixed stairs', 'The pair of escalators and their adjacent fixed stair carry ordinary circulation between levels. The step-free journey uses a lift.'],
  'lift-a': ['Primary platform lift', 'Guide rails constrain the moving cabin. The car doors move with it, while the landing doors stay at their respective floors.'],
  'lift-b': ['Alternate platform lift', 'This model gives the same platform a second lift by a different approach from the paid concourse.'],
  platform: ['Platform and tactile edge', 'The waiting area and tactile edge provide separate cues before the train threshold.'],
  'train-door': ['Train doorway', 'Floor height, horizontal gap and any boarding aid determine whether the final transfer is usable. This generic car illustrates a bridging plate at one doorway, with compatible levels assumed.'],
  staff: ['Staff room and support corridor', 'A staffed counter opens onto the concourse. A separate door on the right leads to the rear gallery, crew room and plant access hatches.'],
  'building-services': ['Plant rooms and service routes', 'The air handler, feeder cabinets, ductwork and lighting represent separate systems with identifiable interfaces through the building.'],
  egress: ['Protected stair', 'A separate enclosed stair connects the platform with a dedicated external exit in the teaching layout.'],
};

function buildStation(k) {
  const { T, root, group, box, cylinder, sphere, path, sign, item, fit, update, flow, person, level, scenario, variant } = k;
  const spec = arrangements[variant] || arrangements.underground;
  const { concourse: c, platform: p, roof } = spec;
  const buried = spec === arrangements.underground;
  const grade = spec === arrangements['at-grade'];
  const cut = level > 0;
  const detail = level >= 2;
  const section = level === 3;
  const moving = level >= 4;
  const alternate = scenario > 0;
  const selectedLift = alternate ? 'lift-b' : 'lift-a';
  const xA = -2.65, xB = 8.55;
  const liftZ = 4.63;
  const station = group(root, 'station-building');
  const site = group(root, 'station-site');
  const mk = (id, at, anchor) => item(station, id, ...assets[id], at, anchor);
  const beam = (parent, a, b, width, depth, color, name) => {
    const from = new T.Vector3(...a), to = new T.Vector3(...b);
    const delta = to.clone().sub(from);
    const centre = from.addScaledVector(delta, .5);
    const part = box(parent, [width, delta.length(), depth], centre.toArray(), color, name);
    part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
    return part;
  };
  const frames = (parent, [x, y, z], w, h, d, color = material.frame) => {
    for (const u of [-w / 2, w / 2]) box(parent, [.075, h, d], [x + u, y + h / 2, z], color);
    for (const v of [h - .045]) box(parent, [w, .09, d], [x, y + v, z], color);
  };
  function strip(parent, x0, x1, y, z0, z1, h, color, name) {
    return box(parent, [x1 - x0, h, z1 - z0], [(x0 + x1) / 2, y - h / 2, (z0 + z1) / 2], color, name);
  }
  function floor(parent, limits, y, holes, color, pitch = 0) {
    const [x0, x1, z0, z1] = limits;
    const xs = [...new Set([x0, x1, ...holes.flatMap(h => h.slice(0, 2)).filter(x => x > x0 && x < x1)])].sort((a, b) => a - b);
    const zs = [...new Set([z0, z1, ...holes.flatMap(h => h.slice(2)).filter(z => z > z0 && z < z1)])].sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
      const a = xs[i], b = xs[i + 1], d = zs[j], e = zs[j + 1];
      if (holes.some(h => (a + b) / 2 > h[0] && (a + b) / 2 < h[1] && (d + e) / 2 > h[2] && (d + e) / 2 < h[3])) continue;
      strip(parent, a, b, y, d, e, .25, color, 'structural floor');
      if (pitch && b - a > .45 && e - d > .45) {
        for (let x = a + pitch; x < b - .08; x += pitch) strip(parent, x - .008, x + .008, y + .007, d + .012, e - .012, .009, material.kerb);
        for (let z = d + pitch; z < e - .08; z += pitch) strip(parent, a + .012, b - .012, y + .008, z - .008, z + .008, .009, material.kerb);
      }
    }
  }
  function railings(parent, start, end, atY, color = material.frame) {
    const span = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const count = Math.max(1, Math.ceil(span / 1.55));
    for (let j = 0; j <= count; j++) {
      const x = start[0] + (end[0] - start[0]) * j / count, z = start[1] + (end[1] - start[1]) * j / count;
      box(parent, [.05, .88, .05], [x, atY + .44, z], color);
    }
    for (const y of [.25, .89]) beam(parent, [start[0], atY + y, start[1]], [end[0], atY + y, end[1]], .043, .057, color);
  }
  const entry = mk('entrance', [-16, 0, 8.5], [0, 2.9, .8]);
  const bus = mk('interchange', [-11, 0, 11.45], [0, 2, 0]);
  const fares = mk('fare-line', [-8.7, c, 6.85], [0, 1.4, .45]);
  const escalators = mk('escalators', [-13.6, Math.min(c, p), 4.05], [2.1, 1.5, .3]);
  const primary = mk('lift-a', [xA, Math.min(c, p), liftZ], [0, 2.0, 1.1]);
  const backup = mk('lift-b', [xB, Math.min(c, p), liftZ], [0, 2.0, 1.1]);
  const platform = mk('platform', [12.95, p, 2.15], [0, .65, 0]);
  const train = mk('train-door', [10.35, p, -.015], [5.64, 1.09, 1.48]);
  const staff = mk('staff', [13.25, c, 4.15], [1.6, 1.65, .55]);
  const services = mk('building-services', [2.45, c, 4.0], [.2, 1.9, 0]);
  const escape = mk('egress', [19.4, Math.min(c, p), 7.75], [0, 1.7, 1]);

  // Entrance forecourt, an inset bus stop and the emergency exit at street.
  if (!cut || !buried) floor(site, [-25, 25, 9.2, 14.75], 0, [], material.stone, detail ? 2.3 : 0);
  else {
    floor(site, [-24.6, -7.75, 9.2, 13.72], 0, [], material.stone, 2.3);
    floor(site, [19.56, 24.6, 9.2, 12.75], 0, [], material.stone, 1.8);
  }
  if (!cut || !buried) {
    floor(site, [-25, 25, 14.75, 19], -.11, [], material.track);
    strip(site, -25, 25, .03, 14.64, 14.86, .19, material.kerb, 'street kerb');
    for (let x = -23; x <= 23; x += 4.4) strip(site, x - .87, x + .87, -.098, 16.53, 16.59, .012, 0xbfc0af);
    for (const x of [-3.3, -2.65, -2, -1.35, -.7, -.05]) strip(site, x - .18, x + .18, -.096, 14.84, 18.8, .014, material.porcelain);
  }
  for (const [x, z] of [[-23, 12.9], [-19.6, 12.9], [3.4, 11.75], [11.8, 12.15], [24, 11.25]]) {
    if (cut && buried && x > -7.75 && x < 19.55) continue;
    box(site, [1.55, .31, 1.32], [x, .145, z], material.concrete);
    box(site, [1.34, .075, 1.13], [x, .32, z], material.grass);
    cylinder(site, .11, 1.68, [x, 1.1, z], material.timber);
    for (const [dx, dy, dz, r] of [[0, 2.47, 0, .85], [-.46, 2.15, .18, .59], [.46, 2.08, -.15, .65]]) sphere(site, r, [x + dx, dy, z + dz], material.tree);
  }
  for (const x of [-19.5, -.8, 18.4]) {
    if (cut && buried && x !== -19.5) continue;
    cylinder(site, .065, 3.75, [x, 1.875, 13.18], material.frame);
    box(site, [.66, .12, .32], [x, 3.72, 13.31], material.warm);
  }
  site.visible = !section;
  if (!cut) {
    if (buried) {
      // The below-street box remains visible in front section of the site.
      floor(site, [-25, 25, -11.3, 9.2], .01, [[-23.5, 23.5, -8.4, 9.2]], material.stone, 3);
      strip(site, -25, 25, -.06, -11.3, -8.4, .71, material.earth);
    } else {
      floor(site, [-25, 25, -11.3, 9.2], -.04, grade ? [[-25, 25, -5.78, 1.53]] : [], material.stone, 2.5);
    }
  } else if (!buried) {
    floor(site, [-25, 25, -11.3, 9.2], -.05, grade ? [[-25, 25, -5.78, 1.53]] : [], material.concrete);
  }
  for (const x of [-2.7, 2.7]) {
    box(bus, [.085, 2.58, .09], [x, 1.29, -.7], material.frame);
    box(bus, [.085, 2.59, .095], [x, 1.29, .74], material.frame);
    box(bus, [.22, .10, 1.7], [x, 2.61, 0], material.graphite);
  }
  box(bus, [5.55, .14, 1.67], [0, 2.75, .03], material.graphite);
  box(bus, [5.36, .065, 1.49], [0, 2.817, .03], material.slate);
  for (const x of [-1.74, 0, 1.74]) box(bus, [1.61, 1.41, .065], [x, 1.24, -.71], material.glazing);
  box(bus, [3.65, .13, .39], [-.33, .49, -.49], material.timber);
  for (const x of [-1.65, 1.03]) box(bus, [.14, .46, .29], [x, .245, -.49], material.frame);
  sign(bus, 'BUS EXCHANGE', [0, 2.42, .83], 2.8, .41, material.dark);
  cylinder(bus, .056, 2.3, [3.41, 1.15, .66], material.frame);
  sign(bus, 'B', [3.41, 2.43, .66], .5, .55, material.blue);

  if (!cut) {
    const roadBus = group(site, 'waiting transit bus', [-10.5, -.08, 16]);
    box(roadBus, [8.65, .64, 2.46], [0, .78, 0], material.graphite);
    box(roadBus, [8.71, 2.13, 2.51], [0, 1.64, 0], material.porcelain);
    box(roadBus, [8.71, .37, 2.53], [0, 1.12, 0], material.blue);
    for (const z of [-1.27, 1.27]) {
      for (const x of [-2.85, -1.47, -.12, 1.26, 2.64]) box(roadBus, [1.28, .71, .028], [x, 1.87, z], material.dark);
      for (const x of [-2.52, 2.62]) {
        cylinder(roadBus, .47, .21, [x, .48, z * .88], material.dark, 'z');
        cylinder(roadBus, .20, .22, [x, .48, z * .88], material.steel, 'z');
      }
    }
    box(roadBus, [.033, .84, 1.99], [-4.37, 1.91, 0], material.dark);
    for (const z of [-.85, .85]) box(roadBus, [.058, .13, .29], [-4.39, .88, z], material.warm);
  }

  // Slabs split at the actual vertical openings. Coordinates agree with the lift,
  // stairs and rail levels used by the passenger sequence.
  const liftOpenings = [xA, xB].map(x => [x - 1.2, x + 1.2, liftZ - 1.18, liftZ + 1.14]);
  const escSpan = Math.ceil(Math.abs(p - c) / .175) * .285;
  const escapeSpan = Math.ceil(Math.abs(p - c) / .165) * .23;
  const escOpening = [-13.15, -13.15 + escSpan, 2.84, 6.08];
  const escapeOpening = [14.7, 14.7 + escapeSpan, 6.72, 8.86];
  const deckBase = group(station, 'concourse and paid hall');
  const concourseLimits = [-14.04, 23.25, 2.76, 9.12];
  floor(deckBase, concourseLimits, c, [...liftOpenings, ...(c > p ? [escOpening, escapeOpening] : [])], material.terrazzo, detail ? 2.55 : 3.6);
  floor(platform, [-35.15, 9.85, -.52, 6.97], 0, liftOpenings.map(h => [h[0] - 12.95, h[1] - 12.95, h[2] - 2.15, h[3] - 2.15]).concat(p > c ? [escOpening, escapeOpening].map(h => [h[0] - 12.95, h[1] - 12.95, h[2] - 2.15, h[3] - 2.15]) : []), material.terrazzo, detail ? 3.35 : 4.0);
  floor(station, [-22.2, 22.8, -8.9, -5.96], p, [[-10.7, -8.2, -8.76, -6.45]], material.terrazzo, 4.05);
  const pedestrianBridge = group(station, c > p ? 'concourse crossing above the tracks' : 'concourse crossing under the tracks');
  // Leave a passage around the eastern end of the escalator well so that
  // passengers can reach the crossing on the paid side of the gates.
  strip(pedestrianBridge, -6.60, -3.95, c, 1.38, 2.76, .25, material.terrazzo, 'crossing approach landing');
  railings(pedestrianBridge, [-6.70, 1.4], [-4.02, 1.4], c);
  floor(pedestrianBridge, [-10.72, -6.6, -9.09, 3.07], c, [[-10.55, -8.15, -8.8, -6.35]], material.terrazzo, 1.7);
  for (const x of [-10.65, -6.7]) {
    railings(pedestrianBridge, [x, -8.95], [x, x < -8 ? 2.78 : 1.4], c);
    beam(pedestrianBridge, [x, c - .41, -9], [x, c - .41, 3.05], .25, .24, material.graphite);
  }
  // The far platform is visibly connected in this example. Its lift is a separate
  // installation from the two alternatives serving the near platform.
  const farShaft = group(station, 'far platform lift', [-9.35, Math.min(c, p), -7.6]);

  const escalatorRuns = [];
  function stairFlight(parent, startX, low, high, z, width, treadDepth, rise, direction = 0) {
    const n = Math.ceil((high - low) / rise);
    const dh = (high - low) / n;
    const length = n * treadDepth;
    const forward = -1;
    const finishX = startX + length * forward;
    const side = width / 2 + .036;
    const colour = direction ? material.steel : material.stone;
    const treads = [];
    for (let i = 0; i < n; i++) {
      const x = startX + forward * (i + .5) * treadDepth, y = low + (i + 1) * dh;
      const tread = box(parent, [treadDepth + .002, dh + .11, width], [x, y - (dh + .11) / 2, z], colour, direction ? 'escalator tread and riser' : 'stair tread and riser');
      const nosing = direction || (detail && i % 2 === 0) ? box(parent, [.027, .016, width - .05], [x + treadDepth * .38, y + .006, z], material.yellow) : null;
      if (moving && direction) treads.push({ tread, nosing });
    }
    if (treads.length) escalatorRuns.push({ treads, startX, low, dh, treadDepth, direction, n });
    for (const sideSign of [-1, 1]) {
      const railZ = z + sideSign * side;
      beam(parent, [startX, low - .025, railZ], [finishX, high - .045, railZ], .18, .11, material.graphite);
      beam(parent, [startX, low + .91, railZ], [finishX, high + .91, railZ], .055, .085, material.dark);
      for (const t of [0, .27, .54, .81, 1]) box(parent, [.068, .84, .056], [startX + forward * length * t, low + (high - low) * t + .45, railZ], material.frame);
    }
  }
  const entryCarX = -15.36;
  const entryCarZ = 7.45;
  const entryLow = Math.min(0, c), entryHigh = Math.max(0, c);
  const nr = Math.ceil(Math.abs(c) / .175), entryRun = nr * .285;
  // The stationhouse starts on the street at the lip of the paved forecourt.
  strip(entry, -7.8, 2.0, 0, .02, 2.13, .22, material.terrazzo);
  for (const x of [-5.25, -4.00, -2.75, -1.5, -.5, 1.25]) {
    if (x !== 1.25) frames(entry, [x, .05, .85], 1.25, 2.67, .15);
    else box(entry,[.08,2.67,.15],[1.75,1.385,.85],material.frame,'opening jamb');
    if (x === -5.25 || x === -4) box(entry, [1.14, 2.52, .046], [x, 1.36, .85], material.glazing);
  }
  box(entry, [8.91, .40, .87], [-2.12, 2.88, .59], material.graphite);
  box(entry, [9.13, .09, 1.09], [-2.12, 3.11, .59], material.trim);
  sign(entry, 'STATION', [-1.18, 2.87, 1.048], 2.95, .39, material.dark);
  if (!cut) {
    const entranceRoof = box(entry, [8.93, .127, 2.92], [-2.15, 3.03, -.79], material.slate, 'entrance canopy with metal seams');
    entranceRoof.rotation.x = .055;
    for (const x of [-6.48, -4.7, -2.92, -1.14, .64, 2.21]) {
      const rib = box(entry, [.055, .037, 2.93], [x, 3.10, -.79], material.trim, 'entrance canopy seam');
      rib.rotation.x = entranceRoof.rotation.x;
    }
    for (const x of [-6.45, 2.16]) box(entry, [.14, 2.82, .15], [x, 1.42, -2.12], material.frame, 'entrance rear canopy support');
  }
  const entryApproach = group(station, 'entrance circulation');
  if (c > 0) {
    floor(station, [-16.73, -14.0, 6.02, 9.07], c, [[entryCarX - 1.02, entryCarX + 1.02, entryCarZ - 1.03, entryCarZ + 1.02]], material.terrazzo);
    strip(station, -24.25, -16.72, 0, 5.98, 9.19, .24, material.terrazzo);
  } else {
    floor(station, [-24.05, -14.01, 5.9, 9.1], c, [[entryCarX - 1.02, entryCarX + 1.02, entryCarZ - 1.03, entryCarZ + 1.02]], material.terrazzo);
    strip(station, -14.26, -13.99, 0, 6.2, 9.19, .24, material.terrazzo);
  }
  const stairStart = c < 0 ? -16.5 : -16.5 + entryRun;
  stairFlight(entryApproach, stairStart, entryLow, entryHigh, 5.62, 1.13, .285, .175);
  const escLo = Math.min(c, p), escHi = Math.max(c, p);
  for (const [z, w, mechanised] of [[-.67, .82, 1], [.34, .82, -1], [1.47, 1.05, 0]]) {
    stairFlight(escalators, .45 + escSpan, 0, escHi - escLo, z, w, .285, .175, mechanised);
  }
  if (cut) sign(escalators, 'STAIR / ESCALATORS', [2.15, .06, 2.18], 3.54, .45, material.slate, material.porcelain, 'floor');

  function makeLift(parent, height, { reveal = false, door = true, neutral = false } = {}) {
    const shaftLeft = -.99, shaftRight = .99, back = -.99, front = .99;
    const total = height + 2.72;
    const machineY = total - .23;
    for (const x of [shaftLeft, shaftRight]) for (const z of [back, front]) {
      box(parent, [.105, total, .11], [x, total / 2, z], material.graphite, 'lift shaft column');
    }
    for (const y of [0, height, total - .09]) {
      for (const z of y===total-.09 ? [back,front] : [back]) box(parent, [2.05, .113, .10], [0, y + .05, z], material.frame);
      for (const x of [shaftLeft, shaftRight]) box(parent, [.11, .113, 1.92], [x, y + .05, 0], material.frame);
    }
    for (const y of [1.10, height + 1.10]) {
      if (!reveal) {
        box(parent, [.071, 2.10, 1.86], [shaftLeft, y, 0], material.glazing);
        box(parent, [1.82, 2.10, .071], [0, y, back], material.glazing);
      } else {
        box(parent, [1.82, .26, .071], [0, y - .87, back], material.concrete);
      }
    }
    const landings = [];
    for (const y of [0, height]) {
      frames(parent, [0, y, front], 1.75, 2.14, .12);
      box(parent, [1.79, .09, .17], [0, y + 2.18, front], material.graphite, 'fixed landing header');
      box(parent, [1.74, .049, .29], [0, y - .026, 1.08], material.trim, 'landing sill');
      box(parent, [.112, .29, .06], [-.88, y + 1.04, 1.04], material.steel, 'landing call plate');
      const led = box(parent, [.088, .063, .062], [-.88, y + 1.12, 1.062], material.cyan, 'availability indication');
      led.material = led.material.clone();
      if (door) {
        const panels = [-1, 1].map(side => box(parent, [.66, 1.99, .058], [side * .335, y + 1.006, front - .047], material.trim, 'fixed landing door leaf'));
        landings.push({ y, panels, led });
      }
    }
    const cabin = group(parent, 'moving lift cabin');
    box(cabin, [1.50, .09, 1.73], [0, -.05, -.068], material.steel, 'car floor');
    box(cabin, [1.59, .12, 1.78], [0, 2.14, -.075], material.graphite, 'car roof and sling');
    box(cabin, [1.46, 2.06, .078], [0, 1.05, -.88], material.glazing, 'cabin rear wall');
    for (const x of [-.74, .74]) box(cabin, [.07, 2.1, 1.65], [x, 1.04, -.08], material.glazing, 'cabin side');
    const carLeaves = [-1, 1].map(side => box(cabin, [.63, 1.99, .045], [side * .32, 1.005, .813], material.slate, 'moving car door leaf'));
    const isDeep = reveal || (moving && !neutral);
    let motor, counterweight, cabinRope, weightRope, sheave, diverter;
    if (isDeep) {
      for (const x of [-.84, .84]) {
        box(parent, [.058, total - .16, .12], [x, total / 2, -.43], material.steel, 'continuous cabin guide rail');
        box(cabin, [.167, .106, .171], [x, 1.94, -.43], material.yellow, 'cabin guide shoe');
        box(cabin, [.167, .106, .171], [x, .14, -.43], material.yellow, 'cabin guide shoe');
      }
      for (const z of [-.77,-.15]) box(parent, [.058, total - .13, .073], [1.04, total / 2, z], material.steel, 'counterweight guide');
      counterweight = group(parent, 'moving counterweight', [1.04, 0, -.46]);
      box(counterweight, [.214, .99, .56], [0, .61, 0], material.graphite, 'weight frame');
      for (let i = 0; i < 5; i++) box(counterweight, [.235, .129, .52], [0, .29 + i * .157, 0], material.steel, 'counterweight plate');
      // The illustrated single-fall rope stays tangent to the two pulleys.
      // The index bars rotate with the rim, while the motor housing stays fixed.
      const pulley = (x, name) => {
        const wheel = group(parent, name, [x, machineY, -.46]);
        cylinder(wheel, .20, .18, [0,0,0], material.graphite, 'z', 'rim');
        cylinder(wheel, .071, .22, [0,0,0], material.steel, 'z', 'shaft');
        box(wheel, [.028,.136,.014], [0,.114,.097], material.yellow, 'rotation witness');
        return wheel;
      };
      sheave = pulley(.12, 'traction sheave');
      diverter = pulley(.84, 'deflector sheave');
      box(parent,[.72,.021,.021],[.48,machineY+.2,-.46],material.dark,'suspension between sheaves');
      motor = cylinder(parent, .172, .24, [.12, machineY, -.71], material.steel, 'z', 'traction motor');
      beam(parent, [-.44, machineY - .24, -.62], [1.18, machineY - .24, -.62], .09, .13, material.frame);
      cabinRope = box(parent, [.021, 1, .021], [-.08, 0, -.46], material.dark, 'car suspension line');
      weightRope = box(parent, [.021, 1, .021], [1.04, 0, -.46], material.dark, 'counterweight suspension line');
      for (const y of [0, height]) {
        box(parent, [.105, .09, .084], [.69, y + 2.10, front - .11], material.amber, 'landing-door contact');
      }
    }
    return {
      pose(at, open, status = material.cyan) {
        const nearThreshold = landings.find(landing => Math.abs(landing.y - at) < .015);
        cabin.position.y = at;
        for (const [index, leaf] of carLeaves.entries()) leaf.position.x = (index ? 1 : -1) * (.32 + .52 * open);
        for (const landing of landings) {
          for (const [index, leaf] of landing.panels.entries()) leaf.position.x = (index ? 1 : -1) * (.335 + (landing === nearThreshold ? .5 * open : 0));
          landing.led.material.color.setHex(status);
        }
        if (motor) {
          sheave.rotation.z = diverter.rotation.z = -at / .20;
          counterweight.position.y = height - at + .16;
          const carTop = at + 2.17, weightTop = counterweight.position.y + 1.10;
          cabinRope.position.y = (machineY + carTop) / 2;
          cabinRope.scale.y = Math.max(.018, machineY - carTop);
          weightRope.position.y = (machineY + weightTop) / 2;
          weightRope.scale.y = Math.max(.018, machineY - weightTop);
        }
      },
    };
  }

  const platformHeight = Math.abs(p - c);
  const low = Math.min(c, p);
  const entryShaft = group(station, 'entry lift structure', [entryCarX, entryLow, entryCarZ]);
  const entryLift = makeLift(entryShaft, entryHigh - entryLow, { neutral: true });
  const liftA = makeLift(primary, platformHeight, { reveal: section });
  const liftB = makeLift(backup, platformHeight, { reveal: section });
  const farLift = makeLift(farShaft, platformHeight, { neutral: true });
  farLift.pose(c - low, 0);
  if (detail) {
    sign(primary, 'LIFT A', [0, c - low + 2.39, 1.08], 1.25, .34, material.dark);
    sign(backup, 'LIFT B', [0, c - low + 2.39, 1.08], 1.25, .34, material.dark);
  }

  const cores = group(station, 'supports and envelope');
  if (buried) {
    for (const z of [-9.12, -8.92]) strip(cores, -23.3, 23.3, -.12, z, z + .14, 8.3, material.earth, 'station box rear retaining wall');
    for (const x of [-21.25, -15.12, -8.98, -2.85, 3.28, 9.42, 15.55, 21.69]) box(cores, [.16, 7.83, .11], [x, p + 3.89, -8.73], material.concrete, 'retaining wall panel joint');
    for (const y of [c - .21, p + 2.96]) strip(cores, -22.4, 22.58, y, -8.86, -8.56, .24, material.stone, 'retained longitudinal beam');
    for (const x of [-22.75, 22.75]) {
      for (const dx of [-.57, 0, .57]) box(cores, [.13, 7.88, .49], [x + dx, p + 3.94, -8.41], material.concrete, 'retained lining ribs');
    }
    // Segmental crown and sidewalls represent tunnel lining at each portal.
    for (const x of [-22.8, 22.8]) for (const trackZ of [-.02, -4.17]) {
      for (let i = 0; i < 10; i++) {
        const a = -.14 + i * .335, b = a + .333;
        const yy = p + .5, r = 1.9;
        const first = [x, yy + Math.sin(a) * r, trackZ + Math.cos(a) * r];
        const last = [x, yy + Math.sin(b) * r, trackZ + Math.cos(b) * r];
        beam(cores, first, last, 1.16, .18, material.concrete, 'tunnel portal lining segment');
      }
      for (const dz of [-1.89, 1.89]) box(cores, [1.14, 1.34, .18], [x, p - .19, trackZ + dz], material.concrete, 'tunnel lining wall');
    }
  } else if (!grade) {
    // Keep the paired trackways, escalator void and passenger lanes free
    // of columns. The transverse girders sit below the running track bed.
    for (const x of [-19.9, -12.14, -.72, 6.94, 13.53, 22.38]) {
      for (const z of [-8.16, 8.69]) {
        box(cores, [.74, p - 2.26, .74], [x, (p - 2.26) / 2, z], material.concrete, 'viaduct pier');
        box(cores, [1.14, .26, 1.18], [x, p - 2.13, z], material.stone, 'pier head');
        box(cores, [.89,.11,.84], [x,p-1.945,z], material.graphite,'bearing pad');
      }
      box(cores,[.73,.46,17.65],[x,p-1.66,.25],material.slate,'station cross girder');
      for(const z of [-7.27,5.9]) box(cores,[.58,1.18,.70],[x,p-.84,z],material.concrete,'platform stool');
    }
    for (const z of [-7.44, 8.65]) strip(cores,-22,23,c-.25,z-.33,z+.33,.39,material.slate,'mezzanine edge girder');
  } else {
    for (const x of [-10.44, -6.86]) for (const z of [-7.03, 2.48]) {
      box(cores, [.43, c - .08, .43], [x, (c - .08) / 2, z], material.concrete, 'footbridge pier');
      box(cores, [.79, .17, .79], [x, .09, z], material.stone);
    }
  }

  // Track, a cutaway train side, tactile edges and parallel lighting give scale.
  const tracks = group(station, 'running tracks');
  const trackZs = [-.015, -4.17];
  for (const trackZ of trackZs) {
    const railHeight = p - 1.0;
    strip(tracks, -25.3, 25.3, railHeight - .18, trackZ - 1.56, trackZ + 1.56, .25, material.track, 'track bed');
    for (let x = -24.5; x <= 24.5; x += .85) {
      box(tracks, [.20, .10, 2.16], [x, railHeight - .095, trackZ], material.kerb, 'visible sleeper');
    }
    for (const z of [trackZ - .735, trackZ + .735]) {
      box(tracks, [50.7, .116, .10], [0, railHeight -.018, z], material.graphite, 'running rail web');
      box(tracks, [50.7, .042, .125], [0, railHeight + .057, z], material.steel, 'running rail head');
    }
  }
  for (const z of [1.74, -6.04]) {
    strip(station, -22.18, 22.78, p + .022, z - .13, z + .13, .036, material.yellow, 'tactile warning strip');
    if (detail) for (let x = -21.7; x <= 22.3; x += 1.24) box(station, [.034, .019, .235], [x, p + .023, z], material.kerb, 'warning strip joint');
  }
  for (const x of [-16.9, -12.4, 18.15, 20.11]) {
    box(station, [1.75, .13, .41], [x, p + .51, 5.93], material.timber, 'platform bench seat');
    box(station, [1.75, .31, .12], [x, p + .74, 5.76], material.timber);
    for (const dx of [-.56, .56]) box(station, [.11, .48, .32], [x + dx, p + .24, 5.93], material.graphite);
  }
  const vehicleRoof = grade ? 2.73 : 2.83;
  box(train, [19.6, .26, 2.80], [0, -.14, 0], material.graphite, 'continuous car deck');
  box(train, [19.1, .22, 2.74], [-.16, vehicleRoof, 0], material.porcelain, 'car roof');
  for (const z of [-1.392, 1.392]) {
    box(train, [19.10, .285, .075], [-.15, 2.65, z], material.slate);
    if(z<0) box(train, [19.10, .28, .076], [-.15, .13, z], material.blue);
    else {
      box(train,[14.59,.28,.076],[-2.405,.13,z],material.blue,'bodyside before doorway');
      box(train,[3.02,.28,.076],[7.89,.13,z],material.blue,'bodyside after doorway');
    }
    for (const [x, w] of [[-8.42, 2.14], [-6.1, 2.47], [-3.48, 2.66], [-.65, 2.89], [2.34, 2.98], [4.44, .90], [7.89, 3.02]]) {
      box(train, [w, 2.30, .078], [x, 1.36, z], material.porcelain, 'side body panel');
      box(train, [w * .76, .69, .038], [x, 1.71, z + Math.sign(z) * .037], material.dark, 'saloon window');
      box(train, [w, .24, .041], [x, .46, z + Math.sign(z) * .039], material.blue, 'waist stripe');
    }
  }
  for (const [x, signX] of [[-9.82, -1], [9.91, 1]]) {
    box(train, [.42, 2.34, 2.6], [x, 1.4, 0], material.slate, 'cab end structure');
    box(train, [.079, .84, 2.16], [x + signX * .218, 1.91, 0], material.dark, 'windscreen');
    for (const z of [-.85, .85]) box(train, [.076, .143, .198], [x + signX * .225, .74, z], material.warm, 'paired light cluster');
  }
  for (const x of [-6.67, 6.45]) {
    box(train, [1.67,.21,1.16], [x,-.38,0], material.dark, 'generic underframe running gear');
    for (const dx of [-.58, .58]) {
      const axleY = -.922 + .32;
      cylinder(train,.065,1.86,[x+dx,axleY,0],material.steel,'z','station car axle');
      for(const z of [-.735,.735]) {
        cylinder(train,.32,.116,[x+dx,axleY,z],material.graphite,'z','wheel tread');
        cylinder(train,.119,.17,[x+dx,axleY,z*1.22],material.slate,'z','axle bearing housing');
      }
    }
  }
  const boardingX = 16.0;
  const carDoorCentre = 5.64;
  const bridgePlate = box(train,[1.16,.034,.38],[carDoorCentre,-.005,1.19],material.yellow,'illustrative bridging plate');
  const doors = [-1, 1].map(side => {
    const leaf = group(train, 'sliding boarding door leaf', [carDoorCentre + side * .37, 0, 1.438]);
    box(leaf, [.73, 2.26, .063], [0, 1.21, 0], material.trim);
    box(leaf, [.48, .78, .036], [0, 1.72, .043], material.dark);
    return leaf;
  });
  if (detail) {
    strip(station, boardingX - .66, boardingX + .66, p + .015, 1.66, 2.66, .03, material.cyan, 'illustrated boarding zone');
    sign(station, 'PLATFORM', [17.3, p + 2.6, 3.03], 2.2, .32, material.dark);
  }

  // Keep front walls open in sectional views. The retained bay at the back
  // shows why the public hall, equipment rooms and track have different spans.
  for (const x of [-20.1, -12.6, -4.66, 4.52, 12.21, 20.08]) {
    for (const z of [-7.82, 8.92]) {
      if (cut && z > 0 && (x === -4.66 || x === 4.52)) continue;
      box(cores, [.20, buried ? 2.92 : roof - p - .17, .215], [x, p + (buried ? 1.46 : (roof - p - .17) / 2), z], material.graphite, 'platform canopy post');
      box(cores, [.34, .14, .36], [x, p + .069, z], material.stone, 'post shoe');
    }
    if (!buried || cut) {
      const y = buried ? p + 2.89 : roof - .24;
      const endZ = cut ? -4.96 : 8.94;
      beam(cores, [x, y, -7.83], [x, y, endZ], .17, .21, material.graphite, 'transverse canopy rib');
    }
  }
  if (!cut && !buried) {
    const band = grade ? [-8.95, -5.91, 1.95, 8.89] : [-8.93, -4.7, 2.4, 9.0];
    for (const [i, from, to] of [[0, band[0], band[1]], [1, band[2], band[3]]]) {
      const shell = strip(cores, -22.64, 22.64, roof, from, to, .155, material.slate, 'folded platform canopy skin');
      shell.rotation.x = i === 0 ? -.055 : .051;
      for (let x = -21.91; x <= 22.25; x += 2.06) {
        const seam = strip(cores, x - .019, x + .019, roof + .014, from + .06, to - .05, .027, material.trim, 'canopy standing seam');
        seam.rotation.x = shell.rotation.x;
      }
      strip(cores, -22.64, 22.64, roof - .12, from - .065, from + .065, .31, material.graphite, 'leading fascia');
    }
  }
  if (buried) {
    for (const [z, span] of [[-8.51, .45], [-6.95, 1.9], [-5.0, .55]]) {
      strip(cores, -22.48, 22.47, p + 3.18, z - span / 2, z + span / 2, .17, material.stone, 'retained platform ceiling liner');
    }
    for (let x = -22.3; x <= 22.4; x += 2.2) box(cores, [.018, 2.45, .046], [x, p + 1.4, -8.77], material.steel, 'ceiling-wall module joint');
  }
  if (!buried) strip(cores, -22.42, 22.45, roof - .195, -7.94, -7.62, .19, material.graphite, 'continuous canopy light support');
  for (const x of [-16, -8.9, -1.4, 6.15, 13.42, 20.14]) for (const z of [-7.62, 7.59]) {
    const y = buried ? p + 2.75 : roof - .427;
    if (cut && z > 0) continue;
    box(cores, [1.47, .13, .187], [x, y + .037, z], material.graphite, 'platform luminaire');
    box(cores, [1.31, .029, .14], [x, y - .037, z], material.warm, 'illuminated diffuser');
  }

  // Paid boundary, glazed assistance booth and furniture are built at real
  // pedestrian scale, preserving the wide gate as a distinct passage.
  // The paid boundary closes against the stair enclosure. No turnstile
  // occupies the escalator well or blocks the route around its east end.
  railings(fares, [-5.32,-.69], [0,-.69], 0);
  railings(fares, [0,1.58], [0,2.23], 0);
  for (const z of [-.55, .24, 1.49]) {
    box(fares, [.99, .93, .175], [0, .49, z], material.steel, 'fare gate housing');
    box(fares, [.84, .095, .17], [0, .987, z], material.graphite, 'gate reader deck');
    box(fares, [.19, .047, .131], [-.33, 1.048, z], material.cyan, 'reader and indicator');
    frames(fares, [.196, .3, z], .27, .55, .05, material.trim);
  }
  const gatePaddles = [-1, 1].map(s => {
    const hinge = group(fares, 'wide lane paddle pivot', [.16, .69, .865 + s * .58]);
    box(hinge, [.06, .42, .55], [0, 0, -s * .276], material.glazing, 'wide-lane moving paddle');
    return hinge;
  });
  for (const z of [-.42, 1.92]) {
    box(fares, [.44, 1.34, .35], [-2.22, .675, z], material.slate, 'ticket equipment cabinet');
    box(fares, [.032, .34, .25], [-2.46, 1.01, z], material.dark, 'ticket screen');
  }
  sign(fares, 'FARES', [0, 2.28, 1.36], 1.63, .34, material.dark);
  if (section || moving) strip(fares, -.63, .65, .008, .29, 1.44, .022, material.kerb, 'clear wide lane surface');

  // A separate staff gallery connects a controlled entrance in the paid hall
  // to the staff room and technical rooms. The rear doors open onto this deck.
  const gallery = group(staff, 'staff circulation gallery', [-13.25,0,-4.15]);
  strip(gallery,-.35,17.55,0,1.33,2.76,.25,material.stone,'staff access deck');
  railings(gallery,[-.32,1.4],[17.49,1.4],0);
  railings(gallery,[-.32,1.4],[-.32,2.75],0);
  railings(gallery,[17.49,1.4],[17.49,2.75],0);
  for (const [from,to] of [[5.15,11.40],[16.14,16.34],[17.45,17.53]]) {
    box(gallery,[to-from,cut?.73:2.44,.11],[(from+to)/2,cut?.365:1.22,2.86],material.stone,'gallery partition');
  }
  const staffDoor = (parent,x,z) => {
    for(const j of [-.52,.52]) box(parent,[.067,2.17,.095],[x+j,1.085,z],material.frame,'access jamb');
    box(parent,[1.10,.105,.118],[x,2.18,z],material.frame,'access lintel');
    box(parent,[.11,.23,.084],[x+.54,1.06,z+.055],material.blue,'staff reader');
    if (!cut) box(parent,[.97,2.1,.064],[x,1.05,z],material.slate,'staff door leaf');
  };
  staffDoor(gallery,16.89,2.86);
  staffDoor(staff,.68,-1.11);
  for (const [a,b] of [[-1.78,.16],[1.20,2.88]]) {
    box(staff,[b-a,cut?.81:2.48,.117],[(a+b)/2,cut?.405:1.24,-1.11],material.stone,'staff room rear wall');
  }
  box(staff,[1.42,cut?.8:2.4,.12],[2.1,cut?.4:1.20,.93],material.stone,'crew room enclosure');
  sign(gallery,'STAFF',[16.89,2.39,2.9],1.14,.30,material.dark);
  if(detail) {
    sign(gallery,'SERVICE GALLERY',[8.27,.018,2.07],3.4,.42,material.slate,material.porcelain,'floor');
    for (const x of [1.8,5.45,9.10,12.75,16.4]) {
      box(gallery,[.17,.03,.52],[x,.016,2.1],material.kerb,'gallery panel joint');
    }
  }
  for (const x of [-1.78, 2.88]) box(staff, [.115, cut ? .67 : 2.48, 1.92], [x, cut ? .335 : 1.24, -.09], material.stone, 'partition wall');
  box(staff, [2.37, .67, .118], [-.18, .335, .95], material.stone, 'public counter plinth');
  box(staff, [2.35, .113, .48], [-.18, .97, .72], material.timber, 'assistance counter');
  if (!cut) {
    frames(staff, [-.18, .97, .94], 2.34, 1.46, .10);
    box(staff, [2.21, 1.35, .038], [-.18, 1.65, .94], material.glazing, 'staff room service glazing');
  }
  for (const x of [-.73]) {
    box(staff, [.97, .085, .48], [x, .73, -.60], material.timber, 'staff worktable');
    for (const y of [0, 1]) box(staff, [.068, .68, .40], [x + (y - .5) * .78, .34, -.6], material.frame);
    box(staff, [.43, .30, .058], [x, 1.01, -.73], material.dark, 'workstation display');
  }
  for (const x of [1.7, 2.15, 2.60]) {
    box(staff, [.40, 1.64, .39], [x, .82, -.80], material.slate, 'crew locker');
    for (const y of [1.23, 1.30, 1.37]) box(staff, [.22, .017, .014], [x, y, -.595], material.graphite);
  }
  sign(staff, 'ASSISTANCE', [-.19, 2.35, 1.01], 2.00, .31, material.dark);

  // The service corridor remains continuous behind these rooms. The section
  // retains equipment cases and exposes the actual air train and power routing.
  for (const [a,b] of [[-2.7,-2.21],[-1.17,1.06],[2.10,2.7]]) {
    box(services,[b-a,cut?.74:2.45,.10],[(a+b)/2,cut?.37:1.225,-1.02],material.concrete,'plant room enclosure');
  }
  // Two hatches face the gallery. The cabinets are pulled away from
  // the wall so that the service side is distinct from the public side.
  for(const x of [-1.69,1.58]) {
    for(const side of [-1,1]) box(services,[.05,2.07,.13],[x+side*.52,1.035,-1.02],material.frame,'gallery service hatch jamb');
    box(services,[1.08,.08,.13],[x,2.055,-1.02],material.frame,'gallery service hatch rail');
    if(!cut) box(services,[.98,1.99,.065],[x,1.015,-1.02],material.slate,'service hatch');
  }
  for (const x of [-2.68, .45, 2.68]) box(services, [.105, cut ? .55 : 2.42, 1.55], [x, cut ? .275 : 1.21, -.17], material.stone, 'fire-separating plant partition');
  const ahu = group(services, 'air handler', [-1.10, .23, -.07]);
  box(ahu, [2.38, .172, 1.01], [0, .035, 0], material.graphite, 'AHU base frame');
  box(ahu, [2.36, 1.15, .075], [0, .653, -.49], material.slate, 'AHU casing rear');
  box(ahu, [.074, 1.15, .94], [-1.135, .653, 0], material.slate, 'return air opening frame');
  if (!section) box(ahu, [2.38, .074, 1.03], [0, 1.22, 0], material.trim, 'access casing roof');
  for (const x of [-.71, -.17]) {
    box(ahu, [.127, 1.01, .84], [x, .633, 0], x < -.5 ? material.warm : material.glazing, x < -.5 ? 'filter bank' : 'finned coil');
    for (let y = .21; y < 1.08; y += .112) box(ahu, [.145, .023, .88], [x, y, 0], material.steel);
  }
  const rotor = group(ahu, 'supply fan wheel', [.55, .655, 0]);
  cylinder(rotor, .123, .17, [0, 0, 0], material.steel, 'x', 'fan shaft and hub');
  for (let i = 0; i < 7; i++) {
    const blade = group(rotor, 'impeller blade');
    blade.rotation.x = i * Math.PI * 2 / 7;
    box(blade, [.06, .28, .11], [0, .225, 0], material.steel);
  }
  for (const x of [1.04, 1.72, 2.32]) {
    box(services, [.57, 1.89, .64], [x, .945, -.23], material.slate, 'low-voltage feeder enclosure');
    box(services, [.53, .62, .056], [x, 1.48, .11], material.graphite, 'meter and breaker section');
    box(services, [.24, .113, .046], [x, 1.62, .148], material.cyan, 'panel meter');
    for (const y of [.45, .54, .63]) box(services, [.42, .018, .05], [x, y, .125], material.steel, 'enclosure ventilation slot');
  }
  if (!section) sign(services, 'PLANT', [1.38, 2.35, .60], 1.25, .32, material.dark);
  const ceilingY = c + 2.35;
  const platformGrilles = group(services,'supply witness at occupied level',[-2.45,p-c,-4]);
  const ducts = group(station, 'concealed building services and overhead feeds');
  if (cut) {
    const duct = material.slate;
    beam(ducts, [-2.25, ceilingY, 3.2], [6.31, ceilingY, 3.2], .43, .44, duct, 'air supply trunk');
    beam(ducts, [3.11, c + 1.48, 3.97], [3.11, ceilingY, 3.20], .39, .4, duct, 'air handling discharge branch');
    beam(ducts, [6.31, c + 2.14, 3.21], [6.31, p + 2.46, 3.21], .40, .40, duct, 'vertical platform duct riser');
    beam(ducts, [6.31, p + 2.46, 3.21], [13.60, p + 2.46, 3.21], .37, .34, duct, 'platform air distribution duct');
    for (const x of [-1.48, .86, 3.41, 5.82]) {
      box(ducts, [.085, .51, .49], [x, ceilingY, 3.21], material.steel, 'duct joint flange');
    }
    for (const [x, y] of [[-1.05, ceilingY], [1.45, ceilingY], [10.45, p + 2.42], [12.3, p + 2.42]]) {
      box(ducts, [.69, .071, .42], [x, y - .24, 3.21], material.steel, 'supply grille');
      for (let i = 0; i < 5; i++) box(ducts, [.025, .026, .37], [x + (i - 2) * .126, y - .273, 3.21], material.graphite, 'air grille blade');
    }
    path(ducts, [[4.74,c+1.66,3.91],[4.74,c+2.65,3.91],[4.74,c+2.65,5.98],[16.35,c+2.65,5.98]],material.yellow,.036,'electrical feeder and lighting branch');
    box(ducts,[21.35,.056,.143],[5.675,c+2.57,5.98],material.steel,'lighting trunking');
    path(ducts,[[-5,c+2.65,5.98],[4.74,c+2.65,5.98]],material.yellow,.036,'lighting branch over the gates');
    path(ducts, [[1.44, c + .31, 3.74], [1.44, c + .29, 3.05], [5.98, c + .19, 3.05], [5.98, c - .33, 3.05]], material.blue, .052, 'illustrated condensate drain');
    for (const x of [-5, 1.85, 9.9, 16.35]) {
      path(ducts,[[x,c+2.65,5.98],[x,c+2.65,5.61],[x,c+2.47,5.61]],material.yellow,.026,'lighting drop');
      box(ducts, [1.30, .085, .18], [x, c + 2.43, 5.61], material.graphite, 'concourse light body');
      box(ducts, [1.12, .036, .136], [x, c + 2.375, 5.61], material.warm, 'light diffuser');
    }
  }

  // The wall display reports the alternate path before the traveller
  // reaches the lift bank. It remains available without playback.
  const directionSign=group(fares,'paid side wayfinding',[1.74,2.39,1.26]);
  const liftSign = sign(directionSign,alternate?'PLATFORM 1   /   LIFT B  →':'PLATFORM 1   /   LIFT A  →',[0,0,0],3.32,.43,material.dark,alternate?material.warm:material.porcelain);
  const restoredSign = sign(directionSign,'LIFT A RETURNED    /    B  →',[0,0,0],3.32,.43,material.dark);
  box(directionSign,[.09,2.36,.09],[-1.51,-1.19,.26],material.steel,'information post');
  const stopBoard=group(platform,'platform information totem',[-1.39,0,1.04]);
  box(stopBoard,[.19,2.38,.24],[0,1.19,0],material.frame,'station sign column');
  sign(stopBoard,'1   •   CITY',[0,2.19,.16],1.69,.43,material.blue);
  sign(stopBoard,'BOARD  →',[0,1.72,.16],1.69,.31,material.dark);
  const airCues=[];
  if(moving)for(const x of [10.45,12.3]) {
    const arrow=group(platformGrilles,'illustrative supply direction',[x,2.13,3.21]);
    for(const side of [-1,1])beam(arrow,[side*.125,.12,0],[0,0,0],.035,.035,material.blue,'flow direction');
    airCues.push(arrow);
  }
  const escapeStart = 14.7 + escapeSpan;
  const escapeZ = 7.75;
  stairFlight(escape, escapeStart - 19.4, 0, Math.abs(p - c), escapeZ - 7.75, 1.25, .23, .165);
  const escapeW = 7.55;
  box(escape, [escapeW, cut ? .74 : Math.abs(p - c) + 1.73, .12], [-.95, cut ? .37 : (Math.abs(p - c) + 1.73) / 2, -.95], material.concrete, 'stair enclosure wall');
  const cToStreetLow = Math.min(c, 0);
  const streetStair = group(station, 'separate exit stair to street', [19.1, cToStreetLow, 10.16]);
  stairFlight(streetStair, 3.85, 0, Math.abs(c), 0, 1.24, .23, .165);
  strip(station, 14.8, 23.17, c, 9.0, 9.56, .19, material.stone, 'escape landing bridge');
  strip(station, 15.6, 23.3, 0, 10.59, 11.39, .19, material.stone, 'final external stair landing');
  box(station, [2.8, 2.24, .117], [22, 1.12, 11.27], material.concrete, 'separate exit wall');
  box(station, [1.22, 1.89, .123], [22.13, .974, 11.34], material.green, 'exit doorway');
  sign(station, 'EXIT', [22.12, 2.01, 11.40], .86, .28, material.green);
  sign(escape, 'EXIT', [1.85, c - low + 1.97, -1.07], .78, .25, material.green);

  if (detail && !section) {
    for (const [x, y, z, shade] of [[-12.4, c, 8.38, material.slate], [12.15, c, 5.58, material.green], [20.25, p, 5.72, material.green], [-13.95, p, 4.82, material.slate], [17.2, p, 4.25, material.slate]]) {
      person(station, [x, y, z], shade);
    }
  }
  let closeBoard, outageSign;
  if (scenario > 0) {
    closeBoard = box(primary, [1.45, .09, .20], [0, c - low + .035, 1.49], material.amber, 'closed approach');
    outageSign = sign(primary, scenario === 1 ? 'OUT OF SERVICE' : 'RETURN CHECK', [0, c - low + 1.57, 1.27], 1.57, .36, material.dark, material.warm);
    sign(backup, 'USE LIFT B', [.02, c - low + 1.77, 1.12], 1.42, .31, material.blue);
  }

  // The passenger, landing doors and indicators share an absolute-time pose.
  // Selecting recovery tests the empty primary cabin while the earlier journey
  // keeps its published alternate route.
  const gateZ = 7.715;
  const leadX = alternate ? xB : xA;
  const start = [-12.25, 0, 12.59];
  const firstLanding = [entryCarX, 0, entryCarZ];
  const secondLanding = [entryCarX, c, entryCarZ];
  const liftIn = [leadX, c, liftZ];
  const liftOut = [leadX, p, liftZ];
  const routeA = [start, [-14.31,0,12.59], [entryCarX,0,10.42], [entryCarX, 0, 9.2], [entryCarX, 0, 8.49], firstLanding];
  const routeB = [firstLanding, secondLanding, [entryCarX, c, 8.84], [-13.91, c, 8.84], [-13.18, c, gateZ], [-9.62, c, gateZ]];
  const routeC = [[-9.62, c, gateZ], [-7.58, c, gateZ], [leadX, c, gateZ], [leadX, c, 5.76], liftIn];
  const routeD = [liftIn, liftOut];
  const routeE = [liftOut, [leadX, p, 6.34], [boardingX, p, 6.34], [boardingX, p, 2.21], [boardingX, p, .87]];
  const clamp = t => Math.max(0, Math.min(1, t));
  const between = (t, a, b) => clamp((t - a) / (b - a));
  function walk(points, t) {
    const lengths = [];
    for (let i = 1; i < points.length; i++) {
      lengths.push(Math.hypot(...points[i].map((coordinate, axis) => coordinate - points[i - 1][axis])));
    }
    let d = clamp(t) * lengths.reduce((a, b) => a + b, 0);
    let i = 0;
    for (; i < lengths.length - 1 && d > lengths[i]; i++) d -= lengths[i];
    const from = points[i], to = points[i + 1];
    return [from.map((coordinate, axis) => coordinate + (to[axis] - coordinate) * (d / lengths[i])), Math.atan2(to[0] - from[0], to[2] - from[2])];
  }
  const lead = moving ? person(station, start, material.blue) : null;
  if(lead) lead.name='passenger on step-free route';
  const audience = level === 5 ? group(station, 'independent illustrative evacuation route') : null;
  if (moving) {
    flow(station, 'interchange', 'entrance', routeA, material.blue, [0, .20], 'Transfer from the bus forecourt');
    flow(station, 'entrance', 'fare-line', routeB, material.blue, [.20, .40], 'Street to fare level');
    flow(station, 'fare-line', selectedLift, routeC, alternate ? material.amber : material.blue, [.40, .60], alternate ? 'Follow the alternate lift signs' : 'Wide gate to platform lift');
    flow(station, selectedLift, 'platform', routeD, material.blue, [.60, .80], 'Cabin travels between closed landings');
    flow(station, 'platform', 'train-door', routeE, material.blue, [.80, 1], 'Waiting area to the selected doorway');
    const stairApproachX = p > c ? 14.32 : escapeStart + .25;
    flow(station, 'platform', 'egress', [[18.7, p, 6.15], [stairApproachX, p, 6.15], [stairApproachX, p, 7.75]], material.green, [.80, 1], 'Separate protected stair entrance');
    if (audience) {
      railings(audience, [20.4, 9.14], [23.12, 9.14], c, material.green);
      path(audience, [[22.0, 0.04, 11.38], [22.0, .045, 12.44], [22.42, .045, 13.0]], material.green, .065, 'protected exit to street');
      flow(audience, 'building-services', 'platform', [[3.11, c + 1.48, 3.97], [3.11, ceilingY, 3.2], [6.31, ceilingY, 3.2], [6.31, p + 2.46, 3.21], [13.60, p + 2.46, 3.21]], material.slate, [.48, .85], 'Separate normal ventilation supply branch');
    }
  }
  const exam = section;
  update(t => {
    const time = moving ? clamp(t) : 0;
    const entryProgress = between(time, .230, .344);
    const entryOpen = time < .213 ? 1 : time < .230 ? 1 - between(time, .213, .230) : between(time, .344, .365);
    const carProgress = between(time, .641, .777);
    const liftOpen = time < .614 ? 1 : time < .641 ? 1 - between(time, .614, .641) : between(time, .777, .8);
    const mainAt = c - low + (p - c) * carProgress;
    const recover = scenario === 2;
    const checkOut = between(time, .33, .55), checkBack = between(time, .63, .86);
    const testAt = c - low + (p - c) * (checkOut - checkBack);
    const returned = recover && time >= .88;
    liftSign.visible=!returned;
    restoredSign.visible=returned;
    for(const arrow of airCues){
      arrow.visible=time>=.48;
      arrow.position.y=2.13-.66*((Math.max(0,time-.48)*8)%1);
    }
    if (closeBoard) closeBoard.visible = outageSign.visible = !returned;
    entryLift.pose(-entryLow + c * entryProgress, exam ? .55 : entryOpen);
    liftA.pose(alternate ? testAt * Number(recover) + (c - low) * Number(!recover) : mainAt, exam && !alternate ? 1 : alternate ? 0 : liftOpen,
      alternate && !returned ? material.amber : material.cyan);
    liftB.pose(alternate ? mainAt : c - low, alternate ? liftOpen : 0);
    for (const { treads, startX, low, dh, treadDepth, direction, n } of escalatorRuns) {
      const travel = time * 17 * direction;
      for (const [i, { tread, nosing }] of treads.entries()) {
        const slot = ((i + travel) % n + n) % n;
        const x = startX - (slot + .5) * treadDepth;
        const y = low + (slot + 1) * dh;
        tread.position.x = x;
        tread.position.y = y - (dh + .11) / 2;
        nosing.position.x = x + treadDepth * .38;
        nosing.position.y = y + .006;
      }
    }
    rotor.rotation.x = moving ? time * Math.PI * 14 : 0;
    for (const [i, paddle] of gatePaddles.entries()) paddle.rotation.y = (i ? 1 : -1) * 1.36 * Math.min(between(time, .375, .397), 1 - between(time, .478, .517));
    const trainOpen = between(time, .872, .914);
    bridgePlate.position.z = 1.19 + .34 * between(time,.914,.94);
    for (const [i, doorLeaf] of doors.entries()) doorLeaf.position.x = carDoorCentre + (i ? 1 : -1) * (.37 + .67 * trainOpen);
    if (!lead) return;
    let pose;
    if (time < .2) pose = walk(routeA, between(time, 0, .2));
    else if (time < .365) pose = [[entryCarX, c * entryProgress, entryCarZ], 0];
    else if (time < .4) pose = walk(routeB.slice(1), between(time, .365, .4));
    else if (time < .6) pose = walk(routeC, between(time, .4, .6));
    else if (time < .8) pose = [[leadX, c + (p - c) * carProgress, liftZ], 0];
    else if (time < .940) pose = walk(routeE.slice(0, -1), between(time, .80, .940));
    else pose = walk(routeE.slice(-2), between(time, .946, 1));
    lead.position.set(...pose[0]);
    lead.rotation.y = pose[1];
  });

  if (level === 0) {
    fit([0, buried ? -2.1 : (p + roof) * .23, 3.9], 62, [1.05, .82, 1.63]);
  } else if (level === 1) {
    fit([.8, (c + p) * .5 + 1.25, buried ? 2.3 : 3.7], 55, [.64, .62, 1.68]);
  } else if (level === 2) {
    fit([-1.0, (c + p) * .5 + 1.45, 5.88], 37, [.72, .55, 1.82]);
  } else if (level === 3) {
    fit([xA + .22, (c + p) * .5 + 1.41, liftZ + .12], 13.10, [.49, .43, 1.72]);
  } else {
    fit([-1.3, (p + c) * .49 + 1.16, 6.94], 55.0, [.64, .72, 1.76]);
  }
}

export const facilities = [{
  id: 'station',
  title: 'Passenger station',
  subtitle: 'Follow the same transfer from street to train through three different station layouts.',
  variants: [
    { id: 'underground', label: 'Underground' },
    { id: 'elevated', label: 'Elevated' },
    { id: 'at-grade', label: 'At-grade railway' },
  ],
  contexts: ['station', 'platform-interface', 'accessible-journey', 'station-plant', 'station-lift-reference', 'fire-systems'],
  sources: [
    {
      label: 'Crossrail Learning Legacy · Common station design',
      url: 'https://learninglegacy.crossrail.co.uk/documents/the-value-of-common-design-c100-crossrail-architectural-components/',
      scope: 'Examples of ticket halls, underground concourses, vertical circulation, shared finishes and building-services zoning. The layouts and dimensions here are illustrative.',
    },
    {
      label: 'Perkins Eastman · Metrotown station upgrades',
      url: 'https://www.perkinseastman.com/projects/metrotown-skytrain-station-upgrades-expansion/',
      scope: 'The station architect documents parallel lifts and escalators, multiple stationhouses, bus transfer and staff accommodation at an elevated station.',
    },
    {
      label: 'KONE · Elevator and escalator glossary',
      url: 'https://www.kone.com.au/tools-downloads/glossary/',
      scope: 'Manufacturer terminology for the car, guide, landing, doors and traction mechanism. The visible section illustrates one simplified lift.',
    },
    {
      label: 'TransLink · Elevator outages and alternate connections',
      url: 'https://www.translink.ca/elevators',
      scope: 'Operator guidance on accessibility and planning around service changes. The alternate and recovery arrangements are scenario assumptions.',
    },
    {
      label: 'Crossrail Learning Legacy · Essential building services',
      url: 'https://learninglegacy.crossrail.co.uk/documents/will-rooms-operate-loss-mains-power/',
      scope: 'Project evidence for the distinct plant, essential power, emergency lighting and communications interfaces. The model does not reproduce failure rules or smoke dispersal.',
    },
    {
      label: 'Crossrail Learning Legacy · Platform edge screen design',
      url: 'https://learninglegacy.crossrail.co.uk/documents/engineering-design-of-the-platform-edge-screens-for-the-elizabeth-lines-tunnel-stations/',
      scope: 'An example of architecture, platform equipment, rolling stock and ventilation interfaces. The teaching platform represents a different open-edge arrangement.',
    },
  ],
  levels: [
    { title: 'Place the station', text: 'Find the bus shelter, street entrance and tracks. Compare whether the platform sits below the street, above it or at track level with a footbridge.', focus: 'entrance', see: '#explore/station/station/station-pa/all', seeLabel: 'Explore the station overview' },
    { title: 'Open the building', text: 'Trace the fare line and the two platform lifts. Open walls expose the crew room, plant room and the stairs beside the passenger routes.', focus: 'fare-line', see: '#explore/station/station-plant/station-hvac/air', seeLabel: 'Explore station plant' },
    { title: 'Compare the equipment', text: 'Find the wide gate, the opposing escalator runs, call stations and air supply. The public route, the service corridor and the protected stair have different purposes.', focus: 'building-services', see: '#explore/station/air-handler-section/hvac-air-handler/section', seeLabel: 'Inspect the air handler' },
    { title: 'Look inside a lift', text: 'Follow the suspension over the traction and deflector sheaves. The guided cabin and counterweight move in opposite directions. The landing doors and their contacts stay at each floor.', focus: 'lift-a', see: '#explore/station/station-lift-reference/station-lift-reference/landing', seeLabel: 'Inspect the lift landing' },
    { title: 'Travel from bus to train', text: 'Follow one passenger, from the bus shelter through the wide gate and the platform lift. Pause as the doors open. A short plate spans the gap in this example before the traveller crosses.', focus: 'platform', see: '#learn/accessible-journey', seeLabel: 'Compare boarding assistance' },
    { title: 'Compare service conditions', text: 'Follow the alternate lift when the main lift is out of service. The green line identifies a separate protected exit, whose use depends on an approved station emergency plan.', focus: 'lift-b', see: '#explore/station/fire-systems/emergency-lighting/notify', seeLabel: 'Explore emergency systems' },
  ],
  scenarios: [
    {
      title: 'Normal service',
      text: 'The wide gate and primary platform lift are available. Follow the route to the selected doorway, where compatible train and platform levels are assumed.',
      evidence: 'A complete journey needs a usable route at every level, plus an accessible boarding interface. The model has no crowd, queue, capacity or clearance assessment.',
    },
    {
      title: 'Primary lift unavailable',
      text: 'The primary cabin remains stationary with its landing doors closed. The passenger receives an alternate route using Lift B on the same platform.',
      evidence: 'This diversion works because this example has a second usable lift, signage and a connected approach. Real passengers may need staff assistance or an alternative station if any link is missing.',
      steps: [
        { title: 'Arrive at the bus stop', text: 'The street approach is available. Find the entrance before selecting an accessible way to the platform.', focus: 'interchange', result: 'An outage at one lift does not describe the status of the rest of the journey.' },
        { title: 'Use the street entrance lift', text: 'The entrance cabin is available and connects street to concourse.', focus: 'entrance', result: 'The failed platform lift and the operating street lift serve different changes of level.' },
        { title: 'Reach the wide gate', text: 'Look beyond the fare line for the sign that directs passengers towards Lift B.', focus: 'fare-line', result: 'A diversion needs a continuous approach and useful directions from before the changed route.' },
        { title: 'Enter the alternate cabin', text: 'The passenger follows the amber branch to Lift B while the primary cabin remains closed.', focus: 'lift-b', result: 'The second cabin serves the same platform. Using it depends on its own availability and accessible approach.' },
        { title: 'Arrive at the alternate landing', text: 'Lift B reaches the platform before it opens its landing doors.', focus: 'lift-b', result: 'The alternative journey delivers the passenger to a different place on the same platform.' },
        { title: 'Continue to the chosen doorway', text: 'Follow the platform from the alternate landing to the train.', focus: 'train-door', result: 'An available lift provides access to the platform. The selected doorway still needs a usable boarding interface.' },
      ],
    },
    {
      title: 'Check and restore',
      text: 'The empty primary cabin makes a test trip while the ongoing passenger journey stays on the alternate route. Its status indication changes after the illustrative check.',
      evidence: 'Changing the indicator represents a decision after suitable travel and door evidence. Release authority, inspections and emergency instructions follow the station’s own arrangements.',
      steps: [
        { title: 'Arrive during the return check', text: 'The passenger starts on the same public approach while Lift A remains restricted.', focus: 'interchange', result: 'A route can remain usable using an alternative while maintenance checks another link.' },
        { title: 'Use the street entrance lift', text: 'The outer lift remains in passenger service while the empty primary platform lift is prepared for checking.', focus: 'entrance', result: 'An operating cabin on one leg gives no evidence about a different cabin at another level.' },
        { title: 'Keep the published diversion', text: 'The passenger approaches the wide gate while the primary cabin starts its empty trip.', focus: 'fare-line', result: 'Cabin motion is an observation during a check. The station still needs evidence and release before reopening it.' },
        { title: 'Enter Lift B during the check', text: 'The passenger reaches Lift B. The primary cabin remains separate from this trip.', focus: 'lift-b', result: 'The proposed accessible route stays continuous while the primary lift is restricted.' },
        { title: 'Compare both cabin trips', text: 'The passenger arrives at platform level using Lift B. Lift A is completing its return check.', focus: 'lift-a', result: 'In the model the empty cabin reaches both landings. This illustrates one observation in a larger release decision.' },
        { title: 'Show the restored indication', text: 'Lift A is shown available after the check. The passenger finishes the journey already started through Lift B.', focus: 'lift-a', result: 'Correct travel and door evidence support restoration under the railway’s own procedure. The platform-to-train interface still needs its own checks.' },
      ],
    },
  ],
  steps: [
    { title: 'Arrive at the bus stop', text: 'Leave the shelter and find the paved station approach.', focus: 'interchange', result: 'The pedestrian connection begins outside the stationhouse.' },
    { title: 'Enter the station', text: 'Reach the entrance lift and enter its cabin.', focus: 'entrance', result: 'The cabin and landing meet at the street. The same entrance can lead down or up to the fare hall.' },
    { title: 'Reach the fare line', text: 'Travel to the concourse and approach the wide gate.', focus: 'fare-line', result: 'The wide opening gives a step-free lane through the unpaid-to-paid boundary.' },
    { title: 'Choose a platform lift', text: 'Pass through the gate and enter the primary platform lift in normal service.', focus: 'lift-a', result: 'The alternative route changes the lift and the approach. Stairs and escalators remain separate means of circulation.' },
    { title: 'Arrive at platform level', text: 'The cabin stops level before the receiving doors open.', focus: 'lift-b', result: 'Each landing remains in the building. The travelling cabin doors align with one landing at a time.' },
    { title: 'Cross the boarding interface', text: 'Move from the waiting area through the selected train doorway.', focus: 'train-door', result: 'A usable lift gets the passenger to the platform. Boarding also depends on the vehicle-to-platform height and gap at the chosen doorway.' },
  ],
  build: buildStation,
}];
