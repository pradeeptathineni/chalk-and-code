// name-the-method/model.js - Problems for "Name the method": each asks for an area, a perimeter, or a volume, and looks much like the others.
// The learner only chooses the method. One round comes in blocks (four of a kind in a row), one mixed, and the two are compared.

(() => {
  const METHODS = [{ id: "area", name: "Area", say: "covers a surface" }, { id: "perimeter", name: "Perimeter", say: "goes around an edge" }, { id: "volume", name: "Volume", say: "fills a space" }];
  // {a} and {b} are two lengths in meters, {c} a depth or height. Every problem names a rectangle, so the shape gives nothing away.
  const BANK = {
    area: [
      ["A vegetable bed is {a} m long and {b} m wide. How much netting covers the top of it?", "Netting lies flat over the surface."],
      ["A hall floor is {a} m by {b} m. How much carpet is needed?", "Carpet covers the floor."],
      ["A wall is {a} m wide and {b} m high. One can paints 10 square meters. How many cans?", "Paint covers the wall's surface."],
      ["A lawn is {a} m by {b} m. A bag of seed covers 20 square meters. How many bags?", "Seed is spread over the surface."],
      ["A shop window is {a} m wide and {b} m tall. How much glass is in it?", "The glass fills the flat opening."],
      ["A stage is {a} m by {b} m. How many 1 m square tiles cover it?", "Tiles cover the surface."],
      ["A roof panel is {a} m long and {b} m wide. How much sunlight-catching surface does it have?", "A surface is asked for."],
      ["A display wall is {a} m by {b} m. How much cork is needed to face it?", "Cork covers the wall's face."]],
    perimeter: [
      ["A vegetable bed is {a} m long and {b} m wide. How much edging goes around it?", "Edging runs along the outside."],
      ["A hall floor is {a} m by {b} m. How much baseboard runs along the walls?", "Baseboard follows the edge of the floor."],
      ["A mural is {a} m wide and {b} m high. How much wood makes its frame?", "A frame goes around the outside."],
      ["A lawn is {a} m by {b} m. How long is the fence that encloses it?", "A fence follows the edge."],
      ["A shop window is {a} m wide and {b} m tall. How much sealing strip goes around it?", "The strip follows the window's edge."],
      ["A stage is {a} m by {b} m. How long is the rope of lights along its edges?", "The lights run around the outside."],
      ["A field is {a} m by {b} m. A runner goes once around it. How far is that?", "The runner follows the edge."],
      ["A display wall is {a} m by {b} m. How much ribbon trims its border?", "A border goes around."]],
    volume: [
      ["A garden plot is {a} m long, {b} m wide and dug {c} m deep. How much soil fills it?", "Soil fills the space inside."],
      ["A hall is {a} m by {b} m, and {c} m high. How much air is in it?", "Air fills the whole room."],
      ["A water tank is {a} m long, {b} m wide and {c} m deep. How much water does it hold?", "Water fills the tank."],
      ["A sandpit is {a} m by {b} m. It is filled {c} m deep. How much sand is that?", "Sand fills a space with depth."],
      ["A dumpster is {a} m long, {b} m wide and {c} m high. How much trash fits in it?", "Trash fills the inside."],
      ["A pool is {a} m by {b} m and {c} m deep all over. How much water fills it?", "Water fills the pool."],
      ["A shipping container is {a} m long, {b} m wide and {c} m tall. How much packing foam fills it?", "Foam fills the inside."],
      ["A trench is {a} m long, {b} m wide and {c} m deep. How much earth was dug out?", "The earth filled that space."]],
  };
  const EACH = 4;
  const random = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  const shuffle = (list, next) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };

  // Two rounds from one seed. No problem is used twice, and the mixed round never shows the same method three times running.
  function rounds(seed) {
    const next = random(seed);
    const make = (method, [words, why]) => { const a = 3 + Math.floor(next() * 9), b = 2 + Math.floor(next() * 6), c = 1 + Math.floor(next() * 3);
      return { method, why, words: words.replace("{a}", a).replace("{b}", b).replace("{c}", c) }; };
    const picked = Object.fromEntries(METHODS.map((m) => [m.id, shuffle(BANK[m.id], next).map((t) => make(m.id, t))]));
    const blocked = shuffle(METHODS.map((m) => m.id), next).flatMap((id) => picked[id].slice(0, EACH));
    let mixed;
    do mixed = shuffle(METHODS.flatMap((m) => picked[m.id].slice(EACH, EACH * 2)), next);
    while (mixed.some((p, i) => i >= 2 && p.method === mixed[i - 1].method && p.method === mixed[i - 2].method));
    return { blocked, mixed };
  }
  // What one round came to: how many right, and the seconds a problem took on average
  const sum = (answers) => ({ right: answers.filter((a) => a.right).length, of: answers.length, seconds: answers.length ? Math.round((answers.reduce((t, a) => t + a.ms, 0) / answers.length / 1000) * 10) / 10 : 0 });
  // The words under the comparison, from the two results
  function verdict(blocked, mixed) {
    const slower = mixed.seconds > blocked.seconds * 1.15, worse = mixed.right < blocked.right;
    if (slower || worse) return `The mixed round ${slower && worse ? "took longer and had more misses" : slower ? "took longer for each problem" : "had more misses"}. That extra work is the choosing, and choosing is what a test asks of you.`;
    return "You did as well mixed as in blocks: you can already tell these three apart. With newer material the mixed round is the harder one, and the one that prepares you.";
  }
  globalThis.MethodModel = { METHODS, BANK, EACH, rounds, sum, verdict };
})();
