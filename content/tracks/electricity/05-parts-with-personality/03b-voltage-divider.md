---
id: electricity.parts-with-personality.voltage-divider
title: "Two resistors sharing a voltage"
summary: "Work out from Ohm's law how two series resistors share a voltage, and turn a sensor's change into a changing voltage."
level: 3
tags: [physics, electricity, voltage-divider, sensors]
track: electricity
unit: parts-with-personality
prerequisites: [electricity.series-and-parallel.series, electricity.voltage-current-resistance.ohms-law, electricity.voltage-current-resistance.loop-rule, electricity.parts-with-personality.sensors]
sims: [parts-bench]
sources:
  - { title: "Wikipedia, Voltage divider", url: "https://en.wikipedia.org/wiki/Voltage_divider", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - explain why two series resistors share a voltage in proportion to their resistances
> - work out the voltage between them
> - choose which end to put a sensor for the result you want, and say why

## From earlier lessons

- From [Bulbs in series](../03-series-and-parallel/01-series.md), unit 4: one path, one current. Everything in series carries the same current.
- From [Ohm's law](../04-voltage-current-resistance/02-ohms-law.md), unit 5: the voltage across a resistor = current × resistance, and in series the resistances add.
- From [The loop rule: every loop adds to zero](../04-voltage-current-resistance/06b-loop-rule.md), unit 5: up equals down around every loop, so the voltages across the parts add up to the battery's.
- From [Sensors](./03-sensors.md), unit 8: a light sensor has less resistance in brighter light.

Before you go on: 0.5 mA flows through a 2 kΩ resistor and then through a 10 kΩ resistor. What is the voltage across each? (Milliamps times kilohms gives volts.)

<details><summary>Answer</summary>

1 V and 5 V. The current is the same in both, so the bigger resistance takes the bigger voltage. That is the whole idea of this lesson. If it was new, open the second lesson above, then come back.

</details>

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

**Two resistors in series carry the same current, so each takes voltage in proportion to its resistance.**

You can work the whole thing out from the rules above. Put 2 kΩ on top and 10 kΩ on the bottom, across 6 V:

1. **One current.** The total resistance is 2 + 10 = 12 kΩ, so the current is 6 ÷ 12 = 0.5 mA, and it is the same in both.
2. **Each one's voltage.** The top takes 0.5 × 2 = 1 V. The bottom takes 0.5 × 10 = 5 V.
3. **Check.** 1 + 5 = 6 V. Up equals down around the loop.

The bottom has 10 of the 12 kΩ, and it gets 5 of the 6 V. That is the same share, because the same current multiplies both resistances.

This pair is a **voltage divider**, and its output, $V_\text{out}$, is measured between the middle point and the − end, so it is the bottom resistor's voltage. Steps 1 and 2 in one line:

$$V_\text{out} = I \times R_\text{bottom} = V \times \frac{R_\text{bottom}}{R_\text{top} + R_\text{bottom}}$$

This counts on nearly all the current going down through the bottom resistor. If the next part of the circuit takes much of it at the middle point, the output sags.

### Put a sensor in it

Put a light sensor on **top** and a fixed resistor on the **bottom**. The room gets brighter. Work out which way the output goes before you open the answer: what happens to the sensor, then to the current, then to the bottom's voltage?

<details><summary>Answer</summary>

It **rises**. The sensor's resistance falls, so the total falls and the current goes up. The bottom resistor hasn't changed, and more current through it means more voltage across it.

</details>

Now swap them, with the sensor on the bottom. The output is the sensor's own voltage. In bright light the sensor has a smaller share of the resistance, so the output **falls**. Where you put the sensor decides what the circuit says.

## Play with it

[![Parts with personality simulation](../../../sims/parts-bench/preview.png)](../../../sims/parts-bench/index.html)

Open the sim: [Parts with personality](../../../sims/parts-bench/index.html)

The sensor is on top here, and a 10 kΩ resistor is on the bottom.

Try this:
1. Press **Everything**. Pick **Light sensor** with 6 V. Predict which way the output goes as the light goes from 0 to 100. Slide it.
2. Find the light level where the output is half the battery. Without a meter, what must the sensor's resistance be there, and how do you know?
3. Leave the light alone and predict the output on 9 V. Then change the battery. What stayed the same: the output, or its share of the battery?
4. Read the current and the output at one setting. Multiply the current in mA by 10 kΩ. What do you get, and why?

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

## Say why

Design a divider whose output **rises** as a room gets dark, using a light sensor and a 10 kΩ resistor. Say where each part goes and why the output rises.

<details><summary>Compare with a model answer</summary>

- The sensor goes on the bottom and the 10 kΩ resistor on top, with the output across the sensor.
- In the dark the sensor's resistance rises, so it has a bigger share of the total resistance.
- Both carry the same current, so a bigger share of the resistance means a bigger share of the voltage, and the output rises.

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

1. Why does the bigger of two series resistors take more of the voltage?
2. What sets the output: the resistances themselves or their shares?
3. A sensor on top has its resistance fall. Why does the voltage across the fixed bottom resistor rise?

<details><summary>Answer</summary>

1. Both carry the same current, and voltage is current times resistance.
2. Their shares of the total.
3. The total resistance falls, so more current flows, and more current through the same resistor means more voltage across it.

</details>

## Try it outside the lesson

**One thing to do today:** on paper, share 9 V between a 10 kΩ and a 20 kΩ resistor, and check that the two shares add to 9 V.

**Worth keeping:** a divider turns a change in resistance into a change in voltage.

## Where this goes next

- [Inside a battery: why it pushes, runs flat and recharges](./05-inside-a-battery.md)
- [Unit 6: The transistor](../06-the-transistor/index.md), which lets that signal switch a lamp
- [Sensors on a robot](../../robots/index.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
