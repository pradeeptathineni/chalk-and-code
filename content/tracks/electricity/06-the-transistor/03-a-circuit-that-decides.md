---
id: electricity.the-transistor.a-circuit-that-decides
title: "A circuit that decides"
summary: "Combine a light sensor, a resistor and a transistor into a night light, and change it to do the opposite."
level: 4
tags: [physics, electricity, transistor, sensors]
track: electricity
unit: the-transistor
prerequisites: [electricity.the-transistor.small-controls-big, electricity.parts-with-personality.voltage-divider, electricity.parts-with-personality.sensors, electricity.parts-with-personality.inside-a-diode]
sims: [transistor-control]
sources:
  - { title: "Wikipedia, Voltage divider", url: "https://en.wikipedia.org/wiki/Voltage_divider", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Photoresistor", url: "https://en.wikipedia.org/wiki/Photoresistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Bipolar junction transistor", url: "https://en.wikipedia.org/wiki/Bipolar_junction_transistor", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 60
---

> **After this lesson you can:**
> - explain how a divider feeds a transistor's base
> - build a light that comes on in the dark
> - tune it, or reverse what it does

## From earlier lessons

- From [A small current controls a big one](./02-small-controls-big.md), unit 9: for a switch, give the base enough current, with a margin, to be fully on.
- From [Two resistors sharing a voltage](../05-parts-with-personality/03b-voltage-divider.md), unit 8: a divider turns a change in resistance into a change in voltage.
- From [Sensors](../05-parts-with-personality/03-sensors.md), unit 8: a sensor changes its resistance.
- From [Inside a diode: what a semiconductor is](../05-parts-with-personality/04-inside-a-diode.md), unit 8: a junction holds near a fixed voltage once it conducts.

Two equal resistors share 6 V. What is the voltage between them?

<details><summary>Answer</summary>

3 V.

</details>

## Start here

Some garden lights come on by themselves in the evening. What change are they noticing?

<details><summary>Answer</summary>

The light fading. You already know this one. This lesson builds the part that notices.

</details>

You have a light sensor whose resistance rises in the dark, and a transistor that turns on when its base reaches about 0.7 V. Sketch a circuit whose LED lights when you cover the sensor.

## The common wrong idea

"The sensor switches the LED off and on itself."

It feels right because you cover the sensor and the LED reacts at once.

The sensor only changes its resistance. The divider turns that into a voltage, and the transistor turns the voltage into an on or off.

## The idea

**A sensor changes, a divider turns the change into a voltage, and a transistor acts on it.**

Three stages, each doing one job:

1. **Sense**: the light sensor's resistance changes.
2. **Turn it into a signal**: a fixed resistor and the sensor form a divider, with the base in the middle.
3. **Act**: the transistor switches the LED.

For a night light, the 47 kΩ resistor goes from **+** to the base, and the sensor from the base to **−**.

- Bright: the sensor's resistance is small. The base is held below 0.7 V. The LED is off.
- Dark: the sensor's resistance is large. The base voltage would rise, so base current flows and the LED lights.

Once the base conducts, it holds itself near 0.7 V, so the divider formula works only while the transistor is off. Use it to find the tipping point. The extra current that would have raised the voltage goes into the base instead.

## Play with it

[![A small current controls a big one simulation](../../../sims/transistor-control/preview.png)](../../../sims/transistor-control/index.html?mode=night)

Open the sim: [A small current controls a big one](../../../sims/transistor-control/index.html?mode=night)

Try this:
1. Press **Night light**. Lower the light slowly. Where does the lamp begin to glow?
2. Is there a range where it is only partly on? Why might that be a problem for a switch?
3. Predict what happens if the fixed resistor and sensor trade places.
4. Set the light to 0. The sim reads "partly on", not "fully on". The most the base can get is 5.3 V through the 47 kΩ resistor: $5.3 \div 47 \approx 0.11$ mA (volts divided by kilohms give milliamps), and the sim's gain of exactly 100 turns that into 11 mA, just short of the lamp's 11.6 mA. There is no margin, which is the rule from [the last lesson](./02-small-controls-big.md). A real transistor often has a higher gain, and a smaller fixed resistor would give a margin.

**Build it:** start from lesson 1's circuit with the battery out. Remove the button and 10 kΩ. Put 47 kΩ from + to the base and the sensor from the base to −. Fit the battery and cup your hand over the sensor. If the LED never goes off, try a larger fixed resistor, such as 100 kΩ. If it never comes on, try a smaller one, such as 10 kΩ.

## Worked example

With 6 V and 47 kΩ on top, how small must the sensor's resistance be to keep the LED off?

1. The transistor stays off while the base is below 0.7 V.
2. While off, no current enters the base, so the divider formula works: $V = 6 \times R / (47000 + R)$.
3. At the tipping point $V = 0.7$. The sensor takes 0.7 V and the fixed resistor takes $6 - 0.7 = 5.3$ V.
4. In series, the voltages are in proportion to the resistances: $R / 47000 = 0.7 / 5.3$.
5. Multiply both sides by 47000: $R = 47000 \times 0.7 / 5.3 \approx 6200$ Ω. Below about 6.2 kΩ, the LED is off.

## Your turn (faded example)

Change the fixed resistor to 10 kΩ. Find the tipping point.

1. Sensor share: 0.7 V. Resistor share: $\square$ V.
2. $R / 10000 = 0.7 / \square$.
3. $R \approx \square$ Ω.

<details><summary>Answer</summary>

The resistor takes 5.3 V, so $R = 10000 \times 0.7 / 5.3 \approx 1320$ Ω. The sensor must now be very low, meaning very bright light, to turn the LED off.

</details>

## Say why

Why does the light on a sensor end up switching an LED? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The sensor's resistance changes, so the divider's voltage changes.
- Once that voltage reaches the base junction's knee, base current flows and the transistor switches the LED.

</details>

## Practice

1. In the night light, the sensor is unplugged. What happens to the LED?

<details><summary>Answer</summary>

It lights. A missing sensor is like a huge resistance, total darkness, so the 47 kΩ feeds the base.

</details>

2. A wire is put across the sensor. What happens?

<details><summary>Answer</summary>

The base is joined to −, so it is at 0 V and the LED stays off. Only the 47 kΩ carries a tiny current, so nothing is damaged.

</details>

3. How do you make the LED light in **bright** conditions instead?

<details><summary>Answer</summary>

Swap the places: sensor from + to the base, and a fixed resistor from the base to −. Keep a resistor of about 1 kΩ in series with the sensor, so bright light cannot push too much current into the base.

</details>

4. Transfer. Design a "too hot" warning with a thermistor whose resistance falls as it warms. Where does it go, and why?

<details><summary>Answer</summary>

From + to the base, with a 1 kΩ protection resistor, and a fixed resistor from the base to −. As it warms, its resistance falls, the base voltage rises past 0.7 V and the LED or buzzer comes on. Pick the fixed resistor by the tipping-point method, using the thermistor's resistance at your warning temperature. Test with warm hands, not flames or boiling water.

</details>

## Check yourself

1. What are the three stages?
2. Which way does a light sensor's resistance change in the dark?
3. How do you reverse the night light?

<details><summary>Answer</summary>

1. Sense, make a signal, act.
2. It rises.
3. Swap the sensor and the fixed resistor, keeping the base protected.

</details>

## Try it outside the lesson

**One thing to do today:** watch or think of one light that turns itself on, and name its three stages: sense, signal, act.

**Worth keeping:** sense, make a signal, act.

## Where this goes next

- [Unit 7: From switches to computers](../07-from-switches-to-computers/index.md), where one switch's output becomes another's input
- [Python that reads sensors on a robot](../../robots/index.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
