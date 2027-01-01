---
id: electricity.parts-with-personality.sensors
title: "Sensors"
summary: "Turn a change in light into a change in voltage with a light sensor and a resistor."
level: 3
tags: [physics, electricity, sensors]
track: electricity
unit: parts-with-personality
prerequisites: [electricity.parts-with-personality.motors-and-buzzers]
sims: [parts-bench]
sources:
  - { title: "Wikipedia, Photoresistor", url: "https://en.wikipedia.org/wiki/Photoresistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Thermistor", url: "https://en.wikipedia.org/wiki/Thermistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Voltage divider", url: "https://en.wikipedia.org/wiki/Voltage_divider", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - say what a light sensor and a temperature sensor change
> - work out the voltage between two series resistors
> - decide which end to put the sensor for the result you want

## Start here

Your eyes narrow in bright sun and open wide in a dark room. Does your eye react to how much light there is?

<details><summary>Answer</summary>

Yes. You already know this one: something that changes with the light can be used to notice it.

</details>

A street lamp comes on by itself at dusk. Nobody presses anything. What must the circuit be able to notice, and what could it turn that into?

## The common wrong idea

"A sensor sends out a message saying how bright it is."

It feels right because people talk about sensors "telling" a robot things.

The sensors here send nothing. Each is a part whose **resistance changes**. The rest of the circuit turns that change into a voltage.

## The idea

- A **photoresistor** (light sensor) has **less** resistance in bright light.
- A common kind of **thermistor** (temperature sensor) has less resistance when warmer.

Put a sensor in series with a fixed resistor. The two share the supply voltage in proportion to their resistances. This is a **voltage divider**:

$$V_\text{out} = V \times \frac{R_\text{bottom}}{R_\text{top} + R_\text{bottom}}$$

$V_\text{out}$ is measured between the middle point and the − end. With the light sensor on **top** and a fixed resistor on the **bottom**, more light means a smaller top resistance, so the output **rises**. Swap them and the output falls with light.

## Play with it

[![Parts with personality simulation](../../../sims/parts-bench/preview.png)](../../../sims/parts-bench/index.html?mode=light)

Open the sim: [Parts with personality](../../../sims/parts-bench/index.html?mode=light)

Try this:
1. Pick **Light sensor** with 6 V. Slide the light from 0 to 100. Which way does the output go?
2. Find the light level where the output is half the battery. What must the sensor's resistance be there?
3. Change the battery to 9 V without changing the light. Does the output's share of the battery change?

**Feel the change.** Connect two AA cells, the sensor, a red LED and a 330 Ω resistor in one loop. Fit a short cardboard tube over the sensor, so you can shine a flashlight down it while the LED stays in shade. Then cover the tube. If your sensor's resistance falls low enough, the LED glows faintly in the light and goes out when covered. Little voltage is left over, so do not expect much. [Unit 6](../06-the-transistor/index.md) makes it strong.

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

1. What does a photoresistor do in bright light?
2. What is a voltage divider?
3. What sets the output: the resistances themselves or their shares?

<details><summary>Answer</summary>

1. Its resistance falls.
2. Two parts in series, with the output taken between them.
3. Their shares of the total.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing that reacts on its own, such as a night light or an automatic door, and say what it must be noticing.

**Worth keeping:** a sensor changes its resistance, and a divider turns that change into a voltage.

## Where this goes next

- [Inside a diode: what a semiconductor is](./04-inside-a-diode.md)
- [Unit 6: The transistor](../06-the-transistor/index.md), which lets that signal switch a lamp
- [Sensors on a robot](../../robots/index.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
