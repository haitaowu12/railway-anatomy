// HTTP reachability on 2026-12-12. A response can vary with the network or reader.
// A non-success status in this sample does not establish that a reference is dead.
export const limitedAccess = new Set(["CI02", "CI09", "CI10", "CM07", "CM13", "E03", "EL07", "F09", "F10", "F16", "F19", "F20", "K19", "K20", "MD11", "N-CROSS", "N-OOC-PIT", "N08", "NET01", "OC09", "OC11", "P05", "PR01", "PR06", "RDX05"]);
export const limitedFacilityAccess = new Set(["facility/drainage/3", "facility/power/4", "facility/power/5", "facility/telecom/3"]);
const limitedReadings=new Set(["https://rb.indianrailways.gov.in/public/cms/viewContents?documentMasterId=13455", "https://www.grundfos.com/uk/learn/ecademy/all-courses/lc-level-controllers/an-introduction-to-the-lc-level-controller", "https://www.tsb.gc.ca/eng/rapports-reports/rail/2023/r23d0108/r23d0108.html", "https://eur-lex.europa.eu/eli/reg/2014/1300/2023-09-28/eng", "https://journals.sagepub.com/doi/10.1177/03611981241240762", "https://www.mdpi.com/1424-8220/23/4/2138"]);
export function accessNote(id) {
  return limitedReadings.has(id.split("#")[0])||limitedAccess.has(id)||limitedFacilityAccess.has(id)
    ? '<small class="source-lookup">Automated access was inconclusive. If the link fails, look up the title with the publisher.</small>'
    : '';
}
