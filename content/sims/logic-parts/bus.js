// logic-parts/bus.js - One shared set of eight wires, and moving a byte across it.
//
//   ?mode=bus   three parts on one bus, each with an out signal. One sender is a clear value, none is an
//               empty bus that reads as zeros, and two at once is a clash
//   ?mode=move  three registers, each with an out signal and an in signal, and a clock: a byte is moved
//               by hand, the way the machine's control signals will do it
// The rules are in rules.js.

(() => {
  const R = Rules;
  const onOff = (bit) => (bit ? "on" : "off");
  const byteOf = (n) => `${R.bitsOf(n >> 4)} ${R.bitsOf(n)}`;
  const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0]);
  const XS = [95, 270, 445];

  // Both views share the drawing: parts along the top, their signals under them, the bus across the middle
  function drawBus(k, parts, withIn) {
    const { p } = k;
    const bus = R.busNow(parts);
    const busY = withIn ? 330 : 300;
    parts.forEach((part, i) => {
      const x = XS[i];
      k.box(x, 78, 160, 104, "", part.out ? Chalk.yellow : Chalk.chalk);
      k.words(part.name, x, 48, 19);
      k.words(byteOf(part.value), x, 80, 21, Chalk.green);
      k.words(`${part.value}`, x, 108, 19, Chalk.dim);
      const outX = withIn ? x - 38 : x;
      k.wire([[outX, 130], [outX, busY - 34]], part.out, Chalk.yellow);
      k.lamp(outX, 188, part.out ? 1 : 0, Chalk.yellow, 40);
      k.hit(outX, 188, 60, 56, () => (part.out = !part.out));
      k.words("out", outX, 226, 18, Chalk.yellow, "center", true);
      if (withIn) {
        k.wire([[x + 38, 130], [x + 38, busY - 34]], part.takes, Chalk.blue);
        k.lamp(x + 38, 188, part.takes ? 1 : 0, Chalk.blue, 40);
        k.hit(x + 38, 188, 60, 56, () => (part.takes = !part.takes));
        k.words("in", x + 38, 226, 18, Chalk.blue, "center", true);
      }
    });
    // The bus: eight wires drawn as one band, with the byte it carries
    p.stroke(bus.clash ? Chalk.pink : bus.empty ? Chalk.dim : Chalk.yellow);
    p.strokeWeight(3);
    p.fill(SimKit.fade(p, bus.clash ? Chalk.pink : Chalk.yellow, bus.empty ? 0 : 40));
    p.rect(16, busY - 34, 508, 68, 12);
    if (bus.clash) k.words("? ? ? ?   ? ? ? ?", 270, busY + 1, 30, Chalk.pink);
    else k.bits(270, busY, bus.value, 8, bus.empty ? Chalk.dim : Chalk.yellow, { w: 46, h: 40, gap: 6 });
    k.words("the bus: eight wires shared by every part", 270, busY + 54, 18, Chalk.dim);
    const line = bus.clash ? `${list(bus.senders)} are sending at once: a clash` : bus.empty ? "nobody is sending: the bus is empty and reads 0000 0000" : `on the bus: ${byteOf(bus.value)}, from ${bus.senders[0]}`;
    k.words(line, 270, busY + 96, 20, bus.clash ? Chalk.pink : Chalk.chalk);
  }

  // ---- One sender at a time ----
  {
    let parts;
    const start = () => {
      parts = [
        { name: "Register A", value: 5, out: true },
        { name: "Register B", value: 28, out: false },
        { name: "Memory", value: 224, out: false },
      ];
    };
    Parts.add("bus", {
      short: "The bus",
      goal: { say: () => "have only the memory sending.", met: () => parts[2].out && !parts[0].out && !parts[1].out },
      title: "The bus: one set of wires for every part",
      hint: "Three parts share eight wires. A part puts its byte on the bus only while its out signal is on. Tap an out lamp, or use the buttons, and watch what the bus carries.",
      H: 430,
      readouts: { senders: "Sending", bus: "On the bus", what: "What is happening" },
      controls: [
        {
          name: "Out signals",
          items: [0, 1, 2].map((i) => ({ label: () => `${parts[i].name} out: ${onOff(parts[i].out)}`, pressed: () => parts[i].out, on: () => (parts[i].out = !parts[i].out) })).concat([{ label: () => "Start over", on: start }]),
        },
      ],
      start,
      tell() {
        const bus = R.busNow(parts);
        if (bus.clash) return { senders: list(bus.senders), bus: "a clash", what: `${list(bus.senders)} ${bus.senders.length > 2 ? "all" : "both"} have out on. Each pushes its own byte onto the same eight wires, so no value on the bus can be trusted. Turn all but one off.` };
        if (bus.empty) return { senders: "nobody", bus: "0000 0000 (empty)", what: "No out signal is on, so no part is joined to the bus. An empty bus reads as all zeros." };
        return { senders: bus.senders[0], bus: `${byteOf(bus.value)} (${bus.value})`, what: `Only ${bus.senders[0]} has its out signal on, so the bus carries its byte, ${byteOf(bus.value)}. The other two parts are cut off from the bus and keep their bytes to themselves.` };
      },
      draw: (k) => drawBus(k, parts, false),
    });
  }

  // ---- Moving a byte ----
  {
    let parts, ticks, last;
    const start = () => {
      parts = [
        { name: "Register A", value: 5, out: false, takes: false },
        { name: "Register B", value: 28, out: false, takes: false },
        { name: "Register C", value: 0, out: false, takes: false },
      ];
      [ticks, last] = [0, null];
    };
    const tick = () => {
      const result = R.busTick(parts);
      // Keep the same objects, so the buttons and lamps still point at them
      result.parts.forEach((after, i) => (parts[i].value = after.value));
      ticks += 1;
      last = result;
    };
    Parts.add("move", {
      short: "Move a byte",
      goal: { say: () => (parts[0].value === 28 && parts[1].value === 5 ? `A and B are swapped, in ${ticks} ticks. Three is the fewest.` : "swap the bytes in A and B. C can hold one while you do."), met: () => parts[0].value === 28 && parts[1].value === 5 },
      title: "Moving a byte from one register to another",
      hint: "Turn on one register's out signal and another's in signal, then tick the clock. <b>T</b> ticks. Tap a lamp or use the buttons to set the signals.",
      H: 460,
      readouts: { bus: "On the bus", holds: "Registers hold", what: "What is happening" },
      controls: [
        ...[0, 1, 2].map((i) => ({
          name: `Signals of register ${"ABC"[i]}`,
          items: [
            { label: () => `${"ABC"[i]} out: ${onOff(parts[i].out)}`, pressed: () => parts[i].out, on: () => (parts[i].out = !parts[i].out) },
            { label: () => `${"ABC"[i]} in: ${onOff(parts[i].takes)}`, pressed: () => parts[i].takes, on: () => (parts[i].takes = !parts[i].takes) },
          ],
        })),
        {
          name: "Clock",
          items: [
            { label: () => "Tick (T)", key: "t", on: tick },
            { label: () => "All signals off", on: () => parts.forEach((part) => ((part.out = false), (part.takes = false))) },
            { label: () => "Start over", on: start },
          ],
        },
      ],
      start,
      tell() {
        const bus = R.busNow(parts);
        const holds = parts.map((part) => `${part.name.slice(-1)} = ${part.value}`).join(", ");
        const onBus = bus.clash ? "a clash" : bus.empty ? "0000 0000 (empty)" : `${byteOf(bus.value)} (${bus.value})`;
        let what = "Nothing has ticked yet. To copy a byte, turn on out for the register that has it and in for the register that should get it, then tick.";
        if (last) {
          const b = last.bus;
          if (b.clash) what = `Tick ${ticks}: ${list(b.senders)} were sending at once, so the bus could not be trusted and nothing was taken.`;
          else if (!last.takers.length) what = `Tick ${ticks}: no register had its in signal on, so nothing changed.`;
          else if (b.empty) what = `Tick ${ticks}: nobody was sending, so ${list(last.takers)} took 0000 0000 from the empty bus.`;
          else what = `Tick ${ticks}: ${b.senders[0]} sent ${byteOf(b.value)} and ${list(last.takers)} took it. ${b.senders[0]} still holds it: sending is copying.`;
        }
        return { bus: onBus, holds, what };
      },
      draw(k) {
        drawBus(k, parts, true);
        k.words(`ticks: ${ticks}`, 520, 16, 17, Chalk.dim, "right");
      },
    });
  }
})();
