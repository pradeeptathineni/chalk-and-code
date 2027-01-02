---
id: logic-and-circuits.the-bus.moving-a-byte
title: "Moving a byte across the bus"
summary: "Copy a byte from one register to another by hand: one out signal, one in signal, one tick."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-bus
prerequisites: [logic-and-circuits.the-bus.one-sender, logic-and-circuits.keeping-time.register]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Bus (computing)", url: "https://en.wikipedia.org/wiki/Bus_(computing)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Register transfer level", url: "https://en.wikipedia.org/wiki/Register-transfer_level", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - copy a byte from one register to another with an out signal, an in signal and a tick
> - say what every register holds after any tick
> - plan a job that takes several ticks, such as swapping two registers

## From earlier lessons

- From [The bus: one sender at a time](./01-one-sender-at-a-time.md), unit 12: everyone listens to the bus, and one part at a time may speak.
- From [The register: holding a byte](../10-keeping-time/03-the-register.md), unit 10: a register holds its byte until a tick finds its in signal on.

How many parts may send on the bus at once?

<details><summary>Answer</summary>

One.

</details>

## Start here

You want to pass the salt to someone across the table. What has to happen? You hold it out. They take it. If only one of those happens, does the salt move?

No. A handover needs a giver and a taker at the same moment.

Salt leaves your hand when it is taken. Is that true of a byte?

## The common wrong idea

"Moving a byte takes it out of the first register and puts it in the second."

That is how moving works for every object you can pick up.

A register with its out signal on shows a copy of its byte on the bus. Nothing leaves it. After the tick, both registers hold the byte. A computer never moves a value. It copies, and the old copy stays until something is stored over it.

## The idea

**To copy a byte: one part's out signal, another part's in signal, and one tick.**

Every register on the bus has two control wires, out and in. You met both. Out puts the register's byte on the bus. In makes the register take what is on the bus at the next tick.

A copy from A to B goes like this:

1. Turn on A's out signal. A's byte is on the bus.
2. Turn on B's in signal. B is ready to take it.
3. Tick. B takes the byte.
4. Turn both signals off, ready for the next step.

What each tick does is decided by which control wires are on:

| Signals on at the tick | What happens |
|---|---|
| one out, one in | the byte is copied from the sender to the taker |
| one out, two ins | both takers get the same byte |
| one out, no in | nothing changes |
| no out, one in | the taker gets 0000 0000 from the empty bus |
| two outs | a clash, and nothing should be taken |

One tick can do one bus trip. A bigger job is a list of trips, one tick each. Take swapping A and B. Copy A to B and A's byte is safe in B, but B's old byte has been stored over and is gone. A swap needs a third register to park one byte in, and three ticks.

You are doing by hand what the machine's control unit will do: choose the signals, then tick.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=move)

Open the sim: [Move a byte](../../../sims/logic-parts/index.html?mode=move)

Three registers share the bus. A holds 5, B holds 28 and C holds 0. Each has an out lamp and an in lamp. Tap the lamps or use the buttons, and press **T** or **Tick** for the clock.

Try this:
1. Turn on **A out** and **C in**, then press **Tick**. What does C hold? What does A hold?
2. Press **All signals off**. Turn on **B in** only and tick. What did B take?
3. Press **Start over**. Turn on A out, then B in and C in together, and tick. What happened?
4. Turn on **B out** while A out is still on, and tick. Did any register change?
5. Press **Start over**. Swap A and B, so that A holds 28 and B holds 5. Use C to park a byte.
6. How many ticks did your swap take? Can it be done in fewer?

## Worked example

A holds 5, B holds 28 and C holds 0. Swap A and B.

| Tick | Out | In | A | B | C | What moved |
|---|---|---|---|---|---|---|
| start | | | 5 | 28 | 0 | |
| 1 | A | C | 5 | 28 | 5 | A's byte is parked in C |
| 2 | B | A | 28 | 28 | 5 | B's byte is copied to A |
| 3 | C | B | 28 | 5 | 5 | the parked byte goes to B |

Three ticks. After tick 1 there were two copies of 5, which is what made it safe to store over A at tick 2. C still holds 5 at the end. Nothing cleared it, because nothing needed to.

## Your turn (faded example)

A holds 12, B holds 7 and C holds 0. The goal: all three registers hold 7.

1. The sender is ___, so turn on its ___ signal.
2. The takers are ___ and ___, so turn on their ___ signals.
3. This takes ___ tick.
4. After it, B holds ___.
5. If you had forgotten the out signal, A and C would hold ___.

<details><summary>Answer</summary>

1. B, and its out signal.
2. A and C, and their in signals.
3. One. Two registers can take the same byte on the same tick.
4. 7. Sending is copying.
5. 0. They would take 0000 0000 from the empty bus.

</details>

## Say why

Why is the sender's byte still there after a move? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A tick copies what is on the bus into each part that has in on.
- Copying takes nothing from the sender.

</details>

## Practice

1. A holds 9 and B holds 2. A out and B in are on. After one tick, what do A and B hold?

<details><summary>Answer</summary>

Both hold 9. B took the byte from the bus, and A still has it.

</details>

2. A holds 9 and B holds 2. B in is on and no out signal is on. After one tick, what does B hold?

<details><summary>Answer</summary>

0. The bus was empty, and an empty bus reads as 0000 0000, so that is what B took.

</details>

3. A out and B in are on, but nobody ticks the clock. What does B hold?

<details><summary>Answer</summary>

What it held before. The byte is on the bus and B is ready, but a register takes a value only at a tick.

</details>

4. Someone tries to swap A and B in two ticks: A to B, then B to A. A started at 5 and B at 28. What do they hold at the end?

<details><summary>Answer</summary>

Both hold 5. The first tick stored 5 over the 28 in B, so the 28 was gone before the second tick could copy it.

</details>

5. Stretch. The machine at the end of this course adds a number from memory to register A in three bus trips after the instruction is fetched. Guess what the three trips carry. Use the parts you know: the memory address register, memory, register B, the ALU and register A.

<details><summary>Answer</summary>

First the address of the number goes to the memory address register. Then memory sends the number at that address to register B. Then the ALU, which is always adding A and B, sends its answer to register A. Each trip is one out signal, one in signal and one tick.

</details>

## Check yourself

1. What three things copy a byte from one register to another?
2. After the copy, what does the sender hold?
3. Why does a swap need a third register?

<details><summary>Answer</summary>

1. The sender's out signal, the taker's in signal, and a tick.
2. The same byte as before.
3. The first copy stores over one of the two bytes, so that byte must be parked somewhere first.

</details>

## Try it outside the lesson

**One thing to do today:** write the three ticks of a swap as a small table of out and in signals, then run your table in the simulation.

**Worth keeping:** one out, one in, one tick.

## Where this goes next

You have built every part and you can move bytes between them by hand. The last unit, [The machine](../13-the-machine/01-fetch.md), joins them on one bus and lets a program in memory choose the signals.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
