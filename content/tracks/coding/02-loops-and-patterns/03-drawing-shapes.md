---
id: coding.loops-and-patterns.drawing-shapes
title: "Drawing shapes with loops"
summary: "Draw a square with a repeated move and turn, then check the final position and direction."
level: 1
tags: [coding, loops, drawing]
track: coding
unit: loops-and-patterns
prerequisites: [coding.loops-and-patterns.spotting-patterns, coding.loops-and-patterns.repeat-blocks, math.geometry.angles, math.graphs-and-functions.the-coordinate-plane]
sims: [card-robot]
sources:
  - { title: "Scratch, repeat block", url: "https://scratch.mit.edu/help/studio/tips/blocks/repeat/", license: "free to use; see its terms", use: reference }
  - { title: "Scratch VM, pen extension", url: "https://github.com/scratchfoundation/scratch-vm/blob/develop/src/extensions/scratch3_pen/index.js", license: "BSD-3-Clause", use: reference }
  - { title: "Blockly, loop blocks", url: "https://github.com/RaspberryPiFoundation/blockly/blob/master/blocks/loops.ts", license: "Apache-2.0", use: reference }
audience: ["grades 2–5"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - draw a square using four passes of a move and a quarter turn
> - record the corner and direction after each pass
> - explain what changes when a loop runs one pass too few or too many

## From earlier lessons

- From [Spotting the repeating pattern](./02-spotting-patterns.md), unit 2: check a repeat by writing it all out again.
- From [Repeat blocks](./01-repeat-blocks.md), unit 2: what is inside the repeat happens on every pass.
- From [Angles](../../math/07-geometry/03-angles.md), unit 9 of Math: an angle measures the turn, and a full turn is 360 degrees.
- From [The coordinate plane](../../math/08-graphs-and-functions/01-the-coordinate-plane.md), unit 8 of Math: a point is named across first, then up.

How many degrees is a quarter of a full turn?

<details><summary>Answer</summary>

90 degrees.

</details>

## Start here

How many sides does a square window have, and how many corners? You already know this one: four of each.

Now draw one.

Draw a square on paper. Put your pencil on its top left corner and picture an arrow on it pointing right. Trace one side, then turn the arrow at the corner to face along the next side. Do that four times. Does the arrow finish pointing the way it started?

## The common wrong idea

"`turn right` always points the pencil at the right side of the page."

It feels right because of the word "right". A turn is measured from the way you already face. Face east and turn right 90 degrees: you face south. Turn right 90 again: you face west, which is the left of the page.

## The idea

A drawing instruction can move a pencil while a turn changes its direction in place. Put both inside a repeat block. For a square, each side has the same length and each turn is a quarter turn, or 90 degrees.

```text
repeat 4 times:
    move 40
    turn right 90 degrees
```

Start facing east. On a grid with north up, a right turn from east points south. Four quarter turns add up to 360 degrees, one full turn. The move draws a side; the turn draws no side.

Any shape with equal sides and equal corners, whose sides don't cross, works the same way: the turns share one full turn, so each turn is 360 divided by the number of sides. An **equilateral** triangle is one with three equal sides.

In `(20, -40)`, the first number says how far right and the second how far up. A minus sign means the other way, so `-40` as the second number means 40 below the starting line at 0.

## Play with it

[![Card robot simulation, draw with a move and a turn](../../../sims/card-robot/preview.png)](../../../sims/card-robot/index.html?mode=draw)

Open the sim: [Card robot](../../../sims/card-robot/index.html?mode=draw)

The sim opens with the square from the idea above: four passes of MOVE 40 and TURN RIGHT 90, starting at (-40, 40) facing east.

Try this:
1. Step through all four passes. Which cards add a line to the drawing, and which only change the Facing column?
2. Set the passes to 3 and run it, then to 5. Read what the board says each time.
3. Set the passes to 6 and the move to 20. Find the turn that closes a six-sided shape with the pen facing the way it started.

With paper: mark a starting corner with an arrow on grid paper. Draw one side four squares long, turn right, and mark the new direction. Repeat until you have drawn four sides.

Scratch is a free site where you snap blocks together to make a character move. Unit 3 starts it properly, so skip this part if you would rather wait. In Scratch, add the Pen extension. Put pen up, move the sprite (the character or picture your blocks control) to a starting point with room to draw, point it right, and put pen down. Place move 40 steps and turn clockwise 90 degrees inside repeat 4, and put pen up after the loop.

## Worked example

Start at (-40, 40) facing east. The two numbers that name a place are called coordinates. The first is x, which grows to the right. The second is y, which grows upward. Each move is 40 units.

| Point | Position | Facing |
|---|---|---|
| Start | (-40, 40) | east |
| Pass 1 | (0, 40) | south |
| Pass 2 | (0, 0) | west |
| Pass 3 | (-40, 0) | north |
| Pass 4 | (-40, 40) | east |

On pass 1 the move changes x by 40. The turn then points down. Pass 2 changes y by -40. Pass 3 changes x by -40. Pass 4 changes y by 40, returning to the start. The final turn points east again.

If the loop stops after three passes, the left side is missing. A fifth pass draws over the first side and turns south. The outline may look closed, but the trace has an extra move and the direction has changed.

## Your turn (faded example)

Start at (0, 0) facing east. Repeat move 20 and turn right 90 four times.

1. After pass 1, the position is (20, 0), facing south.
2. After pass 2, the position is ___, facing ___.
3. After pass 3, the position is ___, facing ___.
4. After pass 4, where are you facing?

<details><summary>Answer</summary>

Pass 2 reaches (20, -20), facing west. Pass 3 reaches (0, -20), facing north. Pass 4 reaches (0, 0), facing east. Each move follows the direction left by the previous turn.

</details>

## Say why

Why do you turn 360 divided by the number of sides? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Going once round the shape, you end up facing the way you began.
- So all the equal turns together make one full turn.

</details>

## Practice

1. Repeat move 30 and turn right 90 three times from (0, 0) facing east. Where do you finish? Which side is missing?
2. Draw a square with side length 10. How far do you move in total? How many degrees do you turn?
3. Draw a triangle with three equal sides. How many degrees should you turn clockwise after each side to close the shape in three passes? Try the turn on paper before checking.

<details><summary>Answer</summary>

1. The moves reach (30, 0), (30, -30), then (0, -30). You face north. The side from (0, -30) to (0, 0) is missing.
2. Four moves of 10 give 40 units. Four turns of 90 give 360 degrees.
3. Turn right 120 degrees after each move. Three turns total 360 degrees. The turn is the outside angle, while each inside corner of an equilateral triangle is 60 degrees.

</details>

## Check yourself

1. Does turning move the pencil?
2. Why put pen up after the loop?
3. If the square closes, how can you check whether the loop ran five times?

<details><summary>Answer</summary>

1. No. It changes the direction at the same point.
2. Later moves can then take the sprite somewhere else without drawing a line.
3. Count the moves in the trace and check the final direction. Five right turns leave the sprite facing one quarter turn from its start.

</details>

## Try it outside the lesson

A square garden plan needs four equal sides. Sketch it on grid paper with the move-and-turn loop. If each side is 3 grid squares, the boundary is 12 grid squares long. Label the starting corner to check closure.

**Worth keeping:** a turn is measured from the way you already face.

## Where this goes next

[A repeat inside a repeat](./04-a-repeat-inside-a-repeat.md) draws a whole square again and again, turning a little each time.

## Sources and credits

The traces and drawing exercises are original. The linked Scratch and Blockly references describe the blocks and pen behavior. See [Credits](../../../credits.md) for tool licenses.
