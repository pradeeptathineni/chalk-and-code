---
id: robots.decide.if-and-else
title: "If, elif and else"
summary: "Choose between actions with conditions, and order them so the right one wins."
level: 2
tags: [robots, python, decisions]
track: robots
unit: decide
prerequisites: [robots.sensing-the-world.stop-before-the-wall, coding.from-blocks-to-python.if, coding.decisions-and-variables.if-and-else]
sims: [robot-yard]
sources:
  - { title: "Python tutorial, control flow", url: "https://docs.python.org/3/tutorial/controlflow.html", license: "PSF-2.0", use: reference }
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - write `if`, `elif` and `else` chains
> - combine tests with `and` and `or`
> - order conditions from most specific to least

## From earlier lessons

- From [Stop before the wall](../04-sensing-the-world/02-stop-before-the-wall.md), unit 4: getIR gives 0 when something is close.
- From [Decisions in Python](../../coding/05-from-blocks-to-python/03-if.md), unit 5 of Coding: Python runs the first branch that is true and skips the rest.
- From [If and else](../../coding/04-decisions-and-variables/01-if-and-else.md), unit 4 of Coding: an if checks once, when the program reaches it.

In an if and else, how many branches run?

<details><summary>Answer</summary>

One.

</details>

## Start here

First, one from daily life. Your rule is: if it is raining, take an umbrella; otherwise, leave it at home. It is raining. What do you do?

<details><summary>Answer</summary>

Take the umbrella. You already know this one.

</details>

"If it is raining, take an umbrella. Otherwise, if it is raining **and** windy, take a raincoat." It is raining and windy. What do you take?

## The common wrong idea

"Every true condition runs." It feels right because separate `if` lines are each checked. In one `if / elif / else` chain Python takes the **first** true branch and skips all the others, even if they are true too. With `x = 10`, `if x > 5` runs and a later `elif x > 1` is skipped.

## The idea

```python
left, right = getIR()
if left == 0 and right == 0:
    backward(0.5, 0.5)
    turnLeft(0.5, 0.6)
elif left == 0:
    turnRight(0.5, 0.3)
elif right == 0:
    turnLeft(0.5, 0.3)
else:
    forward(0.5, 0.1)
```

You have used a chain like this already, in [Follow the light](../04-sensing-the-world/03-follow-the-light.md). Here is how its order works. Remember that `0` means something is close.

- `and` is true only when both sides are true.
- `or` is true when at least one side is true.
- `>=` means "is at least", `<=` means "is at most", and `!=` means "is not equal to".
- `elif` is "otherwise, if".
- `else` catches everything left over.
- `getStall()` is `True` when the robot is trying to move but cannot.

Put the **most specific** case first. "Both sides blocked" must come before "left blocked", or it can never run.

Put this inside a `while` loop and the robot keeps deciding as the world changes.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=decide)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=decide)

Drag the robot to different places near the wall before you press **Run**.

Try this:
1. Move the `left == 0 and right == 0` branch below the `left == 0` branch. Can it ever run now?
2. Change `and` to `or` in the first test. What does the robot do differently?
3. Make it beep a different note in each branch, so you can hear what it decides.

## Worked example

What happens for `left = 0`, `right = 1` in the chain above?

1. `left == 0 and right == 0`: true and false, which is false. Skip.
2. `left == 0`: true. Run `turnRight(0.5, 0.3)`.
3. The `right == 0` and `else` branches are never tested.

The obstacle is on the left, so turning right steers away from it. In the yard the turn is $0.5 \times 300 \times 0.3 = 45$ degrees.

**Paper version:** write each branch on a card. A partner calls out two readings and you pick up the first card that fits.

## Your turn (faded example)

Fill in the branch taken for each reading.

```text
left 1, right 1:  ____
left 0, right 0:  ____
left 1, right 0:  ____
```

<details><summary>Answer</summary>

`else` (drive forward). The first branch (back up and turn). The `right == 0` branch (turn left).

</details>

## Say why

Why put the narrower case first? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Only the first true branch runs.
- A wider test above it would catch its values, so it could never be reached.

</details>

## Practice

1. When is `a > 2 and a < 8` true? Test a = 2, 5 and 9.

<details><summary>Answer</summary>

Only for numbers between 2 and 8. 2 gives false, 5 gives true, 9 gives false.

</details>

2. `x = 10`. An `if x > 5:` branch prints `big`, then `elif x > 8:` prints `huge`. What prints?

<details><summary>Answer</summary>

Only `big`. The first true branch wins, so `huge` can never print. Put `x > 8` first.

</details>

3. Write a chain that prints `dark`, `dim` or `bright` from a light reading `C`, using 2000 and 1000 as limits.

<details><summary>Answer</summary>

`if C > 2000:` print `dark`, `elif C > 1000:` print `dim`, `else:` print `bright`. Big means dark.

</details>

4. A robot should stop if it has stalled or if something is very close ahead. Write the test.

<details><summary>Answer</summary>

`if getStall() or getObstacle("center") > 5000:` then `stop()`. `getStall()` is true when the robot is trying to move and can't.

</details>

## Check yourself

1. How many branches of one chain can run?
2. When is `p or q` false?
3. Which case goes first, the specific or the general?

<details><summary>Answer</summary>

1. At most one, or exactly one if there is an `else`.
2. Only when both `p` and `q` are false.
3. The specific one.

</details>

## Try it outside the lesson

**One thing to do today:** say one of your own routines as if, else if, else, with the most specific case first.

**Worth keeping:** in one chain, only the first true branch runs.

## Where this goes next

- [A tic-tac-toe player](./02-tic-tac-toe.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
