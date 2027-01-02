---
id: coding.under-the-hood.recursion-that-draws
title: "Recursion that draws"
summary: "Draw a tree with a function that calls itself twice, count how fast the calls multiply, and learn the rule that keeps the pen from getting lost."
level: 3
tags: [coding, python, recursion, turtle, drawing]
track: coding
unit: under-the-hood
prerequisites: [coding.under-the-hood.recursion, coding.drawing-and-games.functions-that-draw, coding.under-the-hood.counting-steps, coding.drawing-and-games.draw-with-the-turtle]
sims: [code-pad]
sources:
  - { title: "Python documentation, turtle", url: "https://docs.python.org/3/library/turtle.html", license: "reference only", use: reference }
audience: ["grades 7–8 and up"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - draw a branching shape with a function that calls itself twice
> - say why each call must leave the pen where it found it
> - count the calls a branching function makes, and how they grow with each level
> - tell how deep the calls go from how many there are

## From earlier lessons

- From [Functions that call themselves](./03-recursion.md), unit 14: a function that calls itself needs a stopping case and a step toward it.
- From [Functions that draw](../11-drawing-and-games/02-functions-that-draw.md), unit 11: a drawing function that ends where it began is safe to use again.
- From [Counting steps](./02-counting-steps.md), unit 14: what matters is how the work grows.
- From [Draw with the turtle](../11-drawing-and-games/01-draw-with-the-turtle.md), unit 11: the turtle turns by how far it swings from straight ahead.

What two things must a function that calls itself have?

<details><summary>Answer</summary>

A stopping case and a step toward it.

</details>

## Start here

A branch splits into 2 smaller branches, and each of those splits into 2. How many of the smallest branches are there? You already know this one: 4.

Break a floret off a head of broccoli and look at it. It's a small head of broccoli. Break a piece off that, and you have a smaller one again. A fern leaf and a tree in winter are built the same way.

Suppose you wanted the turtle to draw a tree with 31 branches. How many lines of Python do you think it takes? Write down a guess.

## The common wrong idea

"A more complicated picture needs a longer program."

That's true when you draw every line yourself. Thirty-one branches would be thirty-one `forward` lines, with turns between them.

A tree isn't thirty-one separate things, though. It's one rule used again and again: a branch, with two smaller trees on its end. Write the rule once and let it call itself. The program in this lesson is the same length for 31 branches as for 1,023.

## The idea

**The rule for a tree.** Draw a trunk. Turn left and draw a smaller tree. Turn right and draw another smaller tree. Then go back down the trunk.

```python
import turtle

pen = turtle.Turtle()
pen.left(90)


def tree(size, depth):
    if depth == 0:
        return
    pen.forward(size)
    pen.left(25)
    tree(size * 0.7, depth - 1)
    pen.right(50)
    tree(size * 0.7, depth - 1)
    pen.left(25)
    pen.backward(size)


tree(80, 5)
```

The turtle starts out facing right, so `pen.left(90)` points it up before the trunk is drawn. `depth` counts how many more levels of branches there are to draw. When it reaches 0 the function returns without drawing: that's the stopping case.

**Leave the pen as you found it.** Follow one call. It goes forward, turns 25 left, then 50 right, then 25 left, and comes back. The turns cancel and the steps cancel. So when a call finishes, the pen is on the same spot, facing the same way, as when the call began.

Every call keeps this promise, and every call relies on it. After the left-hand tree is drawn, the pen is back at the top of the trunk, ready for the right-hand one. Break the promise in one place and every branch after it is drawn from the wrong spot.

**Counting the calls.** A call with `depth` 0 is one call. Every other call makes two more.

| depth | calls | branches drawn |
|---|---|---|
| 0 | 1 | 0 |
| 1 | 3 | 1 |
| 2 | 7 | 3 |
| 3 | 15 | 7 |
| 5 | 63 | 31 |
| 10 | 2,047 | 1,023 |

Each extra level doubles the calls and adds 1, because the new first call runs the whole smaller tree twice, and is one call itself. This is faster growth than anything in [Counting steps](./02-counting-steps.md). At depth 20 there are over two million calls.

**Many calls, but not deep.** The calls don't all wait at once. With `tree(80, 5)` there are 63 calls in all, but never more than 6 unfinished at one moment: one for each level. The pen finishes the whole left side before it starts the right. So a tree can make thousands of calls and stay far from `RecursionError`.

## Play with it

[![Code pad simulation, a tree that draws itself](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=branches)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=branches)

Try this:
1. Press **Run**. The tree only grows to one side, and the program prints 6. Why 6?
2. Add the missing call where the comment says. Run it again. How many calls now? Press **Check my work**.
3. Change the 5 in `tree(80, 5)` to 6, then 7, then 8. Predict the number of calls each time before you run it.
4. Change the turns to 40, 80, and 40. Then change 0.7 to 0.6. Which change makes the tree wider, and which makes it shorter?
5. Delete the line `pen.backward(size)` and run it. What happened to the promise?
6. Put the line back. Add `pen.pensize(depth)` just before `pen.forward(size)`. What does it do to the trunk and the twigs?

**Unit 13 problems.** You have reached the end of the unit. The pad below has problems that use what the whole unit taught, each with a check. Write them without looking back, then go back for anything you needed.

Open the sim: [Unit 13 problems](../../../sims/code-pad/index.html?mode=unit13)

## Worked example

**A bush splits three ways at every branch. How many calls does it take at depth 3?**

1. Count level by level. The first call is 1.
2. It makes 3 calls. Each of those makes 3, which is 9. Each of those makes 3, which is 27.
3. Add the levels: $1 + 3 + 9 + 27 = 40$.

The calls at the last level have `depth` 0 and draw nothing, so the bush has $1 + 3 + 9 = 13$ branches.

## Your turn (faded example)

**The two-way tree is run with depth 4. How many calls, and how many branches?**

1. The levels are 1, 2, ___, ___, and ___ calls.
2. Together that is ___ calls.
3. The last level draws nothing, so the branches are 1 + 2 + ___ + ___ = ___.

<details><summary>Answer</summary>

1. 1, 2, 4, 8, and 16.
2. $1 + 2 + 4 + 8 + 16 = 31$ calls.
3. $1 + 2 + 4 + 8 = 15$ branches.

</details>

## Say why

Why must each call put the pen back? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The next branch starts from wherever the pen is left.
- Put back, every branch starts from the right place.

</details>

## Practice

1. How many calls does the two-way tree make at depth 7?

<details><summary>Answer</summary>

255. Depth 5 takes 63. Depth 6 is double that and 1 more, 127. Depth 7 is double that and 1 more, 255.

</details>

2. A tree starts with a trunk of 80 and each branch is half the one before. How long are the shortest branches at depth 5?

<details><summary>Answer</summary>

5. The lengths go 80, 40, 20, 10, 5: one for each of the five levels that draw.

</details>

3. Why must each call bring the pen back to where it started?

<details><summary>Answer</summary>

The call that made it is waiting to carry on from that spot. After the left-hand tree, it turns and draws the right-hand one from the top of its own trunk. If the pen is somewhere else, the right-hand tree and everything after it lands in the wrong place.

</details>

4. This function calls itself once. What is its stopping case, and how many lines does `spiral(30)` draw?

```python
import turtle

pen = turtle.Turtle()


def spiral(size):
    if size < 5:
        return
    pen.forward(size)
    pen.left(90)
    spiral(size - 5)


spiral(30)
```

<details><summary>Answer</summary>

It stops when `size` is less than 5. It draws 6 lines, of 30, 25, 20, 15, 10, and 5. The next call has a size of 0 and returns.

</details>

5. One function calls itself once at each level. Another calls itself twice. Each starts at depth 11 and stops at depth 0. How many calls does each make?

<details><summary>Answer</summary>

The first makes 12: one for each depth from 11 down to 0. The second makes 4,095, because the calls double at every level.

</details>

6. During `tree(80, 8)`, what is the largest number of calls that are unfinished at the same moment?

<details><summary>Answer</summary>

9: one for each depth from 8 down to 0. The tree makes 511 calls in all, but each finishes before its neighbor starts.

</details>

## Check yourself

1. What promise does each call of `tree` keep?
2. What does one more level do to the number of calls in a two-way tree?
3. Which is bigger for a tree: the number of calls, or how deep they go?

<details><summary>Answer</summary>

1. It leaves the pen on the spot, and facing the way, it found it.
2. It doubles them and adds 1.
3. The number of calls. They grow by doubling, while the depth grows by 1 for each level.

</details>

## Try it outside the lesson

Today, draw a tree on paper by one rule: a branch with two smaller branches on its end, three levels deep.

**Worth keeping:** each call should leave the pen where it found it, facing the same way.

## Where this goes next

- [Unit 14: Objects and files](../14-objects-and-files/index.md)
- [Your own program](../15-your-own-program/index.md)
- Back to the [Coding track](../index.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
