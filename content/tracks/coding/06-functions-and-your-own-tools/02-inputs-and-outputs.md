---
id: coding.functions-and-tools.inputs-and-outputs
title: "Inputs and outputs"
summary: "Give a function values through parameters and get an answer back with return."
level: 2
tags: [coding, python, functions]
track: coding
unit: functions-and-tools
prerequisites: [coding.functions-and-tools.naming-steps, coding.from-blocks-to-python.print]
sims: [code-pad]
sources:
  - { title: "OpenStax Introduction to Python Programming, 6.4 Parameters", url: "https://openstax.org/books/introduction-python-programming/pages/6-4-parameters", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "OpenStax Introduction to Python Programming, 6.5 Return values", url: "https://openstax.org/books/introduction-python-programming/pages/6-5-return-values", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - write a function with parameters
> - use `return` and store the result
> - tell `return` apart from `print`

## From earlier lessons

- From [Naming a set of steps](./01-naming-steps.md), unit 6: `def` saves the steps, and a call runs them.
- From [Your first Python program](../05-from-blocks-to-python/01-print.md), unit 5: Python stops with an error message when it can't do what a line asks.

When do the lines inside a def run?

<details><summary>Answer</summary>

When the function is called.

</details>

## Start here

A juice press turns oranges into orange juice. You put in apples instead. What comes out? You already know this one: apple juice, because what comes out depends on what goes in.

A function is like that press: something goes in, and something comes out. What goes into `int("42")`, and what comes out?

## The common wrong idea

"`print` and `return` both give the answer."

It feels right because when you try code, both can make the answer appear on the screen.

`print` shows something to a **person**. `return` hands a value back to the **program**, which can store it or calculate with it.

## The idea

```python
def area(width, height):
    return width * height

room = area(4, 3)
rug = area(2, 1)
print(room - rug)
```

It prints:

```text
10
```

- `width` and `height` are **parameters**: names waiting for values.
- `4` and `3` are **arguments**: the values in this call. They match by position.
- `return` sends a value back and ends the function at once. `area(4, 3)` then stands for 12.

A function with no `return` gives back `None`, Python's word for "nothing here".

Names made inside a function belong to that call. The rest of the program can't see `width` or `height`. Each call makes these names fresh and throws them away when it ends. So two functions can both use the name `width` without changing each other's values.

### A function can't change an outside name

A function may **read** a name made outside it. A line such as `score = ...` inside the function doesn't give the outside name a new value:

```python
score = 0

def add_point():
    score = score + 1

add_point()
```

Python stops with:

```text
UnboundLocalError: cannot access local variable 'score' where it is not associated with a value
```

Because the function stores into `score`, Python treats `score` as the function's own name all through the function. The `score` on the right of `=` is that new, empty one. Nothing has been put in it yet.

The usual fix is the one you already know: pass the value in, and return the new one.

```python
score = 0

def add_point(points):
    return points + 1

score = add_point(score)
print(score)
```

It prints:

```text
1
```

You may also meet `global score` as the first line inside a function. It tells Python that `score` means the outside one. It works, but then any function might change the value, and a wrong value gets harder to trace. Use `return` when you can.

## Play with it

[![Code pad simulation, inputs and outputs](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=inputs)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=inputs)

The program is already in the code pad. Press **Run**.

Try this:
1. Change `return` to `print` inside `area`. Read the error on the last line. What was in `room`?
2. Call `area(3, 4)` and `area(4, 3)`. Same result? Would that be true for `width - height`?
3. Print `width` below the function. What does Python say?
4. At the bottom, add `total = 0`, then a function `more()` whose only line is `total = total + 1`, then call `more()`. Read the error. Now fix it by passing `total` in and returning the new one.

The program in the code pad ends with a task in its comments. Do it there, then press **Check my work** to see what is done and what is still missing. **Start over** brings the first program back.

## Worked example

Write a function that gives the price of tickets: USD 8 each, with USD 5 off when you buy 4 or more.

```python
def price(tickets):
    total = 8 * tickets
    if tickets >= 4:
        total -= 5
    return total

print(price(3))
print(price(4))
```

It prints:

```text
24
27
```

1. The only thing that changes is the number of tickets, so that is the parameter.
2. 8 × 3 = 24, with no discount.
3. 8 × 4 = 32, and 32 − 5 = 27.
4. Testing 3 and 4 checks both sides of the rule.

## Your turn (faded example)

Finish `bigger` so it returns the larger of two numbers.

```text
def bigger(a, b):
    if ______:
        return ______
    return ______

print(bigger(3, 9), bigger(7, 2))
```

<details><summary>Answer</summary>

```python
def bigger(a, b):
    if a > b:
        return a
    return b

print(bigger(3, 9), bigger(7, 2))
```

It prints:

```text
9 7
```

If `a` is bigger, the function ends at the first `return`. Otherwise it reaches the second. Python also has this built in, as `max`.

</details>

## Say why

Why can't a program use a value that a function only printed? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- print shows it on the screen.
- return hands it back to the line that called, where it can be stored or used.

</details>

## Practice

1. With `def add(a, b): return a + b`, what is `add(2, add(3, 4))`?
2. What does this print?

```python
def half(n):
    print("halving", n)
    return n / 2

x = half(10)
print(x)
```

3. Write `is_even(n)` that returns `True` or `False`.
4. Write `to_fahrenheit(c)` using $F = C \times 9 / 5 + 32$. Check 0, 100, and −40.
5. Write `stars(n)` that returns a string of `n` stars, then use it in a loop to draw a triangle of height 4.

<details><summary>Answer</summary>

1. The inner call gives 7, then `add(2, 7)` gives 9.
2. It prints:

```text
halving 10
5.0
```

The `print` inside runs during the call. `/` always gives a decimal number.

3. A comparison already is true or false:

```python
def is_even(n):
    return n % 2 == 0

print(is_even(6), is_even(7))
```

It prints:

```text
True False
```

4. Return the value and print outside:

```python
def to_fahrenheit(c):
    return c * 9 / 5 + 32

for c in [0, 100, -40]:
    print(c, to_fahrenheit(c))
```

It prints:

```text
0 32.0
100 212.0
-40 -40.0
```

−40 is the same on both scales.

5. The function makes the row. The loop decides how many rows:

```python
def stars(n):
    return "*" * n

for row in range(1, 5):
    print(stars(row))
```

It prints:

```text
*
**
***
****
```

</details>

## Check yourself

1. What is a parameter?
2. What happens to lines after a `return` that has run?
3. What does a function give back if it has no `return`?
4. `lives = 3` is outside a function. Inside, the line `lives = lives - 1` runs. What happens?

<details><summary>Answer</summary>

1. A name in the `def` line that receives a value at each call.
2. They are skipped for that call.
3. `None`.
4. Python stops with `UnboundLocalError`, because the function stores into `lives` and so treats it as its own empty name.

</details>

## Try it outside the lesson

Today, describe one machine at home by what goes into it and what comes back out.

**Worth keeping:** `return` hands a value back to the program, and `print` only shows it.

## Where this goes next

- [Reusing your code](./03-reusing-code.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
