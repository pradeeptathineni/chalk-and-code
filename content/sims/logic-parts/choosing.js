// logic-parts/choosing.js - Three parts that choose: the multiplexer, the decoder, and the ALU.
//
//   ?mode=mux      a multiplexer: two inputs built from gates, or four inputs with two select bits
//   ?mode=decoder  a decoder: two or four input bits turn on exactly one output line
//   ?mode=alu      the adder, its subtract switch and its two flags as one part
// The rules are in rules.js.

(() => {
  const R = Rules;
  const onOff = (bit) => (bit ? "on" : "off");

  // ---- The multiplexer ----
  {
    let four, a, b, s, inputs, select;
    const start = () => {
      [a, b, s] = [1, 0, 0];
      inputs = [1, 0, 1, 1];
      select = 2;
    };
    // A gate drawn as a named box; its output wire starts at its right edge
    const gate = (d, x, y, name, w = 70, h = 60) => d.box(x, y, w, h, name, Chalk.chalk, 19);

    Parts.add("mux", {
      short: "Multiplexer",
      goal: { say: () => (four ? "get input 3 to the output." : "make the output 1 while A is 0."), met: () => (four ? select === 3 : !a && Boolean(s ? b : a)) },
      title: "The multiplexer: one input gets through",
      hint: "A multiplexer passes one of its inputs to its output. The select bits say which one. Tap any bit to flip it, or use the buttons.",
      H: 470,
      readouts: { chosen: "Chosen input", out: "Output", what: "What is happening" },
      controls: [
        {
          name: "Inputs",
          items: [
            { label: () => `A: ${a}`, pressed: () => a, on: () => (a ^= 1), show: () => !four },
            { label: () => `B: ${b}`, pressed: () => b, on: () => (b ^= 1), show: () => !four },
            ...[0, 1, 2, 3].map((i) => ({ label: () => `Input ${i}: ${inputs[i]}`, pressed: () => inputs[i], on: () => (inputs[i] ^= 1), show: () => four })),
          ],
        },
        {
          name: "Select",
          items: [
            { label: () => `Select: ${s}`, pressed: () => s, on: () => (s ^= 1), show: () => !four },
            { label: () => `Select, 2s bit: ${(select >> 1) & 1}`, pressed: () => (select >> 1) & 1, on: () => (select ^= 2), show: () => four },
            { label: () => `Select, 1s bit: ${select & 1}`, pressed: () => select & 1, on: () => (select ^= 1), show: () => four },
          ],
        },
        {
          name: "View",
          items: [
            { label: () => (four ? "Show two inputs, with gates" : "Show four inputs"), on: () => (four = !four) },
            { label: () => "Start over", on: start },
          ],
        },
      ],
      start() {
        four = new URLSearchParams(window.location.search).get("inputs") === "4";
        start();
      },
      tell() {
        if (four) {
          const out = R.pickOfFour(inputs, select);
          return {
            chosen: `${select} (select bits ${R.bitsOf(select, 2)})`,
            out: `${out}`,
            what: `The select bits ${R.bitsOf(select, 2)} read as the number ${select}, so input ${select} gets through. It is ${out}, so the output is ${out}. The other three inputs are ignored.`,
          };
        }
        const w = R.pickOfTwo(a, b, s);
        return {
          chosen: s ? "B" : "A",
          out: `${w.out}`,
          what: s
            ? `Select is 1. The top AND gate has a 0 from the NOT gate, so A is blocked. The bottom AND gate passes B, which is ${b}. Output: ${w.out}.`
            : `Select is 0. The NOT gate turns it into a 1 for the top AND gate, which passes A, which is ${a}. The bottom AND gate has a 0 from select, so B is blocked. Output: ${w.out}.`,
        };
      },
      draw(d) {
        if (four) {
          const out = R.pickOfFour(inputs, select);
          const ys = [70, 150, 230, 310];
          ys.forEach((y, i) => {
            d.wire([[118, y], [240, y]], inputs[i]);
          });
          d.box(300, 190, 120, 320, "", Chalk.chalk);
          ys.forEach((y, i) => {
            // Inside the part, only the chosen input reaches the output
            if (i === select) d.wire([[240, y], [300, y], [300, 190], [360, 190]], inputs[i], Chalk.yellow);
            d.cell(90, y, inputs[i], i === select ? Chalk.blue : Chalk.pink, 56, 48, () => (inputs[i] ^= 1));
            d.words(`${i}`, 38, y, 22, i === select ? Chalk.blue : Chalk.dim);
            d.words(`${i}`, 256, y - 16, 17, Chalk.dim);
          });
          d.words("multiplexer", 300, 14, 19);
          d.wire([[360, 190], [440, 190]], out);
          d.lamp(462, 190, out, Chalk.green, 44);
          d.words("output", 462, 232, 19);
          // Select bits come in from below
          d.wire([[270, 398], [270, 350]], (select >> 1) & 1, Chalk.blue);
          d.wire([[330, 398], [330, 350]], select & 1, Chalk.blue);
          d.cell(270, 420, (select >> 1) & 1, Chalk.blue, 52, 44, () => (select ^= 2));
          d.cell(330, 420, select & 1, Chalk.blue, 52, 44, () => (select ^= 1));
          d.words("select", 228, 420, 19, Chalk.blue, "right");
          d.words(`= ${select}`, 366, 420, 19, Chalk.blue, "left");
          return;
        }
        const w = R.pickOfTwo(a, b, s);
        d.wire([[98, 110], [285, 110]], a);
        d.wire([[98, 220], [158, 220]], s, Chalk.blue);
        d.wire([[125, 220], [125, 295], [285, 295]], s, Chalk.blue);
        d.wire([[222, 220], [250, 220], [250, 145], [285, 145]], w.notS, Chalk.blue);
        d.wire([[98, 325], [285, 325]], b);
        d.wire([[355, 130], [368, 130], [368, 205], [380, 205]], w.top);
        d.wire([[355, 310], [368, 310], [368, 235], [380, 235]], w.bottom);
        d.wire([[450, 220], [483, 220]], w.out);
        gate(d, 190, 220, "NOT", 64, 40);
        gate(d, 320, 130, "AND");
        gate(d, 320, 310, "AND");
        gate(d, 415, 220, "OR");
        d.cell(70, 110, a, Chalk.pink, 56, 48, () => (a ^= 1));
        d.cell(70, 220, s, Chalk.blue, 56, 48, () => (s ^= 1));
        d.cell(70, 325, b, Chalk.pink, 56, 48, () => (b ^= 1));
        d.words("A", 70, 70, 22, Chalk.pink);
        d.words("select", 70, 180, 20, Chalk.blue);
        d.words("B", 70, 366, 22, Chalk.pink);
        d.lamp(505, 220, w.out, Chalk.green, 44);
        d.words("output", 498, 262, 19);
        d.words(s ? "B gets through" : "A gets through", 270, 430, 24, Chalk.chalk);
      },
    });
  }

  // ---- The decoder ----
  {
    let width, n;
    Parts.add("decoder", {
      short: "Decoder",
      goal: { say: () => "turn on the last line of all.", met: () => n === (1 << width) - 1 },
      title: "The decoder: one line out of many",
      hint: "The input bits are read as a number, and the output line with that number turns on. Every other line stays off. Tap an input bit to flip it, or use the buttons.",
      H: 592,
      readouts: { bits: "Input bits", line: "Line that is on", what: "What is happening" },
      controls: [
        {
          name: "Input bits",
          items: [8, 4, 2, 1].map((place) => ({
            label: () => `${place}s bit: ${n & place ? 1 : 0}`,
            pressed: () => n & place,
            on: () => (n ^= place),
            show: () => place < 1 << width,
          })),
        },
        {
          name: "View",
          items: [
            { label: () => "Up one (U)", key: "u", on: () => (n = (n + 1) & ((1 << width) - 1)) },
            {
              label: () => (width === 4 ? "Use two input bits" : "Use four input bits"),
              on: () => {
                width = width === 4 ? 2 : 4;
                n &= (1 << width) - 1;
              },
            },
            { label: () => "Start over", on: () => (n = width === 4 ? 5 : 2) },
          ],
        },
      ],
      start() {
        width = new URLSearchParams(window.location.search).get("bits") === "2" ? 2 : 4;
        n = width === 4 ? 5 : 2;
      },
      tell() {
        const names = width === 4 ? ["8s", "4s", "2s", "1s"] : ["2s", "1s"];
        const recipe = R.lineRecipe(n, width)
          .map((straight, i) => (straight ? `the ${names[i]} bit` : `NOT the ${names[i]} bit`))
          .join(" AND ");
        return {
          bits: R.bitsOf(n, width),
          line: `${n}`,
          what: `${R.bitsOf(n, width)} is ${n}, so line ${n} is on and the other ${(1 << width) - 1} are off. Line ${n} is one AND gate: ${recipe}.`,
        };
      },
      draw(d) {
        const lines = R.decode(n, width);
        const count = lines.length;
        // Input bits across the top, then the decoder, then its lines in rows of four
        d.words("input bits", 270, 22, 19, Chalk.blue);
        d.bits(270, 68, n, width, Chalk.blue, { onTap: (place) => (n ^= place) });
        const first = 270 - ((width - 1) * 64) / 2;
        for (let i = 0; i < width; i++) {
          const x = first + i * 64;
          d.wire([[x, 92], [x, 140]], (n >> (width - 1 - i)) & 1, Chalk.blue);
        }
        d.box(270, 166, 300, 52, `decoder: ${width} bits in, ${count} lines out`, Chalk.chalk, 19);
        const rows = count / 4;
        for (let line = 0; line < count; line++) {
          const x = 90 + (line % 4) * 120;
          const y = 262 + Math.floor(line / 4) * 76;
          d.lamp(x, y, lines[line], Chalk.green, 42);
          d.words(`line ${line}`, x, y + 36, 17, lines[line] ? Chalk.chalk : Chalk.dim);
        }
        d.words(`${R.bitsOf(n, width)} = ${n}: only line ${n} is on`, 270, 262 + rows * 76 + 4, 22);
      },
    });
  }

  // ---- The ALU ----
  {
    let a, b, subtract, open;
    const start = () => {
      [a, b, subtract] = [6, 3, false];
    };
    Parts.add("alu", {
      short: "ALU",
      goal: { say: () => "light the Z flag while neither A nor B is zero. There are two ways.", met: () => Boolean(a && b && R.alu(a, b, subtract).zero) },
      title: "The ALU: one part that adds, subtracts and reports",
      hint: "Two numbers go in and an answer comes out, with two flags. One control wire says whether to add or subtract. Tap any bit of A or B to flip it, or use the buttons. <b>M</b> flips the subtract switch.",
      H: 590,
      readouts: { a: "A", b: "B", answer: "Answer", flags: "Flags", what: "What is happening" },
      controls: [
        { name: "Bits of A", items: [8, 4, 2, 1].map((place) => ({ label: () => `A, ${place}s bit: ${a & place ? 1 : 0}`, pressed: () => a & place, on: () => (a ^= place) })) },
        { name: "Bits of B", items: [8, 4, 2, 1].map((place) => ({ label: () => `B, ${place}s bit: ${b & place ? 1 : 0}`, pressed: () => b & place, on: () => (b ^= place) })) },
        {
          name: "Control",
          items: [
            { label: () => `Subtract switch (M): ${onOff(subtract)}`, key: "m", pressed: () => subtract, on: () => (subtract = !subtract) },
            { label: () => (open ? "Close the box" : "Look inside"), on: () => (open = !open) },
            { label: () => "Start over", on: start },
          ],
        },
      ],
      start() {
        open = false;
        start();
      },
      tell() {
        const w = R.alu(a, b, subtract);
        const real = subtract ? a - b : a + b;
        const how = subtract
          ? `The switch is on, so the ALU subtracts: ${a} − ${b}. ${w.carry ? "Nothing had to be borrowed, so C is 1." : `A borrow was needed, so C is 0, and the answer went around past 0 to ${w.answer}.`}`
          : `The switch is off, so the ALU adds: ${a} + ${b}${real > 15 ? ` is ${real}, too big for four bits, so ${w.answer} is left and C is 1.` : ` is ${real}.`}`;
        return {
          a: `${R.bitsOf(a)} (${a})`,
          b: `${R.bitsOf(b)} (${b})`,
          answer: `${R.bitsOf(w.answer)} (${w.answer})`,
          flags: `Z = ${w.zero}, C = ${w.carry}`,
          what: `${how}${w.zero ? " Every answer bit is 0, so Z is 1." : ""} The answer is there the moment A, B or the switch changes. Nothing has to be pressed.`,
        };
      },
      draw(d) {
        const w = R.alu(a, b, subtract);
        const cell = { w: 44, h: 40, gap: 6 };
        const [ax, bx] = [150, 390];
        d.words(`A = ${a}`, ax, 22, 20, Chalk.blue);
        d.words(`B = ${b}`, bx, 22, 20, Chalk.pink);
        d.bits(ax, 62, a, 4, Chalk.blue, { ...cell, onTap: (place) => (a ^= place) });
        d.bits(bx, 62, b, 4, Chalk.pink, { ...cell, onTap: (place) => (b ^= place) });
        // The part itself: wide at the top where two numbers enter, with one answer leaving below
        const top = 130;
        const bottom = 400;
        d.wire([[ax, 84], [ax, top]], a > 0, Chalk.blue);
        d.wire([[bx, 84], [bx, top]], b > 0, Chalk.pink);
        d.box(270, (top + bottom) / 2, 440, bottom - top, "", Chalk.chalk);
        if (open) {
          d.words("B as it is sent to the adder", bx, 158, 17, Chalk.yellow);
          d.bits(bx, 196, w.sent, 4, Chalk.yellow, cell);
          d.words(subtract ? "every bit flipped" : "not flipped", bx, 234, 17, Chalk.dim);
          d.wire([[ax, top], [ax, 290]], a > 0, Chalk.blue);
          d.wire([[bx, 246], [bx, 290]], w.sent > 0, Chalk.yellow);
          d.box(270, 314, 380, 48, `four-bit adder, carry in ${subtract ? 1 : 0}`, Chalk.chalk, 19);
          d.words("NOR of the four answer bits makes Z", 270, 372, 17, Chalk.dim);
        } else {
          d.words("ALU", 270, 240, 36);
          d.words(subtract ? "subtracting: A − B" : "adding: A + B", 270, 292, 22, Chalk.yellow);
        }
        // The control wire enters from the left side
        d.wire([[34, bottom + 130], [34, top + 60], [50, top + 60]], subtract, Chalk.yellow);
        d.words("subtract", 62, top + 60, 17, Chalk.yellow, "left");
        d.lamp(34, bottom + 150, subtract ? 1 : 0, Chalk.yellow, 40);
        d.hit(34, bottom + 150, 56, 56, () => (subtract = !subtract));
        d.words("switch", 62, bottom + 150, 17, Chalk.yellow, "left");
        // Answer and flags leave below
        const out = bottom + 62;
        d.wire([[230, bottom], [230, out - 22]], w.answer > 0, Chalk.green);
        d.bits(230, out, w.answer, 4, Chalk.green, cell);
        d.words(`answer = ${w.answer}`, 230, out + 38, 20, Chalk.green);
        d.wire([[420, bottom], [420, out - 22]], w.zero, Chalk.blue);
        d.wire([[486, bottom], [486, out - 22]], w.carry, Chalk.green);
        d.lamp(420, out, w.zero, Chalk.blue, 40);
        d.lamp(486, out, w.carry, Chalk.green, 40);
        d.words("Z", 420, out + 38, 20);
        d.words("C", 486, out + 38, 20);
        d.words(`${a} ${subtract ? "−" : "+"} ${b}`, 270, out + 96, 24);
      },
    });
  }
})();
