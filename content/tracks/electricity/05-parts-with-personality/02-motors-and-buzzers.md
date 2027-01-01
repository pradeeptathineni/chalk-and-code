---
id: electricity.parts-with-personality.motors-and-buzzers
title: "Motors and buzzers"
summary: "Connect a small motor and a buzzer within their ratings and predict what reversing them does."
level: 2
tags: [physics, electricity, motors]
track: electricity
unit: parts-with-personality
prerequisites: [electricity.parts-with-personality.leds]
sims: [parts-bench]
sources:
  - { title: "Wikipedia, Brushed DC electric motor", url: "https://en.wikipedia.org/wiki/Brushed_DC_electric_motor", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Buzzer", url: "https://en.wikipedia.org/wiki/Buzzer", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say what reversing the leads does to a motor and to a buzzer
> - read a voltage rating from a label
> - explain why a stuck motor is a problem
> - name the energy each part gives out

## Start here

A fan and a doorbell both run on electricity. Which one makes things move, and which one makes a sound?

<details><summary>Answer</summary>

The fan moves and the doorbell sounds. You already know this one. A motor and a buzzer are the small versions.

</details>

You swap the two wires on a small motor. Then you swap the two wires on a buzzer. Do they react the same way? Say what you expect for each.

## The common wrong idea

"A motor takes a fixed current, like its label says."

It feels right because a label shows one number for current.

A motor's current depends on what it is doing. Spinning freely it takes little. Held still, it takes much more, and it heats up.

## The idea

A **motor** turns electrical energy into movement. Inside, current in coils makes a magnet that pushes against other magnets. See [motors and generators](../../invisible-world/02-magnets-and-electricity/03-motors-and-generators.md).

- More voltage, within its rating: faster.
- Swap the leads: it turns the **other way**.
- Stalled (held still): large current and heat. Disconnect it.

A **buzzer** turns electrical energy into sound. An **active** buzzer has its own circuit that makes the tone, so steady battery voltage is enough. It has a + and a − side. A **passive** buzzer is just a tiny speaker and needs a signal that changes quickly, so on a plain battery it only clicks.

The **rating** is the range the maker designed for, such as "DC 3 V" on a motor or "3–5 V" on a buzzer. DC means direct current, the one-way kind from batteries.

A spinning motor also acts as a small generator and pushes back against the battery, which cuts the current. Held still, or just starting, it has no **back push**, so the current is large.

## Play with it

[![Parts with personality simulation](../../../sims/parts-bench/preview.png)](../../../sims/parts-bench/index.html?mode=motor)

Open the sim: [Parts with personality](../../../sims/parts-bench/index.html?mode=motor)

Try this:
1. Pick **Motor**. Slide from 0 V to 3 V. Does it start straight away?
2. Swap the leads and watch the direction.
3. Pick **Buzzer**. Find the voltages where it beeps. What happens backwards?

**On the table:** tape a small paper flag to a 3 V motor's shaft and connect it to two AA cells. Note the direction. Swap the clips and compare. Then connect the buzzer, red lead to +.

## Worked example

A project has a 3 V motor, a "3–5 V" active buzzer and a choice of two AA cells (3 V) or four (6 V). Which battery?

1. The motor is made for 3 V. 6 V is double its rating and would overheat it.
2. The buzzer works from 3 to 5 V. 6 V is above its range too.
3. Two cells, 3 V, suits both.
4. Connect the motor and the buzzer in parallel: each has its own path straight across the battery. So each gets the full 3 V and each still works if the other is removed.

## Your turn (faded example)

The motor and buzzer are wired in **series** on 3 V instead.

1. Do they each get 3 V? $\square$
2. The two voltages add to $\square$ V.
3. So the buzzer may $\square$.

<details><summary>Answer</summary>

No. They share the 3 V, and how they share it depends on each part. The buzzer may get too little and stay silent or sound strange, and the motor may not start. Parallel is the right choice.

</details>

## Practice

1. A toy car drives backwards. Name a simple fix in the wiring.

<details><summary>Answer</summary>

Swap the two wires on the motor.

</details>

2. A buzzer on 3 V is silent. Give two things to check.

<details><summary>Answer</summary>

Whether it is the right way round, and whether it is active or passive. Also check the battery and every connection.

</details>

3. A motor's wheel is jammed and the motor is warm. What should you do, and why?

<details><summary>Answer</summary>

Disconnect it. A stalled motor draws a large current that makes heat, draining the battery and possibly damaging the motor. Free the wheel before reconnecting.

</details>

4. Transfer. A motor spins on its own when you twirl its shaft by hand, with no battery, and an LED connected to it may flicker. What is going on?

<details><summary>Answer</summary>

Turning a coil near magnets pushes charges round, so the motor is working as a **generator**: movement in, electricity out. A very small hand spin may not reach the LED's voltage, and it lights only for the matching direction.

</details>

## Check yourself

1. What does swapping the leads do to a motor?
2. Which buzzer sounds from a plain battery?
3. When does a motor draw the most current?

<details><summary>Answer</summary>

1. Reverses it.
2. An active one.
3. When it is held still, and in the moment it starts.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing near you with a motor inside and one that beeps.

**Worth keeping:** a motor turns the other way when its leads are swapped, and a stuck motor draws a large current.

## Where this goes next

- [Sensors](./03-sensors.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
