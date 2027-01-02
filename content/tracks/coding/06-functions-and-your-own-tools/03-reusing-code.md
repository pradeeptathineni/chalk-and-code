---
id: coding.functions-and-tools.reusing-code
title: "Reusing your code"
summary: "Test small functions, save them in a file, and import them into other programs."
level: 3
tags: [coding, python, functions, modules]
track: coding
unit: functions-and-tools
prerequisites: [coding.functions-and-tools.inputs-and-outputs, coding.from-blocks-to-python.variables]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, Modules", url: "https://docs.python.org/3/tutorial/modules.html", license: "PSF-2.0", use: reference }
  - { title: "The Python Standard Library, random", url: "https://docs.python.org/3/library/random.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - build one function from another
> - check a function with `assert`
> - import your own file and a module that comes with Python

## From earlier lessons

- From [Inputs and outputs](./02-inputs-and-outputs.md), unit 6: `return` hands a value back to the program, and `print` only shows it.
- From [Variables and input](../05-from-blocks-to-python/02-variables.md), unit 5: a name stands for the value stored under it.

double(n) returns n * 2. What is double(3) + 1?

<details><summary>Answer</summary>

7.

</details>

## Start here

You copy a phone number onto five slips of paper. Then the number changes. How many slips are now wrong? You already know this one: all five.

You wrote `area` last week and need it again today. Copying it works. What goes wrong if you find a mistake in it after making five copies?

## The common wrong idea

"To reuse code, copy and paste it."

It feels right because copying is quick and the copy works at once.

Every copy must then be fixed by hand, and one gets missed. Keep **one** copy and import it.

## The idea

A `.py` file of functions is a **module**. Save this as `tools.py`:

```python
def area(width, height):
    return width * height

def paint_tins(wall_area, covers):
    return (wall_area + covers - 1) // covers
```

Save this as `main.py` in the **same folder**:

```text
from tools import area, paint_tins

wall = area(5, 3)
print(wall, paint_tins(wall, 6))
```

Running `main.py` shows `15 3`. Importing a file runs its lines from top to bottom, so a `print` that is not inside a function shows at the moment of the import. `from tools import area` brings in the name `area` only. To write `tools.area`, use `import tools` instead.

One tin covers 6, so 15 needs 2.5 tins, and you must buy 3. Adding `covers - 1` before `//` rounds up for positive whole numbers.

Python comes with modules too:

```python
import random

print(random.randint(1, 6))
```

It prints a number from 1 to 6, ends included, and it can differ each run.

Don't name your own file `random.py`. Python would import your file instead of the real one.

`import math` gives you more math tools. `math.sqrt(16)` is the square root of 16, the number that times itself makes 16. It gives `4.0`.

## Play with it

The code pad can't import a file you write, so this part needs Python on a computer. [Keep it and run it on your own computer](../15-your-own-program/04-keep-and-run.md) shows how to set that up (it uses the terminal tools from unit 12). No computer for that yet? Say what you expect for each step, then go on to the code pad below.

Make both files and run `main.py`.

Try this:
1. Change `paint_tins` in `tools.py`. Do you need to touch `main.py`?
2. Add `print("tools loaded")` at the bottom of `tools.py`. When does it show? Then remove it.
3. Write `import tools` and call `tools.area(2, 2)`. When would the longer name help?

Then build on a function in the code pad.

[![Code pad simulation, build on what you have](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=reuse)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=reuse)

Do the two tasks in the comments, then press **Check my work**.

## Worked example

Check a function before you trust it.

```python
def clamp(n, low, high):
    if n < low:
        return low
    if n > high:
        return high
    return n

assert clamp(5, 0, 10) == 5
assert clamp(-3, 0, 10) == 0
assert clamp(12, 0, 10) == 10
assert clamp(10, 0, 10) == 10

def heal(health, bonus):
    return clamp(health + bonus, 0, 100)

assert heal(90, 30) == 100
print("all checks passed")
```

It prints:

```text
all checks passed
```

1. `assert` does nothing when its condition is true, and stops the program with an `AssertionError` when it is false.
2. The checks cover inside, below, above, and on an edge.
3. `heal` is built from `clamp`, so the limit rule is written only once. 90 + 30 is 120, and `clamp` brings it down to 100.
4. After any change to `clamp`, run the checks again.

## Your turn (faded example)

`hypot_squared(a, b)` should use `square` so that `hypot_squared(3, 4)` gives 25.

```text
def square(n):
    return n * n

def hypot_squared(a, b):
    return ______

assert hypot_squared(3, 4) == 25
print(hypot_squared(6, 8))
```

<details><summary>Answer</summary>

```python
def square(n):
    return n * n

def hypot_squared(a, b):
    return square(a) + square(b)

assert hypot_squared(3, 4) == 25
print(hypot_squared(6, 8))
```

It prints:

```text
100
```

9 + 16 = 25 and 36 + 64 = 100.

</details>

## Say why

Why import a function instead of copying it into each program? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- There is then only one copy.
- A fix made there reaches every program that uses it.

</details>

## Practice

1. Where must `tools.py` be for `from tools import area` to work in this lesson?
2. How many tins do 12, 13, and 24 square meters need if one tin covers 12? Use `paint_tins`.
3. Write two more `assert` lines for `paint_tins`: one exact fit and one just over.
4. Write `average(numbers)` for a list that is not empty. Use `sum(numbers)`, which adds up the list, and `len(numbers)`, which counts its items. Check it on `[4, 6, 11]`.
5. Make `dice.py` with `roll(sides)` and `roll_many(count, sides)` that returns a total. In another file, roll two dice. What can you `assert` about a random result?

<details><summary>Answer</summary>

1. In the same folder as `main.py`.
2. 1, 2, and 2. (12 + 11) // 12 = 1, (13 + 11) // 12 = 2, and (24 + 11) // 12 = 2.
3. `assert paint_tins(12, 6) == 2` and `assert paint_tins(13, 6) == 3`.
4. Divide the total by how many there are:

```python
def average(numbers):
    return sum(numbers) / len(numbers)

assert average([4, 6, 11]) == 7
print(average([4, 6, 11]))
```

It prints:

```text
7.0
```

5. You can't know the exact number, but you can check its range. In `dice.py`:

```python
import random

def roll(sides):
    return random.randint(1, sides)

def roll_many(count, sides):
    total = 0
    for i in range(count):
        total += roll(sides)
    return total
```

In the other file:

```text
from dice import roll_many

result = roll_many(2, 6)
assert 2 <= result <= 12
print(result)
```

</details>

## Check yourself

1. What is a module?
2. Why keep one copy of a function?
3. What happens when an `assert` condition is false?

<details><summary>Answer</summary>

1. A file of Python code that another program can import.
2. A fix or change happens in one place and every program gets it.
3. The program stops with an `AssertionError`.

</details>

## Try it outside the lesson

Today, find something that is written down in two places, and choose the one copy to keep up to date.

**Worth keeping:** keep one copy of a function, and import it where you need it.

## Where this goes next

- [Drawing with code](../07-making-things-move/01-drawing-with-code.md)
- [Robots](../../robots/index.md): your functions can drive a real robot.

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
