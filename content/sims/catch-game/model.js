// catch-game/model.js - The catch game as Scratch would run it: a forever loop about 30 times a second, an apple that
// falls by a fixed amount each time round, a touch test, and a score that only changes when a block changes it.

(() => {
  const RATE = 30, TOP = 170, FLOOR = -170, BOWL_Y = -140, EDGE = 220, HALF = 40;
  const start = (score = 0) => ({ bowl: 0, apple: { x: 0, y: TOP }, score, last: "" });
  const move = (game, by) => ({ ...game, bowl: Math.max(-EDGE, Math.min(EDGE, game.bowl + by)) });
  const touching = (game) => Math.abs(game.apple.x - game.bowl) <= HALF && Math.abs(game.apple.y - BOWL_Y) <= 20;
  // The green flag keeps the old score unless a block sets it to 0
  const flag = (game, setsZero) => start(setsZero ? 0 : game.score);
  // One pass of the apple's loop. rules: fall, check (the touch block), keep ("change" or "set"), miss (a miss costs 1)
  function tick(game, rules, random = Math.random) {
    let { apple, score } = game, last = "";
    apple = { x: apple.x, y: apple.y - rules.fall };
    const again = () => ({ x: Math.round((random() * 2 - 1) * 180), y: TOP });
    if (rules.check && touching({ ...game, apple })) {
      score = rules.keep === "set" ? 1 : score + 1;
      last = "caught";
      apple = again();
    } else if (apple.y < FLOOR) {
      if (rules.miss) score -= 1;
      last = "missed";
      apple = again();
    }
    return { ...game, apple, score, last };
  }
  globalThis.CatchModel = { RATE, TOP, FLOOR, BOWL_Y, EDGE, HALF, start, move, touching, flag, tick };
})();
