---
id: robots.robots-eye.pixels-as-numbers
title: "Pixels are numbers"
summary: "Read a pixel's red, green and blue numbers and change pixels with a loop."
level: 2
tags: [robots, python, images, color]
track: robots
unit: robots-eye
prerequisites: [robots.robots-eye.taking-a-picture, invisible-world.colour-and-seeing.how-we-see, invisible-world.colour-and-seeing.mixing-colours, math.data-and-chance.averages]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - read red, green and blue from a pixel
> - describe a color as three numbers from 0 to 255
> - change every pixel with a loop

## From earlier lessons

- From [Take a picture](./01-taking-a-picture.md), unit 5: x counts across from the left and y counts down from the top, both starting at 0.
- From [How we see: light, eyes and three color sensors](../../invisible-world/09-colour-and-seeing/01-how-we-see.md), unit 4 of The invisible world: your eye's cones tell colors apart.
- From [Mixing light and mixing paint: why screens and printers use different colors](../../invisible-world/09-colour-and-seeing/02-mixing-colours.md), unit 4 of The invisible world: adding red and green light makes yellow.
- From [Averages: mean, median and mode](../../math/09-data-and-chance/01-averages.md), unit 11 of Math: to find a mean, share the total equally.

Which pixel is at x = 0, y = 0?

<details><summary>Answer</summary>

The top left one.

</details>

## Start here

First, one from daily life. A phone screen is switched off, so it gives no light at all. What color does it look?

<details><summary>Answer</summary>

Black, or very dark. You already know this one.

</details>

A screen has no yellow lights in it, yet it shows yellow. What could it be using?

## The common wrong idea

"Mixing red and green light gives brown, like paint." Paint takes light away. A screen **adds** light, and red plus green light looks yellow.

## The idea

Each color pixel holds three numbers from 0 to 255: how much **red**, **green** and **blue**.

| (red, green, blue) | Looks like |
|---|---|
| (255, 0, 0) | red |
| (0, 255, 0) | green |
| (255, 255, 0) | yellow |
| (0, 0, 0) | black |
| (255, 255, 255) | white |
| (128, 128, 128) | gray |

```python
pic = takePicture()
pixel = getPixel(pic, 16, 12)
print(getRed(pixel), getGreen(pixel), getBlue(pixel))
```

`getPixels(pic)` hands you every pixel in turn. `setColor` changes one:

```python
for pixel in getPixels(pic):
    if getRed(pixel) > 150 and getGreen(pixel) < 90:
        setColor(pixel, makeColor(255, 255, 0))
show(pic)
```

One way to get a gray value is the average of the three: $(r + g + b) \div 3$.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=camera)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=camera)

Add the lines above to the program in the yard.

Try this:
1. Print the three numbers of the middle pixel. Turn the robot and print again.
2. Paint every red pixel yellow.
3. Make a negative, a picture with every color number flipped: for every pixel, use `makeColor(255 - getRed(pixel), 255 - getGreen(pixel), 255 - getBlue(pixel))`.

## Worked example

A pixel reads (200, 100, 30).

1. The largest number is red, so it leans red.
2. Green is half of 200 and blue is small, so it looks orange.
3. Its gray value is $(200 + 100 + 30) \div 3 = 110$.
4. In the negative it becomes $(255 - 200, 255 - 100, 255 - 30) = (55, 155, 225)$, a light blue.

## Your turn (faded example)

A pixel reads (30, 180, 90).

```text
strongest color: ____
gray value: (30 + 180 + 90) / 3 = ____
```

<details><summary>Answer</summary>

Green is strongest. The gray value is $300 \div 3 = 100$.

</details>

## Say why

Why are three numbers enough for a pixel? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The screen adds red, green, and blue light.
- Your eye has three kinds of color sensor to match.

</details>

## Practice

1. Give the numbers for pure blue.

<details><summary>Answer</summary>

(0, 0, 255).

</details>

2. What gray value does (90, 90, 90) have?

<details><summary>Answer</summary>

90\. Equal numbers are already gray.

</details>

3. Why is the test for red `getRed(pixel) > 150 and getGreen(pixel) < 90`, not only `getRed(pixel) > 150`?

<details><summary>Answer</summary>

White (255, 255, 255) and yellow (255, 255, 0) also have a lot of red. Asking for little green rules them out.

</details>

4. Write a loop that turns a picture into black and white only: white if the gray value is over 127, black otherwise.

<details><summary>Answer</summary>

`for pixel in getPixels(pic):` then `g = (getRed(pixel) + getGreen(pixel) + getBlue(pixel)) / 3`, then `if g > 127:` `setColor(pixel, makeColor(255, 255, 255))`, `else:` `setColor(pixel, makeColor(0, 0, 0))`, and `show(pic)` after the loop.

</details>

## Check yourself

1. What three colors make each pixel?
2. What is the biggest value one of them can have?
3. What color is (0, 0, 0)?

<details><summary>Answer</summary>

1. Red, green and blue.
2. The answer is 255.
3. Black.

</details>

## Try it outside the lesson

**One thing to do today:** pick a color you can see and guess its red, green and blue numbers, each from 0 to 255.

**Worth keeping:** each color pixel is three numbers: red, green and blue.

## Where this goes next

- [Find a color](./03-find-a-color.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
