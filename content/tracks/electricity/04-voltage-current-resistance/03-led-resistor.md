---
id: electricity.voltage-current-resistance.led-resistor
title: "Choosing a resistor for an LED"
summary: "Work out a safe series resistor for an LED, round to a real value and read its color bands."
level: 3
tags: [physics, electricity, led, resistance]
track: electricity
unit: voltage-current-resistance
prerequisites: [electricity.voltage-current-resistance.ohms-law]
sims: [ohms-law]
sources:
  - { title: "Wikipedia, LED circuit (series resistor calculation)", url: "https://en.wikipedia.org/wiki/LED_circuit", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Electronic color code", url: "https://en.wikipedia.org/wiki/Electronic_color_code", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - explain why an LED needs a resistor
> - calculate the resistor from the supply, the LED's voltage and a chosen current
> - round to a standard value in the safe direction
> - read the bands on a resistor

## Start here

A garden hose is at full pressure and your plant needs a gentle trickle. Do you open the faucet all the way, or only partway?

<details><summary>Answer</summary>

Only partway. You already know this one: when something is delicate, you hold the flow back. A resistor does that for an LED.

</details>

A red LED wants about 2 V and no more than 20 mA. You have a 9 V battery. What goes wrong if you connect them directly, and where do the other 7 V need to go?

## The common wrong idea

"An LED takes only the current it needs, like a bulb rated for that battery."

It feels right because a matched bulb works straight across its battery.

An LED does not hold itself back. A little above its working voltage, the current shoots up and the LED overheats. Something else in the loop must set the current.

## The idea

While it is lit, an LED keeps roughly a fixed voltage across it, its **forward voltage** $V_f$. It depends mostly on the color:

| LED color | Typical $V_f$ |
|---|---|
| red | about 2.0 V |
| green | about 2.2 V |
| blue or white | about 3.0 V |

Check the data for your own part when you have it. Put a resistor **in series**. The resistor gets what the LED leaves:

$$R = \frac{V_\text{supply} - V_f}{I}$$

Pick a current of about 10 to 15 mA. It is bright enough and safely under 20 mA.

Shops sell set values: 100, 150, 220, 330, 390, 470, 560, 680, 1000 Ω and others. **Round up**, so the current comes out a little less than planned.

An LED is also one-way. Its longer leg is usually **+**. The flat spot on the rim marks the **−** side.

**Color bands.** Start at the end away from the gold band. Two digits, then how many zeros.

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| black | brown | red | orange | yellow | green | blue | violet | gray | white |

So yellow, violet, brown is 4, 7, one zero: 470 Ω. Gold means within 5 in every 100 of that value.

## Play with it

[![Volts, amps and ohms simulation](../../../sims/ohms-law/preview.png)](../../../sims/ohms-law/index.html)

Open the sim: [Volts, amps and ohms](../../../sims/ohms-law/index.html)

Press **Light an LED**.

Try this:
1. Set a 9 V battery and 470 Ω. Note the current. Slide the resistor down until it warns you.
2. Set the resistor to 0. What happens? Restore it, then press **New LED**.
3. Pick **Blue LED** and a 3 V battery. Why is it dark?
4. Find the smallest safe resistor for green on 9 V. Calculate first.

**On the table:** two AA cells, a 220 Ω resistor and a red LED in one loop. If it stays dark, turn the LED round. Expect about $(3 - 2) / 220$, roughly 4.5 mA.

## Worked example

Find a resistor for a red LED ($V_f = 2$ V) on 9 V, aiming for 15 mA.

1. The resistor's share: $9 - 2 = 7$ V.
2. Current in amps: 15 mA is 0.015 A.
3. $R = 7 / 0.015 \approx 467$ Ω.
4. Round up to a real value: 470 Ω.
5. Check the current: $7 / 470 \approx 0.0149$ A, about 14.9 mA. Under 20 mA.
6. Check the heat in the resistor: power is $V \times I = 7 \times 0.0149 \approx 0.10$ W. A common quarter-watt (0.25 W) resistor can take it.

## Your turn (faded example)

A green LED ($V_f = 2.2$ V) on 6 V, aiming for 10 mA.

1. Resistor's share: $\square$ V.
2. $R = \square$ Ω.
3. Next standard value from the list 270, 330, 390, 470: $\square$ Ω.
4. Actual current: $\square$ mA.

<details><summary>Answer</summary>

The share is $6 - 2.2 = 3.8$ V. $R = 3.8 / 0.01 = 380$ Ω. Round up to 390 Ω. The current is $3.8 / 390 \approx 0.0097$ A, about 9.7 mA.

</details>

## Practice

1. What are the bands of a 220 Ω resistor?

<details><summary>Answer</summary>

Red, red, brown: 2, 2 and one zero. Usually followed by gold.

</details>

2. Red LED on 3 V, aiming for 10 mA. Which resistor?

<details><summary>Answer</summary>

$(3 - 2) / 0.01 = 100$ Ω.

</details>

3. Red LED on 6 V with a 1 kΩ resistor. What current flows, and is that a problem?

<details><summary>Answer</summary>

$(6 - 2) / 1000 = 0.004$ A, or 4 mA. It is safe. The LED is just dimmer.

</details>

4. Transfer. Two red LEDs are in series on 9 V, and you aim for 10 mA. Find the resistor. Why would three red LEDs on 6 V not work?

<details><summary>Answer</summary>

Each takes about 2 V, so the resistor has $9 - 4 = 5$ V and $R = 5 / 0.01 = 500$ Ω. Round up to 560 Ω, giving about 8.9 mA. Three red LEDs need about 6 V between them, leaving nothing for the resistor, so the current would be tiny or badly controlled.

</details>

## Check yourself

1. Why does an LED need a resistor?
2. Do you round a calculated resistance up or down?
3. Which leg of an LED is usually +?

<details><summary>Answer</summary>

1. To limit the current, which the LED cannot do for itself.
2. Up, for less current.
3. The longer one.

</details>

## Try it outside the lesson

**One thing to do today:** find one small light on a device near you and say why something in its loop has to limit the current.

**Worth keeping:** an LED cannot limit its own current, so a resistor in series must.

## Where this goes next

- [Unit 5: Parts with personality](../05-parts-with-personality/index.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
