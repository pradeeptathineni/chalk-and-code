// content/sims/abacus/model.js - the counting behind the abacus simulation: beads, digits, and the moves for adding.
//
// A rod holds one digit. One bead above the beam counts 5; four beads below count 1 each.
// A bead counts only when it is pushed against the beam.

const AbacusModel = (() => {
  const empty = (rods = 5) => Array.from({ length: rods }, () => ({ five: false, ones: 0 }));
  const digit = (rod) => (rod.five ? 5 : 0) + rod.ones;
  // Rod 0 is the leftmost, the biggest place
  const value = (rods) => rods.reduce((sum, rod) => sum * 10 + digit(rod), 0);
  const fromNumber = (n, rods = 5) => {
    const out = empty(rods);
    let left = Math.max(0, Math.min(10 ** rods - 1, Math.round(n)));
    for (let i = rods - 1; i >= 0; i--) { const d = left % 10; out[i] = { five: d >= 5, ones: d % 5 }; left = Math.floor(left / 10); }
    return out;
  };
  // Tapping bead i (0 is nearest the beam): a resting bead goes up and takes those above it along;
  // a counting bead goes down and takes those below it along.
  const tapOne = (rod, i) => ({ five: rod.five, ones: i < rod.ones ? i : i + 1 });
  const tapFive = (rod) => ({ five: !rod.five, ones: rod.ones });
  // How to add d (1 to 9) on a rod that shows `now`. Three cases, the same ones a trained user knows by hand.
  const plan = (now, d) => {
    if (d < 1 || d > 9) return { kind: "none", say: "Nothing to add on this rod." };
    const total = now + d;
    if (total <= 9) {
      const direct = (d >= 5 ? now < 5 : true) && (now % 5) + (d % 5) <= 4;
      if (direct) return { kind: "direct", say: `Push up ${d >= 5 ? "the five bead" + (d > 5 ? ` and ${d - 5} one bead${d - 5 > 1 ? "s" : ""}` : "") : `${d} one bead${d > 1 ? "s" : ""}`}.` };
      return { kind: "five", say: `Not enough one beads. ${d} is 5 take away ${5 - d}: bring the five bead to the beam and push ${5 - d} one bead${5 - d > 1 ? "s" : ""} away.` };
    }
    return { kind: "ten", say: `No room on this rod. ${d} is 10 take away ${10 - d}: take ${10 - d} off this rod, then add 1 on the rod to its left.` };
  };
  return { empty, digit, value, fromNumber, tapOne, tapFive, plan };
})();
globalThis.AbacusModel = AbacusModel;
