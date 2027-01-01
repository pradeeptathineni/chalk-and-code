---
id: electricity.the-transistor.switch-with-no-moving-parts
title: "A switch with no moving parts"
summary: "Name a transistor's three legs and use one to switch an LED from a small signal."
level: 3
tags: [physics, electricity, transistor]
track: electricity
unit: the-transistor
prerequisites: [electricity.parts-with-personality.sensors]
sims: [transistor-control]
sources:
  - { title: "Wikipedia, Bipolar junction transistor", url: "https://en.wikipedia.org/wiki/Bipolar_junction_transistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, 2N3904", url: "https://en.wikipedia.org/wiki/2N3904", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - name the base, collector and emitter
> - say what turns an NPN transistor on
> - build a one-transistor switch for an LED

## Start here

You turn a faucet handle a little and a strong stream comes out. Does the water come from your hand, or from the pipe?

<details><summary>Answer</summary>

From the pipe. You already know this one: your hand only controls it. A transistor works the same way.

</details>

A push button turns on a lamp because a finger moves a piece of metal. Now imagine the thing that should turn the lamp on is another circuit, with no fingers. What would a switch need to have?

## The common wrong idea

"A transistor makes electricity or adds energy."

It feels right because a tiny base current seems to produce a much bigger one.

It adds nothing. The energy comes from the battery. Take the battery away and the lamp stays dark. The transistor only decides how much the battery's current gets through.

## The idea

**A small current into the base switches on a bigger current from collector to emitter.**

The **NPN transistor** has three legs.

| Leg | Job |
|---|---|
| **collector** (C) | where the big current comes in |
| **base** (B) | the control |
| **emitter** (E) | where the current leaves |

- No current into the base: the path from C to E is **off**.
- A small current into the base: C to E **conducts**.

To get current into the base, its voltage must be about **0.7 V** above the emitter. Always put a resistor on the base to limit that current.

We wire the lamp between + and the collector, and the emitter to −. This transistor is a **switch** on the lamp's way back to the battery. No part moves, so it can switch millions of times a second and does not wear out the way metal contacts do.

On a 2N3904, hold the flat side toward you with the legs down. From left to right they are emitter, base, collector. Other transistors differ, so check the datasheet.

## Play with it

[![A small current controls a big one simulation](../../../sims/transistor-control/preview.png)](../../../sims/transistor-control/index.html)

Open the sim: [A small current controls a big one](../../../sims/transistor-control/index.html)

Try this:
1. In **You control it**, set the base resistor to 10 kΩ. Raise the input from 0 V slowly. At about what voltage does anything happen?
2. Watch the blue dots and the yellow dots. Which path carries more?
3. Return the input to 0 V. Is the lamp's path broken, and what broke it?

**Build it** with the battery out:
1. Push the transistor's three legs into three different rows of the breadboard (a plastic board with rows of holes that join parts without solder).
2. Emitter to the battery's −.
3. From +, a 330 Ω resistor, then the LED (long leg toward +), then the collector.
4. From +, the push button, then a 10 kΩ resistor, then the base.
5. Check every row, then fit the battery. Press the button.

## Worked example

In the circuit above, with a 6 V battery, how much current goes into the base when the button is pressed?

1. The base sits about 0.7 V above the emitter, and the emitter is at 0 V.
2. So the resistor has $6 - 0.7 = 5.3$ V across it.
3. Ohm's law: $I = 5.3 / 10000 = 0.00053$ A, or 0.53 mA.
4. That is tiny. The lit LED takes about 2 V, leaving the rest for the 330 Ω resistor. So the LED's path carries about $(6 - 2) / 330 \approx 0.012$ A, or 12 mA. (A fully on transistor takes a small part of a volt, so it is a little less.)

## Your turn (faded example)

Use a 4.5 V battery with the same 10 kΩ base resistor.

1. Voltage across the base resistor: $\square$ V.
2. Base current: $\square$ mA.
3. With the button up, base current is $\square$, so the LED is $\square$.

<details><summary>Answer</summary>

$4.5 - 0.7 = 3.8$ V, so the current is $3.8 / 10000 = 0.00038$ A, or 0.38 mA. With the button up there is no base current, so the LED is off.

</details>

## Practice

1. Which leg is the control?

<details><summary>Answer</summary>

The base.

</details>

2. An input of 0.3 V is connected to the base through a resistor. Is the transistor on?

<details><summary>Answer</summary>

No, or so barely that you can treat it as off. It needs about 0.7 V.

</details>

3. Why must the base have a resistor?

<details><summary>Answer</summary>

Between base and emitter, the current rises very steeply once past 0.7 V. Without a resistor, a large current could flow and destroy the transistor.

</details>

4. Transfer. The LED never lights, even with the button pressed. List three things to check.

<details><summary>Answer</summary>

Any three: the LED's direction, the order of the transistor's legs, that each leg is in its own row, that the emitter reaches −, that the button's two used pins really join when pressed, and that the cells are fresh and the right way round.

</details>

## Check yourself

1. Name the three legs.
2. What turns the transistor on?
3. Where does the lamp's energy come from?

<details><summary>Answer</summary>

1. Base, collector, emitter.
2. A small current into the base, needing about 0.7 V.
3. The battery.

</details>

## Try it outside the lesson

**One thing to do today:** find something that switches on without a finger pressing anything, and name what you think controls it.

**Worth keeping:** the base controls, and the battery supplies the energy.

## Where this goes next

- [A small current controls a big one](./02-small-controls-big.md)
- [The transistor as a switch](../../logic-and-circuits/07-gates-from-transistors/01-transistor-as-a-switch.md) covers the MOSFET, a cousin controlled by voltage

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
