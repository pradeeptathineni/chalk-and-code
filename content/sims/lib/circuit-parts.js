// Circuit drawing parts shared by the sims: the standard schematic symbols, drawn in chalk.
// Every two-ended part is drawn between two points, with its own lead wires, in the stroke color set by the caller:
//   p.stroke(Chalk.chalk); CircuitParts.resistor(p, 100, 50, 100, 150);
// A sim that uses these loads this file after sim-kit.js. Add new symbols here rather than in a sim.

const CircuitParts = (() => {
  // Draw a part along the line from (x1, y1) to (x2, y2). body(len) draws it lying along the x axis from 0 to len
  // and returns nothing; leads are drawn from each end to the part's body, which is `size` long and centered
  function along(p, x1, y1, x2, y2, size, body) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const from = (len - size) / 2;
    p.push();
    p.translate(x1, y1);
    p.rotate(Math.atan2(y2 - y1, x2 - x1));
    p.noFill();
    p.line(0, 0, from, 0);
    p.line(from + size, 0, len, 0);
    p.translate(from, 0);
    body(size);
    p.pop();
  }

  return {
    // A wire through a list of [x, y] corners
    wire(p, points) {
      p.noFill();
      for (let i = 1; i < points.length; i++) p.line(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]);
    },

    // A joint where wires meet
    dot(p, x, y, r = 4) {
      p.push();
      p.fill(p.drawingContext.strokeStyle);
      p.noStroke();
      p.circle(x, y, r * 2);
      p.pop();
    },

    resistor(p, x1, y1, x2, y2, size = 48) {
      along(p, x1, y1, x2, y2, size, (len) => {
        const step = len / 12;
        p.beginShape();
        p.vertex(0, 0);
        for (let i = 0; i < 6; i++) p.vertex(step * (2 * i + 1), i % 2 ? 8 : -8);
        p.vertex(len, 0);
        p.endShape();
      });
    },

    // Two plates. variable draws the arrow of a capacitor you can turn
    capacitor(p, x1, y1, x2, y2, { variable = false, gap = 10, plate = 16 } = {}) {
      along(p, x1, y1, x2, y2, gap, (len) => {
        p.line(0, -plate, 0, plate);
        p.line(len, -plate, len, plate);
        if (variable) {
          p.line(-14, plate + 2, len + 12, -plate - 4);
          p.line(len + 12, -plate - 4, len + 3, -plate - 3);
          p.line(len + 12, -plate - 4, len + 10, -plate + 5);
        }
      });
    },

    // A coil: a row of bumps
    coil(p, x1, y1, x2, y2, { bumps = 5, size = 70 } = {}) {
      along(p, x1, y1, x2, y2, size, (len) => {
        const w = len / bumps;
        for (let i = 0; i < bumps; i++) p.arc(w * (i + 0.5), 0, w, w * 1.3, Math.PI, 0);
      });
    },

    // A diode: current can go the way the triangle points, from the first point to the second
    diode(p, x1, y1, x2, y2, size = 22) {
      along(p, x1, y1, x2, y2, size, (len) => {
        p.triangle(0, -11, 0, 11, len, 0);
        p.line(len, -11, len, 11);
      });
    },

    // A long and a short plate; the long one, at the first point, is the positive end
    battery(p, x1, y1, x2, y2, gap = 8) {
      along(p, x1, y1, x2, y2, gap, (len) => {
        p.line(0, -16, 0, 16);
        p.push();
        p.strokeWeight(p.drawingContext.lineWidth * 2);
        p.line(len, -8, len, 8);
        p.pop();
      });
    },

    switch(p, x1, y1, x2, y2, closed = false, size = 36) {
      along(p, x1, y1, x2, y2, size, (len) => {
        p.line(0, 0, closed ? len : len * 0.9, closed ? 0 : -14);
        p.circle(0, 0, 5);
        p.circle(len, 0, 5);
      });
    },

    bulb(p, x1, y1, x2, y2, size = 30) {
      along(p, x1, y1, x2, y2, size, (len) => {
        p.circle(len / 2, 0, len);
        const d = (len / 2) * Math.SQRT1_2;
        p.line(len / 2 - d, -d, len / 2 + d, d);
        p.line(len / 2 - d, d, len / 2 + d, -d);
      });
    },

    // An earpiece or small speaker
    earpiece(p, x1, y1, x2, y2, size = 20) {
      along(p, x1, y1, x2, y2, size, (len) => {
        p.rect(0, -9, len, 18);
        p.line(len / 2, 9, len / 2, 14);
        p.quad(len / 2 - 6, 14, len / 2 + 6, 14, len / 2 + 16, 28, len / 2 - 16, 28);
      });
    },

    // The ground: three shrinking bars under (x, y)
    ground(p, x, y) {
      p.line(x, y, x, y + 10);
      for (let i = 0; i < 3; i++) p.line(x - 14 + i * 5, y + 10 + i * 6, x + 14 - i * 5, y + 10 + i * 6);
    },

    // An antenna: a mast from (x, y) up by `height`, with two arms
    antenna(p, x, y, height) {
      p.line(x, y, x, y - height);
      p.line(x, y - height + 22, x - 16, y - height);
      p.line(x, y - height + 22, x + 16, y - height);
    },
  };
})();
