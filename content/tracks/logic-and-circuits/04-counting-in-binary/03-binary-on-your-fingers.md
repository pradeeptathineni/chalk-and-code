---
id: logic-and-circuits.counting-in-binary.binary-on-your-fingers
title: "Binary on your fingers"
summary: "Use each finger as a bit to count from 0 to 31 on one hand and from 0 to 1,023 on two."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: counting-in-binary
prerequisites: [logic-and-circuits.counting-in-binary.converting-numbers]
sims: [binary-counter]
sources:
  - { title: "CS Unplugged, Binary numbers", url: "https://www.csunplugged.org/en/topics/binary-numbers/", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Finger binary", url: "https://en.wikipedia.org/wiki/Finger_binary", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - show any number from 0 to 31 on one hand
> - read a number someone else shows you
> - use two hands to reach 1,023
> - explain why each finger is worth double the one before it

## From earlier lessons

- From [Converting numbers](./02-converting-numbers.md), unit 4: each place is worth twice the one to its right.

What is binary 101 in ordinary numbers?

<details><summary>Answer</summary>

5.

</details>

## Start here

You hold a 5-dollar bill and a 1-dollar bill. How much money is that?

<details><summary>Answer</summary>

Six dollars. You already know this one: you added what each bill is worth, not how many bills you hold. Fingers can work the same way.

</details>

Hold up your hands. What is the biggest number you can show on your fingers?

Raise your right thumb. Now lower it and raise your index finger instead.

You have one finger up each time, but the two patterns are different. How many patterns can you make with one hand if each finger can be up or down?

## The common wrong idea

"The highest you can count on ten fingers is 10."

If you count how many fingers are up, you stop at 10.

In binary, you also keep track of *which* fingers are up. Each finger works like a switch, so it gives you one bit. Ten bits give you $2^{10} = 1024$ patterns, enough for the numbers 0 through 1,023.

## The idea

Let's use the binary place values from the last lesson. Hold up your right hand with your palm facing you.

| Finger | Thumb | Index | Middle | Ring | Pinky |
|---|---|---|---|---|---|
| Value | 1 | 2 | 4 | 8 | 16 |

A finger that is **up** is a 1. A finger that is **down** is a 0. The number is the sum of the values of the fingers that are up.

You can assign the values in any order as long as you stick to it. Here's why they double. Your thumb and index finger can show 0, 1, 2, or 3. The next number you need is 4, so that's what your middle finger is worth. Now you can show 0 through 7, so your ring finger is worth 8.

**One hand** has five bits, so $2^5 = 32$ patterns, the numbers 0 to 31. A fist is 0. An open hand is 1 + 2 + 4 + 8 + 16 = 31.

**Two hands** give ten bits. Let the left hand carry the bigger values, with the thumb worth 32:

| Finger (left hand) | Thumb | Index | Middle | Ring | Pinky |
|---|---|---|---|---|---|
| Value | 32 | 64 | 128 | 256 | 512 |

Each finger on your left hand is worth 32 times as much as the same finger on your right. With both hands open, you get $31 + 32 \times 31 = 1{,}023$.

To show 6, raise your index and middle fingers: 2 + 4.

## Play with it

[![Binary counter simulation](../../../sims/binary-counter/preview.png)](../../../sims/binary-counter/index.html)

Open the sim: [Binary counter](../../../sims/binary-counter/index.html)

Pick **5 bits** and turn on **Show bits as fingers**. Think of the rightmost finger in the picture as your thumb, worth 1. Click a finger to raise or fold it, or press keys **1** to **5**.

Try this:
1. Show 21 in the sim. Then make the same number with your own hand. Which fingers are up?
2. Press **Count up by itself** and copy it with your hand. Where do you have to fold several fingers at once?
3. Pick a number between 0 and 31 and set it in the sim without looking at the Sum. Then check it against your hand.
4. Switch to **8 bits**. Can you still do it with the fingers of one hand? What would you need?

## Worked example

Show 21 on your right hand, then read what 01011 means.

**Showing 21.**

1. The values are 16, 8, 4, 2, 1. The biggest that fits in 21 is 16. Raise the pinky. Left: 5.
2. 8 doesn't fit in 5. The ring finger stays down.
3. 4 fits in 5. Raise the middle finger. Left: 1.
4. 2 doesn't fit in 1. The index finger stays down.
5. 1 fits in 1. Raise the thumb. Left: 0.
6. The pinky, middle finger, and thumb are up. Check: 16 + 4 + 1 = 21.

**Reading a hand.** Someone shows the thumb, index, and ring finger. That's 1 + 2 + 8 = 11, which is $01011_2$ reading pinky first to thumb last.

## Your turn (faded example)

Show 26 on your right hand.

1. Which place value is the biggest one that fits in 26? Left over: ___.
2. Does 8 fit in what's left? Left over: ___.
3. Does 4 fit? Does 2 fit?
4. Does 1 fit?
5. Which fingers are up?

<details><summary>Answer</summary>

16 fits in 26, and 10 is left. 8 fits in 10, and 2 is left. 4 doesn't fit in 2. 2 fits in 2, and 0 is left. 1 doesn't fit. The pinky, ring finger, and index finger are up: 16 + 8 + 2 = 26.

</details>

## Say why

Why is the third finger worth 4? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The first two can make up to 3.
- The next finger must be the next number, 4.

</details>

## Practice

1. Your thumb, ring finger, and pinky are up on your right hand. What number is that?

<details><summary>Answer</summary>

1 + 8 + 16 = 25.

</details>

2. Which fingers show 19 on the right hand?

<details><summary>Answer</summary>

16 fits in 19, leaving 3. Then 8 and 4 don't fit. 2 fits, leaving 1. 1 fits. So the pinky, index finger, and thumb are up. Check: 16 + 2 + 1 = 19.

</details>

3. On two hands, which fingers show 100?

<details><summary>Answer</summary>

Use the biggest values first: 64 fits in 100, leaving 36. 32 fits, leaving 4. Then 16 and 8 don't fit. 4 fits, leaving 0. So left index (64), left thumb (32), and right middle finger (4). Check: 64 + 32 + 4 = 100.

</details>

4. Why does one hand stop at 31 and not 32?

<details><summary>Answer</summary>

Five bits give you 32 patterns. A fist counts as 0, so the last pattern is $2^5 - 1 = 31$.

</details>

5. Stretch. Which fingers on two hands show 365?

<details><summary>Answer</summary>

Left ring (256) fits in 365, leaving 109. Left middle (128) doesn't fit. Left index (64) fits, leaving 45. Left thumb (32) fits, leaving 13. Right pinky (16) doesn't fit. Right ring (8) fits, leaving 5. Right middle (4) fits, leaving 1. Right index (2) doesn't fit. Right thumb (1) fits. Check: 256 + 64 + 32 + 8 + 4 + 1 = 365. Left pinky (512) was too big from the start.

</details>

## Check yourself

1. In this lesson, what is the value of the ring finger on the right hand?
2. What is the biggest number two hands can show?
3. Why can a hand show more than 5?

<details><summary>Answer</summary>

1. The answer is 8. The values go 1, 2, 4, 8, 16 from the thumb.
2. 1,023, with all ten fingers up. That's $2^{10} - 1$.
3. Each finger is a bit with its own place value. The number depends on which fingers are up, not only how many.

</details>

## Try it outside the lesson

**One thing to do today:** count from 0 to 7 in binary on three fingers of one hand.

**Worth keeping:** on your fingers, which ones are up matters as much as how many.

## Where this goes next

You can now count and convert in binary. Long rows of bits are hard to read, so the next lesson shows the short way people write them down. Go on to [Hexadecimal](./04-hexadecimal.md).

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
