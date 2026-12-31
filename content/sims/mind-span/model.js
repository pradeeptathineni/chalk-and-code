// mind-span/model.js - The digits for "Hold it in mind", the rule for the span test, and the scoring. No page code here.
// Span test: one digit a second, press them back in order. A right answer adds a digit; the second miss at a length ends the test.

(() => {
  const START = 3, LONGEST = 12, TWELVE = 12;
  // Four-digit numbers most learners already carry: counting patterns, round years, and two dates from US history
  const KNOWN = ["1234", "2468", "1357", "9876", "5555", "1010", "2000", "1776", "1492", "2020", "4321", "1111"];

  const rng = (seed) => { let s = (Math.imul(seed | 0, 2654435761) >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
  // True when the last three digits make something easy to hold as one piece: a repeat, a run up or down, or a there-and-back
  const easy = (d) => {
    const n = d.length; if (n < 2) return false;
    if (d[n - 1] === d[n - 2]) return true;
    if (n < 3) return false;
    const a = d[n - 3], b = d[n - 2], c = d[n - 1];
    return a === c || (b - a === c - b && Math.abs(b - a) <= 2);
  };
  // n digits with no pattern to lean on, the same for the same seed
  function digits(seed, n) {
    const next = rng(seed), out = [];
    // a group of three that has already appeared would be a pattern too, so the digit that completes one is drawn again
    const again = () => out.length > 3 && out.slice(0, -1).join("").includes(out.slice(-3).join(""));
    while (out.length < n) { out.push(Math.floor(next() * 10)); if (easy(out) || again()) out.pop(); }
    return out.join("");
  }
  // Three numbers from KNOWN, twelve digits in all
  function known(seed) {
    const next = rng(seed), pool = [...KNOWN], out = [];
    while (out.length < 3) out.push(pool.splice(Math.floor(next() * pool.length), 1)[0]);
    return out;
  }
  const start = () => ({ len: START, misses: 0, best: 0, done: false, tries: 0 });
  function step(state, right) {
    if (state.done) return state;
    const s = { ...state, tries: state.tries + 1 };
    if (right) { s.best = s.len; s.misses = 0; if (s.len >= LONGEST) s.done = true; else s.len += 1; }
    else { s.misses += 1; if (s.misses >= 2) s.done = true; }
    return s;
  }
  // How many digits are right and in the right place
  const score = (shown, pressed) => [...shown].filter((d, i) => pressed[i] === d).length;
  const marks = (shown, pressed) => [...shown].map((d, i) => pressed[i] === d);
  function spanSays(best) {
    if (best === 0) return "Three digits slipped this time. A slip of attention does that. Try again.";
    if (best <= 4) return `You held ${best} in a row. That is a usual result for a first go, a tired day, or a noisy room. Adults mostly land between 5 and 9.`;
    if (best <= 9) return `You held ${best} in a row. Most adults land between 5 and 9, and children somewhat lower.`;
    return `You held ${best} in a row, which is more than most people do. Did you group the digits? That is the subject of the next two tests.`;
  }
  function twelveSays(plain, grouped) {
    if (plain === null || grouped === null) return "Do both twelve-digit tests to compare them.";
    if (grouped > plain) return `No pattern: ${plain} of 12. Numbers you know: ${grouped} of 12. ${grouped >= 9 ? "Both tests had twelve digits. The second time you held three things in place of twelve." : "More the second time, with the same count of digits. Each number you knew was one thing to hold, not four."}`;
    if (grouped === plain) return `Both came to ${plain} of 12. ${plain === TWELVE ? "Say how you held the first twelve: most people who manage it have grouped them." : "Try each once more: one round is a small sample."}`;
    return `No pattern: ${plain} of 12. Numbers you know: ${grouped} of 12. That is the unusual way round. Try each once more: one round is a small sample.`;
  }
  const MOST = 12;
  const line = (n, what, got) => `Round ${n}: ${what === "span" ? `span of ${got} digits` : what === "plain" ? `twelve with no pattern, ${got} of 12 in place` : `twelve as numbers you know, ${got} of 12 in place`}.`;
  // Kept text comes back from the page untrusted: only lines of exactly our own shape are taken
  const cleanLog = (text) => String(text || "").split("\n").map((l) => l.trim()).filter((l) => /^Round \d{1,3}: (span of \d{1,2} digits|twelve with no pattern, \d{1,2} of 12 in place|twelve as numbers you know, \d{1,2} of 12 in place)\.$/.test(l)).slice(-MOST);

  globalThis.SpanModel = { START, LONGEST, TWELVE, KNOWN, MOST, digits, known, start, step, score, marks, easy, spanSays, twelveSays, line, cleanLog };
})();
