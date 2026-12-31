// Two batteries and three resistors in two loops, solved exactly, with the two rules
// that hold in any circuit: what flows into a junction flows out, and the rises and
// drops around any loop add to zero.
//
// Three branches join a top junction to a bottom one.
//   left:   battery 1 (plus end up) and resistor 1
//   middle: resistor 2
//   right:  battery 2 (plus end up) and resistor 3
// Currents are in amps. i1 and i3 count as positive flowing up, into the top junction.
// i2 counts as positive flowing down, out of it.

(function () {
  const LOOPS = ["left", "right", "outer"];

  function solve({ v1, v2, r1, r2, r3 }) {
    const top = (v1 / r1 + v2 / r3) / (1 / r1 + 1 / r2 + 1 / r3); // the top junction's voltage above the bottom one
    return { top, i1: (v1 - top) / r1, i2: top / r2, i3: (v2 - top) / r3 };
  }

  // Everything flowing into the top junction, and everything flowing out of it
  function junction(set) {
    const { i1, i2, i3 } = solve(set);
    let into = 0;
    let out = 0;
    for (const flow of [i1, -i2, i3]) flow >= 0 ? (into += flow) : (out -= flow);
    return { into, out };
  }

  // A walk around one loop, starting and ending at the bottom junction. Each step is
  // one part, with the change in voltage on crossing it and the height after it.
  function walk(set, loop) {
    const { i1, i2, i3 } = solve(set);
    const parts = {
      left: [["battery 1", set.v1], ["resistor 1", -i1 * set.r1], ["resistor 2", -i2 * set.r2]],
      right: [["battery 2", set.v2], ["resistor 3", -i3 * set.r3], ["resistor 2", -i2 * set.r2]],
      outer: [["battery 1", set.v1], ["resistor 1", -i1 * set.r1], ["resistor 3", i3 * set.r3], ["battery 2", -set.v2]],
    }[loop];
    let height = 0;
    return parts.map(([part, change]) => ({ part, change, height: (height += change) }));
  }

  function tidy(value, unit) {
    const size = Math.abs(value);
    if (unit === "A") return `${(size * 1000).toFixed(1)} mA`; // one decimal throughout, so the three currents can be added
    return `${size.toFixed(size < 10 ? 2 : 1)} ${unit}`;
  }

  function say(set, loop) {
    const { i1, i3 } = solve(set);
    const steps = walk(set, loop);
    const rises = steps.filter((step) => step.change > 0.005).reduce((sum, step) => sum + step.change, 0);
    const lines = [`Walk the ${loop} loop: you climb ${tidy(rises, "V")} in all and come down ${tidy(rises, "V")} in all, back to where you began.`];
    if (i1 < -0.00005) lines.push("Battery 1 is the weaker push here, so current is being driven backward through it. That is how a battery is charged.");
    else if (Math.abs(i1) <= 0.00005) lines.push("Battery 1 exactly matches the voltage at the junction, so no current flows in its branch. Battery 2 drives all the current, down through resistor 2.");
    else if (set.v2 === 0) lines.push("Battery 2 is set to zero, so its branch is only resistor 3. Battery 1's current splits at the top junction and comes down through resistors 2 and 3.");
    else if (i3 < -0.00005) lines.push("Battery 2 is the weaker push here, so current is being driven backward through it. That is how a battery is charged.");
    else if (Math.abs(i3) <= 0.00005) lines.push("Battery 2 exactly matches the voltage at the junction, so no current flows in its branch.");
    else lines.push("Both batteries push current up into the top junction, and all of it comes down through resistor 2.");
    return lines.join(" ");
  }

  globalThis.LoopModel = { LOOPS, solve, junction, walk, tidy, say };
})();
