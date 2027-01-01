// learn-from-examples/model.js - A machine that labels a tomato by the examples nearest to it, with no drawing in it.
//
// Each tomato has two measurements from 0 to 10: redness and softness. An example is a tomato somebody has already
// labelled "ripe" or "not". To label a new one, the machine finds the example the fewest steps away (steps across
// plus steps up) and copies its label, or lets the three nearest vote. Nothing else is stored: the examples are all
// the machine knows. Every tomato here is invented.

const Learn = (() => {
  const T = (red, soft, label) => ({ red, soft, label });
  // What the tomatoes really are. The machine is never told this rule; the lesson's tester uses it to mark answers
  const really = (red, soft) => (red + soft >= 11 ? "ripe" : "not");
  const fair = (points) => points.map(([red, soft]) => T(red, soft, really(red, soft)));

  const GOOD = fair([[9, 8], [8, 5], [6, 9], [10, 3], [4, 8], [7, 6], [2, 3], [5, 4], [3, 6], [8, 1], [1, 8], [6, 3]]);
  const SETS = {
    good: { name: "Good examples", about: "Twelve tomatoes, half of them ripe, spread over the chart, each labelled with care.", examples: GOOD },
    ripe: { name: "Mostly ripe", about: "Gathered from the ripe crate: eleven ripe tomatoes and one that is not.", examples: [...fair([[9, 8], [8, 5], [6, 9], [10, 3], [4, 8], [7, 6], [9, 6], [8, 9], [5, 7], [10, 8], [7, 9]]), ...fair([[2, 3]])] },
    mixed: { name: "Some labels wrong", about: "The same twelve, but a tired helper wrote the wrong label on three of them.", examples: GOOD.map((e, i) => ([1, 4, 7].includes(i) ? T(e.red, e.soft, e.label === "ripe" ? "not" : "ripe") : e)) },
    soft: { name: "Soft ones only", about: "Twelve correct labels, but every tomato came from the soft bin. No firm tomato was ever shown.", examples: fair([[1, 8], [2, 9], [3, 8], [1, 9], [4, 8], [2, 8], [9, 8], [6, 9], [4, 9], [8, 8], [7, 9], [3, 9]]) },
  };
  // Twelve tomatoes the machine has never seen, six of them ripe
  const TEST = fair([[9, 4], [7, 7], [5, 8], [10, 2], [3, 9], [8, 4], [9, 1], [6, 2], [2, 6], [4, 5], [1, 4], [7, 2]]);
  // New tomatoes for labelling by hand, one at a time. None has examples with different labels tied for the last vote,
  // so two careful counts can't disagree
  const NEW = fair([[8, 7], [3, 3], [9, 5], [2, 7], [7, 5], [4, 2]]);

  const steps = (a, b) => Math.abs(a.red - b.red) + Math.abs(a.soft - b.soft);
  // The k nearest examples; between two the same distance away, the one listed first
  const nearest = (examples, point, k = 1) => examples.map((e, at) => ({ ...e, at, steps: steps(e, point) })).sort((a, b) => a.steps - b.steps || a.at - b.at).slice(0, k);
  function label(examples, point, k = 1) {
    const votes = nearest(examples, point, k).filter((e) => e.label === "ripe").length;
    return votes * 2 > k ? "ripe" : "not";
  }
  function test(examples, k = 1) {
    const rows = TEST.map((t) => ({ ...t, said: label(examples, t, k) }));
    return { rows, right: rows.filter((r) => r.said === r.label).length };
  }

  return { SETS, TEST, NEW, really, steps, nearest, label, test };
})();

if (typeof globalThis !== "undefined") globalThis.Learn = Learn;
