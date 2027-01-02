---
id: electricity.the-transistor.switch-with-no-moving-parts
title: "A switch with no moving parts"
summary: "See how a trickle into a thin layer of silicon opens the way for a bigger current, and use it to switch an LED."
level: 3
tags: [physics, electricity, transistor]
track: electricity
unit: the-transistor
prerequisites: [electricity.parts-with-personality.inside-a-diode, electricity.voltage-current-resistance.ohms-law, electricity.voltage-current-resistance.led-resistor]
sims: [transistor-control]
sources:
  - { title: "Wikipedia, Bipolar junction transistor", url: "https://en.wikipedia.org/wiki/Bipolar_junction_transistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, 2N3904", url: "https://en.wikipedia.org/wiki/2N3904", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - explain how a small base current lets a bigger current through
> - say why nothing flows until the base is about 0.7 V above the emitter
> - build a one-transistor switch for an LED

## From earlier lessons

- From [Inside a diode: what a semiconductor is](../05-parts-with-personality/04-inside-a-diode.md), unit 8: N-type silicon has spare electrons and P-type has holes. Where they meet, an empty layer blocks current until about 0.6 to 0.8 V closes it. Turned around, the layer widens and blocks.
- From [Ohm's law](../04-voltage-current-resistance/02-ohms-law.md), unit 5: current = voltage ÷ resistance, using the voltage across that part.
- From [Choosing a resistor for an LED](../04-voltage-current-resistance/03-led-resistor.md), unit 5: an LED cannot limit its own current, so a resistor in series must.

Before you go on: a silicon diode and a resistor are in series on a 0.3 V supply, the conducting way round. Does much current flow?

<details><summary>Answer</summary>

Almost none. 0.3 V is not enough to close the empty layer. If that was new, open the first lesson above, then come back.

</details>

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

**A small current into the base opens the way for a bigger current from collector to emitter.**

### What is inside

A diode is two layers, P and N. An **NPN transistor** is three: N, then a very thin slice of P, then N again. Each layer has a leg.

| Leg | Layer | Job |
|---|---|---|
| **emitter** (E) | N, packed with spare electrons | sends electrons in |
| **base** (B) | P, very thin | the control |
| **collector** (C) | N | gathers electrons up |

### Off

Join the collector to the battery's + (through a lamp) and the emitter to −, and leave the base alone. There are two junctions in the way, like two diodes facing opposite ways. The one at the collector is turned the blocking way, and its empty layer is wide. Nothing flows. The lamp is dark.

### On

From base to emitter is P to N: a diode. So what must the base's voltage be before current flows in it?

<details><summary>Answer</summary>

About **0.7 V** above the emitter. That closes the empty layer between them, just as it does in any silicon diode.

</details>

Now electrons pour out of the emitter into the base, heading for the base's leg. But the base is so thin that hardly any of them get there. Nearly all drift straight across it and reach the edge of the collector, where the battery's + pulls them through. In a typical small transistor, for each electron that leaves by the base, 100 or more go through to the collector.

So the two currents come as a pair. Hold back the small one and the big one stops, because no electrons are entering. That is what makes the base a control.

Current direction is drawn the other way from the electrons, from + to −. So on a diagram you'll see the big current go **in at the collector and out at the emitter**, with the small one going in at the base.

### Why the base needs a resistor

A diode's **knee** is the voltage where its current takes off, about 0.7 V here. Past the knee, a diode's current shoots up with hardly any more voltage. The base is no different, so, like an LED, it needs a resistor in series to limit its current.

### As a switch

We wire the lamp between + and the collector, and the emitter to −. The transistor is a **switch** on the lamp's way back to the battery, and the lamp's energy all comes from the battery. No part moves, so it can switch millions of times a second and does not wear out the way metal contacts do.

On a 2N3904, hold the flat side toward you with the legs down. From left to right they are emitter, base, collector. Other transistors differ, so check the datasheet.

## Play with it

[![A small current controls a big one simulation](../../../sims/transistor-control/preview.png)](../../../sims/transistor-control/index.html)

Open the sim: [A small current controls a big one](../../../sims/transistor-control/index.html)

Try this:
1. In **You control it**, set the base resistor to 10 kΩ. Predict the input voltage where the lamp first stirs. Raise the input from 0 V slowly and check. Which junction were you closing?
2. Watch the blue dots and the yellow dots. Which path carries more, and why don't the two share equally?
3. Predict what the lamp does if you leave the input at 5 V and tick **Pull the base wire out**. Try it. What broke the lamp's path?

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

## Say why

The lamp's battery is connected the whole time, but the lamp stays dark until a small current goes into the base. Why does nothing flow before, and why does so much flow after?

<details><summary>Compare with a model answer</summary>

- Before: the junction between base and emitter is shut, so no electrons enter the base, and the collector's junction is turned the blocking way.
- After: about 0.7 V on the base closes the empty layer, and electrons pour in from the emitter.
- The base is so thin that nearly all of them cross to the collector, and only a few leave by the base. So a small base current goes with a much bigger collector current.
- The battery supplies the energy.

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

1. Which two legs behave like a silicon diode, and what follows from that?
2. Why is the collector's current so much bigger than the base's?
3. Where does the lamp's energy come from?

<details><summary>Answer</summary>

1. Base and emitter. So nothing much happens until the base is about 0.7 V above the emitter, and the base needs a resistor.
2. The base is so thin that nearly all the electrons cross it to the collector.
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
