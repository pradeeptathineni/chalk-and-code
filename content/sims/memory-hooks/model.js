// Make it stick: word lists, the stops of a walk, the links of a story, and the score of a recall.
// No drawing in here. A few tries prove little; the studies the lesson cites used many people.

(() => {
  const LISTS = [
    ["kite", "drum", "soap", "fox", "ladder", "bell", "boot", "lemon", "anchor"],
    ["candle", "frog", "spoon", "cloud", "key", "hat", "onion", "robot", "shell"],
    ["pillow", "camel", "brush", "violin", "rope", "egg", "wagon", "leaf", "crown"],
    ["puppet", "cactus", "mirror", "whale", "glove", "clock", "carrot", "tent", "coin"],
  ];
  const STOPS = [
    ["front door", ["A giant {x} blocks the front door.", "The front door bites a {x}."]],
    ["hallway", ["A {x} slides down the hallway.", "The hallway is packed to the top: {x}, {x}, {x}."]],
    ["sofa", ["A {x} is snoring on the sofa.", "The sofa swallows a {x}."]],
    ["table", ["A {x} is dancing on the table.", "The table is set with a hot {x}."]],
    ["stairs", ["A {x} bounces down the stairs.", "Every stair has a {x} shouting."]],
    ["sink", ["The tap pours out {x} after {x}.", "A {x} is taking a bath in the sink."]],
    ["bed", ["A {x} is tucked into your bed.", "Your bed flies off carrying a {x}."]],
    ["window", ["A {x} smashes through the window.", "A {x} waves from the window."]],
    ["garden", ["A {x} grows in the garden, taller than the house.", "A {x} digs up the garden."]],
  ];
  const LINKS = ["crashes into", "swallows", "rides on", "chases", "paints", "sings to", "balances on", "trips over"];
  const picture = (stop, word, which = 0) => STOPS[stop][1][which % 2].replaceAll("{x}", word);
  const link = (a, b, i, which = 0) => `The ${a} ${LINKS[(i + which) % LINKS.length]} the ${b}.`;
  const score = (list, answer) => list.filter((w, i) => answer[i] === w).length;
  // The same words in a fixed mixed order, so the order can't be read off the buttons
  const mixed = (list) => [...list].sort();
  globalThis.HookModel = { LISTS, STOPS, LINKS, picture, link, score, mixed };
})();
