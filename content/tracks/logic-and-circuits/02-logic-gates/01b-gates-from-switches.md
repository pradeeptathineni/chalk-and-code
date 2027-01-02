---
id: logic-and-circuits.logic-gates.gates-from-switches
title: "Gates made from switches"
summary: "Wire switches and a bulb so the bulb behaves like AND, OR or NOT."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.and-or-not, electricity.making-a-circuit.a-complete-loop, electricity.series-and-parallel.parallel, electricity.series-and-parallel.breakers-and-safety]
sims: [logic-gates]
sources:
  - { title: "Wikipedia, Logic gate (symbols, truth tables, the two symbol sets)", url: "https://en.wikipedia.org/wiki/Logic_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 21.1 Resistors in Series and Parallel", url: "https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "MedlinePlus, Burns", url: "https://medlineplus.gov/ency/article/000030.htm", license: "reference only", use: reference }
  - { title: "Oregon State Fire Marshal, Battery Safety", url: "https://www.oregon.gov/osfm/education/pages/battery-safety.aspx", license: "reference only", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - wire two switches so a bulb behaves like AND or like OR
> - explain how a switch across a bulb acts as NOT
> - say why a switch must never be wired directly across a battery

## From earlier lessons

- From [AND, OR, and NOT gates](./01-and-or-not.md), unit 2: AND needs every input, OR needs at least one, and NOT flips.
- From [A complete loop](../../electricity/02-making-a-circuit/01-a-complete-loop.md), unit 3 of Electromagnetism: no loop, no current: one gap stops it everywhere.
- From [Bulbs in parallel](../../electricity/03-series-and-parallel/02-parallel.md), unit 4 of Electromagnetism: parallel branches give current more than one path.
- From [Breakers, fuses and staying safe](../../electricity/03-series-and-parallel/03b-breakers-and-safety.md), unit 4 of Electromagnetism: a path that skips the load can let a large current heat the wires.

Two switches sit in one path. One is open. Does the bulb light?

<details><summary>Answer</summary>

No.

</details>

## Start here

A string of old holiday lights goes dark when one bulb is pulled out. The lamp in the next room stays on. Is the lamp on the same single path as the string?

<details><summary>Answer</summary>

No. You already know this one: breaking one path does not break a separate one. Switches use the same idea to make gates.

</details>

You have a battery, a bulb, and two push switches. Wire them one way so the bulb lights only when you press both. Wire them another way so it lights when you press either one. Sketch both before you read on.

## The common wrong idea

"Any two switches in a circuit work the same way, wherever you put them."

A switch looks and clicks the same wherever it is.

Where it sits decides everything. Two switches one after the other need both closed. The same two switches side by side need only one.

## The idea

**Where the switches sit in a circuit decides which gate the bulb follows.**

For a switch, 1 means closed (on) and 0 means open (off). For a bulb, 1 means lit.

**AND** is two switches **in series**, which means one after the other in the same loop. The current, the flow of electricity, has to get through both.

**OR** is two switches **in parallel**, on separate paths between the same two points. Current can take either path, so one closed switch is enough.

**NOT** is one switch wired across the bulb. A **resistor**, a part that holds current back, sits in series with the battery. When the switch is open, current flows through the bulb and it lights. Close the switch and almost all the current goes through the switch. That leaves too little push to send current through the bulb, so it stays dark.

The resistor limits the current. Without it, closing the switch would short the battery, which means joining its two ends by a path that hardly holds current back. The wires and battery could overheat. Never connect a switch directly across a battery.

**If a wire or battery has already got hot:** stop. Open the switch only if you can do it without touching anything hot. Don't handle a battery that is too hot to touch. If a battery smokes or swells, don't touch it: get everyone out and call 911 or your local emergency number from outside. This happens to people who build circuits, and a child should get an adult straight away. Hold a burn under cool running water for at least 5 minutes. Call 911 or your local emergency number for a deep burn; for a blistered one on a hand, foot, face, the groin or a major joint, or wider than 2 to 3 inches (5 to 8 cm); for a burn as large as your palm; or if you aren't sure how serious it is (Oregon State Fire Marshal, Rechargeable Battery Safety, and MedlinePlus, Burns, checked January 1, 2027).

You can also wire a **normally closed** push button, one that stays closed until you press it, in series with the bulb. Here, 1 means you press the button. That opens the circuit and turns the bulb off.

## Play with it

[![Logic gates simulation](../../../sims/logic-gates/preview.png)](../../../sims/logic-gates/index.html)

Open the sim: [Logic gates](../../../sims/logic-gates/index.html)

Try this:
1. Pick **AND** and follow the wire from the battery to the bulb. How many switches must the current pass through?
2. Pick **OR**. Find the two separate paths. Close only one switch and trace the path the current takes.
3. Pick **NOT** and turn A on. Follow the yellow wire. The battery is still connected, so why is the bulb dark?
4. Press **Try every row** and watch the highlighted row and the bulb move together.

## Worked example

A treasure box has a light that should shine only when both keys are turned. Wire it.

1. Decide which gate. Both keys are needed, so it is AND.
2. Draw one loop: battery, first key switch, second key switch, bulb, and back to the battery.
3. Check one open switch. The loop is broken there, so the bulb is dark.
4. Check both closed. The loop is complete, and the bulb lights.

## Your turn (faded example)

A doorbell has a front button and a back button. Either one should ring it.

1. This is the ___ gate.
2. The two buttons go in ___, each on its own ___ between the same two points.
3. With only the back button pressed, the bell ___.

<details><summary>Answer</summary>

It is OR. The buttons go in parallel, each on its own path. With only the back button pressed the bell rings, because that one path is complete.

</details>

## Say why

Why do two switches in series make AND? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Current needs a path through both.
- One open switch leaves a gap in the only path.

</details>

## Practice

1. Three switches are wired in series with a bulb. In how many of the eight settings is the bulb lit? Rewire them in parallel. Now how many?

<details><summary>Answer</summary>

In series the bulb is lit only when all three are closed: one setting. In parallel it is lit when at least one is closed: every setting except all open, so seven.

</details>

2. Stretch. Switches A and B are in parallel, and that pair is in series with switch C and a bulb. When is the bulb lit?

<details><summary>Answer</summary>

Current has to pass through C and at least one of A and B. So the bulb is lit when C is closed and A or B is closed: (A OR B) AND C.

</details>

## Check yourself

1. Two switches are wired in series with a bulb. Which gate is that?
2. In the NOT circuit, why does the bulb go dark when the switch closes?
3. Why is the resistor there?

<details><summary>Answer</summary>

1. AND. Both switches must be closed.
2. Almost all the current goes through the switch, around the bulb.
3. It limits the current, so closing the switch does not short the battery.

</details>

## Try it outside the lesson

**One thing to do today:** draw the AND, OR and NOT circuits from memory, and label where the current goes in each. Draw only; there is nothing to plug in.

**Worth keeping:** series makes AND, parallel makes OR, and a switch across the bulb makes NOT.

## Where this goes next

Next, [More inputs](./02-more-inputs.md) gives a gate three inputs. Inside a real computer, tiny switches called transistors form logic gates, as Unit 7 shows.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
