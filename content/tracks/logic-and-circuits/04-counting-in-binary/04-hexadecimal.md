---
id: logic-and-circuits.counting-in-binary.hexadecimal
title: "Hexadecimal: four bits in one digit"
summary: "Write any byte as two digits by reading its bits four at a time, with A to F for the values 10 to 15."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: counting-in-binary
prerequisites: [logic-and-circuits.counting-in-binary.converting-numbers, math.number-sense.place-value, math.powers-and-roots.exponents]
sims: [hex-digits]
sources:
  - { title: "Wikipedia, Hexadecimal", url: "https://en.wikipedia.org/wiki/Hexadecimal", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - name the sixteen hexadecimal digits and the value of each
> - turn eight bits into two hex digits, and back
> - turn a two-digit hex number into decimal
> - count in hex past 9 and past F

## From earlier lessons

- From [Converting numbers](./02-converting-numbers.md), unit 4: each place is worth twice the one to its right.
- From [Place value: what each digit is worth](../../math/01-number-sense/01-place-value.md), unit 1 of Math: where a digit sits says how much it counts.
- From [Exponents: multiplying again and again](../../math/11-powers-and-roots/01-exponents.md), unit 10 of Math: 2 to the power 4 is 16.

What is binary 1010?

<details><summary>Answer</summary>

10.

</details>

## Start here

A **byte** is eight bits in a row. Here are two bytes. Are they the same?

10110100 and 10110100

You probably checked them bit by bit, and it took a moment. Now try these two.

B4 and B4

That took no time at all. The second pair says the same thing as the first, in a shorter way of writing.

How can two characters stand for eight bits?

## The common wrong idea

"Hex is another way computers count, besides binary."

You see codes like 3F and C8 on screens, so it looks as if the computer is using them.

Inside, a computer holds bits and nothing else. Hexadecimal is for people. It is a short way to write bits down, read them out loud, and check them. When you write B4, the wires still hold 10110100.

## The idea

**One hexadecimal digit stands for four bits.**

You already use one short name for a group: you say "a dozen" instead of counting out twelve eggs one by one.

Four bits make 16 patterns, from 0000 to 1111. To give each pattern a digit of its own you need sixteen digits. The usual ten cover 0 to 9, and the letters A to F cover 10 to 15:

| Bits | Digit | Value | | Bits | Digit | Value |
|---|---|---|---|---|---|---|
| 0000 | 0 | 0 | | 1000 | 8 | 8 |
| 0001 | 1 | 1 | | 1001 | 9 | 9 |
| 0010 | 2 | 2 | | 1010 | A | 10 |
| 0011 | 3 | 3 | | 1011 | B | 11 |
| 0100 | 4 | 4 | | 1100 | C | 12 |
| 0101 | 5 | 5 | | 1101 | D | 13 |
| 0110 | 6 | 6 | | 1110 | E | 14 |
| 0111 | 7 | 7 | | 1111 | F | 15 |

This way of writing is called **hexadecimal**, or **hex** for short. It is base 16.

**Bits to hex.** Split the bits into groups of four, starting from the right. Write one digit for each group. A byte is eight bits, so a byte is always two hex digits.

**Hex to bits.** Write four bits for each digit. You never have to add or subtract. It is a lookup.

**Hex to decimal.** The places in hex are worth ones and sixteens, as the places in decimal are worth ones and tens. Multiply the left digit by 16 and add the right digit. In $2A_{16}$ the 2 is worth 2 × 16 = 32 and the A is worth 10, so $2A_{16}$ is 42.

**Counting.** After 9 comes A, and you carry on to F. After F you have run out of digits, so the next number is 10. That is not ten. It is one sixteen and no ones.

The little 16 says "read this in hex". Programmers also write hex with 0x in front, so 0x2A is the same number.

## Play with it

[![Hex digits simulation](../../../sims/hex-digits/preview.png)](../../../sims/hex-digits/index.html?mode=byte)

Open the sim: [A byte as two hex digits](../../../sims/hex-digits/index.html?mode=byte)

The eight boxes at the top are the bits of one byte, in two groups of four. Tap a bit to flip it. The digit for each group is under it, and the table at the bottom marks the two digits in use.

Try this:
1. In the right-hand group, make the bits 1010. Which digit shows? Find it in the table.
2. Press **Clear**, then press **Add 1** nine times. Before you press again, say what the next digit will be. Keep going to F.
3. Press **Add 1** once more. What happens to the two digits, and what is the decimal number?
4. Turn on all eight bits. What are the hex digits and the decimal number?
5. Press **New target** and make the byte it asks for by tapping bits. Do four more.
6. Make the byte B4 from the start of this lesson. Read its eight bits and check them against 10110100.

## Worked example

**Bits to hex.** Write 11100101 in hex.

1. Split it into two groups of four: 1110 and 0101.
2. 1110 is 8 + 4 + 2 = 14, and the digit for 14 is E.
3. 0101 is 4 + 1 = 5.
4. The byte is $E5_{16}$.

**Hex to decimal.** What is $E5_{16}$ in decimal?

1. The left digit, E, is 14. It counts sixteens: 14 × 16 = 224.
2. The right digit is 5.
3. 224 + 5 = 229.

**Decimal to hex.** Write 200 in hex.

1. How many sixteens fit in 200? 12 of them, because 12 × 16 = 192.
2. Left over: 200 − 192 = 8.
3. The digit for 12 is C, so 200 is $C8_{16}$.

## Your turn (faded example)

Write $7C_{16}$ in bits and in decimal.

1. The digit 7 in four bits is ___.
2. The digit C stands for ___, which in four bits is ___.
3. So the byte is ___.
4. In decimal: 7 × 16 = ___, and adding the value of C gives ___.

<details><summary>Answer</summary>

1. 0111.
2. 12, which is 1100.
3. 01111100.
4. 112, and 112 + 12 = 124.

</details>

## Say why

Why does each group of four bits make exactly one hex digit? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Four bits have 16 patterns.
- Hex has 16 digits, and a place is 16 times the one to its right.

</details>

## Practice

1. Which hex digit stands for the bits 1101?

<details><summary>Answer</summary>

D. The bits are worth 8 + 4 + 1 = 13, and D is the digit for 13.

</details>

2. Write the byte 00011100 in hex.

<details><summary>Answer</summary>

$1C_{16}$. The groups are 0001, which is 1, and 1100, which is 12, or C.

</details>

3. What comes after $9F_{16}$ when you add 1?

<details><summary>Answer</summary>

$A0_{16}$. F is the last digit, so the ones place goes back to 0 and the sixteens place goes up from 9 to A.

</details>

4. What is $FF_{16}$ in decimal, and what is special about it?

<details><summary>Answer</summary>

255. It is 15 × 16 + 15 = 240 + 15. All eight bits are 1, so it is the largest number a byte can hold.

</details>

5. Stretch. A hex number has four digits. How many bits is that, and what is the largest number it can hold?

<details><summary>Answer</summary>

Sixteen bits, four for each digit. The largest is $FFFF_{16}$, with all sixteen bits on, which is $2^{16} - 1 = 65{,}535$.

</details>

## Check yourself

1. How many bits does one hex digit stand for?
2. What value does the digit C have?
3. What is $10_{16}$ in decimal?

<details><summary>Answer</summary>

1. Four.
2. 12.
3. 16. It is one sixteen and no ones.

</details>

## Try it outside the lesson

**One thing to do today:** write your age in bits, then in hex. Then find a hex code somewhere around you. Wi-Fi boxes, error messages, and color pickers are good places to look.

**Worth keeping:** split the bits into fours, and write one digit for each four.

## Where this goes next

Hex is everywhere people need to read bits. In the next lesson you use it the way web pages and drawing programs do, to name a color. Later in this course, the machine you build stores its program as bytes, and each one fits in two hex digits.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
