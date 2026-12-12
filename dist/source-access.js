// 2026-12-12. These publishers did not return a successful response in two
// attempts. A failed automated check does not establish that a link is dead.
export const limitedAccess = new Set(["CI02", "CI09", "CI10", "CM07", "DP07", "E03", "EL07", "EVL07", "F09", "F10", "F16", "F19", "F20", "K19", "K20", "MD11", "N-CROSS", "N-OOC-PIT", "OC09", "OC11", "P05", "PR01", "PR06", "RDX05", "T05"]);
export function accessNote(id) {
  return limitedAccess.has(id)
    ? '<small class="source-lookup">We could not confirm access to this link. If it fails, search the publisher’s catalogue using the title above.</small>'
    : '';
}
