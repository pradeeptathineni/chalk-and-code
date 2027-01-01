---
id: electricity.voltage-current-resistance.any-circuit
title: "Any circuit: what goes in comes out, and every loop adds to zero"
summary: "Two rules that hold in every circuit ever built: current into a junction equals current out, and the voltage rises and drops around any loop add to zero."
level: 4
tags: [physics, electricity, circuits, kirchhoff, junction-rule, loop-rule]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.voltage-current-resistance.ohms-law, electricity.series-and-parallel.series, electricity.series-and-parallel.parallel]
sims: [loop-walk]
sources:
  - { title: "OpenStax College Physics 2e, 21.3 Kirchhoff's Rules", url: "https://openstax.org/books/college-physics-2e/pages/21-3-kirchhoffs-rules", license: "CC-BY-4.0", use: reference }
audience: ["grades 9–12"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - find a missing current at a junction
> - find a missing voltage by walking around a loop
> - explain why current is never used up on its way around a circuit

## Start here

You set off on a hike from your tent, climb a ridge, drop into a valley, and wander back to the tent by another path. Add up every climb and every descent. What do you get?

<details><summary>Answer</summary>

Zero. You are back at the height you started from, whichever path you took. Think of voltage as height: a battery lifts charges, and a resistor lets them down. Then the same thing is true of any trip around a circuit.

</details>

## The common wrong idea

"Current gets used up as it goes around. Less comes back to the battery than left it."

It feels right because a battery does run down, and a bulb does seem to use something. What the bulb takes is energy. The charges themselves all carry on. Count the charges passing each second on either side of a bulb, and the two counts are the same. If they weren't, charge would be piling up inside the bulb, more every second.

## The idea

**At any junction, the current flowing in equals the current flowing out. Around any loop, the voltage rises and drops add to zero.**

These are **Kirchhoff's rules**, after Gustav Kirchhoff, who wrote them down in 1845 as a student of 21. Series and parallel circuits are two special cases of them. The rules still work when a circuit is neither.

### The junction rule: what goes in comes out

A **junction** is a spot where three or more wires meet. Charge can't pile up there and can't appear from nowhere. So:

> current in = current out

If 50 mA flows into a junction and one wire carries 30 mA away, the other wire carries 20 mA away. It is the rule for water pipes at a tee, and for cars at a fork in a road with no parking.

### The loop rule: every loop adds to zero

Pick any closed path in a circuit and walk around it, back to where you began. Keep a running total:

- Cross a battery from its negative end to its positive end: the voltage **rises** by the battery's voltage. Cross it the other way and it drops.
- Cross a resistor the way the current flows: the voltage **drops** by current times resistance. Cross it against the current and it rises.

Back at the start, the total is zero. It has to be: you are at the same spot, and a spot has only one height.

### Why two rules are enough

Each junction gives one **equation**, a sum that has to balance, and each loop gives another. Write down enough of them and you can find every current in any circuit, however tangled, with no more than school algebra. A circuit simulator, the tool engineers use to try a design before building it, does exactly this: it writes these equations for thousands of junctions and solves them all at once.

## Play with it

[![Two loops, two rules simulation](../../../sims/loop-walk/preview.png)](../../../sims/loop-walk/index.html)

Open the sim: [Two loops, two rules](../../../sims/loop-walk/index.html)

Try this:
1. Read the three currents. Which flow into the top junction, and which out? Add each side. (The numbers are rounded, so the two sides can differ by one in the last digit.)
2. Walk the left loop. Read the steps: one up, two down. Do they add to zero?
3. Walk the outer loop. Which battery do you cross from its positive end to its negative end? Is that step up or down?
4. Raise battery 2 until the current in its branch stops. What is battery 2's voltage then, compared with the drop across resistor 2?
5. Raise battery 2 further. Which way does its current flow now? Walk the outer loop again: resistor 3 is now crossed against its current. Is its step up or down?
6. Change any resistor. Do the two rules ever fail?

**On the whiteboard:** draw the circuit, and beside it the staircase for the right loop. Label each step with its part and its size.

## Worked example

A 9 V battery is joined to a 100 Ω resistor, and then to a junction where the path splits into two branches, P and Q, which rejoin and return to the battery. The current from the battery is 50 mA, and branch P carries 35 mA. Find the current in Q and the voltage across the branches.

1. **Junction rule:** 50 mA flows in, so 50 mA flows out. Q carries 50 − 35 = 15 mA.
2. **The drop across the 100 Ω resistor:** current times resistance: 0.05 × 100 = 5 V.
3. **Loop rule, through P:** up 9 V at the battery, down 5 V at the resistor, so branch P must drop 9 − 5 = 4 V.
4. **Loop rule, through Q:** the same walk through Q gives 4 V too. Branches side by side always have the same voltage, and now you know why.

## Your turn (faded example)

A 12 V battery drives 20 mA through a 250 Ω resistor and then through a lamp, in one loop.

1. The drop across the resistor is 0.02 × 250 = ___ V.
2. Around the loop: up 12 V, down ___ V, so the lamp drops ___ V.
3. The current through the lamp is ___ mA, because ___.

<details><summary>Answer</summary>

1. 5 V.
2. Down 5 V, so the lamp drops 7 V.
3. 20 mA. There is no junction, so the same current flows through everything in the loop.

</details>

## Practice

1. Three wires meet at a junction. Two carry 0.3 A and 0.5 A into it. What does the third carry, and which way?

<details><summary>Answer</summary>

0.8 A, out of the junction.

</details>

2. You walk around a loop: up 6 V at a battery, down 2.5 V at one resistor, and then across a second resistor. What is the change across the second resistor?

<details><summary>Answer</summary>

Down 3.5 V. The total has to be zero: 6 − 2.5 − 3.5 = 0.

</details>

3. A bulb is lit by a battery. 0.2 A flows into the bulb. How much flows out of it?

<details><summary>Answer</summary>

0.2 A. The bulb takes energy from the charges, not the charges themselves.

</details>

4. You walk across a 100 Ω resistor against the current, which is 30 mA. Does the voltage rise or drop, and by how much?

<details><summary>Answer</summary>

It rises by 3 V. Current flows from high to low, so walking against it takes you uphill.

</details>

## Check yourself

1. State the junction rule.
2. State the loop rule.
3. Why is current the same on both sides of a bulb?

<details><summary>Answer</summary>

1. The current flowing into a junction equals the current flowing out.
2. The voltage rises and drops around any closed loop add to zero.
3. Charge isn't used up and can't pile up in the bulb. The bulb takes energy, and the charges go on.

</details>

## Try it outside the lesson

**One thing to do today:** find an outlet at home with TEST and RESET buttons, usually in a bathroom or kitchen. That is a GFCI outlet. It compares the current going out with the current coming back.

**Worth keeping:** in equals out at every junction. Up equals down around every loop.

**Where this is used:** Every circuit simulator is built on these two rules. So is the way power companies work out how current will share itself across a grid, and the way an electrician finds a fault: if the current going out along one wire doesn't match the current coming back on the other, some of it is leaking somewhere it shouldn't. The safety switch in a bathroom outlet, called a GFCI, watches for exactly that, and cuts the power in a fraction of a second.

## Where this goes next

- [Measuring with a meter without fooling yourself](./05-measuring-with-a-meter.md) lets you check both rules on a real circuit.
- [Voltage as height](../08-fields-and-voltage/03-voltage-as-height.md) is the picture behind the loop rule.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
