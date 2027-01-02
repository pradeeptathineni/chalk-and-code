// Code wheel: a shift code, and how many keys there are. No drawing in here. The notes are made up.

(() => {
  const NOTES = ["MEET AT NOON", "BRING THE MAP", "THE DOG IS IN THE SHED", "LUNCH IS ON ME"];
  const shift = (words, key) => words.replace(/[A-Z]/g, (c) => String.fromCharCode(65 + ((((c.charCodeAt(0) - 65 + key) % 26) + 26) % 26)));
  // Two shifts in a row are one shift
  const both = (a, b) => (a + b) % 26;
  // If each pair of friends needs its own key
  const keys = (friends) => (friends * (friends - 1)) / 2;
  globalThis.WheelModel = { NOTES, shift, both, keys };
})();
