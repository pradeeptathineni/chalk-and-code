---
id: electricity.series-and-parallel.house-wiring
title: "How your house is wired"
summary: "Explain why the lights and sockets in a home are wired in parallel, and where a wall switch sits."
level: 3
tags: [physics, electricity, circuits]
track: electricity
unit: series-and-parallel
prerequisites: [electricity.series-and-parallel.parallel, electricity.making-a-circuit.switches-and-broken-loops]
sims: [series-parallel]
sources:
  - { title: "Wikipedia, Electrical wiring", url: "https://en.wikipedia.org/wiki/Electrical_wiring", license: "CC-BY-SA-4.0", use: reference }
  - { title: "MedlinePlus, Electrical injury", url: "https://medlineplus.gov/ency/article/000053.htm", license: "reference only", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - give reasons why homes use parallel wiring
> - say how a wall switch is joined to its light
> - add up the currents of things that share a circuit

## From earlier lessons

- From [Bulbs in parallel](./02-parallel.md), unit 4: each branch gets the same voltage, and the battery supplies the sum of the currents.
- From [Switches and broken loops](../02-making-a-circuit/03-switches-and-broken-loops.md), unit 3: closed means on, and an open switch breaks its path.

Two branches draw 2 A and 3 A. What current does the supply give?

<details><summary>Answer</summary>

5 A.

</details>

## Start here

You switch off the light in one room. Do you expect the refrigerator to stop?

<details><summary>Answer</summary>

No. You already know this one from living with it. This lesson explains why.

</details>

Switch off a lamp in one room and the refrigerator keeps running. What does that tell you about how they are wired? Think it through from your chair. There is nothing to open.

## The common wrong idea

"The sockets are in one long line, so the current goes through one appliance and then the next."

It feels right because one cable seems to run along the wall from socket to socket. The cable holds two wires that carry the current (usually with a third for safety), and each socket bridges from one of the two to the other. That gives every appliance its own path.

## The idea

**The lights and sockets in a home are wired in parallel.**

- Each one gets the full supply voltage, about 120 V in some countries and about 230 V in others.
- Each can be switched on or off on its own.
- One broken bulb does not darken the house.

The catch you found [last lesson](./02-parallel.md): parallel currents **add**. Everything running at once on one circuit draws its current through the same supply wires.

A **wall switch** is different. It is **in series**, and only with the light it controls. Open it and that one path has a gap.

## Play with it

[![Series and parallel simulation](../../../sims/series-parallel/preview.png)](../../../sims/series-parallel/index.html?mode=parallel)

Open the sim: [Series and parallel](../../../sims/series-parallel/index.html?mode=parallel)

Try this:
1. Press **Everything**. Pick **Parallel** and treat each bulb as a room. Unscrew one. Which rooms notice?
2. Add bulbs one at a time. What happens to **Battery current**?
3. Switch to **Series**. Describe a house wired this way.

## Worked example

A heater drawing 12.5 A and a kettle drawing 10 A are plugged into two sockets on the same circuit, on a 120 V supply. What does each get, and what do the supply wires carry?

1. They are in parallel, so each gets the full 120 V.
2. Each draws its own current, as if the other were not there.
3. The supply wires carry both: $12.5 + 10 = 22.5$ A. That is a lot for one circuit, and the next lesson shows what guards against it.

## Your turn (faded example)

On one circuit: a lamp draws 0.5 A, a laptop charger 1 A and a fan 2 A.

1. Current in the supply wires: $\square$ A.
2. Unplug the fan. Now they carry $\square$ A.
3. Voltage across the lamp after that: $\square$ (more, less, the same).

<details><summary>Answer</summary>

$0.5 + 1 + 2 = 3.5$ A, then 1.5 A. The lamp's voltage is the same, because it has its own path to the supply.

</details>

## Say why

Why are homes wired in parallel and not in series? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each thing gets the full voltage and works on its own.
- The price is that the currents add in the supply wires.

</details>

## Practice

1. A power strip has four sockets. Are they in series or parallel?

<details><summary>Answer</summary>

Parallel. Each plug works on its own, and their currents add in the strip's one cord.

</details>

2. Where does the switch for a ceiling light go?

<details><summary>Answer</summary>

In series with that light, so opening it breaks only the light's path.

</details>

3. One bulb in a house burns out. Why do the others stay on?

<details><summary>Answer</summary>

Each has its own path across the supply, so one gap does not break the others.

</details>

4. Transfer. A hallway light can be switched from both ends of the hall. Is a single ordinary switch in series enough? Say why.

<details><summary>Answer</summary>

No. Two ordinary switches in series would need both closed, and in parallel either one closed would keep it on. Homes use a pair of two-way switches (called three-way switches in the US), each choosing between two wires, so flipping either one changes the light. In logic terms, flipping either input always flips the output, as in [XOR](../../logic-and-circuits/02-logic-gates/03-nand-nor-xor.md).

</details>

## Check yourself

1. Series or parallel: the sockets in a house?
2. How is a wall switch joined to its light?
3. What happens to the supply current when you switch on one more appliance?

<details><summary>Answer</summary>

1. Parallel.
2. In series.
3. It goes up, because parallel currents add.

</details>

## Try it outside the lesson

**One thing to do today:** Make a paper plan of one room. Mark each light, switch and socket you can see, and draw how you think they join: parallel to the supply, each switch in series with its light. Look only. Touch nothing: the current from a wall socket can kill (MedlinePlus, Electrical injury, checked January 1, 2027). If someone is getting a shock, do not touch them, and call 911 or your local emergency number. The next lesson gives the steps.

**Worth keeping:** homes are wired in parallel, so each thing gets the full voltage and the currents add.

## Where this goes next

- [Breakers, fuses and staying safe](./03b-breakers-and-safety.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
