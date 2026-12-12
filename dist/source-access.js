// HTTP reachability on 2026-12-12. A response can vary with the network or reader.
// A non-success status in this sample does not establish that a reference is dead.
export const limitedAccess = new Set(["CI02", "CI09", "CI10", "CM07", "CM13", "E03", "EL07", "F09", "F10", "F16", "F19", "F20", "K19", "K20", "MD11", "N-CROSS", "N-OOC-PIT", "N08", "NET01", "OC09", "OC11", "P05", "PR01", "PR06", "RDX05"]);
export const limitedFacilityAccess = new Set(["facility/drainage/3", "facility/power/4", "facility/power/5", "facility/telecom/3"]);
export function accessNote(id) {
  return limitedAccess.has(id)||limitedFacilityAccess.has(id)
    ? '<small class="source-lookup">Automated access was inconclusive. If the link fails, look up the title with the publisher.</small>'
    : '';
}
