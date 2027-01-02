// knights/model.js - Knights always tell the truth and knaves always lie. A case says who is which; it fits when every
// speaker's sentence is true exactly when that speaker is a knight.

(() => {
  const NAMES = ["Ann", "Ben", "Cal"];
  const count = (kinds) => kinds.filter(Boolean).length;
  // "needs" is how many people the sentence talks about
  const CLAIMS = [
    { id: "me-knight", words: "I am a knight", needs: 1, true: (k, i) => k[i] },
    { id: "me-knave", words: "I am a knave", needs: 1, true: (k, i) => !k[i] },
    { id: "ann-knight", words: "Ann is a knight", needs: 1, true: (k) => k[0] },
    { id: "ann-knave", words: "Ann is a knave", needs: 1, true: (k) => !k[0] },
    { id: "ben-knight", words: "Ben is a knight", needs: 2, true: (k) => k[1] },
    { id: "ben-knave", words: "Ben is a knave", needs: 2, true: (k) => !k[1] },
    { id: "all-knights", words: "We are all knights", needs: 1, true: (k) => count(k) === k.length },
    { id: "all-knaves", words: "We are all knaves", needs: 1, true: (k) => count(k) === 0 },
    { id: "some-knave", words: "At least one of us is a knave", needs: 1, true: (k) => count(k) < k.length },
    { id: "one-knight", words: "Exactly one of us is a knight", needs: 1, true: (k) => count(k) === 1 },
  ];
  const claim = (id) => CLAIMS.find((c) => c.id === id);
  // Case n of 2^people, in truth table order with Ann leftmost: true is a knight
  const caseAt = (people, n) => Array.from({ length: people }, (_, i) => Boolean((n >> (people - 1 - i)) & 1));
  // For each speaker, whether their kind matches what they said
  const checks = (says, kinds) => says.map((id, i) => claim(id).true(kinds, i) === kinds[i]);
  const fits = (says, kinds) => checks(says, kinds).every(Boolean);
  const solutions = (says) => Array.from({ length: 2 ** says.length }, (_, n) => n).filter((n) => fits(says, caseAt(says.length, n)));
  globalThis.KnightsModel = { NAMES, CLAIMS, claim, caseAt, checks, fits, solutions };
})();
