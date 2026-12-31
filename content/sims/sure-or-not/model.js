// sure-or-not/model.js - Statements for "Sure or not", and the sums that set how sure a learner felt beside how often they were right.
// Every statement is settled school knowledge. Half are false, and many of the false ones are things people commonly believe.

(() => {
  const T = true, F = false;
  const BANK = [
    [T, "A square is a kind of rectangle.", "A rectangle has four right angles, and a square has them too."],
    [T, "Water takes up more space when it freezes.", "Ice is less dense than water, which is why it floats."],
    [T, "Sound travels faster through water than through air.", "About 1,500 meters a second in water, about 340 in air."],
    [T, "Zero is an even number.", "It divides by 2 with nothing left over."],
    [T, "Venus has a hotter surface than Mercury.", "Venus's thick air traps heat, though Mercury is nearer the Sun."],
    [T, "To a botanist, a tomato is a fruit.", "It grows from the flower and holds the seeds."],
    [T, "Spiders are not insects.", "Insects have six legs. Spiders have eight."],
    [T, "Multiplying 8 by 0.5 gives a number smaller than 8.", "Half of 8 is 4, and 4 is less than 8."],
    [T, "The Pacific is the largest ocean.", "It covers about a third of Earth's surface."],
    [T, "Light from the Sun takes about 8 minutes to reach Earth.", "The Sun is about 150 million kilometers away."],
    [T, "Bats are mammals.", "They have fur and feed their young on milk."],
    [T, "The angles of a flat triangle add up to 180 degrees.", "This is true of every triangle drawn on a flat sheet."],
    [T, "Australia is both a country and a continent.", "It is the only country that covers a whole continent."],
    [T, "0.25 is larger than 0.125.", "A quarter is twice an eighth."],
    [T, "The heart is a muscle.", "It is muscle that squeezes to pump blood."],
    [T, "A whale breathes air.", "Whales are mammals with lungs, and come up to breathe."],
    [T, "The Moon is smaller than Earth.", "It is about a quarter as wide."],
    [T, "Dividing 8 by one half gives 16.", "There are sixteen halves in 8."],
    [F, "Summer comes when Earth is closest to the Sun.", "Seasons come from Earth's tilt. Earth is closest to the Sun in early January."],
    [F, "With no air in the way, a heavy ball falls faster than a light one.", "Without air they fall together."],
    [F, "One third is larger than one half.", "Three equal parts are each smaller than two equal parts."],
    [F, "The Great Wall of China can be seen from the Moon with the naked eye.", "It is far too narrow to make out from that distance."],
    [F, "People use only a tenth of their brains.", "Brain scans show activity across the whole brain."],
    [F, "Lightning never strikes the same place twice.", "Tall towers are struck many times a year."],
    [F, "0.5 times 0.5 is 1.", "Half of a half is a quarter: 0.25."],
    [F, "A plant gets most of its weight from the soil.", "Most of it is built from air and water."],
    [F, "A goldfish remembers things for only three seconds.", "Goldfish can remember for months."],
    [F, "Bulls charge because they are angered by the color red.", "Bulls can't tell red from green. They charge at the movement."],
    [F, "It is summer everywhere on Earth at the same time.", "When the north has summer, the south has winter."],
    [F, "A year on Mars is shorter than a year on Earth.", "Mars takes about 687 Earth days to go around the Sun."],
    [F, "Sharks are mammals.", "Sharks are fish. They breathe with gills."],
    [F, "Every metal sticks to a magnet.", "Iron and nickel do. Copper, aluminum, and gold don't."],
    [F, "The capital of Australia is Sydney.", "It is Canberra, a city built to be the capital."],
    [F, "A negative number times a negative number is negative.", "It is positive: \u22122 times \u22123 is 6."],
    [F, "The blood in your veins is blue.", "Blood is always red. Veins look blue through skin."],
    [F, "When ice floating in a glass of water melts, the water level rises.", "The ice already pushed aside its own weight of water, so the level stays."],
  ].map(([truth, words, why], id) => ({ id, truth, words, why }));
  const LEVELS = [{ id: 50, name: "A guess", say: "It could go either way" }, { id: 75, name: "Fairly sure", say: "I'd bet on it, but not much" }, { id: 100, name: "Certain", say: "I'd be shocked to be wrong" }];
  const SIZE = 12, MOST = 12;

  const random = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  const shuffle = (list, next) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
  // Twelve statements: six true and six false, never the same answer four times running. `seen` (ids) are used last.
  function round(seed, seen = []) {
    const next = random(seed);
    const pick = (truth) => { const all = shuffle(BANK.filter((s) => s.truth === truth), next); return [...all.filter((s) => !seen.includes(s.id)), ...all.filter((s) => seen.includes(s.id))].slice(0, SIZE / 2); };
    const chosen = [...pick(true), ...pick(false)];
    let order;
    do order = shuffle(chosen, next);
    while (order.some((s, i) => i >= 3 && [1, 2, 3].every((k) => order[i - k].truth === s.truth)));
    return order;
  }
  // answers: [{ id, said, sure }]. Returns the share right, the average sureness, each level's count, and the statements held as certain and wrong.
  function result(answers) {
    const marked = answers.map((a) => ({ ...a, right: a.said === BANK[a.id].truth }));
    const pct = (n, of) => (of ? Math.round((100 * n) / of) : 0);
    const right = marked.filter((a) => a.right).length;
    const felt = marked.length ? Math.round(marked.reduce((t, a) => t + a.sure, 0) / marked.length) : 0;
    const levels = LEVELS.map((l) => { const mine = marked.filter((a) => a.sure === l.id); return { ...l, said: mine.length, right: mine.filter((a) => a.right).length, pct: pct(mine.filter((a) => a.right).length, mine.length) }; });
    return { right, of: marked.length, pct: pct(right, marked.length), felt, gap: felt - pct(right, marked.length), levels, sureWrong: marked.filter((a) => a.sure === 100 && !a.right).map((a) => BANK[a.id]), wrong: marked.filter((a) => !a.right).map((a) => BANK[a.id]) };
  }
  function verdict(r) {
    if (r.gap > 10) return `You felt ${r.felt}% sure and were right ${r.pct}% of the time: more sure than right. This is the common direction.`;
    if (r.gap < -10) return `You felt ${r.felt}% sure and were right ${r.pct}% of the time: you knew more than you felt you did.`;
    return `You felt ${r.felt}% sure and were right ${r.pct}% of the time: your feeling and your score are close.`;
  }
  // One line a round for the notebook, newest last
  const line = (n, guess, r) => `Round ${n}: guessed ${guess} of ${r.of}, got ${r.right}. Felt ${r.felt}% sure, right ${r.pct}%. Certain and wrong: ${r.sureWrong.length}.`;
  const cleanLog = (text) => String(text ?? "").split("\n").filter((l) => /^Round \d{1,3}: guessed \d{1,2} of \d{1,2}, got \d{1,2}\. Felt \d{1,3}% sure, right \d{1,3}%\. Certain and wrong: \d{1,2}\.$/.test(l)).slice(-MOST);
  globalThis.SureModel = { BANK, LEVELS, SIZE, MOST, round, result, verdict, line, cleanLog };
})();
