// An arrow on a grid, split into an across part and an up part. No drawing in here.
// Angles are in degrees, measured from the across direction, turning counterclockwise.

function arrowModel() {
  const rad = (degrees) => (degrees * Math.PI) / 180;

  // The across and up parts of an arrow: length times cosine, and length times sine
  const parts = (length, degrees) => ({ across: length * Math.cos(rad(degrees)), up: length * Math.sin(rad(degrees)) });

  // The arrow that has these two parts: its length by Pythagoras, its angle from 0 up to 360
  function fromParts(across, up) {
    const degrees = (Math.atan2(up, across) * 180) / Math.PI;
    return { length: Math.hypot(across, up), degrees: (degrees + 360) % 360 };
  }

  // Adding arrows: add the across parts, add the up parts, and build the arrow those make
  function add(arrows) {
    const across = arrows.reduce((s, a) => s + parts(a.length, a.degrees).across, 0);
    const up = arrows.reduce((s, a) => s + parts(a.length, a.degrees).up, 0);
    return { across, up, ...fromParts(across, up) };
  }

  // Sine and cosine of an angle: the up and across parts of an arrow of length 1
  const sine = (degrees) => Math.sin(rad(degrees));
  const cosine = (degrees) => Math.cos(rad(degrees));

  return { parts, fromParts, add, sine, cosine };
}

globalThis.ArrowModel = arrowModel();
