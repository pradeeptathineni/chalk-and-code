// tools/gate-bench-wires.mjs - Reports every wire of a finished gate bench circuit that passes behind a box.
// It follows the same path the bench draws (wirePath in rules.js), so a layout can be checked without a browser.
//
// Run from the repository root:  node tools/gate-bench-wires.mjs [task ...]
import { readFileSync } from "node:fs"
import vm from "node:vm"

const source = readFileSync(new URL("../content/sims/gate-bench/rules.js", import.meta.url), "utf8")
const G = vm.runInNewContext(`${source}; GateBench`)
const { W, w: BW, h: BH, outX } = G.LAYOUT
// One circuit that does each task, as its kept string (the same ones tools/gate-bench.test.mjs builds)
const SOLUTIONS = {
  mux: "NAAO|a--b0-ca-12-|3", decoder: "NNAAAA|a--b--01-0b-a1-ab-|2345", slice: "XXXAAO|bd-a0-1c-a0-c1-34-|25", latch: "NAAS|a--ab-0b-12-|3",
  flip: "NLL|b--a0-1b-|2", bit: "MF|b1a0c-|1", counter: "XNFF|23-3--0a-1a-|23", memory: "NAABBM|a--c0-ca-b1db2da34|5",
  first: "A|ab-|0",
  feeding: "OANA|ab-ab-1--02-|3",
  nandnot: "D|aa-|0",
  nandand: "DD|ab-00-|1",
  nandor: "DDD|aa-bb-01-|2",
  andnot: "NA|b--a0-|1",
  notand: "AN|ab-0--|1",
}

// The wires of a task's circuit that pass behind a box, as lines of words
function behind(task) {
  const spec = G.TASKS[task], made = G.unpack(task, SOLUTIONS[task])
  const name = (s) => (s[0] === "i" ? spec.inputs[Number(s.slice(1))] : `slot ${Number(s.slice(1)) + 1}`)
  const wires = []
  made.kinds.forEach((kind, k) => kind && made.pins[k].forEach((s, i) => s && wires.push({ s, pin: i, to: [spec.at[k][0] - BW / 2, spec.at[k][1] + (i - (G.KINDS[kind].pins.length - 1) / 2) * 22], words: `${name(s)} to slot ${k + 1}` })))
  made.outs.forEach((s, j) => s && wires.push({ s, to: [outX, spec.outs[j]], words: `${name(s)} to ${spec.outputs[j]}` }))
  const found = []
  for (const wire of wires) {
    const route = G.wirePath(task, wire.s, wire.to, wire.pin || 0)
    // Points along the wire. The two ends touch the edge of a box by design, so the first and last few are left out.
    const points = []
    if (route.curve) {
      const [a, b, c, d] = route.curve
      for (let n = 3; n <= 97; n++) { const t = n / 100; points.push([0, 1].map((i) => a[i] * (1 - t) ** 3 + 3 * b[i] * (1 - t) ** 2 * t + 3 * c[i] * (1 - t) * t ** 2 + d[i] * t ** 3)) }
    } else {
      route.line.slice(1, -2).forEach((a, i) => { const b = route.line[i + 2]; for (let n = 0; n <= 40; n++) points.push([a[0] + ((b[0] - a[0]) * n) / 40, a[1] + ((b[1] - a[1]) * n) / 40]) })
    }
    const hit = new Set()
    for (const [x, y] of points) spec.at.forEach(([bx, by], k) => { if (Math.abs(x - bx) < BW / 2 - 1 && Math.abs(y - by) < BH / 2 - 1) hit.add(k + 1) })
    if (hit.size) found.push(`${task}: the wire from ${wire.words} passes behind slot ${[...hit].join(" and ")}`)
  }
  return found
}

const asked = process.argv.slice(2)
const lines = (asked.length ? asked : Object.keys(SOLUTIONS)).flatMap(behind)
console.log(lines.length ? lines.join("\n") : "No wire passes behind a box.")
process.exit(asked.length && lines.length ? 1 : 0)
