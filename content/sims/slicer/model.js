// slicer/model.js - The flat shape a straight cut leaves in a box or a square pyramid.
// No drawing in here, so every number can be tested in Node (tools/tests/slicer-model.test.mjs).

function slicerModel() {
  const BOX = { long: 6, wide: 4, tall: 3 };
  const PYRAMID = { side: 6, tall: 6 };
  // Corners of the cross-section in space, as [along, across, up]. at runs from 0 to 1 through the solid.
  // "level" lies flat; "across" stands up and cuts the long way's position; "along" stands up the other way
  function cut(solid, way, at) {
    if (solid === "box") {
      const { long: l, wide: w, tall: t } = BOX;
      if (way === "level") return [[0, 0, at * t], [l, 0, at * t], [l, w, at * t], [0, w, at * t]];
      if (way === "across") return [[at * l, 0, 0], [at * l, w, 0], [at * l, w, t], [at * l, 0, t]];
      return [[0, at * w, 0], [l, at * w, 0], [l, at * w, t], [0, at * w, t]];
    }
    const { side: s, tall: t } = PYRAMID;
    const half = s / 2;
    if (way === "level") {
      const h = at * t;
      const r = half * (1 - at);
      return [[half - r, half - r, h], [half + r, half - r, h], [half + r, half + r, h], [half - r, half + r, h]];
    }
    // Standing up, d from the middle: a triangle through the point, otherwise four sides
    const where = at * s;
    const d = Math.abs(where - half);
    const high = t * (1 - d / half);
    const corners = d < 1e-9 ? [[0, 0], [s, 0], [half, high]] : [[0, 0], [s, 0], [s - (half - d), high], [half - d, high]];
    // corners run [along the cut, up]
    return corners.map(([run, up]) => (way === "across" ? [where, run, up] : [run, where, up]));
  }
  // The same corners seen square on, as [sideways, up]
  function flat(solid, way, at) {
    const pts = cut(solid, way, at);
    if (way === "level") return pts.map(([a, b]) => [a, b]);
    return pts.map(([a, b, up]) => [way === "across" ? b : a, up]);
  }
  const span = (pts, i) => Math.max(...pts.map((q) => q[i])) - Math.min(...pts.map((q) => q[i]));
  function name(solid, way, at) {
    const pts = flat(solid, way, at);
    if (pts.length === 3) return "triangle";
    const wide = span(pts, 0);
    const high = span(pts, 1);
    if (solid === "pyramid" && way !== "level") return "trapezoid";
    return Math.abs(wide - high) < 1e-9 ? "square" : "rectangle";
  }
  return { BOX, PYRAMID, cut, flat, span, name };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.Slicer = slicerModel();
