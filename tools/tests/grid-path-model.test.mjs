// tools/tests/grid-path-model.test.mjs - The shortest-way simulation shows only what its model works out: every count the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/grid-path/model.js"
const M = globalThis.GridPath
const steps = (way) => (way ? way.length - 1 : null)

test("the wave numbers one more ring of squares each step", () => {
  const map = M.read("Yard 1")
  // The goal is in a corner, so step 1 adds two squares and step 2 adds three
  assert.deepEqual([0, 1, 2, 3].map((n) => M.wave(map, n).steps.size), [1, 3, 6, 10])
  assert.equal(M.rounds(map), 13)
  assert.equal(M.wave(map).steps.size, 45)
  assert.equal(M.wave(map).steps.get(M.key(...map.start)), 11)
})

test("walking downhill takes exactly as many steps as the robot's number, on every map with a way", () => {
  for (const name of Object.keys(M.MAPS)) {
    const map = M.read(name)
    const way = M.path(map)
    const mine = M.wave(map).steps.get(M.key(...map.start))
    if (mine === undefined) assert.equal(way, null)
    else {
      assert.equal(steps(way), mine)
      // Each step moves to a square beside the last one, and never into a wall
      way.slice(1).forEach(([x, y], k) => {
        assert.equal(Math.abs(x - way[k][0]) + Math.abs(y - way[k][1]), 1)
        assert.ok(M.open(map, x, y))
      })
    }
  }
})

test("no way across can be shorter than the wave's: every route of up to 11 steps on Yard 1 is tried", () => {
  const map = M.read("Yard 1")
  let least = Infinity
  const seen = new Map()
  const go = (x, y, n) => {
    if (n >= least || (seen.get(M.key(x, y)) ?? Infinity) <= n) return
    seen.set(M.key(x, y), n)
    if (x === map.goal[0] && y === map.goal[1]) return void (least = n)
    if (n < 11) for (const [dx, dy] of M.MOVES) if (M.open(map, x + dx, y + dy)) go(x + dx, y + dy, n + 1)
  }
  go(...map.start, 0)
  assert.equal(least, 11)
})

test("the lesson's numbers for the three yards", () => {
  const [one, two, three] = ["Yard 1", "Yard 2", "Yard 3"].map(M.read)
  assert.equal(M.shortest(one), 11)
  assert.equal(steps(M.handOnWall(one)), 15)
  assert.equal(M.shortest(two), 11)
  assert.equal(steps(M.handOnWall(two)), 49)
  assert.equal(M.wave(two).steps.size, 34)
  // Yard 3: a wall from top to bottom. The wave numbers 12 squares and stops.
  assert.equal(M.shortest(three), null)
  assert.equal(M.handOnWall(three), null)
  assert.equal(M.wave(three).steps.size, 12)
  assert.equal(M.rounds(three), 4)
})

test("opening one square of Yard 3's wall makes a way, and where the gap is sets how long", () => {
  const middle = M.read("Yard 3")
  M.toggle(middle, 5, 2)
  assert.equal(M.shortest(middle), 6)
  const bottom = M.read("Yard 3")
  M.toggle(bottom, 5, 5)
  assert.equal(M.shortest(bottom), 12)
  assert.equal(steps(M.handOnWall(bottom)), 18)
})

test("a goal out in the open is never found by the wall rule, and the wave finds it", () => {
  const map = { walls: new Set(), start: [0, 2], goal: [4, 3] }
  assert.equal(M.handOnWall(map), null)
  assert.equal(M.shortest(map), 5)
})

test("the robot's square and the goal's can't be walled", () => {
  const map = M.read("Yard 1")
  assert.equal(M.toggle(map, ...map.start), false)
  assert.equal(M.toggle(map, ...map.goal), false)
  assert.equal(M.toggle(map, 1, 1), true)
  assert.ok(!M.open(map, 1, 1))
})
