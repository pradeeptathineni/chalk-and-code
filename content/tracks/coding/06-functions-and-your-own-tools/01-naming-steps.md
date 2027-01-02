---
id: coding.functions-and-tools.naming-steps
title: "Naming a set of steps"
summary: "Define a function once, call it many times, and trace the order in which lines run."
level: 2
tags: [coding, python, functions]
track: coding
unit: functions-and-tools
prerequisites: [coding.from-blocks-to-python.for-and-while, coding.loops-and-patterns.your-own-block, coding.from-blocks-to-python.if]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, More Control Flow Tools", url: "https://docs.python.org/3/tutorial/controlflow.html", license: "PSF-2.0", use: reference }
  - { title: "OpenStax Introduction to Python Programming, 6.1 Defining functions", url: "https://openstax.org/books/introduction-python-programming/pages/6-1-defining-functions", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - define a function with `def` and call it
> - trace where the program goes during a call
> - see when a repeated group deserves a name

## From earlier lessons

- From [for and while](../05-from-blocks-to-python/04-for-and-while.md), unit 5: use `for` when you know the number of passes.
- From [Make your own block](../02-loops-and-patterns/05-your-own-block.md), unit 2: define a block once, use it as often as you like.
- From [Decisions in Python](../05-from-blocks-to-python/03-if.md), unit 5: the indented lines belong to the line above them.

How many times does the body of `for i in range(3):` run?

<details><summary>Answer</summary>

3 times.

</details>

## Start here

Someone says "brush your teeth." Do they need to list every step, from picking up the brush to rinsing? You already know this one: no. The short name stands for steps you know.

A recipe says "make the sauce (see page 4)". Why not print the sauce steps again every time?

## The common wrong idea

"Writing `def` runs the steps."

It feels right because you have just written the steps, so it seems they have happened.

`def` only **saves** the steps under a name. They run when you **call** the name with brackets: `cheer()`.

## The idea

A **function** is a named group of instructions.

```python
def cheer():
    print("Hip hip")
    print("Hooray!")

print("start")
cheer()
cheer()
print("end")
```

It prints:

```text
start
Hip hip
Hooray!
Hip hip
Hooray!
end
```

The indented lines are the **body**. At a call, Python jumps into the body, runs it, and comes back to the line after the call. Define a function above the first line that calls it.

## Play with it

[![Code pad simulation, naming steps](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=naming)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=naming)

The program is already in the code pad. Press **Run**.

Try this:
1. Delete both calls. What prints?
2. Write `cheer` without brackets on its own line. Does anything happen?
3. Put `cheer()` inside `for i in range(3):`. Count the lines before you run it.

The program in the code pad ends with a task in its comments. Do it there, then press **Check my work** to see what is done and what is still missing. **Start over** brings the first program back.

On paper: write a three-step dance on a card headed `spin`. Then write a program that says `spin` twice and have someone act it out, going to the card each time.

## Worked example

This prints a rhyme with a repeated chorus.

```python
def chorus():
    print("Row, row")
    print("down the stream")

print("Verse one")
chorus()
print("Verse two")
chorus()
```

It prints:

```text
Verse one
Row, row
down the stream
Verse two
Row, row
down the stream
```

1. The two repeated lines became one function.
2. To change the chorus, you now edit one place and both calls change.

## Your turn (faded example)

Finish `line` so this prints a ten-dash line above and below the word.

```text
def line():
    ______

line()
print("menu")
line()
```

<details><summary>Answer</summary>

```python
def line():
    print("-" * 10)

line()
print("menu")
line()
```

It prints:

```text
----------
menu
----------
```

</details>

## Say why

Why does nothing happen when a program only has a def? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- def saves the steps under a name.
- They run only when a call asks for them.

</details>

## Practice

1. A function body has 2 `print` lines and is called 4 times. How many lines appear?
2. What does this print?

```python
def a():
    print("A")

def b():
    a()
    print("B")

b()
a()
```

3. This fails. Why, and how do you fix it?

```text
hello()

def hello():
    print("hello")
```

4. Write `stairs()` that prints three growing rows of `#`, using a loop, then call it twice.
5. Break "get ready for school" into a `main` function that calls three smaller functions. Each prints one or two steps.

<details><summary>Answer</summary>

1. 2 × 4 = 8.
2. `b` calls `a` first, then prints B. The last line calls `a` again. It prints:

```text
A
B
A
```

3. Line 1 calls `hello` before Python has read the `def`, so it raises `NameError`. Move the call below the function.
4. The loop lives inside the function:

```python
def stairs():
    for i in range(1, 4):
        print("#" * i)

stairs()
stairs()
```

It prints:

```text
#
##
###
#
##
###
```

5. One possible answer:

```python
def wash():
    print("brush teeth")

def dress():
    print("put on clothes")

def pack():
    print("pack bag")

def main():
    wash()
    dress()
    pack()

main()
```

It prints:

```text
brush teeth
put on clothes
pack bag
```

`main` reads like the plan. Each detail has its own place.

</details>

## Check yourself

1. What does `def` do?
2. What makes a function run?
3. Where does the program go when a function finishes?

<details><summary>Answer</summary>

1. Saves a group of instructions under a name.
2. A call: the name followed by brackets.
3. Back to just after the call.

</details>

## Try it outside the lesson

Today, pick a routine you repeat, give it a short name, and write its steps under the name.

**Worth keeping:** `def` saves the steps, and a call runs them.

## Where this goes next

- [Inputs and outputs](./02-inputs-and-outputs.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
