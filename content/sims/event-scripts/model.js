// event-scripts/model.js - Which stacks run when something happens: every stack whose top block is that event, together,
// wherever it sits. A stack with no event block on top never runs.

(() => {
  const STACKS = [
    { id: "flag", on: "flag", top: "when green flag clicked", blocks: ["go to x: 0 y: 0", "say Ready"] },
    { id: "jump", on: "space", top: "when space key pressed", blocks: ["change y by 50", "wait 0.3", "change y by -50"] },
    { id: "hi", on: "click", top: "when this sprite clicked", blocks: ["say Hi for 2 seconds"] },
    { id: "sound", on: "space", top: "when space key pressed", blocks: ["play sound Meow"] },
    { id: "loose", on: null, top: "(no event block)", blocks: ["change x by 100"] },
  ];
  const runs = (event, shown) => shown.filter((id) => STACKS.find((s) => s.id === id).on === event);
  globalThis.EventsModel = { STACKS, runs };
})();
