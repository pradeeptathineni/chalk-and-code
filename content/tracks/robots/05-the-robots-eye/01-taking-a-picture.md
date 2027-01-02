---
id: robots.robots-eye.taking-a-picture
title: "Take a picture"
summary: "Take and show a picture, and locate any pixel by its x and y numbers."
level: 1
tags: [robots, python, images]
track: robots
unit: robots-eye
prerequisites: [robots.sensing-the-world.light-numbers, math.graphs-and-functions.the-coordinate-plane, math.number-sense.multiplication-as-area]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - use `takePicture` and `show`
> - find a pixel with x and y
> - work out how many pixels a picture has

## From earlier lessons

- From [Light as numbers](../04-sensing-the-world/01-light-numbers.md), unit 4: a sensor turns light into a number.
- From [The coordinate plane](../../math/08-graphs-and-functions/01-the-coordinate-plane.md), unit 8 of Math: a point is named across first, then up.
- From [Multiplication as area](../../math/01-number-sense/04-multiplication-as-area.md), unit 1 of Math: equal rows are counted by multiplying.

4 rows of 6 squares make how many?

<details><summary>Answer</summary>

24.

</details>

## Start here

First, one from daily life. On a page of writing, is the first line near the top or the bottom?

<details><summary>Answer</summary>

Near the top. You already know this one. Pictures are counted from the top too.

</details>

Look closely at a screen with a magnifying glass, or zoom far into a photo. What do you see? How does a smooth picture get made from that?

## The common wrong idea

"The robot sees a chair and a door, as I do." The camera gives it a grid of numbers. Nothing in the picture says "door" until a program works it out.

## The idea

A picture is a grid of tiny squares called **pixels**.

```python
pic = takePicture()
show(pic)
print(getWidth(pic), getHeight(pic))
```

The Scribbler's camera gives pictures 256 pixels wide and 192 high. The robot yard uses a tiny 32 by 24 so you can see each square.

Each pixel has an address:

- `x` counts across from the left, starting at 0
- `y` counts **down** from the top, starting at 0

So `getPixel(pic, 0, 0)` is the top left corner. In a picture 32 wide, the last x is 31.

`takePicture("gray")` gives a picture in shades of gray. It holds fewer numbers, so it arrives from a real robot faster.

A real robot takes a moment to send a picture. Ask anyone before you take one with them in it.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=camera)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=camera)

Run the program. The robot's picture appears in the top corner of the yard.

Try this:
1. Drag the robot nearer the red card and run again. How does the red patch change?
2. Press **Turn robot 45°** twice and run. What does the camera see now?
3. Change `takePicture()` to `takePicture("gray")`. The red pixel count drops to 0. A gray picture keeps only how light or dark each pixel is. Why can the program no longer find the red card?

## Worked example

How many pixels are in a 256 by 192 picture?

1. There are 192 rows with 256 pixels in each.
2. $256 \times 192 = 49152$ pixels.
3. A color pixel stores 3 numbers, so $49152 \times 3 = 147456$ numbers.
4. A gray pixel stores 1, so a gray picture needs only 49152.
5. The bottom right pixel is `getPixel(pic, 255, 191)`. Counting starts at 0, so each number is one less than the size.

**Paper version:** draw an 8 by 8 grid, shade a simple face and label x and y. Read one pixel's address to a partner and let them shade it on their own grid.

## Your turn (faded example)

In a 32 by 24 picture, give the address of the bottom right pixel.

```text
getPixel(pic, ____, ____)
```

<details><summary>Answer</summary>

`getPixel(pic, 31, 23)`. Counting starts at 0, so the last address is one less than the size.

</details>

## Say why

Why does a picture take so many numbers? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Every pixel needs its own.
- There are width times height pixels, and each may need several numbers.

</details>

## Practice

1. How many pixels are in the yard's 32 by 24 picture?

<details><summary>Answer</summary>

$32 \times 24 = 768$.

</details>

2. Where is `getPixel(pic, 16, 0)` in the yard's picture?

<details><summary>Answer</summary>

In the top row, just right of the middle.

</details>

3. How many times as many pixels does the real camera have as the yard's?

<details><summary>Answer</summary>

$49152 \div 768 = 64$ times.

</details>

4. Turning left in place, the red card slides across the picture. Which way does it slide, and why?

<details><summary>Answer</summary>

To the right. The camera's view swings left, so things that were in the middle end up on the right side.

</details>

## Check yourself

1. What is a pixel?
2. Where is pixel (0, 0)?
3. Does y grow upward or downward?

<details><summary>Answer</summary>

1. One small square of a picture.
2. The top left corner.
3. Downward.

</details>

## Try it outside the lesson

**One thing to do today:** pick a photo and say roughly where one thing in it is: how far across from the left, and how far down from the top.

**Worth keeping:** x counts across from the left and y counts down from the top, both starting at 0.

## Where this goes next

- [Pixels are numbers](./02-pixels-as-numbers.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
