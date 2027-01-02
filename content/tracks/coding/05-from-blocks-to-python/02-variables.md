---
id: coding.from-blocks-to-python.variables
title: "Variables and input"
summary: "Store and update values with =, ask the user for input, and turn typed text into a number."
level: 1
tags: [coding, python, variables]
track: coding
unit: from-blocks-to-python
prerequisites: [coding.from-blocks-to-python.print, coding.decisions-and-variables.keeping-score, math.division-and-factors.remainders]
sims: [code-pad]
sources:
  - { title: "OpenStax Introduction to Python Programming, 1.3 Variables", url: "https://openstax.org/books/introduction-python-programming/pages/1-3-variables", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "The Python Standard Library, Built-in Functions", url: "https://docs.python.org/3/library/functions.html", license: "PSF-2.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - store a value in a variable and change it
> - ask a question with `input`
> - use `int` before doing arithmetic with typed text

## From earlier lessons

- From [Your first Python program](./01-print.md), unit 5: text in quotes is shown as it is, and a sum without quotes is worked out first.
- From [Keeping score](../04-decisions-and-variables/02-keeping-score.md), unit 4: a variable remembers a value until it is set or changed.
- From [Remainders: when it doesn't come out even](../../math/10-division-and-factors/02-remainders.md), unit 2 of Math: the remainder is what is left over, always smaller than the number you divide by.

What does print("2 + 2") show?

<details><summary>Answer</summary>

2 + 2

</details>

## Start here

A sign by a door says how many people are inside: 4. One more walks in. What should the sign say now? You already know this one: 5. You took the old number, added one, and put the new number back.

In math, can $x = x + 1$ ever be true? In Python, `x = x + 1` is a normal, useful line. What could it mean?

## The common wrong idea

"`=` means the two sides are equal."

It feels right because that is what the sign means in math.

In Python, `=` is an instruction: work out the right side, then store it under the name on the left. So `x = x + 1` means "take x, add 1, put the result back in x".

## The idea

| Scratch | Python |
|---|---|
| `set score to 0` | `score = 0` |
| `change score by 1` | `score = score + 1` or `score += 1` |
| `say score` | `print(score)` |
| `ask ... and wait`, `answer` | `answer = input("...")` |

```python
score = 0
score = score + 5
score += 2
print("score is", score)
```

It prints:

```text
score is 7
```

`-=` takes away the same way `+=` adds: `score -= 1` means `score = score - 1`.

Two more signs help with sharing. `//` divides and keeps only the whole number, so `17 // 5` is 3. `%` gives the remainder, what is left over, so `17 % 5` is 2.

`input` always gives back a **string**, even when you type digits. `int(...)` turns it into a whole number.

```text
age = input("How old are you? ")
print("Next year:", int(age) + 1)
```

Type 10 and it shows `Next year: 11`.

Names can use letters, digits, and `_`, but can't start with a digit. `Score` and `score` are two different names.

## Play with it

[![Code pad simulation, variables and input](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=variables)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=variables)

The program is already in the code pad. Press **Run**.

Try this:
1. Remove `int(...)` so the line says `age + 1`. Read the error. Which two kinds of thing did it try to add?
2. Put `int(...)` back. Change `"Next year:"` to `"Age in months:"` and `+ 1` to `* 12`. Predict what it shows for 10.
3. Type `ten` instead of 10. What happens?

The program in the code pad ends with a task in its comments. Do it there, then press **Check my work** to see what is done and what is still missing. **Start over** brings the first program back.

## Worked example

```python
a = 4
b = a
a = 9
print(a, b)
```

It prints:

```text
9 4
```

| Line | a | b |
|---|---|---|
| `a = 4` | 4 | |
| `b = a` | 4 | 4 |
| `a = 9` | 9 | 4 |

`b = a` gives `b` the value `a` has **at that moment**. Storing something new in `a` later does not change `b`.

## Your turn (faded example)

Fill in the table, then predict the output.

```python
coins = 10
saved = coins
coins -= 3
coins = coins * 2
print(coins, saved)
```

| Line | coins | saved |
|---|---|---|
| `coins = 10` | 10 | |
| `saved = coins` | 10 | 10 |
| `coins -= 3` | ______ | ______ |
| `coins = coins * 2` | ______ | ______ |

<details><summary>Answer</summary>

It prints:

```text
14 10
```

`coins` becomes 7, then 7 × 2 = 14. `-=` takes away from the current value. `saved` stays 10, because it got the value `coins` had at that moment.

</details>

## Say why

Why is x = x + 1 not nonsense in Python? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The right side is worked out first, using the old value.
- The result is then stored under the name x.

</details>

## Practice

1. After `x = 5` and `x = x + x`, what is `x`?
2. What does this print?

```python
a = "3"
b = "4"
print(a + b)
print(int(a) + int(b))
```

3. Swap the values of `left = 1` and `right = 2` using a third name.
4. Write a program that asks for the length and width of a rectangle in whole centimeters and prints the area.
5. Write a program that asks for a number of minutes and prints hours and minutes. Use `//` (whole-number divide) and `%` (remainder). Test with 135.

<details><summary>Answer</summary>

1. 10. Python works out the right side first, $5 + 5$, then stores it in `x`.
2. It prints:

```text
34
7
```

Adding strings joins them. Adding numbers adds.

3. Keep one value safe first:

```python
left = 1
right = 2
spare = left
left = right
right = spare
print(left, right)
```

It prints:

```text
2 1
```

4. Convert both answers before multiplying:

```text
length = int(input("Length: "))
width = int(input("Width: "))
print("Area:", length * width, "square cm")
```

For 6 and 4 it shows `Area: 24 square cm`.

5. There are 60 minutes in an hour:

```text
total = int(input("Minutes: "))
print(total // 60, "hours and", total % 60, "minutes")
```

For 135 it shows `2 hours and 15 minutes`, since 2 × 60 + 15 = 135.

</details>

## Check yourself

1. What does `=` do?
2. What kind of value does `input` give?
3. What is `7 % 2`?

<details><summary>Answer</summary>

1. Stores the value on the right under the name on the left.
2. A string.
3. 1, the remainder after 7 is split into twos.

</details>

## Try it outside the lesson

Today, keep one count on paper, and each time it changes, cross out the old value and write the new one.

**Worth keeping:** `=` works out the right side first, and then stores it under the name on the left.

## Where this goes next

- [Decisions in Python](./03-if.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
