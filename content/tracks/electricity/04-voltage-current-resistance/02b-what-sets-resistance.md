---
id: electricity.voltage-current-resistance.what-sets-resistance
title: "What sets a wire's resistance"
summary: "Find how a wire's length, thickness and material decide how many ohms it has."
level: 2
tags: [physics, electricity, resistance, materials]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.voltage-current-resistance.ohms-law]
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
> - say how resistance changes with a wire's length and thickness
> - compare wires made of different materials
> - work out a wire's resistance from a table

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

**A wire's resistance grows with its length, shrinks with its thickness, and depends on what it is made of.**

Thickness is measured as the **cross-section area**: the area of the round face you would see if you cut the wire straight across, in square millimeters (mm²).

- Twice the length gives twice the resistance.
- Twice the area gives half the resistance.

The material has its own number, the **resistivity**. Here it is the resistance, in ohms, of a piece 1 m long and 1 mm² across, at room temperature.

| Material | Ohms for 1 m, 1 mm² across |
|---|---|
| Copper | 0.017 |
| Aluminum | 0.027 |
| Iron | 0.097 |
| Nichrome | 1.0 |

$$R = \frac{\text{resistivity} \times \text{length}}{\text{area}}$$

These are rounded. Copper is used for house and cord wiring because it resists little. Nichrome is a mix of metals used for heating wires, because it resists a lot more.

**Why cords matter.** A current through any resistance makes heat. A cord whose wires are too thin for what is plugged into it can overheat and start a fire. Check the cord's rating on its tag, and unplug a cord that feels hot and tell whoever looks after the building, or an adult at home ([CPSC](https://www.cpsc.gov/s3fs-public/5032.pdf), checked January 1, 2027).

Plug a space heater straight into a wall outlet, never into an extension cord or power strip ([CPSC](https://www.cpsc.gov/Newsroom/News-Releases/2026/Keep-Warm-and-Safe-This-Winter-Tips-for-Using-Generators-Furnaces-and-Space-Heaters), checked January 1, 2027). If one is plugged into a cord now, turn it off and move its plug to the wall. This happens in many homes. If a cord is smoking or on fire, get out and call 911 or your local emergency number from outside.

In an old filament bulb, the same current goes through the cord and the thin wire inside the bulb. That thin wire has far more ohms, so it is where most of the heat appears.

## Play with it

[![Wire resistance simulation](../../../sims/wire-resistance/preview.png)](../../../sims/wire-resistance/index.html)

Open the sim: [Wire resistance](../../../sims/wire-resistance/index.html)

The meter here reads a loose wire with nothing else connected. Don't try this with a real wire and a battery: a bare wire across a battery is a short circuit and gets hot.

Try this:
1. Leave **Copper**, **Length** 5 m and **Cross-section area** 0.5 mm². Press **Write this down**.
2. Predict the resistance at 10 m, then move the slider. Write it down.
3. Put the length back to 5 m. Predict the resistance at 1.0 mm², then try it.
4. Now set the length to 20 m and the area to 2.0 mm². Compare with your first row. Why do the two match?
5. Go back to 5 m and 0.5 mm², and press **Nichrome**. How many times the copper resistance is it?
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

1. What happens to resistance when the length doubles?
2. What happens when the cross-section area doubles?
3. Name one thing besides size that decides resistance.

<details><summary>Answer</summary>

1. It doubles.
2. It halves.
3. The material.

</details>

## Try it outside the lesson

**One thing to do today:** look at two cords at home, such as a phone charger's and a heater's or kettle's, unplugged, without opening or cutting either. Which is thicker, and why might that be?

**Worth keeping:** longer means more ohms, thicker means fewer.

## Where this goes next

- [Choosing a resistor for an LED](./03-led-resistor.md)
- [Power down a long line](../../invisible-world/02-magnets-and-electricity/11-transformers.md), where a long wire's resistance costs energy

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
