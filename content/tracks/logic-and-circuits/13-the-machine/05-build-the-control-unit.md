---
id: logic-and-circuits.the-machine.build-the-control-unit
title: "Build the control unit"
summary: "Build the part that runs the machine: a step counter, a decoder, and a control table you fill in yourself for every instruction."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.jumps-and-flags, logic-and-circuits.keeping-time.counter, logic-and-circuits.choosing.decoder, logic-and-circuits.the-machine.steps-and-control-signals]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Control unit", url: "https://en.wikipedia.org/wiki/Control_unit", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Instruction cycle", url: "https://en.wikipedia.org/wiki/Instruction_cycle", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - name the three pieces of a control unit and say what each one is made from
> - fill in the control table for every instruction this machine has
> - write the gates for one control line by reading down the table
> - find the row at fault from what the machine does wrong

## From earlier lessons

- From [Jumps and flags](./04-jumps-and-flags.md), unit 13: a jump puts a new address in the program counter, and a flag decides whether it happens.
- From [The counter: a register that counts](../10-keeping-time/04-the-counter.md), unit 10: a counter counts by itself and jumps when it is given a number.
- From [The decoder: one line out of many](../09-choosing/02-the-decoder.md), unit 9: a decoder turns a number into one live wire.
- From [Steps and control signals](./03-steps-and-control-signals.md), unit 13: each step is a few wires switched on.

What does a decoder do with an instruction's four action bits?

<details><summary>Answer</summary>

It turns on the one line for that instruction.

</details>

## Start here

A timetable says math at 9 and lunch at 12. It is 12. What happens now?

<details><summary>Answer</summary>

Lunch. You already know this one: you looked up the time and did what the table said. A control unit looks up each step the same way.

</details>

Open a music box and turn the handle. A drum with small pins on it goes around, and each pin plucks one note as it passes.

Who decides which note comes next?

Nobody does. The tune is where the pins are. The handle only moves the drum on by one notch.

Two lessons ago you were the control unit. You read the step, chose the signals, and ticked. What would have to be built so that the machine could do that without you?

## The common wrong idea

"The control unit is the part that understands the program."

People say it because the control unit is the one part that reads the instruction and tells the others what to do, and that sounds like understanding.

It understands nothing. It is a music box. A counter turns the drum one notch per tick, and the pins are a table: for this instruction, at this step, these lines are on. You will put the pins in yourself, and when you have, the machine runs.

## The idea

**The control unit is a step counter, a decoder, and a table made of gates. It looks things up. It never decides.**

It has three pieces, and you have met all three.

- A **step counter**. It is the counter from [The counter](../10-keeping-time/04-the-counter.md), three bits wide. Every tick moves it on by one: step 1, step 2, step 3. When an instruction has no steps left, it is sent back to step 1.
- A decoder, from [The decoder](../09-choosing/02-the-decoder.md). It takes the opcode, the left four bits of the instruction register, and switches on one line out of sixteen: the LOAD line, or the ADD line, or the HALT line. A second, smaller decoder does the same for the step counter, so there is a line for step 1, a line for step 2, and so on.
- A **control table**. It says which control signals are on at each step of each instruction. From here on, call each signal's wire a **control line**, because it is a real wire that leaves the control unit and ends on one part.

The table becomes gates in a plain way. Take one control line, "B in". Read down the table and find every step that uses it: step 4 of ADD and step 4 of SUB. So:

B in = (ADD line AND step 4 line) OR (SUB line AND step 4 line)

That is two AND gates and one OR gate. Every control line is built the same way, and the whole control unit is sixteen of these side by side.

Three things go into the control unit: the clock, the opcode, and the two flags. The flags are there for the jumps. JUMPC has the same step as JUMP, with one more input on its AND gate: the carry flag must be 1.

Sixteen control lines come out. Nothing else does. The control unit is not on the bus, because it never sends or takes a byte.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=build&stage=table)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=build&stage=table)

The machine is complete and wired, but its control table is empty. Under the picture is the table: one row for fetch and one for each instruction, with a button for every step. Press a step to choose it, then press the control lines that should be on in that step. **Check this row** tries the row on a real program and says what went wrong. The line above the table says what the chosen step is for.

Try this:
1. Before you fill anything in, press **Tick the clock**. What happens, and why?
2. In the Fetch row, choose the first step and switch on **PC out** and **MAR in**. Tick once and watch the address cross the bus.
3. Fill in the second step of Fetch. It needs three lines. Press **Check this row**.
4. Fill in LOAD, which has two steps, and check it. Then press **Run**. The adding program starts well. What does the machine do when it reaches ADD 13?
5. Fill in ADD, OUT and HALT, checking each. Run the adding program again. Does the display show 65?
6. Fill in SUB, STORE, LOADI and JUMP.
7. JUMPC and JUMPZ have the same one step as JUMP. For each, press the button that says **runs: always** until it names the right flag.
8. Press **Check the whole table**, then **Test the machine**.
9. Choose step 3 of ADD and switch **flags in** off. Check the row. Read what it says, then put the line back.

## Worked example

Write the gates for the control line "PC in" by reading the finished table.

| Step | What you do | What you find |
|---|---|---|
| 1 | Read down the table for every step with PC in | step 3 of JUMP, step 3 of JUMPC, step 3 of JUMPZ |
| 2 | Write one AND for each | (JUMP and step 3), (JUMPC and step 3), (JUMPZ and step 3) |
| 3 | Add the flag where a row needs one | (JUMPC and step 3 and carry), (JUMPZ and step 3 and zero) |
| 4 | Join them with one OR | PC in = (JUMP and step 3) or (JUMPC and step 3 and carry) or (JUMPZ and step 3 and zero) |

Three AND gates feed one OR gate. Two of the ANDs have three inputs, and the third input is a flag. That one extra wire is the whole of what "jump if" means inside the machine.

Switch **PC in** on or off anywhere in the table, and the line marked **The gates this makes** writes this out for you.

## Your turn (faded example)

Write the gates for "memory out".

1. Memory sends in step 2 of fetch. A fetch step happens whatever the instruction is, so it needs no instruction line, only the ___ line.
2. Memory also sends in step ___ of LOAD, when the byte goes to A.
3. It sends in step 4 of ___ and of ___, when the byte goes to B.
4. So memory out = step 2 or (LOAD and step 4) or (___ and step 4) or (___ and step 4).
5. That takes ___ AND gates and one OR gate.

<details><summary>Answer</summary>

1. Step 2.
2. 4.
3. ADD and SUB.
4. ADD and SUB.
5. Three. The step 2 line goes straight into the OR gate.

</details>

## Say why

Why can gates do the job the person was doing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A control line is on for certain pairs of instruction and step.
- AND and OR gates can say exactly that.

</details>

## Practice

1. Which control lines are on in step 3 of STORE, and which in step 4?

<details><summary>Answer</summary>

Step 3 is IR out and MAR in, which sends the address to memory. Step 4 is A out and memory in, which writes A into that row. One part sends in each step.

</details>

2. A learner fills in JUMPZ exactly like JUMP and leaves it at "runs: always". The countdown program should show 5, 4, 3, 2, 1, 0. What does it show?

<details><summary>Answer</summary>

5, 4, and then it stops. The program's JUMPZ is meant to leave the loop only when the count reaches zero. With no flag on its AND gate it jumps the first time it is reached, so the machine goes straight to the last OUT and the HALT.

</details>

3. Why must the step counter be sent back to step 1 when an instruction is finished?

<details><summary>Answer</summary>

Step 1 is the start of the next fetch. OUT is finished after step 3. If the counter went on to steps 4 and 5, the machine would spend two ticks doing nothing before every fetch. Sending the counter back as soon as a step is empty means no tick is wasted.

</details>

4. A table has ADD's third step as ALU out and A in, with flags in left off. The adding program still shows 65. What is wrong with the machine, and which kind of program would show it?

<details><summary>Answer</summary>

After an ADD the carry and zero flags keep whatever they held before. Nothing shows until a jump looks at a flag: a program with ADD followed by JUMPC would jump, or not, on old news. A fault can hide until a program happens to use the wire that is missing, which is why each row is tried with more than one program.

</details>

5. Stretch. Invent a row for a new instruction, ADDI, that adds the small number in the instruction itself to A. Say which control lines get one more AND gate.

<details><summary>Answer</summary>

Step 3: IR out and B in, so the low four bits go straight to B. Step 4: ALU out, A in and flags in. No memory step is needed, so it is one step shorter than ADD. Five lines gain an AND gate each: IR out, B in, ALU out, A in and flags in. It also needs an unused opcode, such as 1001, so the decoder has a line for it.

</details>

## Check yourself

1. What are the three pieces of the control unit?
2. What goes into the control unit, and what comes out?
3. How do you find the gates for one control line?

<details><summary>Answer</summary>

1. A step counter, a decoder, and the control table made of AND and OR gates.
2. In: the clock, the opcode from the instruction register, and the two flags. Out: sixteen control lines.
3. Read down the table for every step that uses the line. Each one is an AND of an instruction line and a step line, and one OR joins them.

</details>

## Try it outside the lesson

**One thing to do today:** clear the ADD row and fill it in again from memory, then check it.

**Worth keeping:** the control unit is a counter, a decoder and a table, and the table is the part you wrote.

Keep it: when the whole table passes, press Keep this control unit under the simulation. In bright it goes into your notebook, and it is waiting for you in the next lesson.

## Where this goes next

You now have every part. In the next lesson, [Put the machine together](./06-put-the-machine-together.md), the places are empty, and this control unit is the first thing that goes in.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
