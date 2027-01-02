---
id: logic-and-circuits.the-machine.put-the-machine-together
title: "Put the machine together"
summary: "Build the whole computer: put in ten parts, connect each to the bus, run all sixteen control lines to their pins, and find a fault from what the machine fails to do."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.build-the-control-unit, logic-and-circuits.keeping-time.register, logic-and-circuits.choosing.alu, logic-and-circuits.the-machine.jumps-and-flags]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Computer architecture", url: "https://en.wikipedia.org/wiki/Computer_architecture", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Datapath", url: "https://en.wikipedia.org/wiki/Datapath", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - name the ten places in the machine and the kind of part each one takes
> - connect every part and run each control line to the pin it belongs on
> - predict what goes wrong when a part, a connection or one wire is missing
> - work back from what a broken machine does to the piece at fault

## From earlier lessons

- From [Build the control unit](./05-build-the-control-unit.md), unit 13: the control unit is a counter, a decoder, and a table.
- From [The register: holding a byte](../10-keeping-time/03-the-register.md), unit 10: a register holds its byte until a tick finds its in signal on.
- From [The ALU: one part that adds, subtracts and reports](../09-choosing/03-the-alu.md), unit 9: the ALU is always answering, and a control wire chooses the question.
- From [Jumps and flags](./04-jumps-and-flags.md), unit 13: a flag decides whether a jump happens.

What carries bytes between the parts?

<details><summary>Answer</summary>

The bus.

</details>

## Start here

The chain has come off a bicycle. You get on and pedal. What happens?

The pedals spin and the bicycle goes nowhere. Nothing is broken. One connection is missing, and it shows itself by the thing that stops happening.

The machine you have been stepping has ten parts and dozens of wires. If one wire were missing, could you tell which from what the machine did?

## The common wrong idea

"Somewhere inside a computer there is one clever part that is the real computer. The rest just helps."

People talk about a computer's brain, so it is natural to go looking for one.

Look for that part in this machine and you will not find it. There is a counter, five registers, a memory, an ALU, two flip-flops, and the control unit whose table you filled in. You have had every one of them open. The computer is the way they are joined, and in this lesson you do the joining.

## The idea

**A computer is parts you already know, joined by a bus for the bytes and a control line for every order.**

Each part needs two kinds of connection.

- **Data.** Eight wires to the bus, so the part can send a byte or take one.
- **Control.** One wire for each thing the part can be told to do. Each of these wires starts at the control unit and ends on a **pin** of the part. A register that can send and take has two pins, "out" and "in".

Here are the ten places.

| Place | Takes a | Its data wires go to | Pins for control lines |
|---|---|---|---|
| Control unit | control unit | the instruction register and the flags | stop the clock |
| Program counter | counter | the bus | out, in, count |
| Memory address register | register | the bus | in |
| Memory | memory | the bus | out, in |
| Instruction register | register | the bus | out, in |
| Register A | register | the bus | out, in |
| ALU | ALU | the bus | out, subtract |
| Flags | two flip-flops | the ALU | in |
| Register B | register | the bus | in |
| Display | register | the bus | in |

The table lists where each part sends and takes over shared wires. The ALU also gets its two numbers on wires straight from registers A and B, because the bus can carry only one byte at a time.

Count the pins: sixteen. The control unit has sixteen control lines. Each line belongs on exactly one pin.

Six kinds of part fill ten places. A register is used five times, because holding a value until told to take a new one is most of what a computer does. The program counter has to count up, so it takes a counter. Memory has to hold sixteen bytes and pick one, so it takes sixteen registers, a decoder to choose which one is written, and a multiplexer to choose which one is read.

Two places are not on the bus. The flags listen to two wires from the ALU, carry and zero. The control unit listens to the opcode and the flags, and it sends control lines, never a byte.

A control line does whatever the pin it ends on does. The control unit has no idea where its wires go. If the line called "A in" ends on register B's pin, then B takes the byte every time the table says A should.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=build&stage=parts)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=build&stage=parts)

Every place starts empty. Move between places with **Previous place** and **Next place**, or tap a place in the picture. Put a part in with one of the **Put in** buttons and connect it. Then press one of its **Pin** buttons and choose the control line that ends there. A dot beside the part's name fills in for each pin that has a line. You can tick the clock at any time, and **Test the machine** runs three programs on whatever you have built and says how each one went.

Try this:
1. The control unit's place is chosen. Put in the control unit, wire it to the instruction register and the flags, and give its one pin the **halt** line. If you kept your control table in the last lesson, it is inside. If not, fill it in now and press **Check the whole table**.
2. Tick once. Which line did the control unit switch on, and what does the machine say about it?
3. Go to the next place. Put in a counter for the program counter, connect it to the bus, and wire its three pins. Tick once. What is missing now?
4. Put a register in for the memory address register, connect it, and wire its pin. Tick twice. The first tick works. What is the second tick missing?
5. Add the memory and the instruction register, with their connections and pins. Tick twice. The machine can fetch, and do nothing else.
6. Add register A, the ALU, the flags, register B and the display. Connect each and wire every pin. Press **Test the machine**.
7. Go back to register A and move its "in" pin onto the **B in** line. Test, and read the first thing that goes wrong. Then put the pin back on **A in**.
8. Take the counter out of the program counter's place and put a register there, connected and wired. Test. What does the machine do, and why?
9. Put the counter back. Now pull one wire of your choice: a bus connection or one pin. Before you test, say which program will fail first and what the display will show.

## Worked example

A machine has every part in place and every control line on its pin, but the flags were never wired to the ALU. **Test the machine** reports:

- Add two numbers: shows 65 and stops. Right.
- Count down to zero: shows 5, 4, 3, 2, 1, 0, 255, 254 and never stops.
- Multiply: shows 0 and stops. Wrong, it should show 42.

Work back to the fault.

| Step | What you ask | What you find |
|---|---|---|
| 1 | Which program still works? | Adding. It uses LOAD, ADD, OUT and HALT. |
| 2 | So which pieces are fine? | Everything those four instructions touch: fetching, memory, A, B, the ALU, the display, and the lines to all of them. |
| 3 | What do the failing programs use that adding does not? | Jumps that depend on a flag: JUMPZ in the countdown, JUMPC in multiply. |
| 4 | What does the failure look like? | The countdown passes 0 and keeps going, so JUMPZ never jumped. The zero flag never became 1. |
| 5 | Which piece is that? | The flags. They are not hearing from the ALU. |

The countdown is the clearest clue. A loop that runs past its end means the check that should end it is not working, and in this machine the check is a flag.

## Your turn (faded example)

Another machine is complete, but its builder put a register in the program counter's place. **Test the machine** reports that all three programs show nothing and never stop.

1. On tick 1, the part in the program counter's place sends its address, which is ___.
2. On tick 2, the instruction at that address is fetched, and the "PC count" line tells the part to ___. A register has nothing behind that pin.
3. So the next fetch comes from address ___ again.
4. In the adding program, that address holds LOAD 12. The machine carries out ___ again and again.
5. The display shows nothing because the machine never reaches the instruction ___.

<details><summary>Answer</summary>

1. 0.
2. Count up by one.
3. 0.
4. LOAD 12. A is filled with 38 over and over.
5. OUT, at address 2. It never gets past address 0, so it never reaches HALT either, which is why it does not stop.

</details>

## Say why

Why does one missing control wire break just one thing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each line gives one order.
- Without it only that order never arrives.

</details>

## Practice

1. A machine is complete except that the display's place is empty. What does **Test the machine** report for the adding program?

<details><summary>Answer</summary>

It shows nothing and stops. Every step works until OUT, when A puts 65 on the bus and the "display in" line has no part to reach. HALT still works, so the clock stops. The answer was worked out correctly inside the machine and never shown.

</details>

2. A builder crosses two wires: the "A in" line ends on register B's pin, and the "B in" line ends on register A's pin. The adding program should show 65. It shows 27. Follow the bytes and say why.

<details><summary>Answer</summary>

LOAD 12 switches on "A in", which now reaches B, so B takes 38 and A stays 0. ADD 13 switches on "B in", which now reaches A, so A takes 27. Then the sum, 65, goes onto the bus with "A in" on, and B takes it. OUT shows A, which holds 27. Every part worked. Two wires were on the wrong pins.

</details>

3. Why are the flags and the control unit not connected to the bus?

<details><summary>Answer</summary>

Neither one ever carries a byte. The flags take two bits straight from the ALU's carry and zero wires. The control unit reads the opcode and the flags, and what it sends is control lines. Putting either on the bus would use a turn on the bus for something no register needs.

</details>

4. A machine is complete except that the halt line was never put on its pin. What does the adding program show?

<details><summary>Answer</summary>

65, again and again. The control unit switches the halt line on at the right moment, but the wire goes nowhere, so the clock never hears it. The machine carries on through the rest of memory, comes around to address 0, and runs the program again.

</details>

5. Stretch. A counter is put in the place for register A, and the machine passes every test. Why does that work, and why does a register in the program counter's place not?

<details><summary>Answer</summary>

A counter can do everything a register can: hold a value and take a new one. Its extra ability, counting up, is never asked for in A's place, so it goes unused. The other way around fails because the program counter's place does ask for counting, and a register has no way to do it. A part can stand in for another only if it can do everything the place will ask of it.

</details>

## Check yourself

1. Which two places need more than a register, and what more?
2. Which two places are not on the bus, and what does each listen to?
3. The control unit switches a line on and nothing happens. Give two reasons that could be.

<details><summary>Answer</summary>

1. The program counter, which must count up, and memory, which must hold sixteen bytes and pick one.
2. The flags, which listen to the ALU's carry and zero wires, and the control unit, which listens to the opcode and the flags.
3. The line is not on any pin, or the part it reaches is missing or not connected to the bus.

</details>

## Try it outside the lesson

**One thing to do today:** build the machine again from empty without reading the table of places, and get all three programs to run.

**Worth keeping:** a computer is parts you already know, joined by a bus for the bytes and a control line for every order.

Keep it: when all three programs run, press Keep this machine under the simulation. In bright it goes into your notebook with every part, every wire and your control table, and it comes back built whenever you open it. From the notebook, one press puts it in your portfolio, with a line of your own such as "I built a working computer and wired every line of it".

## Where this goes next

The machine is built and it runs other people's programs. In the next lesson, [Your first program in binary](./07-your-first-program-in-binary.md), it runs yours.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
