---
id: coding.drawing-and-games.a-chart-from-a-table
title: "A bar chart from a table"
summary: "Read numbers from a table, scale them to fit the board, and draw one bar for each with the turtle."
level: 3
tags: [coding, python, turtle, data]
track: coding
unit: drawing-and-games
prerequisites: [coding.keeping-and-finding-data.reading-a-table, coding.drawing-and-games.functions-that-draw, coding.lists-and-text.walking-through-a-list]
sims: [code-pad]
sources:
  - { title: "Python Standard Library, turtle", url: "https://docs.python.org/3/library/turtle.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - turn a column of numbers into bar heights that fit the board
> - draw one bar for each row of a table and label it
> - say why the bars stand on the same line, starting at zero

## From earlier lessons

- From [Reading a table of data](../09-keeping-and-finding-data/02-reading-a-table.md), unit 9: a value read from a text table is text, so turn it into a number before you calculate.
- From [Functions that draw](./02-functions-that-draw.md), unit 11: a function can draw the same shape with different numbers, and `pen.goto(x, y)` moves the pen to a point, where the middle of the board is (0, 0).
- From [Walking through a list](../08-lists-and-text/02-walking-through-a-list.md), unit 8: start a best-so-far with the first item.

What does int("12") + 3 give?

<details><summary>Answer</summary>

15.

</details>

## Start here

Four friends stack blocks: 3, 6, 2, and 5. Who has the tallest stack, and who has half as many blocks as that? You already know this one: you compared the heights.

A **bar chart** does the same with numbers from a table, so the eye can compare them at once.

## The common wrong idea

"Make each bar as many steps tall as its number."

It feels right because the number and the height then match. But a turtle step is tiny. A value of 12 makes a bar you can hardly see, and a value of 5,000 runs far off the board. The chart needs one **scale**: one rule that turns every number into a height.

## The idea

Give the largest value the tallest bar the board has room for, and every other value its share of that height. With 300 steps of room:

```python
def bar_height(value, most):
    return value * 300 / most

print(bar_height(20, 20), bar_height(10, 20), bar_height(5, 20))
```

It prints:

```text
300.0 150.0 75.0
```

A value half the largest gets a bar half as tall. Every bar uses the same `most`, so the bars can be compared.

The rest is work you have done before. Split the table into rows, as in [Reading a table](../09-keeping-and-finding-data/02-reading-a-table.md), and turn each number into an `int`. Find the largest with a best-so-far loop. Then, for each row, draw a rectangle and move right.

All the bars start on the same line, and that line stands for zero. If a chart starts its bars at 10, a bar for 12 looks a third as tall as a bar for 16, though 12 is three quarters of 16.

## Play with it

[![Code pad simulation, a chart from a table](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=chart)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=chart)

Try this:
1. Press **Run**. The bars are only a few steps tall. Find the two functions that need work.
2. Finish `biggest` with a best-so-far loop, and `bar_height` so the largest value gets 300.
3. Label each bar: lift the pen, `goto` a spot under the bar, and `pen.write(row["name"], align="center")`. Press **Check my work**.
4. Change one number in the table to 200 and run it. What happens to the other bars, and why?

## Worked example

The table says Chess has 12 members and Art, the largest, has 20.

1. `most` is 20.
2. Chess: 12 × 300 ÷ 20 = 180 steps tall.
3. The bar's bottom is at y = −150, so its top is at −150 + 180 = 30.
4. The next bar starts 95 steps to the right.

## Your turn (faded example)

The largest value is 40 and the tallest bar is 200 steps.

| Value | Height |
|---|---|
| 40 | 200 |
| 20 | ___ |
| 10 | ___ |

<details><summary>Answer</summary>

20 is half of 40, so 100 steps. 10 is a quarter of 40, so 50 steps.

</details>

## Say why

Why must every bar use one scale and start at zero? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The heights then stand in the same ratio as the numbers.
- A shifted start or a second scale breaks that.

</details>

## Practice

1. With `most` 60 and room for 300 steps, how tall is the bar for 12?
2. Write `bar_height(value, most, room)` so the tallest bar can be any size.
3. Every value in a table is doubled. How does the chart change?

<details><summary>Answer</summary>

1. 12 × 300 ÷ 60 = 60 steps.
2. Return the share of the room:

```python
def bar_height(value, most, room):
    return value * room / most

print(bar_height(12, 60, 200))
```

It prints:

```text
40.0
```

3. Not at all. The largest doubles too, so each bar keeps its share.

</details>

## Check yourself

1. What is the scale in a chart?
2. Why must every bar use the same `most`?
3. What does the line under the bars stand for?

<details><summary>Answer</summary>

1. The one rule that turns each number into a height.
2. Otherwise two bars of the same height could stand for different numbers.
3. Zero.

</details>

## Try it outside the lesson

Find a bar chart in a book or a news story. Look at where its bars start. If they don't start at zero, say how that changes what you first saw.

**Worth keeping:** one scale for every bar, and bars that start at zero.

## Where this goes next

- [A programmer's tools](../12-a-programmers-tools/index.md)

## Sources and credits

The table, programs, and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
