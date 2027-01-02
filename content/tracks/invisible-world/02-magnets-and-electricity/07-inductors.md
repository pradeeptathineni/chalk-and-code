---
id: invisible-world.magnets-and-electricity.inductors
title: "Inductors: coils that resist a change"
summary: "See why the current in a coil can't jump, and use henries over ohms to say how long it takes to build and to die away."
level: 3
tags: [physics, electromagnetism, inductor, coil, timing]
track: invisible-world
unit: magnets-and-electricity
prerequisites: [invisible-world.magnets-and-electricity.faradays-law, invisible-world.magnets-and-electricity.the-field-pushes-back, electricity.fields-and-voltage.filling-and-emptying, electricity.voltage-current-resistance.ohms-law]
sims: [coil-current]
sources:
  - { title: "OpenStax College Physics 2e, 23.9 Inductance", url: "https://openstax.org/books/college-physics-2e/pages/23-9-inductance", license: "CC-BY-4.0", use: reference }
audience: ["grades 8–12"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain why a coil pushes back when its current changes
> - work out a time constant from an inductance and a resistance
> - say what happens, and why, when a coil's circuit is suddenly broken

## From earlier lessons

- From [Faraday's law: a changing field makes a voltage](./05-faradays-law.md), unit 7: a changing field through a coil makes a voltage.
- From [The field pushes back: a magnet falling slowly through a copper pipe](./10-the-field-pushes-back.md), unit 7: an induced current always opposes the change that made it.
- From [Filling and emptying a capacitor](../../electricity/08-fields-and-voltage/05-filling-and-emptying.md), unit 6: resistance sets how fast a capacitor fills.
- From [Ohm's law](../../electricity/04-voltage-current-resistance/02-ohms-law.md), unit 5: current = voltage ÷ resistance once things have settled.

10 V sits across 5 ohms. What current flows?

<details><summary>Answer</summary>

2 A.

</details>

## Start here

A loaded shopping cart is standing still. Is it easy to get moving with one quick shove? And once it is rolling, is it easy to stop?

No to both, and your arms know it. A heavy cart resists any change in its motion. A coil does the same thing to a current.

## The common wrong idea

"A coil is only a long piece of wire wound up, so it behaves like any wire."

It feels right because, with a steady current, that is exactly how it behaves. But wind a wire into a coil and its own magnetic field passes through its own turns. Change the current and that field changes, and you already know what a changing field through a coil does. It makes a voltage. The coil acts on itself.

## The idea

**A coil makes a voltage that opposes any change in its own current. So the current in a coil can't jump: it builds up gradually and dies away gradually.**

Put this together from two things you know:

1. A current in a coil makes a magnetic field through the coil.
2. A changing field through a coil makes a voltage across it (Faraday's law).

So when the current starts to rise, the growing field makes a voltage in the coil, and that voltage points *against* the rise. The coil pushes back. It can't stop the current from rising, but it slows it. Once the current is steady, the field is steady, the push-back vanishes, and the coil is just wire.

Try to lower the current, and the shrinking field makes a voltage the other way, which tries to keep the current going.

A coil used like this is an **inductor**. How hard it pushes back for a given rate of change is its **inductance**, measured in **henries** (H). More turns, a bigger coil, or an iron core all raise it.

### How long it takes

Join a battery to a coil through a resistor. The current heads for battery volts ÷ ohms, as Ohm's law says, but it takes time to get there. The **time constant** is a number of seconds that says how quickly the current climbs:

> time constant = inductance ÷ resistance

Henries over ohms comes out in seconds. A 20 H coil with a 10 Ω resistor gives 20 ÷ 10 = 2 seconds.

The curve is the one you met with the capacitor. After one time constant the current is about 63% of the way there. After five it has arrived. A bigger coil takes longer. More resistance makes it quicker, which is the opposite of a capacitor.

### Capacitor and coil, side by side

| | Capacitor | Coil |
|---|---|---|
| What can't jump | its voltage | its current |
| Stores energy in | the push between its plates | its magnetic field |
| Time constant | resistance × capacitance | inductance ÷ resistance |
| A fast change | current passes easily, voltage hardly moves | current hardly moves, voltage jumps |

Each one does what the other won't. Put them together and something new happens. That is the lesson A circuit that rings.

### Breaking the circuit

A coil carrying current holds energy in its field. Open the switch with no other path, and the current is being asked to stop in an instant. The coil answers with whatever voltage it takes to keep the current going, hundreds or thousands of volts, and the current jumps the gap as a spark. A car's spark plugs are fired this way on purpose.

## Play with it

[![Coil and current simulation](../../../sims/coil-current/preview.png)](../../../sims/coil-current/index.html)

Open the sim: [Coil and current](../../../sims/coil-current/index.html)

These coils are huge so that you can watch. Real ones do the same thing thousands of times faster.

Try this:
1. Flip the switch to Battery. Watch "Voltage across the coil". What is it at the first instant? What is it once the current is steady?
2. Flip to Loop. The battery is out, but the current keeps going. Where is the energy coming from? Where is it going?
3. Look at the coil's voltage just after that flip. Which way does it point now?
4. Clear the chart. Double the coil to 40 H. Before you look: how long is the time constant?
5. Put the coil back to 20 H and double the resistor to 20 Ω. Two things change. What are they?
6. Find two different settings with the same time constant. Are their curves the same?

**Keep this:** write in your notebook one line for the capacitor ("its voltage can't jump") and one for the coil ("its current can't jump"). A circuit that rings puts the two in one loop.

## Worked example

A 30 H coil is joined to a 9 V battery through a 15 Ω resistor. What current does it settle at, and how long does it take?

1. **What do we know?** Inductance 30 H, resistance 15 Ω, battery 9 V.
2. **Where it settles:** battery volts ÷ ohms = 9 ÷ 15 = 0.6 A. The coil has no say in this.
3. **Time constant:** inductance ÷ resistance = 30 ÷ 15 = 2 s.
4. **As good as there:** five time constants, about 10 s.

## Your turn (faded example)

A 10 H coil is joined to a 6 V battery through a 5 Ω resistor.

1. It settles at ___ ÷ ___ = ___ A.
2. time constant = ___ ÷ ___ = ___ s.
3. After one time constant the current is about ___% of the way, which is ___ A.

<details><summary>Answer</summary>

1. 6 ÷ 5 = 1.2 A.
2. 10 ÷ 5 = 2 s.
3. 63%: 0.63 × 1.2 = 0.76 A.

</details>

## Say why

Why can't the current in a coil jump? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A changing current changes the coil's own field.
- That makes a voltage against the change.

</details>

## Practice

1. A 40 H coil and a 20 Ω resistor are joined. What is the time constant?

<details><summary>Answer</summary>

2 seconds. Inductance ÷ resistance = 40 ÷ 20.

</details>

2. A circuit with a coil has a time constant of 3 seconds. The resistor is swapped for one with twice the resistance. What is the time constant now?

<details><summary>Answer</summary>

1.5 seconds. More resistance makes a coil's circuit quicker: 3 ÷ 2.

</details>

3. A battery has just been connected to a coil through a resistor. At the first instant, what is the current, and where is the battery's voltage?

<details><summary>Answer</summary>

The current is zero, because it can't jump. With no current the resistor has no voltage across it, so the whole battery voltage is across the coil.

</details>

4. Why does a spark jump when a switch is opened in a circuit with a large coil?

<details><summary>Answer</summary>

The current is being forced to stop at once. The coil's collapsing field makes a very high voltage that tries to keep the current going, high enough to drive it across the gap in the switch.

</details>

## Check yourself

1. What does a coil push back against?
2. How do you find the time constant of a coil and a resistor?
3. What is the main difference between what a capacitor won't allow and what a coil won't allow?

<details><summary>Answer</summary>

1. Any change in its current, whether a rise or a fall.
2. Divide the inductance by the resistance. Henries ÷ ohms gives seconds.
3. A capacitor's voltage can't jump. A coil's current can't jump.

</details>

## Try it outside the lesson

**Where this is used:** Coils smooth the current in phone chargers and power supplies. Car engines fire their spark plugs by breaking the current in a coil. Traffic lights sense cars with a coil buried in the road, because a car's metal changes its inductance. And the radio in this course has a coil: wound by hand on a cardboard tube, with a few ten-thousandths of a henry, it is half of the circuit that picks out one station.

**Stay safe:** breaking the current in a coil can make a dangerously high voltage ([US Department of Energy electrical safety handbook](https://www.energy.gov/sites/default/files/2026-04/DOE-HDBK-1092-2013.pdf), checked January 1, 2027). Build only the coils this course asks for, and never touch bare wire ends while a circuit with a coil is being switched.

**One thing to do today:** run a small battery toy motor in a dark room and look in through its vent holes. You may see tiny sparks where the current in its coils is broken over and over. Never look for sparks in anything plugged into the wall.

**Worth keeping:** a coil's current can't jump, and inductance ÷ resistance sets how long it takes.

## Where this goes next

- [Faraday's law](./05-faradays-law.md) is the reason a coil acts on itself.
- [Filling and emptying a capacitor](../../electricity/08-fields-and-voltage/05-filling-and-emptying.md) is the same curve with voltage in place of current.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
