---
id: electricity.the-transistor.small-controls-big
title: "A small current controls a big one"
summary: "Use a transistor's gain to choose a base resistor that switches a load fully on."
level: 3
tags: [physics, electricity, transistor]
track: electricity
unit: the-transistor
prerequisites: [electricity.the-transistor.switch-with-no-moving-parts, electricity.voltage-current-resistance.ohms-law, electricity.parts-with-personality.inside-a-diode, electricity.voltage-current-resistance.power-and-energy]
sims: [transistor-control]
sources:
  - { title: "Wikipedia, Bipolar junction transistor (current gain)", url: "https://en.wikipedia.org/wiki/Bipolar_junction_transistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Flyback diode", url: "https://en.wikipedia.org/wiki/Flyback_diode", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - explain current gain
> - tell partly on from fully on
> - choose a base resistor with a safety margin

## From earlier lessons

- From [A switch with no moving parts](./01-switch-with-no-moving-parts.md), unit 9: the base controls, and the battery supplies the energy.
- From [Ohm's law](../04-voltage-current-resistance/02-ohms-law.md), unit 5: voltage = current × resistance, so a loop has a largest current it can carry.
- From [Inside a diode: what a semiconductor is](../05-parts-with-personality/04-inside-a-diode.md), unit 8: a junction passes current one way once the voltage across it is high enough.
- From [Power: how fast energy is used](../04-voltage-current-resistance/04-power-and-energy.md), unit 5: power = voltage × current, and it heats the part.

A 6 V battery drives a 60 ohm lamp. What is the most current it can get?

<details><summary>Answer</summary>

0.1 A.

</details>

## Start here

A light tap on a wall switch turns on a large lamp. Does your finger supply the lamp's energy?

<details><summary>Answer</summary>

No. You already know this one: something small can be in charge of something big.

</details>

A sensor can supply only a tiny current. A lamp needs a hundred times more. How can the tiny one be in charge of the big one without supplying it?

## The common wrong idea

"More base current always means more lamp current."

It feels right because over the first part of the range, it is true.

Only up to a point. The lamp and battery set a ceiling. Once the transistor is fully on, extra base current changes nothing you can see.

## The idea

**While partly on, a transistor's collector current is many times its base current, and fully on, the lamp and battery set the limit.**

While partly on, the collector current is many times the base current. That number is the **current gain**:

$$I_C \approx \text{gain} \times I_B$$

A small transistor's gain is often around 100 or more, but it varies from part to part and with conditions.

When the base current is large enough, the transistor is **fully on**, also called **saturated**. The lamp and the battery then set the current.

For a switch we want fully on or fully off. In between, the transistor itself gets warm. So give the base about two or more times the current that the gain says is needed. That margin covers a weak transistor.

A motor, or the coil of wire in a relay (a switch worked by a magnet), gives a voltage kick when switched off. Put a **flyback diode** across it, pointing toward +, to protect the transistor. It gives the kick's current a loop to flow round, so the voltage can't climb high enough to damage the transistor.

## Play with it

[![A small current controls a big one simulation](../../../sims/transistor-control/preview.png)](../../../sims/transistor-control/index.html)

Open the sim: [A small current controls a big one](../../../sims/transistor-control/index.html)

The sim's gain is exactly 100 and its lamp takes at most about 11.6 mA.

Try this:
1. Press **You control it**, then set the input to 5 V and the base resistor to 100 kΩ. What is **Times bigger**? Is it fully on?
2. Lower the resistor until the transistor reads fully on. Keep going. Does the lamp current keep rising?
3. Find the input voltage that gives about half of 11.6 mA with 10 kΩ.

## Worked example

A lamp needs 50 mA. The gain is 100. The signal is 5 V. Choose a base resistor.

1. Least base current: the gain multiplies the base current, so divide the lamp current by it. $50 / 100 = 0.5$ mA.
2. Allow a margin, because gain varies. Aim for about 1 mA.
3. The base sits at about 0.7 V, so the resistor has the rest: $5 - 0.7 = 4.3$ V.
4. Ohm's law, with 1 mA as 0.001 A: $R = 4.3 / 0.001 = 4300$ Ω.
5. A common value nearby is 4.7 kΩ. It gives $4.3 / 4700 \approx 0.00091$ A, which is 0.91 mA. That could drive 91 mA, well over the 50 mA needed. So it is fully on.

## Your turn (faded example)

A lamp needs 20 mA, the gain is 100 and the signal is 3 V.

1. Least base current: $\square$ mA.
2. With margin, aim for 0.5 mA. Voltage across the resistor: $\square$ V.
3. $R = \square$ Ω.

<details><summary>Answer</summary>

The least is $20 / 100 = 0.2$ mA. The resistor has $3 - 0.7 = 2.3$ V, so $R = 2.3 / 0.0005 = 4600$ Ω. Use 4.7 kΩ, giving about 0.49 mA.

</details>

## Say why

Why does extra base current stop mattering at some point? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The collector current follows the gain times the base current only up to a ceiling.
- The battery and the lamp's resistance set that ceiling.

</details>

## Practice

1. Base current 0.3 mA, gain 100, partly on. Collector current?

<details><summary>Answer</summary>

$100 \times 0.3 = 30$ mA.

</details>

2. The same transistor has a lamp that can take only 20 mA from the battery. Base current is 1 mA. Collector current?

<details><summary>Answer</summary>

20 mA. The gain would allow 100 mA, but the lamp and battery set the limit. The transistor is saturated.

</details>

3. Input 5 V, base resistor 47 kΩ, gain 100. Find the collector current if the lamp allows up to 50 mA.

<details><summary>Answer</summary>

$I_B = 4.3 / 47000 \approx 0.0000915$ A, which is 0.0915 mA, so $I_C \approx 9.1$ mA. That is partly on.

</details>

4. Transfer. A buzzer needs 30 mA. The signal can safely give 4 mA at most, at 3.3 V, and the gain is 100. Is a transistor switch possible, and what resistor would give about 1 mA?

<details><summary>Answer</summary>

Yes. It needs at least 0.3 mA of base current. For 1 mA: $(3.3 - 0.7) / 0.001 = 2600$ Ω, so 2.7 kΩ gives about 0.96 mA, well within the 4 mA limit and over three times the minimum.

</details>

## Check yourself

1. What is current gain?
2. What does saturated mean?
3. Why add a margin to the base current?

<details><summary>Answer</summary>

1. How many times bigger the collector current is than the base current while partly on.
2. Fully on: more base current no longer raises the collector current.
3. Gain varies between parts, and you want it fully on anyway.

</details>

## Try it outside the lesson

**One thing to do today:** name one small control near you that runs something bigger, and say where the energy really comes from.

**Worth keeping:** for a switch, give the base enough current, with a margin, to be fully on.

## Where this goes next

- [A circuit that decides](./03-a-circuit-that-decides.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
