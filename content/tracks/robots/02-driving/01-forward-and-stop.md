---
id: robots.driving.forward-and-stop
title: "Forward, backward and stop"
summary: "Drive for a chosen time and work out how far the robot goes."
level: 1
tags: [robots, python]
track: robots
unit: driving
prerequisites: [robots.hello-robot.wake-it-up, math.ratios-and-rates.unit-rates-and-speed]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - drive with `forward`, `backward` and `stop`
> - use speed and time to predict distance
> - explain what the two motors are doing

## From earlier lessons

- From [Wake the robot up](../01-hello-robot/01-wake-it-up.md), unit 1: a program runs one command at a time, from top to bottom.
- From [Unit rates and speed](../../math/05-ratios-and-rates/02-unit-rates-and-speed.md), unit 6 of Math: find the amount for 1, then compare.

Something moves 5 cm each second. How far in 3 seconds?

<details><summary>Answer</summary>

15 cm.

</details>

## Start here

You walk for 4 seconds, taking steps at a steady pace. To go twice as far, you could walk for longer. What else could you change?

## The common wrong idea

"`forward(1)` moves one step forward and stops." The 1 looks like a distance. It is a **speed**, and the robot keeps going until another command changes it.

## The idea

The Scribbler has two driven wheels, each with its own motor. A speed goes from -1 to 1.

```text
forward(speed)            keep driving
forward(speed, seconds)   drive that long, then stop
backward(speed, seconds)  the same, backwards
stop()                    stop both motors
motors(left, right)       set each wheel yourself
```

`motors(1, 1)` is full speed ahead. `motors(0, 1)` holds the left wheel still and the right wheel drives, so the robot swings left.

At a steady speed:

$$\text{distance} = \text{speed in cm per second} \times \text{seconds}$$

In the robot yard, speed 1 is 20 cm each second, speed 0.5 is 10 cm each second. A real robot has its own number, which you measure in the [third lesson](./03-never-quite-square.md).

**With a real robot:** clear a space on the floor, keep it away from stairs, and be ready to pick it up.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=drive)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=drive)

One square of the yard is 20 cm. The pink line shows where the robot has been.

Try this:
1. Change `forward(1, 3)` to `forward(1, 1)`. How many squares does it drive forward now, and where does it finish?
2. Run just `forward(0.5)`. What happens when the program ends? What stops it?
3. Try `motors(0.2, 0.8)` followed by `wait(3)` and `stop()`. Which way does it curve?

## Worked example

In the yard, where does the robot end up after this?

```python
forward(1, 3)
wait(1)
backward(0.5, 2)
```

1. Speed 1 is 20 cm per second, so 3 seconds gives $20 \times 3 = 60$ cm forward.
2. `wait(1)` adds time but no distance, because the motors have stopped.
3. Speed 0.5 is 10 cm per second, so 2 seconds gives 20 cm back.
4. It ends $60 - 20 = 40$ cm ahead of the start, after $3 + 1 + 2 = 6$ seconds.

## Your turn (faded example)

In the yard, where does the robot end up after this?

```text
forward(0.5, 7)
wait(2)
backward(1, 1)
```

1. Forward: $10 \times 7 = \square$ cm
2. `wait(2)` adds $\square$ cm
3. Back: $\square \times 1 = \square$ cm
4. It ends $\square$ cm ahead of the start, after $\square$ seconds.

<details><summary>Answer</summary>

70 cm forward, 0 cm while waiting, then $20 \times 1 = 20$ cm back. It ends 50 cm ahead, after $7 + 2 + 1 = 10$ seconds.

</details>

## Say why

Why does the robot turn when one wheel runs faster? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- That wheel covers more ground in the same time.
- So that side gets ahead and the robot swings to the other.

</details>

## Practice

1. In the yard, how far does `forward(1, 2)` go?

<details><summary>Answer</summary>

$20 \times 2 = 40$ cm.

</details>

2. Which goes farther: `forward(1, 2)` or `forward(0.5, 5)`?

<details><summary>Answer</summary>

`forward(1, 2)` goes 40 cm. `forward(0.5, 5)` goes $10 \times 5 = 50$ cm, so the slower, longer drive wins.

</details>

3. After `forward(1, 4)`, what one command brings the robot back to its start at speed 0.5?

<details><summary>Answer</summary>

It went 80 cm. At 10 cm per second that takes 8 seconds: `backward(0.5, 8)`.

</details>

4. A robot vacuum must cross a 3 m room in the yard's speeds at speed 0.8. How long does it take?

<details><summary>Answer</summary>

Speed 0.8 is $0.8 \times 20 = 16$ cm per second. 3 m is 300 cm, so $300 \div 16 = 18.75$ seconds.

</details>

## Check yourself

1. In `forward(0.5, 3)`, what do 0.5 and 3 mean?
2. What does `forward(1)` do when nothing follows it?
3. Which command drives each wheel separately?

<details><summary>Answer</summary>

1. Half speed, for 3 seconds.
2. The robot keeps driving until something stops it, even after the program ends.
3. `motors(left, right)`.

</details>

## Try it outside the lesson

**One thing to do today:** count the seconds it takes you to walk across a room, then guess how far you would get in twice the time.

**Worth keeping:** at a steady speed, distance is speed times time.

## Where this goes next

- [Turning, and drawing a square](./02-turning-and-squares.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
