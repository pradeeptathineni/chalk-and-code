---
id: electricity.voltage-current-resistance.loop-rule
title: "The loop rule: every loop adds to zero"
summary: "Walk around any closed loop in a circuit: the voltage rises and drops add to zero."
level: 4
tags: [physics, electricity, circuits, kirchhoff, loop-rule]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.voltage-current-resistance.any-circuit, electricity.voltage-current-resistance.ohms-law, electricity.voltage-current-resistance.water-pipe-picture]
sims: [loop-walk]
sources:
  - { title: "OpenStax College Physics 2e, 21.3 Kirchhoff's Rules", url: "https://openstax.org/books/college-physics-2e/pages/21-3-kirchhoffs-rules", license: "CC-BY-4.0", use: reference }
audience: ["grades 9–12"]
defaultView: learn
estimatedMinutes: 22
---

> **After this lesson you can:**
> - find a missing voltage by walking around a loop
> - say whether a step on the walk is a rise or a drop
> - use the loop rule with the junction rule

## From earlier lessons

- From [Any circuit: what goes in comes out](./06-any-circuit.md), unit 5: in equals out at every junction.
- From [Ohm's law](./02-ohms-law.md), unit 5: the drop across a resistor is current × resistance.
- From [The water-pipe picture](./01-water-pipe-picture.md), unit 5: voltage is the energy each unit of charge gives up between two points, and 1 V is 1 joule per coulomb.

0.5 A flows through 10 ohms. What is the drop across it?

<details><summary>Answer</summary>

5 V.

</details>

## Start here

You set off on a hike from your tent, climb a ridge, drop into a valley, and wander back to the tent by another path. Add up every climb and every descent. What do you get?

<details><summary>Answer</summary>

Zero. You already know this one: you are back at the height you started from, whichever path you took.

</details>

## The common wrong idea

"A resistor always counts as a drop."

It feels right because the voltage does drop across a resistor in the direction the current flows. But the rule is about your walk. Cross the resistor against the current and the voltage rises.

## The idea

**Around any loop, the voltage rises and drops add to zero.**

Start from what voltage is. A battery gives each coulomb of charge some energy: 9 V means 9 joules. The charge gives that energy up on its way around, as heat in a resistor or as light and heat in a lamp.

Pick any closed path in a circuit and walk around it, back to where you began. Keep a running total of the energy each coulomb has:

- Cross a battery from its negative end to its positive end: the voltage **rises** by the battery's voltage. Cross it the other way and it drops.
- Cross a resistor the way the current flows: the voltage **drops** by current times resistance. Cross it against the current and it rises.

Back at the start, the total is zero. It has to be. At one spot in a steady circuit, each coulomb has the same energy every time it passes. So on a full lap it gives up exactly as much as it gained. If it came back with more each time, you would be getting energy from nowhere.

A picture that helps is height: a battery is a climb, and a resistor is a descent. [Voltage as height](../08-fields-and-voltage/03-voltage-as-height.md), later in the course, builds that picture.

This is Kirchhoff's second rule. With [the junction rule](./06-any-circuit.md) it is enough to find every current in a tangled circuit, by writing one sum for each junction and each loop.

## Play with it

[![Two loops, two rules simulation](../../../sims/loop-walk/preview.png)](../../../sims/loop-walk/index.html)

Open the sim: [Two loops, two rules](../../../sims/loop-walk/index.html)

Try this:
1. Walk the left loop. Read the steps: one up, two down. Do they add to zero?
2. Walk the outer loop. Which battery do you cross from its positive end to its negative end? Is that step up or down?
3. Raise battery 2 until the current in its branch stops. What is battery 2's voltage then, compared with the drop across resistor 2?
4. Raise battery 2 further. Which way does its current flow now? Walk the outer loop again: resistor 3 is now crossed against its current. Is its step up or down?
5. Change any resistor. Does the total ever stop being zero?

## Worked example

A 9 V battery is joined to a 100 Ω resistor, and then to a junction where the path splits into two branches, P and Q, which rejoin and return to the battery. The current from the battery is 50 mA. Find the voltage across each branch.

1. **The drop across the 100 Ω resistor:** current times resistance: 0.05 × 100 = 5 V.
2. **Loop through P:** up 9 V at the battery, down 5 V at the resistor, so P must drop 9 − 5 = 4 V.
3. **Loop through Q:** the same walk through Q gives 4 V too. Branches side by side always have the same voltage, and now you know why.

## Your turn (faded example)

A 12 V battery drives 20 mA through a 250 Ω resistor and then through a lamp, in one loop.

1. The drop across the resistor is 0.02 × 250 = ___ V.
2. Around the loop: up 12 V, down ___ V, so the lamp drops ___ V.
3. Check: 12 − ___ − ___ = 0.

<details><summary>Answer</summary>

1. 5 V.
2. Down 5 V, so the lamp drops 7 V.
3. 12 − 5 − 7 = 0.

</details>

## Say why

Why do the rises and drops round a loop add to zero? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Voltage counts the energy each coulomb of charge gains or gives up.
- Back at the starting spot, a coulomb has the same energy as before, so on the lap it gave up exactly what it gained.
- So the rises and the drops add to zero.

</details>

## Practice

1. You walk around a loop: up 6 V at a battery, down 2.5 V at one resistor, and then across a second resistor. What is the change across the second resistor?

<details><summary>Answer</summary>

Down 3.5 V. The total has to be zero: 6 − 2.5 − 3.5 = 0.

</details>

2. You cross a 9 V battery from its positive end to its negative end. Rise or drop?

<details><summary>Answer</summary>

A drop of 9 V.

</details>

3. A 9 V battery lights two lamps in one loop. One drops 3.2 V. What does the other drop?

<details><summary>Answer</summary>

5.8 V.

</details>

4. Transfer. You walk across a 100 Ω resistor against the current, which is 30 mA. Does the voltage rise or drop, and by how much?

<details><summary>Answer</summary>

It rises by 3 V. The current gives up energy as it goes through a resistor, so walking against it goes back to where each coulomb had more.

</details>

## Check yourself

1. State the loop rule.
2. When is a battery a rise?
3. Why must the total be zero?

<details><summary>Answer</summary>

1. The voltage rises and drops around any closed loop add to zero.
2. When you cross it from its negative end to its positive end.
3. You end where you started, so each coulomb has given up as much energy as it gained.

</details>

## Try it outside the lesson

**One thing to do today:** draw a loop with one 6 V battery and two resistors. Beside it draw the staircase: one step up, two steps down, and label each with its size. On paper only.

**Worth keeping:** up equals down around every loop.

**Where this is used:** Circuit simulators, the tools engineers use to try a design before building it, write these two rules for thousands of junctions and loops and solve them all at once. Power companies use them to work out how current will share itself across a grid.

## Where this goes next

- [Voltage as height](../08-fields-and-voltage/03-voltage-as-height.md) turns the loop rule into a picture.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
