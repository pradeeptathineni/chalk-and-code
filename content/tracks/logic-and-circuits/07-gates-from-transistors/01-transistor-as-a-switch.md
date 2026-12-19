---
id: logic-and-circuits.gates-from-transistors.transistor-as-a-switch
title: "The transistor as a switch"
summary: "Explain how a voltage on one terminal of a transistor opens or closes a path for current, and tell the n-type from the p-type."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: gates-from-transistors
prerequisites: [logic-and-circuits.remembering.sr-latch]
sims: [transistor-switch]
sources:
  - { title: "Wikipedia, MOSFET (gate, source, drain, n-type and p-type)", url: "https://en.wikipedia.org/wiki/MOSFET", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Transistor (history and uses as a switch)", url: "https://en.wikipedia.org/wiki/Transistor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 20.2 Ohm's Law: Resistance and Simple Circuits", url: "https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits", license: "CC-BY-4.0", use: reference }
  - { title: "OpenStax University Physics Volume 3, 9.7 Semiconductor Devices", url: "https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices", license: "CC-BY-4.0", use: reference }
---

> **After this lesson you can:**
> - say what the three connections of a transistor do
> - explain how a voltage on the gate switches a path on or off
> - tell an n-type transistor from a p-type one
> - use one transistor to light a lamp from an input

## Start here

In the logic gates unit, you flipped push switches with your finger. A computer can't do that. It has billions of gates, and each gate's output has to flip the switches in the next gate.

So here is the puzzle. What kind of switch could electricity itself flip?

Think of a doorbell button. A finger closes it. Now picture a different button that closes whenever a wire nearby carries 1. That part needs a place for the signal to arrive. It also needs a path that opens and closes. Sketch it as a box with three wires, and label what each one does.

## The common wrong idea

"The signal flows through the transistor, from the input to the output."

It feels right because a wire does that, and a transistor looks like a part you put in a wire.

A transistor doesn't pass the input along. The input only decides whether a *different* path is open. The current in that path comes from the supply, not from the input. Think of a tap. Turning the handle doesn't make the water. The water comes from the pipe, and the handle only decides whether it flows. A small push on the handle controls a big flow.

## The idea

A transistor has three connections. This lesson uses the kind that chips use most, called a **MOSFET**.

| Connection | Job |
|---|---|
| **gate** | the control. You put a voltage here. |
| **source** | one end of the path |
| **drain** | the other end of the path |

A thin layer of insulator sits under the gate. So almost no current flows into the gate. A voltage there makes an electric field, and the field opens or closes a channel in the silicon between the source and the drain. If the channel is open, current flows. If it's closed, almost none does.

That makes a transistor a switch with no moving parts. It is also very small and very fast, which is why a chip can hold billions of them. The first working transistor was built at Bell Labs in 1947. Before that, computers used relays and glass tubes.

Now the logic. Call a high voltage 1 and a low voltage (ground) 0. There are two kinds of transistor, and they are opposites.

| Kind | Closed (ON) when the gate is | Open (OFF) when the gate is |
|---|---|---|
| **n-type** | 1 | 0 |
| **p-type** | 0 | 1 |

In this unit we draw each transistor as a box with a switch inside it. Green means ON, and pink means OFF. The gate input is written beside it.

For more on voltage and current, see [Electricity and electronics](../../electricity/index.md). The short version: current flows only around a complete loop, and a closed switch completes it.

One more fact will matter in the next two lessons. The output of one gate can be wired straight to the gate connection of the next transistor. The 1 or 0 on that wire is all the next transistor needs. That is how gates feed gates, without a finger.

## Play with it

<iframe src="../../../sims/transistor-switch/index.html" title="Transistor switches make gates simulation" width="100%" height="760" loading="lazy" style="border:0;border-radius:8px"></iframe>

[Open the sim on its own page](../../../sims/transistor-switch/index.html)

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

Swap the n-type for a p-type transistor. Keep the same line: supply, lamp, transistor, ground. The gate is still wired to A.

1. For A = 0, is a p-type ON or OFF?
2. For A = 0, is the lamp lit?
3. For A = 1, is the lamp lit?
4. Fill in the table. A = 0 gives ___, and A = 1 gives ___.
5. Does the lamp copy A, or flip it?

<details><summary>Answer</summary>

A p-type is ON when its gate is 0. So for A = 0 the line is complete and the lamp is lit. For A = 1 the p-type is OFF and the lamp is dark. The table is 1, then 0, so the lamp flips A. That is NOT's table. The next lesson shows why this line alone isn't a good NOT gate.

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

The gate is insulated from the path, so almost no current flows into it. The lamp's current comes from the supply, through the source and drain. The gate voltage only decides whether that path is open.

</details>

4. Stretch. Put a p-type and an n-type in one line between the supply and ground, with the lamp. Both gates are wired to the same input A. Can the lamp ever light?

<details><summary>Answer</summary>

No. The n-type needs A = 1 to be ON. The p-type needs A = 0 to be ON. Only one of them is ON at a time, so the line is always broken somewhere. This odd pairing is the key to the next lesson.

</details>

## Check yourself

1. What are the three connections of a MOSFET, and which one is the control?
2. An n-type transistor has 0 on its gate. Is the path open or closed?
3. Which kind of transistor is ON when its gate is 0?

<details><summary>Answer</summary>

1. Gate, source, and drain. The gate is the control.
2. Open. An n-type is ON only when its gate is 1.
3. The p-type.

</details>

## Where this goes next

You can now make a switch that a voltage controls. Next, [Making NOT](./02-making-not.md) pairs an n-type and a p-type to build the first real gate.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
