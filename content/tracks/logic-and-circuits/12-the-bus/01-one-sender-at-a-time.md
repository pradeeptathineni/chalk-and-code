---
id: logic-and-circuits.the-bus.one-sender
title: "The bus: one sender at a time"
summary: "Join every part of the computer to one shared set of eight wires, and use out signals so that only one part puts its byte there at a time."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-bus
prerequisites: [logic-and-circuits.memory.sixteen-bytes, logic-and-circuits.gates-from-transistors.making-not]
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

## From earlier lessons

- From [Making NOT from two transistors](../07-gates-from-transistors/02-making-not.md), unit 7: one transistor pulls Q to the supply or to ground while the other breaks the opposite path.
- From [Memory: sixteen bytes and an address](../11-memory/01-sixteen-bytes-and-an-address.md), unit 11: the address says where, and the byte is what is there.

Before you go on: when a gate built from transistors, as in unit 7, puts out 0, what is the output wire joined to?

<details><summary>Answer</summary>

Ground, through a transistor that is ON. A 0 is a connection, not an absence. If that was new, open the first lesson above.

</details>

## Start here

Six people sit around a table for a meeting. Two of them start talking at the same moment. What do the others hear?

A jumble. A room carries one voice at a time, and when one person speaks, everybody can hear.

The parts of a computer need to pass bytes to one another. Do they each need a private wire to every other part?

## The common wrong idea

"Every part should be wired straight to every part it talks to."

Every circuit so far has been wired that way: this output to that input.

Count the wires. The machine at the end of this course has ten parts, and a byte is eight wires. Joining every part to every other part takes hundreds of wires, and each register would need a multiplexer to choose which of the others to listen to. Add one more part and it needs new wires to all the others. There is a cheaper way, and real computers use it.

## The idea

**A bus is one set of wires that every part shares, and only one part may put a value on it at a time.**

The **bus** in this course is eight wires, one for each bit of a byte. Every part's output can reach it, and every part's input listens to it.

### What keeps a part off the wires

Every part's output touches the bus. So something has to stop the parts that should be quiet.

Predict: you put an AND gate between each part and the bus, and hold it off by giving it a 0. Part A sends a 1. Part B's gate is held off. What happens on the wire?

<details><summary>Answer</summary>

A clash. An AND that is off does not go quiet: it puts out 0, which joins the wire to ground. A's output joins the same wire to the supply. Supply is now wired to ground through two transistors, a short.

</details>

An OR gate does no better: fed a 0 or anything else, its output is joined to the supply or to ground.

What is needed is a third choice: **neither**. Turn off both the transistor to the supply and the transistor to ground, and the output is joined to nothing. It puts no value on the wire, so another part can.

So each part has this kind of gate at its door, worked by a control wire called the **out signal**. It is often called a **three-state** gate: 1, 0, or joined to nothing.

- Out on: the gate passes the part's bit to the wire.
- Out off: both transistors are off. The part is cut off from the bus and keeps its byte to itself.

That gives three cases.

| Out signals on | What the bus carries |
|---|---|
| exactly one | that part's byte |
| none | nothing: an empty bus, which in this course's machine reads as 0000 0000 |
| two or more | a clash: the parts push different bits onto the same wire, and nothing on it can be trusted |

The 0000 0000 is this machine's choice. Real wires with no sender can read as anything, so a real machine adds something to each bus wire that holds it at a known value when nobody is sending.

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

A case you haven't seen: a part's out gate is broken, and its transistor to ground is always on. Its out signal is off. Another part sends 0000 1111. What goes wrong?

<details><summary>Answer</summary>

One wire is stuck joined to ground. Where the sender puts a 1 on that wire, there is a clash. Where the sender puts a 0, the wire still reads 0, so the fault hides until someone sends a 1 there.

</details>

## Say why

Why can't an AND gate held at 0 keep a part off the bus? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A gate's 0 is a path to ground, so the wire is still being driven.
- If another part sends a 1, the two paths join the supply to ground.
- Only turning off both transistors leaves the wire free for another sender.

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
