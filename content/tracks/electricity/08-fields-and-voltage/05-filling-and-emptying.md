---
id: electricity.fields-and-voltage.filling-and-emptying
title: "Filling and emptying a capacitor"
summary: "Watch a capacitor fill and empty through a resistor, and use ohms times farads to say how long it takes."
level: 3
tags: [physics, electricity, capacitor, resistor, timing]
track: electricity
unit: fields-and-voltage
prerequisites: [electricity.fields-and-voltage.capacitors, electricity.voltage-current-resistance.ohms-law]
sims: [fill-and-empty]
sources:
  - { title: "OpenStax College Physics 2e, 21.6 DC Circuits Containing Resistors and Capacitors", url: "https://openstax.org/books/college-physics-2e/pages/21-6-dc-circuits-containing-resistors-and-capacitors", license: "CC-BY-4.0", use: reference }
  - { title: "MedlinePlus, Electrical injury", url: "https://medlineplus.gov/ency/article/000053.htm", license: "reference only", use: reference }
audience: ["grades 8–12"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - sketch how a capacitor's voltage rises as it fills and falls as it empties
> - work out a time constant from a resistance and a capacitance
> - say why a capacitor's voltage can't jump, and what that is good for

## From earlier lessons

- From [Capacitors: holding charge apart](./04-capacitors.md), unit 6: a capacitor holds charge apart, and charge = capacitance × voltage.
- From [Ohm's law](../04-voltage-current-resistance/02-ohms-law.md), unit 5: current = voltage ÷ resistance.

A 100 microfarad capacitor is at 5 V. How much charge is on each plate?

<details><summary>Answer</summary>

500 microcoulombs.

</details>

## Start here

You pump up a bike tire by hand. Which stroke is harder: the first or the last?

<details><summary>Answer</summary>

The last, and you have felt it. The air already in the tire pushes back. A capacitor fills the same way: the charge already on it pushes back against the battery.

</details>

## The common wrong idea

"A capacitor fills at a steady rate, like a bucket under a tap."

It feels right because most things we fill, we fill steadily. But a tap doesn't care how full the bucket is. A battery does care how full the capacitor is. The fuller it gets, the smaller the push left over to drive current, so the filling slows and slows.

## The idea

**A capacitor fills fast at first and then ever more slowly. The resistance times the capacitance sets how long it takes.**

Put a resistor between a battery and an empty capacitor. At the first moment the capacitor has no voltage, so the whole battery voltage is across the resistor and the current is as big as it will ever be. As charge arrives, the capacitor's voltage climbs. Now less voltage is left across the resistor, so Ohm's law gives less current, so the climbing slows. The closer it gets to the battery's voltage, the slower it goes.

Emptying is the mirror image. Join the full capacitor to the resistor alone. Its own voltage drives the current, so it empties fast at first. As the voltage falls the current falls with it.

### The time constant

Multiply the resistance by the capacitance:

> time constant = resistance × capacitance

Ohms times farads comes out in seconds. An ohm is a volt for each amp, a farad is a coulomb for each volt, and an amp is a coulomb each second, so only seconds are left. A 5000 Ω resistor and a 0.0004 F capacitor (that is 5 kΩ and 400 µF) give 5000 × 0.0004 = 2 seconds.

A shortcut that saves the zeros: kilohms × microfarads gives milliseconds. 5 × 400 = 2000 ms, which is 2 s.

The time constant is the pace of the whole curve:

- after **one** time constant, the capacitor has gone about **63%** of the way, close to two thirds
- after each further time constant, it covers 63% of what was left
- after **five**, it is within 1% and you can call it done

It works the same going down. After one time constant an emptying capacitor has lost 63% and has 37% left. The share stays the same each time because the current depends on the voltage still to go: half as far to go means half as fast.

More resistance means less current, so it takes longer. More capacitance means more charge to move, so it takes longer. Double either and the time doubles.

### The voltage can't jump

To change a capacitor's voltage, charge has to arrive or leave, and that takes time. So a capacitor smooths out anything faster than its time constant and follows anything slower. Remember that. The radio at the end of this course depends on it.

## Play with it

[![Fill and empty simulation](../../../sims/fill-and-empty/preview.png)](../../../sims/fill-and-empty/index.html)

Open the sim: [Fill and empty](../../../sims/fill-and-empty/index.html)

Try this:
1. Flip the switch to Fill. Watch the arrows over the resistor. When is the current biggest?
2. The blue circle marks one time constant. What voltage is the capacitor at when the line passes through it? What fraction of 9 V is that?
3. Flip to Empty and watch it fall. Is the curve the same shape, upside down?
4. Clear the chart. Double the resistor to 10 kΩ and fill again. Before you look: how long is the time constant now?
5. Find two different pairs of resistor and capacitor that give the same curve.
6. Flip the switch back and forth quickly, about once a second, with a long time constant. Does the capacitor ever get full or empty? Now do it with a short one.

**Keep this:** write in your notebook the time constant you found in step 4 and one sentence on what the fast flipping did in step 6. You will use both when you meet the radio's detector.

## Worked example

A 10 kΩ resistor fills a 100 µF capacitor from a 9 V battery. What is the time constant, and what is the voltage after that long?

1. **What do we know?** Resistance 10 kΩ, capacitance 100 µF, battery 9 V.
2. **Time constant:** kilohms × microfarads = 10 × 100 = 1000 ms, which is 1 second.
3. **After one time constant:** about 63% of the way to 9 V. 0.63 × 9 = 5.7 V.

After 5 seconds it is as good as full.

## Your turn (faded example)

A 2 kΩ resistor empties a 500 µF capacitor that starts at 6 V.

1. time constant = ___ × ___ = ___ ms = ___ s.
2. After one time constant it has ___% left, which is ___ V.
3. It is as good as empty after about ___ s.

<details><summary>Answer</summary>

1. 2 × 500 = 1000 ms = 1 s.
2. 37% left: 0.37 × 6 = 2.2 V.
3. 5 s, which is five time constants.

</details>

## Say why

Why does a capacitor fill quickly at first and then slow down? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Its own voltage grows as it fills and works against the battery.
- Less voltage is left across the resistor, so less current flows.

</details>

## Practice

1. A 4 kΩ resistor and a 250 µF capacitor are joined. What is the time constant?

<details><summary>Answer</summary>

1 second. 4 × 250 = 1000 ms.

</details>

2. A capacitor is filling from a 12 V battery. What is its voltage after one time constant?

<details><summary>Answer</summary>

About 7.6 V. It has gone 63% of the way: 0.63 × 12.

</details>

3. A circuit has a time constant of 3 seconds. You swap the resistor for one with twice the resistance. What is the time constant now?

<details><summary>Answer</summary>

6 seconds. Twice the resistance lets half the current through, so everything takes twice as long.

</details>

4. When is the current biggest while a capacitor fills, and why?

<details><summary>Answer</summary>

At the very start. The capacitor has no voltage yet, so the whole battery voltage is across the resistor. As the capacitor fills, less voltage is left across the resistor and the current falls.

</details>

## Check yourself

1. Why does a capacitor fill more and more slowly?
2. How do you find the time constant?
3. How far has a capacitor gone after one time constant? After five?

<details><summary>Answer</summary>

1. Its own voltage pushes back against the battery, so less voltage is left to drive current through the resistor.
2. Multiply the resistance by the capacitance. Ohms × farads gives seconds.
3. About 63% of the way after one. Within 1% after five.

</details>

## Try it outside the lesson

**One thing to do today:** find something that fades or takes a moment to be ready, such as a charger light after it is unplugged. Count the seconds. A resistor and a capacitor are probably setting that time.

**Stay safe:** use batteries and small capacitors. Some capacitors have a + and a – end and must go in the right way around. A large capacitor can hold its charge after the battery is gone, so empty it through a resistor before you touch its legs.

**If someone gets a shock from one:** don't touch them while they touch the part, switch off the power if you can do it safely, and call 911 or your local emergency number. It can happen to anyone who handles electronics (MedlinePlus, Electrical injury, checked January 1, 2027).

**Worth keeping:** a capacitor's voltage can't jump, and resistance × capacitance sets how long it takes.

**Where this is used:** A camera flash takes a few seconds to be ready because a capacitor is filling through a resistance. The pause before a car's inside light fades is a capacitor emptying. Touch screens time how fast tiny capacitors fill to find your finger. Every timer chip, every blinking light, and every tone control uses a resistor and a capacitor to set a pace. In a radio, a small capacitor smooths away the fast radio wave and keeps the slower sound that rides on it.

## Where this goes next

- [Capacitors: holding charge apart](./04-capacitors.md) is what is being filled.
- [Power: how fast energy is used](../04-voltage-current-resistance/04-power-and-energy.md) says where the energy goes while the resistor carries current.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
