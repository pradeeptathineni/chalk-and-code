---
id: electricity.parts-with-personality.leds
title: "LEDs: one way, and not too much"
summary: "Identify an LED's two sides and read the two numbers that keep it safe."
level: 2
tags: [physics, electricity, led]
track: electricity
unit: parts-with-personality
prerequisites: [electricity.voltage-current-resistance.led-resistor, electricity.voltage-current-resistance.ohms-law, electricity.series-and-parallel.series]
sims: [parts-bench]
sources:
  - { title: "Wikipedia, Light-emitting diode", url: "https://en.wikipedia.org/wiki/Light-emitting_diode", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Datasheet", url: "https://en.wikipedia.org/wiki/Datasheet", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - find the + and − sides of an LED
> - explain what a diode does
> - read forward voltage and maximum current from a part's information
> - compare an LED with a filament bulb

## From earlier lessons

- From [Choosing a resistor for an LED](../04-voltage-current-resistance/03-led-resistor.md), unit 5: a resistor in series takes the leftover voltage and so sets the current.
- From [Ohm's law](../04-voltage-current-resistance/02-ohms-law.md), unit 5: voltage = current × resistance.
- From [Bulbs in series](../03-series-and-parallel/01-series.md), unit 4: one loop has one current.

A 5 V supply feeds an LED that holds 2 V, through 300 ohms. What current flows?

<details><summary>Answer</summary>

0.01 A, because the resistor gets 3 V.

</details>

## Start here

A turnstile lets people walk in one direction only. Can you walk back out through it?

<details><summary>Answer</summary>

No. You already know this one: some things let traffic through one way. An LED does that with current.

</details>

You have a bulb and an LED that look about the same size. You turn each one around in the circuit. Predict what happens to each.

## The common wrong idea

"An LED works either way round, like a bulb."

It feels right because a small bulb glows whichever way you connect it. An LED lets current through one way only. Swap its two legs and it goes dark. Swap them back and it lights.

## The idea

**An LED lets current through one way only, and lights when it does.**

An LED is a **light-emitting diode**. A **diode** lets current through one way only.

| Side | Name | How to tell |
|---|---|---|
| + | **anode** | longer leg |
| − | **cathode** | shorter leg, flat spot on the rim |

The current direction goes from anode to cathode. In the circuit symbol, the triangle points that way.

Two numbers describe what it needs. Sellers list them in a **datasheet**, a page of facts about the part.

- **Forward voltage** $V_f$: about what it takes while lit, such as 2.0 V.
- **Maximum current**: do not go above it, often 20 mA for a small LED.

Compare with a filament bulb:

| | Bulb | LED |
|---|---|---|
| direction matters | no | yes |
| needs a series resistor | no, if matched to the battery | yes, or a circuit that limits current |
| how it makes light | a filament glows hot | charges give out light as they cross a junction in the material |
| energy wasted as heat | much | much less |

## Play with it

[![Parts with personality simulation](../../../sims/parts-bench/preview.png)](../../../sims/parts-bench/index.html)

Open the sim: [Parts with personality](../../../sims/parts-bench/index.html)

The sim's LED comes with a 330 Ω resistor.

Try this:
1. Press **Everything**. Pick **LED** at 3 V. Tick **Swap the part's two leads**. What is the current now?
2. Swap back. Lower the voltage until it goes dark. At about what voltage?
3. Raise it to 9 V. What does the sim warn you about, and what would you change? Wait a few seconds and see.
4. Press **1** and clip the LED up yourself.

## Worked example

A bag says: "Red LED, $V_f$ 2.0 V, 20 mA max." You have two AA cells and a 330 Ω resistor. Is it safe and will it light?

1. The supply is 3 V, above 2.0 V, so there is enough push to light it.
2. The LED takes about 2.0 V, so the resistor gets the rest: $3 - 2 = 1$ V.
3. Current is the resistor's volts divided by its ohms: $1 / 330 \approx 0.0030$ A, about 3 mA. The LED is in the same loop, so it gets this current too.
4. 3 mA is far below 20 mA, so it is safe. It will glow, though not at full strength.

## Your turn (faded example)

The same LED on 9 V with the 330 Ω resistor.

1. Resistor's share: $\square$ V.
2. Current: $\square$ mA.
3. Safe? $\square$

<details><summary>Answer</summary>

The share is $9 - 2 = 7$ V and the current is $7 / 330 \approx 0.021$ A, about 21 mA. That is just over the 20 mA limit. Use a bigger resistor, such as 470 Ω, which gives about 15 mA.

</details>

## Say why

Why does an LED need a resistor beside it in the same loop? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The LED keeps a nearly fixed voltage and can't limit the current itself.
- The resistor takes the rest of the voltage and sets the current for the whole loop.

</details>

## Practice

1. Which leg is usually the anode?

<details><summary>Answer</summary>

The longer one.

</details>

2. The legs have been trimmed to the same length. How else can you find the cathode?

<details><summary>Answer</summary>

Look for the flat spot on the plastic rim. Or try it with a resistor in the loop: it lights only one way round, and on two AA cells, trying the wrong way does it no harm.

</details>

3. A blue LED, $V_f$ 3.0 V, is on two AA cells with a resistor. It hardly glows. Why?

<details><summary>Answer</summary>

The supply is only 3 V, about equal to what the LED takes, so almost nothing is left to drive current. It needs more voltage.

</details>

4. Transfer. A night light must show whether a toy's battery was put in the right way. How could two LEDs and two resistors do it?

<details><summary>Answer</summary>

Connect a green LED with its resistor one way across the battery leads, and a red LED with its resistor the opposite way. The right way round lights only green. A backwards battery lights only red.

</details>

## Check yourself

1. What does a diode do?
2. An LED with a resistor stays dark on two AA cells. What do you try first?
3. Which needs a resistor to protect it, a matched bulb or an LED?

<details><summary>Answer</summary>

1. Lets current through one way only.
2. Turn it round. It lets current through one way only.
3. The LED.

</details>

## Try it outside the lesson

**One thing to do today:** find one small indicator light near you and say what it is telling you.

**Worth keeping:** an LED is a one-way part: longer leg to +.

## Where this goes next

- [Inside a diode: what a semiconductor is](./04-inside-a-diode.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
