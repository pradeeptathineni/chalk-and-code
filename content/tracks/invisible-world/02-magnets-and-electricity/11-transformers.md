---
id: invisible-world.magnets-and-electricity.transformers
title: "Transformers: how power crosses a country"
summary: "Two coils on an iron core trade voltage for current. See why that needs alternating current, and why power lines run at hundreds of thousands of volts."
level: 3
tags: [physics, electromagnetism, transformer, alternating-current, power-grid, energy]
track: invisible-world
unit: magnets-and-electricity
prerequisites: [invisible-world.magnets-and-electricity.alternating-current, invisible-world.magnets-and-electricity.faradays-law, electricity.voltage-current-resistance.power-and-energy, electricity.voltage-current-resistance.ohms-law]
sims: [power-line]
sources:
  - { title: "OpenStax College Physics 2e, 23.7 Transformers", url: "https://openstax.org/books/college-physics-2e/pages/23-7-transformers", license: "CC-BY-4.0", use: reference }
audience: ["grades 8–12"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - work out the voltage a transformer gives from its turns
> - explain why a transformer needs alternating current
> - show why sending power at high voltage wastes far less of it

## From earlier lessons

- From [Alternating current: back and forth](./06-alternating-current.md), unit 7: AC swings both ways.
- From [Faraday's law: a changing field makes a voltage](./05-faradays-law.md), unit 7: only a changing field makes a voltage, in proportion to the turns.
- From [Power: how fast energy is used](../../electricity/04-voltage-current-resistance/04-power-and-energy.md), unit 5: power = voltage × current.
- From [Ohm's law](../../electricity/04-voltage-current-resistance/02-ohms-law.md), unit 5: voltage = current × resistance, so a current through a wire drops voltage along it.

At 100 V and 2 A, what is the power?

<details><summary>Answer</summary>

200 W.

</details>

## Start here

First, one from daily life. You pay for something that costs ten dollars with ten one-dollar bills instead of one ten. Have you paid more, less, or the same?

<details><summary>Answer</summary>

The same. You already know this one: one amount can be split up in different ways. A transformer does that with voltage and current.

</details>

The outlets in your home give 120 volts. The lines on the tall towers outside town often carry hundreds of thousands of volts, enough to jump through the air to anything that comes near. The power company goes to great trouble to raise the voltage that high, and then to bring it all the way down again before it reaches you. Why not just send it at 120 volts?

## The common wrong idea

"A transformer that raises the voltage is making more power. More volts, more energy."

It feels right because higher voltage sounds like more of something. But a transformer has nothing in it that could add energy: it is two coils of wire and a lump of iron. What goes in is what comes out. When the voltage goes up, the current comes down by the same amount.

## The idea

**A transformer trades voltage for current, in the ratio of the turns on its two coils. Sending power at high voltage needs little current, and little current wastes little heat in the wire.**

### Two coils and a core

Wind two separate coils on one ring of iron. Connect the first coil to an alternating supply.

1. The current in the first coil keeps changing, so the magnetic field in the iron keeps changing.
2. The iron carries that changing field through the second coil.
3. A changing field through a coil makes a voltage in it. That is Faraday's law.

No wire joins the two coils. The energy crosses through the field in the iron.

### The turns rule

The changing field makes the same voltage in every single turn it passes through, on either coil. So the voltages are in the same ratio as the turns:

> voltage out ÷ voltage in = turns out ÷ turns in

Ten times the turns on the second coil gives ten times the voltage: a **step-up** transformer. A tenth of the turns gives a tenth of the voltage: a **step-down** transformer.

### Only with changing current

Connect the first coil to a battery instead. The current is steady, so the field in the iron is steady, and a steady field makes no voltage in the second coil. Nothing comes out. This is the reason the world's power is alternating current: only alternating current can be transformed this simply. (A few very long lines today do carry steady current at high voltage, but it takes costly electronics at each end to do what a transformer does with two coils.)

### Power in, power out

Power is voltage times current. A good transformer wastes almost nothing, so:

> voltage in × current in = voltage out × current out

Step the voltage up 10 times and the current comes down to a tenth. Nothing has been gained. It has been traded.

### Why power lines use high voltage

A long wire has resistance, and a current in it makes heat. The power wasted is

> current × current × resistance

Now send the same power two ways. At 10 times the voltage it needs only a tenth of the current. A tenth of the current, multiplied by itself, is a **hundredth** of the wasted heat.

So the power company steps the voltage up to hundreds of thousands of volts for the long trip, where almost nothing is lost. Near your home it steps it down again, in stages, to a voltage that is safe to have in a wall. The last step is the gray can on a pole in your street, or a green box on the ground.

## Play with it

[![Power down a long line simulation](../../../sims/power-line/preview.png)](../../../sims/power-line/index.html)

Open the sim: [Power down a long line](../../../sims/power-line/index.html)

Try this:
1. Start with 100 turns on both sides, so the transformers change nothing. How much of the power is lost? What voltage reaches the town?
2. Set the line side to 200 turns. The voltage on the line has doubled. What happened to the current, and to the loss?
3. Set it to 1,000 turns. By how many times has the loss shrunk since step 1?
4. Make the line 300 km long, then send 2 MW. Find the fewest turns that keep the loss under 1%.
5. Tick **steady current**. What reaches the town, and why?

**In your notebook:** make a table with the line-side turns at 100, 200, 400, 800, and 1,600, and the power lost at each. Each time the turns double, what happens to the loss?

## Worked example

A power station sends 2 MW (2,000,000 watts) down a line whose resistance is 5 ohms. How much is wasted at 20,000 volts? And at 200,000 volts?

1. **Current at 20,000 V:** power ÷ voltage = 2,000,000 ÷ 20,000 = 100 A.
2. **Wasted:** current × current × resistance = 100 × 100 × 5 = 50,000 W. That is 50 kW, or 2.5% of what was sent.
3. **Current at 200,000 V:** 2,000,000 ÷ 200,000 = 10 A.
4. **Wasted:** 10 × 10 × 5 = 500 W. A hundred times less.

## Your turn (faded example)

A toy train's transformer has 600 turns on the coil joined to the 120 V outlet, and 60 turns on the coil joined to the track.

1. The turns ratio, out to in, is 60 ÷ 600 = ___.
2. So the track gets 120 × ___ = ___ V.
3. If the track draws 2 A, the outlet supplies about ___ A.

<details><summary>Answer</summary>

1. A tenth.
2. 120 × 0.1 = 12 V.
3. 0.2 A. The voltage went down 10 times, so the current on the outlet's side is 10 times smaller: 12 × 2 = 24 W on both sides.

</details>

## Say why

Why is power sent across a country at high voltage? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- For the same power, higher voltage means less current.
- Less current means much less heat wasted in the line.

</details>

## Practice

1. A transformer has 200 turns on its first coil and 800 on its second. The first coil is on 30 V of alternating supply. What voltage does the second coil give?

<details><summary>Answer</summary>

Four times the turns, four times the voltage: 120 V.

</details>

2. A transformer's first coil is joined to a 12 V car battery. What voltage does the second coil give?

<details><summary>Answer</summary>

None. A battery gives steady current, the field in the iron doesn't change, and no voltage is made.

</details>

3. A transformer steps 240 V up to 2,400 V. The first coil carries 5 A. What current does the second coil carry?

<details><summary>Answer</summary>

0.5 A. The voltage went up 10 times, so the current comes down 10 times.

</details>

4. The voltage on a power line is raised 20 times, for the same power. By how much does the wasted heat fall?

<details><summary>Answer</summary>

400 times. The current falls 20 times, and the heat goes as the current multiplied by itself: 20 × 20.

</details>

## Check yourself

1. What sets the ratio of a transformer's two voltages?
2. Why does a transformer not work on steady current?
3. Why is power sent at very high voltage?

<details><summary>Answer</summary>

1. The ratio of the turns on its two coils.
2. A steady current makes a steady field, and only a changing field makes a voltage in the second coil.
3. The same power at higher voltage needs less current, and the heat wasted in the line goes as the current multiplied by itself.

</details>

## Try it outside the lesson

**Where this is used:** Every phone charger and laptop supply has a small transformer inside, bringing the outlet's voltage down to a few volts. A welder's transformer also steps the voltage down, to get hundreds of amps. In the 1880s the first power companies used steady current and had to build a power station every mile or two, because they had no way to raise the voltage for the trip. Transformers ended that: one station at a waterfall could light a city far away.

**Stay safe:** stay well away from substations, pole transformers, and any power line on the ground, even if it looks dead. A fallen line can make the ground around it deadly: stay at least 35 feet (about 11 meters) away, and call the emergency number or get an adult to ([ESFI on downed power lines](https://www.esfi.org/downed-power-lines/), checked January 1, 2027). Never open a charger or a power supply.

**One thing to do today:** read the small print on a phone charger. It lists an input, such as 100 to 240 V, and an output, such as 5 V. Then look for the gray can or green box nearest your home that does the same job for the whole street.

**Worth keeping:** turns set the voltage. Voltage up, current down, power the same. High voltage on the line means a small current and little waste.

## Where this goes next

- [Inductors: coils that resist a change](./07-inductors.md) looks at what one coil does to its own changing current.
- [Alternating current: back and forth](./06-alternating-current.md) is the kind of current a transformer needs.
- [Faraday's law: a changing field makes a voltage](./05-faradays-law.md) is what happens in the second coil.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
