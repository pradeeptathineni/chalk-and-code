// logic-parts/memory.js - Sixteen bytes of memory, an address, reading and writing.
//
//   ?mode=memory  sixteen rows of one byte each. The memory address register holds four bits, a decoder turns
//                 them into one live row, and that row's byte is what memory hands over. A tick with the in
//                 signal on stores the waiting byte in that row and in no other.
// The rules are in rules.js. The rows start with the small adding program used later in the course,
// so the numbers 38 and 27 at addresses 12 and 13 are already familiar when the machine arrives.

(() => {
  const R = Rules;
  const onOff = (bit) => (bit ? "on" : "off");
  const byteOf = (n) => `${R.bitsOf(n >> 4)} ${R.bitsOf(n)}`;
  const START = [0x1c, 0x2d, 0xe0, 0xf0, 0, 0, 0, 0, 0, 0, 0, 0, 38, 27, 0, 0];

  let rows, address, incoming, takeIn, ticks, last;
  const start = () => {
    rows = [...START];
    [address, incoming, takeIn, ticks, last] = [12, 0b00000101, false, 0, null];
  };
  const tick = () => {
    ticks += 1;
    last = { wrote: takeIn, at: address, byte: incoming, same: rows[address] === incoming };
    if (takeIn) rows = R.writeRow(rows, address, incoming);
  };
  const moveTo = (next) => {
    address = next & 15;
    last = null;
  };

  Parts.add("memory", {
    short: "Memory",
    goal: { say: () => "store the number 42 at address 3.", met: () => rows[3] === 42 },
    title: "Memory: sixteen bytes and an address",
    hint: "Memory is sixteen rows of one byte each. The four address bits pick one row. Tap an address bit to flip it. <b>N</b> goes to the next address, <b>I</b> flips the in signal, <b>T</b> ticks the clock.",
    H: 650,
    readouts: { address: "Address", out: "Byte at this address", what: "What is happening" },
    controls: [
      {
        name: "Address bits",
        items: [
          ...[8, 4, 2, 1].map((place) => ({ label: () => `Address, ${place}s bit: ${address & place ? 1 : 0}`, pressed: () => address & place, on: () => moveTo(address ^ place) })),
          { label: () => "Next address (N)", key: "n", on: () => moveTo(address + 1) },
        ],
      },
      {
        name: "Byte to store",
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
      const here = `The memory address register holds ${R.bitsOf(address)}, which is ${address}. The decoder turns on line ${address}, so row ${address} answers with ${byteOf(rows[address])} (${rows[address]}).`;
      const what = !last
        ? `${here} The other fifteen rows stay silent.`
        : last.wrote
          ? `Tick ${ticks}: the in signal was on, so row ${last.at} took ${byteOf(last.byte)}${last.same ? ", the byte it already held" : ""}. No other row changed.`
          : `Tick ${ticks}: the in signal was off, so nothing was stored. Reading needs no tick: ${here.charAt(0).toLowerCase()}${here.slice(1)}`;
      return { address: `${R.bitsOf(address)} (${address})`, out: `${byteOf(rows[address])} (${rows[address]})`, what };
    },
    draw(k) {
      const { p } = k;
      // The address register and its decoder across the top
      k.words("memory address register", 150, 20, 18, Chalk.blue);
      k.bits(150, 60, address, 4, Chalk.blue, { w: 48, h: 42, gap: 6, onTap: (place) => moveTo(address ^ place) });
      k.wire([[264, 60], [330, 60]], true, Chalk.blue);
      k.box(420, 60, 180, 46, `decoder: line ${address}`, Chalk.chalk, 19);
      // Sixteen rows in two columns of eight
      for (let row = 0; row < 16; row++) {
        const x = row < 8 ? 140 : 400;
        const y = 126 + (row % 8) * 40;
        const live = row === address;
        p.stroke(live ? Chalk.green : Chalk.dim);
        p.strokeWeight(live ? 3 : 1.5);
        p.fill(SimKit.fade(p, Chalk.green, live ? 60 : 0));
        p.rect(x - 120, y - 17, 240, 34, 7);
        k.words(`${row}`, x - 108, y + 1, 19, live ? Chalk.chalk : Chalk.dim, "left");
        k.words(byteOf(rows[row]), x - 6, y + 1, 19, live ? Chalk.chalk : Chalk.dim);
        k.words(`${rows[row]}`, x + 110, y + 1, 19, live ? Chalk.chalk : Chalk.dim, "right");
        k.hit(x, y, 240, 38, () => moveTo(row));
      }
      // What memory hands over: the byte in the live row
      k.words(`memory hands over the byte at address ${address}`, 270, 458, 19, Chalk.green);
      k.bits(270, 498, rows[address], 8, Chalk.green, { w: 46, h: 40, gap: 6 });
      // Storing: a byte waiting, the in signal, and the clock
      k.words("byte waiting to be stored", 270, 548, 19, Chalk.pink);
      k.bits(270, 588, incoming, 8, Chalk.pink, { w: 46, h: 40, gap: 6, onTap: (place) => (incoming ^= place) });
      k.lamp(40, 628, takeIn ? 1 : 0, Chalk.yellow, 34);
      k.hit(40, 628, 50, 44, () => (takeIn = !takeIn));
      k.words("in signal", 64, 628, 18, Chalk.yellow, "left");
      k.words(`ticks: ${ticks}`, 520, 628, 18, Chalk.dim, "right");
    },
  });
})();
