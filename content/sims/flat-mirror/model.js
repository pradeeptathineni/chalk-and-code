// The flat mirror: where light from a thing bounces on its way to an eye, and where that eye sees the thing. No drawing in here.
// A place is { out, along } in meters: "out" is how far in front of the mirror it is (behind is negative),
// "along" is how far along the mirror it is, counted from the arrow.

function flatMirrorModel() {
  const turn = (a) => (a * 180) / Math.PI;

  // The one spot on the mirror where light from the thing bounces into the eye: the two paths tilt equally there
  const bounce = (thing, eye) => ({ out: 0, along: thing.along + ((eye.along - thing.along) * thing.out) / (thing.out + eye.out) });

  // How far a path between a spot on the mirror and a place in the room tilts from the line straight out of the mirror, in degrees
  const tilt = (spot, place) => turn(Math.atan2(Math.abs(place.along - spot.along), place.out));

  // Where the lines from two eyes through their bounce spots cross: found from the light's paths alone
  function trace(thing, eyeA, eyeB) {
    const line = (eye) => {
      const spot = bounce(thing, eye);
      return { start: spot.along, slope: (eye.along - spot.along) / eye.out };
    };
    const a = line(eyeA), b = line(eyeB);
    const out = (b.start - a.start) / (a.slope - b.slope);
    return { out, along: a.start + a.slope * out };
  }

  // A direction in the mirror: toward and away trade places, along stays as it is
  const reflect = (way) => ({ out: 0 - way.out, along: way.along });

  return { bounce, tilt, trace, reflect };
}

globalThis.FlatMirrorModel = flatMirrorModel();
