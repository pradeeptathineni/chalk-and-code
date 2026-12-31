// The light bench: light bending at a surface, and thin lenses. No drawing in here.
// Distances are in centimeters along the bench, angles in degrees from the line that stands straight out of the surface.

function lightBenchModel() {
  // How much each clear material slows light: its speed in empty space divided by its speed in the material
  const materials = {
    air: { name: "Air", index: 1.0 },
    water: { name: "Water", index: 1.33 },
    glass: { name: "Glass", index: 1.5 },
    diamond: { name: "Diamond", index: 2.42 },
  };
  const rad = (d) => (d * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;

  // Light crossing from one material into another. Returns the angle it leaves at, or null when none gets
  // through and all of it bounces back inside.
  function bend(angle, from, to) {
    const s = (materials[from].index / materials[to].index) * Math.sin(rad(angle));
    return Math.abs(s) > 1 ? null : deg(Math.asin(s));
  }
  // The largest angle from the straight-out line at which any light still escapes into the thinner material
  function critical(from, to) {
    const ratio = materials[to].index / materials[from].index;
    return ratio >= 1 ? null : deg(Math.asin(ratio));
  }

  // A thin lens with focal length f and a thing standing `object` in front of it.
  // distance: where the image forms (behind the lens when positive, on the thing's own side when negative).
  // times: how many times taller the image is (negative means upside down).
  function lens(f, object) {
    if (Math.abs(object - f) < 1e-9) return { distance: Infinity, times: Infinity, real: false, upright: false, none: true };
    const distance = (f * object) / (object - f);
    const times = -distance / object;
    return { distance, times, real: distance > 0, upright: times > 0, none: false };
  }

  // Two lenses in a row, `gap` apart: the first lens's image is the thing the second lens looks at.
  function pair(f1, object, f2, gap) {
    const first = lens(f1, object);
    if (first.none) return { first, second: null, times: Infinity };
    const second = lens(f2, gap - first.distance);
    return { first, second, times: first.times * second.times };
  }

  // How much bigger a magnifier of focal length f makes a thing look than the bare eye can manage at 25 cm,
  // the nearest most eyes focus comfortably
  const magnifier = (f) => 25 / f;
  // A thing held `object` cm from a lens, inside its focal length, seen by an eye close to the lens: how many
  // times bigger it looks than it would at 25 cm with no lens. Only true when the image is 25 cm away or more:
  // nearer than that, most eyes can't focus on it
  const looks = (object) => 25 / object;

  // A telescope for far things: the front lens (or mirror) makes a small image one focal length behind it,
  // and the eyepiece sits its own focal length beyond that image.
  // times: how many times wider the gap between two stars looks. length: front lens to eyepiece.
  const telescope = (front, eyepiece) => ({ times: front / eyepiece, length: front + eyepiece });

  // How many times more light a lens or mirror `width` across collects than the opening of an eye in the dark
  // (about 0.7 cm). Light collected goes with the area of the opening, so with the width squared.
  const bucket = (width, pupil = 0.7) => (width / pupil) ** 2;

  // A ray meeting a thin lens at height y (cm from the middle line) with a slope (cm up per cm along):
  // the lens turns it toward the middle line by y / f. Good for the gentle slopes on this bench.
  const turn = (ray, f) => ({ y: ray.y, slope: ray.slope - ray.y / f });
  // The same ray after travelling `far` cm along the bench
  const carry = (ray, far) => ({ y: ray.y + ray.slope * far, slope: ray.slope });

  return { materials, bend, critical, lens, pair, magnifier, looks, telescope, bucket, turn, carry };
}

globalThis.LightBenchModel = lightBenchModel();
