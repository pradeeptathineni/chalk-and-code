// Static electricity in two scenes: a balloon rubbed on a sweater, and a walk across a carpet to a metal doorknob.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/rub-model.test.mjs.
//
// Rubbing makes no charge. It moves electrons from one thing to another, so one ends up with extra − and the other
// is left with extra +, by exactly the same amount.

(function () {
  // ---- The balloon ----
  const START = 12; // + and − on the sweater and on the balloon to begin with, in the drawing's counting units
  const PER_RUB = 2; // electrons that move to the balloon on each rub
  const MOST = 10; // the sweater has no more loose ones to give after this many
  const WALL = 0.25; // the wall has no charge of its own: its pull comes from charge shifted in its surface, and is weaker
  const NEAR = 0.1; // how close the balloon's middle can get to a surface, as a share of the room's width
  const STICK = 4; // moved electrons needed for the wall's pull to beat the balloon's weight

  // moved: electrons that have gone from the sweater to the balloon
  const counts = (moved) => ({
    sweater: { plus: START, minus: START - moved, net: moved },
    balloon: { plus: START, minus: START + moved, net: -moved },
    total: 0,
  });
  const rub = (moved) => Math.min(MOST, moved + PER_RUB);

  // Pulls on the balloon at place x, from 0 (touching the sweater) to 1 (touching the wall). Arbitrary units.
  function pulls(moved, x) {
    const toSweater = (moved * moved) / (NEAR + x) ** 2; // unlike charges, − on the balloon and + on the sweater
    const toWall = (WALL * moved * moved) / (NEAR + 1 - x) ** 2; // the balloon pushes the wall's electrons back
    return { toSweater, toWall };
  }

  // How far the wall's surface electrons are pushed back, 0 to 1, for the drawing
  const shift = (moved, x) => Math.min(1, (moved / MOST) * (NEAR / (NEAR + 1 - x)) ** 1.2 * 1.6);

  // Let go at place x: where does the balloon end up?
  function letGo(moved, x) {
    if (moved === 0) return "falls";
    const { toSweater, toWall } = pulls(moved, x);
    if (toSweater >= toWall) return "sweater";
    return moved >= STICK ? "wall" : "slides";
  }

  function sayBalloon(moved, x, ended) {
    const c = counts(moved);
    if (moved === 0) return ended === "falls" ? "You let go, and the balloon just drops. It has as many − as +, and so do the sweater and the wall, so nothing pulls it either way." : "Nothing has been rubbed yet. The sweater and the balloon each have as many − as +: both are neutral, and neither pulls on the other.";
    const base = `Rubbing moved ${moved} electrons from the sweater to the balloon. The balloon now has ${moved} extra −, and the sweater is left with ${moved} extra +. Nothing was made: count them all and the total is the same as before.`;
    if (ended === "sweater") return `${base} You let go, and the balloon drifts back to the sweater: unlike charges attract, and here the sweater's pull is the stronger one.`;
    if (ended === "wall") return `${base} You let go near the wall, and the balloon sticks to it. The wall has no extra charge. The balloon's − pushed the electrons in the wall's surface back a little, leaving + nearest the balloon, and near beats far.`;
    if (ended === "slides") return `${base} You let go near the wall. It leans in, then slides down: with so few extra electrons, the wall's pull is weaker than the balloon's weight. Rub some more.`;
    const { toSweater, toWall } = pulls(moved, x);
    return `${base} Right now the ${toSweater >= toWall ? "sweater" : "wall"} pulls on the balloon harder than the ${toSweater >= toWall ? "wall" : "sweater"} does.${c.sweater.minus === START - MOST ? " The sweater has no more loose electrons to give." : ""}`;
  }

  // ---- The carpet and the doorknob ----
  const VOLTS_PER_STEP = 1000; // on a dry day
  const DAMP = 0.15; // on a damp day most of the charge leaks away through the thin film of water on things
  const MOST_STEPS = 15;
  const AIR = 3000; // volts needed for each millimeter of air before a spark can cross it
  const FEEL = 3000; // below about this many volts a person feels nothing

  const volts = (steps, damp) => steps * VOLTS_PER_STEP * (damp ? DAMP : 1);
  const reach = (steps, damp) => volts(steps, damp) / AIR; // millimeters a spark can jump
  const jumps = (steps, damp, gap) => steps > 0 && gap <= reach(steps, damp);

  const thousands = (v) => `${v.toLocaleString("en-US")} volts`;
  const mm = (x) => `${x < 1 ? x.toFixed(2) : x.toFixed(1)} mm`;

  // sparked: { volts, gap } just after a spark, or null
  function sayKnob(steps, damp, gap, sparked) {
    if (sparked) return `A spark. ${thousands(sparked.volts)} was enough to cross ${mm(sparked.gap)} of air, and the extra electrons you carried went through it into the doorknob all at once. ${sparked.volts < FEEL ? "It was too small to feel." : "You felt that one."} You are neutral again.`;
    if (steps === 0) return "You have as many − as +, and so does the doorknob. There is nothing to jump. Scuff across the carpet.";
    const v = volts(steps, damp);
    return `Each scuff rubs electrons off the carpet onto your shoes, and they spread over you: ${thousands(v)} so far${damp ? ", and only that because damp air lets most of the charge leak away" : ""}. Air holds back about 3,000 volts for each millimeter, so a spark can jump ${mm(reach(steps, damp))}. Your hand is ${mm(gap)} from the doorknob${steps >= MOST_STEPS ? ", and you can't hold any more charge" : ""}. ${reach(steps, damp) < 0.5 ? "A spark that short can't be seen or felt: you would touch the knob and the charge would drain away unnoticed." : "Bring it closer."}`;
  }

  globalThis.RubModel = { START, PER_RUB, MOST, STICK, counts, rub, pulls, shift, letGo, sayBalloon, VOLTS_PER_STEP, MOST_STEPS, AIR, FEEL, volts, reach, jumps, sayKnob, thousands, mm };
})();
