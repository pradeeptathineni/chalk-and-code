---
id: logic-and-circuits.memory.sixteen-bytes
title: "Memory: sixteen bytes and an address"
summary: "Line up sixteen registers, pick one with a four-bit address and a decoder, and read or store one byte at a time."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: memory
prerequisites: [logic-and-circuits.keeping-time.counter, logic-and-circuits.choosing.decoder, logic-and-circuits.keeping-time.register, logic-and-circuits.choosing.multiplexer]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Random-access memory", url: "https://en.wikipedia.org/wiki/Random-access_memory", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Memory address register", url: "https://en.wikipedia.org/wiki/Memory_address_register", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what an address is and what the memory address register holds
> - say which byte memory hands over for any address
> - store a byte at one address without touching the others

## From earlier lessons

- From [The counter: a register that counts](../10-keeping-time/04-the-counter.md), unit 10: a counter counts by itself and jumps when it is given a number.
- From [The decoder: one line out of many](../09-choosing/02-the-decoder.md), unit 9: a decoder turns a number into one live wire.
- From [The register: holding a byte](../10-keeping-time/03-the-register.md), unit 10: a register holds its byte until a tick finds its in signal on.
- From [The multiplexer: picking one input](../09-choosing/01-the-multiplexer.md), unit 9: a multiplexer passes the input its select line names.

How many lines does a decoder with a 4 bit input drive?

<details><summary>Answer</summary>

16.

</details>

## Start here

A wall of mailboxes stands in the lobby of an apartment building, sixteen of them, numbered 0 to 15. The mail carrier has a letter for apartment 12. How many boxes does it go into? And when the person in apartment 12 comes down for the mail, how many boxes do they open?

One, both times. The number on the box says where a thing is. It says nothing about what is inside.

A computer keeps its program in a wall of boxes like that. What are the boxes, and who reads the numbers?

## The common wrong idea

"The address of a byte and the byte itself are the same kind of thing, so they can be mixed up freely."

Both are just bit patterns. An address 0101 and a stored value 0000 0101 look much alike.

They do different jobs. The address goes to a decoder and chooses a row. The byte is what sits in that row. Address 12 can hold the number 38, or 0, or 12. Changing what is stored at an address never changes the address.

## The idea

**Memory is a set of registers with numbers on them, and an address picks the one that answers.**

This course's memory has sixteen rows. Each row is a register holding one byte. The rows are numbered 0 to 15, and a row's number is its **address**. Four bits are enough to write any address.

One more register stands in front of memory: the **memory address register**. It holds four bits, the address memory is looking at right now. Those four bits go into the sixteen-line decoder from Unit 9, and the decoder turns on one line. Each line runs to one row. So at any moment exactly one row is live.

Reading. The live row puts its byte on memory's output. Memory is always handing over the byte at the current address, the way the ALU is always answering. Change the address and a different byte appears. No tick is needed, and nothing in memory changes.

Storing. Memory has an in signal, like a register. A tick with in on: the live row takes the byte waiting at memory's input. The other fifteen rows have their lines at 0, so they sit through the tick unchanged.

| To do this | Set the address | In signal | Tick? |
|---|---|---|---|
| Read a byte | to the row you want | off | no |
| Store a byte | to the row you want | on | yes |

Memory does not care what its bytes mean. A row can hold a number to add, or an instruction for the machine. Both are eight bits in a register.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=memory)

Open the sim: [Memory](../../../sims/logic-parts/index.html?mode=memory)

Each row shows its address, its byte, and the byte read as a number. The lit row is the one the address picks. Tap an address bit or a row, or use the buttons. **N** goes to the next address.

Try this:
1. The address is 12. What byte does memory hand over? What number is that?
2. Press **Next address**. Which row answers now, and with what?
3. Set the address bits to 0000. What is stored in row 0?
4. Go to address 9. Set the byte to store to 0000 0111, turn on the **In signal** and press **Tick**. What does row 9 hold?
5. Look at the other rows. Did any of them change?
6. Turn the in signal off and press **Next address** until you come back around to row 9. Is the 7 still there?

## Worked example

Rows 12 and 13 hold 38 and 27. Put the number 5 in row 12, then check that row 13 was left alone.

| Step | What you do | Result |
|---|---|---|
| 1 | Set the address register to 1100 | the decoder turns on line 12; memory hands over 0010 0110 (38) |
| 2 | Put 0000 0101 at memory's input | nothing changes yet |
| 3 | Turn the in signal on | nothing changes yet |
| 4 | Tick | row 12 takes 0000 0101 |
| 5 | Turn the in signal off | so the next tick stores nothing |
| 6 | Set the address register to 1101 | memory hands over 0001 1011 (27): row 13 is as it was |

Storing took an address, a byte, the in signal and one tick. Reading took only the address.

## Your turn (faded example)

Row 3 holds 1111 0000. You want row 6 to hold 0000 1001.

1. Set the address register to ___.
2. The decoder turns on line ___.
3. Put ___ at memory's input and turn on ___.
4. After one ___, row 6 holds 0000 1001.
5. Row 3 now holds ___, because ___.

<details><summary>Answer</summary>

1. 0110.
2. Line 6.
3. 0000 1001, and the in signal.
4. Tick.
5. 1111 0000, because its decoder line was 0, so the tick did not reach it.

</details>

## Say why

Why does only one row of memory answer? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The decoder turns the address into one live line.
- Only that row is read or stored.

</details>

## Practice

1. The memory address register holds 1011. Which row is live?

<details><summary>Answer</summary>

Row 11. 1011 is 8 + 2 + 1.

</details>

2. Row 13 holds 0001 1011. The address is 13 and the in signal is off. What does memory hand over, and what does a tick do?

<details><summary>Answer</summary>

It hands over 0001 1011, which is 27. A tick does nothing, because the in signal is off. Reading needs no tick.

</details>

3. How many address bits would a memory of 256 rows need?

<details><summary>Answer</summary>

Eight. Eight bits make 256 patterns, 0 to 255, one for each row.

</details>

4. The address is 4 and the in signal is on. The byte at the input is 0000 0001. After one tick, which rows have changed?

<details><summary>Answer</summary>

Row 4 only. The decoder turned on line 4 alone, so only row 4 took the byte.

</details>

5. Stretch. Why does memory need a memory address register? Why not wire the address straight in from wherever it comes from?

<details><summary>Answer</summary>

The address has to stay put while memory is being read or written. The part that supplied it will move on to other work. A register catches the address on one tick and holds it steady for as long as it is needed.

</details>

## Check yourself

1. What is an address?
2. What does the memory address register hold?
3. What three things does storing a byte need, besides the byte?

<details><summary>Answer</summary>

1. The number of a row in memory.
2. The address memory is looking at right now.
3. The address, the in signal on, and a tick.

</details>

## Try it outside the lesson

**One thing to do today:** store your age at address 7 in the simulation, go to another address, come back, and read it.

**Worth keeping:** the address says where, and the byte is what is there.

## Where this goes next

In the next lesson you build a small memory on the bench, from the register bit and the multiplexer you made.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
