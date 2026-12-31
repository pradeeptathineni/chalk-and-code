---
id: logic-and-circuits.the-machine.put-the-machine-together
title: "Put the machine together"
summary: "Build the whole computer from a counter, registers, memory, an ALU and two flip-flops, and find a missing part from what the machine fails to do."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.jumps-and-flags]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Computer architecture", url: "https://en.wikipedia.org/wiki/Computer_architecture", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Datapath", url: "https://en.wikipedia.org/wiki/Datapath", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - name the nine places in the machine and the kind of part each one takes
> - build the machine and get three programs to run on it
> - predict what goes wrong when one part is missing or left unconnected
> - work back from what a broken machine does to the part at fault

## Start here

The chain has come off a bicycle. You get on and pedal. What happens?

The pedals spin and the bicycle goes nowhere. You already know this one: a missing part shows itself by the thing that stops happening.

The machine you have been stepping has nine parts. If one were missing, could you tell which from what the machine did?

## The common wrong idea

"Somewhere inside a computer there is one clever part that is the real computer. The rest just helps."

It feels right because people talk about a computer's brain.

Look for that part in this machine and you will not find it. There is a counter, five registers, a memory, an adder and two flip-flops, and you have built every one of them. The computer is the way they are joined.

## The idea

**A computer is parts you already know, each joined to one bus.**

Here are the nine places and what goes in each.

| Place | Takes a | Its job |
|---|---|---|
| Program counter | counter | the address of the next instruction |
| Memory address register | register | the address memory is looking at |
| Memory | memory | the program and its numbers |
| Instruction register | register | the instruction being carried out |
| Register A | register | the running answer |
| ALU | ALU | adding and subtracting A and B |
| Flags | two flip-flops | remembering carry and zero for the jumps |
| Register B | register | the second number for the ALU |
| Display | register | the value shown to the world |

Five kinds of part fill nine places. A register is used five times, because holding a value until told to take a new one is most of what a computer does.

Two places need more than a register can give. The program counter has to count up, so it takes a counter. Memory has to hold sixteen bytes and pick one, so it takes sixteen registers and a decoder.

Eight of the nine connect to the bus. The flags are the exception. They never send or take a byte. They listen to two wires from the ALU, carry and zero, and only the jumps look at them.

A part that is in place but not connected does nothing. It is the bicycle with its chain off.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=build)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=build)

Every place starts empty. Move between places with **Previous place** and **Next place**. Put a part in with one of the **Put in** buttons, then press **Connect to the bus**. You can tick the clock at any time, and **Test the machine** runs all three programs on whatever you have built and says how each one went.

Try this:
1. The program counter's place is chosen. Put in a counter and connect it. Tick once. What does the machine say went missing?
2. Go to the next place, put in a register for the memory address register, and connect it. Tick twice. The first tick now works. What is the second tick missing?
3. Add the memory and the instruction register. Tick twice. This is the machine from the fetch lesson: it can fetch and do nothing else.
4. Add register A, the ALU, the flags, register B and the display, connecting each. Press **Test the machine**.
5. Go back to the program counter, take the counter out, and put a register in its place. Connect it and test. What does the machine do, and why?
6. Put the counter back. Now disconnect one part of your choice. Before you test, say which program will fail first and what the display will show.

## Worked example

A machine has every part in place and connected, except that the flags were never wired to the ALU. **Test the machine** reports:

- Add two numbers: shows 42 and stops. Right.
- Count down to zero: shows 5, 4, 3, 2, 1, 0, 255, 254 and never stops.
- Multiply: shows 0 and stops. Wrong, it should show 42.

Work back to the fault.

| Step | What you ask | What you find |
|---|---|---|
| 1 | Which program still works? | Adding. It uses LOAD, ADD, OUT and HALT. |
| 2 | So which parts are fine? | Everything those four instructions touch: fetching, memory, A, B, the ALU and the display. |
| 3 | What do the failing programs use that adding does not? | Jumps that depend on a flag: JUMPZ in the countdown, JUMPC in multiply. |
| 4 | What does the failure look like? | The countdown passes 0 and keeps going, so JUMPZ never jumped. The zero flag never became 1. |
| 5 | Which part is that? | The flags. They are not hearing from the ALU. |

The countdown is the clearest clue. A loop that runs past its end means the check that should end it is not working, and in this machine the check is a flag.

## Your turn (faded example)

Another machine is complete, but its builder put a register in the program counter's place. **Test the machine** reports that all three programs show nothing and never stop.

1. On tick 1, the part in the program counter's place sends its address, which is ___.
2. On tick 2, the instruction at that address is fetched, and the part is told to ___. A register cannot do that.
3. So the next fetch comes from address ___ again.
4. In the adding program, that address holds LOAD 14. The machine carries out ___ again and again.
5. The display shows nothing because the machine never reaches the instruction ___.

<details><summary>Answer</summary>

1. 0.
2. Count up by one.
3. 0.
4. LOAD 14. A is filled with 28 over and over.
5. OUT, at address 2. It never gets past address 0, so it never reaches HALT either, which is why it does not stop.

</details>

## Practice

1. A machine is complete except that the display's place is empty. What does **Test the machine** report for the adding program?

<details><summary>Answer</summary>

It shows nothing and stops. Every step works until OUT, when A puts 42 on the bus and no part takes it. HALT still works, so the clock stops. The answer was worked out correctly inside the machine and never shown.

</details>

2. A machine is complete except that register B is missing. The adding program should show 42. What does it show, and why?

<details><summary>Answer</summary>

28. LOAD 14 puts 28 in A. ADD 15 sends 14 toward B, but nothing takes it, so the ALU adds 28 and nothing. A stays 28, and OUT shows it.

</details>

3. Why do the flags not connect to the bus?

<details><summary>Answer</summary>

They never carry a byte. Their two bits come straight from the ALU's carry and zero wires, and the only reader is the control unit, when it decides whether a jump happens. Putting them on the bus would use a turn on the bus for something no register needs.

</details>

4. With only the program counter and the memory address register in place, the first tick works and the second does not. Name the two parts the second tick needs.

<details><summary>Answer</summary>

The memory and the instruction register. The second step of a fetch has memory put a byte on the bus and the instruction register take it. With neither there, nothing sends and nothing takes.

</details>

5. Stretch. A counter is put in the place for register A, and the machine passes every test. Why does that work, and why does a register in the program counter's place not?

<details><summary>Answer</summary>

A counter can do everything a register can: hold a value and take a new one. Its extra ability, counting up, is never asked for in A's place, so it goes unused. The other way round fails because the program counter's place does ask for counting, and a register has no way to do it. A part can stand in for another only if it can do everything the place will ask of it.

</details>

## Check yourself

1. Which two places need more than a register, and what more?
2. Which place is not on the bus, and what does it listen to?
3. A loop runs past its end and never stops. Which part do you check first?

<details><summary>Answer</summary>

1. The program counter, which must count up, and memory, which must hold sixteen bytes and pick one.
2. The flags. They listen to the ALU's carry and zero wires.
3. The flags, and their wiring to the ALU.

</details>

## Where this goes next

One thing to do today: build the machine again from empty without reading the table, and get all three programs to run.

Keep it: when all three programs run, press Keep this machine under the simulation. In bright it goes into your notebook and comes back, built, whenever you open this lesson. From the notebook, one press puts it in your portfolio, with a line of your own such as "I can build a working computer from parts I made".

One sentence to keep: a computer is parts you already know, each joined to one bus.

The machine is built and it runs other people's programs. In the next lesson, [Your first program in binary](./06-your-first-program-in-binary.md), it runs yours.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
