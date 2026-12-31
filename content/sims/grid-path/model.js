// grid-path/model.js - Finding the shortest way across a map of squares by spreading a wave of numbers out from the
// goal, then walking downhill. No drawing in here, so every count can be tested in Node (tools/tests/grid-path-model.test.mjs).
//
// What the model leaves out: every move costs the same, the robot moves only up, down, left, and right, and the map
// is known before the robot starts. A real robot builds its map as it goes and has to turn, which takes time.

function gridPathModel() {
  const COLS = 8;
  const ROWS = 6;
  // The four moves, in the order the robot tries them when two are equally good: up, right, down, left
  const MOVES = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  // Maps: # is a wall, S the robot, G the goal
  const MAPS = {
    "Yard 1": ["...#...G", "...#....", "S..#....", "........", "........", "........"],
    "Yard 2": ["#.......", "..#.##.G", ".#.##.#.", "S......#", "..#.###.", ".#......"],
    "Yard 3": [".....#..", ".....#..", "S....#G.", ".....#..", ".....#..", ".....#.."],
  };
  const key = (x, y) => y * COLS + x;

  function read(name) {
    const rows = MAPS[name];
    const walls = new Set();
    let start = null;
    let goal = null;
    rows.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c === "#") walls.add(key(x, y));
        if (c === "S") start = [x, y];
        if (c === "G") goal = [x, y];
      }),
    );
    return { walls, start, goal };
  }
  const open = (map, x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !map.walls.has(key(x, y));

  // The wave: the goal is 0, every open square beside a numbered one gets the next number. upTo stops it early.
  function wave(map, upTo = Infinity) {
    const steps = new Map([[key(...map.goal), 0]]);
    let edge = [map.goal];
    let n = 0;
    while (edge.length && n < upTo) {
      const next = [];
      for (const [x, y] of edge) {
        for (const [dx, dy] of MOVES) {
          const [nx, ny] = [x + dx, y + dy];
          if (open(map, nx, ny) && !steps.has(key(nx, ny))) {
            steps.set(key(nx, ny), n + 1);
            next.push([nx, ny]);
          }
        }
      }
      if (!next.length) break;
      edge = next;
      n++;
    }
    return { steps, reached: n, done: !edge.length || n < upTo };
  }
  // How many rounds the wave needs before nothing new gets a number
  const rounds = (map) => wave(map).reached;

  // Walk from the robot to the goal, always to a neighbor with a smaller number. Null when the wave never reached the robot.
  function path(map) {
    const { steps } = wave(map);
    if (!steps.has(key(...map.start))) return null;
    const way = [map.start];
    let [x, y] = map.start;
    while (steps.get(key(x, y)) > 0) {
      const here = steps.get(key(x, y));
      const [dx, dy] = MOVES.find(([mx, my]) => steps.get(key(x + mx, y + my)) === here - 1 && open(map, x + mx, y + my));
      [x, y] = [x + dx, y + dy];
      way.push([x, y]);
    }
    return way;
  }
  const shortest = (map) => {
    const way = path(map);
    return way ? way.length - 1 : null;
  };

  // The maze rule from before: keep your right hand on the wall. Starts facing right. Null when it never arrives.
  function handOnWall(map, limit = 400) {
    let [x, y] = map.start;
    let facing = 1;
    const way = [[x, y]];
    while (way.length <= limit) {
      if (x === map.goal[0] && y === map.goal[1]) return way;
      let moved = false;
      for (const turn of [1, 0, 3, 2]) {
        const d = (facing + turn) % 4;
        const [nx, ny] = [x + MOVES[d][0], y + MOVES[d][1]];
        if (open(map, nx, ny)) {
          [x, y, facing] = [nx, ny, d];
          way.push([x, y]);
          moved = true;
          break;
        }
      }
      if (!moved) return null;
    }
    return null;
  }

  // Flip a wall. The robot's square and the goal's can't be walled.
  function toggle(map, x, y) {
    if ((x === map.start[0] && y === map.start[1]) || (x === map.goal[0] && y === map.goal[1])) return false;
    if (map.walls.has(key(x, y))) map.walls.delete(key(x, y));
    else map.walls.add(key(x, y));
    return true;
  }

  return { COLS, ROWS, MOVES, MAPS, key, read, open, wave, rounds, path, shortest, handOnWall, toggle };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.GridPath = gridPathModel();
