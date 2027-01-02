---
id: coding.lists-and-text.loops-inside-loops
title: "Loops inside loops"
summary: "Put one loop inside another to work through rows and columns, and keep a grid as a list of lists."
level: 3
tags: [coding, python, loops, lists]
track: coding
unit: lists-and-text
prerequisites: [coding.lists-and-text.working-with-text, coding.loops-and-patterns.repeat-inside-repeat, coding.lists-and-text.lists]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, 5.1.4 Nested List Comprehensions", url: "https://docs.python.org/3/tutorial/datastructures.html#nested-list-comprehensions", license: "PSF-2.0", use: reference }
  - { title: "Python FAQ, How do I create a multidimensional list?", url: "https://docs.python.org/3/faq/programming.html#how-do-i-create-a-multidimensional-list", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - predict how many times the inside of a nested loop runs
> - print a table with rows and columns
> - keep a board as a list of lists and reach a square with two indexes

## From earlier lessons

- From [Working with text](./03-working-with-text.md), unit 8: a string method hands back new text, so store it if you want to keep it.
- From [A repeat inside a repeat](../02-loops-and-patterns/04-a-repeat-inside-a-repeat.md), unit 2: the inside repeat does all its passes on every outside pass.
- From [Lists: many values, one name](./01-lists.md), unit 8: two names can point to the same list.

Repeat 2 times: repeat 5 times: clap. How many claps?

<details><summary>Answer</summary>

10.

</details>

## Start here

You brush your teeth twice a day. In 7 days, is that 9 times or 14? You already know this one: 14, because each of the 7 days has its own two.

A clock's second hand goes around 60 times for every one turn of the minute hand. How many seconds does the clock count in an hour? Which hand is the "inside" loop?

## The common wrong idea

"Two loops of 3 run 6 times."

It feels right because 3 and 3 make 6. When one loop is **inside** the other, the inner loop runs all the way through for every single step of the outer loop. That is 3 × 3 = 9 times.

## The idea

```python
for row in range(3):
    for col in range(3):
        print(row, col)
```

It prints:

```text
0 0
0 1
0 2
1 0
1 1
1 2
2 0
2 1
2 2
```

Read the output like the clock. `row` is the minute hand: it moves slowly. `col` is the second hand: it goes all the way around before `row` moves once.

`print` normally ends with a new line. `end=""` tells it not to, so a row can be built piece by piece. An empty `print()` then ends the row.

```python
for row in range(1, 4):
    for col in range(1, 4):
        print(row * col, end=" ")
    print()
```

It prints:

```text
1 2 3 
2 4 6 
3 6 9 
```

A **grid** is a list whose items are lists. Each inner list is one row.

```python
board = [
    ["X", "O", "X"],
    [" ", "X", "O"],
    ["O", " ", "X"],
]
print(board[0])
print(board[1][2])
print(len(board), len(board[0]))
```

It prints:

```text
['X', 'O', 'X']
O
3 3
```

`board[1]` is the second row. `board[1][2]` is the third square of that row. The row comes first, then the column.

`["."] * 3` makes `[".", ".", "."]`. Putting one list into a grid twice does not copy it. Both rows are the same list, so a change in one shows in both.

```python
row = ["."] * 3
grid = [row, row]
grid[0][1] = "X"
print(grid)
```

It prints:

```text
[['.', 'X', '.'], ['.', 'X', '.']]
```

Two loops visit every square:

```python
board = [["X", "O", "X"], [" ", "X", "O"], ["O", " ", "X"]]
count = 0
for row in board:
    for square in row:
        if square == "X":
            count += 1
print(count)
```

It prints:

```text
4
```

## Play with it

[![Code pad simulation, loops inside loops](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=grids)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=grids)

Try this:
1. Press **Step** and watch `row` and `col`. Which one changes more often?
2. Change the program so `count_in(grid, mark)` counts how many squares hold `mark`.
3. Write `show(grid)` so it prints each row on its own line with no brackets or quotes. Press **Check my work**.

**Unit 8 problems.** You have reached the end of the unit. The pad below has problems that use what the whole unit taught, each with a check. Write them without looking back, then go back for anything you needed.

Open the sim: [Unit 8 problems](../../../sims/code-pad/index.html?mode=unit8)

## Worked example

Draw a triangle of stars 4 rows tall.

```python
for row in range(1, 5):
    for star in range(row):
        print("*", end="")
    print()
```

It prints:

```text
*
**
***
****
```

1. The outer loop counts the rows, 1 to 4.
2. The inner loop's length depends on the outer loop's name: row 1 prints 1 star, row 4 prints 4. An inner loop may use the outer loop's value.
3. The empty `print()` belongs to the outer loop. It runs once per row, after the stars.
4. The inside ran 1 + 2 + 3 + 4 = 10 times.

## Your turn (faded example)

Finish the program so it finds every pair of dice that adds up to 7.

```text
for first in range(1, 7):
    for second in ______:
        if ______ == 7:
            print(first, second)
```

<details><summary>Answer</summary>

```python
for first in range(1, 7):
    for second in range(1, 7):
        if first + second == 7:
            print(first, second)
```

It prints:

```text
1 6
2 5
3 4
4 3
5 2
6 1
```

The inside runs 36 times, once for each way two dice can land. Six of them add up to 7, which is why 7 is the most common roll.

</details>

## Say why

Why does a grid need two indexes? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- One picks the row, which is itself a list.
- The other picks the place inside that row.

</details>

## Practice

1. How many lines does this print?

```python
for a in range(4):
    for b in range(5):
        print(a, b)
```

2. With `grid = [[1, 2, 3], [4, 5, 6]]`, what are `grid[1][0]`, `grid[0][2]`, and `len(grid[1])`?
3. Print a 3 by 5 rectangle of `#`.
4. Add up every number in `[[1, 2, 3], [4, 5, 6], [7, 8, 9]]` with two loops.
5. A tricky one. You want a 2 by 3 grid of zeros. What does this print, and why?

```python
row = [0, 0, 0]
grid = [row, row]
grid[0][0] = 5
print(grid)
```

<details><summary>Answer</summary>

1. 4 × 5 = 20 lines.
2. 4, 3, and 3.
3. Three rows of five:

```python
for row in range(3):
    for col in range(5):
        print("#", end="")
    print()
```

It prints:

```text
#####
#####
#####
```

4. The total pattern, with an inner loop:

```python
total = 0
for row in [[1, 2, 3], [4, 5, 6], [7, 8, 9]]:
    for n in row:
        total += n
print(total)
```

It prints:

```text
45
```

5. It prints:

```text
[[5, 0, 0], [5, 0, 0]]
```

Both rows are the **same** list under two positions, like the two names in the first lesson of this unit. Make each row separately:

```python
grid = []
for r in range(2):
    grid.append([0, 0, 0])
grid[0][0] = 5
print(grid)
```

It prints:

```text
[[5, 0, 0], [0, 0, 0]]
```

</details>

## Check yourself

1. An outer loop runs 6 times and an inner loop 4 times. How many times does the inside run?
2. In `board[2][0]`, which number is the row?
3. What does `end=""` do in `print`?

<details><summary>Answer</summary>

1. 24.
2. The first one, 2.
3. It stops `print` from starting a new line afterward.

</details>

## Try it outside the lesson

Today, write a small times table by hand, finishing one row before you start the next.

**Worth keeping:** the inner loop runs all the way through for each step of the outer loop.

## Where this goes next

- [Dictionaries: look it up by name](../09-keeping-and-finding-data/01-dictionaries.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
