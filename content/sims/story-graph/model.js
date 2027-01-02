// story-graph/model.js - Stories as points on a graph, and the height of each at any moment.
// No drawing in here, so every number can be tested in Node (tools/tests/story-graph-model.test.mjs).

function storyGraphModel() {
  // Points are [time, amount], both from 0 to 12 across and 0 to 10 up
  const STORIES = [
    { key: "bath", name: "Bath", up: "water in the bath", points: [[0, 0], [3, 8], [9, 8], [12, 0]], parts: ["The tap is running. The water rises.", "The tap is off and someone soaks. The water stays level.", "The plug is out. The water falls."] },
    { key: "walk", name: "Walk", up: "distance from home", points: [[0, 0], [4, 8], [7, 8], [12, 0]], parts: ["Walking away from home.", "Stopped. Still the same distance from home.", "Coming back, more slowly than going out."] },
    { key: "phone", name: "Phone battery", up: "charge in the battery", points: [[0, 9], [6, 6], [8, 1], [12, 10]], parts: ["Light use. The charge falls slowly.", "Playing a game. The charge falls fast.", "Plugged in. The charge rises."] },
  ];
  const STEPS = { rises: 3, flat: 0, falls: -3 };
  // A graph of three equal parts, starting in the middle so that two rises or two falls stay on the page
  function own(choices) {
    const points = [[0, 4]];
    choices.forEach((c, i) => points.push([(i + 1) * 4, Math.max(0, Math.min(10, points[i][1] + STEPS[c]))]));
    const told = { rises: "It grows.", flat: "It stays the same.", falls: "It shrinks." };
    // A part already at the bottom can't fall, and one at the top can't rise
    const parts = choices.map((c, i) => (points[i + 1][1] === points[i][1] ? told.flat : told[c]));
    return { key: "own", name: "Make your own", up: "your amount", points, parts };
  }
  function partAt(points, t) {
    let i = 0;
    while (i < points.length - 2 && t > points[i + 1][0]) i++;
    return i;
  }
  function height(points, t) {
    const i = partAt(points, t);
    const [t0, a0] = points[i];
    const [t1, a1] = points[i + 1];
    return a0 + ((a1 - a0) * (t - t0)) / (t1 - t0);
  }
  return { STORIES, own, partAt, height };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.StoryGraph = storyGraphModel();
