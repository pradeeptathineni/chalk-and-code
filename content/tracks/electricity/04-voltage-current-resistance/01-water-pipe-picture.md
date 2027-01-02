---
id: electricity.voltage-current-resistance.water-pipe-picture
title: "The water-pipe picture"
summary: "Use water in pipes to describe voltage, current and resistance, and say where the picture stops working."
level: 2
tags: [physics, electricity, resistance]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.series-and-parallel.series, electricity.what-is-electricity.current, electricity.making-a-circuit.batteries-and-bulbs]
sims: [ohms-law]
sources:
  - { title: "OpenStax College Physics 2e, 19.1 Electric Potential Energy: Potential Difference", url: "https://openstax.org/books/college-physics-2e/pages/19-1-electric-potential-energy-potential-difference", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "Wikipedia, Hydraulic analogy", url: "https://en.wikipedia.org/wiki/Hydraulic_analogy", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Electrical Safety Foundation International, Winter Downed Power Lines", url: "https://www.esfi.org/winter-downed-power-lines/", license: "reference only", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - match voltage, current and resistance to parts of a water system
> - predict how current changes when voltage or resistance changes
> - name two ways a wire is not like a pipe

## From earlier lessons

- From [Bulbs in series](../03-series-and-parallel/01-series.md), unit 4: one path has one current, and one gap stops everything.
- From [Current: charge on the move](../01-what-is-electricity/02-current.md), unit 2: current is charge passing each second.
- From [Batteries and bulbs](../02-making-a-circuit/02-batteries-and-bulbs.md), unit 3: cells facing the same way add their volts.

In one loop with two bulbs, how do the currents in them compare?

<details><summary>Answer</summary>

They are the same.

</details>

## Start here

You open a faucet a little, then all the way. When does more water come out each second?

<details><summary>Answer</summary>

All the way. You already know this one: open the path more and more flows. This lesson gives that a name for electricity.

</details>

A pump pushes water round a closed loop of pipe. One part of the loop is very narrow. Name two different changes you could make so that more water passes each second.

## The common wrong idea

"Voltage flows through the wire."

It feels right because people say "voltage" and "current" as if they meant the same thing.

Voltage does not flow. **Current** flows. Voltage is a difference between two points, like a difference in water pressure. You can have voltage with no flow at all: a battery sitting in a drawer has 1.5 V between its ends.

## The idea

**Voltage pushes, current flows, and resistance holds the flow back.**

| Electricity | Water | Unit |
|---|---|---|
| **voltage**: the push between two points | pressure difference from a pump | volt (V) |
| **current**: charge passing each second | liters passing each second | ampere (A) |
| **resistance**: how much a part holds back the flow | a narrow or clogged stretch of pipe | ohm (Ω) |
| battery | pump | |
| wire | wide pipe | |
| switch | faucet or valve | |

Two rules follow from the picture:

- **More voltage**, same resistance: **more current**.
- **More resistance**, same voltage: **less current**.

A resistor is a part made to have a chosen resistance. Its job is to hold the current to a safe or useful size. The energy it takes from the charges comes out as heat.

More exactly, voltage is the energy each unit of charge gives up moving between two points. 1 V means 1 joule per coulomb.

**Where the picture breaks:**
- A cut water pipe spills. A cut wire does not spill electrons, it just stops.
- The wire is already full of charge, and its own material supplies the moving electrons.

## Play with it

[![Volts, amps and ohms simulation](../../../sims/ohms-law/preview.png)](../../../sims/ohms-law/index.html)

Open the sim: [Volts, amps and ohms](../../../sims/ohms-law/index.html)

Stay on **Water and wire**.

Try this:
1. Raise the **Voltage** with the resistance fixed. Which dots speed up, the water or the charge?
2. Raise the **Resistance**. What happens to the narrow pipe and to both flows?
3. Set the voltage to 0. Is the resistance still there?

**With a straw:** blow through a wide straw, then a thin coffee stirrer. Same effort, less air. Harder effort, more air. Those are the two rules. Use your own straw.

## Worked example

A loop has a 3 V battery and one resistor, and 30 mA flows. You swap in a 6 V battery and keep the resistor. What happens?

1. The push doubled, from 3 V to 6 V.
2. The resistance did not change.
3. So twice as much flows: 60 mA.
4. Check with the picture: a pump pushing twice as hard through the same narrow pipe moves more water. For a simple resistor it moves exactly twice as much.

## Your turn (faded example)

Keep 6 V. Swap the resistor for one with three times the resistance.

1. The push is $\square$.
2. The path is $\square$ times as hard.
3. The current is now $\square$ mA.

<details><summary>Answer</summary>

The push is unchanged, the path is 3 times as hard, so the current is $60 / 3 = 20$ mA.

</details>

## Say why

Why is it wrong to say that a resistor uses up current? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Resistance holds the flow back all round the loop.
- The same current goes in one end and comes out the other.

</details>

## Practice

1. Which is the flow: volts or amps?

<details><summary>Answer</summary>

Amps. Volts measure the push.

</details>

2. A circuit's voltage is halved. What happens to the current through the same resistor?

<details><summary>Answer</summary>

It halves.

</details>

3. Both the voltage and the resistance are doubled. What happens to the current?

<details><summary>Answer</summary>

It stays the same. Doubling the push doubles the flow, and doubling the resistance halves it again.

</details>

4. Transfer. A bird sits on one bare power line and is unharmed. Use "difference between two points" to explain.

<details><summary>Answer</summary>

Both of the bird's feet are on the same wire, so there is almost no voltage between them and almost no current goes through the bird. Danger comes from touching two places at different voltages, such as a wire and the ground. Never test this yourself. If you see a fallen line, treat it as live, stay at least 35 feet away and call 911 (Electrical Safety Foundation International, checked January 1, 2027).

</details>

## Check yourself

1. What does voltage do?
2. A battery sits in a drawer, joined to nothing. Does it have a voltage? Does current flow?
3. Name one way a wire differs from a water pipe.

<details><summary>Answer</summary>

1. It pushes charge. It is a difference between two points.
2. It has a voltage, but no current flows, because there is no loop.
3. A cut wire does not spill, or the wire already holds its own moving charges.

</details>

## Try it outside the lesson

**One thing to do today:** run a faucet gently and then hard, and say which part of the picture you changed.

**Worth keeping:** voltage is the push, current is the flow, resistance holds it back.

## Where this goes next

- [Ohm's law](./02-ohms-law.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
