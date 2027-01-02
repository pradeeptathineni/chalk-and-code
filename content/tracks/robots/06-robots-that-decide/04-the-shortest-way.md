---
id: robots.decide.the-shortest-way
title: "The shortest way"
summary: "Give the robot a map, number the squares outward from the goal, and walk downhill: the shortest way, or proof that there is none."
level: 3
tags: [robots, decisions, planning, computer-science]
track: robots
unit: decide
prerequisites: [robots.decide.maze-runner]
sims: [grid-path]
sources:
  - { title: "Wikipedia, Breadth-first search", url: "https://en.wikipedia.org/wiki/Breadth-first_search", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Wavefront expansion algorithm", url: "https://en.wikipedia.org/wiki/Wavefront_expansion_algorithm", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - number a map of squares outward from the goal
> - read the shortest way off the numbers, and say how many steps it takes
> - tell from the numbers when no way exists

## From earlier lessons

- From [A maze runner](./03-maze-runner.md), unit 6: a rule that passed one maze has been tested on one maze.

Your maze runner's rule solved one maze. Will it solve every maze?

<details><summary>Answer</summary>

Not necessarily.

</details>

## Start here

First, one from daily life. A table stands between you and a door. Do you walk through the table or around it?

<details><summary>Answer</summary>

Around it. You already know this one. A robot with a map has to do the same.

</details>

Drop a pebble in a pond. The ripple reaches the near bank first and the far bank last. If a log lies in the water, the ripple bends around its ends and still arrives behind it, a little later. The time the ripple takes to reach a spot tells you how far that spot is from the pebble by the shortest way around everything.

A robot with a map can do the same thing with numbers.

## The common wrong idea

"A robot that reaches the goal has found the way." The maze runner in the last lesson reached the flag, and it felt like the job was done. But it found **a** way, and it had no idea whether a way half as long was one corridor over. Reaching the goal and reaching it by the shortest way are different jobs. The first needs only sensors. The second needs a map and a plan made before the first step.

## The idea

Draw the floor as a map of squares. Some squares are walls. The robot moves one square at a time: up, down, left, or right.

Start at the **goal**, not at the robot. Two squares touch when they share a side. Meeting at a corner does not count.

```text
write 0 on the goal
repeat:
    find every open square that has no number and touches a square numbered n
    write n + 1 on each of them
    go on to the next n
stop when a round writes nothing
```

Each round is one ring of the ripple. When it stops, every square's number says how many steps that square is from the goal.

Now the robot reads its own square. If the number is 11, the goal is 11 steps away, and the way there is easy to find: **step to any neighbor with a smaller number**, and keep doing it. Each step takes one off the number, so after 11 steps the robot stands on 0.

Why is no other way shorter? Suppose a way of 9 steps existed. Then the ripple would have followed it and written 9 on the robot's square in round 9. The wave tries every way at once, one step per round, so the first number to reach a square is the smallest it could have.

If the wave stops and the robot's square has **no number**, no way exists at all. That is worth knowing before the robot spends its battery looking.

## Play with it

[![The shortest way simulation](../../../sims/grid-path/preview.png)](../../../sims/grid-path/index.html)

Open the sim: [The shortest way](../../../sims/grid-path/index.html)

The map is 8 squares wide and 6 tall. The filled squares are walls. The goal sits in the top right corner.

Try this:
1. Press **Spread one step** three times. Count the numbered squares after each press. You should see 3, then 6, then 10.
2. Press **Spread all the way**. Read the robot's number. Before you press anything else, trace a way downhill with your finger.
3. Press **Walk downhill**. Does the solid line match yours? If it differs, count the steps in both.
4. Press **Wall rule**. The dashed line is a robot that keeps its right hand on the wall, as a maze runner might. How many steps does it take?
5. Press **Yard 2**, then **Walk downhill** and **Wall rule**. Compare the two counts.
6. Press **Yard 3** and **Spread all the way**. What does the robot's number say? Now tap one filled square to open a gap in the wall, and spread again.

## Worked example

A small map, by hand. R is the robot, G the goal, and # a wall.

```text
.  .  .  G
.  #  #  .
R  .  .  .
```

1. Write 0 on the goal.
2. Round 1: two open squares touch the 0, the one to its left and the one below it. Both get 1.
3. Round 2: the squares touching a 1 that have no number get 2. There are two.
4. Keep going until a round writes nothing.

```text
3  2  1  0
4  #  #  1
5  4  3  2
```

The robot stands on 5, so the goal is 5 steps away. It has two neighbors, and both say 4: the square above it and the square to its right. Either one starts a shortest way. One way goes up and across the top. The other goes along the bottom and up the right side. Both take 5 steps, and nothing shorter exists.

In the simulation's first yard the robot stands on 11, and walking downhill takes 11 steps. The hand-on-the-wall robot takes 15. In the second yard the gap is far bigger: 11 steps downhill against 49 with a hand on the wall.

The third yard has a wall from top to bottom. The wave writes numbers on 12 squares in 4 rounds and then stops, because every square it could reach has a number. The robot's square is not one of them, so there is no way through. The wall-rule robot would circle its side of the wall until the battery ran out, and it would never know why.

Open the wall square right beside the goal and the answer becomes 6 steps. Open the bottom square of the wall instead and it becomes 12. The wave finds each answer without being told where the gap is.

**With a real robot:** tape a grid on the floor with squares a little bigger than the robot. Draw the same grid on paper, mark the boxes you put down as walls, and number the paper from the goal. Then drive the robot one square at a time along the falling numbers. Your `forward` and `turnLeft` times from [Driving](../02-driving/index.md) set the size of one step.

## Your turn (faded example)

One more wall has been added to the small map. Fill in the blanks.

```text
3  2  1  0
__ #  #  #
__ __ __ __
```

```text
The robot's number is ____.
The bottom right square's number is ____.
```

<details><summary>Answer</summary>

The left column reads 3, 4, 5 going down, so the robot is still on 5. The wave can now reach the bottom row only from the robot's end, so the row reads 5, 6, 7, 8. The bottom right square is 8 steps from the goal, even though it sits two squares below it.

</details>

## Say why

Why is the first number to reach a square its shortest distance? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The numbers spread one step at a time from the goal.
- Anything that arrives later has taken more steps.

</details>

## Practice

1. A square is numbered 7. What numbers can its open neighbors have?

<details><summary>Answer</summary>

Only 6 or 8. At least one neighbor is 6, because that is how the square got its 7. A neighbor cannot be 5 or less, or this square would have been numbered 6 or less. And a neighbor cannot be 7: color the map like a checkerboard, and every step changes color, so two squares that touch are never the same number of steps from the goal.

</details>

2. The wave has finished. The robot's square says 14. How many steps is the shortest way, and how many squares does it pass through, counting the robot's own square and the goal?

<details><summary>Answer</summary>

14 steps, through 15 squares. Steps count the moves between squares.

</details>

3. Why does the wave start at the goal and not at the robot?

<details><summary>Answer</summary>

Either works for finding the length. Starting at the goal means the numbers fall toward the goal, so the robot only has to step downhill. It also means the same numbers work if the robot is picked up and put down somewhere else.

</details>

4. In Yard 1, add walls until the robot's number is as big as you can make it while a way still exists. What is your record?

<details><summary>Answer</summary>

Answers differ. Long, winding corridors give big numbers. Check your answer by pressing **Walk downhill**: its count equals the robot's number.

</details>

5. A friend says: "The wall rule always gets there in the end, so the map is a waste of time." Give two cases from this lesson where that is wrong.

<details><summary>Answer</summary>

In Yard 2 the wall rule gets there, by 49 steps where 11 would do. In Yard 3 there is no way, and the wall rule never finds that out. A goal out in the open, away from every wall, is a third case: a hand on the wall never leaves the wall.

</details>

## Check yourself

1. What number goes on the goal?
2. Which way does the robot step once the squares are numbered?
3. The wave has stopped and the robot's square is blank. What does that mean?

<details><summary>Answer</summary>

1. Zero.
2. To a neighbor with a smaller number.
3. No way exists from the robot to the goal.

</details>

## Try it outside the lesson

**One thing to do today:** draw a grid of 3 by 3 squares, write 0 in one corner, and number the other squares outward, one step at a time, moving only across shared sides.

**Worth keeping:** number outward from the goal, then step to smaller numbers to take a shortest way.

## Where this goes next

- Computer scientists call this spreading search breadth-first search. Game characters use it to walk around obstacles, and robot vacuums use relatives of it to get back to their docks. Map apps use a version in which some steps cost more than others, because roads differ in length and speed.
- A plan is only as good as the robot's idea of where it is. [Measure](../07-measure/index.md) is next: how far a reading can be trusted, and how a robot keeps track of its own position.

## Sources and credits

The maps, numbers and problems are original. The method is a standard one, described in the references in the front matter. See [Credits](../../../credits.md).
