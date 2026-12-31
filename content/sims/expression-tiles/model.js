// content/sims/expression-tiles/model.js - the algebra behind the expression pieces: writing out, collecting, and working out a value.

const TilesModel = (() => {
  const KINDS = ["x", "y", "1"];
  // "x + 1 + x": every piece in the order it was put down
  const written = (tiles) => (tiles.length ? tiles.join(" + ") : "nothing yet");
  const count = (tiles) => ({ x: tiles.filter((t) => t === "x").length, y: tiles.filter((t) => t === "y").length, 1: tiles.filter((t) => t === "1").length });
  // "2x + y + 3": like pieces counted together, a count of 1 left unwritten
  const collected = (tiles) => {
    const c = count(tiles), parts = [];
    for (const k of ["x", "y"]) if (c[k]) parts.push(`${c[k] === 1 ? "" : c[k]}${k}`);
    if (c[1]) parts.push(`${c[1]}`);
    return parts.length ? parts.join(" + ") : "0";
  };
  const value = (tiles, x, y) => { const c = count(tiles); return c.x * x + c.y * y + c[1]; };
  // "2 × 3 + 1 × 4 + 3 = 13"
  const worked = (tiles, x, y) => {
    const c = count(tiles), parts = [];
    if (c.x) parts.push(`${c.x} × ${x}`);
    if (c.y) parts.push(`${c.y} × ${y}`);
    if (c[1]) parts.push(`${c[1]}`);
    return parts.length ? `${parts.join(" + ")} = ${value(tiles, x, y)}` : "0";
  };
  const same = (tiles, goal) => { const c = count(tiles); return c.x === goal.x && c.y === goal.y && c[1] === goal[1]; };
  return { KINDS, written, count, collected, value, worked, same };
})();
globalThis.TilesModel = TilesModel;
