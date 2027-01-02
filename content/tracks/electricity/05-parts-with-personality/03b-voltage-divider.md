---
id: electricity.parts-with-personality.voltage-divider
title: "Two resistors sharing a voltage"
summary: "Work out the voltage between two series resistors, and turn a sensor's change into a changing voltage."
level: 3
tags: [physics, electricity, voltage-divider, sensors]
track: electricity
unit: parts-with-personality
prerequisites: [electricity.parts-with-personality.sensors]
sims: [parts-bench]
sources:
  - { title: "Wikipedia, Voltage divider", url: "https://en.wikipedia.org/wiki/Voltage_divider", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - work out the voltage between two series resistors
> - decide which end to put a sensor for the result you want

## Start here

Two friends split a bill. One ate twice as much as the other. Who should pay more?

<details><summary>Answer</summary>

The one who ate twice as much. You already know this one: a total can be shared in proportion. Two resistors share a voltage like that.

</details>

A light sensor changes its resistance. The next part of a circuit wants a changing voltage. How could you get one from the other?

## The common wrong idea

"Two resistors in series each get half the voltage."

It feels right because two matching ones do. If one has three times the resistance, it takes three times the share.

## The idea

**Two resistors in series share the voltage in proportion to their resistances.**

This pair is a **voltage divider**, with the output taken from the middle:

$$V_\text{out} = V \times \frac{R_\text{bottom}}{R_\text{top} + R_\text{bottom}}$$

$V_\text{out}$ is measured between the middle point and the − end. Put a light sensor on **top** and a fixed resistor on the **bottom**. More light means a smaller top resistance, so the output **rises**. Swap them and the output falls with light.

## Play with it

[![Parts with personality simulation](../../../sims/parts-bench/preview.png)](../../../sims/parts-bench/index.html)

Open the sim: [Parts with personality](../../../sims/parts-bench/index.html)

Try this:
1. Press **Everything**. Pick **Light sensor** with 6 V. Slide the light from 0 to 100. Which way does the output go?
2. Find the light level where the output is half the battery. What must the sensor's resistance be there?
3. Change the battery to 9 V without changing the light. Does the output's share of the battery change?

## Worked example

On 6 V, a sensor is on top of a 10 kΩ resistor. In a bright room it is 2 kΩ. In the dark it is 90 kΩ. Find the output in each.

1. Bright: total $= 2 + 10 = 12$ kΩ. The bottom's share is $10 / 12$.
2. $V_\text{out} = 6 \times 10 / 12 = 5$ V.
3. Dark: total $= 90 + 10 = 100$ kΩ. The share is $10 / 100$.
4. $V_\text{out} = 6 \times 10 / 100 = 0.6$ V.
5. The output is high in light and low in the dark. That is a signal another part can use.

## Your turn (faded example)

Same circuit, at dusk the sensor is 20 kΩ.

1. Total resistance: $\square$ kΩ.
2. Bottom share: $\square$.
3. $V_\text{out} = \square$ V.

<details><summary>Answer</summary>

Total 30 kΩ, share $10 / 30$, which is one third, so $V_\text{out} = 2$ V.

</details>

## Practice

1. Two equal resistors share 6 V. What is at the middle?

<details><summary>Answer</summary>

3 V.

</details>

2. A 3 kΩ resistor is on top of a 1 kΩ resistor on 8 V. Find the output.

<details><summary>Answer</summary>

$8 \times 1 / 4 = 2$ V.

</details>

3. You want a voltage that **rises** as it gets dark. Where does the light sensor go?

<details><summary>Answer</summary>

On the bottom. In the dark its resistance rises, so it takes a bigger share of the voltage.

</details>

4. Transfer. A temperature alarm should make the output rise as things warm up. Its thermistor's resistance falls when warm. Where do you put it, and what would you pick for the fixed resistor if the thermistor is 10 kΩ at the alarm temperature and you want half the supply there?

<details><summary>Answer</summary>

Put the thermistor on top, so that less resistance when warm leaves more voltage for the bottom. For half the supply the two resistances are equal, so use 10 kΩ.

</details>

## Check yourself

1. What is a voltage divider?
2. What sets the output: the resistances themselves or their shares?
3. Where is the output measured?

<details><summary>Answer</summary>

1. Two parts in series, with the output taken between them.
2. Their shares of the total.
3. Between the middle point and the − end.

</details>

## Try it outside the lesson

**One thing to do today:** on paper, share 9 V between a 10 kΩ and a 20 kΩ resistor, and check that the two shares add to 9 V.

**Worth keeping:** a divider turns a change in resistance into a change in voltage.

## Where this goes next

- [Inside a diode: what a semiconductor is](./04-inside-a-diode.md)
- [Unit 6: The transistor](../06-the-transistor/index.md), which lets that signal switch a lamp
- [Sensors on a robot](../../robots/index.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
