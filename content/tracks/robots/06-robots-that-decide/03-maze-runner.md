---
id: robots.decide.maze-runner
title: "A maze runner"
summary: "Combine sensing and decisions into a rule that finds the way through a maze."
level: 3
tags: [robots, python, decisions]
track: robots
unit: decide
prerequisites: [robots.decide.if-and-else, robots.sensing-the-world.follow-the-light, robots.sensing-the-world.stop-before-the-wall, robots.driving.turning-and-squares]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 60
---

> **After this lesson you can:**
> - describe a maze strategy in plain steps
> - turn it into a loop with decisions
> - test, find where it fails and improve it

## From earlier lessons

- From [If, elif and else](./01-if-and-else.md), unit 6: in one chain, only the first true branch runs.
- From [Follow the light](../04-sensing-the-world/03-follow-the-light.md), unit 4: sense, decide, move a little, and sense again.
- From [Stop before the wall](../04-sensing-the-world/02-stop-before-the-wall.md), unit 4: the robot reads its front sensor to tell that a wall is near.
- From [Turning, and drawing a square](../02-driving/02-turning-and-squares.md), unit 2: the second number in a turn is seconds.

In "sense, decide, move a little", when does the robot sense again?

<details><summary>Answer</summary>

One pass of the loop, with its move.

</details>

## Start here

First, one from daily life. In a hallway there is a wall right in front of you and an open doorway to your left. Which way do you go?

<details><summary>Answer</summary>

Left, where there is room. You already know this one.

</details>

Draw a maze with right-angle turns on squared paper and hide it from a friend. They move a counter through it, and they can only ask "what is in front of me, to my left and to my right?" What rule would you give them?

## The common wrong idea

"If it solves this maze, it solves mazes." It feels right because reaching the flag looks like proof. But this rule only looks left and right when the way ahead is blocked. It drives straight past a side opening, so a flag down that path is missed.

## The idea

One rule for a corridor maze:

```text
repeat:
    if the way ahead is clear, drive a little
    else look left, look right
         turn to the side with more room
```

In code, "looking" means turning and reading the front sensor:

```python
while timeRemaining(90):
    if getObstacle("center") < 4500:
        forward(0.8, 0.1)
    else:
        turnLeft(0.5, 0.6)
        leftSide = getObstacle("center")
        turnRight(0.5, 1.2)
        rightSide = getObstacle("center")
        if leftSide < rightSide:
            turnLeft(0.5, 1.2)
stop()
```

A **smaller** reading means more room. After the second look the robot is facing right. It turns back around to the left only if the left had more room.

The yard stops the run when the robot reaches the green flag. A real robot does not know it has arrived: the program stops after 90 seconds, or you stop it.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=maze)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=maze)

Press **Run** and watch it reach the flag.

Try this:
1. Predict each turn before the robot makes it.
2. Change 4500 to 2000, then to 6500. Where does each version go wrong?
3. Tick **Real-robot wobble** and run it five times. How often does it reach the flag?

## Worked example

Follow the first decision in the yard.

1. The robot starts facing up. It drives while the center reading is under 4500.
2. Near the top wall the reading reaches 4500, which in the yard is about 21 cm from the wall.
3. It turns left 90 degrees ($0.5 \times 300 \times 0.6 = 90$) and reads the outer wall nearby: a big number.
4. It turns right 180 degrees and reads down the corridor: 0, nothing within range.
5. `leftSide < rightSide` is false, so it stays facing right and drives on.

**With a real robot:** build walls from books or boxes, make the corridors wide, measure your own turn times and threshold, and keep your hand near.

## Your turn (faded example)

The robot has looked both ways: `leftSide = 0` and `rightSide = 3900`.

```text
more room is on the ____
is leftSide < rightSide?  ____
so the robot runs ____
```

<details><summary>Answer</summary>

The left. Yes, 0 is less than 3900. It runs `turnLeft(0.5, 1.2)`, a half turn from facing right to facing left.

</details>

## Say why

Why can a rule that solves one maze fail in another? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It decides only from what it senses.
- Where the answer depends on something it never looks at, it goes wrong.

</details>

## Practice

1. What reading means nothing is seen ahead?

<details><summary>Answer</summary>

0\.

</details>

2. How many degrees is `turnRight(0.5, 1.2)` in the yard?

<details><summary>Answer</summary>

$0.5 \times 300 \times 1.2 = 180$ degrees.

</details>

3. The robot meets a dead end, with walls ahead, left and right. What does the program do, and how could you save it some turning?

<details><summary>Answer</summary>

It turns to one side, finds that wall still close and looks again. One of those looks points back the way it came, which is open, so it leaves. To save turns, add a case: if both readings are over 4500, turn one more quarter right to face back the way it came.

</details>

4. Give the robot a rule that keeps a wall on its right. Describe it in steps before coding.

<details><summary>Answer</summary>

One version: if there is room on the right, turn right and drive forward a little. Else if there is room ahead, drive forward. Else turn left. Turning right costs a turn and a read, so check the right with `turnRight`, read, and turn back if it is blocked. This can loop around an island wall that does not touch the outer wall.

</details>

## Check yourself

1. Which reading is better for choosing a way, big or small?
2. Why can a working program fail in a new maze?
3. How does the yard robot know it has finished?

<details><summary>Answer</summary>

1. Small, because it means more room.
2. The rule was only shown to work on the layouts you tried.
3. It doesn't. The yard notices and stops the run.

</details>

## Try it outside the lesson

**One thing to do today:** walk from one room to another and say what you check before each turn.

**Worth keeping:** a rule that passed one maze has been tested on one maze.

## Where this goes next

- The maze runner found a way. The next lesson, [The shortest way](./04-the-shortest-way.md), gives the robot a map and finds the best one.
- [Measure](../07-measure/index.md): the maze runner trusted every reading. After that you find out how far a reading can be trusted.
- [The invisible world](../../invisible-world/index.md) shows how sensors like these work, and [Logic and circuits](../../logic-and-circuits/index.md) shows how a machine decides underneath.

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
