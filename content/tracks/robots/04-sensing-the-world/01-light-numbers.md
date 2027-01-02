---
id: robots.sensing-the-world.light-numbers
title: "Light as numbers"
summary: "Read the three light sensors and turn the numbers into a decision about bright and dark."
level: 1
tags: [robots, python, sensors]
track: robots
unit: sensing-the-world
prerequisites: [robots.loops-that-dance.say-it-once, coding.from-blocks-to-python.if, electricity.parts-with-personality.sensors, coding.lists-and-text.lists]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - read the light sensors with `getLight`
> - explain that a small reading means bright
> - pick a threshold from your own measurements

## From earlier lessons

- From [Say it once with a loop](../03-loops-that-dance/01-say-it-once.md), unit 3: indented lines repeat.
- From [Decisions in Python](../../coding/05-from-blocks-to-python/03-if.md), unit 5 of Coding: Python runs the first branch that is true and skips the rest.
- From [Sensors](../../electricity/05-parts-with-personality/03-sensors.md), unit 8 of Electromagnetism: a sensor changes its resistance with what it senses.
- From [Lists: many values, one name](../../coding/08-lists-and-text/01-lists.md), unit 8 of Coding: the first item in a list is at position 0.

In [5, 8, 2], what is at position 0?

<details><summary>Answer</summary>

5.

</details>

## Start here

First, one from daily life. You are in a dark room and someone switches on a lamp to your left. Which side of you is brighter?

<details><summary>Answer</summary>

The left side. You already know this one. A robot has to work it out from numbers.

</details>

Shade one of your eyes with your hand, then the other. You know which side is brighter without thinking. A robot gets numbers instead. What numbers would help it decide?

## The common wrong idea

"A bigger reading means more light." It is the natural guess. On the Scribbler's light sensors it is the other way round: the **darker** it is, the **bigger** the number.

## The idea

The Scribbler has three light sensors: left, center and right.

```text
getLight()          a list of three readings, left, center, right
getLight("left")    one reading
getLight(1)         positions are 0 left, 1 center, 2 right
```

On the real robot the readings run from 0 to about 5000. You can unpack the list into three names:

```python
L, C, R = getLight()
```

A **threshold** is a number you choose as the dividing line. To choose one, measure in the bright case and the dark case, then pick a value between.

Readings change with the room, the time of day and the robot. Measure where you will run.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=light)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=light)

The yellow circle is a lamp. The readouts under the yard update as you drag things around. The yard's numbers are a model and go up to 3000.

Try this:
1. Drag the lamp close to the front of the robot. What happens to the middle reading?
2. Move the lamp to the robot's left. Which of the three numbers is smallest?
3. Turn the robot until the lamp is behind it. What do all three read?

## Worked example

You measure the center sensor: 250 with a flashlight on it, 2250 in the plain room.

1. A dividing line halfway: $(250 + 2250) \div 2 = 1250$.
2. Below 1250 means the light is on it, because small means bright.

```python
C = getLight("center")
if C < 1250:
    beep(0.3, 880)
```

`<` means "is less than", and `if` runs its indented line only when the test is true. So the robot beeps only when you shine the light. More on `if` comes in [Robots that decide](../06-robots-that-decide/index.md).

**With a real robot:** use a flashlight and never shine it into anyone's eyes.

## Your turn (faded example)

The left sensor reads 400 with a flashlight on it and 2600 in the plain room. Choose a dividing line.

```text
halfway: (____ + ____) ÷ 2 = ____
the light is on it when the reading is ____ that number
```

<details><summary>Answer</summary>

$(400 + 2600) \div 2 = 1500$. The light is on it when the reading is below 1500, because small means bright.

</details>

## Say why

Why must you measure before choosing the number that divides dark from light? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The sensor's numbers depend on the room.
- The line has to fall between the readings you really get.

</details>

## Practice

1. What does `getLight("right")` give compared with `getLight(2)`?

<details><summary>Answer</summary>

The same sensor, so the same kind of reading. Position 2 is the right one. Two calls can differ slightly because each reads again.

</details>

2. Readings are 3000 in shade and 600 in light. Choose a threshold and write the test for bright.

<details><summary>Answer</summary>

Halfway is $(3000 + 600) \div 2 = 1800$. Bright is `C < 1800`.

</details>

3. What is the average of `[135, 3716, 75]`, and why is one number so different?

<details><summary>Answer</summary>

$(135 + 3716 + 75) \div 3 = 3926 \div 3$, about 1309. The center sensor is much darker, for example because a finger covers it.

</details>

4. A night light program uses `if C > 2000` to switch on. When does it act, and what goes wrong if you move it to a much dimmer room?

<details><summary>Answer</summary>

It acts when it is dark, because big means dark. In a dim room the readings may stay above 2000 even with the room lamp on, so it acts all the time. Measure again and choose a new threshold.

</details>

## Check yourself

1. Does a small reading mean bright or dark?
2. `getLight("left")` gives 300 and `getLight("right")` gives 3000. Which side is brighter?
3. What is a threshold?

<details><summary>Answer</summary>

1. Bright.
2. The left side. A smaller reading means more light.
3. A chosen number that separates two cases.

</details>

## Try it outside the lesson

**One thing to do today:** name one thing near you that switches on by itself when it gets dark, and say what it must be comparing.

**Worth keeping:** on the Scribbler's light sensors, a small number means bright.

## Where this goes next

- [Stop before the wall](./02-stop-before-the-wall.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
