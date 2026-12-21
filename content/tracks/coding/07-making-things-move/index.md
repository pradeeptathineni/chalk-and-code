---
title: "Unit 7: Making things move"
summary: "Draw with p5.js, animate frame by frame, and make a ball fall and bounce."
tags: [coding, javascript, p5js, animation]
---

A film is still pictures shown fast. So is every game. Here you draw one picture with code, redraw it many times a second, and give a ball gravity.

| # | Lesson | Level |
|---|---|---|
| 1 | [Drawing with code](./01-drawing-with-code.md) | 2 |
| 2 | [Animation](./02-animation.md) | 2 |
| 3 | [A bouncing ball](./03-bouncing-ball.md) | 3 |

**Before you start:** open the [p5.js Web Editor](https://editor.p5js.org/) in a browser. You can run sketches without an account.

**A new language:** p5.js is JavaScript, not Python. The ideas are the ones you know. Only the writing changes:

| Python | JavaScript |
|---|---|
| `x = 5` | `let x = 5;` the first time, then `x = 6;` |
| `if x > 0:` and indentation | `if (x > 0) { ... }` |
| `for i in range(5):` | `for (let i = 0; i < 5; i++) { ... }` |
| `def draw():` | `function draw() { ... }` |
| `# note` | `// note` |

**Unit check:** make a scene with a drawn background, one thing that moves and turns back at an edge, and one thing that falls with gravity.

Return to the [Coding track](../index.md).
