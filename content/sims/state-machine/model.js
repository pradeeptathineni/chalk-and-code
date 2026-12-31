// state-machine/model.js - Two machines with states: a traffic light at a crossing, and a lock that opens on three
// presses in the right order. No drawing in here, so every table can be tested in Node (tools/tests/state-machine-model.test.mjs).
//
// What the model leaves out: a real crossing times its lights in seconds and holds a green for many ticks, and a
// real lock has more than two buttons. Each state here lasts one tick.

function stateMachineModel() {
  // A state's number as its two flip-flop bits, top bit first
  const code = (n) => `${(n >> 1) & 1}${n & 1}`;

  // The crossing: four states, held by two flip-flops. The lamps depend on the state alone.
  const light = [
    { name: "Main green", main: "green", side: "red" },
    { name: "Main yellow", main: "yellow", side: "red" },
    { name: "Side green", main: "red", side: "green" },
    { name: "Side yellow", main: "red", side: "yellow" },
  ];
  // The state table: the main road keeps its green until a car waits on the side road, then the light goes around once
  function lightNext(state, car) {
    if (state === 0) return car ? 1 : 0;
    return (state + 1) % 4;
  }
  // The same table as gates. q1 and q0 are the flip-flops' bits now, and the answer is what waits at their inputs.
  function lightGates(q1, q0, car) {
    const d1 = q1 !== q0 ? 1 : 0; // Q1 XOR Q0
    const d0 = !q0 && (q1 || car) ? 1 : 0; // NOT Q0 AND (Q1 OR car)
    return { d1, d0 };
  }
  // Each row of the crossing's table, for the drawing: car is 0, 1, or null when it makes no difference
  const lightRows = [
    { state: 0, car: 0, next: 0 },
    { state: 0, car: 1, next: 1 },
    { state: 1, car: null, next: 2 },
    { state: 2, car: null, next: 3 },
    { state: 3, car: null, next: 0 },
  ];
  // The states a run passes through. cars holds one 0 or 1 for each tick.
  function lightRun(cars, start = 0) {
    const seen = [start];
    for (const car of cars) seen.push(lightNext(seen[seen.length - 1], car ? 1 : 0));
    return seen;
  }

  // The lock. A press is "L" or "R". The lock is open when the last three presses were the code, and at no other time.
  const codes = ["LRR", "LRL"];
  const lockStates = ["None right", "One right", "Two right", "Open"];
  const shouldBeOpen = (presses, key) => presses.length >= 3 && presses.slice(-3) === key;
  // The table that does it: state n means the last n presses are the first n of the code, and no longer run is.
  function lockTable(key) {
    const table = [];
    for (let n = 0; n < 4; n++) {
      table.push({});
      for (const press of "LR") {
        const seen = key.slice(0, n) + press;
        let k = Math.min(3, seen.length);
        while (k > 0 && seen.slice(-k) !== key.slice(0, k)) k--;
        table[n][press] = k;
      }
    }
    return table;
  }
  // A table with nothing filled in
  const blank = () => [0, 1, 2, 3].map(() => ({ L: null, R: null }));
  const empty = (table) => table.reduce((sum, row) => sum + (row.L === null ? 1 : 0) + (row.R === null ? 1 : 0), 0);
  // Where a table takes the lock from the start. null if it meets an empty box.
  function follow(table, presses) {
    let state = 0;
    for (const press of presses) {
      state = table[state][press];
      if (state === null) return null;
    }
    return state;
  }
  // Every list of 1 to `longest` presses, shortest first, Left before Right
  function lists(longest) {
    const out = [];
    let row = [""];
    for (let n = 1; n <= longest; n++) {
      row = row.flatMap((s) => [`${s}L`, `${s}R`]);
      out.push(...row);
    }
    return out;
  }
  // Test a filled table against the rule. Returns { ok, tried } or the first list of presses it gets wrong.
  function check(table, key, longest = 8) {
    const all = lists(longest);
    for (const presses of all) {
      const open = follow(table, presses) === 3;
      const should = shouldBeOpen(presses, key);
      if (open !== should) return { ok: false, presses, open, should };
    }
    return { ok: true, tried: all.length };
  }
  // A table as bits: one row for each state and press. Left is 0 and Right is 1.
  function bits(table) {
    const rows = [];
    for (let n = 0; n < 4; n++)
      for (const press of "LR") {
        const next = table[n][press];
        rows.push({ q1: (n >> 1) & 1, q0: n & 1, press: press === "R" ? 1 : 0, d1: next === null ? null : (next >> 1) & 1, d0: next === null ? null : next & 1 });
      }
    return rows;
  }
  // The gates for the code Left, Right, Right, found from its table in bits
  function lockGates(q1, q0, press) {
    const d1 = press && q1 !== q0 ? 1 : 0; // In AND (Q1 XOR Q0)
    const d0 = !press || (q1 && !q0) ? 1 : 0; // NOT In OR (Q1 AND NOT Q0)
    return { d1, d0, open: q1 && q0 ? 1 : 0 };
  }
  const say = (presses) => [...presses].map((c) => (c === "L" ? "Left" : "Right")).join(", ");

  return { code, light, lightNext, lightGates, lightRows, lightRun, codes, lockStates, shouldBeOpen, lockTable, blank, empty, follow, lists, check, bits, lockGates, say };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.StateMachine = stateMachineModel();
