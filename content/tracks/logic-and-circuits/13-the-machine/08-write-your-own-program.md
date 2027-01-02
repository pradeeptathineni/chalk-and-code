---
id: logic-and-circuits.the-machine.write-your-own-program
title: "Write your own program"
summary: "Write programs that loop and stop, by planning in words first and then turning the plan into bytes."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.your-first-program-in-binary, logic-and-circuits.the-machine.jumps-and-flags, logic-and-circuits.the-machine.instructions-are-numbers, logic-and-circuits.taking-away.two-flags-zero-and-carry]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Control flow", url: "https://en.wikipedia.org/wiki/Control_flow", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - write a program with a loop that ends by itself
> - keep a value in memory so a loop can come back to it
> - write and test a program of your own design

## From earlier lessons

- From [Your first program in binary](./07-your-first-program-in-binary.md), unit 13: a program is a list of instructions, written as bytes, placed in memory from address 0.
- From [Jumps and flags](./04-jumps-and-flags.md), unit 13: a jump puts a new address in the program counter, and a flag decides whether it happens.
- From [Instructions are numbers](./02-instructions-are-numbers.md), unit 13: the right four bits say where, and A is the register that holds the running answer.
- From [Two flags: zero and carry](../08-taking-away/03-two-flags-zero-and-carry.md), unit 8: after a subtraction, a carry of 1 means nothing was borrowed.

Which instruction half says which address to use?

<details><summary>Answer</summary>

The right four bits.

</details>

## Start here

You clap until you have clapped five times. Do you need five separate instructions to clap?

<details><summary>Answer</summary>

No. You already know this one: "clap, count, and stop at five" is enough. A program can repeat the same way.

</details>

To show 1, 2, 3, 4, 5 your machine could use LOADI and OUT five times. Memory has only 16 rows. How would you count to 100?

## The common wrong idea

"A longer job needs a longer program."

Straight-line programs do grow with the job, one pair of bytes for each number.

A loop does not. It runs the same few bytes again and again, and only a number in memory says when to stop.

## The idea

**A loop runs the same bytes again and again until a check says to leave.**

A loop on this machine needs three things:

- **something that changes** on every pass, such as a count
- **a check** that sets a flag: a SUB or an ADD
- **two jumps**: one that leaves when the flag says so, and one that goes back

One more thing to know. A has to do everything: hold the count, do the check, and feed the display. A check with SUB writes over A. So a loop often keeps its count in a row of memory, with STORE to save it and LOAD to get it back.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=challenge)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=challenge)

Pick a goal at the top. Enter your program with the bit buttons, and press **Check my program**. **Tick the clock** runs your program one step at a time, and **Clear memory** starts the goal again.

Try this:
1. Pick **Three times a number**. Plan it in words first, then enter it. It needs no loop.
2. Pick **Count up to 5** and enter the worked example below, including the three numbers at addresses 13, 14 and 15. Check it.
3. Pick **My own idea**. Decide what your program should show, type those numbers in the box, write the program, and check it.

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
| 6 | JUMP 0 | 0110 0000 | otherwise go around again |
| 7 | HALT | 1111 0000 | stop |
| 13 | the count | 0000 0000 | starts at 0 |
| 14 | the number 1 | 0000 0001 | how much to add each time |
| 15 | the number 5 | 0000 0101 | where to stop |

**Test.** The display shows 1, 2, 3, 4, 5 and the clock stops after 131 ticks.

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

## Say why

Why does a loop need something that changes? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It leaves only when a check sets the flag.
- If nothing changes, the check always gives the same answer.

</details>

## Practice

1. Write the program for **Three times a number**: show three times the number at address 15.

<details><summary>Answer</summary>

LOAD 15, ADD 15, ADD 15, OUT, HALT, which is 0001 1111, 0010 1111, 0010 1111, 1110 0000, 1111 0000. With 5 at address 15 it shows 15. The check also tries 85, the largest number whose triple still fits in a byte.

</details>

2. Counting to 5 can also be done with no loop: LOADI 1, OUT, LOADI 2, OUT, and so on, then HALT. How many bytes does that take? How many would it take to count to 9, and does that fit?

<details><summary>Answer</summary>

Counting to 5 takes 11 bytes: two for each number and one for HALT. Counting to 9 would take 19, and memory has 16, so it does not fit. The loop from the worked example counts to 9 with the same 11 bytes it used for 5. Only the number at address 15 changes.

</details>

3. Write a program for **The larger of two numbers**. After SUB, the carry flag is 1 when the number in A was at least as big as the number taken away, and 0 when it was smaller.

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

The subtraction is only there to set the flag. This program has no loop. It uses a jump to choose between two endings.

</details>

4. Stretch. Change the counting loop so it shows the three times table: 3, 6, 9, and on up to 30. How many bytes do you have to change?

<details><summary>Answer</summary>

Two, and both are numbers. Put 3 at address 14 (0000 0011) so the loop adds 3 each time, and 30 at address 15 (0001 1110) so it stops at 30. The eight instructions stay exactly as they were.

</details>

## Check yourself

1. What three things does a loop need?
2. Why does a loop often keep its count in memory and not in A?

<details><summary>Answer</summary>

1. Something that changes on each pass, a check that sets a flag, and jumps: one out and one back.
2. A is needed for the check and the display as well, and a check with SUB writes over it. Saving the count with STORE keeps it safe.

</details>

## Try it outside the lesson

**One thing to do today:** write a program nobody asked for. Decide what it should show, and get it to pass under My own idea.

**Worth keeping:** a loop needs something that changes, a check, and a way out.

Keep it: when your program passes, press Keep this program. It goes into your bright notebook as sixteen bytes that open and run again here, and from the notebook one press puts it in your portfolio. Write the line that goes with it yourself: "I can write a program in binary that ..."

## Where this goes next

Programs rarely work the first time. Next, [Find the bug in your program](./08b-find-the-bug.md).

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
