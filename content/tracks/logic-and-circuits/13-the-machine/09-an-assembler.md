---
id: logic-and-circuits.the-machine.assembler
title: "An assembler: words in, bytes out"
summary: "Write the machine's programs as words and names, and let an assembler do the lookups and the address counting you have been doing by hand."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.write-your-own-program, logic-and-circuits.the-machine.instructions-are-numbers]
sims: [assembler]
sources:
  - { title: "Wikipedia, Assembly language", url: "https://en.wikipedia.org/wiki/Assembly_language", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - write a program for the machine in assembly language
> - say which byte the assembler makes from any line
> - use a name for an address, so a program still works after a line is added

## From earlier lessons

- From [Write your own program](./08-write-your-own-program.md), unit 13: a loop jumps back to an address.
- From [Instructions are numbers](./02-instructions-are-numbers.md), unit 13: the left four bits say what to do, and the right four bits say where.

Where does a loop's jump go?

<details><summary>Answer</summary>

Back to the address where the loop starts.

</details>

## Start here

You save a friend's phone number under their name. Later you call them. Do you type the digits, or tap the name?

The name. The phone still dials digits. It looks them up for you, and it never mistypes one.

In the last two lessons you were the one looking things up: LOAD is 0001, ADD is 0010, address 12 is 1100. Could the machine's own kind do that job?

## The common wrong idea

"A program written in words is a different, cleverer kind of program than one written in bytes."

Words look like a language and bytes look like noise.

For this kind of writing it is the same program. Each instruction or number you write stands for exactly one byte, and the byte is all the machine ever sees. The words are for you. A tool swaps each word for its bits before the machine starts.

## The idea

**An assembler turns each instruction or number you write into the one byte it stands for.**

Writing a program as instruction names and addresses is called **assembly language**. The tool that turns it into bytes is an **assembler**. It does by rule what you did by hand:

1. Look up the instruction's four bits. LOAD is 0001.
2. Write the address as four bits. 12 is 1100.
3. Put them side by side: 0001 1100.
4. Put that byte in the next free row of memory.

This lesson's assembler understands five things.

| You write | It means |
|---|---|
| `LOAD 12` | an instruction, with its address or small number where it takes one |
| `38` | a number alone is one byte of data |
| `at 12` | carry on filling memory from address 12; this line makes no byte itself |
| `again:` | a name for the address of the line it stands on; a name makes no byte either |
| `; a note` | words for people; the assembler skips them |

Names are the part that saves the most trouble. In your doubling loop you wrote JUMP 1, because the loop began at address 1. Add one line at the top and the loop begins at address 2, and every jump has to be found and fixed. With a name you write `JUMP again`, and the assembler works out the address each time it runs. A name like that is called a **label**.

The assembler adds no new power. Anything it produces you could have entered bit by bit. What it removes is the lookup, the counting, and the slips that come with them. Every program for every real processor is turned into bytes by a tool like this one, or by tools stacked on top of it.

## Play with it

[![Assembler simulation](../../../sims/assembler/preview.png)](../../../sims/assembler/index.html)

Open the sim: [Assembler](../../../sims/assembler/index.html)

Type in the box. Memory is shown under it and changes as you type. Rows the program wrote are lit. Each byte is shown the two ways it can be read: as an instruction, and as a number.

Try this:
1. Read the adding program in the box, then find its six bytes in memory. Which rows did `at 12` skip?
2. Press **Run it**. What does the display show?
3. Change `38` to `100` and run it again.
4. Change `ADD` to `AD`. What does the assembler say, and which line does it name?
5. Press **Example: count down with a loop**. Find `JUMP again` in memory. What address did the name become?
6. Add a new first line, `LOADI 0`. Look at the JUMP row again. What happened to its address, and did you have to change anything?

## Worked example

Assemble this by hand, the way the tool does.

```text
LOAD five
again: OUT
JUMP again
five: 5
```

| Step | What happens | Result |
|---|---|---|
| 1 | Give every line an address, in order | LOAD is at 0, OUT at 1, JUMP at 2, the 5 at 3 |
| 2 | Note the names | again is 1, five is 3 |
| 3 | Line 0: LOAD is 0001, five is 3 | 0001 0011 |
| 4 | Line 1: OUT is 1110 and takes nothing | 1110 0000 |
| 5 | Line 2: JUMP is 0110, again is 1 | 0110 0001 |
| 6 | Line 3: the number 5 | 0000 0101 |

The assembler read the whole program once to find the names before it made any byte. That is why `LOAD five` could use a name defined three lines later.

## Your turn (faded example)

```text
LOAD n
SUB n
OUT
HALT
n: 9
```

1. The line `n: 9` sits at address ___.
2. So the name n stands for ___.
3. `LOAD n` becomes the byte ___.
4. `SUB n` becomes the byte ___. SUB is 0011.
5. When it runs, the display shows ___.

<details><summary>Answer</summary>

1. 4. The lines before it took addresses 0 to 3.
2. 4.
3. 0001 0100.
4. 0011 0100.
5. 0, because 9 − 9 is 0.

</details>

## Say why

Why must the assembler read all the lines before making bytes? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A jump can name a line further down.
- Its address is known only after the lines are counted.

</details>

## Practice

1. What byte does the assembler make from `ADD 15`? ADD is 0010.

<details><summary>Answer</summary>

0010 1111. The instruction's four bits come first and the address 15, which is 1111, comes second.

</details>

2. A program has four instructions and then `at 14` followed by two numbers. Which addresses hold the numbers?

<details><summary>Answer</summary>

14 and 15. `at 14` moves the assembler to address 14, and each number takes one row.

</details>

3. The assembler says: Line 3: No line is named "agian". What is wrong, and what would have happened if you had entered the byte by hand?

<details><summary>Answer</summary>

The name is misspelled, so the assembler can't find its address. It tells you before the program runs. By hand, a wrong address just goes into memory, and you find out only when the program misbehaves.

</details>

4. Why does `LOAD 16` get refused?

<details><summary>Answer</summary>

The address part of an instruction is four bits, and four bits hold 0 to 15. 16 doesn't fit.

</details>

5. Stretch. Write, in assembly language with labels, a program that shows 3, 6, 9 and so on without stopping.

<details><summary>Answer</summary>

One way:

```text
again: ADD three
OUT
JUMP again
three: 3
```

A starts at 0. Each time around, 3 is added and the result is shown. The counting goes around past 255 and carries on.

</details>

## Check yourself

1. How many bytes does one instruction or one number become, and which lines make no byte?
2. What is a label?
3. Does the machine ever see the words?

<details><summary>Answer</summary>

1. One. A line that holds only `at`, a name, or a note makes none.
2. A name for the address of a line.
3. No. It only ever sees bytes.

</details>

## Try it outside the lesson

**One thing to do today:** take a program you wrote yourself and write it again in assembly language, with a label for every address it uses. Check that the bytes match.

**Worth keeping:** an assembler changes how a program is written, never what it is.

Keep it: Keep this program, under the simulation, puts your words in your bright notebook, and they are back in the box the next time you open this lesson.

## Where this goes next

You started this course with true and false. You have now built gates from switches, an adder from gates, memory from latches, a computer from all of them, and a program for that computer in its own language. Every computer you will ever use works on this plan, with more bits, more memory, and a faster clock.

That is the end of the course. To go further with your machine, the next unit hands you three tools that people who design computers use every day.

- [Going further: reading a datasheet](../14-real-tools/01-reading-a-datasheet.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
