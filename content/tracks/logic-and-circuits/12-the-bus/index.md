---
title: "Unit 12: The bus"
summary: "Join every part to one shared set of eight wires, let one part send at a time, and move bytes between registers by hand."
tags: [logic, circuits, computer-science]
---

You have an ALU, registers, a counter and a memory. This unit joins them. Every part shares one set of eight wires, the bus. An out signal lets one part put its byte there, an in signal lets another take it, and a tick makes it happen. By the end you are running a small computer by hand.

**Who it's for:** grades 7 to 8 and up. Take the two lessons in order.

| # | Lesson | Level | Sim |
|---|---|---|---|
| 1 | [The bus: one sender at a time](./01-one-sender-at-a-time.md) | 3 | parts of a computer |
| 2 | [Moving a byte across the bus](./02-moving-a-byte.md) | 3 | parts of a computer |

**Before you start:** know the register with its in signal and the clock tick ([Unit 10](../10-keeping-time/index.md)), and memory ([Unit 11](../11-memory/index.md)).

**Unit check:** if you can say what the bus carries for any set of out signals, and swap two registers in three ticks, you have this unit at level 3.
