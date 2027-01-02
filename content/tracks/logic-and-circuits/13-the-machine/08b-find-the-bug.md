---
id: logic-and-circuits.the-machine.find-the-bug
title: "Find the bug in your program"
summary: "Fix a program by saying what you wanted, finding the first wrong value, and changing one thing."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.write-your-own-program, logic-and-circuits.the-machine.instructions-are-numbers, logic-and-circuits.the-machine.your-first-program-in-binary]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Debugging", url: "https://en.wikipedia.org/wiki/Debugging", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - find a fault by comparing what the machine showed with what you wanted
> - tick through a program to the instruction that went wrong
> - fix one thing at a time and test again

## From earlier lessons

- From [Write your own program](./08-write-your-own-program.md), unit 13: a loop needs something that changes, a check, and a way out.
- From [Instructions are numbers](./02-instructions-are-numbers.md), unit 13: the left four bits say what to do, and the right four bits say where.
- From [Your first program in binary](./07-your-first-program-in-binary.md), unit 13: the machine runs from address 0, one instruction at a time.

What three things does a loop need?

<details><summary>Answer</summary>

Something that changes, a check, and a way out.

</details>

## Start here

You bake a cake from a new recipe and it comes out flat. Do you throw the recipe away, or look for the step that went wrong?

<details><summary>Answer</summary>

Look for the step. You already know this one: when something made from steps fails, one of the steps is at fault.

</details>

Your program should show 1, 2, 3, 4, 5. It shows 1, 1, 1, 1. Which value would you look at first?

## The common wrong idea

"Good programmers write programs that work the first time."

Finished programs look as if they were always correct.

Almost none were. Every program of any size was wrong before it was right. What a practiced programmer has is a calm way of finding the fault.

## The idea

**Find the first value that is wrong, then the step that made it wrong.**

A fault in a program is called a **bug**, and finding and fixing it is **debugging**. Debugging is part of writing a program, the way tasting is part of cooking.

1. **Say what you wanted.** Write the numbers the display should show.
2. **Run it and find the first difference.** If the display should show 1, 2, 3 and shows 1, 1, 1, the first wrong value is the second one.
3. **Tick up to that point and watch.** Go one step at a time until a register holds something you did not expect. The instruction that just ran, or the byte it read, is the bug.
4. **Fix that one thing and run it again.** One fix at a time, so you know what each fix did.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=challenge)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=challenge)

Pick **Count up to 5** and enter the counting loop from [Write your own program](./08-write-your-own-program.md).

Try this:
1. Check that it passes. Then change the byte at address 2 from 0100 1101 to 0000 1101 and check again. What does the check say was the first wrong value?
2. Start over and tick until that wrong value reaches the display. Which register held something you did not expect, and which instruction should have prevented it?
3. Fix the byte and check again.

## Worked example

The byte at address 2 of the counting loop was entered as 0000 1101, with one bit missed.

1. Wanted: 1, 2, 3, 4, 5.
2. The check says it showed 1, 1, 1, 1 and more. Value number 2 was 1 when 2 was wanted.
3. So the first pass was right and the second was wrong. Tick to the second pass and watch LOAD 13: it puts 0 into A, when the count should have been 1 by then.
4. The count was never saved. Address 2 should have saved it, and decoding the byte there shows 0000 is NOP, not STORE.
5. Fix the one bit and run again. It passes.

## Your turn (faded example)

Another copy of the loop shows 1, 2, 3, 4 and stops.

1. Wanted: 1, 2, 3, 4, 5. The first difference is value number ___, which is missing.
2. The program stopped, so the check came out zero when the count was ___.
3. The byte to look at is at address ___, and it should hold ___.

<details><summary>Answer</summary>

1. Value number 5.
2. 4.
3. Address 15, the number the loop stops at. It should hold 5, which is 0000 0101.

</details>

## Say why

Why look for the first wrong value? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Later values are built from earlier ones.
- The first wrong one is closest to the fault.

</details>

## Practice

1. In the counting loop, a learner puts JUMP 1 at address 6 where JUMP 0 should be. The display shows 1, 253, 249 and on. Where is the first difference, and what does it point at?

<details><summary>Answer</summary>

The second value. It points at whatever starts the second pass: the jump back skips LOAD 13, so A still holds what the check left there, and the count is not reloaded.

</details>

2. A loop's byte at address 14, the number added each time, holds 2 in place of 1. What does the display show first?

<details><summary>Answer</summary>

2, and then 4, 6 and on. The first value is already wrong, so look at what goes into it: the ADD and the number it adds.

</details>

3. Why fix only one thing before running again?

<details><summary>Answer</summary>

So you know what each fix did. Two changes at once can hide which one helped, or add a new fault.

</details>

## Check yourself

1. Your program shows 2, 4, 7 and you wanted 2, 4, 6. Where do you start looking?
2. What is a bug?

<details><summary>Answer</summary>

1. At the third value, the first one that is wrong. Tick until just before it is shown and watch for a register holding something you did not expect.
2. A fault in a program.

</details>

## Try it outside the lesson

**One thing to do today:** flip one bit in a program that works, on purpose. Predict what will go wrong, then check.

**Worth keeping:** look for the first wrong value, and fix one thing at a time.

## Where this goes next

You have been the assembler for three lessons: looking up each code, counting addresses, and pressing every bit. In the last lesson of this unit, [An assembler: words in, bytes out](./09-an-assembler.md), the machine's own kind does that job for you.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
