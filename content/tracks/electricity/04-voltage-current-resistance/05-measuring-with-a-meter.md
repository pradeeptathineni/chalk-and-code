---
id: electricity.voltage-current-resistance.measuring-with-a-meter
title: "Measuring with a meter without fooling yourself"
summary: "Use a multimeter the right way round: volts across, amps in the loop, ohms with the power off. And see how the meter changes the thing it measures."
level: 3
tags: [physics, electricity, multimeter, measurement, voltage, current, tools]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.voltage-current-resistance.ohms-law, electricity.series-and-parallel.series, electricity.series-and-parallel.parallel, electricity.series-and-parallel.breakers-and-safety]
sims: [meter-bench]
sources:
  - { title: "OpenStax College Physics 2e, 21.4 DC Voltmeters and Ammeters", url: "https://openstax.org/books/college-physics-2e/pages/21-4-dc-voltmeters-and-ammeters", license: "CC-BY-4.0", use: reference }
  - { title: "MedlinePlus, Burns", url: "https://medlineplus.gov/ency/article/000030.htm", license: "reference only", use: reference }
audience: ["grades 8–12"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - connect a multimeter the right way to measure volts, amps, and ohms
> - say why a meter set to amps must never go across a battery
> - tell when a meter's reading can be trusted, and when the meter has changed the answer

## From earlier lessons

- From [Ohm's law](./02-ohms-law.md), unit 5: voltage = current × resistance.
- From [Bulbs in series](../03-series-and-parallel/01-series.md), unit 4: parts in one loop carry one current and share the voltage.
- From [Bulbs in parallel](../03-series-and-parallel/02-parallel.md), unit 4: another path beside a part adds current.
- From [Breakers, fuses and staying safe](../03-series-and-parallel/03b-breakers-and-safety.md), unit 4: a fuse holds a thin strip that melts when the current is too high.

You add a second path beside a resistor. Does the total resistance go up or down?

<details><summary>Answer</summary>

Down, because there is more room for current.

</details>

## Start here

A thermometer dropped into a cup of tea tells you how hot the tea is. Now drop the same thermometer, cold from the drawer, into a thimble of tea. Is the reading still the temperature the tea had?

<details><summary>Answer</summary>

No. You already know this one: something cold cools what it touches. The cold thermometer cooled the thimble. The reading is right for the tea as it is now, and wrong for the tea you wanted to know about. A meter does the same thing to a circuit.

</details>

## The common wrong idea

"A meter just looks at the circuit and tells you the number."

It feels right because a good meter usually does give the right number. But a meter can't look. To read anything it has to be connected, and then it is part of the circuit. A little current flows through it. A good measurement is one where that little bit doesn't matter, and you can work out when that is.

## The idea

**A meter set to volts goes across a part and should have a very high resistance. A meter set to amps goes in the loop and should have a very low resistance. Swap them and the meter changes the circuit instead of measuring it.**

### One meter, three jobs

A **multimeter** has a dial and two leads, red and black. The black lead stays in the socket marked COM. The red lead has a socket for volts and ohms, and on many meters a separate socket for amps. **The socket matters as much as the dial:** a red lead left in the amps socket makes the meter a plain wire, whatever the dial says.

Many meters have two V settings. Use the one for batteries: DC, marked with a V and a straight line. The V with a wavy line is for the kind of electricity in wall outlets.

Resistances come in big numbers, so they get short names: 1 kΩ is a thousand ohms and 1 MΩ is a million ohms.

| To measure | Dial | Leads go | The meter is |
|---|---|---|---|
| Voltage | V, red lead in the V socket | **across** the part, one lead on each end | a very large resistance |
| Current | A, red lead in the A socket | **in the loop**: break the loop and put the meter in the gap | a very small resistance |
| Resistance | Ω, red lead in the V socket | across the part, **with the power off** | a tiny battery of its own, and a meter |

### Volts: across

Voltage is a difference between two spots, so the meter needs a lead on each: red on the end nearer the battery's positive end, black on the other. If the screen shows a minus sign, the leads are the other way round, and nothing is harmed. The meter sits beside the part, as a second path. For that path to steal almost no current, the meter's resistance has to be huge. A digital meter's is about 10 million ohms.

Across a 10 thousand ohm resistor, that is a thousand times bigger, and the reading is good to one part in a thousand. Across a 10 million ohm resistor, the meter is as good a path as the resistor itself. Half the current goes through the meter, and the reading comes out far too low.

**Rule of thumb:** trust a voltage reading when the meter's resistance is at least a hundred times the resistance you are measuring across.

### Amps: in the loop

Current is a flow through a spot, so the flow has to pass through the meter. You open the loop and close it again with the meter. To be no obstacle, the meter's resistance has to be tiny: about an ohm or less.

That is what makes the amps setting dangerous. A meter set to amps is nearly a plain wire. Put it across a battery, the way you would to measure volts, and you have joined the battery's two ends with a wire. A huge current flows. In a good meter the fuse inside blows, which is the fuse doing its job. Some cheap meters have no fuse on the amps socket, and then the leads get hot enough to burn.

**Rule of thumb:** before the leads touch anything, check the dial and the red lead's socket. If either says A, the meter goes in the loop and nowhere else. When you finish measuring current, move the red lead back to the V socket.

### Ohms: power off

Set to ohms, the meter pushes a small current of its own through the part and reads the voltage it takes. If the circuit's own battery is still connected, the meter is reading a mixture and the number means nothing. Switch off, and lift one end of the part out of the circuit if other parts are joined to it. Otherwise the meter's current also goes through those parts, and you read them too.

Most meters also have a setting that beeps when the two leads are joined by a good path. It is the fastest way to find a broken wire.

## Play with it

[![The meter bench simulation](../../../sims/meter-bench/preview.png)](../../../sims/meter-bench/index.html)

Open the sim: [The meter bench](../../../sims/meter-bench/index.html)

Try this:
1. Volts, across resistor 2, 10 kΩ. Read the meter. What did you expect two equal resistors to do with 9 volts?
2. Change each resistor to 10 MΩ. What does the meter read now? What was really there before the meter was connected?
3. Tick the old needle meter and go back through the resistor sizes. At which size does it start to mislead?
4. Set the meter to Amps, in the loop. Compare the reading with what was there. Then try 100 Ω.
5. Leave it on Amps and put the leads across the battery. What happens, and why?
6. Set it to Volts, choose 100 Ω, and put it in the loop. What happened to the current in the loop?

**In your notebook:** draw the loop three times, with the meter connected for volts, for amps, and the wrong way for each. Under each, write what the meter would do.

## Worked example

A meter of 10 MΩ measures the voltage across the lower of two 10 MΩ resistors in series on a 9 V battery. What does it read?

1. **Before the meter:** two equal resistors share the voltage equally. 4.5 V across each.
2. **With the meter:** the meter sits beside the lower resistor. Two equal resistances side by side act as half of one: 5 MΩ. Two equal paths let through twice the current.
3. **The share now:** the loop is 10 MΩ and then 5 MΩ, 15 MΩ in all. The lower part has 5 out of 15, a third.
4. **The reading:** a third of 9 V is 3 V.

The meter reads 3 V, correctly. But the 4.5 V you wanted to know about is no longer there.

## Your turn (faded example)

The same meter measures across the lower of two 10 kΩ resistors on the same battery.

1. The meter is ___ times the resistance it is across.
2. So it takes about one part in ___ of the current.
3. The reading will be very close to ___ V.

<details><summary>Answer</summary>

1. 1,000 times.
2. One part in 1,000.
3. 4.5 V. It is good to about a thousandth.

</details>

## Say why

Why must a voltmeter have a very large resistance? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It sits beside the part, as one more path.
- A large resistance takes almost no current, so the circuit it reads hardly changes.

</details>

## Practice

1. You want the current through a bulb. Where does the meter go?

<details><summary>Answer</summary>

In the loop. Break the loop next to the bulb and join the break with the meter, set to amps.

</details>

2. Why must a meter set to amps never be connected across a battery?

<details><summary>Answer</summary>

Set to amps the meter is nearly a plain wire. Across a battery it is a short circuit: a very large current flows and the meter's fuse blows.

</details>

3. A meter of 10 MΩ measures across a 2 MΩ resistor. Is it at least a hundred times bigger?

<details><summary>Answer</summary>

No. It is only 5 times bigger, so the reading will be noticeably low.

</details>

4. Why switch the power off before measuring a resistance?

<details><summary>Answer</summary>

The meter measures resistance with a small current of its own. With the circuit's battery still connected, the reading is a mixture of the two and means nothing.

</details>

## Check yourself

1. Which way does a meter go for volts, and which way for amps?
2. What should a voltmeter's resistance be like, and an ammeter's?
3. How can a correct meter give a misleading reading?

<details><summary>Answer</summary>

1. Volts: across the part. Amps: in the loop.
2. A voltmeter's very high, so it steals almost no current. An ammeter's very low, so it hardly slows the current.
3. Connecting it changes the circuit. The reading is right for the circuit with the meter in it, which may not be the circuit you wanted to know about.

</details>

## Try it outside the lesson

**One thing to do today:** if there is a multimeter at home, set it to volts and measure a fresh AA cell and an old one. A fresh one reads a little over 1.5 V. Then find the amps socket for the red lead, look at it, and leave it empty.

**Stay safe:** use a multimeter only on batteries and low-voltage circuits. Never put the leads into a wall outlet or anything plugged into one. Check the dial and the red lead's socket before the leads touch anything. Never connect a meter across a battery or a power supply while the dial is on amps or the red lead is in the amps socket.

**If a lead or a battery has got hot:** stop, and pull the leads away holding them only by the plastic. This happens to many people learning a meter. Hold a burn under cool running water, and for a burn as big as your palm or larger call 911 or your local emergency number (MedlinePlus, Burns, checked January 1, 2027).

**Worth keeping:** volts across, amps in the loop, ohms with the power off. The meter is part of the circuit.

**Where this is used:** Electricians, car mechanics, and anyone who repairs things reach for a multimeter first. The same idea runs through all measuring: a tire gauge lets out a little air, a thermometer warms or cools what it touches, and a good instrument is one that takes so little that it doesn't matter.

## Where this goes next

- [Ohm's law](./02-ohms-law.md) is how the meter's own resistance changes the numbers.
- [Power: how fast energy is used](./04-power-and-energy.md) uses the volts and amps you can now measure.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
