---
id: electricity.voltage-current-resistance.power-and-energy
title: "Power and energy: watts and kilowatt-hours"
summary: "Work out how fast a circuit uses energy, how much it uses over time, and what that costs on a bill."
level: 3
tags: [physics, electricity, power, energy, watts]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.voltage-current-resistance.ohms-law]
sims: [power-meter]
sources:
  - { title: "OpenStax College Physics 2e, 20.4 Electric Power and Energy", url: "https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy", license: "CC-BY-4.0", use: reference }
  - { title: "MedlinePlus, Burns", url: "https://medlineplus.gov/ency/article/000030.htm", license: "reference only", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - work out the power of a circuit from its voltage and current
> - turn power and time into energy, in joules and in kilowatt-hours
> - say what running something costs, and why a kettle costs less than it looks

## Start here

A phone charger and an electric kettle are plugged into the same wall socket. Which one gets hotter?

<details><summary>Answer</summary>

The kettle, and you knew that. Same socket, same voltage, very different heat. So voltage alone can't be the whole story. This lesson finds the missing piece.

</details>

## The common wrong idea

"More resistance means more heat."

It feels right because resistance sounds like rubbing, and rubbing makes heat. But on the same battery, more resistance lets less current through, and less current carries less energy each second. A kettle's heater has a *low* resistance, around 10 ohms. A phone charger takes so little current that it barely warms.

## The idea

**Power is how fast energy is used. In a circuit, power = voltage × current.**

Voltage is how much energy each bit of charge gives up on its way through a part. Current is how much charge passes each second. Multiply them and you get energy each second. That is **power**, and it is measured in **watts** (W). One watt is one joule every second.

> power = voltage × current

A flashlight bulb on 3 V carrying 0.5 A uses 3 × 0.5 = 1.5 W. Every second, 1.5 joules leave the battery and come out of the bulb as light and heat.

### From power to energy

Power is a rate, like speed. Energy is the total, like distance. To get the total, multiply by the time:

> energy = power × time

Run that 1.5 W bulb for 60 seconds and it uses 1.5 × 60 = 90 joules.

A joule is small, so an electricity bill uses a bigger unit. A **kilowatt-hour** (kWh) is the energy used by 1000 watts running for one hour. It is 3,600,000 joules. To find kilowatt-hours, put the power in kilowatts and the time in hours:

> kilowatt-hours = kilowatts × hours

A 1500 W kettle is 1.5 kW. It boils in about 4 minutes, which is 4 ÷ 60 of an hour. That is 1.5 × 4 ÷ 60 = 0.1 kWh. If a kilowatt-hour costs 17 cents, one boil costs under 2 cents. The kettle is powerful, but it is only on for a short time.

### What voltage does to power

Raise the voltage across a resistor and two things go up together: each charge gives up more energy, and Ohm's law says more charge flows. So twice the voltage gives *four* times the power. That is why a part made for 6 V burns out quickly on 12 V.

## Play with it

[![Power meter simulation](../../../sims/power-meter/preview.png)](../../../sims/power-meter/index.html)

Open the sim: [Power meter](../../../sims/power-meter/index.html)

Try this:
1. Start at 6 V and 12 Ω. Check the power yourself: voltage × current.
2. Raise the resistance to 24 Ω. Before you look: does the heater give off more heat, or less?
3. Go back to 12 Ω and double the battery to 12 V. How many times bigger is the power?
4. Find two different settings that both give 3 W.
5. Set the heater as strong as it goes and leave it on for 24 hours. What does that cost? Now look up the ladder: how many times more powerful is a kettle?
6. Look down the ladder to the radio with no battery. How many marks below your heater is it? Each mark is ten times.

## Worked example

A small heater runs on a 12 V battery and carries 2 A. How much power does it use, and how much energy in 5 minutes?

1. **What do we know?** Voltage 12 V, current 2 A, time 5 minutes.
2. **Power:** voltage × current = 12 × 2 = 24 W.
3. **Time in seconds:** 5 × 60 = 300 s.
4. **Energy:** power × time = 24 × 300 = 7200 joules.

## Your turn (faded example)

A lamp on a 6 V battery carries 0.5 A. It is left on for 2 minutes.

1. power = ___ × ___ = ___ W.
2. time = ___ seconds.
3. energy = ___ × ___ = ___ joules.

<details><summary>Answer</summary>

1. 6 × 0.5 = 3 W.
2. 120 seconds.
3. 3 × 120 = 360 joules.

</details>

## Practice

1. A motor runs on 9 V and carries 2 A. What is its power?

<details><summary>Answer</summary>

18 W. Power = voltage × current = 9 × 2.

</details>

2. A 10 W bulb is on for 30 seconds. How much energy does it use?

<details><summary>Answer</summary>

300 joules. Energy = power × time = 10 × 30.

</details>

3. A 2000 W heater runs for 3 hours. How many kilowatt-hours is that, and what does it cost at 17 cents each?

<details><summary>Answer</summary>

6 kWh, which costs 102 cents, a little over a dollar. The heater is 2 kW, and 2 × 3 = 6. Then 6 × 17 = 102.

</details>

4. A 12 Ω heater is moved from a 6 V battery to a 12 V battery. What happens to its power?

<details><summary>Answer</summary>

It becomes four times as large: 3 W on 6 V, 12 W on 12 V. Twice the voltage also drives twice the current, and power is the two multiplied.

</details>

## Check yourself

1. What does power measure, and in what unit?
2. How do you get from power to energy?
3. What is a kilowatt-hour a measure of: power or energy?

<details><summary>Answer</summary>

1. How fast energy is used, in watts. One watt is one joule each second.
2. Multiply by the time it runs.
3. Energy. It is one kilowatt kept up for one hour.

</details>

## Try it outside the lesson

**One thing to do today:** find the label on a phone charger, a lamp, or a kettle, and read its watts. If it gives only volts and amps, multiply them.

**Stay safe:** the wall-socket numbers in this lesson are for working out on paper. Build only with batteries. A resistor using more than about a quarter of a watt gets hot enough to burn, so if a part feels warm, disconnect it.

**If you have already been burned:** hold the burn under cool running water. It happens to many people who build circuits. For a burn as big as your palm or larger, call 911 or your local emergency number (MedlinePlus, Burns, checked January 1, 2027).

**Worth keeping:** power = voltage × current, and energy = power × time.

**Where this is used:** Every plug-in device has a label with its watts on it. An electricity meter counts kilowatt-hours, and the bill is that count times a price. Phone batteries are sized by the energy they hold. And at the end of this course you will build a radio with no battery at all: it runs on the few billionths of a watt that its wire catches from a passing radio wave, which is why it can only whisper into an earpiece.

## Where this goes next

- [Ohm's law](./02-ohms-law.md) gives the current when you know the voltage and the resistance.
- [Capacitors: holding charge apart](../08-fields-and-voltage/04-capacitors.md) store energy instead of turning it to heat.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
