---
id: electricity.voltage-current-resistance.what-sets-resistance
title: "What sets a wire's resistance"
summary: "Find how a wire's length, thickness and material decide how many ohms it has."
level: 2
tags: [physics, electricity, resistance, materials]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.voltage-current-resistance.ohms-law, electricity.series-and-parallel.parallel, electricity.what-is-electricity.free-electrons]
sims: [wire-resistance]
sources:
  - { title: "OpenStax College Physics 2e, 20.3 Resistance and Resistivity", url: "https://openstax.org/books/college-physics-2e/pages/20-3-resistance-and-resistivity", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "U.S. Consumer Product Safety Commission, Household Extension Cords Can Cause Fires (checked January 1, 2027)", url: "https://www.cpsc.gov/s3fs-public/5032.pdf", license: "public domain (US government work)", use: reference }
  - { title: "U.S. Consumer Product Safety Commission, Keep Warm and Safe This Winter (checked January 1, 2027)", url: "https://www.cpsc.gov/Newsroom/News-Releases/2026/Keep-Warm-and-Safe-This-Winter-Tips-for-Using-Generators-Furnaces-and-Space-Heaters", license: "public domain (US government work)", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - explain why a longer wire has more resistance and a thicker one has less
> - say why one metal resists more than another
> - work out a wire's resistance from a table

## From earlier lessons

- From [What is already in the wire](../01-what-is-electricity/01b-free-electrons.md), unit 2: in a metal, each atom lets go of one or more electrons, and these free electrons wander through a fixed frame of atoms.
- From [Ohm's law](./02-ohms-law.md), unit 5: voltage = current × resistance, and in a series circuit the resistances add.
- From [Bulbs in parallel](../03-series-and-parallel/02-parallel.md), unit 4: each branch gets the same voltage, and the battery supplies the sum of the currents.

Before you go on: a 2 Ω resistor is joined end to end with another 2 Ω resistor. What is the resistance of the pair?

<details><summary>Answer</summary>

4 Ω. In series, resistances add. You are about to use this on a plain piece of wire. If that was new, open the second lesson above, then come back.

</details>

## Start here

First, one from daily life. You drink through a straw. Which is harder to suck water through: a short wide straw, or a very long narrow one?

<details><summary>Answer</summary>

The long narrow one. You already know this one. A wire is not a straw, but length and width matter to it too.

</details>

A lamp's cord and the thin wire that glows inside an old bulb both carry current. Why does one stay cool while the other gets white hot?

## The common wrong idea

"A thicker wire has more resistance, because there is more of it in the way."

It feels right because more stuff sounds like more to get through.

A thicker wire gives the charges more room side by side, so it has **less** resistance. It is like opening more checkout lanes.

## The idea

**A wire's resistance grows with its length, shrinks with its thickness, and depends on what it is made of.** You can work out the first two from what you already know.

### Length: pieces in a row

Take a wire 1 m long with a resistance of 2 Ω. Join another just like it to the end. Before you read on: what is the resistance of the 2 m wire?

Every charge has to get through the first meter and then the second. That is two resistors in series, and resistances in series add: 2 + 2 = 4 Ω. **Twice the length gives twice the resistance.**

### Thickness: paths side by side

Now lay the second wire beside the first and join them at both ends. What happens to the resistance?

This time they are in parallel. Each wire gets the full voltage and carries its own current, so twice the current flows. The same voltage with twice the current means half the resistance: 1 Ω. Press the two wires together and you have one thicker wire.

Thickness is measured as the **cross-section area**: the area of the round face you would see if you cut the wire straight across, in square millimeters (mm²). **Twice the area gives half the resistance.**

### Material: how often electrons get knocked off course

Free electrons don't glide through a metal. They keep bouncing off course, and each time they pass some energy to the atoms. That is what holds the current back, and it is why a wire warms up.

Copper's atoms sit in neat rows, and its electrons get a long way between bounces. Nichrome is a mix of metals, so its atoms don't match their neighbors. Its electrons are knocked off course far more often, and it resists about 60 times as much.

Each material has its own number, the **resistivity**. Here it is the resistance, in ohms, of a piece 1 m long and 1 mm² across, at room temperature. The numbers are rounded.

| Material | Ohms for 1 m, 1 mm² across |
|---|---|
| Copper | 0.017 |
| Aluminum | 0.027 |
| Iron | 0.097 |
| Nichrome | 1.0 |

Multiply by the length, because the meters are in series. Divide by the area, because the paths are in parallel:

$$R = \frac{\text{resistivity} \times \text{length}}{\text{area}}$$

### Why the filament glows and the cord stays cool

In an old filament bulb, the same current goes through the cord and then through the thin wire inside the bulb. That thin wire has far more ohms. By Ohm's law, the same current through more ohms takes more voltage, so the charges give up far more of their energy there than in the cord. It comes out as heat. [Power: how fast energy is used](./04-power-and-energy.md) puts numbers on it.

**Why cords matter.** A current through any resistance makes heat. A cord whose wires are too thin for what is plugged into it can overheat and start a fire. Check the cord's rating on its tag, and unplug a cord that feels hot and tell whoever looks after the building, or an adult at home ([CPSC](https://www.cpsc.gov/s3fs-public/5032.pdf), checked January 1, 2027).

Plug a space heater straight into a wall outlet, never into an extension cord or power strip ([CPSC](https://www.cpsc.gov/Newsroom/News-Releases/2026/Keep-Warm-and-Safe-This-Winter-Tips-for-Using-Generators-Furnaces-and-Space-Heaters), checked January 1, 2027). If one is plugged into a cord now, turn it off and move its plug to the wall. This happens in many homes. If a cord is smoking or on fire, get out and call 911 or your local emergency number from outside.

## Play with it

[![Wire resistance simulation](../../../sims/wire-resistance/preview.png)](../../../sims/wire-resistance/index.html)

Open the sim: [Wire resistance](../../../sims/wire-resistance/index.html)

The meter here reads a loose wire with nothing else connected. Don't try this with a real wire and a battery: a bare wire across a battery is a short circuit and gets hot.

Try this:
1. Leave **Copper**, **Length** 5 m and **Cross-section area** 0.5 mm². Press **Write this down**.
2. Going to 10 m puts a second 5 m piece in series. Predict the resistance, then move the slider. Write it down.
3. Put the length back to 5 m. Going to 1.0 mm² puts a second wire in parallel. Predict the resistance, then try it.
4. Now picture 20 m with an area of 2.0 mm². How many pieces in a row is that, and how many side by side? Predict, then set it and compare with your first row.
5. Go back to 5 m and 0.5 mm², and press **Nichrome**. How many times the copper resistance is it? What are its electrons doing differently?
6. Find a nichrome wire of 50 Ω. Write down the length and area, then look for a second pair that works.

## Worked example

What is the resistance of 30 m of aluminum wire with a cross-section area of 1.5 mm²?

1. From the table, 1 m of aluminum, 1 mm² across, has 0.027 Ω.
2. 30 m has 30 times as much: $0.027 \times 30 = 0.81$ Ω.
3. The area is 1.5 times bigger, so divide: $0.81 \div 1.5 = 0.54$ Ω.

## Your turn (faded example)

An iron wire is 4 m long and 2 mm² across.

1. At 1 mm² it would be: $0.097 \times \square = \square$ Ω
2. At 2 mm²: $\square \div 2 = \square$ Ω

<details><summary>Answer</summary>

$0.097 \times 4 = 0.388$ Ω, then $0.388 \div 2 = 0.194$ Ω.

</details>

## Say why

A heater has a copper cord and a nichrome coil, and the same current goes through both. Why does the coil glow while the cord stays cool? Use the words *electrons*, *resistance*, and *voltage*.

<details><summary>Compare with a model answer</summary>

- Nichrome's mismatched atoms knock its free electrons off course far more often, and the coil's wire is long and thin, so the coil has much more resistance than the cord.
- The current is the same in both. By Ohm's law, more resistance takes more of the voltage.
- So the charges give up most of their energy in the coil, as heat, and very little in the cord.

</details>

## Practice

1. A wire has 6 Ω. What does a wire of the same material and thickness, three times as long, have?

<details><summary>Answer</summary>

18 Ω.

</details>

2. A wire has 8 Ω. What does a wire of the same material and length, with four times the area, have?

<details><summary>Answer</summary>

2 Ω.

</details>

3. Two wires have the same size. One is copper, one is nichrome. Which would you choose for a heating element, and why?

<details><summary>Answer</summary>

Nichrome. Its higher resistance suits a wire that is meant to give off heat, while copper is better for carrying current to it with little loss.

</details>

4. Why is a long thin extension cord a poor choice for a heater?

<details><summary>Answer</summary>

A heater draws a large current, and in a thin cord that current makes a lot of heat, more of it the longer the cord. A space heater belongs in a wall outlet, not on any extension cord.

</details>

## Check yourself

1. Why does doubling the length double the resistance?
2. Why does doubling the cross-section area halve it?
3. Name one thing besides size that decides resistance, and say how.

<details><summary>Answer</summary>

1. The second half is in series with the first, and resistances in series add.
2. It is like a second wire in parallel: the same voltage drives twice the current.
3. The material. It sets how often the free electrons are knocked off course.

</details>

## Try it outside the lesson

**One thing to do today:** look at two cords at home, such as a phone charger's and a heater's or kettle's, unplugged, without opening or cutting either. Which is thicker, and why might that be?

**Worth keeping:** longer means more ohms, thicker means fewer.

## Where this goes next

- [Choosing a resistor for an LED](./03-led-resistor.md)
- [Power down a long line](../../invisible-world/02-magnets-and-electricity/11-transformers.md), where a long wire's resistance costs energy

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
