---
id: electricity.series-and-parallel.house-wiring
title: "How your house is wired"
summary: "Explain why home circuits are wired in parallel, what a fuse or circuit breaker does, and how to stay safe."
level: 3
tags: [physics, electricity, safety]
track: electricity
unit: series-and-parallel
prerequisites: [electricity.series-and-parallel.parallel]
sims: [series-parallel]
sources:
  - { title: "Wikipedia, Electrical wiring", url: "https://en.wikipedia.org/wiki/Electrical_wiring", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Circuit breaker", url: "https://en.wikipedia.org/wiki/Circuit_breaker", license: "CC-BY-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 20.6 Electric Hazards and the Human Body", url: "https://openstax.org/books/college-physics-2e/pages/20-6-electric-hazards-and-the-human-body", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "MedlinePlus, Electrical injury", url: "https://medlineplus.gov/ency/article/000053.htm", license: "reference only", use: reference }
  - { title: "Electrical Safety Foundation International, Winter Downed Power Lines", url: "https://www.esfi.org/winter-downed-power-lines/", license: "reference only", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - give reasons why homes use parallel wiring
> - explain what a circuit breaker or fuse protects
> - tell why many appliances on one socket can be a problem
> - list safety rules for mains electricity

## Start here

You switch off the light in one room. Do you expect the refrigerator to stop?

<details><summary>Answer</summary>

No. You already know this one from living with it. This lesson explains why.

</details>

Switch off a lamp in one room and the refrigerator keeps running. What does that tell you about how they are wired? Think it through from your chair. There is nothing to open.

## The common wrong idea

"A circuit breaker is there to protect the appliance from too much electricity."

It feels right because the breaker switches off when an appliance goes wrong.

Its main job is to protect the **wires in the walls**. Wires carrying too much current get hot and can start a fire. The breaker opens the circuit before that happens.

## The idea

A home's lights and sockets are wired **in parallel**:

- Each one gets the full supply voltage, about 120 V in some countries and about 230 V in others.
- Each can be switched on or off on its own.
- One broken bulb does not darken the house.

The catch you found last lesson: parallel currents **add**. Several strong appliances on the same circuit, such as a heater and a kettle, can ask for more current than the wires should carry.

So each circuit has a guard **in series** with everything on it:

- A **fuse** holds a thin strip that melts when the current is too high. You replace it.
- A **circuit breaker** is a switch that trips open. An adult can reset it after the cause is found.

A **wall switch** is also in series, but only with the light it controls.

Mains electricity can kill. A battery's few volts cannot push a dangerous current through dry skin. The wall supply can, and wet skin makes it worse.

## Play with it

[![Series and parallel simulation](../../../sims/series-parallel/preview.png)](../../../sims/series-parallel/index.html?mode=parallel)

Open the sim: [Series and parallel](../../../sims/series-parallel/index.html?mode=parallel)

Try this:
1. Pick **Parallel** and treat each bulb as a room. Unscrew one. Which rooms notice?
2. Watch **Battery current** as you add bulbs. Where in the picture would a fuse go so it feels all of it?
3. Switch to **Series**. Describe a house wired this way.

## Worked example

A circuit is protected by a 15 A breaker on a 120 V supply. A heater draws 12.5 A and a kettle draws 10 A. What happens if both run on this circuit?

1. They are in parallel, so add the currents: $12.5 + 10 = 22.5$ A.
2. Compare with the limit: 22.5 A is more than 15 A.
3. The breaker trips, after a short delay or at once depending on how big the excess is. Everything on that circuit goes off.
4. The fix is to run them on separate circuits or at different times. A bigger breaker would leave the wires unprotected.

## Your turn (faded example)

On the same 15 A circuit: a lamp draws 0.5 A, a laptop charger 1 A and a heater 12.5 A.

1. Total current: $\square$ A.
2. Does the breaker trip? $\square$
3. Room left: $\square$ A.

<details><summary>Answer</summary>

$0.5 + 1 + 12.5 = 14$ A, under the limit, so it does not trip. Only 1 A is left, so one more strong appliance would be too much.

</details>

## Practice

1. Why is a fuse wired in series and not in parallel?

<details><summary>Answer</summary>

All the current has to pass through it. When it opens, that one gap stops the whole circuit. A fuse on a side path would not feel the current or be able to stop it.

</details>

2. A power strip has four sockets. Are they in series or parallel?

<details><summary>Answer</summary>

Parallel. Each plug works on its own, and their currents add in the strip's one cord.

</details>

3. A breaker keeps tripping. A friend says to tape it in the on position. What is wrong with that?

<details><summary>Answer</summary>

The breaker trips because something is wrong: too much current or a fault. Holding it on lets the wires heat and can start a fire. Leave it off and have the cause found. A child tells an adult; an adult calls an electrician.

</details>

4. Transfer. A hallway light can be switched from both ends of the hall. Is a single ordinary switch in series enough? Say why.

<details><summary>Answer</summary>

No. Two ordinary switches in series would need both closed, and in parallel either one closed would keep it on. Homes use a pair of two-way switches (called three-way switches in the US), each choosing between two wires, so flipping either one changes the light. In logic terms, flipping either input always flips the output, as in [XOR](../../logic-and-circuits/02-logic-gates/03-nand-nor-xor.md).

</details>

## Check yourself

1. Series or parallel: the sockets in a house?
2. What does a breaker protect?
3. What should you do if you see a damaged cord?

<details><summary>Answer</summary>

1. Parallel.
2. Mainly the wiring, from getting too hot.
3. Do not touch it. A child tells an adult. An adult switches off that circuit at the breaker and gets the cord replaced.

</details>

## Try it outside the lesson

**One thing to do today:** Make a paper plan of one room. Mark each light, switch and socket you can see, and draw how you think they join: parallel to the supply, each switch in series with its light. Look only. Touch nothing.

**Safety rules to keep:** dry hands, no water near anything plugged in, nothing poked into sockets, stay well away from fallen power lines, and leave repairs to an electrician.

**If someone is getting a shock:** don't touch them. Switch off the power at the breaker, or unplug the cord, only if you can do it safely, and call 911 or your local emergency number (MedlinePlus, Electrical injury, checked January 1, 2027).

**If you see a fallen power line:** treat it as live, stay at least 35 feet (about 3 car lengths) away, warn others, and call 911 (Electrical Safety Foundation International, checked January 1, 2027). Both can happen to anyone.

**Worth keeping:** homes are wired in parallel, and the breaker is there to guard the wires.

## Where this goes next

- [Unit 4: Voltage, current and resistance](../04-voltage-current-resistance/index.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
