---
id: coding.lists-and-text.lists
title: "Lists: many values, one name"
summary: "Make a list, read and change its items by position, and add and remove items."
level: 2
tags: [coding, python, lists]
track: coding
unit: lists-and-text
prerequisites: [coding.functions-and-tools.inputs-and-outputs, coding.from-blocks-to-python.variables]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, 3.1.3 Lists", url: "https://docs.python.org/3/tutorial/introduction.html#lists", license: "PSF-2.0", use: reference }
  - { title: "The Python Tutorial, 5.1 More on Lists", url: "https://docs.python.org/3/tutorial/datastructures.html#more-on-lists", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - make a list and read an item by its position
> - change, add, and remove items
> - say why the first position is 0, and what happens past the end

## From earlier lessons

- From [Variables and input](../05-from-blocks-to-python/02-variables.md), unit 5: `=` works out the right side first, and then stores it under the name on the left.

Before you go on: `a = 4`, then `b = a`, then `a = 9`. What are `a` and `b`?

<details><summary>Answer</summary>

`a` is 9 and `b` is 4. The last line gave `a` a new value and left `b` alone. If that was new, open the lesson above, then come back.

</details>

## Start here

A shopping list says milk, eggs, bread, from top to bottom. Which one is written first? You already know this one: milk.

You want to keep the scores of five rounds of a game. With what you know, that takes five names: `score1`, `score2`, and so on. What would you do for 500 rounds?

## The common wrong idea

"The first item is item 1."

It feels right because that is how people count. Python counts how far an item is **from the start**. The first item is 0 steps from the start, so its position is 0.

## The idea

Adding two lists with `+` makes a new list and changes neither: `[5] + [6]` gives `[5, 6]`.

A **list** keeps values in order under one name. Square brackets make it, and commas separate the items.

```python
scores = [7, 3, 8]
print(scores)
print(scores[0])
print(scores[2])
print(len(scores))
```

It prints:

```text
[7, 3, 8]
7
8
3
```

- `scores[0]` reads the item at position 0. The number in the brackets is called the **index**.
- `len(scores)` counts the items. With 3 items the positions are 0, 1, and 2, so the last position is always `len(scores) - 1`.
- A negative index counts from the end: `scores[-1]` is the last item.

A list can change after it is made. That is the big difference from a number or a piece of text.

```python
scores = [7, 3, 8]
scores[1] = 5
scores.append(9)
print(scores)
scores.remove(7)
last = scores.pop()
print(scores, last)
```

It prints:

```text
[7, 5, 8, 9]
[5, 8] 9
```

- `scores[1] = 5` replaces one item.
- `.append(9)` adds to the end.
- `.remove(7)` takes out the first 7 it finds.
- `.pop()` takes out the last item and hands it back.

Ask whether something is in a list with `in`:

```python
names = ["Ana", "Bo", "Cy"]
print("Bo" in names, "Di" in names)
```

It prints:

```text
True False
```

### A name points at a value

Think of a name as a label with a string tied to a value. `=` ties the string. `b = a` ties `b` to the same value `a` is tied to. It copies nothing.

With numbers that never shows, because nothing can change the number 4 itself. `a = 9` only moves `a`'s string to another value.

A list can be changed itself. There are two different things you can do:

| Line | What happens |
|---|---|
| `a.append(3)` | changes the list that `a` points at |
| `a = [1, 2, 3]` | makes a new list and moves `a`'s string to it |

Predict both before you open the answer.

```python
a = [1, 2]
b = a
b.append(3)
print(a)
```

```python
a = [1, 2]
b = a
b = [7]
print(a)
```

<details><summary>Answer</summary>

The first prints `[1, 2, 3]`: one list with two names, and `append` changed it. The second prints `[1, 2]`: `b = [7]` moved `b` to a new list and did not touch the old one.

</details>

To get a separate copy, write `b = a.copy()`.

## Play with it

[![Code pad simulation, lists](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=lists)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=lists)

Try this:
1. Press **Step** until the program ends. Watch `scores` in "What the names hold" after each line.
2. Print `scores[3]` before you add anything. Read the error: its name is `IndexError`. Which positions exist?
3. Do the three numbered tasks in the program, then press **Check my work**.

## Worked example

Keep a shopping list. Add two things, cross one off, and say how many are left.

```python
shopping = ["milk", "eggs"]
shopping.append("rice")
shopping.append("tea")
shopping.remove("eggs")
print(shopping)
print(len(shopping), "things left. First:", shopping[0])
```

It prints:

```text
['milk', 'rice', 'tea']
3 things left. First: milk
```

1. The list starts with two items, at positions 0 and 1.
2. Each `append` puts the new item at the end, so the order is the order you added them.
3. `remove("eggs")` closes the gap. `"rice"` moves from position 2 to position 1.
4. Python shows text inside a list with quotes, so you can tell `"3"` from `3`.

## Your turn (faded example)

Finish the program so it prints the first and last runner, then the number of runners.

```text
runners = ["Kai", "Lena", "Mo", "Nia"]
first = runners[______]
last = runners[______]
print(first, last, ______)
```

<details><summary>Answer</summary>

```python
runners = ["Kai", "Lena", "Mo", "Nia"]
first = runners[0]
last = runners[-1]
print(first, last, len(runners))
```

It prints:

```text
Kai Nia 4
```

`runners[len(runners) - 1]` also gives the last one. `-1` says the same thing in fewer keys.

</details>

A case you haven't seen:

```python
team = ["Ana"]
squad = team
reserve = team.copy()
squad.append("Bo")
team = ["Cy"]
print(squad, reserve, team)
```

What does it print?

<details><summary>Answer</summary>

`['Ana', 'Bo'] ['Ana'] ['Cy']`. `squad` and `team` named one list when Bo was added. `reserve` was a copy made before. The last line moved `team` to a new list and left `squad` on the old one.

</details>

## Say why

Why can a change through `b` show up in `a` for a list, but giving `a` a new value never changes `b`? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- `b = a` gives one value a second name; it makes no copy.
- `append` changes the value itself, so every name pointing at it sees the change.
- `a = 9` changes which value `a` points at. It changes no value, so `b` still points at the old one.

</details>

## Practice

1. With `colors = ["red", "green", "blue"]`, what are `colors[1]`, `colors[-1]`, and `len(colors)`?
2. What does this print?

```python
nums = [1, 2, 3]
nums.append(nums[0] + nums[2])
nums[0] = 10
print(nums)
```

3. `pets = ["cat", "dog"]`, then `print(pets[2])`. What happens, and why?
4. Start with an empty list, `stack = []`. Append 1, then 2, then 3. Pop once. What is in the list, and what did `pop` hand back?
5. This is the surprise that catches everyone once. What does it print, and why?

```python
a = [1, 2]
b = a
b.append(3)
print(a)
```

<details><summary>Answer</summary>

1. `"green"`, `"blue"`, and 3.
2. `nums[0] + nums[2]` is 1 + 3 = 4, added at the end. Then position 0 becomes 10:

```text
[10, 2, 3, 4]
```

3. It stops with `IndexError: list index out of range`. Two items have positions 0 and 1. There is no position 2.
4. The list is `[1, 2]`, and `pop` handed back 3. The last one in is the first one out, like a stack of plates.
5. It prints:

```text
[1, 2, 3]
```

`b = a` does not copy the list. It gives the same list a second name. To get a separate copy, write `b = a.copy()`.

</details>

## Check yourself

1. What is the index of the first item in a list?
2. How do you add an item to the end?
3. What error do you get when you ask for a position that isn't there?

<details><summary>Answer</summary>

1. 0.
2. `the_list.append(item)`.
3. `IndexError`.

</details>

## Try it outside the lesson

Today, write a short list on paper and number its places, starting at 0.

**Worth keeping:** the first item in a list is at position 0.

## Where this goes next

- [Walking through a list](./02-walking-through-a-list.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
