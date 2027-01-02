---
id: electricity.from-switches-to-computers.signals-and-chips
title: "From switches to signals and chips"
summary: "Explain how voltages stand for 0 and 1, why that survives small disturbances and how transistors are packed into chips."
level: 3
tags: [physics, electronics, computer-science]
track: electricity
unit: from-switches-to-computers
prerequisites: [electricity.the-transistor.a-circuit-that-decides, electricity.voltage-current-resistance.ohms-law, electricity.the-transistor.small-controls-big, logic-and-circuits.gates-from-transistors.making-not]
sims: [transistor-switch]
sources:
  - { title: "Wikipedia, Logic level", url: "https://en.wikipedia.org/wiki/Logic_level", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Integrated circuit", url: "https://en.wikipedia.org/wiki/Integrated_circuit", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Transistor count", url: "https://en.wikipedia.org/wiki/Transistor_count", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - say how a voltage stands for 0 or 1
> - explain why two bands are safer than exact values
> - describe what a chip is
> - follow one switch's output into the next

## From earlier lessons

- From [A circuit that decides](../06-the-transistor/03-a-circuit-that-decides.md), unit 9: sense, make a signal, act.
- From [Ohm's law](../04-voltage-current-resistance/02-ohms-law.md), unit 5: with no current through a resistor there is no voltage across it.
- From [A small current controls a big one](../06-the-transistor/02-small-controls-big.md), unit 9: a transistor with enough base current is a switch that is fully on.
- From [Making NOT from two transistors](../../logic-and-circuits/07-gates-from-transistors/02-making-not.md), unit 7 of Logic and circuits: a transistor stage turns a high input into a low output.

No current flows through a 1,000 ohm resistor. What is the voltage across it?

<details><summary>Answer</summary>

Zero.

</details>

## Start here

A traffic light shows red. Do you need to know exactly how bright the red is to know it means stop?

<details><summary>Answer</summary>

No. You already know this one: only which state it is in matters. Chips read voltages the same way.

</details>

Your night light turned a smooth change in light into an LED that was mostly on or off. Suppose its output went to another transistor's base instead of an LED. What could a chain of them do?

## The common wrong idea

"A computer stores numbers as different amounts of electricity, like a dial."

It feels right because voltage can have any value, like a dial.

Most computers use only two states. A voltage counts as **0** or **1**, and a small wobble does not change which. Bigger numbers are made from many of these, side by side.

## The idea

**A voltage stands for 0 or 1 by which band it falls in, not by its exact value.**

**A signal is a voltage with a meaning.** In a 3 V system you might read anything near 0 V as **0** and anything near 3 V as **1**, with a gap between that no working output should stay in.

The gap matters. Wires pick up small disturbances and parts differ. A "1" that sags from 3.0 V to 2.6 V is still clearly a 1, and the next stage puts out a fresh, full level. Errors do not pile up.

**One stage drives the next.** A transistor with a resistor from + to its collector gives an output that is **low when the input is high**, and the other way round. That is a NOT gate. [Making NOT](../../logic-and-circuits/07-gates-from-transistors/02-making-not.md) works through it, and why real chips use pairs.

**Chips.** An **integrated circuit** builds many transistors and their connections on one small piece of silicon. A simple one holds a few gates. The processor in a phone holds billions.

**Layers.** You stop thinking about the layer below once it works:

| Layer | Made of |
|---|---|
| transistor | silicon |
| gate | a few transistors |
| adder, memory | many gates |
| processor | adders, memory and control |
| computer | processor, more memory, inputs and outputs |

## Play with it

[![Transistor switches make gates simulation](../../../sims/transistor-switch/preview.png)](../../../sims/transistor-switch/index.html)

Open the sim: [Transistor switches make gates](../../../sims/transistor-switch/index.html)

Try this:
1. Pick **NOT**. Flip A. Say each voltage as a 0 or a 1.
2. Pick **AND**, a gate that puts out 1 only when both its inputs are 1. Where does one stage's output become another's input?
3. Press **Try every row** and write the table. Which layer of the list above is this?

## Worked example

A 3 V system reads below 1 V as 0 and above 2 V as 1. A wire carries 3 V and picks up a disturbance of up to 0.4 V either way. Is it still read correctly? Then try 0 V.

1. The high signal could be as low as $3 - 0.4 = 2.6$ V.
2. 2.6 V is above 2 V, so it is still a 1.
3. The low signal could be as high as $0 + 0.4 = 0.4$ V.
4. 0.4 V is below 1 V, so it is still a 0.
5. The disturbance changed the voltage and not the message.

These limits are made-up round numbers. Real chip families publish their own.

## Your turn (faded example)

Use the same limits. A 1 has sagged to 1.5 V.

1. Is it above 2 V? $\square$
2. Is it below 1 V? $\square$
3. So it is $\square$.

<details><summary>Answer</summary>

No and no. It is in the gap, so the next stage may read it either way. Designers keep signals out of the gap, apart from the brief moment of changing.

</details>

## Say why

Why do two voltage bands with a gap between them let small wobbles do no harm? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A voltage means 0 or 1 by which band it is in, not by its exact value.
- Each stage puts out a full level again, so wobbles don't add up.

</details>

## Practice

1. How many different patterns can three 0-or-1 wires carry?

<details><summary>Answer</summary>

$2 \times 2 \times 2 = 8$. See [counting in binary](../../logic-and-circuits/04-counting-in-binary/index.md).

</details>

2. Two NOT gates in a row, and the input is 1. What comes out?

<details><summary>Answer</summary>

1. The output is 1: the first gate gives 0, and the second flips it back.

</details>

3. A weak 2.3 V "1" goes through two NOT gates, using the limits above. What does the final output look like?

<details><summary>Answer</summary>

The first reads it as 1 and puts out a clean low level. The second reads that as 0 and puts out a clean, full 3 V. The weak signal comes out restored.

</details>

4. Transfer. A music recording on a worn tape gets hissier with every copy. A file copied a thousand times can stay exact. Use signal bands to explain.

<details><summary>Answer</summary>

The tape keeps every small wobble as part of the sound, and each copy adds more. The file stores only 0s and 1s, so a small disturbance is rounded back to the right value at each step. A disturbance large enough to cross a band would still cause an error, which is why systems also check for errors.

</details>

## Check yourself

1. What makes a voltage a 1?
2. Why leave a gap between the bands?
3. What is an integrated circuit?

<details><summary>Answer</summary>

1. An agreement: it is in the high band.
2. So small disturbances do not turn one value into the other.
3. Many transistors and their connections made together on one piece of silicon.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing near you with only two states, such as a light switch or a door latch, and call them 0 and 1.

**Worth keeping:** two bands with a gap between them let small wobbles do no harm.

## Where this goes next

- [From gates to a computer](./02-gates-to-a-computer.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
