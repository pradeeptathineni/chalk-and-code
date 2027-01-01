---
title: "Going further: the engineer's tools"
summary: "Read a chip's datasheet, find a fault with a logic analyzer, and describe the parts you built as text in Verilog, the way working engineers do."
tags: [logic, circuits, computer-science]
---

The course ended with Unit 13: you built a processor and it ran a program you wrote. This unit is for going further with that machine. People who build computers for a living lean on three tools, and here each one is put in your hands. You read the datasheet for a register and a counter and work out how fast a clock can tick. You record every wire of your machine with a logic analyzer and hunt down a fault. Then you write the parts you built as text, in Verilog, and a tool checks them and counts the gates.

**Who it's for:** grades 7 to 8 and up. The lessons can be taken in any order once the machine is built, but the two Verilog lessons go together.

| # | Lesson | Level | Sim |
|---|---|---|---|
| 1 | [Reading a datasheet](./01-reading-a-datasheet.md) | 4 | datasheet |
| 2 | [Timing on a datasheet](./01b-datasheet-timing.md) | 4 | datasheet |
| 3 | [A logic analyzer: every wire, every tick](./02-a-logic-analyzer.md) | 4 | logic analyzer |
| 4 | [Describe a circuit in text](./03-describe-a-circuit-in-text.md) | 4 | Verilog bench |
| 5 | [A flip-flop in one line](./04-a-flip-flop-in-one-line.md) | 4 | Verilog bench |

**Before you start:** finish the course, through Unit 13. You need the register and the counter, the bus and its one-sender rule, the control lines, and the steps of an instruction.

**Unit check:** if you can read a setup time off a datasheet, point to the first wrong tick in a recording of a faulty machine, and write a multiplexer and a register bit in Verilog, you have this unit at level 4.
