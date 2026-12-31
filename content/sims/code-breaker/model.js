// code-breaker/model.js - The rules behind the code breaker: shift codes and swapped-letter codes, counting letters, and how well a guess fits everyday English.
// Every note here is made up. Nothing here can hold a password, a code, or an account number: the learner only presses letters of the notes below.

const CodeModel = (() => {
  const A = 65;
  const LETTERS = Array.from({ length: 26 }, (_, i) => String.fromCharCode(A + i));
  // How often each letter turns up in everyday English, in parts per hundred, A to Z
  const ENGLISH = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4, 6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074];
  // The same list, most common first
  const ORDER = LETTERS.map((letter, i) => ({ letter, share: ENGLISH[i] })).sort((a, b) => b.share - a.share).map((x) => x.letter).join("");

  // ---- Notes for the shift view: the plain words and the key each was locked with
  const NOTES = [
    { key: 7, plain: "MEET ME BEHIND THE GREENHOUSE WHEN THE BELL RINGS. BRING THE GREEN FOLDER AND THE KEY TO THE SHED." },
    { key: 11, plain: "THE CHESS CLUB MEETS EVERY WEDNESDAY AFTER LUNCH. NEW MEMBERS ARE WELCOME, EVEN THE ONES WHO HAVE NEVER PLAYED." },
    { key: 5, plain: "A BANANA AND A SALAD AT ANNAS STALL." },
    { key: 19, plain: "LEAVE THE LETTER UNDER THE THREE STONES NEAR THE CREEK. THE NEXT CLUE IS HIDDEN WHERE THE BEES ARE KEPT." },
    { key: 14, plain: "TOMORROW AT TWO, OUTSIDE THE TOWN HALL. DO NOT TELL OTTO." },
    { key: 3, plain: "WE NEVER SEND THE KEY WITH THE MESSAGE. THE KEY TRAVELS A DIFFERENT WAY, AND THE SENDER CHECKS THAT IT ARRIVED BEFORE THE NEXT LETTER LEAVES." },
  ];
  // ---- Notes for the swapped-letters view. Each gets its own scrambled alphabet from its seed.
  const PUZZLES = [
    { seed: 11, plain: "THE LIBRARY CLOSES AT SIX ON FRIDAYS. I LEFT THE BOOK ABOUT SHIPS ON THE THIRD SHELF, BEHIND THE ATLAS. THERE IS A NOTE INSIDE IT THAT TELLS YOU WHERE TO LOOK NEXT." },
    { seed: 23, plain: "WHEN THE RAIN STOPS, WALK TO THE OLD MILL AND COUNT THE STEPS FROM THE DOOR TO THE WELL. I WILL WAIT THERE UNTIL THE SUN SETS. BRING A LAMP AND A MAP, AND TELL NO ONE WHERE WE ARE." },
    { seed: 37, plain: "A GOOD CODE IS NOT ONE THAT HIDES HOW IT WORKS. IT IS ONE THAT STAYS SHUT EVEN WHEN EVERYONE KNOWS THE METHOD AND ONLY THE KEY IS SECRET. THAT IS THE RULE ALL THE CODE MAKERS FOLLOW TODAY." },
  ];

  const isLetter = (ch) => ch >= "A" && ch <= "Z";
  const at = (ch) => ch.charCodeAt(0) - A;
  // Move every letter along the alphabet by key places; anything else stays as it is
  const shift = (text, key) => [...text].map((ch) => (isLetter(ch) ? LETTERS[(((at(ch) + key) % 26) + 26) % 26] : ch)).join("");
  // How many times each letter A to Z appears
  const counts = (text) => { const out = new Array(26).fill(0); for (const ch of text) if (isLetter(ch)) out[at(ch)]++; return out; };
  const total = (list) => list.reduce((sum, n) => sum + n, 0);
  // The letters of a text, most common first; ties go in alphabet order
  const ranked = (text) => { const c = counts(text); return LETTERS.filter((_, i) => c[i] > 0).sort((a, b) => c[at(b)] - c[at(a)] || at(a) - at(b)); };

  // ---- Breaking a shift code
  // The quick way: say the most common coded letter stands for E, then T, then A, and so on. This is the list of keys that gives, in order.
  function guesses(cipher) {
    const top = at(ranked(cipher)[0]);
    return [...ORDER].map((plain) => (((top - at(plain)) % 26) + 26) % 26);
  }
  // How many of those guesses it takes to land on the real key
  const triesNeeded = (cipher, key) => guesses(cipher).indexOf(key) + 1;
  // The thorough way: for one key, how far the decoded letter counts are from everyday English. Smaller is a better fit.
  function misfit(cipher, key) {
    const c = counts(shift(cipher, -key)), n = total(c) || 1;
    return c.reduce((sum, have, i) => { const want = (ENGLISH[i] / 100) * n; return sum + ((have - want) ** 2) / want; }, 0);
  }
  // The key whose decoding looks most like English
  const bestFit = (cipher) => LETTERS.map((_, key) => key).reduce((best, key) => (misfit(cipher, key) < misfit(cipher, best) ? key : best), 0);

  // ---- A stand-in for a modern cipher: every letter gets its own shift from a key as long as the note, so no letter stands for the same thing twice in a row
  function longKey(text, seed = 5) {
    let state = seed >>> 0;
    return [...text].map((ch) => {
      if (!isLetter(ch)) return ch;
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return LETTERS[(at(ch) + (state >>> 8) % 26) % 26];
    }).join("");
  }

  // ---- Swapped letters: a scrambled alphabet where no letter stands for itself
  function scramble(seed) {
    let state = (seed * 2654435761) >>> 0 || 1;
    const next = (n) => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return (state >>> 8) % n; };
    for (;;) {
      const out = [...LETTERS];
      for (let i = 25; i > 0; i--) { const j = next(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
      if (out.every((letter, i) => letter !== LETTERS[i])) return out.join("");
    }
  }
  // Lock a text with a scrambled alphabet: plain letter i becomes alphabet[i]
  const swap = (text, alphabet) => [...text].map((ch) => (isLetter(ch) ? alphabet[at(ch)] : ch)).join("");
  // A puzzle as the learner meets it: the coded text and, for checking, which plain letter each coded letter hides
  function puzzle(n) {
    const { seed, plain } = PUZZLES[n], alphabet = scramble(seed), cipher = swap(plain, alphabet);
    const answer = {};
    for (const ch of plain) if (isLetter(ch)) answer[alphabet[at(ch)]] = ch;
    return { plain, cipher, alphabet, answer };
  }
  // A guess is { codedLetter: plainLetter }. Put the guessed letters in and leave a dot for the rest.
  const reading = (cipher, guess) => [...cipher].map((ch) => (isLetter(ch) ? guess[ch] || "\u00b7" : ch)).join("");
  // How the guess stands: letters placed, how many of those are right, and whether the whole note is read
  function mark(cipher, answer, guess) {
    const need = Object.keys(answer), placed = need.filter((ch) => guess[ch]);
    const right = placed.filter((ch) => guess[ch] === answer[ch]).length;
    return { need: need.length, placed: placed.length, right, solved: right === need.length };
  }
  // What a code breaker looks for first: words of one letter, the commonest word of three letters, and letters written twice in a row
  function clues(cipher) {
    const words = cipher.split(/[^A-Z]+/).filter(Boolean);
    const ones = [...new Set(words.filter((w) => w.length === 1))].sort();
    const threes = {};
    for (const w of words) if (w.length === 3) threes[w] = (threes[w] || 0) + 1;
    const three = Object.entries(threes).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0] || null;
    const doubles = [...new Set((cipher.match(/([A-Z])\1/g) || []))].sort();
    return { ones, three: three ? { word: three[0], times: three[1] } : null, doubles };
  }
  // The next letter a helper would give away: the commonest coded letter that isn't right yet
  const nextHint = (cipher, answer, guess) => ranked(cipher).find((ch) => guess[ch] !== answer[ch]) || null;

  // 26 x 25 x ... x 1, the number of ways to scramble an alphabet, as a whole number
  const scrambles = () => LETTERS.reduce((product, _, i) => product * BigInt(i + 1), 1n);

  return { LETTERS, ENGLISH, ORDER, NOTES, PUZZLES, shift, counts, total, ranked, guesses, triesNeeded, misfit, bestFit, longKey, scramble, swap, puzzle, reading, mark, clues, nextHint, scrambles };
})();
globalThis.CodeModel = CodeModel;
