// heft/model.js - Everyday things with their rounded mass or the liquid they hold.
// No drawing in here, so every number can be tested in Node (tools/tests/heft-model.test.mjs).

function heftModel() {
  // Rounded everyday amounts. max and step are the guess slider's
  const KINDS = {
    weights: { unit: "grams", max: 2000, step: 50, things: [["a large apple", 200], ["a full liter bottle", 1000], ["a blown-up beach ball", 100], ["a loaf of bread", 500], ["a bag of flour", 2000]] },
    liquids: { unit: "liters", max: 12, step: 0.25, things: [["a mug", 0.25], ["a large drink bottle", 1], ["a kettle", 1.5], ["a watering can", 8], ["a bucket", 10]] },
  };
  const verdict = (guess, real) => (guess === real ? "the same" : guess > real ? "your guess was more" : "your guess was less");
  return { KINDS, verdict };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.Heft = heftModel();
