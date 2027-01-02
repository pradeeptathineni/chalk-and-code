---
id: robots.behaviors.flashing-together
title: "Flashing together"
summary: "See how many simple machines with one small rule, and no leader, can fall into step."
level: 3
tags: [robots, behaviors, swarms, simulation]
track: robots
unit: behaviors
prerequisites: [robots.behaviors.states]
sims: [fireflies]
sources:
  - { title: "Great Smoky Mountains National Park, Synchronous Fireflies", url: "https://www.nps.gov/grsm/learn/nature/fireflies.htm", license: "US government work", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain how a group can keep time with no leader
> - describe each member as a clock with one rule
> - say what has to be true for the rule to work across the whole group

## Start here

A room of people starts clapping. Nobody counts them in. What often happens after a few seconds?

<details><summary>Answer</summary>

They often end up clapping together. Each person hears the others and moves their own timing a little.

</details>

In the Great Smoky Mountains there is a kind of firefly whose males flash in bursts at the same time. No firefly is in charge. How could that happen?

## The common wrong idea

"Something must be telling them all when to flash." It feels right, because when people move together there is usually a leader, a drum, or a clock. A group does not need one. If every member can notice its neighbors and adjust a little, the timing can come from the group itself.

## The idea

Picture each firefly as a clock that counts from 0 up to 100. At 100 it flashes and starts again from 0. Left alone, each one keeps its own time, so the field twinkles.

Now add one rule: **when you see a flash, jump your count a little ahead.** The jump is a share of where you already are. With a jump of one tenth, a count of 40 becomes 44, and a count of 95 passes 100, so that firefly flashes at once.

Two that flash at the same moment stay together from then on. Small groups form, then join into bigger ones.

The rule only works through what each one can see. If each sees only its closest neighbors, parts of the field may settle on different beats, or never settle.

This is a model. Real fireflies differ from one kind to another, and scientists still study how each kind does it.

## Play with it

[![Fireflies in step](../../../sims/fireflies/preview.png)](../../../sims/fireflies/index.html)

Open the sim: [Fireflies in step](../../../sims/fireflies/index.html)

Try this:
1. Guess whether they will ever flash together. Then switch the rule on and watch the dial.
2. Find a small **Hurry** that still gets them in step.
3. Make **How far it sees** small. What happens?
4. Once they are in step, drag a lamp across them.

## Worked example

A firefly jumps ahead by one tenth of its count. Follow one with a count of 60 that sees flashes from three neighbors, one after another.

| Flash | Count before | Jump | Count after |
|---|---|---|---|
| First | 60 | 6 | 66 |
| Second | 66 | 6.6 | 72.6 |
| Third | 72.6 | 7.26 | 79.86 |

The later a firefly is in its count, the bigger the jump. A count of 10 would move only 1.

## Your turn (faded example)

A firefly has a count of 92 and the jump is one tenth. It sees one flash.

Jump: ____. New count: ____. What happens now?

<details><summary>Answer</summary>

The jump is 9.2 and the new count is 101.2. That is past 100, so it flashes at once and starts again from 0.

</details>

## Practice

1. Nobody uses the rule. Will sixty fireflies that started at different times fall into step?

<details><summary>Answer</summary>

No. Nothing changes any clock, so the gaps between them stay as they were.

</details>

2. A firefly with a count of 50 sees a flash. The jump is one fifth. What is its new count?

<details><summary>Answer</summary>

60. One fifth of 50 is 10.

</details>

## Check yourself

1. What is the one rule in this model?
2. Why can the whole field keep time with no leader?
3. What can go wrong when each one sees only close by?

<details><summary>Answer</summary>

1. When you see a flash, jump your own count a little ahead.
2. Each one adjusts to the ones it sees, and groups that flash together pull in others.
3. Different parts can settle on different beats, because news of the beat does not pass well between them.

</details>

## Where this goes next

The rescue run puts many rules to work in one robot.

## Sources and credits

The words, numbers, and simulation are original. The firefly display is described by the National Park Service, listed above. See [Credits](../../../credits.md).
