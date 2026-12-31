// Heat flow: two blocks pressed together, and the heat that crosses between them. No drawing in here.
// Temperatures are in °C, masses in kilograms, heat in joules, time in seconds.
// Each material has two measured numbers: how much heat 1 kg takes to warm by 1 °C, and how easily heat
// passes through it.

function heatFlowModel() {
  const materials = {
    copper: { name: "Copper", holds: 385, passes: 400 },
    aluminum: { name: "Aluminum", holds: 900, passes: 237 },
    iron: { name: "Iron", holds: 450, passes: 80 },
    brick: { name: "Brick", holds: 840, passes: 0.7 },
    water: { name: "Water (in a thin bag)", holds: 4200, passes: 0.6 },
    hand: { name: "Your hand", holds: 3500, passes: 0.4 },
    wood: { name: "Wood", holds: 1700, passes: 0.15 },
  };
  // The blocks meet over a patch the size of a palm, and heat has 2 cm of each block to cross
  const patch = 0.01, depth = 0.02;

  // How much heat a whole block takes to warm by 1 °C
  const holds = (block) => block.kg * materials[block.made].holds;
  // Joules crossing each second for every 1 °C the two blocks differ by. Heat has to get through both
  // blocks, so the one that passes heat badly sets the pace.
  const ease = (a, b) => patch / (depth / materials[a.made].passes + depth / materials[b.made].passes);

  // The temperature both blocks end at: all the heat one loses, the other gains
  const settle = (a, b) => (holds(a) * a.temp + holds(b) * b.temp) / (holds(a) + holds(b));
  // How long the gap between them takes to shrink to about a third (37%) of what it was
  const pace = (a, b) => (holds(a) * holds(b)) / (holds(a) + holds(b)) / ease(a, b);

  // Where things stand `seconds` after the blocks touch.
  // Returns both temperatures, the joules crossing each second right now (positive from a to b),
  // and the joules that have crossed so far.
  function after(a, b, seconds) {
    const end = settle(a, b), left = Math.exp(-seconds / pace(a, b));
    const ta = end + (a.temp - end) * left, tb = end + (b.temp - end) * left;
    return { a: ta, b: tb, crossing: ease(a, b) * (ta - tb), moved: holds(a) * (a.temp - ta) };
  }

  return { materials, holds, ease, settle, pace, after };
}

globalThis.HeatFlowModel = heatFlowModel();
