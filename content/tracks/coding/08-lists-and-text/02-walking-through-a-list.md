---
id: coding.lists-and-text.walking-through-a-list
title: "Walking through a list"
summary: "Use a for loop to total, count, find the largest in, and build a new list from a list of any length."
level: 2
tags: [coding, python, lists, loops]
track: coding
unit: lists-and-text
prerequisites: [coding.lists-and-text.lists, coding.from-blocks-to-python.for-and-while, coding.functions-and-tools.inputs-and-outputs]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, 4.2 for Statements", url: "https://docs.python.org/3/tutorial/controlflow.html#for-statements", license: "PSF-2.0", use: reference }
  - { title: "The Python Tutorial, 5.6 Looping Techniques", url: "https://docs.python.org/3/tutorial/datastructures.html#looping-techniques", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - visit every item of a list with `for`
> - keep a running total, a count, or a best-so-far while you go
> - build a new list from an old one

## From earlier lessons

- From [Lists: many values, one name](./01-lists.md), unit 8: the first item in a list is at position 0, and `.append(x)` adds `x` to the end.
- From [for and while](../05-from-blocks-to-python/04-for-and-while.md), unit 5: `for i in range(n)` runs once for each number.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: `return` hands a value back and ends the function.

In nums = [4, 9, 2], what is nums[1]?

<details><summary>Answer</summary>

9.

</details>

## Start here

Three price tags say 4, 9, and 2. Which price is the largest? You already know this one: 9.

Now someone reads you 30 numbers, one at a time, and asks for the largest. You can't see them all at once. What do you keep in your head while they read?

## The common wrong idea

"To find the largest, start your best-so-far at 0."

It feels right because 0 seems like nothing. Try it on `[-5, -2, -9]`. Every number is below 0, so 0 wins, and 0 was never in the list. Start with the **first item** instead.

## The idea

A `for` loop hands you the items one at a time, in order. The loop doesn't care how long the list is.

```python
scores = [7, 3, 8]
for score in scores:
    print(score, "points")
```

It prints:

```text
7 points
3 points
8 points
```

Most list work is one of four patterns. Each keeps one thing in mind while it walks, the way you did with the 30 numbers.

**Total.** Start at 0, because adding 0 changes nothing, and add each item.

```python
scores = [7, 3, 8]
total = 0
for score in scores:
    total = total + score
print(total)
```

It prints:

```text
18
```

**Count.** Start at 0 and add 1 when an item passes a test.

```python
scores = [7, 3, 8]
high = 0
for score in scores:
    if score >= 7:
        high += 1
print(high)
```

It prints:

```text
2
```

**Best so far.** Start with the first item and replace it when you meet a better one.

```python
temps = [-5, -2, -9]
warmest = temps[0]
for temp in temps:
    if temp > warmest:
        warmest = temp
print(warmest)
```

It prints:

```text
-2
```

**Build.** Start with an empty list and append what you want to keep.

```python
scores = [7, 3, 8]
doubled = []
for score in scores:
    doubled.append(score * 2)
print(doubled)
```

It prints:

```text
[14, 6, 16]
```

Python has `sum`, `max`, `min`, and `sorted` built in, and you will use them. Write the loops yourself first. A day will come when what you need has no built-in.

When you need the position as well as the item, `enumerate` gives both:

```python
names = ["Ana", "Bo"]
for place, name in enumerate(names):
    print(place + 1, name)
```

It prints:

```text
1 Ana
2 Bo
```

To get only the positions, use `range(len(names))`. With 2 names, `len(names)` is 2, so it gives 0 and 1.

```python
names = ["Ana", "Bo"]
for i in range(len(names)):
    print(i, names[i])
```

It prints:

```text
0 Ana
1 Bo
```

## Play with it

[![Code pad simulation, walking through a list](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=list-loops)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=list-loops)

Try this:
1. Press **Step** through the `biggest` call. Watch `best` change only when a larger number comes by.
2. `biggest` has the bug from "The common wrong idea". Press **Check my work** to see which case catches it, then fix it.
3. Write `total` so it returns the sum without using `sum`. Check again.

## Worked example

Find the average of the marks that are not zero. A zero means the student was away.

```python
marks = [8, 0, 6, 10, 0]
total = 0
count = 0
for mark in marks:
    if mark != 0:
        total += mark
        count += 1
print(total / count)
```

It prints:

```text
8.0
```

1. Two things need remembering: the total and how many were counted. So there are two names, both starting at 0.
2. The `if` skips the zeros. Both names change together, inside it.
3. After the loop, 24 / 3 is 8.0. `/` always gives a decimal number.
4. If every mark were 0, `count` would be 0 and Python would stop with `ZeroDivisionError`. A careful program checks `count` first.

## Your turn (faded example)

Finish `short_words` so it returns the words with fewer than 5 letters. `len` also counts the letters in a word.

```text
def short_words(words):
    found = ______
    for word in words:
        if len(word) < 5:
            ______
    return found

print(short_words(["tree", "mountain", "sky", "river"]))
```

<details><summary>Answer</summary>

```python
def short_words(words):
    found = []
    for word in words:
        if len(word) < 5:
            found.append(word)
    return found

print(short_words(["tree", "mountain", "sky", "river"]))
```

It prints:

```text
['tree', 'sky']
```

This is the build pattern with a test. `return` sits after the loop, not inside it, or the function would leave after the first word.

</details>

## Say why

Why start a best-so-far with the first item and not with 0? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- 0 may be bigger than everything in the list.
- The first item is a real value from the list.

</details>

## Practice

1. What does this print?

```python
total = 0
for n in [4, 5, 6]:
    total += n
    print(total)
```

2. Write a loop that counts how many names in `["Ana", "Bo", "Christopher", "Di"]` have more than 2 letters.
3. Write `smallest(numbers)` without `min`. Test it on `[4, -1, 7]`.
4. Build a list of the squares of 1 to 5 with a loop and `range`.
5. This function should say whether any number is negative. It has a bug. Find it by trying `[3, -1, 2]`.

```python
def has_negative(numbers):
    for n in numbers:
        if n < 0:
            return True
        else:
            return False
```

<details><summary>Answer</summary>

1. The total after each item:

```text
4
9
15
```

2. The count pattern:

```python
count = 0
for name in ["Ana", "Bo", "Christopher", "Di"]:
    if len(name) > 2:
        count += 1
print(count)
```

It prints:

```text
2
```

3. Best so far, starting from the first item:

```python
def smallest(numbers):
    best = numbers[0]
    for n in numbers:
        if n < best:
            best = n
    return best

print(smallest([4, -1, 7]))
```

It prints:

```text
-1
```

4. The build pattern:

```python
squares = []
for n in range(1, 6):
    squares.append(n * n)
print(squares)
```

It prints:

```text
[1, 4, 9, 16, 25]
```

5. It returns on the very first number, so it only ever looks at 3. A loop can say "yes" as soon as it finds one, but it can only say "no" after looking at them all:

```python
def has_negative(numbers):
    for n in numbers:
        if n < 0:
            return True
    return False

print(has_negative([3, -1, 2]), has_negative([3, 2]))
```

It prints:

```text
True False
```

</details>

## Check yourself

1. What value should a running total start at?
2. What should a best-so-far start at, and why not 0?
3. Where does `return` go when a function has to look at every item?

<details><summary>Answer</summary>

1. 0.
2. The first item. 0 might beat every item without being in the list.
3. After the loop, indented the same as the `for` line.

</details>

## Try it outside the lesson

Today, read down a receipt or a price list and find the largest number, keeping only the largest so far in your head.

**Worth keeping:** start a best-so-far with the first item, not with 0.

## Where this goes next

- [Working with text](./03-working-with-text.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
