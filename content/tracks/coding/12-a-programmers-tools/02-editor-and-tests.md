---
id: coding.a-programmers-tools.editor-and-tests
title: "An editor, and running your tests"
summary: "Write code in an editor made for it, run a program and its tests from the terminal, and work in the loop every programmer uses: edit, run, read, fix."
level: 3
tags: [coding, tools, editor, terminal, testing]
track: coding
unit: a-programmers-tools
prerequisites: [coding.a-programmers-tools.the-terminal, coding.when-things-go-wrong.tests, coding.functions-and-tools.step-through-it, coding.from-blocks-to-python.print]
sims: [terminal]
sources:
  - { title: "Python Setup and Usage", url: "https://docs.python.org/3/using/index.html", license: "PSF-2.0", use: reference }
  - { title: "pytest documentation, Get Started", url: "https://docs.pytest.org/en/stable/getting-started.html", license: "MIT", use: reference }
  - { title: "Visual Studio Code documentation, Python tutorial", url: "https://code.visualstudio.com/docs/python/python-tutorial", license: "reference only", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - say what a code editor does that a word processor doesn't
> - run a Python file and its tests from the terminal
> - read a failing test's report and go straight to the line

## From earlier lessons

- From [The terminal: talk to the computer in words](./01-the-terminal.md), unit 12: a terminal does what the line says, from the folder you are in.
- From [Tests: prove it works](../10-when-things-go-wrong/02-tests.md), unit 10: a passing test proves only the cases it checks.
- From [Step through it: watch a program run](../06-functions-and-your-own-tools/04-step-through-it.md), unit 6: look for the first line where a value is not what you expected.
- From [Your first Python program](../05-from-blocks-to-python/01-print.md), unit 5: Python shows text in quotes as it is.

You run a file and get "no such file". What do you check?

<details><summary>Answer</summary>

Which folder you are in, and the file's name.

</details>

## Start here

A shop sign reads OPNE. What word was meant? You already know this one: OPEN. You spotted two letters in the wrong order, and a computer is far less forgiving about that.

A Python program is plain text. You could write one in the simplest notes app on the computer. So why does every programmer use a special editor?

Try reading 200 lines of code with every word in the same color, no line numbers, and no warning when a bracket is left open. The code pad you have used all course is a small code editor. It colors the words, numbers the lines, and indents for you. A full editor on a computer does all of that and a great deal more.

## The common wrong idea

"I can write code in a word processor."

It feels right because code is text and a word processor is for text. A word processor saves much more than your letters: fonts, sizes, page margins. It also "helps" by turning straight quotes into curly ones and `--` into a long dash, and Python can't read either. Code needs a **plain text** file and an editor that leaves every character exactly as you typed it.

## The idea

**What a code editor gives you:**

- **Color** for the parts of the language, so a missing quote shows up as half the screen turning the wrong color.
- **Line numbers**, so "line 27" in an error message is somewhere you can go.
- **Indenting** that follows Python's rules.
- **Find**, across one file or a whole project.
- **Many files** open side by side, with the project's folders in a panel.
- **Warnings as you type**: a name that doesn't exist is underlined before you ever run the program.
- **A terminal built in**, so you run the program without leaving.
- **A debugger**: the Step button, grown up. You click beside a line to set a **breakpoint**, the program runs until it reaches that line and pauses, and you look at every value, then step on.

Editors people use for Python include Visual Studio Code, PyCharm, and Thonny, which is made for beginners. Python itself comes with a simple one called IDLE. All are free to start with. Which one matters much less than using one.

**The loop.** Whatever the editor, the day's work is one small loop:

1. **Edit** the file and save it.
2. **Run** it, or its tests, in the terminal.
3. **Read** what came back.
4. **Fix**, and go around again.

```text
~/projects/guess $ python3 guess.py
A guess of 3 when the number is 10: higher
Found in 3 guesses: Good.
~/projects/guess $ python3 -m pytest guess.py
.F
FAILED test_rating
    line 27: assert rating(3) == "Sharp!"
1 failed, 1 passed
```

A dot is a test that passed. `F` is one that failed. The report names the test and shows the line that was not true. That tells you where to look before you open the file: `rating(3)` should be "Sharp!" and isn't. On a computer, pytest's report is longer and also shows the values on each side.

Saving matters. The terminal runs the file as it is **on disk**. If you change the code and forget to save, you run the old program and wonder why nothing changed. Everyone does this. When a fix seems to do nothing, check that you saved.

**On your own computer.** The practice terminal has Python and pytest ready. A real computer needs them installed once. Ask whoever looks after the computer first.

1. Install Python from [python.org/downloads](https://www.python.org/downloads/). Many Linux computers already have it.
2. In a terminal, go to your project folder and make a private place for this project's tools, called a **virtual environment**: `python3 -m venv .venv` (on Windows, `py -m venv .venv`). On Ubuntu or Debian, if it fails, install the missing part with `sudo apt install python3-venv` and run it again.
3. On a Mac or Linux, turn it on: `source .venv/bin/activate`. The prompt now starts with `(.venv)`. Then install pytest into it: `python -m pip install pytest`
4. On Windows, skip turning it on, because home computers often block the script that does it. Name the environment's own Python instead: `.venv\Scripts\python -m pip install pytest`, and later `.venv\Scripts\python -m pytest quiz.py`

On a Mac or Linux, turn the environment on each time you open a new terminal for the project. Installing into a virtual environment works on every kind of computer. Installing straight into the computer's own Python is refused on many Linux computers, with a message about an "externally managed environment".

## Play with it

[![Practice terminal simulation, run it and test it](../../../sims/terminal/preview.png)](../../../sims/terminal/index.html?mode=run)

Open the sim: [Practice terminal](../../../sims/terminal/index.html?mode=run)

Try this:
1. Go to the folder and run the program. Its second line of output is wrong. Can you see why from the output alone?
2. Run the tests. Read the report: which test, which line?
3. Type `edit guess.py`. A small editor opens. Fix `rating`, then **Save and close**.
4. Press the up arrow until the pytest command comes back, and run it again.

## Worked example

The same loop on a computer, with a real editor. The file has the same bug.

1. Open the folder `projects/guess` in the editor. `guess.py` is in the panel on the left. Click it.
2. Open the editor's terminal. It starts in the project's folder, so there is no `cd` to do.
3. With the virtual environment on, run `python3 -m pytest guess.py` (on Windows, `.venv\Scripts\python -m pytest guess.py`). One test fails, at line 27.
4. Line 27 is in the test. The test is right: the rule is that 3 guesses or fewer is "Sharp!". So the bug is in `rating`. Read it: `if count < 3` leaves 3 out. Change `<` to `<=`.
5. **Save.** Press the up arrow in the terminal and Enter. `2 passed`.

Five steps, about a minute. The test said where to look, the editor took you there, and the terminal confirmed the fix.

## Your turn (faded example)

Put the loop's steps in order, and fill in the two commands.

```text
A. Read the report: which test failed, on which line?
B. Run the tests again:      $ python3 -m ______ quiz.py
C. Fix the function and save the file.
D. Run the tests:            $ ______ -m pytest quiz.py
```

<details><summary>Answer</summary>

D, A, C, B.

```text
$ python3 -m pytest quiz.py
```

Both commands are the same line, which is why the up arrow is worth knowing.

</details>

## Say why

Why can a fix seem to change nothing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The terminal runs the file saved on disk.
- An edit you haven't saved isn't in it.

</details>

## Practice

1. Name four things a code editor does that a plain notes app doesn't.
2. A test report shows `..F.`. How many tests ran, how many passed, and which one failed?
3. You fix a bug, run the tests, and get exactly the same failure. Name two likely reasons.
4. In the practice terminal, break `hint` on purpose: swap `"higher"` and `"lower"`. Run the tests. What does the report say? Put it back.
5. What is a breakpoint, and which button in the code pad does a similar job?

<details><summary>Answer</summary>

1. Any four of: colors the code, numbers the lines, indents for you, finds across files, warns as you type, has a terminal built in, has a debugger.
2. Four ran, three passed, the third failed.
3. The file wasn't saved, or the fix was made in a different place from the bug. A third: you are running a different file from the one you edited.
4. `test_hint` fails on its first `assert`, `hint(3, 10) == "higher"`.
5. A mark on a line where the program will pause so you can look at the values. **Step** in the code pad pauses after every line.

</details>

## Check yourself

1. Why not write code in a word processor?
2. In a pytest report, what do `.` and `F` mean?
3. What should you check first when a fix seems to change nothing?

<details><summary>Answer</summary>

1. It doesn't save plain text, and it changes characters such as quotes.
2. A test that passed, and a test that failed.
3. That the file was saved.

</details>

## Try it outside the lesson

Today, change one line of a small program so that a test fails, save, run the test, read the report, and put the line back.

**Worth keeping:** edit, save, run, read, and fix. If a fix changes nothing, check that you saved.

## Where this goes next

- [Version control: never lose working code](./03-version-control.md)

## Sources and credits

The practice terminal and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
