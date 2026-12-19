---
title: "Unit 6: Remembering"
summary: "Wire gates in a loop so a circuit holds a bit, then build an SR latch that you can set and reset."
tags: [logic, circuits, computer-science]
---

Every circuit so far forgot its inputs the moment they changed. Feedback, an output wired back to an input, changes that. This unit shows how a ring of gates holds a value, and builds the SR latch, the first circuit that stores a bit you can set and clear.

**Who it's for:** grades 7 to 8. The ideas are short, but they ask you to hold a circuit's history in mind, not just its inputs. A student who is comfortable tracing a full adder is ready.

| # | Lesson | Level | Sim |
|---|---|---|---|
| 1 | [A loop that remembers](./01-a-loop-that-remembers.md) | 3 | latch lab |
| 2 | [The SR latch](./02-the-sr-latch.md) | 3 | latch lab |

**Before you start:** know NOT, OR, and NOR and how to read a truth table, and have finished [Unit 5](../05-a-machine-that-adds/index.md), where gates feed other gates.

**Unit check:** if you can trace Q through a run of set and reset pulses on a NOR latch, and explain why S and R both at 1 is the pair to avoid, you have this unit at level 3.
