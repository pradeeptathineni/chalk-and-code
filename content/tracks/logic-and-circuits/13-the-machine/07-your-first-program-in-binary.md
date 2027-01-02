---
id: logic-and-circuits.the-machine.your-first-program-in-binary
title: "Your first program in binary"
summary: "Plan a short program, turn each instruction into a byte, enter the bytes in memory, and watch the machine run what you wrote."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.put-the-machine-together, logic-and-circuits.the-machine.instructions-are-numbers, logic-and-circuits.the-machine.fetch]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Machine code", url: "https://en.wikipedia.org/wiki/Machine_code", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Stored-program computer", url: "https://en.wikipedia.org/wiki/Stored-program_computer", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - plan a program as a list of instructions in order
> - turn each instruction into a byte and enter it in memory
> - say why a program starts at address 0 and ends with HALT
> - check that a program works for numbers other than the ones on screen

## From earlier lessons

- From [Put the machine together](./06-put-the-machine-together.md), unit 13: a computer is parts you already know, joined by a bus and control lines.
- From [Instructions are numbers](./02-instructions-are-numbers.md), unit 13: the left four bits say what to do, and the right four bits say where.
- From [Fetch: how a computer finds its next instruction](./01-fetch.md), unit 13: a computer keeps its place with a counter.

Where does the program counter start?

<details><summary>Answer</summary>

At address 0.

</details>

## Start here

A friend is coming to your home for the first time and asks for directions from the bus stop. You know four turns they have to make. Can you give them in any order?

No. Turn left, then right is a different walk from right, then left. A list of steps works only when the steps are in order and nothing is left for the other person to guess.

The machine guesses nothing at all. What does a list of steps for it look like?

## The common wrong idea

"Programs are written in words like LOAD and ADD, and the computer understands those words."

That is how programs have been written down in every lesson so far.

The words were for you. Memory holds bytes and nothing else, and the machine has never seen the word LOAD. Before a program can run, somebody has to turn every instruction into its byte. Today that somebody is you.

## The idea

**A program is a list of instructions, written as bytes, and placed in memory starting at address 0.**

A program in this form, bytes the machine can run as they are, is called **machine code**.

Writing one takes four moves.

1. **Plan it in words.** Say what has to happen, one small thing per line, in order.
2. **Write each line as an instruction.** Use only the eleven instructions the machine has.
3. **Turn each instruction into a byte.** Opcode on the left, address on the right, as you did when decoding.
4. **Enter the bytes and test.** Run it, then run it again with other numbers.

Three habits keep a program out of trouble.

- **Start at address 0.** The program counter starts at 0, so that is where the machine looks first.
- **Keep the numbers at the far end of memory.** Instructions go at the low addresses and the numbers they use go at the high ones, such as 12 and 13. The machine works its way up from address 0, and you do not want it to reach a number and treat it as an instruction.
- **End with HALT.** Without it the machine keeps fetching whatever comes next.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=challenge&goal=sum)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=challenge&goal=sum)

Memory is empty except for two numbers, 38 at address 12 and 27 at address 13. The goal is to show their sum. Choose a row with **Previous address** and **Next address**, and press the eight bit buttons to set the byte. The line marked **Chosen byte** decodes what you have entered. **Check my program** runs your program and says how it went.

Try this:
1. At address 0, press bits until the byte is 0001 1100. Read the Chosen byte line. Which instruction have you entered?
2. Enter the other three bytes of the worked example below at addresses 1, 2 and 3.
3. Press **Tick the clock** and follow your program one step at a time. On which tick does 65 reach the display?
4. Press **Check my program**. It runs your program with other numbers too. Which numbers did it try?
5. Change the byte at address 3 to 0000 0000 and check again. What does the machine say, and what did the display do?
6. Put HALT back, and check that the program passes again.

## Worked example

Write a program that shows the sum of the numbers at addresses 12 and 13.

**Plan in words**

1. Get the first number into A.
2. Add the second number to A.
3. Show A.
4. Stop.

**Instructions, then bytes**

| Address | Plan | Instruction | Opcode | Address part | Byte |
|---|---|---|---|---|---|
| 0 | get the first number into A | LOAD 12 | 0001 | 1100 | 0001 1100 |
| 1 | add the second number | ADD 13 | 0010 | 1101 | 0010 1101 |
| 2 | show A | OUT | 1110 | 0000 | 1110 0000 |
| 3 | stop | HALT | 1111 | 0000 | 1111 0000 |

Each line of the plan became exactly one instruction. That will not always happen, but it is a sign the plan was cut into small enough pieces.

**Test**

With 38 and 27 in memory the display shows 65, and the clock stops after 15 ticks. With 100 and 23 it shows 123. The program never mentions 38 or 27. It mentions addresses 12 and 13, so it works for whatever numbers are kept there.

## Your turn (faded example)

In the sim, press **Take one number from another**. The goal is to show the number at address 12 minus the number at address 13. Memory starts with 53 and 18.

1. Plan: get the number at address ___ into A, subtract the number at address ___, show A, stop.
2. The first instruction is LOAD 12, which is the byte ___.
3. The second instruction is ___, which is the byte ___.
4. The last two bytes are ___ and ___.
5. With 50 and 8 in memory, the display shows ___.

<details><summary>Answer</summary>

1. Get the number at address 12 into A, subtract the number at address 13.
2. 0001 1100.
3. SUB 13, which is 0011 1101.
4. 1110 0000 for OUT and 1111 0000 for HALT.
5. 42. Enter it and press Check my program: it also tries 9 minus 9 and 200 minus 1.

</details>

## Say why

Why must data sit apart from the instructions? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The machine runs whatever the counter reaches.
- A number in its path would be read as an instruction.

</details>

## Practice

1. A learner enters LOAD 13, ADD 12, OUT, HALT for the adding goal, with the two addresses the other way around. Does it pass?

<details><summary>Answer</summary>

Yes. It adds the same two numbers in the other order, and 27 + 38 is the same as 38 + 27. Its first two bytes are 0001 1101 and 0010 1100.

</details>

2. For the subtracting goal, a learner enters LOAD 13, SUB 12, OUT, HALT. With 53 at address 12 and 18 at address 13, the display shows 221. Why?

<details><summary>Answer</summary>

The program worked out 18 minus 53, which is −35. The display reads the byte as a plain count, so −35 shows as 221, which is $256 - 35$. Read as a signed number, the way [Numbers below zero](../08-taking-away/01-numbers-below-zero.md) taught, the same eight bits are −35. Order does not matter for adding, and it does for subtracting. The number to start from has to be the one loaded into A.

</details>

3. Write the bytes for a program that shows double the number at address 13.

<details><summary>Answer</summary>

LOAD 13, ADD 13, OUT, HALT, which is 0001 1101, 0010 1101, 1110 0000, 1111 0000. Adding a number to itself doubles it. The same address may be used as often as you like, because reading memory does not use it up.

</details>

4. A learner leaves HALT off the adding program. With 38 and 27 in memory, the display shows 65 again and again. Follow the machine after OUT and explain why.

<details><summary>Answer</summary>

After OUT the machine keeps fetching. Addresses 3 through 11 hold 0000 0000, which is NOP, so nothing happens. Address 12 holds 38, which is 0010 0110, and fetched as an instruction that is ADD 6: it adds the zero at address 6, and A stays 65. Address 13 holds 27, which is 0001 1011: LOAD 11, which copies the zero at address 11 into A. Addresses 14 and 15 are NOP again. Then the program counter wraps from 15 back to 0 and the whole program runs once more. The machine ran into its own numbers and treated them as instructions.

</details>

5. Stretch. Write a program that shows the sum of the numbers at addresses 12 and 13 and also keeps a copy of the sum at address 14.

<details><summary>Answer</summary>

LOAD 12, ADD 13, STORE 14, OUT, HALT, which is 0001 1100, 0010 1101, 0100 1110, 1110 0000, 1111 0000. STORE copies A into memory and leaves A as it was, so OUT can still show it. You can check a program like this in the sim under **My own idea**: type 65 as the number it should show.

</details>

## Check yourself

1. Where in memory does a program start, and why there?
2. Why are a program's numbers kept at the high addresses?
3. A program shows the right answer for the numbers on screen. What else should you do before calling it finished?

<details><summary>Answer</summary>

1. At address 0, because the program counter starts at 0.
2. So the machine does not run into them and carry them out as instructions.
3. Run it with other numbers. A program should work for any numbers at its addresses.

</details>

## Try it outside the lesson

**One thing to do today:** enter the adding program from memory, without looking at the table, and get it to pass.

**Worth keeping:** a program is a list of instructions, written as bytes, placed in memory from address 0.

Keep it: Keep this program, under the simulation, puts your sixteen bytes in your bright notebook, and they are back in memory the next time you open this lesson.

## Where this goes next

Every program so far has run straight down and stopped. In the next lesson, [Write your own program](./08-write-your-own-program.md), yours will loop and decide.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
