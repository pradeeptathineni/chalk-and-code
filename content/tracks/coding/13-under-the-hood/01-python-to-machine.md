---
id: coding.under-the-hood.python-to-machine
title: "From a line of Python to the machine"
summary: "See what a processor really does: a handful of tiny instructions held as numbers. Translate two small Python programs into them and run them on a 16-byte computer."
level: 3
tags: [coding, python, machine-language, processor, interpreter]
track: coding
unit: under-the-hood
prerequisites: [coding.keeping-and-finding-data.sorting, coding.from-blocks-to-python.for-and-while, logic-and-circuits.the-machine.instructions-are-numbers, logic-and-circuits.the-machine.jumps-and-flags]
sims: [the-machine]
sources:
  - { title: "Python documentation, dis: Disassembler for Python bytecode", url: "https://docs.python.org/3/library/dis.html", license: "PSF-2.0", use: reference }
  - { title: "Python documentation, Glossary: interpreted, bytecode, virtual machine", url: "https://docs.python.org/3/glossary.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - say what machine language is and why nobody writes much of it by hand
> - translate a short Python program into a processor's instructions
> - explain what an interpreter does, and name the two you have used in this course

## From earlier lessons

- From [Sorting: putting things in order](../09-keeping-and-finding-data/04-sorting.md), unit 9: sorting by hand looks through what is left again and again.
- From [for and while](../05-from-blocks-to-python/04-for-and-while.md), unit 5: `while` repeats as long as its condition is true.
- From [Instructions are numbers](../../logic-and-circuits/13-the-machine/02-instructions-are-numbers.md), unit 13 of Logic and circuits: the left four bits say what to do, and the right four bits say where.
- From [Jumps and flags](../../logic-and-circuits/13-the-machine/04-jumps-and-flags.md), unit 13 of Logic and circuits: a jump puts a new address in the program counter, and a flag decides whether it happens.

What in a Python program makes lines run again?

<details><summary>Answer</summary>

A loop.

</details>

## Start here

A note is written in a language your friend can't read. Can your friend follow it before someone translates it? You already know this one: no.

```python
a = 38
b = 27
total = a + b
print(total)
```

It prints:

```text
65
```

Four lines. Now the uncomfortable fact: the chip in your computer has no idea what `total` is, what `=` means, or what `print` does. It can't read. It can do perhaps a dozen kinds of tiny thing: copy a number from memory, add two numbers, put a number somewhere, jump to another instruction. Everything a computer has ever done is built out of those.

So something has to stand between your four lines and the chip.

## The common wrong idea

"The computer understands Python."

It feels right because you type Python and the computer does what it says. The computer runs a program that understands Python. That program, the **interpreter**, reads your program and carries out each instruction as many tiny steps of the processor. Python is a language for people. The processor's own language is numbers.

## The idea

**Machine language.** A processor's instructions are numbers held in memory. Take the small computer from the Logic and circuits course. It has 16 bytes of memory, a register called **A** that holds the running answer, and these instructions:

| Instruction | What it does |
|---|---|
| `LOAD 12` | copy the byte at address 12 into A |
| `ADD 13` | add the byte at address 13 to A |
| `SUB 14` | subtract the byte at address 14 from A |
| `STORE 15` | copy A into memory at address 15 |
| `JUMP 1` | carry on from address 1 |
| `JUMPZ 5` | carry on from address 5, but only if the last answer was zero |
| `OUT` | show A on the display |
| `HALT` | stop |

There are no names and no types in that list, and no `while` or `if`. There are only addresses, one register, and jumps.

**Translating.** Here is the four-line program for that machine. The variables become memory addresses: `a` lives at address 12 and `b` at 13.

| Address | Instruction | From the Python |
|---|---|---|
| 0 | `LOAD 12` | fetch `a` |
| 1 | `ADD 13` | `+ b` |
| 2 | `OUT` | `print(...)` |
| 3 | `HALT` | the program ends |
| 12 | the number 38 | `a = 38` |
| 13 | the number 27 | `b = 27` |

One line of Python, `total = a + b`, took two instructions, and that is on a good day. A real `print` is thousands.

Each instruction is stored as one byte: the first half says **what to do**, the second half says **where**. `LOAD` is 1, so `LOAD 12` is `1` then `12`, written `1c` in hexadecimal (counting in sixteens, with the digits 0 to 9 and then a to f), where `c` is the digit for 12. The whole program, as the machine holds it:

```text
1c 2d e0 f0 00 00 00 00 00 00 00 00 26 1b 00 00
```

That row of numbers **is** the program. It is all the processor ever sees. Writing programs this way is slow and full of mistakes, which is why languages such as Python were invented, along with programs to translate them.

**Two ways to translate.**

- A **compiler** translates the whole program into machine language once, ahead of time, and saves the result. Languages such as C and Rust work this way.
- An **interpreter** is a program that reads your program and carries it out as it goes. Python works this way.

You have used two interpreters in this course. On a computer, `python3` is a program, written in C, that reads your file and runs it. The code pad on these pages is another interpreter for the same language, written in JavaScript, which your browser, yet another interpreter, runs. It is programs all the way down until the chip, and at the chip it is numbers.

## Play with it

[![The machine simulation, running the adding program](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=run&program=add)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=run&program=add)

Try this:
1. Find the 16 bytes of memory. Addresses 0 to 3 hold the program and 12 and 13 hold the numbers, as in the table above.
2. Step the clock. Each instruction is fetched from memory, then carried out. Watch register A after `LOAD`, and again after `ADD`.
3. When it halts, read the display. Is it 65?
4. Change the byte at address 13 and run it again.

## Worked example

A loop. This Python counts down from 5:

`while True` goes around forever, and `break` jumps out of the loop to the line after it.

```python
n = 5
while True:
    print(n)
    n = n - 1
    if n == 0:
        break
print(n)
```

It prints:

```text
5
4
3
2
1
0
```

The machine has no `while`. A loop is a **jump backward**, and leaving it is a **jump that happens only sometimes**. `n` lives at address 15, and the number 1 at address 14.

| Address | Instruction | From the Python |
|---|---|---|
| 0 | `LOAD 15` | fetch `n` |
| 1 | `OUT` | `print(n)` |
| 2 | `SUB 14` | `n - 1` |
| 3 | `JUMPZ 5` | `if n == 0: break` |
| 4 | `JUMP 1` | back to the top of the loop |
| 5 | `OUT` | the last `print(n)` |
| 6 | `HALT` | the end |

1. `JUMP 1` is the whole of `while True`: go back and do it again.
2. `JUMPZ 5` is the `if` and the `break` together. After a subtraction that leaves zero, it jumps out, past the backward jump.
3. The running value stays in register A all the way around, so it never has to be stored back to address 15. Compilers look for savings like that.

Every `for`, `while`, and `if` you have written comes down to this: a test and a jump.

[![The machine simulation, running the countdown](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=run&program=count)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=run&program=count)

## Your turn (faded example)

Translate this Python for the machine. `x` is at address 13, `y` at 14, and `z` at 15.

```text
print(x + y - z)

Address 0:  LOAD ______
Address 1:  ______ 14
Address 2:  SUB ______
Address 3:  ______
Address 4:  HALT
```

<details><summary>Answer</summary>

```text
Address 0:  LOAD 13
Address 1:  ADD 14
Address 2:  SUB 15
Address 3:  OUT
Address 4:  HALT
```

Load the first number, fold each of the others into A, show A.

</details>

## Say why

Why does a Python loop turn into jumps? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A processor follows only its own few instructions, in order.
- To repeat, one of them has to send it back.

</details>

## Practice

1. Why can't a processor run a Python file directly?
2. In the adding program, what is in register A after `LOAD 12`? After `ADD 13`?
3. The byte `2f` is an instruction. `ADD` is 2, and `f` is the hexadecimal digit for 15. What does it do? What would `3e` do, given that `SUB` is 3?
4. Write machine instructions for `print(a + a + a)` with `a` at address 15.
5. Python's interpreter does not turn your program straight into the chip's instructions. It first makes simpler instructions of its own, called bytecode, and carries those out. On a computer, try this and read what comes back. What do you recognize?

```text
import dis

def add(a, b):
    return a + b

dis.dis(add)
```

<details><summary>Answer</summary>

1. A processor only carries out its own few instructions, held as numbers. Python is text in a language made for people, and needs a program to carry it out.
2. 38, then 65.
3. `2f` adds the byte at address 15 to A. `3e` subtracts the byte at address 14 from A.
4. `LOAD 15`, `ADD 15`, `ADD 15`, `OUT`, `HALT`.
5. A short list of steps with names such as `LOAD_FAST a`, `LOAD_FAST b`, a `BINARY_OP` for the `+`, and `RETURN_VALUE`: load, load, add, give back. The names vary between Python versions. Python 3.13 and later do both loads in one step, shown as `LOAD_FAST_LOAD_FAST` or `LOAD_FAST_BORROW_LOAD_FAST_BORROW`. It is the same shape as the machine's program. The code pad has no `dis`, because it carries your program out in a different way.

</details>

## Check yourself

1. What is machine language made of?
2. What does an interpreter do?
3. What do loops and `if` become on the machine?

<details><summary>Answer</summary>

1. Numbers: each one an instruction the processor can carry out.
2. It reads a program and carries it out, step by step.
3. Jumps: a jump backward for a loop, and a jump that happens only when a test says so.

</details>

## Try it outside the lesson

Today, write the steps for adding two numbers the way the small machine would: load one, add the other, show the answer, and stop.

**Worth keeping:** a processor follows only its own few instructions, so a program has to turn your Python into them.

## Where this goes next

- [Counting steps](./02-counting-steps.md)
- To build the machine itself out of logic gates, see [Logic and circuits](../../logic-and-circuits/index.md).

## Sources and credits

The translations and the exercises are original. The machine and its instruction set are from this site's Logic and circuits course. Listed in the front matter and in [Credits](../../../credits.md).
