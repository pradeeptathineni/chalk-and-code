// How long to guess it? The number of possible passphrases, and the time to try half of them. No drawing in here.
//
// It only holds for words picked by chance. A phrase a person chose, or a password already on a list, falls far
// sooner than this count says. The guessing speeds are round figures for scale, not measurements of any one machine.

(() => {
  const LISTS = [
    { words: 36, name: "36 words (two rolls)" },
    { words: 1296, name: "1,296 words (four dice)" },
    { words: 7776, name: "7,776 words (five dice)" },
  ];
  const SPEEDS = [
    { id: "site", name: "Guessing at the sign-in page", each: "100 an hour", rate: 100 / 3600 },
    { id: "slow", name: "Stolen store, slow hash", each: "10 thousand a second", rate: 1e4 },
    { id: "fast", name: "Stolen store, fast hash", each: "10 billion a second", rate: 1e10 },
  ];
  const choices = (list, count) => list ** count;
  // On average the guesser finds it half way through
  const seconds = (list, count, rate) => choices(list, count) / 2 / rate;
  const YEAR = 31_557_600;
  function words(s) {
    if (s < 1) return "under a second";
    for (const [size, one, many] of [[60, "second", "seconds"], [60, "minute", "minutes"], [24, "hour", "hours"], [365.25, "day", "days"]]) {
      if (s < size) return `${Math.round(s)} ${Math.round(s) === 1 ? one : many}`;
      s /= size;
    }
    if (s < 1e6) return `${Math.round(s).toLocaleString("en-US")} ${Math.round(s) === 1 ? "year" : "years"}`;
    if (s < 1e9) return `${Math.round(s / 1e6)} million years`;
    if (s < 1.4e10) return `${Math.round(s / 1e9)} billion years`;
    return "longer than the universe has existed";
  }
  globalThis.GuessModel = { LISTS, SPEEDS, YEAR, choices, seconds, words };
})();
