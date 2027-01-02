---
id: logic-and-circuits.memory.build-a-memory
title: "Build it: a memory with two rows"
summary: "Use two register bits, a multiplexer and three gates to build a memory with an address, and test that writing one row leaves the other alone."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: memory
prerequisites: [logic-and-circuits.memory.sixteen-bytes, logic-and-circuits.keeping-time.build-the-keeping-parts, logic-and-circuits.choosing.multiplexer, logic-and-circuits.choosing.decoder]
sims: [gate-bench]
sources:
  - { title: "Wikipedia, Random-access memory", url: "https://en.wikipedia.org/wiki/Random-access_memory", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - build a two-row memory from register bits, a multiplexer and gates
> - say which gates steer a write and which part steers a read
> - say how the same plan grows to sixteen rows of eight bits

## From earlier lessons

- From [Memory: sixteen bytes and an address](./01-sixteen-bytes-and-an-address.md), unit 11: the address says where, and the byte is what is there.
- From [Build it: a latch, a flip-flop, a register bit and a counter](../10-keeping-time/05-build-the-keeping-parts.md), unit 10: a register bit holds until its in signal is on at a tick.
- From [The multiplexer: picking one input](../09-choosing/01-the-multiplexer.md), unit 9: a multiplexer passes the input its select line names.
- From [The decoder: one line out of many](../09-choosing/02-the-decoder.md), unit 9: a decoder turns a number into one live wire.

What does the address tell a memory?

<details><summary>Answer</summary>

Which row to use.

</details>

## Start here

Two mailboxes are numbered 0 and 1. A note says "box 1". Which box do you open?

<details><summary>Answer</summary>

Box 1. You already know this one: a number picks one place. In a memory, that number is called the address.

</details>

Two lockers stand side by side, numbered 0 and 1. Each can hold one thing. You have one key, and a slip of paper with a locker number on it.

To put something away, you look at the slip and open that locker only. To see what is stored, you look at the slip and peer into that locker only. The slip does the same job both times.

A memory is those lockers. What stands in for the slip, the key and the peering in?

## The common wrong idea

"The address tells the data where to go, so the data travels only to the row it is meant for."

It is a natural picture: a letter goes to one house. In the circuit, the data wire, which the bench calls **Bus**, runs to the input of every row, all the time. Every row sees every byte.

What goes to one row only is the permission to take it. The address steers the In signal, never the data.

## The idea

**A memory steers two things with its address: the In signal on the way in, and the choice of row on the way out.**

This memory has two rows of one bit each, so its address is a single bit. It takes six slots.

| Slot | Part | Its pins come from | Its job |
|---|---|---|---|
| 1 | NOT | Address | 1 when the address is 0 |
| 2 | AND | In, and slot 1 | row 0's own in signal |
| 3 | AND | In, and Address | row 1's own in signal |
| 4 | Register bit | D from Bus, In from slot 2, Clock from Clock | row 0 |
| 5 | Register bit | D from Bus, In from slot 3, Clock from Clock | row 1 |
| 6 | Multiplexer | Select from Address, A from slot 4, B from slot 5 | the row that answers |

Out comes from slot 6.

**Writing.** Slots 1, 2 and 3 are a decoder for one address bit, with In joined to each line. Only one of the two AND gates can give 1, and only when In is 1. At a tick, the row whose in signal is 1 takes the bus. The other row sits through the tick.

**Reading.** The multiplexer shows the row the address picks. It needs no tick and changes nothing. Change the address and Out changes at once.

Every part here is one you built: the gates, the register bit in Unit 10, the multiplexer in Unit 9.

The memory in this course's machine has the same plan, made wider and taller. Each row is eight register bits sharing one in signal, so a row holds a byte. There are sixteen rows, so the address has four bits, the NOT and AND gates become the sixteen-line decoder, and the multiplexer chooses among sixteen. Nothing new is added.

Two rows of one bit took 2 register bits. Sixteen rows of eight bits take 128.

## Play with it

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=memory)

Open the sim: [Gate bench: a memory](../../../sims/gate-bench/index.html?mode=memory)

The bench works as before. The register bit and the multiplexer are blocks now. Flip **Clock** from 0 to 1 to make a tick, and back to 0 before the next one.

Try this:
1. Start with the two rows. Put a register bit in slot 4 and one in slot 5, each with D from Bus and Clock from Clock. For now wire both of their In pins straight from In.
2. Put the multiplexer in slot 6, wire it from the table, and wire Out from slot 6.
3. With Address at 0, set Bus to 1 and In to 1, and tick. Set In back to 0. Now flip **Address** to 1. What does row 1 hold, and should it?
4. Press **Check my circuit** and read which look fails.
5. Add slots 1, 2 and 3 from the table and move the two In pins to slots 2 and 3.
6. Write a 1 to row 0 and a 0 to row 1. Flip Address back and forth and read Out.
7. Check it, then press **Keep these circuits**.

## Worked example

A learner builds the memory and the bench says: "Look 4: row 0 should still hold its 1: writing row 1 must not touch it. Out should be 1 and yours is 0." Find the fault.

| Step | What you ask | What you find |
|---|---|---|
| 1 | What had the script done? | Written a 1 to row 0, then a 0 to row 1, then looked at row 0 again. |
| 2 | What does row 0 hold now? | 0. It took the 0 that was meant for row 1. |
| 3 | So when did row 0's in signal turn on? | During a write with Address at 1. It should be on only with Address at 0. |
| 4 | What is row 0's In pin wired from? | Straight from In. It should come from slot 2, which is In AND NOT Address. |
| 5 | Why did looks 1, 2 and 3 pass? | Row 1 was wired right. Only a write to row 1 could show that row 0 was listening too. |

One wrong wire, and the first three looks could not see it. The script had to write a different value to the other row and come back.

## Your turn (faded example)

A memory on the bench has its Out wired from slot 4, not from slot 6. Everything else is right.

1. Slot 4 is row ___.
2. With Address at 0, Out shows row ___, which is ___ (right or wrong).
3. With Address at 1, Out should show row ___ and shows row ___.
4. The script writes a 1 to row 0 and then sets Address to 1. Row 1 holds ___, and Out shows ___.
5. So the bench stops at look ___.

<details><summary>Answer</summary>

1. Row 0.
2. Row 0, which is right.
3. It should show row 1, and it shows row 0.
4. Row 1 holds 0, and Out shows 1.
5. Look 2.

</details>

## Say why

Why can the data go to every row at once? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A row stores only when its own in signal is on.
- The address turns on just one.

</details>

## Practice

1. Address is 1 and In is 1. What do slots 1, 2 and 3 give?

<details><summary>Answer</summary>

Slot 1 gives 0, because it is NOT Address. Slot 2 gives 0. Slot 3 gives 1. So only row 1 will take the bus at the tick.

</details>

2. In is 0. What do slots 2 and 3 give, whatever the address?

<details><summary>Answer</summary>

Both give 0. Each AND gate has In as one of its pins, so with In at 0 no row's in signal can turn on, and a tick writes nothing.

</details>

3. Row 0 holds 1 and row 1 holds 0. Address is 1. What is Out? Then In turns on with Bus at 1, and the clock ticks. What is Out now, and what does row 0 hold?

<details><summary>Answer</summary>

Out is 0, row 1's bit. After the tick row 1 holds 1, so Out is 1. Row 0 still holds 1: its in signal was 0, so the tick did not reach it.

</details>

4. A memory has four rows. How many address bits does it need, and how many AND gates steer the In signal?

<details><summary>Answer</summary>

Two address bits and four AND gates, one for each row. Each AND gate takes its row's decoder line and In.

</details>

5. Stretch. In the two-row memory, the bus wire runs to both rows. A learner says that wastes a wire, and the bus should go through a gate so only the chosen row sees the data. Would that memory still work? What does it cost?

<details><summary>Answer</summary>

It would work, and it would cost extra gates for no gain. A row that is not written ignores its D pin whatever is on it, because its in signal is 0. Steering In alone is enough, and it is one wire for each row however wide the row is. Steering the data would need a gate for every bit of every row.

</details>

## Check yourself

1. Which slots steer a write, and which slot steers a read?
2. Does reading need a tick?
3. How many register bits does the machine's memory of sixteen bytes hold?

<details><summary>Answer</summary>

1. Slots 1, 2 and 3 steer a write. Slot 6, the multiplexer, steers a read.
2. No. Out shows the chosen row all the time.
3. 128: sixteen rows of eight.

</details>

## Try it outside the lesson

**One thing to do today:** with your memory built, write your own pattern into the two rows and read it back in the other order.

**Worth keeping:** the address steers the in signal on the way in and the choice on the way out.

## Where this goes next

You now have an ALU, registers, a counter and a memory, and you have built one of each from gates. So far nothing joins them. The next unit, The bus, gives them one shared road.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
