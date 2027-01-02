---
id: logic-and-circuits.counting-in-binary.why-two-digits
title: "Why two digits are enough"
summary: "See why a computer can count to any number using only 0 and 1, and count from 0 upward in binary."
level: 0
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: counting-in-binary
prerequisites: [logic-and-circuits.true-or-false.logic-puzzles, math.number-sense.place-value, logic-and-circuits.logic-gates.more-inputs, math.powers-and-roots.exponents]
sims: [binary-counter]
sources:
  - { title: "Wikipedia, Binary number", url: "https://en.wikipedia.org/wiki/Binary_number", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CS Unplugged, Binary numbers", url: "https://www.csunplugged.org/en/topics/binary-numbers/", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain why a machine made of on/off switches can still handle big numbers
> - say what a bit is
> - count from 0 to 8 and beyond in binary
> - work out how many patterns $n$ bits can make

## From earlier lessons

- From [Logic puzzles: knights, knaves, and a missing cookie](../01-true-or-false/03-logic-puzzles.md), unit 1: try every case and keep the ones that fit every rule.
- From [Place value: what each digit is worth](../../math/01-number-sense/01-place-value.md), unit 1 of Math: where a digit sits says how much it counts.
- From [More inputs: three-input gates and eight-row tables](../02-logic-gates/02-more-inputs.md), unit 2: each new input doubles the number of rows.
- From [Exponents: multiplying again and again](../../math/11-powers-and-roots/01-exponents.md), unit 10 of Math: an exponent counts how many copies of the base are multiplied together.

How many ways can two switches be set?

<details><summary>Answer</summary>

4.

</details>

## Start here

A porch light has one switch. How many ways can you leave it?

<details><summary>Answer</summary>

Two: on or off. You already know this one: a switch has two states, and this lesson counts with them.

</details>

You have three lamps in a row. Each one is on or off. You can't use anything else to send a message.

1. How many different patterns can the row make? List them in order so you don't miss any.
2. A friend picks a secret number from 0 to 15. You can ask only yes/no questions. How few questions can you ask and still be sure you'll find the number? Try to cut the choices in half each time.

Do both before you read on.

## The common wrong idea

"A computer uses only 0 and 1, so it can only handle the numbers 0 and 1."

It feels right because there are only two digits to see.

Look at how you write ten. You have no single digit for ten. You write 1 and 0 side by side, and the position of the 1 tells you it means one ten. Binary works the same way. With enough switches, you can show any whole number.

## The idea

A **bit** is a binary digit, either 0 or 1. A switch can show one bit. Off means 0, and on means 1.

In a typical digital circuit, a low voltage (voltage is the electrical push) means 0 and a high voltage means 1. Each has a range, so a small change in voltage can leave the bit unchanged. With ten levels between the same low and high voltages, a small change could more easily give you the wrong digit.

In decimal, each place is worth ten times the one to its right. From right to left, you have ones, tens, hundreds, and so on. In **binary**, each place is worth twice the one to its right. You have ones, twos, fours, eights, and so on.

In decimal, you run out of digits after 9, so you write 10. In binary, you run out after 1. The next number is 10. That's a 1 in the twos place and a 0 in the ones place, so 10 in binary means two.

| Decimal | Binary |
|---|---|
| 0 | 0 |
| 1 | 1 |
| 2 | 10 |
| 3 | 11 |
| 4 | 100 |
| 5 | 101 |
| 6 | 110 |
| 7 | 111 |
| 8 | 1000 |

Eight (1000) is the first number that needs four bits.

**How many patterns?** One bit makes 2 patterns (0 and 1). Each extra bit doubles the count, because you can put either a 0 or a 1 in front of every old pattern.

| Bits | Patterns | Numbers it can name |
|---|---|---|
| 1 | 2 | 0 to 1 |
| 2 | 4 | 0 to 3 |
| 3 | 8 | 0 to 7 |
| 4 | 16 | 0 to 15 |

With $n$ bits there are $2^n$ patterns. They name the numbers 0 up to $2^n - 1$. You met the same doubling in truth tables, where $n$ inputs make $2^n$ rows.

In the guessing game, three yes/no questions give you only $2^3 = 8$ possible answer patterns for 16 numbers. Four questions give you $2^4 = 16$. Ask whether the number is in the upper half of the remaining choices each time. You go from 16 choices to 8, then 4, then 2, then 1.

## Play with it

[![Binary counter simulation](../../../sims/binary-counter/preview.png)](../../../sims/binary-counter/index.html)

Open the sim: [Binary counter](../../../sims/binary-counter/index.html)

Click or tap a lamp to flip it, or press the keys **1** to **8**. The **+** key adds one. Nothing needs dragging.

Try this:
1. Pick **4 bits** and press **Add 1** from 0, one press at a time. Watch which lamps change. Which lamp changes every time?
2. Keep pressing past 7. What happens to the lamps when the count goes from 7 to 8?
3. At 15, press **Add 1** once more. Why does it go back to 0?
4. Switch to **8 bits** and turn on every lamp. What number is that? Don't work it out yet. Just see how big it gets.

## Worked example

Write every pattern for three lamps, and say what number each one stands for.

1. Three bits make $2^3 = 8$ patterns.
2. List them by counting up from zero, the way you count in decimal. Start at 000.
3. Add one to 000 to get 001. Add one again. The ones place goes back to 0, and you carry 1 to the twos place to get 010. Next comes 011. Add one to 011 and you carry through both 1s to the fours place, giving you 100.
4. Keep going with 101, 110, and 111.
5. The eight patterns are 000, 001, 010, 011, 100, 101, 110, and 111. They name the numbers 0 to 7.

That is also the order of the rows in a three-input truth table.

## Your turn (faded example)

Now use four lamps.

1. How many patterns can four lamps make?
2. What is the biggest number you can show? Which pattern is it?
3. Count up from 1000, which is eight: 1000, 1001, ___, ___, ___. Which pattern is twelve?
4. Four lamps are all on, and you add one. What does the row show, and why?

<details><summary>Answer</summary>

1. $2^4 = 16$ patterns.
2. 15, shown as 1111. Sixteen patterns starting at 0 end at 15.
3. 1000 (8), 1001 (9), 1010 (10), 1011 (11), 1100 (12). Twelve is 1100.
4. It shows 0000. There's no fifth lamp for the sixteens place, so the count wraps around to 0.

</details>

## Say why

Why does one more bit double the number of patterns? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The new bit can be 0 or 1.
- Every old pattern appears once with each.

</details>

## Practice

1. A row has five lamps. How many patterns can it make, and what is the biggest number it can name?

<details><summary>Answer</summary>

$2^5 = 32$ patterns. They name 0 to 31, so the biggest number is 31.

</details>

2. Write 9, 10, and 11 in binary.

<details><summary>Answer</summary>

8 is 1000. Add one for 9: 1001. Add one more, and the ones place is full, so it resets and the twos place goes up: 1010 for 10. Then 1011 for 11.

</details>

3. In binary, 1 + 1 is written 10. Why?

<details><summary>Answer</summary>

Two ones make one two. The "10" means one two and no ones. In decimal, 9 + 1 makes ten, which you write 10 for the same reason: the place is full, so you carry to the next place.

</details>

4. Stretch. A school wants to give each of its 100 students a code made of lamps, one different pattern per student. What's the smallest number of lamps it needs?

<details><summary>Answer</summary>

Seven. Six lamps give $2^6 = 64$ patterns, which is not enough. Seven lamps give $2^7 = 128$, which covers 100 students with some patterns left over.

</details>

## Check yourself

1. A computer has only 0 and 1. How can it show the number five?
2. How many different patterns can 4 bits make?
3. What decimal number does binary 111 represent?

<details><summary>Answer</summary>

1. It puts several bits side by side: 101, which is one 4 and one 1.
2. Each bit doubles the count, so 4 bits give $2^4 = 16$ patterns.
3. Seven. In the counting table, 111 comes right before 1000, which is eight.

</details>

## Try it outside the lesson

**One thing to do today:** put three coins in a row and make every pattern of heads and tails. Count them.

**Worth keeping:** each extra bit doubles the number of patterns.

## Where this goes next

Next you will learn to convert any number between decimal and binary, using the place values. Go on to [Converting numbers](./02-converting-numbers.md).

If you want to see a bit in action, open [CircuitVerse](https://circuitverse.org) and place three input switches and three output lights. Wire each switch to a separate light. Flip a switch and watch its light show the bit.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
