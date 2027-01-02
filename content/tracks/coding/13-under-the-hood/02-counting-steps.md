---
id: coding.under-the-hood.counting-steps
title: "Counting steps"
summary: "Judge a program by how its work grows as the data grows: the same, a little, in step, or with the square. Then make a slow function fast by changing the method."
level: 3
tags: [coding, python, algorithms, efficiency]
track: coding
unit: under-the-hood
prerequisites: [coding.under-the-hood.python-to-machine, coding.keeping-and-finding-data.searching, coding.keeping-and-finding-data.sorting, coding.lists-and-text.loops-inside-loops]
sims: [code-pad]
sources:
  - { title: "Python Wiki, TimeComplexity", url: "https://wiki.python.org/moin/TimeComplexity", license: "reference only", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - count the steps a loop, and a loop inside a loop, takes for n items
> - say how the work grows when the data doubles
> - spot a loop inside a loop that doesn't need to be there, and remove it

## From earlier lessons

- From [From a line of Python to the machine](./01-python-to-machine.md), unit 14: a processor follows only its own few instructions.
- From [Searching: one by one, or by halves](../09-keeping-and-finding-data/03-searching.md), unit 9: halving a sorted list rules out half at each look.
- From [Sorting: putting things in order](../09-keeping-and-finding-data/04-sorting.md), unit 9: sorting by hand looks through what is left again and again.
- From [Loops inside loops](../08-lists-and-text/04-loops-inside-loops.md), unit 8: the inner loop runs all the way through for each step of the outer loop.

A loop of 10 inside a loop of 10 runs its line how many times?

<details><summary>Answer</summary>

100.

</details>

## Start here

Three friends each shake hands once with each of the others. How many handshakes is that? You already know this one: 3.

A class of 30 shakes hands, everyone with everyone. How many handshakes?

Each of the 30 shakes 29 hands. That is 30 × 29 = 870, but it counts each handshake twice, once from each side, so 435. Now the whole school does it: 600 people. That is 600 × 599 ÷ 2 = 179,700. Twenty times the people, and about four hundred times the handshakes.

A program that compares every item with every other is doing the handshake. It is fine for 30 and hopeless for a million, and you can know that before running it.

## The common wrong idea

"If it runs fast on my test, it's fast."

It feels right because the test finished before you could blink. Your test had ten items. What matters is how the work **grows**. A method that takes a hundred steps for ten items might take a thousand for a hundred items, or ten thousand, depending on its shape. Nothing about the small run tells you which, and the small run is the only one you see until real data arrives.

## The idea

Call the number of items **n**. Count how many times the busiest line runs, as n grows. Four shapes cover most programs:

| Shape | Example from this course | n = 10 | n = 1,000 | n = 1,000,000 |
|---|---|---|---|---|
| **The same** however big n is | `items[0]`, a dictionary lookup | 1 | 1 | 1 |
| **Halving** | binary search | 4 | 10 | 20 |
| **In step** with n | one loop: total, count, linear search | 10 | 1,000 | 1,000,000 |
| **With the square** of n | a loop inside a loop: selection sort, every pair | 100 | 1,000,000 | 1,000,000,000,000 |

The Sorting lesson counted selection sort as about n × n ÷ 2 looks. Half of a square grows in the same way as the square, so this table drops the half.

A computer does very roughly a hundred million small steps a second in Python's fastest built-in parts, and far fewer in plain Python loops. At a hundred million a second, a million steps is a blink and a million million is about three hours.

**How to count.** Look at the loops.

```python
def count_pairs(n):
    looks = 0
    for i in range(n):
        for j in range(n):
            looks += 1
    return looks

print(count_pairs(10), count_pairs(20), count_pairs(40))
```

It prints:

```text
100 400 1600
```

- No loop over the data: the same every time.
- One loop over the data: in step with n. Two loops **one after the other** are still in step: n + n.
- A loop **inside** a loop, both over the data: n × n. Double the data and the work is four times as much, as the output shows.
- A loop that halves what is left each time: the number of halvings.

**Hidden loops.** Some one-line operations are loops in disguise. `x in a_list` walks the list: in step with n. So a loop that does `if x in a_list` on every trip is a loop inside a loop, even though you only wrote one `for`. By contrast `x in a_dictionary` goes almost straight to the key: the same however big it is. That one difference is often the whole fix.

**What to do about it.** Small constant savings don't change the shape: making each step twice as fast still leaves a square a square. Changing the **method** does. Usual moves:

- Replace "search the list for it" with "look it up in a dictionary".
- Sort once with `sorted`, then use binary search or walk neighbors.
- Remember an answer you already worked out instead of working it out again.

And the first rule: **make it right before you make it fast**. Most code runs on small data and is quick enough. Count steps when the data will be big, or when the program is already slow. Then find the loop inside a loop.

## Play with it

[![Code pad simulation, fewer looks](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=steps)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=steps)

Try this:
1. Run it. `has_repeat` took 22,500 looks to be sure 150 different numbers have no repeat. Why that number?
2. Rewrite it with one loop. Keep a dictionary of what has been seen. For each item: if it is already a key, return `True`; otherwise add it.
3. Run again. How many looks now? Press **Check my work**.
4. Change 150 to 300 and run it. What happens to your count? Then press **Start over**, change 150 to 300 in the first version, and run that. What happens to its count?

## Worked example

Which numbers in one list also appear in another? Two ways.

```python
def shared_slow(first, second):
    found = []
    for x in first:
        if x in second:
            found.append(x)
    return found

def shared_fast(first, second):
    in_second = {}
    for y in second:
        in_second[y] = True
    found = []
    for x in first:
        if x in in_second:
            found.append(x)
    return found

a = [3, 8, 15, 4]
b = [4, 99, 3, 7]
print(shared_slow(a, b), shared_fast(a, b))
```

It prints:

```text
[3, 4] [3, 4]
```

1. Same answers. `shared_slow` looks like one loop, but `x in second` walks `second` every time: for two lists of n items, up to n × n looks.
2. `shared_fast` has two loops **one after the other**: one to put the second list's values in a dictionary, one to check each item of the first against it. That is n + n.
3. For lists of 100,000 items, the slow one makes up to ten thousand million looks. The fast one makes two hundred thousand. The price is a dictionary's worth of memory. Trading memory for time is one of the most common bargains in programming.

## Your turn (faded example)

Fill in how many times `looks += 1` runs for a list of n items.

```text
A.  for x in items:              ______
        looks += 1

B.  for x in items:              ______
        for y in items:
            looks += 1

C.  for x in items:              ______
        looks += 1
    for y in items:
        looks += 1

D.  looks += 1                   ______
```

<details><summary>Answer</summary>

A. n. B. n × n. C. n + n, which is 2n and still grows in step with n. D. 1, whatever n is.

</details>

## Say why

Why does a loop inside a loop change how the work grows? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The counts multiply.
- Twice the data then means about four times the work.

</details>

## Practice

1. A function takes 1 second for 1,000 items and its work grows with the square of n. About how long for 10,000 items? For 100,000?
2. What does this print? Work it out before running it.

```python
looks = 0
for i in range(5):
    for j in range(i):
        looks += 1
print(looks)
```

3. Which shape is each? Finding the largest number in a list. Looking up a word in a Python dictionary. Checking every pair of students for a shared birthday. Finding a name in a sorted phone book by halves.
4. `if name in names` runs inside a loop over 50,000 orders, and `names` is a list of 50,000 names. Roughly how many looks at worst? What one change fixes it?
5. A friend makes each trip round a loop inside a loop twice as fast and says the problem is solved. For what size of data are they right? What happens after that?

<details><summary>Answer</summary>

1. Ten times the items is a hundred times the work: about 100 seconds. A hundred times the items is ten thousand times the work: about 10,000 seconds, nearly three hours.
2. The inner loop runs 0, 1, 2, 3, then 4 times:

```text
10
```

That is the handshake count for 5 people: 5 × 4 ÷ 2.

3. In step with n. The same however big. With the square of n. Halving.
4. Up to 50,000 × 50,000, which is 2,500 million. Put the names in a dictionary once, before the loop, and test `if name in that_dictionary`.
5. For about the size they tested. Doubling the data makes a square four times the work, so twice as fast pays for only about 1.4 times the data. Double the data once and the program is already twice as slow as when they started, because the shape is still a square.

</details>

## Check yourself

1. The data doubles. What happens to the work of a single loop? Of a loop inside a loop?
2. Why is `x in a_list` inside a loop a warning sign?
3. What do you do before making a program fast?

<details><summary>Answer</summary>

1. It doubles. It becomes four times as much.
2. It is a hidden loop, so the whole thing is a loop inside a loop.
3. Make it right, with tests to prove it stays right while you change it.

</details>

## Try it outside the lesson

Today, count the handshakes for 4 people and then for 5, and see how the number grows.

**Worth keeping:** what matters is how the work grows when the data grows.

## Where this goes next

- [Functions that call themselves](./03-recursion.md)
- [Your own program](../15-your-own-program/index.md)
- Back to the [Coding track](../index.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
