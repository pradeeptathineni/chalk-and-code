---
title: "Unit 10: Remembering and keeping time"
summary: "Give the latch a data wire and a store wire, shrink 'when' to one tick of a clock, and build the register and the counter the machine is made of."
tags: [logic, circuits, computer-science]
---

Unit 6 built a latch that holds one bit. This unit turns it into parts a computer can use. First the latch gets one wire for the bit and one for the moment. Then a clock gives the whole circuit one shared moment, and the flip-flop takes its bit only then. Eight flip-flops with an in signal make a register, which holds one byte. A register that can add one to itself is a counter.

**Who it's for:** grades 7 to 8 and up. Each lesson is one idea, and they stack, so take them in order.

| # | Lesson | Level | Sim |
|---|---|---|---|
| 1 | [The D latch: what to store, and when](./01-the-d-latch.md) | 3 | parts of a computer |
| 2 | [The clock and the flip-flop](./02-the-clock-and-the-flip-flop.md) | 3 | parts of a computer |
| 3 | [The register: holding a byte](./03-the-register.md) | 3 | parts of a computer |
| 4 | [The counter: a register that counts](./04-the-counter.md) | 3 | parts of a computer |
| 5 | [Build it: a latch, a flip-flop, a register bit and a counter](./05-build-the-keeping-parts.md) | 3 | gate bench |

**Before you start:** know the SR latch ([Unit 6](../06-remembering/index.md)), the multiplexer and the ALU's control wire ([Unit 9](../09-choosing/index.md)).

**Unit check:** if you can say what a flip-flop, a register and a counter each hold after a list of ticks and signals, without the simulation, you have this unit at level 3.
