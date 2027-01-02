---
id: robots.motors-and-power.motors-and-gears
title: "Motors and gears"
summary: "Count teeth to find a gear ratio, see how it trades speed for push, and pick the gearing that crosses rough ground fastest."
level: 3
tags: [robots, engineering, gears, ratio]
track: robots
unit: motors-and-power
prerequisites: [robots.measure.keep-a-log, physics.energy.levers, physics.energy.work-and-power]
sims: [robot-bench]
sources: []
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - find a gear ratio by counting teeth
> - work out a wheel's top speed and its most push from the ratio
> - predict a wheel's speed against a drag, and choose the gearing that is fastest there

## From earlier lessons

- From [Levers and simple machines](../../physics/03-energy/03-levers.md), unit 6 of Physics: force times distance from the pivot decides it, and a smaller push has to travel farther.
- From [Work and power](../../physics/03-energy/04-work-and-power.md), unit 6 of Physics: work is force times distance along the force, and power is how fast work is done.
- From [Keep a log](../07-measure/02-keep-a-log.md), unit 7: a log keeps what happened, so you can look at all of it afterward.

Before you go on: you push a box with 2 N and it moves 10 cm each second. How much work do you do in a second?

<details><summary>Answer</summary>

2 N × 0.1 m = 0.2 joules each second, which is a power of 0.2 watts. If that was new, open the second lesson above, then come back.

</details>

## Start here

First, one from daily life. Which takes more push from your legs, walking up a steep hill or along flat ground?

<details><summary>Answer</summary>

Up the steep hill. You already know this one.

</details>

On a bicycle, the low gear makes a hill easy, but your feet spin fast and the bike moves slowly. The high gear is hard to push, and the bike flies on flat road. Your legs are the same in both. So what does changing gear change?

## The common wrong idea

"Gearing down makes the robot more powerful." It feels right because a geared-down robot can push things a fast one cannot. But the motor is the same motor, and it gives the same power. Gears swap one thing for another: every bit of extra push is paid for in speed. This lesson shows the exact price.

## The idea

### Count the teeth

Two gears that mesh move one tooth at a time, together. Suppose the motor's gear has 12 teeth and the wheel's gear has 36. One full turn of the motor's gear moves 12 teeth past the meeting point, and that is only a third of the way around the big gear. The motor must turn 3 times to turn the wheel once.

**Gear ratio = teeth on the wheel's gear ÷ teeth on the motor's gear**

Here that is 36 ÷ 12 = 3, written "3 to 1". The ratio is how many turns of the motor make one turn of the wheel. Meshed gears also turn opposite ways, which is why the marks on the bench move in opposite directions.

### What the ratio does to speed

The bench motor turns 3 times a second when it has nothing to push. The wheel is 20 cm around, so each turn of the wheel carries the robot 20 cm.

- Wheel turns each second = motor turns ÷ ratio = 3 ÷ 3 = 1
- Top speed = wheel turns × distance around = 1 × 20 = 20 cm/s

A bigger ratio means fewer wheel turns, so the speed **divides** by the ratio.

### What the ratio does to push

A gear is a lever that goes all the way around. The big gear's teeth sit farther from its center, so the small gear's push on them turns the wheel with more force, the way a long wrench turns a tight bolt. The push **multiplies** by the ratio.

With the gears 1 to 1, the bench motor could push with 0.2 newtons at the wheel's rim before it stopped turning. (A newton, N, is the unit of force. A small apple resting on your hand presses down with about 1 N.) At 3 to 1 the most push is 3 × 0.2 = 0.6 N.

Here are the three gearings of the rescue robot, which you will choose between in the last unit:

| Gearing | Teeth (motor, wheel) | Ratio | Top speed | Most push |
|---|---|---|---|---|
| Fast | 12, 24 | 2 to 1 | 30 cm/s | 0.4 N |
| Balanced | 12, 36 | 3 to 1 | 20 cm/s | 0.6 N |
| Strong | 12, 60 | 5 to 1 | 12 cm/s | 1.0 N |

Multiply top speed by most push in each row: 30 × 0.4, 20 × 0.6, 12 × 1.0. Every row gives 12 (newtons × cm each second).

It has to. The gears multiply the push by the ratio and divide the speed by it, so the ratio cancels. Push × speed is work each second, which is **power**. Gears can trade speed for push, and they cannot make more power.

The 12 is not a power the robot ever delivers: at top speed it pushes nothing, and at its most push it isn't moving. We come to what it does deliver next.

### Speed against a drag

Top speed is the speed with nothing to push. Most push is the push with no speed at all, when the wheel is held still. That state is called a **stall**. Real driving is in between, and a motor slows in step with how hard it has to push:

**Speed = top speed × (1 − drag ÷ most push)**

This is a fact about the motor, found by measuring it. Measure before you trust it: on the bench, set Balanced, slide the drag to 0, 0.15, 0.3, 0.45, and 0.6 N, and write down **Speed now** each time. Plot them. The points fall on a straight line from 20 cm/s down to 0.

The power the wheel delivers is the drag it is working against × its speed:

| Drag (N) | 0 | 0.15 | 0.3 | 0.45 | 0.6 |
|---|---|---|---|---|---|
| Speed (cm/s) | 20 | 15 | 10 | 5 | 0 |
| Drag × speed | 0 | 2.25 | 3 | 2.25 | 0 |

Predict before you read on: why is drag × speed zero at both ends?

<details><summary>Answer</summary>

With no drag there is nothing to work against. At a stall nothing moves. In between both are more than zero, and the product is largest halfway.

</details>

So a gearing delivers the most power against a drag of half its most push.

On smooth floor the drag is small and every gearing runs near its top speed, so Fast wins. Now put 0.38 N of drag on the wheel, about what rough gravel does:

| Gearing | Most push | Share of top speed it keeps | Speed against 0.38 N |
|---|---|---|---|
| Fast | 0.4 N | 1 − 0.38 ÷ 0.4 = 0.05 | 0.05 × 30 = 1.5 cm/s |
| Balanced | 0.6 N | 1 − 0.38 ÷ 0.6 = 0.37 | 0.37 × 20 = 7.3 cm/s |
| Strong | 1.0 N | 1 − 0.38 ÷ 1.0 = 0.62 | 0.62 × 12 = 7.4 cm/s |

(Each speed is worked out before the share is rounded.) The order has turned over. The fast robot is nearly stalled and crawls, and the strong robot, the slowest on the floor, is now the quickest of the three.

The robot yard uses a simpler picture of the same thing. On its gravel the fast robot keeps 5 in 100 of its speed, the balanced robot a quarter, and the strong robot all of it. The bench's numbers for Balanced and Strong differ from those, because the bench works the drag out and the yard uses three fixed shares. Both agree on what matters for a design: the order, and the fast robot's crawl.

## Play with it

[![Robot bench simulation](../../../sims/robot-bench/preview.png)](../../../sims/robot-bench/index.html?mode=gears)

Open the sim: [Robot bench](../../../sims/robot-bench/index.html?mode=gears)

Try this:
1. Press **Turn the motor once** three times and watch the marked tooth on each gear. Read **Turns so far**. How far has the wheel's gear gone?
2. Predict first: with 12 teeth on the motor and 60 on the wheel, how many presses bring the wheel's mark back to where it started? Set the teeth and count.
3. Choose each of the rescue robot's gearings in turn and check the table above against **Top speed** and **Most push**.
4. Leave the gearing on **Fast** and slide **Drag on the wheel** up slowly. Find the drag at which the wheel stalls. Do the same for **Strong**.
5. Set the drag to 0.30 N. Which of the three gearings has the highest **Speed now**? Try gear pairs of your own and see whether any beats it.

## Worked example

A robot must cross a rug that drags on the wheel with 0.3 N. Which of the three gearings crosses it fastest?

**Step 1: the most push for each.** From the table: 0.4 N, 0.6 N, and 1.0 N. All three are more than 0.3 N, so none stalls.

**Step 2: the share of top speed each keeps.**

- Fast: 1 − 0.3 ÷ 0.4 = 1 − 0.75 = 0.25
- Balanced: 1 − 0.3 ÷ 0.6 = 1 − 0.5 = 0.5
- Strong: 1 − 0.3 ÷ 1.0 = 0.7

**Step 3: the speed.**

- Fast: 0.25 × 30 = 7.5 cm/s
- Balanced: 0.5 × 20 = 10 cm/s
- Strong: 0.7 × 12 = 8.4 cm/s

Balanced wins. Look at what is special about it: the drag, 0.3 N, is exactly half of its most push, 0.6 N. That is a pattern worth knowing. A gearing is at its best against a drag of about half its most push. Use a bigger ratio than that and you give away speed you did not need to. Use a smaller one and the drag eats most of your speed.

## Your turn (faded example)

Thick carpet drags with 0.2 N. Fill in the blanks for the same three gearings.

```text
Fast:      1 − 0.2 ÷ 0.4 = ____     ____ × 30 = ____ cm/s
Balanced:  1 − 0.2 ÷ 0.6 = ____     ____ × 20 = ____ cm/s
Strong:    1 − 0.2 ÷ 1.0 = ____     ____ × 12 = ____ cm/s
Fastest: ____
```

<details><summary>Answer</summary>

Fast: 0.5, then 0.5 × 30 = 15 cm/s. Balanced: about 0.67 (two thirds), and two thirds of 20 is 13.3 cm/s. Strong: 0.8, then 0.8 × 12 = 9.6 cm/s. Fast is the fastest, and 0.2 N is half of its most push, as the pattern says.

</details>

A case you haven't seen: a new gearing has a 12-tooth motor gear and a 48-tooth wheel gear. What drag does it suit best, and how fast does it go there?

<details><summary>Answer</summary>

The ratio is 4, so the most push is 4 × 0.2 = 0.8 N and the top speed is 3 ÷ 4 × 20 = 15 cm/s. It suits a drag of 0.4 N, where it keeps half its top speed: 7.5 cm/s.

</details>

## Say why

Why can a gear give more push but not more speed at the same time, and why does each gearing have a drag it suits best? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The gears multiply the push by the ratio and divide the speed by it, so push × speed, the power, is not raised.
- A motor slows as it pushes harder, so drag × speed is zero with no drag and zero at a stall.
- It peaks in between, at half the most push. A different ratio moves the most push, and so moves that best drag.

</details>

## Practice

1. A motor's gear has 8 teeth and the wheel's gear has 48. What is the ratio, and how many times does the motor turn while the wheel turns twice?

<details><summary>Answer</summary>

48 ÷ 8 = 6, so 6 to 1. Two turns of the wheel take 12 turns of the motor.

</details>

2. With the bench motor and wheel, what are the top speed and the most push at 6 to 1?

<details><summary>Answer</summary>

Wheel turns each second: 3 ÷ 6 = 0.5. Top speed: 0.5 × 20 = 10 cm/s. Most push: 6 × 0.2 = 1.2 N. Check: 10 × 1.2 = 12.

</details>

3. Someone puts 24 teeth on the motor and 12 on the wheel. What happens to the speed and the push?

<details><summary>Answer</summary>

The ratio is 12 ÷ 24 = 0.5. The wheel turns twice for each turn of the motor, so the top speed is 3 ÷ 0.5 × 20 = 120 cm/s. The most push is only 0.5 × 0.2 = 0.1 N, so almost any drag stalls it.

</details>

4. A wheel with a most push of 0.6 N meets a drag of 0.75 N. What is its speed?

<details><summary>Answer</summary>

Zero. The drag is more than the most push, so the wheel stalls. The formula would give a negative number, and a stalled wheel does not go backward. It stops.

</details>

5. A robot spends nearly all its time on a surface that drags with 0.5 N. About what most push should you gear for, and which bench ratio gives it?

<details><summary>Answer</summary>

About twice the drag: 1.0 N. That is 1.0 ÷ 0.2 = 5 to 1, the Strong gearing, for example 12 and 60 teeth.

</details>

## Check yourself

1. How do you find a gear ratio?
2. When the ratio doubles, what happens to the top speed and to the most push?
3. What is a stall?

<details><summary>Answer</summary>

1. Divide the teeth on the wheel's gear by the teeth on the motor's gear.
2. The top speed halves and the most push doubles.
3. The wheel is being told to turn and cannot, because the drag is as much as its most push or more.

</details>

## Try it outside the lesson

**Away from the screen:** Turn a bicycle upside down, with an adult nearby, and keep fingers, hair, and sleeves away from the chain and the spokes. Count the teeth on the front ring and on one back sprocket. Mark the tire with tape, turn the pedals once by hand, and, only while the pedals are turning, count the wheel's turns. A bicycle is geared the other way from a robot: the big ring drives the small one, so the wheel turns more times than the pedals. Check your count against front teeth ÷ back teeth.

**One thing to do today:** a gear on a motor has 10 teeth and it turns a wheel's gear with 30. Work out how many times the motor's gear turns for one turn of the wheel.

**Worth keeping:** gears trade speed for push: what you gain in one you pay for in the other.

## Where this goes next

- [The meter and the battery](./02-the-meter-and-the-battery.md): what a stalled motor does to the battery, and how to see it with a meter.
- [Design it](../11-the-rescue-run/01-design-it.md): choose a gearing for a yard with gravel across the short way.

## Sources and credits

The bench, its motor, the tables, and the problems are original. See [Credits](../../../credits.md).
