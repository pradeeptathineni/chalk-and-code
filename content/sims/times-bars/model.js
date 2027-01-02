// times-bars/model.js - Two amounts compared by copies, or by what is added.
// No drawing in here, so every number can be tested in Node (tools/tests/times-bars-model.test.mjs).

function timesBarsModel() {
  const times = (ben, n) => ben * n;
  const more = (ben, n) => ben + n;
  return { times, more };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.TimesBars = timesBarsModel();
