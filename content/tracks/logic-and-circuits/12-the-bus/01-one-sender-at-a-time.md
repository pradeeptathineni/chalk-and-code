---
id: logic-and-circuits.the-bus.one-sender
title: "The bus: one sender at a time"
summary: "Join every part of the computer to one shared set of eight wires, and use out signals so that only one part puts its byte there at a time."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-bus
prerequisites: [logic-and-circuits.memory.sixteen-bytes]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Bus (computing)", url: "https://en.wikipedia.org/wiki/Bus_(computing)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Three-state logic", url: "https://en.wikipedia.org/wiki/Three-state_logic", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what a bus is and why a computer uses one
> - say what the bus carries for any set of out signals
> - say why only one part may send at a time

## Start here

Six people sit around a table for a meeting. Two of them start talking at the same moment. What do the others hear?

A jumble. A room carries one voice at a time, and when one person speaks, everybody can hear.

The parts of a computer need to pass bytes to one another. Do they each need a private wire to every other part?

## The common wrong idea

"Every part should be wired straight to every part it talks to."

Every circuit so far has been wired that way: this output to that input.

Count the wires. The machine at the end of this course has nine parts, and a byte is eight wires. Joining every part to every other part takes hundreds of wires, and each register would need a multiplexer to choose which of the others to listen to. Add a tenth part and everything has to be wired again. There is a cheaper way, and real computers use it.

## The idea

**A bus is one set of wires that every part shares, and only one part may put a value on it at a time.**

The **bus** in this course is eight wires, one for each bit of a byte. Every part's output can reach it, and every part's input listens to it.

If every output were joined to the bus all the time, the bytes would collide. So each part has a gate at its door, worked by a control wire called the **out signal**.

- Out on: the part is joined to the bus and its byte is on the wires.
- Out off: the part is cut off from the bus. It keeps its byte to itself.

That gives three cases.

| Out signals on | What the bus carries |
|---|---|
| exactly one | that part's byte |
| none | nothing: an empty bus, which in this course's machine reads as 0000 0000 |
| two or more | a clash: the parts push different bits onto the same wire, and nothing on it can be trusted |

The 0000 0000 is this machine's choice. Real wires with no sender can read as anything, so a real machine adds a part to each bus wire that pulls it gently to 0 when nobody is sending.

A clash is a mistake in the control wires, never a way to combine two numbers. In a real circuit, two outputs pushing against each other can also damage the chips. The rule has no exceptions: one sender at a time.

Sending changes nothing in the sender. A register with out on still holds its byte. The bus shows a copy.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=bus)

Open the sim: [The bus](../../../sims/logic-parts/index.html?mode=bus)

Three parts sit above the bus, each holding a byte. Under each is its out lamp. Tap a lamp or use the buttons.

Try this:
1. Register A has out on. What does the bus carry?
2. Turn **Register A out** off. What does the bus read now?
3. Turn **Memory out** on. What is on the bus, and where did it come from?
4. Now turn **Register B out** on as well. What happens to the bus?
5. Fix the clash so the bus carries 28.
6. Look at the three parts. Has any of their bytes changed through all of this?

## Worked example

Register A holds 5, register B holds 28 and memory is handing over 224. Say what the bus carries as the out signals change.

| Step | Out signals on | The bus carries | Why |
|---|---|---|---|
| 1 | none | 0000 0000 | empty |
| 2 | A | 0000 0101 | one sender: A's byte |
| 3 | A and B | a clash | two senders |
| 4 | B | 0001 1100 | A let go, so B's byte is clear |
| 5 | B and memory | a clash | two senders again |
| 6 | memory | 1110 0000 | one sender: memory's byte |

To change the sender without a clash, turn the old out signal off before the new one goes on.

## Your turn (faded example)

Register A holds 9 and register B holds 200. Both out signals are off.

1. The bus reads ___.
2. A's out signal turns on. The bus carries ___.
3. B's out signal turns on too. The bus carries ___.
4. To put 200 on the bus, turn off ___.
5. After all of this, register A holds ___.

<details><summary>Answer</summary>

1. 0000 0000. It is empty.
2. 9, which is 0000 1001.
3. A clash. Nothing on it can be trusted.
4. A's out signal.
5. 9. Sending never changes the sender.

</details>

## Practice

1. Four parts share a bus, and one of them has its out signal on. How many parts are cut off from the bus?

<details><summary>Answer</summary>

Three. Only the part with out on is joined to the wires.

</details>

2. No out signal is on. What does a part that reads the bus see?

<details><summary>Answer</summary>

0000 0000. In this machine an empty bus reads as all zeros.

</details>

3. Register A holds 3 and register B holds 4. Both out signals are on. Does the bus carry 7?

<details><summary>Answer</summary>

No. Two senders make a clash, never a sum. Adding is the ALU's job. The bus only carries one byte from one part.

</details>

4. Give two reasons a computer uses a bus in place of a private wire between every pair of parts.

<details><summary>Answer</summary>

Far fewer wires, and a new part can be added by joining it to the bus without rewiring the rest.

</details>

5. Stretch. The bus carries one byte at a time. What does that mean for a job that needs to move three bytes?

<details><summary>Answer</summary>

It takes three turns, one after another. This is why the machine at the end of the course does everything in small steps, one bus trip per clock tick.

</details>

## Check yourself

1. What is a bus?
2. What does a part's out signal do?
3. What is on the bus when two parts send at once?

<details><summary>Answer</summary>

1. One set of wires shared by every part.
2. It joins the part to the bus, so its byte is on the wires.
3. A clash. Nothing on it can be trusted.

</details>

## Try it outside the lesson

**One thing to do today:** in the simulation, put each part's byte on the bus in turn without ever causing a clash.

**Worth keeping:** everyone listens to the bus, and one part at a time may speak.

## Where this goes next

A byte on the bus is only on show. The next lesson, [Moving a byte](./02-moving-a-byte.md), has a register take it.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
