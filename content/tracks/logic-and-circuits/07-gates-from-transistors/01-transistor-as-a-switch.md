---
id: logic-and-circuits.gates-from-transistors.transistor-as-a-switch
title: "The transistor as a switch"
summary: "Explain how a voltage on one terminal of a transistor opens or closes a path for current, and tell the n-type from the p-type."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: gates-from-transistors
prerequisites: [electricity.making-a-circuit.a-complete-loop, electricity.voltage-current-resistance.water-pipe-picture, electricity.parts-with-personality.inside-a-diode]
sims: [transistor-switch]
sources:
  - { title: "Wikipedia, MOSFET (gate, source, drain, n-type and p-type)", url: "https://en.wikipedia.org/wiki/MOSFET", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Transistor (history and uses as a switch)", url: "https://en.wikipedia.org/wiki/Transistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 20.2 Ohm's Law: Resistance and Simple Circuits", url: "https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "OpenStax University Physics Volume 3, 9.7 Semiconductor Devices", url: "https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say what the three connections in the switch model do
> - explain how a voltage on the gate switches a path on or off
> - tell an n-type transistor from a p-type one
> - use one transistor to light a lamp from an input

## From earlier lessons

- From [A complete loop](../../electricity/02-making-a-circuit/01-a-complete-loop.md), unit 2 of Electricity and electronics: no loop, no current: one gap stops it everywhere.
- From [The water-pipe picture](../../electricity/04-voltage-current-resistance/01-water-pipe-picture.md), unit 4 of Electricity and electronics: voltage is the push, current is the flow, resistance holds it back.
- From [Inside a diode](../../electricity/05-parts-with-personality/04-inside-a-diode.md), unit 5 of Electricity and electronics: N-type silicon has spare electrons that are free to move, and P-type silicon has holes that act like moving positive charges.

Before you go on: a layer of silicon has no free electrons and no holes. Can current cross it?

<details><summary>Answer</summary>

No. Current is charge on the move, and nothing there can move. If that was new, open the third lesson above, then come back.

</details>

## Start here

You turn a tap handle and water comes out of the spout. Did the water come out of the handle?

<details><summary>Answer</summary>

No. You already know this one: the handle only controls the flow. A transistor's control wire works like that handle.

</details>

In the logic gates unit, you pressed switches with your finger. In a computer, the output of one logic gate can switch the next one.

How could a voltage do what your finger did?

Picture a doorbell button that closes when a wire connected to it carries a 1. Sketch the switch as a box with three wires. Which wire controls the switch? Which two carry the current for the bell?

## The common wrong idea

"Current flows from the gate through the transistor to the lamp."

It feels right because the wire into the gate looks like the start of the path.

Think of a faucet. You turn the handle to let water flow, but the water comes from the pipe.

Picture a lamp wired to a supply through a transistor. One connection of the transistor, called its gate, acts like the handle. (It is not a logic gate, just the name of the control wire.) Its voltage controls a separate path for current. The supply provides the current that lights the lamp.

## The idea

**A voltage on one wire can open or close a path for current, with no finger and no moving part.**

The kind of transistor we'll use is called a **MOSFET**. We'll draw it as a switch with three connections.

| Connection | Job |
|---|---|
| **gate** | controls the switch |
| **source** | one end of the path |
| **drain** | the other end of the path |

### Why a voltage can make a path

Look inside an n-type one. The source and the drain are two patches of N-type silicon. The silicon between them is P-type, so there is no ready path of free electrons from one patch to the other.

Over that gap sits the gate, a strip of conductor, with a very thin layer of insulator under it. Gate, insulator, silicon: two plates with a gap between them. Charge can't cross the insulator, but it can feel across it.

Put a positive voltage on the gate. Opposite charges attract, so electrons, drawn in mostly from the two N-type patches, are pulled up against the underside of the insulator. With enough of them gathered there, that strip of silicon has free electrons from source to drain. The strip is called the **channel**. The switch is closed (ON). Take the voltage away and the electrons drift off, the channel is gone, and the switch is open (OFF).

Because the insulator blocks it, almost no steady current flows into the gate.

### The other kind

A p-type transistor is the mirror image: P-type patches in N-type silicon.

Predict: what must the gate do, compared with the source, to make a channel of holes there?

<details><summary>Answer</summary>

Be lower than the source. Holes act as positive charges, so a gate at a lower voltage attracts them. With the source at the supply, a gate at 0 does it.

</details>

A MOSFET has no moving parts. Billions of these tiny switches can fit on one chip. The first working transistor was built at Bell Labs in 1947. Before that, computers used relays and vacuum tubes.

In the sim, 1 means the supply voltage and 0 means **ground**, the side of the supply that current returns to. Treat each transistor as an ideal switch. The two kinds respond to opposite inputs.

| Kind | Closed (ON) when the gate is | Open (OFF) when the gate is |
|---|---|---|
| **n-type** | 1 | 0 |
| **p-type** | 0 | 1 |

In this unit we draw each transistor as a box with a switch inside it. Green means ON, and pink means OFF. The gate input is written beside it.

Current needs a complete loop back to the supply. In these circuits, ground provides the return path. For more on voltage and current, see [Electricity and electronics](../../electricity/index.md).

Wire the output of one logic gate to the gate of a transistor in the next circuit. Now the output voltage controls that switch.

## Play with it

[![Transistor switches make gates simulation](../../../sims/transistor-switch/preview.png)](../../../sims/transistor-switch/index.html)

Open the sim: [Transistor switches make gates](../../../sims/transistor-switch/index.html)

Pick **One transistor**. You can click or tap the transistor, use the buttons, or press **A** to flip the input. Nothing needs dragging.

Try this:
1. Set A to 0. Is the transistor ON or OFF? Is the lamp lit? Then set A to 1.
2. Press **Try every row**. How many rows does the table have, and why?
3. Look at the wire between the lamp and the transistor. When does it turn blue, and what does blue mean?
4. Pick **NOT** and look at the two transistors. The p-type has its own label. When A is 1, which one is ON?

## Worked example

A supply, a lamp, and one n-type transistor are in a line, with ground at the end. The gate is wired to input A. Make the table for the lamp.

1. Name the parts. The supply is on top. Next comes the lamp, then the transistor, then ground. A is the gate input.
2. List the rows. One input makes $2^1 = 2$ rows: A = 0 and A = 1.
3. Take A = 0. An n-type is OFF when its gate is 0. The line is broken, so no current flows. The lamp is dark.
4. Take A = 1. An n-type is ON when its gate is 1. The line is complete, so current flows from the supply, through the lamp and the transistor, to ground. The lamp is lit.
5. Write the table. The lamp is 0 for A = 0 and 1 for A = 1. The lamp copies A.

The supply provided the current. The input only held the switch closed.

## Your turn (faded example)

Swap the n-type for a p-type transistor. Put it between the supply and the lamp, with its source at the supply. Connect the other end of the lamp to ground. The gate is still wired to A.

1. For A = 0, is a p-type ON or OFF?
2. For A = 0, is the lamp lit?
3. For A = 1, is the lamp lit?
4. Fill in the table. A = 0 gives ___, and A = 1 gives ___.
5. Does the lamp copy A, or flip it?

<details><summary>Answer</summary>

For A = 0, the p-type is ON, so current flows through the lamp and it lights. For A = 1, the p-type is OFF and the lamp is dark. The table is 1, then 0, so the lamp flips A. That's the truth table for NOT.

</details>

A case you haven't seen: a p-type transistor has its source at the supply, and its gate is wired to the supply too. Is there a channel?

<details><summary>Answer</summary>

No. The gate is not lower than the source, so nothing attracts holes. The switch is open.

</details>

## Say why

Why does a 1 on the gate close an n-type transistor but open a p-type one? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The gate and the silicon face each other across an insulator, so the gate's voltage pulls or pushes charge without any current crossing.
- In an n-type, a gate higher than the source gathers electrons into a channel.
- A p-type needs holes, which gather when the gate is lower than its source. With the source at the supply, that happens when the gate is 0.

</details>

## Practice

1. Two n-type transistors sit in series with a lamp, in a line from the supply to ground. Their gates are A and B. Make the four-row table for the lamp. Which gate is it?

<details><summary>Answer</summary>

Current needs both transistors to be ON, and an n-type is ON at 1. So the lamp is lit only for A = 1 and B = 1. The table is 0, 0, 0, 1 in counting order, which is AND. It's the transistor version of two switches in series.

</details>

2. Now put the two n-types in parallel, on two side-by-side paths with the lamp in the shared line. Which gate is it?

<details><summary>Answer</summary>

Current can take either path. The lamp is dark only when both transistors are OFF, which is A = 0 and B = 0. The table is 0, 1, 1, 1, which is OR. Parallel paths are OR, as with push switches.

</details>

3. Dana says, "The 1 on the gate flows through the transistor and lights the lamp." What is wrong with that?

<details><summary>Answer</summary>

The gate is insulated from the channel. The supply sends current through the lamp and the n-type transistor to ground. The 1 on the gate keeps the switch closed.

</details>

4. Stretch. Wire the parts in order from supply to ground, with a p-type transistor first, then the lamp, then an n-type transistor. Both gates are wired to A. Can the lamp light for A = 0 or A = 1?

<details><summary>Answer</summary>

No. At 0, the n-type is OFF. At 1, the p-type is OFF. Either way, one open switch breaks the loop.

</details>

## Check yourself

1. What are the three connections in our MOSFET switch model, and which one is the control?
2. An n-type transistor has 0 on its gate. Is the path open or closed?
3. Which kind of transistor is ON when its gate is 0?

<details><summary>Answer</summary>

1. Gate, source, and drain. The gate controls the switch because its voltage relative to the source determines whether the channel conducts.
2. Open. An n-type is ON only when its gate is 1.
3. The p-type. With its source at the supply and its gate at ground, the gate voltage is low enough to turn it ON.

</details>

## Try it outside the lesson

**One thing to do today:** turn a tap on and off and say which part is like the gate and which is like the path from source to drain. A switch stays on or off, so only think about those two positions.

**Worth keeping:** the voltage on the gate opens or closes a separate path.

## Where this goes next

You can now make a switch that a voltage controls. Next, [Making NOT](./02-making-not.md) pairs an n-type and a p-type to build the first real gate.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
