---
id: electricity.parts-with-personality.sensors
title: "Sensors"
summary: "See why light or warmth changes a sensor's resistance, and what that does to the current."
level: 3
tags: [physics, electricity, sensors]
track: electricity
unit: parts-with-personality
prerequisites: [electricity.voltage-current-resistance.ohms-law, electricity.voltage-current-resistance.what-sets-resistance, electricity.parts-with-personality.inside-a-diode]
sims: [parts-bench]
sources:
  - { title: "Wikipedia, Photoresistor", url: "https://en.wikipedia.org/wiki/Photoresistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Thermistor", url: "https://en.wikipedia.org/wiki/Thermistor", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 18
---

> **After this lesson you can:**
> - explain why light or warmth lowers a sensor's resistance
> - predict what that does to the current
> - say why a plain metal wire can't do the same job

## From earlier lessons

- From [Ohm's law](../04-voltage-current-resistance/02-ohms-law.md), unit 5: current = voltage ÷ resistance.
- From [What sets a wire's resistance](../04-voltage-current-resistance/02b-what-sets-resistance.md), unit 5: a wire's material sets its resistance, and in a metal what holds the current back is electrons being knocked off course.
- From [Inside a diode: what a semiconductor is](./04-inside-a-diode.md), unit 8: a semiconductor is in between. Nearly all of its electrons are busy holding atoms together, so very few are free to move.

Before you go on: a part on a steady 6 V battery goes from 3 kΩ to 6 kΩ. What happens to the current?

<details><summary>Answer</summary>

It halves, from 2 mA to 1 mA. The same voltage across twice the resistance drives half the current. If that was new, open the first lesson above, then come back.

</details>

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

**A sensor is a part whose resistance changes with what is around it.** These two do it by setting electrons free.

Both are made of semiconductors. In the dark and the cold, nearly every electron is held in place, so there is almost nothing to carry a current, and the resistance is high. An electron held in place can break free if it is given enough energy.

- In a **photoresistor** (light sensor), **light** brings the energy. Each bit of light that is soaked up can knock an electron loose. Brighter light frees more of them.
- In a **thermistor** (temperature sensor) of the common kind, **warmth** brings it. The warmer it is, the harder its atoms jiggle, and the more electrons are shaken loose.

More free electrons means more charge to carry the current, so **less resistance**. And when the light goes, or the part cools, the electrons drop back into place and the resistance rises again.

Put one in a loop with a battery, and Ohm's law does the rest: less resistance, more current.

### Why not just use a metal wire?

Guess first: if you warm a copper wire, does its resistance go down too?

<details><summary>Answer</summary>

No, it goes up a little. Copper's free electrons are all free already, so warmth has no more to release. All it does is make the atoms jiggle harder, which knocks the electrons off course more often.

</details>

So the same warmth does opposite things. In a semiconductor the number of free electrons is what matters most, and warmth raises it. In a metal the number is fixed, and warmth only gets in their way.

## Play with it

[![Parts with personality simulation](../../../sims/parts-bench/preview.png)](../../../sims/parts-bench/index.html)

Open the sim: [Parts with personality](../../../sims/parts-bench/index.html)

The sim keeps a fixed 10 kΩ resistor in the loop with the sensor.

Try this:
1. Press **Everything**. Pick **Light sensor** with 6 V. Which way will the current go as it gets brighter? Say why in terms of electrons, then slide the light from 0 to 100.
2. Leave the light at 50 and change the battery. The current changes. Did the number of free electrons in the sensor change? Did its resistance?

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

## Say why

A light sensor sits by a window in a loop with a steady battery. All evening, the current slowly falls. Explain it from the electrons up.

<details><summary>Compare with a model answer</summary>

- As it gets darker, less light reaches the sensor, so fewer electrons are knocked loose, and those already loose drop back into place.
- Fewer free electrons means more resistance.
- The battery's voltage is the same, so by Ohm's law more resistance means less current.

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

1. Why does a photoresistor's resistance fall in bright light?
2. Why does warming a thermistor lower its resistance, when warming copper raises it?
3. Does a sensor send a message?

<details><summary>Answer</summary>

1. Light gives held electrons the energy to break free, so there are more of them to carry current.
2. Warmth frees more electrons in the thermistor. Copper's are already free, so warmth only knocks them about more.
3. No. Its resistance changes, and the circuit responds.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing that reacts on its own, such as a night light or an automatic door, and say what it must be noticing.

**Worth keeping:** a sensor changes its resistance.

## Where this goes next

- [Two resistors sharing a voltage](./03b-voltage-divider.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
