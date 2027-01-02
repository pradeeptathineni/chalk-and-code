---
id: coding.telling-a-computer.arrow-card-routes
title: "Arrow-card routes"
summary: "Plan a route around a blocked square, test it, and explain a change."
level: 1
tags: ["coding", "algorithms", "debugging"]
track: "coding"
unit: "telling-a-computer"
prerequisites: [coding.telling-a-computer.instructions-in-order, coding.telling-a-computer.acting-and-debugging]
sims: ["card-robot"]
sources:
  - { title: "Blockly", url: "https://developers.google.com/blockly", license: "Apache-2.0", use: reference }
audience: ["grades K–3"]
defaultView: "learn"
estimatedMinutes: 35
predict:
  - id: "route"
    prompt: "From (0, 1) facing north, can FORWARD, RIGHT, FORWARD, FORWARD reach (2, 2) without entering (1, 1)?"
misconceptionFeedback:
  - id: "blocked"
    prompt: "Is it enough to check only the final square?"
    feedback: "Check every move. A route fails if it enters a blocked square even when its last square is clear."
hints:
  - id: "detour"
    text: "Mark the blocked square first. Look for a clear row or column leading toward the goal."
practice:
  - id: "detour"
    prompt: "Start at (0, 0) facing east. Block (1, 0). Give a route to (1, 1)."
    answer: "LEFT, FORWARD, RIGHT, FORWARD goes north to (0, 1), then east to (1, 1)."
  - id: "blocked"
    prompt: "On the opening board, a partner writes RIGHT, FORWARD, FORWARD, LEFT, FORWARD. Which move breaks the rule?"
    answer: "RIGHT faces east at (0, 1). The first FORWARD tries to enter the blocked square (1, 1). Stop there."
  - id: "new-goal"
    prompt: "Make a new goal on the board. Exchange cards with a partner and ask them to trace your route."
    answer: "Answers vary. Check the starting direction, every entered square, and the final position against the goal."
selfCheck:
  - id: "blocked"
    prompt: "When must you reject a route with a blocked square?"
    answer: "Reject it if any forward move enters the blocked square."
  - id: "test"
    prompt: "How can a partner check your cards?"
    answer: "Start at the marked square and direction, follow each card, and compare the trace with the rules and goal."
  - id: "turn"
    prompt: "What does a turn change?"
    answer: "It changes the direction while the robot stays in the same square."
notebookPrompts:
  - id: "route"
    prompt: "Draw your route and record each square and direction. Mark any card you changed."
---

> **After this lesson you can:**
> - write a card sequence that avoids a blocked square
> - test every move and explain a correction

## From earlier lessons

- From [Telling a computer: instructions in order](./01-instructions-in-order.md), unit 1: a computer follows the steps in the order they are given.
- From [Acting out a program and debugging](./02-acting-and-debugging.md), unit 1: look for the first step that differs from the plan.

A route goes wrong at card 3 of 8. Which card do you look at first?

<details><summary>Answer</summary>

Card 3.

</details>

## Start here

A chair stands between you and the door. Do you walk through it or around it? You already know this one: a route has to reach the place and miss what is in the way.

Now plan one on a grid.

On a four by four grid, start at (0, 1) facing north. The square (1, 1) is blocked. Your goal is (2, 2). Which way could the robot go?

## The common wrong idea

"If the robot ends on the goal, the route is right."

It feels right because the goal is what you were asked to reach. On the board below, RIGHT, FORWARD, FORWARD, LEFT, FORWARD ends on (2, 2). Its first FORWARD drives into the blocked square (1, 1), so the route fails.

## The idea

A **program** is the sequence of instructions you give the robot. Here the cards are FORWARD, RIGHT, and LEFT. FORWARD moves one square in the direction the robot faces. RIGHT and LEFT turn it one quarter turn in place.

Number columns 0 to 3 from left to right and rows 0 to 3 from bottom to top. The position (2, 2) is column 2, row 2. A move must stay on the grid and avoid blocked squares.

## Play with it

[![Card robot simulation, a route around a blocked square](../../../sims/card-robot/preview.png)](../../../sims/card-robot/index.html?mode=route)

Open the sim: [Card robot](../../../sims/card-robot/index.html?mode=route)

The board below is the one in the sim. S is the start, X is blocked, and G is the goal.

```text
row 3   .  .  .  .
row 2   .  .  G  .
row 1   S  X  .  .
row 0   .  .  .  .
        0  1  2  3  column
```

Try this:
1. The cards read FORWARD, RIGHT, FORWARD, FORWARD. Tap the square where you think they end, then step and name every square the robot enters.
2. Select RIGHT and press **Move earlier** until it is the first card. Press **Run**. At which card does the run stop, and why?
3. Press **New board**. Plan a route on paper first, then lay out the cards and test it. If the board says a shorter route exists, find it.

No screen? Draw the board, use a counter and cards with a partner, and stop the moment a move would enter X.

## Worked example

Start at (0, 1) facing north. Avoid (1, 1) and reach (2, 2).

| Card just used | Position | Facing |
|---|---|---|
| Start | (0, 1) | north |
| FORWARD | (0, 2) | north |
| RIGHT | (0, 2) | east |
| FORWARD | (1, 2) | east |
| FORWARD | (2, 2) | east |

The move north reaches row 2 before the robot turns east. Neither eastward move enters the blocked square.

If a turn comes too early, the next FORWARD can try to enter a blocked square. Stop at the first move that breaks the rule, fix it, and test the full route again.

## Your turn (faded example)

Start at (3, 0) facing west. Block (2, 0). Reach (2, 1).

1. RIGHT turns the robot to face ___.
2. FORWARD reaches ___.
3. Add two cards to reach (2, 1). Trace them before moving the counter.

<details><summary>Answer</summary>

RIGHT faces north. FORWARD reaches (3, 1). LEFT faces west and FORWARD reaches (2, 1). The route avoids (2, 0).

</details>

## Say why

Why can a route that ends on the goal still be wrong? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The end square says nothing about the moves before it.
- A move may have broken a rule on the way.

</details>

## Practice

1. Start at (0, 0) facing east. Block (1, 0). Give a route to (1, 1).

<details><summary>Answer</summary>

LEFT, FORWARD, RIGHT, FORWARD goes north to (0, 1), then east to (1, 1).

</details>

2. On the opening board, a partner writes RIGHT, FORWARD, FORWARD, LEFT, FORWARD. Which move breaks the rule?

<details><summary>Answer</summary>

RIGHT faces east at (0, 1). The first FORWARD tries to enter the blocked square (1, 1). Stop the run at that move.

</details>

3. Make a new goal on the board. Exchange cards with a partner and ask them to trace your route.

<details><summary>Answer</summary>

Answers vary. Check the starting direction, each entered square, and the final position against the goal. A route is valid if it stays on the board and avoids X.

</details>

## Check yourself

1. When must you reject a route with a blocked square?
2. How can a partner check your cards?
3. What does a turn change?

<details><summary>Answer</summary>

1. Reject the route if any forward move enters the blocked square.
2. Start at the marked square and direction, follow each card, and compare the trace with the rules and goal.

3. It changes the direction while the robot stays in the same square.

</details>

## Try it outside the lesson

Today, plan a route across a room that goes around one object, and walk it one step at a time.

**Worth keeping:** a route is right only when every move follows the rules.

## Where this goes next

[Loops and patterns](../index.md) is the next coding unit. Look for routes with repeated cards and ask how you could say the repeated part once.

## Sources and credits

The board and routes are original lesson activities. [Credits](../../../credits.md) lists Blockly and the course licence.
