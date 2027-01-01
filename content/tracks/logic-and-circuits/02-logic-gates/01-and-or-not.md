---
id: logic-and-circuits.logic-gates.and-or-not
title: "AND, OR, and NOT: gates as switches and bulbs"
summary: "Read the symbols for AND, OR, and NOT, fill in their truth tables, and wire each one with switches and a light bulb."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.true-or-false.logic-puzzles]
sims: [logic-gates]
sources:
  - { title: "Wikipedia, Logic gate (symbols, truth tables, the two symbol sets)", url: "https://en.wikipedia.org/wiki/Logic_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 21.1 Resistors in Series and Parallel", url: "https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
  - { title: "Logisim-evolution (circuit simulator used in unit 3)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
  - { title: "MedlinePlus, Burns", url: "https://medlineplus.gov/ency/article/000030.htm", license: "reference only", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say what AND, OR, and NOT do to inputs that are 1 (true) or 0 (false)
> - fill in a truth table with one row for every combination of inputs
> - recognize the three gate symbols
> - wire a battery, switches, and a bulb so the bulb behaves like each gate

## Start here

A door opens only if you turn the key and also press the handle down. You turn the key but leave the handle. Does the door open?

<details><summary>Answer</summary>

No. You already know this one: when both are needed, one is not enough. This lesson gives that rule a name.

</details>

You have a battery, a bulb, and two push switches. Wire them one way so the bulb lights only when you press both switches. Wire them another way so it lights when you press either one.

Sketch both before you read on. What does each wiring look like?

Now suppose the bulb is lit. Can you close a switch and turn the bulb off? Sketch it before you try it in the sim.

## The common wrong idea

"OR means one or the other, but not both."

If a waiter says, "You can have soup or salad," you usually pick one.

An OR gate is true when at least one input is true, and that includes both. If you pick soup and salad, the gate still says yes. A gate for "one or the other, but not both" exists too. It's called XOR, and it has its own symbol.

The circuit settles it. You'll see an OR bulb stay lit when both switches are on.

## The idea

A **logic gate** takes one or more inputs and gives one output. Every input and output is either **1** or **0**.

| | 1 | 0 |
|---|---|---|
| meaning | true | false |
| a switch | closed (on) | open (off) |
| a bulb | lit | dark |

A **truth table** lists the output for every combination of inputs. Two inputs make four rows. Three inputs make eight. In general, $n$ inputs make $2^n$ rows. List the rows in counting order (00, 01, 10, 11) and you can't skip one.

**AND** gives 1 only when both inputs are 1. Wire two switches **in series**, one after the other in the same loop. The current, which is the flow of electricity, has to get through both, so both must be closed.

**OR** gives 1 when at least one input is 1. Wire the switches **in parallel**, on separate paths between the same two points. Current can take either path, so one closed switch is enough.

| A | B | A AND B | A OR B |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 |

**NOT** has one input and flips it.

| A | NOT A |
|---|---|
| 0 | 1 |
| 1 | 0 |

In the sim's **NOT** circuit, the switch is wired across the bulb. A **resistor**, a part that holds current back, sits in series with the battery. When the switch is open, current flows through the bulb and it lights. Close the switch and almost all the current goes through the switch. That leaves too little voltage across the bulb to light it.

The resistor limits the current. Without it, closing the switch would short the battery, which means joining its two ends by a path that hardly holds current back. The wires and battery could overheat. Never connect a switch directly across a battery.

**If a wire or battery has already got hot:** stop, and break the loop: open the switch, or lift a battery cell out of its holder, using a dry cloth if the part is hot. If a battery smokes or swells, don't touch it; move away and get help. This happens to people who build circuits, and a child should get an adult straight away. Hold a burn under cool running water. For a deep burn, or a blistered one wider than 2 to 3 inches (5 to 8 cm), call 911 or your local emergency number (MedlinePlus, Burns, checked January 1, 2027).

You can also wire a normally closed push button in series with the bulb. Here, 1 means you press the button. That opens the circuit and turns the bulb off.

**The symbols.** Each gate has a shape. Inputs come in on the left and the output leaves on the right.

- **AND** looks like a capital D: a flat back and a round front.
- **OR** has a curved back and a pointed front, like a shield.
- **NOT** is a triangle pointing right with a small circle on its tip. The circle means "flip the signal." You'll see it on other gates too.

Some books draw gates as boxes. Look for `&` for AND, `≥1` for OR, and `1` with a small circle on the output for NOT. This course uses the curved shapes.

## Play with it

[![Logic gates simulation](../../../sims/logic-gates/preview.png)](../../../sims/logic-gates/index.html)

Open the sim: [Logic gates](../../../sims/logic-gates/index.html)

You can click or tap a switch in the picture, use the buttons, or press the keys: **A** and **B** flip the switches, and **1**, **2**, **3** pick AND, OR, and NOT. Nothing needs dragging.

Try this:
1. Pick **AND**. Before you touch a switch, predict the bulb for A on and B off. Then check, and find all four rows. The table shows a **?** until you try a row. How many rows light the bulb?
2. Pick **OR** and turn both switches on. Is the bulb still lit? Compare that with the wrong idea above.
3. Pick **NOT** and turn A on. Follow the yellow wire. The battery is still connected, so why is the bulb dark?
4. Press **Try every row** and watch the highlighted row and the bulb move together.

## Worked example

A treasure box has two locks. It opens only when both keys are turned. Make the truth table, name the gate, and say how to wire it.

1. Name the inputs and the output. A is "key 1 turned," B is "key 2 turned," and Q is "box opens." Each is 1 for yes and 0 for no.
2. List every row in counting order: 00, 01, 10, 11. That's four rows, because two inputs make $2^2 = 4$.
3. Fill in Q for each row. The box opens only when both keys are turned, so Q is 1 for 11 and 0 for the other three rows.
4. Match the table. One 1 at the bottom and three 0s above it is the AND table.
5. Wire it. Put the two switches in series in one loop with the bulb. Open either switch and the loop is broken, so the bulb goes out. That's what AND means.

## Your turn (faded example)

A doorbell has a front button and a back button. The bell rings if either button is pressed. A is the front button, B is the back button, and Q is the bell.

1. The rows, in counting order, are 00, 01, 10, 11.
2. Fill in Q for each row: 00 gives ___, 01 gives ___, 10 gives ___, 11 gives ___.
3. Which gate is that?
4. How would you wire the two buttons and the bell?
5. Someone presses both buttons at once. Does the bell ring?

<details><summary>Answer</summary>

Q is 0, 1, 1, 1. That's OR. Wire the buttons in parallel, so either one completes the circuit to the bell. If both are pressed, the bell still rings. That's row 11, and OR gives 1 there.

</details>

## Practice

1. Three switches are wired in series with a bulb. How many rows does the truth table have? In how many of them is the bulb lit? Now rewire the same three switches in parallel. How many rows light the bulb?

<details><summary>Answer</summary>

Three inputs make $2^3 = 8$ rows. In series, the bulb is lit only when all three are closed, which is one row (111). In parallel, the bulb is lit when at least one is closed, which is every row except 000, so seven rows.

</details>

2. Send a signal through two NOT gates in a row. Fill in the table for A and the final output.

<details><summary>Answer</summary>

If A is 0, the first gate gives 1 and the second gives 0. If A is 1, the first gives 0 and the second gives 1. The output always equals A, so two NOT gates cancel out.

</details>

3. Sam says, "You can have pizza or pasta." Dana takes both. Did Dana break the rule, if "or" means the logic OR?

<details><summary>Answer</summary>

No. Pizza is 1, pasta is 1, and 1 OR 1 is 1. The rule is satisfied. In everyday talk "or" often means one or the other, but the OR gate allows both.

</details>

4. Stretch. Switches A and B are in parallel, and that pair is in series with switch C and a bulb. Write the table for A, B, and C in counting order (000 to 111). When is the bulb lit?

<details><summary>Answer</summary>

Current has to pass through C and at least one of the two parallel switches. In order from 000 to 111, the bulb is 0, 0, 0, 1, 0, 1, 0, 1. It's lit in rows 011, 101, and 111. In words, (A OR B) AND C. That uses two gates, one feeding the other.

</details>

## Check yourself

1. Both inputs of an OR gate are 1. What is the output, and why?
2. Two switches are wired in series with a bulb. Which gate is that?
3. What does the small circle on a gate symbol mean?

<details><summary>Answer</summary>

1. The output is 1. OR needs at least one input to be 1, and both counts.
2. AND. Both switches must be closed for the current to get through.
3. The circle flips the signal. On a NOT gate, 0 becomes 1, and 1 becomes 0.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing at home that only works when two things are both true, such as a microwave that needs its door shut and its start button pressed. Say which is A and which is B. Only look and use it the usual way.

**Worth keeping:** AND needs every input, OR needs at least one, and NOT flips.

## Where this goes next

You can build any truth table with AND, OR, and NOT. In the stretch problem, the output of OR feeds one input of AND. Unit 3 of the [Logic and circuits track](../index.md), Building in Logisim, has you wire gates on screen and test every row of a table.

If you want to try a gate now, open [CircuitVerse](https://circuitverse.org) in a browser. Place an AND gate, two input switches, and an output light, then flip the switches and check your table.

Inside a real computer, tiny switches called transistors form logic gates. Different voltage ranges represent 0 and 1. Unit 7 shows how.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
