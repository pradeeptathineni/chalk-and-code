---
id: coding.telling-a-computer.instructions-in-order
title: "Telling a computer: instructions in order"
summary: "Put commands in order and trace where a pretend robot goes."
level: 0
tags: ["coding", "algorithms", "debugging"]
track: "coding"
unit: "telling-a-computer"
prerequisites: []
sims: ["card-robot"]
sources: []
audience: ["grades K–3"]
defaultView: "learn"
estimatedMinutes: 30
predict:
  - id: "swap"
    prompt: "From (1, 1) facing north, predict where FORWARD, RIGHT, FORWARD ends."
misconceptionFeedback:
  - id: "order"
    prompt: "Does the order of the same cards matter?"
    feedback: "Yes. Turning changes the direction of the next move. Trace both orders from the same start."
hints:
  - id: "trace"
    text: "Mark the robot's square and draw the direction it faces after each card."
practice:
  - id: "swap"
    prompt: "Start at (1, 1) facing north. Trace RIGHT, FORWARD, FORWARD. Where do you finish?"
    answer: "RIGHT points east. The moves reach (2, 1) and (3, 1), facing east."
  - id: "turn"
    prompt: "Start at (2, 2) facing south. Give one card that leaves the robot at (2, 2) facing west."
    answer: "Use RIGHT. A clockwise quarter turn takes south to west without moving."
selfCheck:
  - id: "turn"
    prompt: "Does RIGHT move the robot into a new square?"
    answer: "No. It stays in the same square and makes one quarter turn clockwise, to the robot's own right."
  - id: "sequence"
    prompt: "Why write the cards in order?"
    answer: "The robot follows one card at a time. A turn changes the direction of later moves."
  - id: "trace-result"
    prompt: "From (1, 1) facing north, where does FORWARD, RIGHT, FORWARD end?"
    answer: "At (2, 2) facing east. The first move goes north and the last goes east."
notebookPrompts:
  - id: "trace"
    prompt: "Draw the square and direction after each card in the worked example."
---

> **After this lesson you can:**
> - put commands in an order that reaches a square
> - trace a move and a turn one card at a time

## Start here

To make toast, you put the bread in, press the lever, then spread the butter. What goes wrong if you butter it first? You already know this one: the order of steps matters.

Now try it on paper.

Draw a grid with four columns and four rows. Number columns from 0 at the left and rows from 0 at the bottom. Draw an arrow on a counter. Put it at column 1, row 1, with the arrow pointing north, which is up the page. Give someone these cards in order.

1. FORWARD
2. RIGHT
3. FORWARD

Where will the counter finish? Point to the square before you move it.

## The common wrong idea

A right turn can feel like a step to the right. Here RIGHT turns the counter in place. The next FORWARD card moves it one square in the direction it now faces.

## The idea

An **instruction** tells the robot one action to take. A **sequence** puts instructions in the order the robot follows them.

Number columns 0 to 3 from left to right and rows 0 to 3 from bottom to top. A position is (column, row). North is up the page and east is right.

| Card | Action |
|---|---|
| FORWARD | Move one square in the direction you face. |
| RIGHT | Turn one quarter turn clockwise in the same square. |
| LEFT | Turn one quarter turn counterclockwise in the same square. |

Start with the square and the direction. Both can change as you follow the cards.

A list of steps, in order, that solves a problem is called an **algorithm**.

## Play with it

[![Card robot simulation, instructions in order](../../../sims/card-robot/preview.png)](../../../sims/card-robot/index.html?mode=order)

Open the sim: [Card robot](../../../sims/card-robot/index.html?mode=order)

Try this:
1. Tap the square where you think FORWARD, RIGHT, FORWARD ends. Press **Step** three times and read the trace table under the board.
2. Select the RIGHT card and press **Move earlier**, so the cards read RIGHT, FORWARD, FORWARD. Tap your new guess, then step again.
3. Compare the two final squares. Say which card first changes the direction.

No screen? Use a counter with a drawn arrow on a paper grid, and make one card for each command in the table. Follow the same three steps, and cross out the old arrow after each card.

## Worked example

To **trace** cards means to follow them one at a time and note where the robot is after each one.

Start at (1, 1) facing north. Follow FORWARD, RIGHT, FORWARD.

| Card just used | Position | Facing |
|---|---|---|
| Start | (1, 1) | north |
| FORWARD | (1, 2) | north |
| RIGHT | (1, 2) | east |
| FORWARD | (2, 2) | east |

The first move changes the row. The turn leaves the position alone. The last move changes the column because the robot now faces east.

## Your turn (faded example)

Start at (0, 0) facing east. Follow FORWARD, LEFT, FORWARD.

1. The first move reaches (1, 0) facing east.
2. After LEFT, the position is ___ and the direction is ___.
3. After the last FORWARD, the position is ___.

<details><summary>Answer</summary>

The turn keeps the robot at (1, 0) and points it north. The last move reaches (1, 1).

</details>

## Say why

Why can swapping FORWARD and RIGHT make the robot end on a different square? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each card acts from the square and direction the card before it left.
- If the robot turns first, the move goes the new way.

</details>

## Practice

1. Start at (1, 1) facing north. Trace RIGHT, FORWARD, FORWARD. Where do you finish?

<details><summary>Answer</summary>

RIGHT points east without moving. The two moves reach (2, 1) and (3, 1). You finish facing east.

</details>

2. Start at (2, 2) facing south. Give one card that leaves the robot at (2, 2) facing west.

<details><summary>Answer</summary>

Use RIGHT. A clockwise quarter turn takes south to west. The robot stays at (2, 2).

</details>

## Check yourself

1. Does RIGHT move the robot into a new square?
2. Why write the cards in order?
3. From (1, 1) facing north, where does FORWARD, RIGHT, FORWARD end?

<details><summary>Answer</summary>

1. No. It stays in the same square and makes one quarter turn clockwise, to the robot's own right.
2. The robot follows one card at a time. A turn changes the direction of later moves.

3. At (2, 2) facing east. The first move goes north and the last goes east.

</details>

## Try it outside the lesson

Today, tell someone the steps for a small job, one at a time, and have them do only what you say.

**Worth keeping:** a computer follows the steps in the order they are given.

## Where this goes next

[Acting out a program and debugging](./02-acting-and-debugging.md) shows how to find the first step that goes wrong.

## Sources and credits

The grid and examples are original lesson activities. See [Credits](../../../credits.md) for the course licence and tools.
