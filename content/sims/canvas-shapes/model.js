// canvas-shapes/model.js - The canvas measures x from the left and y downward from the top, and draws shapes in the
// order of the lines, so a later shape covers an earlier one.

(() => {
  const W = 400, H = 300;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
  const code = (c, r, circleFirst) => {
    const circle = ["fill(255, 204, 0);", `circle(${c.x}, ${c.y}, ${c.d});`];
    const rect = ["fill(40, 110, 200);", `rect(${r.x}, ${r.y}, ${r.w}, ${r.h});`];
    return circleFirst ? [...circle, ...rect] : [...rect, ...circle];
  };
  const inCircle = (c, x, y) => Math.hypot(x - c.x, y - c.y) <= c.d / 2;
  const inRect = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  globalThis.ShapesModel = { W, H, clamp, code, inCircle, inRect };
})();
