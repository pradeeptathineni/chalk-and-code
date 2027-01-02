---
id: coding.a-programmers-tools.learning-from-examples
title: "How a machine learns from examples"
summary: "Label a new thing by the examples nearest to it, by hand, the way one kind of learning program does."
level: 2
tags: [coding, ai, data]
track: coding
unit: a-programmers-tools
prerequisites: [math.graphs-and-functions.the-coordinate-plane]
sims: [learn-from-examples]
sources:
  - { title: "scikit-learn user guide, Nearest Neighbors", url: "https://scikit-learn.org/stable/modules/neighbors.html", license: "BSD-3-Clause", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - say what an example and its label are
> - label a new thing by its nearest example, or by a vote of the three nearest
> - say what the program knows and what it does not

## From earlier lessons

- From [The coordinate plane](../../math/08-graphs-and-functions/01-the-coordinate-plane.md), unit 8 of Math: across first, then up.

Before you go on: where is the point (7, 2), starting from the corner (0, 0)?

<details><summary>Answer</summary>

7 steps across, then 2 steps up. If that was new, open the lesson above, then come back.

</details>

## Start here

You have seen three cats and three dogs. A new animal walks in that looks much more like the cats. What do you call it? You already know this one: a cat. You compared it with what you had seen.

Some programs do the same thing with numbers.

## The common wrong idea

"The program knows what a ripe tomato is."

It feels right because it answers "ripe" or "not ripe" as a person would. It has never tasted one. It holds a list of tomatoes somebody measured and named, and it compares the new one with that list.

## The idea

A program that **learns from examples** is not told a rule. It is given **examples**, each with a **label** that a person wrote, and it uses them to label something new.

Each tomato here has two measurements from 0 to 10: redness and softness.

Predict: you plot many tomatoes, redness across and softness up. Where on the chart do you expect the ripe ones?

<details><summary>Answer</summary>

Toward the red and soft corner, in a bunch, because ripening makes a tomato both redder and softer.

</details>

That bunching is the reason the method can work. The two measurements are tied to ripeness, so tomatoes that measure alike tend to be alike in ripeness too. **Near on the chart** then means **likely the same label**.

One way to label a new one:

1. Measure how far it is from every example: steps across in redness, plus steps up in softness.
2. Find the nearest example.
3. Copy its label.

Counting steps is an easier measure than the straight-line distance, and it serves here.

This is called **nearest neighbor**. A second way asks the three nearest examples to vote. Why three? One example may be odd, or labelled by mistake. Nearest neighbor copies that mistake. With three, the other two can outvote it if they agree.

Nearness only stands for likeness when the measurements have something to do with the label.

Predict: someone measures each tomato's distance from the kitchen window and the day of the month it was bought. Will nearest neighbor still find ripe ones?

<details><summary>Answer</summary>

Not reliably. Ripe and unripe would be mixed all over that chart, so the nearest example says little. The program still answers, with the same confidence.

</details>

Programs that sort mail, spot faces in a photo, or suggest the next word also depend on examples, though most are built in other ways and use far more of them.

## Play with it

[![Learning from examples simulation, labelling a tomato](../../../sims/learn-from-examples/preview.png)](../../../sims/learn-from-examples/index.html?mode=guess)

Open the sim: [Learning from examples](../../../sims/learn-from-examples/index.html?mode=guess)

You are the machine. The yellow question mark is a new tomato.

Try this:
1. Find the nearest example by counting steps, then press **Ripe** or **Not ripe**. The page draws the path it counted.
2. Press **Next tomato** and do two more.
3. Press **Ask the three nearest**. Find the three that will vote, choose a label, and compare with the paths the page draws.
4. Find a place on the chart where you would not trust the answer. What is missing near it?

## Worked example

Three examples, and a new tomato with redness 6 and softness 5.

| Example | Redness, softness | Label | Steps to (6, 5) |
|---|---|---|---|
| A | 2, 3 | not ripe | 4 + 2 = 6 |
| B | 7, 6 | ripe | 1 + 1 = 2 |
| C | 4, 8 | ripe | 2 + 3 = 5 |

B is nearest, so the program says **ripe**.

## Your turn (faded example)

Use the same three examples. A new tomato has redness 3 and softness 4. Steps to A: ___. Steps to B: ___. Steps to C: ___. Label: ___.

<details><summary>Answer</summary>

A is 1 + 1 = 2 steps away, B is 4 + 2 = 6, and C is 1 + 4 = 5. A is nearest, so the label is not ripe.

</details>

A case you haven't seen: a new tomato at (7, 5) has three neighbors. The nearest, 1 step away, is labelled not ripe. The next two, 2 and 3 steps away, are ripe. What does each method say, and which would you trust?

<details><summary>Answer</summary>

Nearest neighbor says not ripe. The vote says ripe, two to one. The vote is the safer one here, since a single odd example decides the first answer. Neither is proof.

</details>

## Say why

Why does copying the nearest example's label give a good guess for tomatoes, and when would it not? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Redness and softness change as a tomato ripens, so tomatoes close on the chart are likely close in ripeness.
- If the measurements have nothing to do with ripeness, closeness means nothing.
- It also goes wrong when the nearest example is mislabelled, or when no example is anywhere near. A vote of three helps with the first, not the second.

</details>

## Practice

1. Examples: (1, 1) small and (9, 9) big. What label does (3, 2) get by nearest neighbor?
2. The three nearest examples are labelled ripe, not ripe, and ripe. What does the vote say?
3. Somebody removes every example near the new tomato. Will the program still answer?

<details><summary>Answer</summary>

1. Small. It is 2 + 1 = 3 steps from (1, 1) and 6 + 7 = 13 from (9, 9).
2. Ripe, two votes to one.
3. Yes. It answers with the label of whatever is now nearest, however far away, and does not say that it is unsure.

</details>

## Check yourself

1. Who decided the labels on the examples?
2. What does nearest neighbor do with a new thing?
3. Does the program need a rule about ripeness written by a person?

<details><summary>Answer</summary>

1. A person who looked at each one.
2. It gives it the label of the closest example.
3. No. It needs labelled examples.

</details>

## Try it outside the lesson

Sort six things at home, such as socks or spoons, into two labelled groups. Pick two things about each you could measure. Then label a seventh by finding the one most like it.

**Worth keeping:** a program like this knows only its examples.

## Where this goes next

[Bad examples, bad answers](./07-bad-examples.md) changes the examples and watches what happens to the answers.

## Sources and credits

The tomatoes, the simulation, and the exercises are original and made up. The linked scikit-learn guide describes the nearest neighbor method. See [Credits](../../../credits.md).
