---
id: robots.robots-eye.find-a-color
title: "Find a color"
summary: "Count the pixels of one color, find where they are and turn the robot toward them."
level: 3
tags: [robots, python, images]
track: robots
unit: robots-eye
prerequisites: [robots.robots-eye.pixels-as-numbers, math.data-and-chance.averages, robots.sensing-the-world.follow-the-light]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - count pixels that pass a color test
> - find the average x of those pixels
> - steer the robot toward a colored card

## From earlier lessons

- From [Pixels are numbers](./02-pixels-as-numbers.md), unit 5: each color pixel is three numbers: red, green, and blue.
- From [Averages: mean, median and mode](../../math/09-data-and-chance/01-averages.md), unit 11 of Math: to find a mean, share the total equally.
- From [Follow the light](../04-sensing-the-world/03-follow-the-light.md), unit 4: sense, decide, move a little, and sense again.

Is a pixel with red 250, green 20, blue 20 red?

<details><summary>Answer</summary>

Yes.

</details>

## Start here

First, one from daily life. A friend holds up a red card over on your left. Which way do you turn your head to look at it?

<details><summary>Answer</summary>

To the left. You already know this one.

</details>

You hide your eyes while a friend holds up a red card somewhere in front of you. You open them. What two questions does your brain answer almost at once?

## The common wrong idea

"Red is (255, 0, 0), so test for exactly that." A real camera almost never gives exact values. Shadow, lamp light and distance all change them. Test for a **range**: a lot of red and not much of the others.

## The idea

Two questions, two numbers:

1. **Is it there?** Count the pixels that pass the test.
2. **Where?** Add up their x values and divide by the count. That is the average x, the middle of the red patch from left to right.

```python
pic = takePicture()
count = 0
total = 0
for pixel in getPixels(pic):
    if getRed(pixel) > 150 and getGreen(pixel) < 90 and getBlue(pixel) < 90:
        count = count + 1
        total = total + getX(pixel)
if count > 0:
    print("middle of the red is at x =", total / count)
else:
    print("no red")
```

Check `count > 0` first. Dividing by zero is an error.

Compare the average x with half the width, `getWidth(pic) / 2`. Smaller means the red is to the **left**.

**With a real robot:** run `show(takePicture())`, click on your card in the picture window to read its numbers, and set your test around them.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=camera)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=camera)

The yard has red, green and blue cards.

Try this:
1. Run the program and compare the average x with 16, half the width.
2. Change the test to find the green card. Which way must the robot face?
3. Put the hunting program from the worked example in, then press Run.

## Worked example

Search for red and drive up to it.

```python
while timeRemaining(30):
    pic = takePicture()
    count = 0
    total = 0
    for pixel in getPixels(pic):
        if getRed(pixel) > 150 and getGreen(pixel) < 90 and getBlue(pixel) < 90:
            count = count + 1
            total = total + getX(pixel)
    middle = getWidth(pic) / 2
    if count == 0:
        turnLeft(0.5, 0.2)
    elif total / count < middle - 3:
        turnLeft(0.3, 0.1)
    elif total / count > middle + 3:
        turnRight(0.3, 0.1)
    elif count < getWidth(pic) * getHeight(pic) / 4:
        forward(0.5, 0.5)
    else:
        break
stop()
```

1. No red in view: turn and look again.
2. Red is off to one side: turn a little toward it.
3. Red is centered but small: drive closer.
4. Red fills a quarter of the picture: `break` leaves the loop.

This is the light follower again, with a picture in place of two sensors. On a real robot use a wider margin than 3, since its picture is 256 wide.

## Your turn (faded example)

A picture is 256 wide and the average x of the red pixels is 200.

```text
middle = ____
the red is to the ____ so turn ____
```

<details><summary>Answer</summary>

The middle is 128. 200 is bigger, so the red is to the right and the robot turns right.

</details>

## Say why

Why does the average x of the matching pixels help the robot steer? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The count says the color is there.
- The average x says which side it is on.

</details>

## Practice

1. Red pixels have x values 4, 5 and 6. What is the average?

<details><summary>Answer</summary>

$(4 + 5 + 6) \div 3 = 5$.

</details>

2. The count is 0. What goes wrong if you print `total / count` anyway?

<details><summary>Answer</summary>

Dividing by zero is an error, and the program stops.

</details>

3. Write the test for a blue card.

<details><summary>Answer</summary>

For example `getBlue(pixel) > 150 and getRed(pixel) < 90 and getGreen(pixel) < 120`. The exact limits come from reading your card's pixels.

</details>

4. Two red cards are in view, one far left and one far right. Where does the average x land, and what does the robot do?

<details><summary>Answer</summary>

Near the middle, between them, where there is no card. It may drive forward into the gap. A better program would look at each half of the picture separately and pick the half with more red.

</details>

## Check yourself

1. What does the count tell you?
2. What does the average x tell you?
3. Why test a range instead of an exact color?

<details><summary>Answer</summary>

1. Whether the color is there and roughly how big it looks.
2. How far left or right it is.
3. Real pictures vary with light and distance.

</details>

## Try it outside the lesson

**One thing to do today:** look for one color in the room and say whether most of it is to your left, your right or ahead.

**Worth keeping:** count the matching pixels to learn if it is there, and average their x to learn where.

## Where this goes next

- [Robots that decide](../06-robots-that-decide/index.md): put your senses and choices together.

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
