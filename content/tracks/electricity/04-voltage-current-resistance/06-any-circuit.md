---
id: electricity.voltage-current-resistance.any-circuit
title: "Any circuit: what goes in comes out"
summary: "The current flowing into a junction equals the current flowing out, in every circuit."
level: 4
tags: [physics, electricity, circuits, kirchhoff, junction-rule]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.series-and-parallel.series, electricity.series-and-parallel.parallel, electricity.what-is-electricity.current]
sims: [loop-walk]
sources:
  - { title: "OpenStax College Physics 2e, 21.3 Kirchhoff's Rules", url: "https://openstax.org/books/college-physics-2e/pages/21-3-kirchhoffs-rules", license: "CC-BY-4.0", use: reference }
audience: ["grades 9–12"]
defaultView: learn
estimatedMinutes: 18
---

> **After this lesson you can:**
> - find a missing current at a junction
> - explain why current is never used up on its way around a circuit

## From earlier lessons

- From [Bulbs in series](../03-series-and-parallel/01-series.md), unit 4: one path has one current.
- From [Bulbs in parallel](../03-series-and-parallel/02-parallel.md), unit 4: the battery supplies the sum of the branch currents.
- From [Current: charge on the move](../01-what-is-electricity/02-current.md), unit 2: current isn't used up in a part; what goes in comes out.

5 A reaches a fork and 2 A takes one branch. What takes the other?

<details><summary>Answer</summary>

3 A.

</details>

## Start here

Ten people walk into a hallway through one door. It splits into two corridors, and nobody stays behind. Four take the left one. How many take the right?

<details><summary>Answer</summary>

Six. You already know this one: what goes in has to come out. Charge in a circuit behaves the same way.

</details>

## The common wrong idea

"Current gets used up as it goes around. Less comes back to the battery than left it."

It feels right because a battery does run down, and a bulb does seem to use something. What the bulb takes is energy. The charges themselves all carry on. Count the charges passing each second on either side of a bulb, and the two counts are the same. If they weren't, charge would be piling up inside the bulb, more every second.

## The idea

**At any junction, the current flowing in equals the current flowing out.**

A **junction** is a spot where three or more wires meet. Charge can't pile up there and can't appear from nowhere. So:

> current in = current out

If 50 mA flows into a junction and one wire carries 30 mA away, the other wire carries 20 mA away. It is the rule for water pipes at a tee, and for cars at a fork in a road with no parking.

This is one of **Kirchhoff's rules**, after Gustav Kirchhoff, who wrote them down in 1845 as a student of 21. It holds in series circuits, in parallel circuits, and in circuits that are neither.

## Play with it

[![Two loops, two rules simulation](../../../sims/loop-walk/preview.png)](../../../sims/loop-walk/index.html)

Open the sim: [Two loops, two rules](../../../sims/loop-walk/index.html)

Try this:
1. Read the three currents. Which flow into the top junction, and which out? Add each side. (The numbers are rounded, so the two sides can differ by one in the last digit.)
2. Change any resistor. Do the two sides still match?
3. Put resistors 1, 2, and 3 back to 100 Ω, 200 Ω, and 100 Ω. Raise battery 2 until the current in its branch stops. What do the other two currents do at the junction now?
4. Raise it further, so that current turns around. Which currents count as "in" now?

## Worked example

A battery sends 50 mA into a junction, where the path splits into two branches, P and Q. Branch P carries 35 mA. Find the current in Q, and the current back into the battery.

1. **In:** 50 mA.
2. **Out:** P and Q together, so Q carries 50 − 35 = 15 mA.
3. Where the branches rejoin, 35 + 15 = 50 mA flows on to the battery. Nothing was used up.

## Your turn (faded example)

Four wires meet at a junction. Two carry 30 mA and 45 mA into it. A third carries 60 mA out.

1. Total in: ___ mA.
2. Total out must be ___ mA.
3. The fourth wire carries ___ mA, and it flows ___.

<details><summary>Answer</summary>

1. 75 mA.
2. 75 mA.
3. 15 mA, out of the junction.

</details>

## Say why

Why must the current into a junction equal the current out? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Charge can't pile up at a junction.
- It can't appear there from nowhere either.

</details>

## Practice

1. Three wires meet at a junction. Two carry 0.3 A and 0.5 A into it. What does the third carry, and which way?

<details><summary>Answer</summary>

0.8 A, out of the junction.

</details>

2. A bulb is lit by a battery. 0.2 A flows into the bulb. How much flows out of it?

<details><summary>Answer</summary>

0.2 A. The bulb takes energy from the charges, not the charges themselves.

</details>

3. Can 0.4 A flow into a junction while two wires carry 0.4 A each out of it, with no other wires?

<details><summary>Answer</summary>

No. That would be 0.8 A out for 0.4 A in.

</details>

4. Transfer. A heater draws 5 A along one wire, but only 4.9 A returns along the other. What does that tell you?

<details><summary>Answer</summary>

0.1 A is leaving by some other path. It is a fault, and the other path could be a person. Don't touch the heater. Switch off its circuit at the breaker, and have it checked. A child gets an adult to do that.

</details>

## Check yourself

1. What is a junction?
2. State the junction rule.
3. Why is current the same on both sides of a bulb?

<details><summary>Answer</summary>

1. A spot where three or more wires meet.
2. The current flowing into a junction equals the current flowing out.
3. Charge isn't used up and can't pile up in the bulb. The bulb takes energy, and the charges go on.

</details>

## Try it outside the lesson

**One thing to do today:** find an outlet at home with TEST and RESET buttons, usually in a bathroom or kitchen. That is most likely a GFCI outlet, and it uses this lesson's rule. Look only.

**Worth keeping:** in equals out at every junction.

**Where this is used:** The safety switch in a GFCI outlet watches whether the current going out matches the current coming back. If it doesn't, some of it is leaking somewhere it shouldn't, and the switch cuts the power in a fraction of a second. An electrician finds faults with the same idea.

## Where this goes next

- [The loop rule: every loop adds to zero](./06b-loop-rule.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
