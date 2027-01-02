// logic-parts/keeping-time.js - Four parts that remember: the D latch, the flip-flop, the register, and the counter.
//
//   ?mode=latch     a D latch: while "store" is 1 the output follows D, and when it drops the output holds
//   ?mode=flipflop  a flip-flop: takes D only at the moment the clock goes from 0 to 1, with a timing diagram
//   ?mode=register  eight flip-flops on one clock, with an "in" signal: one byte, held until told to change
//   ?mode=counter   a four-bit counter: counts up on a tick, or takes a new value
// The rules are in rules.js. Each view keeps its own state here, because remembering is the point.

(() => {
  const R = Rules;
  const onOff = (bit) => (bit ? "on" : "off");
  // Eight bits with a gap in the middle, the way a byte is usually written
  const byteOf = (n) => `${R.bitsOf(n >> 4)} ${R.bitsOf(n)}`;

  // ---- The D latch ----
  {
    let d, store, q;
    const settle = () => (q = R.latch(q, d, store));
    const start = () => {
      [d, store, q] = [1, 0, 0];
    };
    Parts.add("latch", {
      short: "D latch",
      goal: { say: () => "store a 1, then keep it while D is 0.", met: () => q === 1 && d === 0 && store === 0 },
      title: "The D latch: one wire to say what, one to say when",
      hint: "D is the bit to remember. Store says when to take it. While store is 1 the output Q follows D. When store drops to 0, Q stays as it was. Tap D or store to flip it.",
      H: 440,
      readouts: { s: "Set wire", r: "Reset wire", q: "Q", what: "What is happening" },
      controls: [
        {
          name: "Inputs",
          items: [
            { label: () => `D: ${d}`, pressed: () => d, on: () => { d ^= 1; settle(); } },
            { label: () => `Store: ${store}`, pressed: () => store, on: () => { store ^= 1; settle(); } },
            { label: () => "Start over", on: start },
          ],
        },
      ],
      start,
      tell() {
        const [s, r] = [d & store, (d ^ 1) & store];
        return {
          s: `${s}`,
          r: `${r}`,
          q: `${q}`,
          what: store
            ? `Store is 1, so the latch is open. D is ${d}, so the ${d ? "set" : "reset"} wire is 1 and Q becomes ${d}. Flip D now and Q follows.`
            : `Store is 0. Both AND gates give 0, so the latch is told nothing and holds Q at ${q}. D is ${d}, and flipping it changes nothing.`,
        };
      },
      draw(k) {
        const [s, r, notD] = [d & store, (d ^ 1) & store, d ^ 1];
        k.wire([[98, 110], [285, 110]], d, Chalk.pink);
        k.wire([[70, 134], [70, 330], [158, 330]], d, Chalk.pink);
        k.wire([[222, 330], [285, 330]], notD, Chalk.pink);
        k.wire([[218, 220], [255, 220]], store, Chalk.blue);
        k.wire([[255, 220], [255, 140], [285, 140]], store, Chalk.blue);
        k.wire([[255, 220], [255, 300], [285, 300]], store, Chalk.blue);
        k.wire([[355, 125], [372, 125], [372, 180], [390, 180]], s);
        k.wire([[355, 315], [372, 315], [372, 260], [390, 260]], r);
        k.wire([[470, 220], [483, 220]], q, Chalk.green);
        k.box(320, 125, 70, 60, "AND", Chalk.chalk, 19);
        k.box(320, 315, 70, 60, "AND", Chalk.chalk, 19);
        k.box(190, 330, 64, 40, "NOT", Chalk.chalk, 19);
        k.box(430, 220, 80, 150, "", Chalk.chalk);
        k.words("set", 398, 180, 17, Chalk.chalk, "left");
        k.words("reset", 398, 260, 17, Chalk.chalk, "left");
        k.words("SR latch", 430, 128, 18);
        k.cell(70, 110, d, Chalk.pink, 56, 48, () => { d ^= 1; settle(); });
        k.cell(190, 220, store, Chalk.blue, 56, 48, () => { store ^= 1; settle(); });
        k.words("D", 70, 70, 22, Chalk.pink);
        k.words("store", 190, 182, 20, Chalk.blue);
        k.lamp(505, 220, q, Chalk.green, 44);
        k.words("Q", 505, 262, 20);
        k.words(store ? "store is 1: Q follows D" : `store is 0: Q holds ${q}`, 270, 405, 24);
      },
    });
  }

  // ---- The flip-flop ----
  {
    let d, clock, q, history, lastEdge;
    const note = () => {
      history.push({ clock, d, q });
      if (history.length > 16) history.shift();
    };
    const setClock = (now) => {
      const before = q;
      q = R.flipFlop(q, d, clock, now);
      lastEdge = !clock && now ? { took: d, before } : null;
      clock = now;
      note();
    };
    const start = () => {
      [d, clock, q, lastEdge] = [1, 0, 0, null];
      history = [];
      note();
    };
    Parts.add("flipflop", {
      short: "Flip-flop",
      goal: { say: () => "get Q to 1, then turn D to 0 without losing it.", met: () => q === 1 && d === 0 },
      title: "The flip-flop: remembering on the tick",
      hint: "A clock is a wire that goes 0, 1, 0, 1. The flip-flop takes D only at the moment the clock goes from 0 to 1. <b>T</b> ticks the clock once, up and back down.",
      H: 520,
      readouts: { d: "D", clock: "Clock", q: "Q", what: "What is happening" },
      controls: [
        {
          name: "Inputs",
          items: [
            { label: () => `D: ${d}`, pressed: () => d, on: () => { d ^= 1; lastEdge = null; note(); } },
            { label: () => `Clock: ${clock}`, pressed: () => clock, on: () => setClock(clock ^ 1) },
            { label: () => "Tick (T)", key: "t", on: () => { if (clock) setClock(0); setClock(1); const edge = lastEdge; setClock(0); lastEdge = edge; } },
            { label: () => "Start over", on: start },
          ],
        },
      ],
      start,
      tell() {
        const what = lastEdge
          ? `The clock went from 0 to 1. At that moment D was ${lastEdge.took}, so Q ${lastEdge.before === lastEdge.took ? `stays ${q}` : `became ${lastEdge.took}`}. Q now holds until the next time the clock rises.`
          : clock
            ? `The clock is sitting at 1. The moment has passed, so the flip-flop ignores D. Q holds ${q}.`
            : `The clock is at 0. Nothing is taken until it rises. D is ${d} and Q holds ${q}.`;
        return { d: `${d}`, clock: `${clock}`, q: `${q}`, what };
      },
      draw(k) {
        const { p } = k;
        k.wire([[118, 90], [215, 90]], d, Chalk.pink);
        k.wire([[118, 190], [215, 190]], clock, Chalk.blue);
        k.wire([[365, 140], [428, 140]], q, Chalk.green);
        k.box(290, 140, 150, 150, "flip-flop", Chalk.chalk, 22);
        k.words("D", 228, 90, 17, Chalk.pink, "left");
        // The small wedge marks the input that acts on a change, not on a level
        p.stroke(Chalk.blue);
        p.strokeWeight(2);
        p.noFill();
        p.triangle(215, 178, 215, 202, 233, 190);
        k.words("Q", 352, 140, 17, Chalk.green, "right");
        k.cell(90, 90, d, Chalk.pink, 56, 48, () => { d ^= 1; lastEdge = null; note(); });
        k.cell(90, 190, clock, Chalk.blue, 56, 48, () => setClock(clock ^ 1));
        k.words("D", 30, 90, 22, Chalk.pink);
        k.words("clock", 90, 236, 19, Chalk.blue);
        k.lamp(452, 140, q, Chalk.green, 44);
        k.words("Q", 500, 140, 22, Chalk.green);

        // A timing diagram: each wire drawn against time, newest on the right
        const rows = [
          { name: "clock", key: "clock", color: Chalk.blue, y: 330 },
          { name: "D", key: "d", color: Chalk.pink, y: 400 },
          { name: "Q", key: "q", color: Chalk.green, y: 470 },
        ];
        const [left, step, high] = [100, 26, 34];
        k.words("each wire over time", 270, 276, 18, Chalk.dim);
        // A faint line down the diagram at every moment the clock rose
        history.forEach((now, i) => {
          if (i > 0 && now.clock && !history[i - 1].clock) {
            p.stroke(Chalk.dim);
            p.strokeWeight(1);
            p.line(left + i * step, 296, left + i * step, 480);
          }
        });
        for (const row of rows) {
          k.words(row.name, 86, row.y - high / 2, 18, row.color, "right");
          p.stroke(row.color);
          p.strokeWeight(3);
          p.noFill();
          p.beginShape();
          history.forEach((now, i) => {
            const y = row.y - (now[row.key] ? high : 0);
            p.vertex(left + i * step, y);
            p.vertex(left + (i + 1) * step, y);
          });
          p.endShape();
        }
      },
    });
  }

  // ---- The register ----
  {
    let incoming, value, takeIn, ticks, last;
    const start = () => {
      [incoming, value, takeIn, ticks, last] = [0b01011010, 0, false, 0, ""];
    };
    const tick = () => {
      const before = value;
      value = R.registerTick(value, incoming, takeIn);
      ticks += 1;
      last = takeIn ? (before === value ? "same" : "took") : "kept";
    };
    Parts.add("register", {
      short: "Register",
      goal: { say: () => "make the register hold 255.", met: () => value === 255 },
      title: "The register: holding one byte",
      hint: "Eight flip-flops share one clock. On a tick they take the eight bits waiting at the input, but only if the in signal is on. <b>T</b> ticks the clock, <b>I</b> flips the in signal. Tap an input bit to flip it.",
      H: 470,
      readouts: { input: "Waiting at the input", signal: "In signal", holds: "Register holds", what: "What is happening" },
      controls: [
        {
          name: "Input bits",
          items: [128, 64, 32, 16, 8, 4, 2, 1].map((place) => ({ label: () => `${place}s: ${incoming & place ? 1 : 0}`, pressed: () => incoming & place, on: () => (incoming ^= place) })),
        },
        {
          name: "Signals",
          items: [
            { label: () => `In signal (I): ${onOff(takeIn)}`, key: "i", pressed: () => takeIn, on: () => (takeIn = !takeIn) },
            { label: () => "Tick (T)", key: "t", on: tick },
            { label: () => "Start over", on: start },
          ],
        },
      ],
      start,
      tell() {
        const what =
          last === "took" ? `Tick ${ticks}: the in signal was on, so the register took ${byteOf(value)} from its input.`
          : last === "same" ? `Tick ${ticks}: the in signal was on, and the input was the byte the register already held.`
          : last === "kept" ? `Tick ${ticks}: the in signal was off, so the register kept ${byteOf(value)}. The input was ignored.`
          : `Nothing has ticked yet. The register holds ${byteOf(value)}. Turn the in signal on and tick to store the byte waiting at the input.`;
        return { input: `${byteOf(incoming)} (${incoming})`, signal: onOff(takeIn), holds: `${byteOf(value)} (${value})`, what };
      },
      draw(k) {
        const cells = { w: 50, h: 44, gap: 8 };
        k.words("waiting at the input", 270, 20, 19, Chalk.pink);
        k.bits(270, 62, incoming, 8, Chalk.pink, { ...cells, onTap: (place) => (incoming ^= place) });
        for (let i = 0; i < 8; i++) {
          const x = 270 - 3.5 * 58 + i * 58;
          k.wire([[x, 84], [x, 170]], (incoming >> (7 - i)) & 1 && takeIn, Chalk.pink);
        }
        k.box(270, 228, 510, 116, "", Chalk.chalk);
        k.words("register: eight flip-flops, one clock", 270, 188, 18);
        k.bits(270, 240, value, 8, Chalk.green, cells);
        k.lamp(70, 340, takeIn ? 1 : 0, Chalk.yellow, 40);
        k.hit(70, 340, 56, 56, () => (takeIn = !takeIn));
        k.words("in signal", 98, 340, 19, Chalk.yellow, "left");
        k.words(`ticks so far: ${ticks}`, 500, 340, 19, Chalk.blue, "right");
        k.words(`holds ${byteOf(value)} = ${value}`, 270, 400, 26);
        k.words("eight bits held together are one byte", 270, 440, 18, Chalk.dim);
      },
    });
  }

  // ---- The counter ----
  {
    let incoming, value, count, takeIn, ticks, last;
    const start = () => {
      [incoming, value, count, takeIn, ticks, last] = [9, 0, true, false, 0, ""];
    };
    const tick = () => {
      const before = value;
      value = R.counterTick(value, { count, takeIn, incoming });
      ticks += 1;
      last = takeIn ? "took" : count ? (value < before ? "round" : "up") : "kept";
    };
    Parts.add("counter", {
      short: "Counter",
      goal: { say: () => "bring the counter to 0 by counting, without loading a 0.", met: () => last === "round" },
      title: "The counter: a register that counts",
      hint: "On each tick the counter goes up by one while its count signal is on. With the in signal on, it takes the number waiting at its input instead. <b>T</b> ticks, <b>C</b> flips count, <b>I</b> flips in.",
      H: 470,
      readouts: { input: "Waiting at the input", signals: "Signals", holds: "Counter holds", what: "What is happening" },
      controls: [
        {
          name: "Input bits",
          items: [8, 4, 2, 1].map((place) => ({ label: () => `Input, ${place}s bit: ${incoming & place ? 1 : 0}`, pressed: () => incoming & place, on: () => (incoming ^= place) })),
        },
        {
          name: "Signals",
          items: [
            { label: () => `Count signal (C): ${onOff(count)}`, key: "c", pressed: () => count, on: () => (count = !count) },
            { label: () => `In signal (I): ${onOff(takeIn)}`, key: "i", pressed: () => takeIn, on: () => (takeIn = !takeIn) },
            { label: () => "Tick (T)", key: "t", on: tick },
            { label: () => "Start over", on: start },
          ],
        },
      ],
      start,
      tell() {
        const what =
          last === "took" ? `Tick ${ticks}: the in signal was on, so the counter took ${incoming} from its input${count ? ". Taking a value wins over counting" : ""}.`
          : last === "round" ? `Tick ${ticks}: the counter was at 15, its largest value, so it went around to 0.`
          : last === "up" ? `Tick ${ticks}: the count signal was on, so the counter went up by one to ${value}.`
          : last === "kept" ? `Tick ${ticks}: both signals were off, so the counter kept ${value}.`
          : `Nothing has ticked yet. The counter holds ${value}. Tick the clock to count.`;
        return { input: `${R.bitsOf(incoming)} (${incoming})`, signals: `count ${onOff(count)}, in ${onOff(takeIn)}`, holds: `${R.bitsOf(value)} (${value})`, what };
      },
      draw(k) {
        k.words("waiting at the input", 270, 20, 19, Chalk.pink);
        k.bits(270, 62, incoming, 4, Chalk.pink, { onTap: (place) => (incoming ^= place) });
        for (let i = 0; i < 4; i++) {
          const x = 270 - 1.5 * 64 + i * 64;
          k.wire([[x, 86], [x, 170]], (incoming >> (3 - i)) & 1 && takeIn, Chalk.pink);
        }
        k.box(270, 228, 330, 116, "", Chalk.chalk);
        k.words("counter", 270, 188, 18);
        k.bits(270, 240, value, 4, Chalk.green);
        k.lamp(60, 340, count ? 1 : 0, Chalk.blue, 40);
        k.hit(60, 340, 56, 56, () => (count = !count));
        k.words("count signal", 88, 340, 19, Chalk.blue, "left");
        k.lamp(260, 340, takeIn ? 1 : 0, Chalk.yellow, 40);
        k.hit(260, 340, 56, 56, () => (takeIn = !takeIn));
        k.words("in signal", 288, 340, 19, Chalk.yellow, "left");
        k.words(`ticks: ${ticks}`, 520, 340, 19, Chalk.dim, "right");
        k.words(`holds ${R.bitsOf(value)} = ${value}`, 270, 410, 28);
      },
    });
  }
})();
