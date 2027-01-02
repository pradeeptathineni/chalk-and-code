---
id: coding.keeping-and-finding-data.tuples-and-comprehensions
title: "Reading short Python: tuples and comprehensions"
summary: "Read a pair of values kept together, and a loop written inside square brackets."
level: 3
tags: [coding, python, lists, tuples]
track: coding
unit: keeping-and-finding-data
prerequisites: [coding.keeping-and-finding-data.sorting, coding.lists-and-text.walking-through-a-list, coding.lists-and-text.lists, coding.keeping-and-finding-data.dictionaries]
sims: [code-pad]
sources:
  - { title: "Python Tutorial, Data Structures", url: "https://docs.python.org/3/tutorial/datastructures.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - read a tuple and unpack it into names
> - say what list a comprehension makes
> - rewrite a short loop as a comprehension, and back

## From earlier lessons

- From [Sorting: putting things in order](./04-sorting.md), unit 9: `sorted` gives back a new list, but `.sort()` changes the list you have.
- From [Walking through a list](../08-lists-and-text/02-walking-through-a-list.md), unit 8: a loop can build a new list one item at a time.
- From [Lists: many values, one name](../08-lists-and-text/01-lists.md), unit 8: the first item is at position 0.
- From [Dictionaries: look it up by name](./01-dictionaries.md), unit 9: a dictionary finds a value by its key.

What does sorted([3, 1, 2]) give back?

<details><summary>Answer</summary>

[1, 2, 3], as a new list.

</details>

## Start here

A map pin has two numbers that belong together: how far east and how far north. Swap them and you are somewhere else. You already know this: some values travel as a pair, in a fixed order.

## The common wrong idea

"A comprehension is read from left to right."

It feels right because that is how a sentence is read. The first thing written, though, is what gets **kept**, and it uses a name that only the `for` after it introduces. Read the `for` first.

## The idea

Two short forms show up all the time in other people's code.

A **tuple** is a group of values in a fixed order, written with commas, usually inside round brackets. You read from it by position, as from a list. You can't change it.

```python
pin = (4, 7)
east, north = pin
print(pin[0], east, north)
```

It prints:

```text
4 4 7
```

The line `east, north = pin` is **unpacking**: one name for each value, in order. A function that returns two things, `return low, high`, is returning a tuple. So is each pair from a dictionary's `.items()`.

A **list comprehension** builds a new list with a loop written inside square brackets. These two do the same work:

```python
doubled = []
for n in [3, 5, 8]:
    if n > 4:
        doubled.append(n * 2)
print(doubled)

print([n * 2 for n in [3, 5, 8] if n > 4])
```

It prints:

```text
[10, 16]
[10, 16]
```

Read it in this order: `for n in [3, 5, 8]` (go through these), `if n > 4` (keep only these), `n * 2` (put this in the new list). The `if` part can be left out.

## Play with it

[![Code pad simulation, tuples and comprehensions](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=short)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=short)

Try this:
1. Before you press **Run**, say what the two `print` lines will show. Then run it.
2. Write `names` and `passing`, each with one comprehension.
3. Write `low_high`, which returns two values. Press **Check my work**.
4. Try `scores[0][1] = 100` on a new last line and run it. Read the error.

**Unit 9 problems.** You have reached the end of the unit. The pad below has problems that use what the whole unit taught, each with a check. Write them without looking back, then go back for anything you needed.

Open the sim: [Unit 9 problems](../../../sims/code-pad/index.html?mode=unit9)

## Worked example

```python
words = ["pear", "fig", "banana"]
print([len(w) for w in words])
print([w for w in words if len(w) > 3])
```

It prints:

```text
[4, 3, 6]
['pear', 'banana']
```

1. The first keeps something worked out from each word: its length.
2. The second keeps the word itself, but only when it passes the `if`.

## Your turn (faded example)

```text
temps = [12, 25, 31]
warm = [______ for t in temps if ______]
```

Make `warm` hold the temperatures of 20 or more.

<details><summary>Answer</summary>

```python
temps = [12, 25, 31]
warm = [t for t in temps if t >= 20]
print(warm)
```

It prints:

```text
[25, 31]
```

</details>

## Say why

Why can a comprehension replace a building loop? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It names the same three things: what to go through, what to keep, and what to put in.
- It puts them on one line and hands back the new list.

</details>

## Practice

1. After `a, b = (10, 20)`, what is `b - a`?
2. What does `[x + 1 for x in [1, 2, 3]]` make?
3. Write the loop that does the same as `[w.upper() for w in names]`.

<details><summary>Answer</summary>

1. 10.
2. `[2, 3, 4]`.
3. Start with an empty list, loop over `names`, and append `w.upper()` each time.

</details>

## Check yourself

1. How is a tuple different from a list?
2. In a comprehension, which part do you read first?
3. Does a comprehension change the list it reads from?

<details><summary>Answer</summary>

1. A tuple can't be changed after it is made.
2. The `for`.
3. No. It builds a new list.

</details>

## Try it outside the lesson

Write three pairs from your day, such as a place and the time you were there. Say each as a tuple, in the same order every time.

**Worth keeping:** in a comprehension, read the `for` first, then the `if`, then what is kept.

## Where this goes next

- [Unit 10: When things go wrong](../10-when-things-go-wrong/index.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
