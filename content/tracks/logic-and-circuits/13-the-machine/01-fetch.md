---
id: logic-and-circuits.the-machine.fetch
title: "Fetch: how a computer finds its next instruction"
summary: "Follow the program counter as it sends an address to memory and an instruction comes back, two clock ticks at a time."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-bus.moving-a-byte, logic-and-circuits.keeping-time.counter, logic-and-circuits.memory.sixteen-bytes, logic-and-circuits.the-bus.one-sender]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Program counter", url: "https://en.wikipedia.org/wiki/Program_counter", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Instruction cycle", url: "https://en.wikipedia.org/wiki/Instruction_cycle", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what the program counter holds and why a computer needs one
> - trace the two clock ticks that fetch one instruction
> - explain why fetching takes two ticks when there is only one bus
> - predict the program counter and the instruction register after any number of ticks

## From earlier lessons

- From [Moving a byte across the bus](../12-the-bus/02-moving-a-byte.md), unit 12: one out, one in, one tick.
- From [The counter: a register that counts](../10-keeping-time/04-the-counter.md), unit 10: a counter counts by itself and jumps when it is given a number.
- From [Memory: sixteen bytes and an address](../11-memory/01-sixteen-bytes-and-an-address.md), unit 11: the address says where, and the byte is what is there.
- From [The bus: one sender at a time](../12-the-bus/01-one-sender-at-a-time.md), unit 12: one part at a time may speak.

What do you need to switch on to copy a byte from one register to another?

<details><summary>Answer</summary>

The sender's out and the receiver's in, for one tick.

</details>

## Start here

You are cooking from a recipe with ten steps. The phone rings in the middle of step 3. When you come back to the kitchen, how do you know what to do next?

Most people keep a finger on the page, or remember "I'm on step 3". To follow steps in order, you have to keep your place.

A computer follows steps too. Its recipe is a list of bytes in memory. A byte is eight bits, such as 0001 1100. Where does it keep its finger?

## The common wrong idea

"The computer can see its whole program at once, so it just knows which instruction comes next."

You can see the whole program. All sixteen bytes are there on the screen.

The machine can't. It has one bus, and the bus carries one byte at a time. Memory hands over one byte, the one at the address it is given, and nothing else. So the machine needs a part whose only job is to hold the place.

## The idea

**A computer keeps its place with a counter, and uses it to get one instruction out of memory at a time.**

That counter is the **program counter**, PC for short. It holds the address of the next instruction. It is the counter you built: it can hold a number and it can count up by one.

Getting the next instruction out of memory is called a **fetch**. It takes two ticks of the clock.

**Tick 1: say where.** The program counter puts its address on the bus. The memory address register, MAR for short, takes it. Memory always looks at the row whose address is in that register, so from this moment it is looking at that row.

**Tick 2: get it, and move the finger.** Memory puts the byte from that row on the bus. The **instruction register**, IR for short, takes it. It is an ordinary register whose job is to hold the instruction while the machine works on it. On the same tick, the program counter counts up by one, so it already points at the instruction after this one.

Why two ticks and not one? The address and the instruction both have to cross the same bus, and only one part may put a value on the bus at a time. Two values, two turns.

Why does the counter move on during the fetch? Because then it is always ready. Whatever the instruction turns out to be, the place is already kept.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=fetch)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=fetch)

This view shows only the four parts a fetch uses. Press **Tick the clock** or the **T** key. **S** starts over. The instruction is fetched and not carried out, so nothing else moves.

Try this:
1. Before you tick, read the program counter. Which row of memory will be fetched first?
2. Tick once. Which part put its value on the bus, and which part took it?
3. Tick again. What is in the instruction register now, and what does the program counter say?
4. Keep ticking until the program counter reads 4. How many ticks did that take in all?
5. Tick on past address 15. What does the program counter do when it runs out of addresses?

## Worked example

Memory holds 0001 1100 at address 0 and 0010 1101 at address 1. Everything else starts at zero. Trace the first four ticks.

| Tick | On the bus | Who sent it | Who took it | PC after | IR after |
|---|---|---|---|---|---|
| 1 | 0000 0000 | program counter | memory address register | 0 | 0000 0000 |
| 2 | 0001 1100 | memory | instruction register | 1 | 0001 1100 |
| 3 | 0000 0001 | program counter | memory address register | 1 | 0001 1100 |
| 4 | 0010 1101 | memory | instruction register | 2 | 0010 1101 |

Tick 1 sends address 0, so memory looks at row 0. Tick 2 brings back that row's byte, and the counter moves to 1. Ticks 3 and 4 do the same for address 1. Notice the instruction register keeps its old byte during tick 3. A register holds its value until it is told to take a new one.

## Your turn (faded example)

Carry on from the table above. Address 2 holds 1110 0000.

1. On tick 5, the program counter puts ___ on the bus.
2. The part that takes it is the ___.
3. On tick 6, memory puts ___ on the bus.
4. After tick 6 the instruction register holds ___ and the program counter holds ___.

<details><summary>Answer</summary>

1. 0000 0010, which is the address 2.
2. The memory address register.
3. 1110 0000, the byte at address 2.
4. The instruction register holds 1110 0000 and the program counter holds 3. It counted up on the same tick the byte was fetched.

</details>

## Say why

Why does a fetch take two ticks? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The address has to cross the bus first, then the instruction.
- Only one can be on the bus at a time.

</details>

## Practice

1. The program counter holds 9. After one complete fetch, what does it hold, and which address did the instruction come from?

<details><summary>Answer</summary>

It holds 10, and the instruction came from address 9. The counter gives its address first and counts up afterward, so the fetch uses the old value.

</details>

2. A machine fetches without carrying anything out. It starts with the program counter at 0. How many ticks pass before the byte at address 5 is in the instruction register?

<details><summary>Answer</summary>

12 ticks. Each fetch takes 2 ticks, and addresses 0 through 5 are six fetches: $6 \times 2 = 12$.

</details>

3. A builder forgets the wire that tells the program counter to count up. Everything else works. What does the machine do?

<details><summary>Answer</summary>

It fetches the instruction at address 0 again and again. The counter still gives its address and memory still answers, but the address never changes, so the place is never moved on.

</details>

4. Stretch. The program counter in this machine is four bits wide. What is the longest program it can step through, and what would you change to allow a longer one?

<details><summary>Answer</summary>

Sixteen bytes, because four bits make $2^4 = 16$ addresses, 0 through 15. A wider counter and a wider memory address register allow more: eight bits would reach 256 bytes. Memory would need that many rows too.

</details>

## Check yourself

1. What does the program counter hold?
2. What crosses the bus on each of the two ticks of a fetch?
3. Why can't a fetch be done in one tick on this machine?

<details><summary>Answer</summary>

1. The address of the next instruction.
2. First the address, from the program counter to the memory address register. Then the instruction, from memory to the instruction register.
3. There is one bus and it carries one value at a time. The address and the instruction each need a turn.

</details>

## Try it outside the lesson

**One thing to do today:** open the simulation, cover the program counter with your thumb, and say its value before each tick.

**Worth keeping:** a computer keeps its place with a counter.

## Where this goes next

The byte is now sitting in the instruction register. The next lesson, [Instructions are numbers](./02-instructions-are-numbers.md), shows how the machine reads it.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
