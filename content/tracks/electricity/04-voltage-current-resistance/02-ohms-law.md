---
id: electricity.voltage-current-resistance.ohms-law
title: "Ohm's law"
summary: "Use V = I × R to find voltage, current or resistance, with units that match."
level: 2
tags: [physics, electricity, ohms-law]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.voltage-current-resistance.water-pipe-picture]
sims: [ohms-law]
sources:
  - { title: "OpenStax College Physics 2e, 20.2 Ohm's Law: Resistance and Simple Circuits", url: "https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 21.1 Resistors in Series and Parallel", url: "https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - rearrange $V = I \times R$ to find the missing quantity
> - convert milliamps and kilohms before calculating
> - add resistances in series

## Start here

One person pushes a loaded cart, then two people push it together. With which does it get moving faster?

<details><summary>Answer</summary>

With two. You already know this one: more push, more movement. Volts are the push in this lesson.

</details>

A resistor passes 10 mA on 2 V, 20 mA on 4 V, and 30 mA on 6 V. Predict the current at 9 V. What number stays the same in every pair?

## The common wrong idea

"The current is just the number on the battery."

It feels right because the only number you see on a battery seems to say what it gives out.

The battery sets the voltage. The current depends on what you connect to it. The same 3 V can push a tiny current through a large resistance and a big one through a small resistance.

## The idea

**For a resistor, the current grows in step with the voltage across it: voltage = current × resistance.**

For a resistor at a steady temperature, current is proportional to voltage: double one and the other doubles. This is **Ohm's law**:

$$V = I \times R$$

Three ways to use it:

| Find | Use |
|---|---|
| voltage | $V = I \times R$ |
| current | $I = V / R$ |
| resistance | $R = V / I$ |

Use volts, amps and ohms together. So 20 mA is 0.02 A, and 1 kΩ is 1000 Ω. A handy pair: volts divided by kilohms gives milliamps.

$V$ means the voltage **across that part**, not just the battery's number. In a series circuit, resistances add: $R = R_1 + R_2$.

Not everything obeys the law. A bulb's resistance rises as it heats, and an LED behaves quite differently, as a later lesson on LEDs shows.

## Play with it

[![Volts, amps and ohms simulation](../../../sims/ohms-law/preview.png)](../../../sims/ohms-law/index.html)

Open the sim: [Volts, amps and ohms](../../../sims/ohms-law/index.html)

Try this:
1. Set 100 Ω. Read the current at 2 V, 4 V and 6 V. What is the pattern?
2. Set 3 V. Read the current at 100 Ω and at 200 Ω.
3. Find two different settings that both give 20 mA. Predict a third before you set it.

## Worked example

A 9 V battery is connected to a 450 Ω resistor. What current flows?

1. Name what you know: $V = 9$ V and $R = 450$ Ω. All 9 V is across the one resistor.
2. You want current, so use $I = V / R$.
3. $I = 9 / 450 = 0.02$ A.
4. Change to milliamps: $0.02 \times 1000 = 20$ mA.
5. Check: $0.02 \times 450 = 9$ V.

## Your turn (faded example)

A resistor carries 15 mA with 3 V across it. Find its resistance.

1. 15 mA is $\square$ A.
2. $R = V / I = \square / \square$.
3. $R = \square$ Ω.

<details><summary>Answer</summary>

15 mA is 0.015 A, so $R = 3 / 0.015 = 200$ Ω.

</details>

## Practice

1. 6 V across 300 Ω. Find the current in mA.

<details><summary>Answer</summary>

$6 / 300 = 0.02$ A, which is 20 mA.

</details>

2. 5 mA flows through a 1 kΩ resistor. What voltage is across it?

<details><summary>Answer</summary>

$0.005 \times 1000 = 5$ V.

</details>

3. A 100 Ω and a 200 Ω resistor are in series on 6 V. Find the current and the voltage across each.

<details><summary>Answer</summary>

Total $R = 300$ Ω, so $I = 6 / 300 = 0.02$ A. Across the 100 Ω: $0.02 \times 100 = 2$ V. Across the 200 Ω: $0.02 \times 200 = 4$ V. The two add to 6 V.

</details>

4. Transfer. Two 100 Ω resistors are in parallel on 6 V. What does the battery supply, and what single resistor would draw the same?

<details><summary>Answer</summary>

Each has 6 V, so each draws 0.06 A, and the battery supplies 0.12 A. One resistor drawing that is $6 / 0.12 = 50$ Ω. Two equal resistors in parallel act like half of one.

</details>

## Check yourself

1. Write Ohm's law.
2. What is 40 mA in amps?
3. What happens to current if resistance doubles at the same voltage?

<details><summary>Answer</summary>

1. $V = I \times R$.
2. 0.04 A.
3. It halves.

</details>

## Try it outside the lesson

**One thing to do today:** read the volts printed on one battery, and say what current it would push through 100 Ω. Work it out on paper, without connecting anything.

**Worth keeping:** voltage = current × resistance, using volts, amps and ohms together.

## Where this goes next

- [What sets a wire's resistance](./02b-what-sets-resistance.md)
- [Choosing a resistor for an LED](./03-led-resistor.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
