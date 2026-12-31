---
id: coding.from-blocks-to-python.asking-questions
title: "Asking questions with input"
summary: "Make a program that talks with a person: ask, turn the typed text into a number, work something out, and answer."
level: 2
tags: [coding, python, input, strings]
track: coding
unit: from-blocks-to-python
prerequisites: [coding.from-blocks-to-python.for-and-while]
sims: [code-pad]
sources:
  - { title: "Python Standard Library, Built-in Functions: input", url: "https://docs.python.org/3/library/functions.html#input", license: "PSF-2.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
---

> **After this lesson you can:**
> - ask a question with `input` and keep the answer
> - turn a typed answer into a number with `int` or `float`
> - build a line of output from words and numbers

## Start here

Every program so far did the same thing each time you ran it. A program gets interesting when it asks you something and what happens next depends on your answer. A calculator asks for numbers. A game asks for a move. A quiz asks for an answer.

Python has one tool for asking: `input`. It prints a question, waits for a person to type and press Enter, and hands back what they typed.

## The common wrong idea

"If I type 12, the program has the number 12."

It feels right because you typed digits. `input` always hands back **text**: the characters `1` and `2`, in quotes, `"12"`. Text can't be added or multiplied like a number. `"12" + 1` is an error, and `"12" * 2` is `"1212"`. To do sums, turn the text into a number first with `int("12")`.

## The idea

<!-- typed: Ana -->

```python
name = input("What is your name? ")
print("Hello,", name)
```

With `Ana` typed, it shows:

```text
What is your name? Ana
Hello, Ana
```

The words inside `input(...)` are the question, called the **prompt**. End it with a space so the answer doesn't sit right up against it. Whatever is typed goes into the variable on the left.

For a number, wrap the `input` in `int` for whole numbers, or `float` for numbers with a decimal point:

<!-- typed: 11 -->

```python
age = int(input("How old are you? "))
print("In ten years you will be", age + 10)
```

With `11` typed, it shows:

```text
How old are you? 11
In ten years you will be 21
```

Read `int(input(...))` from the inside out: ask, then turn the answer into a whole number.

If the person types `eleven`, `int` can't make a number of it and the program stops with a `ValueError`. For now, type sensible answers. Unit 10 shows how to catch the error and ask again.

**Putting words and numbers on one line.** `print` takes several things separated by commas and puts a space between them, whatever kind they are:

```python
name = "Ana"
seconds = 3 * 60
print(name, "can plank for", seconds, "seconds")
```

It prints:

```text
Ana can plank for 180 seconds
```

In the code pad, when a program is waiting for an answer, a typing box appears under the output. Type there and press Enter.

## Play with it

[![Code pad simulation, ask, work out, answer](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=ask)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=ask)

Try this:
1. Run it and type your name in the box.
2. Do the three tasks in the comments: ask for minutes, turn them into seconds, print the line.
3. Press **Check my work**. It runs your program with two different sets of answers.
4. Run it once more and type `three` for the minutes. Read the error message.

## Worked example

A tip sharer: ask for a bill and how many people, and say what each pays.

<!-- typed: 36.60 | 3 -->

```python
bill = float(input("How much was the bill? "))
people = int(input("How many people? "))
each = bill / people
print("Each person pays", round(each, 2))
```

With `36.60` and `3` typed, it shows:

```text
How much was the bill? 36.60
How many people? 3
Each person pays 12.2
```

1. The bill can have a decimal point, so it is a `float`. People come in whole numbers, so `int`.
2. Ask first, then work out, then answer: three steps, in that order.
3. `round(each, 2)` keeps two decimal places. It shows `12.2` because Python doesn't print a zero on the end of a number.

## Your turn (faded example)

Finish the program so it asks for a number and prints its double.

```text
number = ______(input("Give me a number: "))
print("Double that is", ______)
```

<details><summary>Answer</summary>

<!-- typed: 21 -->

```python
number = int(input("Give me a number: "))
print("Double that is", number * 2)
```

With `21` typed, it prints `Double that is 42`.

</details>

## Practice

1. What does `input` always hand back, whatever is typed?
2. What do these print? `print("5" + "5")`, `print(int("5") + int("5"))`, `print("5" * 3)`.
3. Write a program that asks for a first name and a favorite food and prints one sentence using both.
4. Write a program that asks for a length in meters and prints it in centimeters.
5. Combine with the last lesson: ask for a number, then count down from it to 1 with a `while` loop, and print "Lift off!".

<details><summary>Answer</summary>

1. Text, also called a string.
2. `55`, then `10`, then `555`. Joining text, adding numbers, repeating text.
3. One way:

<!-- typed: Ana | noodles -->

```python
name = input("Your first name? ")
food = input("Your favorite food? ")
print(name, "would eat", food, "every day.")
```

4. One way:

<!-- typed: 1.5 -->

```python
meters = float(input("Length in meters? "))
print("That is", meters * 100, "centimeters")
```

5. One way:

<!-- typed: 3 -->

```python
count = int(input("Count down from? "))
while count > 0:
    print(count)
    count -= 1
print("Lift off!")
```

</details>

## Check yourself

1. What is a prompt?
2. Why write `int(input(...))`?
3. Which do you use for a price with pennies: `int` or `float`?

<details><summary>Answer</summary>

1. The question that `input` shows.
2. `input` gives back text, and `int` turns it into a whole number you can do sums with.
3. `float`

</details>

## Where this goes next

- [Unit 6: Functions and your own tools](../06-functions-and-your-own-tools/index.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
