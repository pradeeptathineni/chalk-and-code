---
id: electricity.parts-with-personality.motors-and-buzzers
title: "Motors"
summary: "See why a spinning motor holds back its own current, and work out what it draws when it starts, runs, and sticks."
level: 2
tags: [physics, electricity, motors]
track: electricity
unit: parts-with-personality
prerequisites: [invisible-world.magnets-and-electricity.the-push-on-a-wire, invisible-world.magnets-and-electricity.faradays-law, electricity.voltage-current-resistance.ohms-law]
sims: [parts-bench]
sources:
  - { title: "Wikipedia, Brushed DC electric motor", url: "https://en.wikipedia.org/wiki/Brushed_DC_electric_motor", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - say what reversing the leads does to a motor, and why
> - work out a motor's current when it spins and when it is stuck
> - explain why a stuck motor is a problem

## From earlier lessons

- From [Ohm's law](../04-voltage-current-resistance/02-ohms-law.md), unit 5: voltage = current × resistance, so current = voltage ÷ resistance.
- From [The push on a wire: how a motor turns](../../invisible-world/02-magnets-and-electricity/04-the-push-on-a-wire.md), unit 7: a magnet pushes a wire that carries current. Turn the current around and the push turns around.
- From [Faraday's law: a changing field makes a voltage](../../invisible-world/02-magnets-and-electricity/05-faradays-law.md), unit 7: a voltage appears across a coil while the field passing through it is changing, and a faster change makes a bigger voltage.

Before you go on: a coil of wire has a resistance of 5 Ω. It is joined to a 3 V battery. What current flows?

<details><summary>Answer</summary>

0.6 A, which is 600 mA: 3 ÷ 5. Remember this number, because you will meet it again. If that was new, open the first lesson above, then come back.

</details>

## Start here

You push a bike up a steep hill until it almost stops. Are you working harder or less hard than on flat ground?

<details><summary>Answer</summary>

Harder. You already know this one: something that is held back takes more effort to drive. A motor does too.

</details>

You swap the two wires on a small motor. What do you expect it to do?

## The common wrong idea

"A motor takes a fixed current, like its label says."

It feels right because a label shows one number for current.

A motor's current depends on what it is doing. Spinning freely it takes little. Held still, it takes much more, and it heats up.

## The idea

**A spinning motor makes a voltage of its own, against the battery. Only what is left drives the current. Hold the motor still and nothing holds the current back but the coil.**

### Direction

Inside is a coil between magnets, and the magnets push on its current. Swap the two leads and the current runs the other way through the coil. So every push turns around, and the motor turns the **other way**.

### It is also a generator

Here are two things you know. A motor is a coil spinning in a magnet's field. And a coil whose field keeps changing makes a voltage. Put them together: what must a spinning motor do, besides turn?

<details><summary>Answer</summary>

Make a voltage. To the coil, it doesn't matter whether a battery or your fingers turn it. Twirl a motor's shaft by hand with no battery, and it is a generator.

</details>

That voltage points against the battery. We'll call it the **back voltage**. (It couldn't help the battery: then spinning would bring more current, and more spin, and more current, energy from nowhere.) The faster the motor spins, the bigger it gets.

### How much current

Ohm's law still sets the current in the coil. It just has less voltage to work with:

> current = (battery voltage − back voltage) ÷ coil resistance

Take a 3 V motor with a 5 Ω coil:

| The motor is | Back voltage | Left for the coil | Current |
|---|---|---|---|
| spinning freely | 2.25 V | 0.75 V | 150 mA |
| slowed by a load | 1.5 V | 1.5 V | 300 mA |
| held still | 0 V | 3 V | 600 mA |

A motor at work slows a little. Its back voltage drops, more current flows, and the push gets harder. The motor asks for what the job needs, with nobody adjusting it.

Held still, it is **stalled**. There is no spin, so no back voltage, and the whole 3 V drives current through 5 Ω. None of that energy becomes movement. It all becomes heat in the coil. So disconnect a stuck motor.

The **rating** is what the maker designed for, such as "DC 3 V". DC means direct current, the one-way kind from batteries. Within the rating, more voltage makes the motor spin faster, until its back voltage has nearly caught up again.

## Play with it

[![Parts with personality simulation](../../../sims/parts-bench/preview.png)](../../../sims/parts-bench/index.html)

Open the sim: [Parts with personality](../../../sims/parts-bench/index.html)

This motor has the 5 Ω coil from the table.

Try this:
1. Press **Everything**. Pick **Motor**, and set 3 V. Read the current and the back voltage. Check them with the rule.
2. You are about to hold the shaft. Will the current rise, fall, or stay the same? Work out the number, then tick the box named "Hold the shaft".
3. Let go, and set 2 V. Predict the current with the shaft held, then check.
4. Swap the leads. What turns around, and why?
5. Raise the voltage above 4.5 V. What does the sim warn you about?

**On the table:** tape a small paper flag to a 3 V motor's shaft and connect it to two AA cells. Note the direction. Swap the clips and compare. Keep hair and loose clothes away from the shaft.

## Worked example

A toy car's motor has a 4 Ω coil and runs on 6 V. Rolling along, its back voltage is 5 V. What current does it draw then, and what does it draw in the instant it is switched on?

1. Rolling, the voltage left for the coil is 6 − 5 = 1 V.
2. Current is 1 ÷ 4 = 0.25 A, or 250 mA.
3. At the instant it is switched on, it isn't spinning yet, so the back voltage is 0. All 6 V is left for the coil.
4. Current is 6 ÷ 4 = 1.5 A. That is six times as much, for a moment, until it gets up to speed.

## Your turn (faded example)

A 3 V motor has a 2.5 Ω coil. Spinning with a light load, its back voltage is 2 V.

1. Voltage left for the coil: $\square$ V.
2. Current while spinning: $\square$ A.
3. Its wheel jams. The back voltage is now $\square$ V and the current is $\square$ A.
4. So you $\square$.

<details><summary>Answer</summary>

1 V is left, so 1 ÷ 2.5 = 0.4 A. Jammed, the back voltage is 0 and the current is 3 ÷ 2.5 = 1.2 A, three times as much. Disconnect it, then free the wheel.

</details>

## Say why

The lights in some homes dim for a moment when a big motor, such as the one in a fridge or a pump, switches on. Then they come back. Why only for a moment?

<details><summary>Compare with a model answer</summary>

- At the instant it starts, the motor isn't spinning, so it makes no back voltage.
- All of the supply's voltage drives current through the coil's small resistance, so the current is large. The house wires have some resistance too, and that large current uses up a little of the voltage on the way.
- As the motor speeds up, its back voltage grows, the current falls, and the lights recover.

</details>

## Practice

1. A toy car drives backwards. Name a simple fix in the wiring.

<details><summary>Answer</summary>

Swap the two wires on the motor.

</details>

2. A motor's wheel is jammed and the motor is warm. What should you do, and why?

<details><summary>Answer</summary>

Disconnect it. A stalled motor draws a large current that makes heat, draining the battery and possibly damaging the motor. Free the wheel before reconnecting.

</details>

3. A 3 V motor is run from one AA cell (1.5 V). What do you expect?

<details><summary>Answer</summary>

It turns slowly, or not at all.

</details>

4. Transfer. A motor spins when you twirl its shaft by hand, with no battery, and an LED connected to it may flicker. What is going on?

<details><summary>Answer</summary>

Turning a coil near magnets pushes charges round, so the motor is working as a **generator**: movement in, electricity out. A very small hand spin may not reach the LED's voltage, and it lights only for the matching direction.

</details>

## Check yourself

1. Why does swapping the leads reverse a motor?
2. When does a motor draw the most current, and why?
3. What does a rating of "DC 3 V" tell you?

<details><summary>Answer</summary>

1. The current in the coil runs the other way, so the magnets push it the other way.
2. When it is held still, and in the moment it starts. With no spin there is no back voltage, so all of the battery's voltage drives the current.
3. It is made to run from about 3 volts of one-way supply.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing near you with a motor inside, and say what the motor moves. Leave it closed.

**Worth keeping:** a motor turns the other way when its leads are swapped, and a stuck motor draws a large current.

## Where this goes next

- [Buzzers](./02b-buzzers.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
