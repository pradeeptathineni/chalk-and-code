---
id: logic-and-circuits.the-machine.instructions-are-numbers
title: "Instructions are numbers"
summary: "Split a byte into what to do and where, and read it as an instruction the way the machine does."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.fetch, logic-and-circuits.memory.sixteen-bytes, logic-and-circuits.counting-in-binary.hexadecimal, logic-and-circuits.keeping-time.register]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Opcode", url: "https://en.wikipedia.org/wiki/Opcode", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Machine code", url: "https://en.wikipedia.org/wiki/Machine_code", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - split a byte into its left four bits and its right four bits
> - read any byte as an instruction with the table of codes
> - write an instruction as a byte
> - explain what makes a byte an instruction and not a number

## From earlier lessons

- From [Fetch: how a computer finds its next instruction](./01-fetch.md), unit 13: a computer keeps its place with a counter.
- From [Memory: sixteen bytes and an address](../11-memory/01-sixteen-bytes-and-an-address.md), unit 11: the address says where, and the byte is what is there.
- From [Hexadecimal: four bits in one digit](../04-counting-in-binary/04-hexadecimal.md), unit 4: split the bits into fours, and write one digit for each four.
- From [The register: holding a byte](../10-keeping-time/03-the-register.md), unit 10: a register holds one byte.

What is binary 0010 1110 in hex?

<details><summary>Answer</summary>

2E.

</details>

## Start here

A hotel room has the number 512 on its door. Which floor is it on?

The fifth. The first digit is the floor, and the other two are the room on that floor. A single number can carry two messages if everyone agrees where to cut it.

The byte in the instruction register is a single number too. Where does the machine cut it?

## The common wrong idea

"A computer keeps instructions in one place and numbers in another, and it can tell them apart by looking."

On paper they look different. LOAD 12 is a command and 28 is a number.

In memory they are the same thing. The byte 0001 1100 is LOAD 12, and it is also 28. In hex it is 1C. Nothing about the byte says which. What settles it is how the byte gets used: if the program counter pointed at it and it was fetched into the instruction register, the machine treats it as an instruction.

## The idea

**An instruction is a byte cut in two: the left four bits say what to do, and the right four bits say where.**

The left four bits are the **opcode**, short for operation code. It is a number that stands for one action. This machine has eleven of them:

| Opcode | Name | What it does |
|---|---|---|
| 0000 | NOP | nothing |
| 0001 | LOAD | copies the byte at the address into A |
| 0010 | ADD | adds the byte at the address to A |
| 0011 | SUB | subtracts the byte at the address from A |
| 0100 | STORE | copies A into memory at the address |
| 0101 | LOADI | puts the right four bits themselves into A |
| 0110 | JUMP | carries on from the address |
| 0111 | JUMPC | carries on from the address if the carry flag is 1 |
| 1000 | JUMPZ | carries on from the address if the zero flag is 1 |
| 1110 | OUT | shows A on the display |
| 1111 | HALT | stops the clock |

A is the register that holds the running answer. The jumps and the flags get their own lesson.

The right four bits are usually an address, 0 through 15 (for LOADI they are the number itself). Four bits are exactly enough to name any of the sixteen rows of memory.

Reading a byte as an instruction is called **decoding** it. To decode 0010 1111:

- cut it: 0010 and 1111
- look up 0010 in the table: ADD
- read 1111 as a number: 15
- so the byte says ADD 15, add the byte at address 15 to A

The names are for people. The machine never sees the word ADD. It sees 0010 on four wires, and those four wires decide which steps come next.

Three instructions, NOP, OUT and HALT, need no address. The machine ignores their right four bits, and by habit they are written as 0000.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=decode)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=decode)

This view shows memory and a reader. Choose a row with **Previous address** and **Next address**, and press any of the eight bit buttons to flip that bit. The reader under memory cuts the chosen byte in two and decodes it. **The instruction codes** at the bottom opens the table.

Try this:
1. Address 0 holds 0001 1100. Before you look at the reader, decode it yourself. Then check.
2. Go to address 1 and decode it the same way.
3. Go back to address 0 and flip bits until it reads ADD 12. Which bits did you have to change?
4. Go to address 12. The program uses this byte as the number 38. What instruction would it be if the machine fetched it?
5. On any row, make the left four bits 1001. What does the reader say, and why?

## Worked example

Decode 0011 1110, then write STORE 13 as a byte.

**Decoding 0011 1110**

| Step | What you do | Result |
|---|---|---|
| 1 | Cut the byte after the fourth bit | 0011 and 1110 |
| 2 | Look up the left half in the table | 0011 is SUB |
| 3 | Read the right half as a number | 1110 is 8 + 4 + 2 = 14 |
| 4 | Put them together | SUB 14 |

So the byte tells the machine to subtract the byte at address 14 from A.

**Writing STORE 13**

| Step | What you do | Result |
|---|---|---|
| 1 | Find the opcode in the table | STORE is 0100 |
| 2 | Write the address in four bits | 13 is 8 + 4 + 1, so 1101 |
| 3 | Put the opcode on the left | 0100 1101 |

Going from the name to the byte is the same lookup in the other direction. The opcode always goes on the left, because that is where the machine looks for it.

## Your turn (faded example)

Decode 1000 0101, then write LOAD 9 as a byte.

1. Cut 1000 0101 into ___ and ___.
2. The left half is the opcode for ___.
3. The right half is the number ___.
4. So the byte says ___.
5. LOAD has the opcode ___, and 9 in four bits is ___, so LOAD 9 is the byte ___.

<details><summary>Answer</summary>

1. 1000 and 0101.
2. JUMPZ.
3. 5, because 0101 is 4 + 1.
4. JUMPZ 5: carry on from address 5 if the zero flag is 1.
5. LOAD is 0001, and 9 is 1001, so LOAD 9 is 0001 1001.

</details>

## Say why

Why is the same byte a number in one place and an instruction in another? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Memory holds only bits.
- A byte is an instruction only when it is fetched and split into action and address.

</details>

## Practice

1. Decode 0110 0001.

<details><summary>Answer</summary>

JUMP 1. The left half 0110 is JUMP and the right half 0001 is the address 1, so the machine carries on from address 1.

</details>

2. Write ADD 12 as a byte.

<details><summary>Answer</summary>

0010 1100. ADD is 0010, and 12 is 8 + 4, which is 1100 in four bits.

</details>

3. Address 15 holds 0000 1110. A program uses it as the number 14. By mistake, the program counter reaches address 15 and the byte is fetched. What does the machine do with it?

<details><summary>Answer</summary>

Nothing. Fetched as an instruction, the byte is cut into 0000 and 1110, and 0000 is NOP. The machine has no way to know the byte was meant as a number. This time the accident is harmless, but another number could decode as a jump or a store.

</details>

4. LOADI puts its right four bits straight into A. What is the largest number LOADI can put there, and how would a program get a larger number into A?

<details><summary>Answer</summary>

15, which is 1111, the largest number four bits can hold. For anything larger, the program keeps the number in a row of memory and uses LOAD with that row's address. A whole row is eight bits, so it can hold up to 255.

</details>

5. Stretch. The opcode is four bits wide and eleven codes are in use. How many more instructions could this machine be given without changing the size of a byte? What would have to give if the designers wanted 32 addresses?

<details><summary>Answer</summary>

Five more. Four bits make $2^4 = 16$ codes and eleven are used. For 32 addresses the address would need five bits, which leaves three bits for the opcode in an 8-bit byte, and three bits make only 8 codes. Every bit given to one half is taken from the other. Real processors face the same trade and often use longer instructions.

</details>

## Check yourself

1. Which half of the byte is the opcode, and what does it say?
2. What does the other half say?
3. The byte 0001 1100 sits in memory. Is it LOAD 12 or the number 28?

<details><summary>Answer</summary>

1. The left four bits. They say what to do.
2. Where: the address of the byte the instruction works on.
3. Both. It is an instruction if the machine fetches it into the instruction register, and a number if an instruction reads it as data.

</details>

## Try it outside the lesson

**One thing to do today:** write your age as a byte, then decode that byte as an instruction for this machine.

**Worth keeping:** the left four bits say what to do, and the right four bits say where.

## Where this goes next

The machine now knows what the byte asks for. The next lesson, [Steps and control signals](./03-steps-and-control-signals.md), shows how it gets done.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
