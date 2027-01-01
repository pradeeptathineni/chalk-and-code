// Inside a battery: what is left to react, the voltage, and which way electrons and ions move. No drawing in here.
// `left` runs from 1 (fresh or fully charged) down to 0 (flat). The voltages are a simple picture: a real cell's
// sags in its own way, and more while it is being drawn on.

function cellModel() {
  const cells = {
    alkaline: {
      name: "Alkaline", low: 0.9, high: 1.5, recharges: false, minus: "zinc", plus: "manganese dioxide",
      // Negative ions cross from the plus side to the minus side while the cell is used
      ion: "−", ionGoes: "minus",
    },
    lithium: {
      name: "Lithium-ion", low: 3.4, high: 4.0, recharges: true, minus: "graphite", plus: "metal oxide",
      // Lithium ions cross from the minus side to the plus side while the cell is used
      ion: "+", ionGoes: "plus",
    },
  };

  const volts = (made, left) => (left <= 0 ? 0 : cells[made].low + (cells[made].high - cells[made].low) * left);

  // One step of time. `mode` is "off", "on" (driving a lamp) or "charge"; `amount` is the share of a full cell moved
  function step(made, left, mode, amount) {
    if (mode === "on") return Math.max(0, left - amount);
    if (mode === "charge" && cells[made].recharges) return Math.min(1, left + amount);
    return left;
  }

  // Which way the particles go right now: electrons through the wire and ions through the middle, each "plus", "minus" or null
  function flow(made, left, mode) {
    const c = cells[made];
    const other = (side) => (side === "plus" ? "minus" : "plus");
    if (mode === "on" && left > 0) return { electrons: "plus", ions: c.ionGoes };
    if (mode === "charge" && c.recharges && left < 1) return { electrons: "minus", ions: other(c.ionGoes) };
    return { electrons: null, ions: null };
  }

  return { cells, volts, step, flow };
}

globalThis.CellModel = cellModel();
