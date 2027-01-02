// two-groups/model.js - Two groups of four with the same average gap, and how many average gaps apart their means are.
// No drawing in here, so every number can be tested in Node (tools/tests/two-groups-model.test.mjs).

function twoGroupsModel() {
  // Shade is centered on 10. Half of each group sits one average gap below its mean and half one above
  const group = (mean, gap) => [mean - gap, mean - gap, mean + gap, mean + gap];
  const shade = (gap) => group(10, gap);
  const sun = (gap, apart) => group(10 + apart, gap);
  const count = (gap, apart) => apart / gap;
  const say = (n) => String(Math.round(n * 100) / 100);
  return { group, shade, sun, count, say };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.TwoGroups = twoGroupsModel();
