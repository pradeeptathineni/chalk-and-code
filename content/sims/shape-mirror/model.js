// shape-mirror/model.js - Flat shapes, their lines of symmetry and turns, and the angle sum of a polygon.
// No drawing in here, so every number can be tested in Node (tools/tests/shape-mirror-model.test.mjs).

function shapeMirrorModel() {
  const at = (deg, r = 1) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
  const regular = (n, start = 90) => Array.from({ length: n }, (_, i) => at(start + (360 * i) / n));
  // Corners around the middle of the shape, with y going up
  const SHAPES = [
    { key: "equal-triangle", name: "Equilateral triangle", corners: regular(3) },
    { key: "isosceles", name: "Isosceles triangle", corners: [[0, 1.1], [-0.65, -0.55], [0.65, -0.55]] },
    { key: "scalene", name: "Scalene triangle", corners: [[-0.5, 0.75], [-0.9, -0.55], [1.1, -0.45]] },
    { key: "square", name: "Square", corners: regular(4, 45) },
    { key: "rectangle", name: "Rectangle", corners: [[1.1, 0.6], [-1.1, 0.6], [-1.1, -0.6], [1.1, -0.6]] },
    { key: "rhombus", name: "Rhombus", corners: [[1.15, 0], [0, 0.7], [-1.15, 0], [0, -0.7]] },
    { key: "parallelogram", name: "Parallelogram", corners: [[-0.6, 0.55], [1.2, 0.55], [0.6, -0.55], [-1.2, -0.55]] },
    { key: "kite", name: "Kite", corners: [[0, 0.7], [-0.8, 0.2], [0, -1.1], [0.8, 0.2]] },
    { key: "pentagon", name: "Regular pentagon", corners: regular(5) },
    { key: "hexagon", name: "Regular hexagon", corners: regular(6, 0) },
  ];
  const shape = (key) => SHAPES.find((s) => s.key === key) || SHAPES[0];

  // The point mirrored in a line through the middle, tilted by deg
  function mirror([x, y], deg) {
    const [c, s] = at(2 * deg);
    return [x * c + y * s, x * s - y * c];
  }
  const turn = ([x, y], deg) => {
    const [c, s] = at(deg);
    return [x * c - y * s, x * s + y * c];
  };
  const lands = (corners, moved) => moved.every(([x, y]) => corners.some(([a, b]) => Math.hypot(a - x, b - y) < 1e-6));

  const fits = (key, deg) => lands(shape(key).corners, shape(key).corners.map((p) => mirror(p, deg)));
  // Every tilt from 0 to 179 degrees whose line is a line of symmetry
  const lines = (key) => Array.from({ length: 180 }, (_, d) => d).filter((d) => fits(key, d));
  // How many times in one full turn the shape looks as it did at the start
  const turns = (key) => Array.from({ length: 360 }, (_, d) => d).filter((d) => lands(shape(key).corners, shape(key).corners.map((p) => turn(p, d)))).length;

  const triangles = (sides) => sides - 2;
  const angleSum = (sides) => (sides - 2) * 180;
  // Each angle of a polygon whose angles are all equal, to one decimal place
  const eachAngle = (sides) => Math.round((angleSum(sides) * 10) / sides) / 10;
  const NAMES = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 11: "11-sided polygon", 12: "dodecagon" };

  // A polygon with no dents whose sides differ: the corners of a regular one pushed out or in a little
  const uneven = (sides) => regular(sides).map(([x, y], i) => [x * (1.25 - 0.12 * (i % 2)), y * (0.8 + 0.08 * (i % 3 === 0 ? 1 : 0))]);

  return { SHAPES, shape, regular, uneven, mirror, turn, fits, lines, turns, triangles, angleSum, eachAngle, NAMES };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.ShapeMirror = shapeMirrorModel();
