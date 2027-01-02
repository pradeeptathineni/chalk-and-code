---
id: electricity.parts-with-personality.buzzers
title: "Buzzers"
summary: "Find out why a speaker only clicks on a battery, what an active buzzer adds, and how to join one with a motor."
level: 2
tags: [physics, electricity, buzzers]
track: electricity
unit: parts-with-personality
prerequisites: [invisible-world.magnets-and-electricity.motors-and-generators, electricity.parts-with-personality.leds, electricity.series-and-parallel.parallel, electricity.series-and-parallel.series]
sims: [parts-bench]
sources:
  - { title: "Wikipedia, Buzzer", url: "https://en.wikipedia.org/wiki/Buzzer", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 18
---

> **After this lesson you can:**
> - explain why one kind of buzzer sounds from a plain battery and another only clicks
> - say why an active buzzer works one way round only
> - explain why a motor and a buzzer are joined in parallel

## From earlier lessons

- From [Motors, speakers and generators: magnets that move, and moves that make electricity](../../invisible-world/02-magnets-and-electricity/03-motors-and-generators.md), unit 7: a speaker's coil is pushed one way, then the other, as its current reverses. A steady current holds the cone still, and it is silent.
- From [LEDs: one way, and not too much](./01-leds.md), unit 8: an LED is a diode, and a diode lets current through one way only.
- From [Bulbs in series](../03-series-and-parallel/01-series.md), unit 4: parts in series share the battery's voltage.
- From [Bulbs in parallel](../03-series-and-parallel/02-parallel.md), unit 4: each branch gets the same voltage, and the battery supplies the sum of the currents.

Before you go on: you touch a small speaker's wires to a battery and keep them there. What do you hear?

<details><summary>Answer</summary>

One click, and then nothing. The cone is pushed to one side and held there. If that was new, open the first lesson above, then come back.

</details>

## Start here

A doorbell and a fan both run on electricity. Which one makes a sound you are meant to hear?

<details><summary>Answer</summary>

The doorbell. You already know this one. A buzzer is the small version.

</details>

You swap the two wires on a small motor and it turns the other way. Swap the wires on a buzzer: do you expect it to sound backwards?

## The common wrong idea

"A buzzer reverses, like a motor does."

It feels right because both have two wires. Many buzzers have a small circuit inside, and that circuit works one way round only.

## The idea

**Sound needs something that keeps moving back and forth, and a battery's push is steady. So a buzzer that runs from a plain battery has to do the switching itself.**

A **passive** buzzer is just a tiny speaker. Inside is a coil beside a magnet, or a thin disk that bends when it gets a voltage. Give it a steady voltage and it moves once: click. To get a tone, something outside has to switch its voltage on and off hundreds or thousands of times a second.

An **active** buzzer has that something inside: a small circuit that switches the current on and off by itself. Steady battery voltage goes in, and a tone comes out.

Now, what should happen if you connect an active buzzer backwards?

<details><summary>Answer</summary>

It stays silent. Its little circuit is built from parts related to the diode, which pass current one way only. So it has a + side and a − side.

</details>

A motor is different. It is only a coil and magnets, with no one-way part, so current can go through it either way and it just turns the other way.

A buzzer's rating is often a range, such as "3–5 V". Below it, the inner circuit may not get going. Above it, parts inside can be damaged.

## Play with it

[![Parts with personality simulation](../../../sims/parts-bench/preview.png)](../../../sims/parts-bench/index.html)

Open the sim: [Parts with personality](../../../sims/parts-bench/index.html)

This buzzer is an active one, rated 3–5 V.

Try this:
1. Press **Everything**. Pick **Buzzer**. Use its rating to predict the lowest voltage where it beeps, then slide the voltage and check.
2. Predict what swapping the leads does, and say why. Tick **Swap the part's two leads**.
3. Press **Build**. Put the motor and the buzzer in two separate branches across a 3 V battery. Then rebuild them in one path. Before each test, say how many volts the buzzer will get.

**On the table:** connect an active buzzer to two AA cells, red lead to +. Keep it away from ears.

## Worked example

A project has a 3 V motor and a "3–5 V" active buzzer, and two AA cells. How should they join?

1. Two AA cells give 3 V, which suits both.
2. Connect them in parallel: each has its own path straight across the battery.
3. So each gets the full 3 V, and each still works if the other is removed.

## Your turn (faded example)

The motor and buzzer are wired in **series** on 3 V instead.

1. Do they each get 3 V? $\square$
2. The two voltages add to $\square$ V.
3. So the buzzer may $\square$.

<details><summary>Answer</summary>

No. They share the 3 V, and how they share it depends on each part. The buzzer may get too little and stay silent or sound strange, and the motor may not start. Parallel is the right choice.

</details>

## Say why

You find a loose buzzer with no label. On a 3 V battery it gives one click. You turn it around, and it gives one click again. What kind is it, and how can you tell? What would it need to make a tone?

<details><summary>Compare with a model answer</summary>

- It is passive. A click means it moved once and was then held still by the steady voltage.
- It answered both ways round, so it has no one-way circuit inside. An active one would sound one way round and stay silent the other.
- To make a tone, its voltage has to be switched on and off many times a second.

</details>

## Practice

1. A buzzer on 3 V is silent. Give two things to check.

<details><summary>Answer</summary>

Whether it is the right way round, and whether it is active or passive. Also check the battery and every connection.

</details>

2. Is 6 V inside "3–5 V"?

<details><summary>Answer</summary>

No. It is above the range, so do not use it.

</details>

3. A motor taking 150 mA and a buzzer taking 25 mA are in parallel. What does the battery supply?

<details><summary>Answer</summary>

175 mA.

</details>

4. Transfer. A motor and buzzer work in parallel. You turn the battery around. What happens?

<details><summary>Answer</summary>

The motor turns the other way and the active buzzer goes silent.

</details>

## Check yourself

1. Why does a passive buzzer only click on a battery?
2. Why does an active buzzer go silent when its leads are swapped?
3. Why join a motor and buzzer in parallel?

<details><summary>Answer</summary>

1. A steady voltage moves it once and then holds it still. Sound needs it to keep moving back and forth.
2. The circuit inside has parts that pass current one way only.
3. In parallel each gets the full battery voltage. In series they would share it, and either one might get too little.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing near you that beeps, and say what it is telling you.

**Worth keeping:** an active buzzer has a + and a − side.

## Where this goes next

- [Sensors](./03-sensors.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
