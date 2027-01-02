---
id: coding.a-programmers-tools.bad-examples
title: "Bad examples, bad answers"
summary: "Teach the same program with different examples, test it on new ones, and see how gaps and wrong labels turn into wrong answers."
level: 3
tags: [coding, ai, data, testing]
track: coding
unit: a-programmers-tools
prerequisites: [coding.a-programmers-tools.learning-from-examples]
sims: [learn-from-examples]
sources:
  - { title: "NIST, study on effects of race, age, and sex on face recognition software (2019)", url: "https://www.nist.gov/news-events/news/2019/12/nist-study-evaluates-effects-race-age-sex-face-recognition-software", license: "US government work", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - test a learning program on things it was not taught with
> - tell which kind of bad examples caused a mistake
> - ask what a program was taught with before trusting its answer

## From earlier lessons

- From [How a machine learns from examples](./06-learning-from-examples.md), unit 12: a program like this knows only its examples, and nearest neighbor gives a new thing the label of the closest one.

A program was shown only cats and dogs. What can it say about a rabbit?

<details><summary>Answer</summary>

Only cat or dog.

</details>

## Start here

Someone has only ever seen red apples. You hand them a green one and ask what it is. They may well say it isn't an apple. You already know why: they never saw one like it.

## The common wrong idea

"A computer is fair, so its answers are fair."

It feels right because a computer does the same steps every time and has no moods. But a program that learns from examples copies whatever is in them. If the examples leave something out, or are labelled wrongly, the same steps give wrong answers every time.

## The idea

A learning program is **only as good as its examples**. Three ways they go wrong:

- **One kind is rare.** If almost every example is ripe, the answer leans toward ripe, because a new tomato's closest example is more likely to be a ripe one.
- **Labels are wrong.** A tomato labelled wrongly passes its wrong label to the ones near it.
- **A kind is missing.** If no firm tomato was ever shown, firm ones are judged by soft ones.

You find out by **testing** on things the program was not taught with. Testing it on its own examples shows little: with nearest neighbor, each example is its own nearest one, so the program copies the label it was given, right or wrong.

This happens in real tools. In 2019 the US National Institute of Standards and Technology tested many face recognition programs and found that most of them did better for some groups of people than for others. The study did not look for the cause. Its lead author suggested that training on a wider mix of examples may help.

## Play with it

[![Learning from examples simulation, testing what was taught](../../../sims/learn-from-examples/preview.png)](../../../sims/learn-from-examples/index.html?mode=data)

Open the sim: [Learning from examples](../../../sims/learn-from-examples/index.html?mode=data)

Try this:
1. With **Good examples**, press **Test on 12 new tomatoes**. How many are right?
2. Before testing **Mostly ripe**, say which answers you expect to be wrong. Then test it. Look at the "Machine said" column.
3. Test **Soft ones only**. Every label is correct. Why are there still mistakes, and what do the wrong tomatoes have in common?
4. Test **Some labels wrong**, then press **Ask the three nearest** and test again. Why does the vote help here? Try the vote on **Mostly ripe** and explain why it hurts there.

## Worked example

A program learns "cat" or "dog" from 40 photos of cats and 2 of dogs, then is tested on 10 new dogs and gets 3 right.

1. The labels may all be correct.
2. Dogs are rare in the examples, so a new dog's nearest examples are often cats.
3. The fix is more dog photos, of many kinds, followed by a new test.

## Your turn (faded example)

A program that reads handwriting was taught only with adults' writing. It fails on children's. Which of the three problems is this: ___. What would you add: ___.

<details><summary>Answer</summary>

A kind is missing. Add labelled examples of children's writing, and test on children whose writing was not used to teach it.

</details>

## Say why

Why do rare or wrongly labeled examples matter so much? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The program copies what is in its examples.
- What is missing or mislabeled comes out as a wrong answer on new things.

</details>

## Practice

1. A helper labels some ripe tomatoes "not ripe". What happens near those tomatoes?
2. A program is right on every one of its own examples. Why is that weak evidence?
3. A voice program often mishears one family. Name one question to ask about how it was taught.

<details><summary>Answer</summary>

1. New tomatoes whose nearest example is a wrongly labelled one get the wrong label.
2. It already holds the answers for those. The test has to use new ones.
3. Whether people who speak like them were among the examples, and how many.

</details>

## Check yourself

1. Why test on things the program was not taught with?
2. Can correct labels still lead to wrong answers?
3. What would you check before trusting a program that labels people's photos?

<details><summary>Answer</summary>

1. To see how it does on what it will meet later.
2. Yes, if a kind is rare or missing.
3. What it was taught with, and how it did on people like the ones it will be used on.

</details>

## Try it outside the lesson

Next time an app gets something about you wrong, ask what kind of examples it may never have seen. If a program's mistake could hurt someone, such as refusing them entry or money, tell a person in charge and ask for a person to check.

**Worth keeping:** ask what it was taught with, and test it on something new.

## Where this goes next

- [Under the hood](../13-under-the-hood/index.md)

## Sources and credits

The tomatoes, the simulation, and the exercises are original and made up. The face recognition finding is from the linked NIST news item about report NISTIR 8280 (checked January 1, 2027). See [Credits](../../../credits.md).
