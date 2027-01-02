// fold-a-net/own.js - Lay six squares on a grid and see whether they close into a cube.
//
// A cube is rolled from square to square. Whichever face is underneath lands on that square. The six squares
// close into a cube only if they are joined and each of the six faces lands exactly once.

(() => {
  const WIDE = 5, TALL = 4;
  const picked = new Set();
  const grid = document.getElementById("own-grid"), said = document.getElementById("own-said");
  // The die's faces: underneath, on top, north, south, east, west. A roll moves them round
  const roll = {
    east: (d) => ({ down: d.east, up: d.west, north: d.north, south: d.south, east: d.up, west: d.down }),
    west: (d) => ({ down: d.west, up: d.east, north: d.north, south: d.south, east: d.down, west: d.up }),
    north: (d) => ({ down: d.north, up: d.south, north: d.up, south: d.down, east: d.east, west: d.west }),
    south: (d) => ({ down: d.south, up: d.north, north: d.down, south: d.up, east: d.east, west: d.west }),
  };
  function fold() {
    const start = [...picked][0];
    const seen = new Map([[start, { down: 0, up: 1, north: 2, south: 3, east: 4, west: 5 }]]);
    const line = [start];
    for (let i = 0; i < line.length; i++) {
      const at = line[i], x = at % WIDE, y = Math.floor(at / WIDE);
      for (const [way, dx, dy] of [["east", 1, 0], ["west", -1, 0], ["north", 0, -1], ["south", 0, 1]]) {
        const nx = x + dx, ny = y + dy, to = ny * WIDE + nx;
        if (nx < 0 || nx >= WIDE || ny < 0 || ny >= TALL || !picked.has(to) || seen.has(to)) continue;
        seen.set(to, roll[way](seen.get(at)));
        line.push(to);
      }
    }
    const faces = [...seen].map(([at, d]) => [at, d.down]);
    const clash = faces.filter(([, f]) => faces.filter(([, g]) => g === f).length > 1).map(([at]) => at);
    return { joined: seen.size === picked.size, clash };
  }
  function say() {
    for (const b of grid.children) b.classList.remove("clash");
    if (picked.size < 6) return (said.textContent = `${picked.size} of 6 squares.`);
    const { joined, clash } = fold();
    if (!joined) return (said.textContent = "These don't all touch edge to edge, so they would fall apart.");
    for (const at of clash) grid.children[at].classList.add("clash");
    said.textContent = clash.length ? "It does not close: the pink squares fold onto the same face, and another face stays open." : "It folds into a closed cube. There are eleven different shapes that do. How many can you find?";
  }
  for (let i = 0; i < WIDE * TALL; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Row ${Math.floor(i / WIDE) + 1}, column ${(i % WIDE) + 1}`);
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      if (picked.has(i)) picked.delete(i);
      else if (picked.size < 6) picked.add(i);
      else return (said.textContent = "Six squares already. Tap one to take it back.");
      b.setAttribute("aria-pressed", String(picked.has(i)));
      say();
    });
    grid.append(b);
  }
  say();
})();
