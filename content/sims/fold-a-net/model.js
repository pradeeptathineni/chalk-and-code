// fold-a-net/model.js - Fold a net: the faces of a box or a square pyramid laid flat, their areas, and where each
// corner goes as the net folds up.
// No drawing in here, so every number can be tested in Node (tools/tests/fold-a-net-model.test.mjs).

function foldANetModel() {
  const START = { length: 4, width: 3, height: 2 };
  const START_PYRAMID = { side: 4, slant: 5 };

  function box(set) {
    const [l, w, h] = [set.length, set.width, set.height];
    const [flat, front, end] = [l * w, l * h, w * h];
    return {
      flat, front, end,
      area: 2 * (flat + front + end),
      volume: l * w * h,
      rows: { flat: `${l} × ${w} = ${flat} each`, front: `${l} × ${h} = ${front} each`, end: `${w} × ${h} = ${end} each` },
      sum: `2 × ${flat} + 2 × ${front} + 2 × ${end} = ${2 * (flat + front + end)} squares`,
    };
  }
  function pyramid(set) {
    const [b, s] = [set.side, set.slant];
    const [base, face] = [b * b, (b * s) / 2];
    return {
      base, face,
      area: base + 4 * face,
      rows: { base: `${b} × ${b} = ${base}`, face: `half of ${b} × ${s} = ${face} each` },
      sum: `${base} + 4 × ${face} = ${base + 4 * face} squares`,
    };
  }

  // Where the corners of each face are when the net is folded by a share from 0 (flat) to 1 (closed).
  // x runs along the length, y along the width, z straight up. Each face is a list of corners in order.
  function boxFaces(set, fold) {
    const [l, w, h] = [set.length, set.width, set.height];
    const t = (fold * Math.PI) / 2;
    const [out, up] = [Math.cos(t), Math.sin(t)];
    const side = (at) => [at(0, 0), at(1, 0), at(1, h), at(0, h)];
    return {
      bottom: [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0]],
      front: side((along, d) => [along * l, -d * out, d * up]),
      back: side((along, d) => [along * l, w + d * out, d * up]),
      left: side((along, d) => [-d * out, along * w, d * up]),
      right: side((along, d) => [l + d * out, along * w, d * up]),
      // The top hangs from the far edge of the back face and turns twice as far, so it ends up lying over the box
      top: [[0, 0], [1, 0], [1, w], [0, w]].map(([along, e]) => [along * l, w + h * out + e * Math.cos(2 * t), h * up + e * Math.sin(2 * t)]),
    };
  }
  // Each triangle turns about its edge of the square until the four tips meet over the middle
  const closedTurn = (set) => Math.acos(-set.side / (2 * set.slant));
  function pyramidFaces(set, fold) {
    const [b, s] = [set.side, set.slant];
    const t = fold * closedTurn(set);
    const [out, up] = [s * Math.cos(t), s * Math.sin(t)];
    return {
      base: [[0, 0, 0], [b, 0, 0], [b, b, 0], [0, b, 0]],
      front: [[0, 0, 0], [b, 0, 0], [b / 2, -out, up]],
      back: [[0, b, 0], [b, b, 0], [b / 2, b + out, up]],
      left: [[0, 0, 0], [0, b, 0], [-out, b / 2, up]],
      right: [[b, 0, 0], [b, b, 0], [b + out, b / 2, up]],
    };
  }
  // How tall the closed pyramid stands: less than the slant height, which is measured up a leaning face
  const tall = (set) => Math.sqrt(set.slant * set.slant - (set.side * set.side) / 4);
  return { START, START_PYRAMID, box, pyramid, boxFaces, pyramidFaces, closedTurn, tall };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.FoldANet = foldANetModel();
