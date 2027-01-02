---
id: logic-and-circuits.real-tools.logic-analyzer
title: "A logic analyzer: every wire, every tick"
summary: "Read a recording of every control line and the bus of your machine, tick by tick, and find the first tick where a faulty machine goes wrong."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: real-tools
prerequisites: [logic-and-circuits.the-machine.find-the-bug, logic-and-circuits.the-machine.steps-and-control-signals, logic-and-circuits.keeping-time.clock-and-flip-flop]
sims: [logic-analyzer]
sources:
  - { title: "Wikipedia, Logic analyzer", url: "https://en.wikipedia.org/wiki/Logic_analyzer", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Digital timing diagram", url: "https://en.wikipedia.org/wiki/Digital_timing_diagram", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - read a capture: which control lines were on and what the bus carried at any tick
> - find the first tick where a faulty machine departs from its program
> - use a trigger to jump to the part of a long capture that matters

## From earlier lessons

- From [Find the bug in your program](../13-the-machine/08b-find-the-bug.md), unit 13: look for the first wrong value, and fix one thing at a time.
- From [Steps and control signals](../13-the-machine/03-steps-and-control-signals.md), unit 13: each step is a few wires switched on.
- From [The clock and the flip-flop](../10-keeping-time/02-the-clock-and-the-flip-flop.md), unit 10: things are stored on the tick.

Which wrong value do you chase first?

<details><summary>Answer</summary>

The first one.

</details>

## Start here

A team loses a game by one point. The coach wants to know why. Does the coach stare at the final score, or watch the recording of the game?

The recording. The score only says that something went wrong. The recording shows the play where it did.

Your machine shows 38 when it should show 65. The display is its final score. What would a recording of a computer even look like?

## The common wrong idea

"The answer is wrong, so the part that makes the answer is broken."

The wrong number shows up at the ALU and the display, so that is where the eye goes.

But every tick hands its result to the next one. A wrong byte fetched at tick 6 becomes a wrong address at tick 7 and a wrong sum at tick 9. The ALU added correctly. It was given the wrong thing to add. What you want is the first tick that differs from what should have happened. Everything after it is damage.

## The idea

**Record every wire at every tick, then look for the first tick that is not what the program calls for.**

A **logic analyzer** is the tool that makes the recording. It has a set of small clips. You put one on each wire you want to watch. Each time it looks, it writes down a 0 or a 1 for every clip. It understands nothing about your circuit. It only reports what the wires did.

The recording is called a **capture**. It is drawn the way you drew the flip-flop's timing diagram: one row for each wire, time running left to right. A row that steps up is a wire that went to 1. Wires that belong together, like the eight wires of the bus, are shown as one row with the number they spell.

A capture of a real program can be thousands of ticks long. So an analyzer has a **trigger**: you name a wire, and it jumps to the next moment that wire is on. "Take me to where the display is loaded" is a trigger.

One limit matters. An analyzer only sees a wire at the moments it looks. If it looks at every second tick, a line that was on for one tick in between is simply missing from the capture. Real analyzers are set to look several times faster than the fastest thing they are watching.

To find a fault, you need to know what should happen. You do: you know the program, and you know the steps of each instruction. Go tick by tick, say what each tick should do, and compare.

## Play with it

[![Logic analyzer simulation](../../../sims/logic-analyzer/preview.png)](../../../sims/logic-analyzer/index.html)

Open the sim: [Logic analyzer](../../../sims/logic-analyzer/index.html)

The analyzer has a clip on each of the sixteen control lines, at the pin where the line ends, and eight on the bus. The lit column is the marker. Under the picture, the tick at the marker is read out in words. The program as it was written is listed above the picture.

Try this:
1. On **A healthy machine**, press **Next tick** until the marker is on tick 4. Which lines are on, and what is on the bus?
2. Carry on to tick 9. Which part is sending, and what number does the bus carry?
3. Leave "Trigger on" at display in, press **First tick**, then **Go to the next time it is on**. Which tick does it jump to?
4. Set the analyzer to look at every 2nd tick. How many times was a line on without the analyzer seeing it? Set it back to every tick.
5. Press **It shows 38**. Step from the first tick, comparing the bus with the program as written. When you reach the first tick that differs, press **The fault starts at this tick**.
6. Press **It shows 38 again**. This time memory is right, so watch the lines. Which line should have been on, and was not?
7. Press **It never finishes**. Which two lines are on together that never should be?
8. Press **It stops one short**. The capture is 70 ticks long. Set "Trigger on" to halt, jump to it, and step back from there.

## Worked example

Read ticks 5 to 9 of the healthy machine. They are the second instruction, ADD 13.

| Tick | Lines on | Bus | What it means |
|---|---|---|---|
| 5 | PC out, MAR in | 1 | Fetch, step 1: the address of the next instruction goes to memory |
| 6 | memory out, IR in, PC count | 45 | Fetch, step 2: the byte 0010 1101 comes out. That is ADD 13 |
| 7 | IR out, MAR in | 13 | The address part, 13, goes to memory |
| 8 | memory out, B in | 27 | The number at address 13 goes into B |
| 9 | ALU out, A in, flags in | 65 | The ALU's sum, 38 + 27, goes into A |

Every row can be checked against something you know. Tick 6 must carry the byte at address 1 of the program. Tick 8 must carry the number at address 13. A row that fails its check is where to look.

## Your turn (faded example)

Ticks 10 to 12 of the healthy machine are the third instruction. The byte at address 2 is 1110 0000.

1. At tick 10, PC out and MAR in are on, and the bus carries ___.
2. At tick 11, the bus carries the byte 1110 0000, which is the instruction ___.
3. At tick 12, the line ___ is on, so register A is sending.
4. At tick 12, the line ___ is on, so the display takes the bus.
5. The bus at tick 12 carries ___.

<details><summary>Answer</summary>

1. 2, the address of the third instruction.
2. OUT.
3. A out.
4. display in.
5. 65.

</details>

## Say why

Why capture every tick and not just the final display? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The display says that something went wrong.
- The first tick that differs says when.

</details>

## Practice

1. In a capture, "memory out" and "A in" are on together and the bus reads 38. In words, what happened at that tick?

<details><summary>Answer</summary>

Memory put the byte 38 on the bus and register A took it. That is the last step of a LOAD.

</details>

2. A capture shows "ALU out" and "memory out" on at the same tick. What is wrong, and what does the bus carry?

<details><summary>Answer</summary>

Two parts are sending at once, which breaks the one-sender rule. The bus carries nothing you can trust. The analyzer in this lesson shows that as two question marks.

</details>

3. A machine shows a wrong answer. Its capture differs from the program at ticks 14, 15 and 19. Which one do you investigate, and why?

<details><summary>Answer</summary>

Tick 14. It is the first, so nothing before it can have caused it. Ticks 15 and 19 may only be damage passed on from 14.

</details>

4. An analyzer looks at every 4th tick. A control line is on for exactly one tick, at tick 6. Does the capture show it?

<details><summary>Answer</summary>

No. The analyzer looks at ticks 1, 5, 9 and so on. Tick 6 falls between two looks, so the line appears to have stayed at 0.

</details>

5. Stretch. In "It shows 38 again" the bus carried the right byte, 27, at the faulty tick. Why did the machine still get the wrong sum?

<details><summary>Answer</summary>

A byte on the bus does nothing unless some part's "in" line is on to take it. "B in" never reached its pin, so B kept 0, and the ALU added 38 and 0.

</details>

## Check yourself

1. What does a logic analyzer write down, and how often?
2. What is a trigger for?
3. Why look for the first wrong tick and not the most obvious one?

<details><summary>Answer</summary>

1. A 0 or a 1 for each wire it is clipped to, each time it looks.
2. Jumping to the moment a chosen wire is on, so you need not step through a long capture.
3. Every later tick is built on the earlier ones, so later faults may only be damage from the first.

</details>

## Try it outside the lesson

**One thing to do today:** open the machine from Unit 13, load your own program, and before you run it, write down what the bus should carry on its first six ticks. Then step the clock and check yourself against it. That list is a capture you predicted.

**Worth keeping:** the display tells you that something went wrong, and the capture tells you when.

## Where this goes next

- [Describe a circuit in text](./03-describe-a-circuit-in-text.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
