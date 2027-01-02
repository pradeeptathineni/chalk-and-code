// content/sims/expression-tiles/model.js - the algebra behind the expression pieces: writing out, collecting, and working out a value.

const TilesModel = (() => {
  const KINDS = ["x", "y", "1"];
  // "x + 1 + x": every piece in the order it was put down
  // A piece with a minus in front is taken away
  const written = (tiles) => (tiles.length ? tiles.map((t, i) => (t[0] === "-" ? `${i ? "− " : "−"}${t.slice(1)}` : `${i ? "+ " : ""}${t}`)).join(" ") : "nothing yet");
  const net = (tiles, k) => tiles.filter((t) => t === k).length - tiles.filter((t) => t === `-${k}`).length;
  const count = (tiles) => ({ x: net(tiles, "x"), y: net(tiles, "y"), 1: net(tiles, "1") });
  // Parts of a sum joined with + or −
  const join = (parts) => parts.map(([n, words], i) => `${n < 0 ? (i ? " − " : "−") : i ? " + " : ""}${words}`).join("");
  // "2x + y + 3": like pieces counted together, a count of 1 left unwritten
  const collected = (tiles) => {
    const c = count(tiles), parts = [];
    for (const k of ["x", "y"]) if (c[k]) parts.push([c[k], `${Math.abs(c[k]) === 1 ? "" : Math.abs(c[k])}${k}`]);
    if (c[1]) parts.push([c[1], `${Math.abs(c[1])}`]);
    return parts.length ? join(parts) : "0";
  };
  const value = (tiles, x, y) => { const c = count(tiles); return c.x * x + c.y * y + c[1]; };
  // "2 × 3 + 1 × 4 + 3 = 13"
  const worked = (tiles, x, y) => {
    const c = count(tiles), parts = [];
    if (c.x) parts.push([c.x, `${Math.abs(c.x)} × ${x}`]);
    if (c.y) parts.push([c.y, `${Math.abs(c.y)} × ${y}`]);
    if (c[1]) parts.push([c[1], `${Math.abs(c[1])}`]);
    return parts.length ? `${join(parts)} = ${String(value(tiles, x, y)).replace("-", "−")}` : "0";
  };
  const same = (tiles, goal) => { const c = count(tiles); return c.x === goal.x && c.y === goal.y && c[1] === goal[1]; };
  return { KINDS, written, count, collected, value, worked, same };
})();
globalThis.TilesModel = TilesModel;
