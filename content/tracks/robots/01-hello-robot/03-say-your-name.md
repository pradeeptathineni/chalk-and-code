---
id: robots.hello-robot.say-your-name
title: "Make it say your name"
summary: "Use text and a variable so the program speaks your name and prints a greeting."
level: 1
tags: [robots, python]
track: robots
unit: hello-robot
prerequisites: [robots.hello-robot.beeps, coding.from-blocks-to-python.variables, coding.from-blocks-to-python.print, robots.hello-robot.wake-it-up]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - put text in quotes and store it in a variable
> - join pieces of text into a sentence
> - say the difference between `speak`, `beep` and `print`

## From earlier lessons

- From [Beep: time and pitch](./02-beeps.md), unit 1: in beep, the first number is how long and the second is how high.
- From [Variables and input](../../coding/05-from-blocks-to-python/02-variables.md), unit 5 of Coding: `=` stores what is on the right under the name on the left.
- From [Your first Python program](../../coding/05-from-blocks-to-python/01-print.md), unit 5 of Coding: text in quotes is shown as it is.
- From [Wake the robot up](./01-wake-it-up.md), unit 1: a program runs one command at a time, from top to bottom.

What does print("pet") show?

<details><summary>Answer</summary>

pet

</details>

## Start here

First, one from daily life. A birthday card says "Happy birthday, ____" and it is for your friend Ana. What goes in the gap?

<details><summary>Answer</summary>

Ana. You already know this one. A program can have a gap like that too.

</details>

A greeting card can say "Happy birthday, ____" with a gap for a name. How could a program have a gap like that, so you fill it in once and use it many times?

## The common wrong idea

"`speak` makes the robot talk." It looks that way, because it sits next to the robot commands. In fact `speak` uses your **computer's** voice and speaker. The robot itself only beeps. Run it on a real robot and listen for where the sound comes from.

## The idea

Text in quotes is a **string**: `"Hello"`. A **variable** is a name that holds a value.

```python
name = "Sam"
speak("Hello, " + name)
```

`=` means "put the value on the right into the name on the left". `+` joins two strings. Notice the space inside `"Hello, "`. Without it you get `Hello,Sam`.

| Command | What happens | Where |
|---|---|---|
| `beep(1, 880)` | a tone | the robot |
| `speak("hi")` | a spoken sentence, also shown as text | the computer |
| `print("hi")` | words on the screen | the computer |

A real robot also keeps its own name. `setName("Bolt")` changes it and `getName()` reads it back.

To join a number to text, turn the number into text with `str()`: `"I am " + str(11)`.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=hello)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=hello)

Press **Run**, then make it yours.

Try this:
1. Change `Sam` to your name. Tick **Play sounds** to hear it.
2. Add `print("Bye, " + name)`. Did you have to type your name again?
3. Remove the quotes: `name = Sam`. Predict the error before you run it.

## Worked example

```python
name = "Asha"
setName("Bolt")
speak("Hi " + name + ", I am " + getName())
```

1. `name` now holds `Asha`.
2. The robot's name becomes `Bolt`. That is a different thing from your variable.
3. `getName()` hands back `Bolt`, and the three strings and the name join into `Hi Asha, I am Bolt`.

## Your turn (faded example)

Finish the program so it prints `Sam is 12 years old`.

```text
name = "Sam"
age = 12
print(name + " is " + ____ + " years old")
```

<details><summary>Answer</summary>

`str(age)`. `age` holds a number, and `+` cannot join a number to text. `str(age)` makes the string `12`.

</details>

## Say why

Why do "name" and name give different results? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Quotes mean the characters themselves.
- Without quotes the name is looked up, and you get what it holds.

</details>

## Practice

1. What does `print("a" + "b")` show?

<details><summary>Answer</summary>

`ab`. No space appears unless you put one inside quotes.

</details>

2. `x = "robot"`. What is the difference between `print(x)` and `print("x")`?

<details><summary>Answer</summary>

`print(x)` shows `robot`, the value in the variable. `print("x")` shows the letter `x`, because quotes make it plain text.

</details>

3. What prints? `pet = "cat"`, then `pet = "dog"`, then `print("my " + pet)`.

<details><summary>Answer</summary>

`my dog`. The second line replaced the value.

</details>

4. Write a program that stores your name once, beeps once for attention, then speaks a greeting and prints a goodbye.

<details><summary>Answer</summary>

For example: `name = "Lee"`, `beep(0.5, 880)`, `speak("Hello, " + name)`, `print("Goodbye, " + name)`. The name is typed once, so changing it takes one edit.

</details>

## Check yourself

1. Why do strings need quotes?
2. Where does the sound of `speak` come from?
3. What does `str()` do?

<details><summary>Answer</summary>

1. So Python reads them as text and not as a name or a command.
2. From the computer, not the robot.
3. It turns a value such as a number into text.

</details>

## Try it outside the lesson

**One thing to do today:** pick one sentence you say often and mark the part that changes each time. That part is what a variable would hold.

**Worth keeping:** quotes mean the text itself; no quotes means look up what the name holds.

## Where this goes next

- [Driving](../02-driving/index.md): now make it move.

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
