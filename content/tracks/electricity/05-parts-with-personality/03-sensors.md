---
id: electricity.parts-with-personality.sensors
title: "Sensors"
summary: "See that a light sensor and a temperature sensor change their resistance, and what that does to the current."
level: 3
tags: [physics, electricity, sensors]
track: electricity
unit: parts-with-personality
prerequisites: [electricity.parts-with-personality.motors-and-buzzers]
sims: [parts-bench]
sources:
  - { title: "Wikipedia, Photoresistor", url: "https://en.wikipedia.org/wiki/Photoresistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Thermistor", url: "https://en.wikipedia.org/wiki/Thermistor", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 18
---

> **After this lesson you can:**
> - say what a light sensor and a temperature sensor change
> - predict what more light or more warmth does to the current

## Start here

Your eyes narrow in bright sun and open wide in a dark room. Does your eye react to how much light there is?

<details><summary>Answer</summary>

Yes. You already know this one: something that changes with the light can be used to notice it.

</details>

A street lamp comes on by itself at dusk. Nobody presses anything. What must the circuit be able to notice?

## The common wrong idea

"A sensor sends out a message saying how bright it is."

It feels right because people talk about sensors "telling" a robot things.

The sensors here send nothing. Each is a part whose resistance changes.

## The idea

**A sensor is a part whose resistance changes with what is around it.**

- A **photoresistor** (light sensor) has **less** resistance in bright light.
- A common kind of **thermistor** (temperature sensor) has less resistance when warmer.

Put one in a loop with a battery. Ohm's law does the rest: less resistance means more current.

## Play with it

[![Parts with personality simulation](../../../sims/parts-bench/preview.png)](../../../sims/parts-bench/index.html)

Open the sim: [Parts with personality](../../../sims/parts-bench/index.html)

The sim keeps a fixed 10 kΩ resistor in the loop with the sensor.

Try this:
1. Press **Everything**. Pick **Light sensor** with 6 V. Slide the light from 0 to 100. Which way does **Current** go?
2. Leave the light at 50 and change the battery. The current changes. Did the light change, and so did the sensor's resistance?

**Feel the change.** Connect two AA cells, the sensor, a red LED and a 330 Ω resistor in one loop. Fit a short cardboard tube over the sensor, so you can shine a flashlight down it while the LED stays in shade. Then cover the tube. If your sensor's resistance falls low enough, the LED glows faintly in the light and goes out when covered. Little voltage is left over, so do not expect much.

## Worked example

A loop has a 6 V battery and only a light sensor. It is 3 kΩ in a bright room and 60 kΩ in a dim one. What current flows?

1. Bright: $6 / 3000 = 0.002$ A, which is 2 mA.
2. Dim: $6 / 60000 = 0.0001$ A, which is 0.1 mA.
3. The light changed the resistance, and the resistance changed the current.

## Your turn (faded example)

A thermistor on 5 V is 10 kΩ when cool and 5 kΩ when warm.

1. Cool current: $\square$ mA.
2. Warm current: $\square$ mA.
3. Warming it makes the current $\square$.

<details><summary>Answer</summary>

0.5 mA, then 1 mA. It doubles.

</details>

## Practice

1. It gets brighter. What happens to a photoresistor's resistance?

<details><summary>Answer</summary>

It falls.

</details>

2. You cover a light sensor in a loop with a battery. What happens to the current?

<details><summary>Answer</summary>

It falls, because the resistance rises.

</details>

3. Which sensor would notice a hot drink?

<details><summary>Answer</summary>

The thermistor.

</details>

4. Transfer. A fridge warms with its door left open. What happens to the current through a thermistor inside it, on a steady battery?

<details><summary>Answer</summary>

It rises, because the warmer thermistor has less resistance.

</details>

## Check yourself

1. What does a photoresistor do in bright light?
2. What does a common thermistor do when warmed?
3. Does a sensor send a message?

<details><summary>Answer</summary>

1. Its resistance falls.
2. Its resistance falls.
3. No. Its resistance changes, and the circuit responds.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing that reacts on its own, such as a night light or an automatic door, and say what it must be noticing.

**Worth keeping:** a sensor changes its resistance.

## Where this goes next

- [Two resistors sharing a voltage](./03b-voltage-divider.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
