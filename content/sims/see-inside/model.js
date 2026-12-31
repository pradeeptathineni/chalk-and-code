// Seeing inside: the sums behind three ways of looking into a body without opening it. No drawing here.
// X-rays: a slice of a body is a grid of how strongly each spot stops X-rays. A shadow is the total along each ray.
// Echoes: a pulse of ultrasound goes down, and each surface sends some back. The time tells the depth.
// Radio and a magnet: water answers a radio pulse at a pitch set by the magnetic field it sits in.

(() => {
  // ---------- X-rays ----------
  const N = 64, across = 32, cell = across / N; // a 32 cm square in half-centimeter cells
  const stops = { air: 0, lung: 0.05, card: 0.03, flesh: 0.2, bone: 0.5, metal: 4 }; // share of rays lost in each centimeter, roughly

  const dice = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  // What is in each slice: ellipses painted one over another. x runs left to right and y runs front to back, in cm from the middle.
  function parts(kind, seed = 1) {
    if (kind === "leg") return [
      { x: 0, y: 0, a: 6, b: 5.5, is: "flesh" },
      { x: -1.2, y: -1.5, a: 1.6, b: 1.6, is: "bone" }, { x: -1.2, y: -1.5, a: 0.8, b: 0.8, is: "flesh" },
      { x: 2.6, y: 1.2, a: 0.8, b: 0.8, is: "bone" }, { x: 2.6, y: 1.2, a: 0.35, b: 0.35, is: "flesh" },
    ];
    if (kind === "chest") return [
      { x: 0, y: 0, a: 14, b: 10, is: "flesh" },
      { x: -6.2, y: -0.5, a: 4.6, b: 6.4, is: "lung" }, { x: 6.2, y: -0.5, a: 4.6, b: 6.4, is: "lung" },
      { x: 0, y: 6.6, a: 1.7, b: 1.7, is: "bone" }, { x: 0, y: -8.6, a: 1.6, b: 0.6, is: "bone" },
    ];
    // A sealed parcel with a marble and a key in it. Seen from the front one hides behind the other.
    const r = dice(seed), back = 2 + 3 * r(), front = -(2 + 3 * r()), side = -3 + 6 * r();
    return [
      { x: 0, y: 0, a: 7.5, b: 7.5, is: "card", square: true },
      { x: side, y: back, a: 1.6, b: 1.6, is: "bone" },
      { x: side, y: front, a: 0.7, b: 0.7, is: "metal" },
    ];
  }

  function slice(kind, seed = 1) {
    const grid = new Float32Array(N * N);
    for (const part of parts(kind, seed)) {
      for (let j = 0; j < N; j += 1) for (let i = 0; i < N; i += 1) {
        const x = (i + 0.5) * cell - across / 2 - part.x, y = (j + 0.5) * cell - across / 2 - part.y;
        const inside = part.square ? Math.abs(x) <= part.a && Math.abs(y) <= part.b : (x / part.a) ** 2 + (y / part.b) ** 2 <= 1;
        if (inside) grid[j * N + i] = stops[part.is];
      }
    }
    return grid;
  }

  const at = (grid, x, y) => {
    const i = Math.floor((x + across / 2) / cell), j = Math.floor((y + across / 2) / cell);
    return i < 0 || j < 0 || i >= N || j >= N ? 0 : grid[j * N + i];
  };

  // One shadow. The rays travel along (-sin, cos) of the angle, so at 0° they go from front to back
  // and the shadow is spread left to right. Each number is the stopping added up along one ray.
  function shadow(grid, degrees) {
    const turn = (degrees * Math.PI) / 180, cos = Math.cos(turn), sin = Math.sin(turn), sums = new Float32Array(N), step = cell / 2;
    for (let n = 0; n < N; n += 1) {
      const s = (n + 0.5) * cell - across / 2;
      let total = 0;
      for (let t = -across * 0.71; t <= across * 0.71; t += step) total += at(grid, s * cos - t * sin, s * sin + t * cos) * step;
      sums[n] = total;
    }
    return sums;
  }

  // The share of the rays that get through a total stopping
  const through = (sum) => Math.exp(-sum);

  // Many shadows into one picture of the slice: sharpen each shadow, then smear it back across the grid along its rays and add.
  function rebuild(shadows) {
    const picture = new Float32Array(N * N);
    if (!shadows.length) return picture;
    for (const { degrees, sums } of shadows) {
      const sharp = new Float32Array(N);
      for (let n = 0; n < N; n += 1) {
        let total = sums[n] / 4;
        for (let k = 0; k < N; k += 1) { const gap = n - k; if (gap % 2) total -= sums[k] / (Math.PI * Math.PI * gap * gap); }
        sharp[n] = total / cell;
      }
      const turn = (degrees * Math.PI) / 180, cos = Math.cos(turn), sin = Math.sin(turn);
      for (let j = 0; j < N; j += 1) for (let i = 0; i < N; i += 1) {
        const x = (i + 0.5) * cell - across / 2, y = (j + 0.5) * cell - across / 2;
        const place = (x * cos + y * sin + across / 2) / cell - 0.5, low = Math.floor(place), part = place - low;
        if (low < 0 || low >= N - 1) continue;
        picture[j * N + i] += sharp[low] * (1 - part) + sharp[low + 1] * part;
      }
    }
    for (let n = 0; n < picture.length; n += 1) picture[n] *= Math.PI / shadows.length;
    return picture;
  }

  // How alike two pictures are: 1 is the same pattern, 0 is nothing in common
  function alike(a, b) {
    let ma = 0, mb = 0;
    for (let n = 0; n < a.length; n += 1) { ma += a[n]; mb += b[n]; }
    ma /= a.length; mb /= b.length;
    let top = 0, da = 0, db = 0;
    for (let n = 0; n < a.length; n += 1) { top += (a[n] - ma) * (b[n] - mb); da += (a[n] - ma) ** 2; db += (b[n] - mb) ** 2; }
    return da && db ? top / Math.sqrt(da * db) : 0;
  }

  // ---------- Echoes ----------
  const speed = 0.154; // centimeters each millionth of a second, in flesh: 1,540 meters a second
  const faintest = 0.003, wide = 12, columns = 48; // the probe slides across 12 cm

  // What lies under each spot of skin: surfaces at a depth in cm, each sending back a share of the pulse.
  // A stone sends nearly all of it back, so nothing below it is heard.
  function under(kind, seed = 1) {
    const list = [];
    const r = dice(seed), mx = 3 + 6 * r(), md = 3 + 5 * r(), mr = 0.8 + 1.2 * r();
    for (let c = 0; c < columns; c += 1) {
      const x = ((c + 0.5) / columns) * wide, col = [];
      const ball = (cx, cy, rad, share, extra = {}) => {
        const reach = rad * rad - (x - cx) ** 2;
        if (reach <= 0) return;
        col.push({ depth: cy - Math.sqrt(reach), share, ...extra }, { depth: cy + Math.sqrt(reach), share, ...extra });
      };
      if (kind === "layers") {
        col.push({ depth: 1.5, share: 0.3 }, { depth: 4, share: 0.3 }, { depth: 4.03, share: 0.3 }, { depth: 8, share: 0.3 }, { depth: 13, share: 0.3 });
      } else if (kind === "organ") {
        col.push({ depth: 1.2 + 0.15 * Math.sin(x * 1.3), share: 0.25 });
        ball(6, 6.2, 4.2, 0.2);
        ball(4.4, 5.4, 1.3, 0.35);
        const reach = 0.5 * 0.5 - (x - 8) ** 2;
        if (reach > 0) col.push({ depth: 6.6 - Math.sqrt(reach), share: 1, wall: true });
      } else {
        col.push({ depth: 1, share: 0.25 });
        ball(mx, md, mr, 0.35);
      }
      list.push(col.sort((a, b) => a.depth - b.depth));
    }
    return { columns: list, hidden: { x: mx, depth: md - mr, width: 2 * mr } };
  }

  // The smallest gap in depth that still shows as two echoes: about one wavelength. A higher pitch has shorter waves.
  const apart = (mhz) => speed / mhz;
  // How much of a pulse is left after going down to a depth and back: higher pitches are soaked up sooner
  const left = (depth, mhz) => 10 ** (-(depth * mhz) / 20);

  // The echoes heard from one spot: when each comes back, in millionths of a second, and how strong it is
  function echoes(column, mhz) {
    const heard = [];
    for (const surface of column) {
      const loud = surface.share * left(surface.depth, mhz);
      if (loud >= faintest) {
        const last = heard[heard.length - 1], time = (2 * surface.depth) / speed;
        if (last && surface.depth - last.depth < apart(mhz)) { last.loud = Math.max(last.loud, loud); last.merged = true; }
        else heard.push({ time, depth: surface.depth, loud, share: surface.share });
      }
      if (surface.wall) break;
    }
    return heard;
  }
  const depthFrom = (time) => (speed * time) / 2;
  const reach = (mhz, share = 0.3) => (20 * Math.log10(share / faintest)) / mhz;

  // ---------- Radio and a magnet ----------
  const perTesla = 42.58; // millions of turns a second for hydrogen in a field of one tesla
  const slope = 0.1; // the extra field, in thousandths of a tesla for each centimeter from the middle
  const perCm = perTesla * slope; // thousands of turns a second for each centimeter: 4.258
  const slots = 15, slot = 2; // a row 30 cm long in 2 cm pieces

  const pitch = (tesla) => perTesla * tesla;
  // The pitch, in kHz above or below the middle pitch, at which water x cm from the middle answers
  const offset = (x, sloped = true) => (sloped ? perCm * x : 0);
  const middle = (n) => (n + 0.5) * slot - (slots * slot) / 2;

  // How much water is in each piece of the row, from 0 to 1
  function row(kind, seed = 1) {
    if (kind === "tubes") return [0, 0, 1, 1, 0, 0, 0, 0.5, 0, 0, 0, 1, 0, 0, 0];
    if (kind === "head") return [0, 0, 0.5, 0.1, 0.8, 0.8, 0.75, 1, 0.75, 0.8, 0.8, 0.1, 0.5, 0, 0];
    const r = dice(seed), water = new Array(slots).fill(0), count = 2 + Math.floor(r() * 2);
    while (water.filter((w) => w > 0).length < count) { const n = 1 + Math.floor(r() * (slots - 2)); if (!water[n] && !water[n - 1] && !water[n + 1]) water[n] = r() < 0.5 ? 1 : 0.5; }
    return water;
  }

  // The strength of the answer when the radio is tuned to a pitch (kHz from the middle). Each piece answers near its own pitch.
  function answer(water, khz, sloped = true) {
    let total = 0;
    for (let n = 0; n < slots; n += 1) {
      const off = (khz - offset(middle(n), sloped)) / (perCm * slot * 0.5);
      total += water[n] * Math.exp(-off * off * Math.LN2);
    }
    return total;
  }
  // The place, in cm from the middle, that a pitch belongs to
  const placeOf = (khz) => khz / perCm;

  globalThis.SeeInsideModel = { N, across, cell, stops, parts, slice, shadow, through, rebuild, alike, speed, wide, columns, under, apart, left, echoes, depthFrom, reach, perTesla, slope, perCm, slots, slot, pitch, offset, middle, row, answer, placeOf };
})();
