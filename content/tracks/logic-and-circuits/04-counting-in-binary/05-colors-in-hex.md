---
id: logic-and-circuits.counting-in-binary.colors-in-hex
title: "Colors as hex codes"
summary: "Read and write the six-digit codes that web pages and drawing programs use for colors: one byte each for red, green, and blue."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: counting-in-binary
prerequisites: [logic-and-circuits.counting-in-binary.hexadecimal, invisible-world.colour-and-seeing.how-we-see]
sims: [hex-digits]
sources:
  - { title: "Wikipedia, Web colors", url: "https://en.wikipedia.org/wiki/Web_colors", license: "CC-BY-SA-4.0", use: reference }
  - { title: "MDN Web Docs, hex-color", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/hex-color", license: "CC-BY-SA-2.5", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - split a six-digit color code into its red, green, and blue bytes
> - say roughly what color a code makes before you see it
> - write the code for a color you want
> - say how many colors three bytes can name

## From earlier lessons

- From [Hexadecimal: four bits in one digit](./04-hexadecimal.md), unit 4: split the bits into fours, and write one digit for each four.
- From [How we see: light, eyes and three color sensors](../../invisible-world/09-colour-and-seeing/01-how-we-see.md), unit 4 of The invisible world: red and green light mixed together look yellow, because of how your eye's three kinds of color sensor respond.

What is hex F in ordinary numbers?

<details><summary>Answer</summary>

15.

</details>

## Start here

A room has a red lamp, a green lamp, and a blue lamp. Only the blue one is on. What color is the light in the room?

<details><summary>Answer</summary>

Blue. You already know this one: the color depends on which lamps are on. A color code says how bright each of three lights is.

</details>

Open a drawing program or a web page's settings and pick a color. Somewhere near the color you will see something like #3366CC.

It looks like a serial number. It is a recipe.

Which part of #3366CC says how much blue to use?

## The common wrong idea

"A color code is one big number, so a bigger code is a brighter color."

It is written as one string of digits, and bigger numbers often mean more of something.

A color code is three numbers written side by side. #0000FF is a strong, pure blue, and as one number it would be small. #FF0000 is a strong, pure red, and as one number it would be huge. Yet each is one light on full with the other two off. Read a code two digits at a time.

## The idea

**A color code is three bytes in hex: red, then green, then blue.**

Every dot on a screen is three tiny lights, one red, one green, and one blue. Each light's brightness is one byte, from 0, which is off, to 255, which is as bright as it goes. A byte is two hex digits, so a color is six:

| Digits | Light | In #3366CC | In decimal |
|---|---|---|---|
| 1st and 2nd | red | 33 | 51 |
| 3rd and 4th | green | 66 | 102 |
| 5th and 6th | blue | CC | 204 |

The # in front says "the next six digits are a color".

A few codes are worth knowing by sight:

| Code | Color | Why |
|---|---|---|
| #000000 | black | all three lights off |
| #FFFFFF | white | all three lights full |
| #FF0000 | red | only the red light |
| #00FF00 | green | only the green light |
| #0000FF | blue | only the blue light |
| #FFFF00 | yellow | red and green light together |
| #808080 | gray | all three at the same middle level |

These are lights, not paints. Adding more light makes a color lighter, so red light and green light together make yellow, and all three together make white. Red and green look yellow because your eye has only three kinds of color sensor, and the two lights together set them off much as yellow light does.

In each pair, the first digit does most of the work. It counts sixteens, so one step of it moves the light by 16. The second digit moves it by 1, which your eye can hardly see.

Three bytes can name 256 × 256 × 256 colors. That is 16,777,216.

## Play with it

[![Hex digits simulation](../../../sims/hex-digits/preview.png)](../../../sims/hex-digits/index.html?mode=color)

Open the sim: [A color as a hex code](../../../sims/hex-digits/index.html?mode=color)

The code starts at #000000, and the box at the top shows its color. Tap above a digit to raise it and below it to lower it. Under each pair is its value in decimal.

Try this:
1. Raise the first digit all the way to F. What color do you get, and what does the red value read?
2. Now raise the second digit to F. How much did the color change? How much did the red value change?
3. Before you touch anything, say what #FFFF00 will look like. Then make it.
4. Press **Back to black**. Make a code where all three pairs are the same, such as #606060, then another. What do codes like that have in common?
5. Press **Mystery color**. Get close by changing the first digit of each pair. Then use the second digits and the notes under them to match it exactly. Press **Show its code** only if you have to.
6. Match three more mystery colors. Try to say each code before you start.

## Worked example

What color is #3366CC?

1. Split it into pairs: 33, 66, CC.
2. Red is $33_{16}$, which is 3 × 16 + 3 = 51. That is low.
3. Green is $66_{16}$, which is 6 × 16 + 6 = 102. That is below the middle.
4. Blue is $CC_{16}$, which is 12 × 16 + 12 = 204. That is high.
5. Blue is the strongest by a long way, with some green and a little red. It is a medium blue.

You can skip the arithmetic for a quick read. Look at the first digit of each pair: 3, 6, C. Low red, some green, a lot of blue.

## Your turn (faded example)

You want a strong orange. Orange is full red, a bit more than half green, and no blue.

1. Full red is the pair ___.
2. A bit more than half of 255 is about 153. In hex, 153 is 9 × 16 + 9, so the pair is ___.
3. No blue is the pair ___.
4. The code is ___.

<details><summary>Answer</summary>

1. FF.
2. 99.
3. 00.
4. #FF9900.

</details>

## Say why

Why does the first digit of a pair change a color more than the second? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The first counts sixteens.
- The second counts ones.

</details>

## Practice

1. Which light is the strongest in #20B040?

<details><summary>Answer</summary>

Green. The pairs are 20, B0, and 40, and B0 is by far the largest.

</details>

2. What color is #00FFFF, and which lights make it?

<details><summary>Answer</summary>

A light blue-green called cyan. Green and blue are full, and red is off.

</details>

3. Put these in order from darkest to lightest: #C0C0C0, #404040, #808080.

<details><summary>Answer</summary>

#404040, #808080, #C0C0C0. All three are grays, because their pairs are equal, and more light means a lighter gray.

</details>

4. A code's blue pair is A0. What is the blue light's brightness in decimal?

<details><summary>Answer</summary>

160. A stands for 10, and 10 × 16 + 0 = 160.

</details>

5. Stretch. An old game console gave each light 5 bits where a modern screen gives it 8. How many colors could it show?

<details><summary>Answer</summary>

32,768. Five bits make 32 levels for each light, and 32 × 32 × 32 = 32,768.

</details>

## Check yourself

1. Which pair of digits in a color code is green?
2. What color is #FFFFFF?
3. Why does the first digit of a pair matter more than the second?

<details><summary>Answer</summary>

1. The middle pair, the 3rd and 4th digits.
2. White.
3. It counts sixteens, so one step of it changes the light by 16. The second digit changes it by 1.

</details>

## Try it outside the lesson

**One thing to do today:** find a color picker, in a drawing program or by searching for "color picker", and type in a code of your own. Then pick a color you like and read its code before you look at the numbers.

**Worth keeping:** a color code is red, green, and blue, one byte each, written in hex.

## Where this goes next

- [Text is numbers too](./06-text-as-numbers.md)

You can now count and convert in binary and read it in hex. In the next unit you will build a machine out of gates that adds two binary numbers. Go on to [Adding two bits](../05-a-machine-that-adds/01-adding-two-bits.md).

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
