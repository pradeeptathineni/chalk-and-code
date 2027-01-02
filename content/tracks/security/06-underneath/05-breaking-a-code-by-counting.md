---
id: security.underneath.breaking-a-code-by-counting
title: "Break a code by counting letters"
summary: "Break a shift code and a swapped-letter code without the key by counting letters, and say why a huge number of keys is not enough."
level: 3
tags: [security, encryption, codes]
track: security
unit: underneath
prerequisites: [security.underneath.padlocks-and-codes]
sims: [code-breaker]
sources: []
audience: ["grades 6\u20138 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - break a shift code by counting letters, without trying every key
> - break a code where every letter is swapped for another, using counts and small words
> - explain why a code can have a huge number of keys and still be weak
> - say what a modern cipher does that these codes don't

## From earlier lessons

- From [Padlocks and secret codes](./01-padlocks-and-codes.md), unit 6: a code with few keys falls to trying them all.

A shift code has 25 useful shifts. Can a person try them all?

<details><summary>Answer</summary>

Yes.

</details>

## Start here

First, one from daily life. In English words, which letter do you see more often, E or Z?

<details><summary>Answer</summary>

E. You already know this one. A code breaker puts that difference to work.

</details>

A shift code has 25 useful keys, so you can try them all. Now picture a code where each letter is swapped for some other letter, in any order: A might become T, B might become W, and so on. The number of ways to do that has 27 digits.

Nobody can try them all. Is the note safe?

## The common wrong idea

"A code with a huge number of keys can't be broken."

It feels right because trying keys one at a time is the only attack most people can picture, and with enough keys that attack takes forever.

A code breaker doesn't try keys. They look for a **pattern** that the code lets through. If one is there, the number of keys stops mattering.

## The idea

### English is lopsided

Count the letters on any page of English and the result is always close to the same. About 13 letters in every 100 are **E**. Then come T, A, O, I, and N. Letters such as Q, X, and Z hardly appear.

A shift code and a swapped-letter code both turn each letter into one other letter, the same one every time. So every E in the note becomes the same coded letter. The letters change. **The counts don't.** The tallest pile is still there, with a different letter written under it.

Counting letters to break a code is called **frequency analysis**. It was written down in Baghdad about 1,200 years ago, and it has been breaking codes ever since.

### Breaking a shift code

1. Count how often each coded letter appears.
2. Guess that the most common one is really E.
3. That guess gives the key. If L is really E, every letter was moved 7 places, since L is 7 after E.
4. Read the note with that key. If it's nonsense, guess T next, then A.

One count and one guess often does it. Trying every key isn't needed.

### Short notes mislead

Counting works on averages, and a short note can be far from average. A note about bananas and salad might have more A's than E's. So a guess is only a guess: check it by reading. The longer the note, the more its counts look like the usual ones, and the easier it is to break.

A computer does the same thing more carefully. It compares all 26 counts with the usual ones at once, for each key, and picks the key that fits best. The code breaker in this lesson lets you do that by eye.

### Breaking a swapped-letter code

Here there's no single key number to find. You work out the letters a few at a time:

- The most common coded letters are probably E, T, and A, in some order.
- A word of one letter is **A** or **I**.
- The most common three-letter word is **THE**. Find it and you have three letters at once.
- Letters written twice in a row are often LL, EE, SS, OO, or TT.

Each letter you place fills in every copy of it, and half-finished words start to give away the rest. `TH·` at the start of a sentence is almost surely THE.

### What a modern cipher does differently

Both codes fail for the same reason: the same letter always turns into the same thing, so the counts come through.

A modern cipher such as AES mixes each part of the message with the key so thoroughly that its output looks like random noise. Every value appears about as often as every other. There's no tall pile, no word shapes, nothing to count. That, and not the size of the key alone, is what makes it strong.

Its method is public, and thousands of experts have tried to find a pattern in it for more than twenty years. This is why you use codes that experts have attacked in the open, and never one you made up yourself.

## Play with it

[![Code breaker simulation](../../../sims/code-breaker/preview.png)](../../../sims/code-breaker/index.html)

Open the sim: [Code breaker](../../../sims/code-breaker/index.html)

Try this:
1. Note 1 is 78 letters long. Find the tallest bar in the top chart and press it. You've said "this letter is really E". Does the note read?
2. Press **Next note** twice to reach note 3. Press its tallest bar. It's nonsense, so press **Slide right** a few times until the note reads. Look at the letter under the tallest bar now. Which letter was the most common one really?
3. Go on to the long-key note, after note 6. It's note 6 again, locked so that every letter gets its own shift. Look at the top chart: is any bar as tall as E's bar in the chart below it? Slide all the way round. What do you find?
4. Press **Swapped letters**. In note 1, find the three-letter word that appears 4 times. Press each of its letters and place T, H, and E.
5. Finish the note. Use the one-letter words and the doubles. Press "Check my letters" when you're unsure, and "Give me a letter" only when you're stuck.

## Worked example

Break `WII XLI FIIW RIEV XLI XVII`. It's a shift code.

1. Count. I appears 9 times, X 3 times, and nothing else more than twice.
2. Guess that I is really E. From E, count on to I: F, G, H, I. That's 4 places, so the key is 4.
3. Go back 4 from each letter. W→S, I→E, I→E gives `SEE`.
4. The whole note is `SEE THE BEES NEAR THE TREE`. It reads, so the guess was right.

One count and one guess, with 24 keys never tried.

## Your turn (faded example)

Break `CNW CNWCB BNWC CX CQN CNWCQ BCANNC`. It's a shift code.

1. The most common coded letter is ___, which appears 10 times.
2. First guess: it's really E. Counting on from E to that letter is 24 places, so the key would be 24. The first word would read `EPY`. Is that English? ___
3. Second guess: it's really T. From T, count on to C (going round past Z): ___ places.
4. With that key the first word reads ___.

<details><summary>Answer</summary>

C is the most common letter. `EPY` is nonsense, so E was the wrong guess. From T on to C is 9 places: U, V, W, X, Y, Z, A, B, C. Going back 9, `CNW` reads `TEN`, and the note is `TEN TENTS SENT TO THE TENTH STREET`. The note is short and full of T's, so T beat E.

</details>

## Say why

Why doesn't a huge number of keys protect a letter swapping code? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each letter always becomes the same letter.
- So the counts show through, and the keys need never be tried.

</details>

## Practice

1. In a shift-coded note, Q is the most common letter by far. What key would you try first, and why?

<details><summary>Answer</summary>

Key 12. If Q is really E, the shift is the number of places from E on to Q, which is 12.

</details>

2. A friend says, "My code swaps every letter for a different one, and there are more ways to do that than there are grains of sand on Earth. It's unbreakable." What do you tell them?

<details><summary>Answer</summary>

The number of keys doesn't matter if a pattern comes through. Every E still turns into the same letter, so the counts and the word shapes of English are all there. A patient person breaks it by hand.

</details>

3. Why is a note of 20 letters harder to break by counting than a note of 200?

<details><summary>Answer</summary>

Counts only settle toward the usual ones over many letters. In 20 letters the most common one could easily be A, O, or T, so the first guesses may be wrong. In 200 letters E is almost always on top.

</details>

4. In a swapped-letter note, the coded word `KXV` appears five times, and `K` alone never does. The single-letter words are `M` and `B`. What would you place first?

<details><summary>Answer</summary>

K, X, and V as T, H, and E, since the most common three-letter word is THE. Then M and B as A and I, one way round or the other. Try each and see which makes words.

</details>

5. Transfer: a game sends your score as a number and "hides" it by adding 7 to each digit's code. A player notices that the same score always produces the same hidden text. Why is that a weakness, even if they never learn the 7?

<details><summary>Answer</summary>

A pattern is coming through: the same input always gives the same output. Someone can learn what a hidden text means by watching, and send it again later, without ever knowing the method. A good cipher gives output that looks different every time and shows no pattern.

</details>

## Check yourself

1. What stays the same when a note is put through a shift code or a swapped-letter code?
2. Which letter is the most common in English, and about how often does it appear?
3. What does a modern cipher's output look like when you count it?

<details><summary>Answer</summary>

1. How often each letter appears, and the shapes of the words. Only the letters' names change.
2. E, about 13 times in every 100 letters.
3. Flat. Every value turns up about as often as every other, so counting finds nothing.

</details>

## Try it outside the lesson

**One thing to do today:** count the letter E and the letter Z in a few lines of any book or sign, and compare the two counts.

**Worth keeping:** when a code lets a pattern through, a huge number of keys does not protect it.

## Where this goes next

- [How a page reaches you](./06-how-a-page-reaches-you.md)
- [Two keys: public-key encryption](./02-public-keys.md), to read again knowing what the mixing has to hide
- [Security track](../index.md)

## Sources and credits

The notes, the code breaker, and the activities are original.
