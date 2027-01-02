---
id: coding.under-the-hood.recursion
title: "Functions that call themselves"
summary: "Write a function that hands a smaller version of its own job to itself, give it a place to stop, and watch the calls wait for each other."
level: 3
tags: [coding, python, recursion, functions]
track: coding
unit: under-the-hood
prerequisites: [coding.under-the-hood.counting-steps, coding.functions-and-tools.step-through-it, coding.lists-and-text.working-with-text, coding.functions-and-tools.inputs-and-outputs]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, 4.8 Defining Functions", url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions", license: "reference only", use: reference }
audience: ["grades 7–8 and up"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - write a function that calls itself and stops
> - name the two parts every such function needs
> - say what the waiting calls are doing, and read them in the code pad
> - tell what goes wrong when the stopping case is missing or can't be reached

## From earlier lessons

- From [Counting steps](./02-counting-steps.md), unit 14: what matters is how the work grows when the data grows.
- From [Step through it: watch a program run](../06-functions-and-your-own-tools/04-step-through-it.md), unit 6: a call pauses the caller until the function returns.
- From [Working with text](../08-lists-and-text/03-working-with-text.md), unit 8: a slice like word[1:] is the text without its first letter.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: `return` hands a value back to the caller.

What is "cat"[1:]?

<details><summary>Answer</summary>

"at".

</details>

## Start here

Three people stand in a line, and you are last. The one at the front is number 1, and the next is number 2. What number are you? You already know this one: 3.

You're in a long line for a concert and you can't see the front. You want to know your place in the line, and you can't step out to count.

You could tap the person in front and ask, "What number are you?" They don't know either. What should they do? And what does the person at the very front say?

Work out how the answer gets back to you before you read on.

## The common wrong idea

"A function that calls itself goes round forever."

It would, if every call made another call. A loop that never changes anything has the same problem.

In the line, each person asks someone closer to the front, so the question keeps getting smaller. The person at the front doesn't ask anyone. They say "1". Then each person adds 1 to what they hear and passes it back. The asking stops because one person can answer without asking.

## The idea

A function that calls itself is called **recursive**. It needs two parts.

- **A stopping case**: a job so small it can be answered with no further call.
- **A step toward it**: every other job does a little, then calls itself with a smaller job.

```python
def countdown(n):
    if n == 0:
        print("Lift off")
        return
    print(n)
    countdown(n - 1)


countdown(3)
```

It prints:

```text
3
2
1
Lift off
```

`n == 0` is the stopping case. `countdown(n - 1)` is the step toward it.

**Each call has its own names.** While `countdown(1)` runs, `countdown(2)` and `countdown(3)` haven't finished. They're paused on the line where they made their call, each holding its own `n`. When the call on top returns, the one underneath carries on from where it stopped.

**Returning a value.** The line of people passes a number back. A function does it with `return`.

```python
def total(items):
    if items == []:
        return 0
    return items[0] + total(items[1:])


print(total([4, 7, 2]))
```

It prints:

```text
13
```

`items[1:]` is a slice, the same as with text: the list without its first item. So the total of a list is its first item plus the total of the rest, and the total of an empty list is 0. The calls unfold like this:

```text
total([4, 7, 2])
= 4 + total([7, 2])
= 4 + 7 + total([2])
= 4 + 7 + 2 + total([])
= 4 + 7 + 2 + 0
```

No call ever adds up a whole list. Each one does a single addition and trusts a smaller call with the rest.

**When the stopping case is missing.** The calls pile up, each waiting on the next, until Python refuses to go deeper and stops with `RecursionError`. Each waiting call takes up memory, so Python sets a limit. Python on a computer allows about 1,000 calls deep. The code pad allows 200.

**When to use it.** For a plain list, a `for` loop is shorter and just as clear. Recursion earns its place when the thing itself is made of smaller things of the same kind: a folder that holds folders, a list that holds lists, a tree whose branches are small trees. The next lesson draws one.

## Play with it

[![Code pad simulation, a function that calls itself](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=recurse)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=recurse)

Try this:
1. Press **Run**. Then press **Step** again and again until "Lift off" is about to print. Under the names, read "Waiting for it to finish". How many calls are waiting, and what is `n` in each?
2. Move `print(n)` to the line after `countdown(n - 1)`. Predict what it prints, then run it.
3. Write `total` so it calls itself. Press **Check my work**.
4. In `countdown`, change `n - 1` to `n + 1` and run it. Read the error. Which line was meant to stop it, and why does that never happen?

## Worked example

**Write `power(base, n)`, which multiplies `base` by itself `n` times, without a loop.**

1. Find the smallest job. Any number to the power 0 is 1. That needs no call.
2. Find the step toward it. $2^5$ is $2 \times 2^4$. So `power(base, n)` is `base` times `power(base, n - 1)`.
3. Check that the step gets closer. `n - 1` is smaller than `n`, and it reaches 0.

```python
def power(base, n):
    if n == 0:
        return 1
    return base * power(base, n - 1)


print(power(2, 5))
```

It prints:

```text
32
```

## Your turn (faded example)

**Fill in the blanks so that `length` counts the items in a list without using `len`.**

```text
def length(items):
    if items == ___:
        return ___
    return ___ + length(items[___:])
```

<details><summary>Answer</summary>

```python
def length(items):
    if items == []:
        return 0
    return 1 + length(items[1:])


print(length(["a", "b", "c", "d"]))
```

It prints:

```text
4
```

An empty list has 0 items. Any other list has 1 item plus however many are in the rest.

</details>

## Say why

Why must a function that calls itself have a stopping case? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each call hands a smaller job on.
- Without a case that needs no call, the calls never end and no answers come back.

</details>

## Practice

1. What does this print?

```python
def echo(word, times):
    if times == 0:
        return ""
    return word + echo(word, times - 1)


print(echo("ha", 3))
```

<details><summary>Answer</summary>

It prints:

```text
hahaha
```

`echo("ha", 3)` is `"ha"` joined to `echo("ha", 2)`, and so on down to `echo("ha", 0)`, which gives an empty piece of text.

</details>

2. This function is meant to stop. Calling `hop(5)` ends in `RecursionError`. Why, and what one change fixes it?

```python
def hop(n):
    if n == 0:
        return
    hop(n - 2)
```

<details><summary>Answer</summary>

From 5 it goes to 3, 1, −1, −3. It steps over 0 and never lands on it. Change the test to `if n <= 0:` so any number at or below 0 stops it.

</details>

3. How many times is `total` called for a list of 6 items?

<details><summary>Answer</summary>

7 times: once for each length from 6 down to 0. The last call, with the empty list, is the one that stops.

</details>

4. Write `biggest(items)`, which returns the largest number in a list that has at least one item. Don't use a loop or `max`.

<details><summary>Answer</summary>

```python
def biggest(items):
    if len(items) == 1:
        return items[0]
    rest = biggest(items[1:])
    if items[0] > rest:
        return items[0]
    return rest


print(biggest([3, 9, 4]))
```

It prints:

```text
9
```

A list of one item is its own biggest. Otherwise the answer is the first item or the biggest of the rest, whichever is larger.

</details>

5. A list can hold lists. This function counts the numbers at every level. Why would it be hard to write with loops alone?

```python
def count(items):
    n = 0
    for item in items:
        if type(item) == list:
            n += count(item)
        else:
            n += 1
    return n


print(count([1, [2, 3], [4, [5]]]))
```

<details><summary>Answer</summary>

It prints:

```text
5
```

`type(item) == list` asks whether the item is itself a list. With loops alone you'd need one loop inside another for every level, and you don't know ahead of time how many levels there are. The function calls itself once for each list it meets, however deep they go.

</details>

6. While `countdown(3)` is printing "Lift off", how many calls of `countdown` have started and not yet finished?

<details><summary>Answer</summary>

4: `countdown(3)`, `countdown(2)`, `countdown(1)`, and `countdown(0)`. The first three are waiting. The fourth is the one printing.

</details>

## Check yourself

1. What two parts does a recursive function need?
2. What happens when the stopping case can't be reached?
3. Two calls of the same function are both unfinished. Do they share their names?

<details><summary>Answer</summary>

1. A stopping case that needs no further call, and a step that calls the function with a smaller job.
2. The calls pile up until Python stops the program with `RecursionError`.
3. No. Each call has its own copy of the function's names.

</details>

## Try it outside the lesson

Today, write down what each of four people in a line says to pass their places back, starting with the person at the front.

**Worth keeping:** a function that calls itself needs a stopping case and a step toward it.

## Where this goes next

- [Recursion that draws](./04-recursion-that-draws.md): a tree drawn by a function that calls itself twice.

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
