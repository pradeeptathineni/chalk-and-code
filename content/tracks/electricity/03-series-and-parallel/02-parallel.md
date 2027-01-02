---
id: electricity.series-and-parallel.parallel
title: "Bulbs in parallel"
summary: "Predict what happens to brightness, current and battery life when bulbs each have their own path."
level: 2
tags: [physics, electricity, circuits]
track: electricity
unit: series-and-parallel
prerequisites: [electricity.series-and-parallel.series]
sims: [series-parallel]
sources:
  - { title: "OpenStax College Physics 2e, 21.1 Resistors in Series and Parallel", url: "https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - recognize a parallel circuit
> - say why parallel bulbs stay bright
> - add up branch currents
> - explain why the battery runs down sooner

## Start here

A shop has two checkout lanes. One of them closes. Can people still pay at the other?

<details><summary>Answer</summary>

Yes. You already know this one: a second way through keeps working when the first is shut.

</details>

You want two bulbs on one battery, both as bright as one on its own. You also want each to work when the other is removed. Sketch a way to wire them.

## The common wrong idea

"Two bulbs must each get half as much, because one battery is shared."

It feels right because sharing one thing between two usually gives each half.

That happens in series. In parallel each bulb is connected straight across the battery, so each gets the full push. The battery pays for it: it has to supply **more** current.

## The idea

**Parts in parallel each have their own path, so each gets the full voltage and their currents add.**

Parts are **in parallel** when each sits on its own path between the same two points.

- Each branch gets the **same voltage**, the battery's.
- That holds while the battery can keep up. A plain wire across the battery draws so much current that the battery's voltage drops, and the bulbs dim or go out.
- Each branch draws its own current. The battery supplies the **sum**.
- A gap in one branch leaves the others working.
- More branches mean more total current, so the battery runs down sooner.

At a junction, the current splits, and it joins again later. What flows in equals what flows out.

Two matching bulbs side by side are half as hard to get through as one.

## Play with it

[![Series and parallel simulation](../../../sims/series-parallel/preview.png)](../../../sims/series-parallel/index.html?mode=parallel)

Open the sim: [Series and parallel](../../../sims/series-parallel/index.html?mode=parallel)

Try this:
1. Press **Everything**. Pick **Parallel** and add bulbs one at a time. What happens to each bulb's current? To the battery current?
2. Watch the dots on the top wire. Why are they faster near the battery than at the far end?
3. Unscrew one bulb. Compare with what happened in **Series**.

**On the table:** connect each of two bulbs directly to both ends of the two-cell holder, with its own pair of wires. Unscrew one. The other stays lit.

## Worked example

Three matching bulbs are in parallel on 3 V. Each draws 0.5 A. What does the battery supply?

1. Each bulb is straight across the battery, so each gets 3 V and draws 0.5 A.
2. The battery feeds all three paths: $0.5 + 0.5 + 0.5 = 1.5$ A.
3. Compare three in series: about 0.17 A. In parallel the battery works about nine times harder, and the bulbs are far brighter.

## Your turn (faded example)

A 3 V battery runs two bulbs in parallel. One draws 0.5 A, the other 0.2 A.

1. Voltage on the first: $\square$ V. On the second: $\square$ V.
2. Battery current: $\square$ A.
3. Remove the first bulb. The second draws $\square$ A.

<details><summary>Answer</summary>

Both get 3 V. The battery supplies $0.5 + 0.2 = 0.7$ A. With the first removed, the second still has 3 V across it, so it still draws 0.2 A.

</details>

## Practice

1. Two parallel branches draw 0.3 A each. What flows from the battery?

<details><summary>Answer</summary>

0.6 A.

</details>

2. 2 A flows into a junction and 1.5 A leaves by one branch. What leaves by the other?

<details><summary>Answer</summary>

0.5 A, because what goes in must come out: $2 - 1.5 = 0.5$.

</details>

3. A battery's chemicals hold a certain amount of energy before it is flat. It runs one bulb for 6 hours. Roughly how long would it run two in parallel?

<details><summary>Answer</summary>

Roughly 3 hours, because the current doubles. It is often a bit less, since a battery does worse when asked for more current.

</details>

4. Transfer. A circuit has bulb A in series with a pair, B and C, in parallel. What happens when you remove B? When you remove A?

<details><summary>Answer</summary>

Removing B leaves A and C in series, so everything left still lights. The path is now harder than before, so the current through A falls and A dims. C now carries all of it, more than its old half share, so C brightens. Removing A breaks the only path to the pair, so B and C both go out.

</details>

## Check yourself

1. What is the same for every branch in parallel?
2. How do you find the battery's current?
3. Why does removing one parallel bulb not stop the others?

<details><summary>Answer</summary>

1. The voltage across it.
2. Add the currents in the branches.
3. Each has its own complete path to the battery.

</details>

## Try it outside the lesson

**One thing to do today:** switch off one light at home and check that another stays on. Use the wall switches only.

**Worth keeping:** each branch gets the same voltage, and the battery supplies the sum of the currents.

## Where this goes next

- [How your house is wired](./03-house-wiring.md)
- [Gates made from switches](../../logic-and-circuits/02-logic-gates/01b-gates-from-switches.md), where series and parallel switches become logic

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
