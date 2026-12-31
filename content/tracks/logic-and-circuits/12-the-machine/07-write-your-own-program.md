---
id: logic-and-circuits.the-machine.write-your-own-program
title: "Write your own program"
summary: "Write programs that loop and decide, test them, and fix them by finding the first thing that went wrong."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.your-first-program-in-binary]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Debugging", url: "https://en.wikipedia.org/wiki/Debugging", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Control flow", url: "https://en.wikipedia.org/wiki/Control_flow", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - write a program with a loop that ends by itself
> - keep a value in memory so a loop can come back to it
> - find a fault by comparing what the machine showed with what you wanted
> - write, test and fix a program of your own design

## Start here

You bake a cake from a new recipe and it comes out flat. Do you throw the recipe away, or look for the step that went wrong?

You look for the step. You already know this one: when something made from steps fails, the fault is in one of the steps, and the job is to find which.

A program is made from steps. When yours shows the wrong numbers, how do you find the one at fault?

## The common wrong idea

"Good programmers write programs that work the first time."

It feels right because finished programs look as if they were always correct.

Almost none were. Every program of any size was wrong before it was right. What a practiced programmer has is a calm way of finding the fault: run it, compare what happened with what was wanted, and fix the first difference.

## The idea

**Plan the program in words, turn it into bytes, test it, and fix the first thing that goes wrong.**

A fault in a program is called a **bug**, and finding and fixing it is **debugging**. Debugging is part of writing a program, the way tasting is part of cooking.

The first three moves are the ones from the last lesson. The fourth is new, and it has a method.

1. **Say what you wanted.** Write the numbers the display should show.
2. **Run it and find the first difference.** If the display should show 1, 2, 3 and shows 1, 1, 1, the first wrong value is the second one.
3. **Tick up to that point and watch.** Go one step at a time until a register holds something you did not expect. The instruction that just ran, or the byte it read, is the bug.
4. **Fix that one thing and run it again.** One fix at a time, so you know what each fix did.

Programs worth writing usually repeat something, so most of yours will have a loop. A loop on this machine needs three things:

- **something that changes** on every pass, such as a count
- **a check** that sets a flag: a SUB or an ADD
- **two jumps**: one that leaves when the flag says so, and one that goes back

One more thing to know. A has to do everything: hold the count, do the check, and feed the display. A check with SUB writes over A. So a loop often keeps its count in a row of memory, with STORE to save it and LOAD to get it back.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=challenge)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=challenge)

Pick a goal at the top. Enter your program with the bit buttons, and press **Check my program**. The check names the first value that was wrong. **Tick the clock** runs your program one step at a time, and **Clear memory** starts the goal again.

Try this:
1. Pick **Three times a number**. Plan it in words first, then enter it. It needs no loop.
2. Pick **Count up to 5** and enter the worked example below, including the three numbers at addresses 13, 14 and 15. Check it.
3. Change the byte at address 2 from 0100 1101 to 0000 1101 and check again. What does the check say was the first wrong value?
4. Start over and tick until that wrong value reaches the display. Which register held something you did not expect, and which instruction should have prevented it?
5. Fix the byte and check again.
6. Pick **My own idea**. Decide what your program should show, type those numbers in the box, write the program, and check it.

## Worked example

Write a program that shows 1, 2, 3, 4, 5 and stops.

**Plan in words**

1. Keep a count in memory. It starts at 0.
2. Get the count, add 1, and save it.
3. Show it.
4. If it is 5, stop. If not, go back to step 2.

**What the loop needs**

| Need | Here |
|---|---|
| something that changes | the count, kept at address 13 |
| a check | subtract 5: the answer is zero only when the count is 5 |
| a jump out and a jump back | JUMPZ to HALT, then JUMP to the start |

**Instructions, then bytes**

| Address | Instruction | Byte | Why |
|---|---|---|---|
| 0 | LOAD 13 | 0001 1101 | get the count |
| 1 | ADD 14 | 0010 1110 | add 1 |
| 2 | STORE 13 | 0100 1101 | save the new count before the check writes over A |
| 3 | OUT | 1110 0000 | show it |
| 4 | SUB 15 | 0011 1111 | take away 5: sets the zero flag when the count is 5 |
| 5 | JUMPZ 7 | 1000 0111 | if zero, leave the loop |
| 6 | JUMP 0 | 0110 0000 | otherwise go round again |
| 7 | HALT | 1111 0000 | stop |
| 13 | the count | 0000 0000 | starts at 0 |
| 14 | the number 1 | 0000 0001 | how much to add each time |
| 15 | the number 5 | 0000 0101 | where to stop |

**Test**

The display shows 1, 2, 3, 4, 5 and the clock stops after 131 ticks.

**A bug, found and fixed**

Suppose the byte at address 2 was entered as 0000 1101, with one bit missed. The check says: it showed 1, 1, 1, 1 and more, and value number 2 was 1 when 2 was wanted.

So the first pass was right and the second was wrong. Tick to the second pass and watch LOAD 13: it puts 0 into A, when the count should have been 1 by then. The count was never saved. Address 2 should have saved it, and decoding the byte there shows 0000 is NOP, not STORE. Fix the one bit, and the program passes.

## Your turn (faded example)

Pick **Keep doubling**. The goal is to show 1, 2, 4, 8, 16, 32, 64, 128 and stop. Here is the plan: start with 1 in A. Show A. Save A at address 15 and add it to itself. If the sum was too big for eight bits, stop. If not, go back and show it.

| Address | Instruction | Byte |
|---|---|---|
| 0 | LOADI 1 | 0101 0001 |
| 1 | OUT | 1110 0000 |
| 2 | STORE 15 | ___ |
| 3 | ADD 15 | ___ |
| 4 | JUMPC 6 | ___ |
| 5 | JUMP ___ | ___ |
| 6 | HALT | 1111 0000 |

1. Fill in the bytes for addresses 2, 3 and 4.
2. The jump at address 5 goes back to address ___, so its byte is ___.
3. The thing that changes on every pass is ___.
4. The check is the ADD itself. It sets the carry flag when ___.

<details><summary>Answer</summary>

1. 0100 1111, 0010 1111 and 0111 0110.
2. Address 1, the OUT, so the byte is 0110 0001. Going back to address 0 would put 1 in A again and show 1 forever.
3. A, which doubles each time.
4. The sum does not fit in eight bits. 128 + 128 is 256, one more than a byte can hold, so the adder carries out and JUMPC leaves the loop. No count is needed, because the numbers themselves say when to stop.

</details>

## Practice

1. Write the program for **Three times a number**: show three times the number at address 15.

<details><summary>Answer</summary>

LOAD 15, ADD 15, ADD 15, OUT, HALT, which is 0001 1111, 0010 1111, 0010 1111, 1110 0000, 1111 0000. With 5 at address 15 it shows 15. The check also tries 85, the largest number whose triple still fits in a byte.

</details>

2. Counting to 5 can also be done with no loop: LOADI 1, OUT, LOADI 2, OUT, and so on, then HALT. How many bytes does that take? How many would it take to count to 9, and does that fit?

<details><summary>Answer</summary>

Counting to 5 takes 11 bytes: two for each number and one for HALT. Counting to 9 would take 19, and memory has 16, so it does not fit. The loop from the worked example counts to 9 with the same 11 bytes it used for 5. Only the number at address 15 changes. A loop's size does not grow with the amount of work it does.

</details>

3. In the counting loop, a learner puts JUMP 1 at address 6 where JUMP 0 should be. What does the display show?

<details><summary>Answer</summary>

1, 253, 249, 245 and on down in fours, 64 values in all, until it shows 5 and stops. The first pass is right. Then the jump goes back to ADD 14 and skips LOAD 13, so A still holds what the check left there: 1 − 5, which wraps around to 252. One is added, and 253 is saved and shown. Each pass now takes away 5 and adds 1. The check does come out as zero in the end, but only by luck. The first wrong value is the second one, which points at whatever starts the second pass.

</details>

4. Write a program for **The larger of two numbers**. A fact you need: after SUB, the carry flag is 1 when the number in A was at least as big as the number taken away, and 0 when it was smaller.

<details><summary>Answer</summary>

One way:

| Address | Instruction | Byte |
|---|---|---|
| 0 | LOAD 14 | 0001 1110 |
| 1 | SUB 15 | 0011 1111 |
| 2 | JUMPC 6 | 0111 0110 |
| 3 | LOAD 15 | 0001 1111 |
| 4 | OUT | 1110 0000 |
| 5 | HALT | 1111 0000 |
| 6 | LOAD 14 | 0001 1110 |
| 7 | OUT | 1110 0000 |
| 8 | HALT | 1111 0000 |

The subtraction is only there to set the flag. If the carry is 1, the number at 14 is at least as big, so the program jumps to the part that shows it. If not, it carries straight on and shows the number at 15. This program has no loop. It uses a jump to choose between two endings.

</details>

5. Stretch. Change the counting loop so it shows the three times table: 3, 6, 9, and on up to 30. How many bytes do you have to change?

<details><summary>Answer</summary>

Two, and both are numbers. Put 3 at address 14 (0000 0011) so the loop adds 3 each time, and 30 at address 15 (0001 1110) so it stops at 30. The eight instructions stay exactly as they were. Check it under **My own idea** with 3, 6, 9, 12, 15, 18, 21, 24, 27, 30. A program that keeps its numbers in memory can be given a new job without being rewritten.

</details>

## Check yourself

1. What three things does a loop need?
2. Your program shows 2, 4, 7 and you wanted 2, 4, 6. Where do you start looking?
3. Why does a loop often keep its count in memory and not in A?

<details><summary>Answer</summary>

1. Something that changes on each pass, a check that sets a flag, and jumps: one out and one back.
2. At the third value, the first one that is wrong. Tick until just before it is shown and watch for a register holding something you did not expect.
3. A is needed for the check and the display as well, and a check with SUB writes over it. Saving the count with STORE keeps it safe.

</details>

## Where this goes next

One thing to do today: write a program nobody asked for. Decide what it should show, and get it to pass under My own idea.

Keep it: when your program passes, press Keep this program. It goes into your bright notebook as sixteen bytes that open and run again here, and from the notebook one press puts it in your portfolio. Write the line that goes with it yourself: "I can write a program in binary that ..."

One sentence to keep: plan it, turn it into bytes, test it, and fix the first thing that goes wrong.

You started this course with true and false. You have now built gates from switches, an adder from gates, memory from latches, a computer from all of them, and a program for that computer in its own language. Every computer you will ever use works on this plan, with more bits, more memory, and a faster clock.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
