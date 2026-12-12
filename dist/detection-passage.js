// A replayable teaching example, not detector timing, logic or recovery settings.
export const DETECTION_BOUNDARIES = Object.freeze([-2.5, 2.5]);
export const AXLE_OFFSETS = Object.freeze([-.65, .65]);
const end = 4.65, travel = 2 * end;
const [entry, exit] = DETECTION_BOUNDARIES;
const [rear, front] = AXLE_OFFSETS;
const reaches = (boundary, offset) => (boundary - offset + end) / travel;

// The wheel centre crossing a section limit is the event in this ideal model.
// The stage buttons seek to exactly the same events as continuous playback.
export const PASSAGE_EVENTS = Object.freeze({
  firstIn: reaches(entry, front), lastIn: reaches(entry, rear),
  firstOut: reaches(exit, front), lastOut: reaches(exit, rear),
});

export function detectionPassage(phase, interrupted = false) {
  const progress = Math.max(0, Math.min(1, (Number(phase) || 0) / 5));
  let position = -end + travel * progress;
  // Both examples are identical until the first axle leaves. Then the stopped
  // example eases to rest before the second axle can leave.
  if (interrupted && progress > PASSAGE_EVENTS.firstOut) {
    const distance = 2.62 - (exit - front);
    const t = Math.min(1, (position - (exit - front)) / (2 * distance));
    position = exit - front + distance * t * (2 - t);
  }
  const axles = AXLE_OFFSETS.map(offset => position + offset);
  // Absorb floating point roundoff when seeking to the crossing instant.
  const passed = (x, boundary) => x >= boundary - 1e-9;
  const entered = axles.filter(x => passed(x, entry)).length;
  const exited = axles.filter(x => passed(x, exit)).length;
  const inside = axles.map(x => passed(x, entry) && !passed(x, exit));
  return {
    position, axles, inside, entered, exited, remaining: entered - exited,
    occupied: entered !== exited, referenceRead: position >= 0,
    travelSinceReference: Math.max(0, position),
  };
}
