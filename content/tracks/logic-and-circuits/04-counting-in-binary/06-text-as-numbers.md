---
id: logic-and-circuits.counting-in-binary.text-as-numbers
title: "Text is numbers too: ASCII and Unicode"
summary: "See how every letter, digit and picture character is stored as an agreed number, and read those numbers back."
level: 2
tags: [binary, hexadecimal, text, unicode]
track: logic-and-circuits
unit: counting-in-binary
prerequisites: [logic-and-circuits.counting-in-binary.hexadecimal, logic-and-circuits.counting-in-binary.why-two-digits]
sims: [text-codes]
sources:
  - { title: "Unicode Consortium, FAQ: UTF-8, UTF-16, UTF-32 and BOM (checked January 1, 2027)", url: "https://www.unicode.org/faq/utf_bom.html", license: "reference only", use: reference }
  - { title: "IETF RFC 3629, UTF-8 (checked January 1, 2027)", url: "https://www.rfc-editor.org/rfc/rfc3629", license: "reference only", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - turn short words into numbers and back using a table
> - say what ASCII and Unicode are
> - say why some characters take more than one byte

## From earlier lessons

- From [Hexadecimal: four bits in one digit](./04-hexadecimal.md), unit 4: two hex digits make one byte.
- From [Why two digits are enough](./01-why-two-digits.md), unit 4: each extra bit doubles the number of patterns.

How many patterns does a byte of 8 bits have?

<details><summary>Answer</summary>

256.

</details>

## Start here

First, one from daily life. You and a friend agree that 1 means A, 2 means B and 3 means C. What word is 3, 1, 2?

<details><summary>Answer</summary>

CAB. You already know this one: a shared table turns numbers into letters.

</details>

A computer holds only bits. So where are the letters in a message you send?

## The common wrong idea

"The digit 7 in a message is stored as the number 7."

It feels right because 7 is already a number.

Typed as text, 7 is a character like any other, and its agreed number is 55.

## The idea

**Every character is stored as a number that everyone has agreed on.**

**ASCII** is an older table of 128 numbers for English letters, digits, marks and a few controls such as "new line".

| Character | Number | Hex |
|---|---|---|
| space | 32 | 20 |
| 0 | 48 | 30 |
| A | 65 | 41 |
| B | 66 | 42 |
| a | 97 | 61 |
| b | 98 | 62 |

Letters and digits run in order: C is 67, and the digit 1 is 49. A small letter is its capital plus 32.

**Unicode** is the table that covers far more: other alphabets, symbols and picture characters. Its first 128 numbers are the same as ASCII's. Numbers are often written in hex after U+, so A is U+0041.

Unicode's numbers run far past 255, the most that one byte of eight bits can hold. **UTF-8** is a common way to store them: one byte for each ASCII character, and two to four bytes for the others ([Unicode Consortium](https://www.unicode.org/faq/utf_bom.html), checked January 1, 2027).

Both sides must use the same rules. Read with the wrong one, an é can show as two odd characters. UTF-8 stores é as two bytes, and the wrong rule reads each byte as a character of its own.

## Play with it

[![Text as numbers simulation](../../../sims/text-codes/preview.png)](../../../sims/text-codes/index.html)

Open the sim: [Text as numbers](../../../sims/text-codes/index.html)

Try this:
1. The box holds **Hi!**. Find the number for each of the three characters. Which of them is a capital, and what would its small letter's number be? Type it to check.
2. Press **Aa and 7**. Compare the eight bits shown for A with those for a. How many bits differ?
3. Pick a letter from your first name and use the table above to work out its number. Then type your name and check.
4. Press **Accents**. There are 6 characters. Why are there more bytes than that?
5. Press **A smile**. Which character takes the most bytes?

## Worked example

What does the list 66, 97, 100 spell?

1. 66 is B.
2. 97 is a.
3. 100 is the fourth small letter, three after a: d.
4. The word is "Bad".

## Your turn (faded example)

Write "Ab" as numbers.

1. A is $\square$.
2. b is the small form of B, which is 66, so b is $66 + \square = \square$.

<details><summary>Answer</summary>

A is 65. b is $66 + 32 = 98$.

</details>

## Say why

Why must both sides agree on a table to read text? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Only numbers are stored and sent.
- The table says which letter each number stands for.

</details>

## Practice

1. What is the number for the capital letter E?

<details><summary>Answer</summary>

A is 65 and E is four letters later, so 69.

</details>

2. How many bytes does the word "cat" take in UTF-8?

<details><summary>Answer</summary>

Three, one for each ASCII letter.

</details>

3. Why is "10" as text two numbers?

<details><summary>Answer</summary>

It is two characters, 1 and 0, stored as 49 and 48.

</details>

## Check yourself

1. What does ASCII list?
2. What does Unicode add?
3. How many bytes does UTF-8 use for an ASCII character?

<details><summary>Answer</summary>

1. A number for each of 128 characters: English letters, digits, marks and controls.
2. Numbers for the characters of many more writing systems, and symbols and picture characters.
3. One.

</details>

## Try it outside the lesson

**One thing to do today:** write a three-letter word as numbers, hand it to someone with the table, and see if they can read it. A hidden message like this is not secret: anyone with the table can read it.

**Worth keeping:** letters are stored as numbers both sides agree on.

## Where this goes next

- [Adding two bits](../05-a-machine-that-adds/01-adding-two-bits.md)
- [Colors as hex codes](./05-colors-in-hex.md), another use of bytes

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
