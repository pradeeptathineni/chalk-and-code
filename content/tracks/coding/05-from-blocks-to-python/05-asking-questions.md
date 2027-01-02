---
id: coding.from-blocks-to-python.asking-questions
title: "Asking questions with input"
summary: "Make a program that talks with a person: ask, turn the typed text into a number, work something out, and answer."
level: 2
tags: [coding, python, input, strings]
track: coding
unit: from-blocks-to-python
prerequisites: [coding.from-blocks-to-python.for-and-while, coding.from-blocks-to-python.variables, coding.from-blocks-to-python.print]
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

## From earlier lessons

- From [for and while](./04-for-and-while.md), unit 5: use `for` when you know the number of passes, and `while` when you only know when to stop.
- From [Variables and input](./02-variables.md), unit 5: `=` works out the right side first, and then stores it under the name on the left.
- From [Your first Python program](./01-print.md), unit 5: text in quotes is shown as it is.

Which loop do you use when you don't know how many tries a player needs?

<details><summary>Answer</summary>

`while`.

</details>

## Start here

A waiter asks, "How many at your table?" You are there with two friends. What do you answer? You already know this one: 3. A question was asked, you answered, and the answer gets used to pick a table.

In Variables you asked one question with `input`. Most useful programs ask several, work something out from all the answers, and reply. A tip sharer asks for the bill and how many people are paying. A quiz asks ten questions and keeps count. A game asks for a move, again and again.

This lesson is about holding that conversation: asking clearly, turning each answer into the right kind of number, and answering in one tidy line.

## The common wrong idea

"`int` turns anything a person types into a number."

It feels right because `int("12")` works. It works only for whole numbers written in digits. `int("2.50")` stops with an error, and so does `int("twelve")`. A number with a decimal point needs `float`. And until one of the two has done its job, what was typed is still text: `"12" * 2` is `"1212"`.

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

The words inside `input(...)` are the question, called the **prompt**. End it with a space so the answer doesn't sit right up against it. Whatever is typed goes into the variable on the left. It arrives as text, even if you type digits, because Python gets the characters you typed and does not guess whether you meant a number.

For a number, wrap the `input` in `int` for whole numbers, or `float` for numbers with a decimal point:

<!-- typed: 4 | 2.50 -->

```python
tickets = int(input("How many tickets? "))
price = float(input("Price of one ticket? "))
print("That comes to", tickets * price)
```

With `4` and `2.50` typed, it shows:

```text
How many tickets? 4
Price of one ticket? 2.50
That comes to 10.0
```

Read `int(input(...))` from the inside out: ask, then turn the answer into a whole number.

If the person types `four`, `int` can't make a number of it and the program stops with a `ValueError`. For now, type sensible answers. Unit 10 shows how to catch the error and ask again.

**A good prompt** says what is wanted and in what form: `"Price of one ticket? "` beats `"Number: "`. If there are limits, say them: `"How many players (2 to 4)? "`.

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

**Unit 5 problems.** You have reached the end of the unit. The pad below has problems that use what the whole unit taught, each with a check. Write them without looking back, then go back for anything you needed.

Open the sim: [Unit 5 problems](../../../sims/code-pad/index.html?mode=unit5)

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
3. `round(each, 2)` keeps two decimal places. It shows `12.2`, not `12.20`, because Python does not add extra zeros to fill two places.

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

## Say why

Why does a typed 5 need int() before you add 1 to it? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- input always gives back text.
- Text can't be added to a number.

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

## Try it outside the lesson

Today, write down two questions a program could ask you, and whether each answer should be text, a whole number, or a number with a decimal point.

**Worth keeping:** `input` always gives back text, so turn it into a number before you do sums with it.

## Where this goes next

- [Unit 6: Functions and your own tools](../06-functions-and-your-own-tools/index.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
