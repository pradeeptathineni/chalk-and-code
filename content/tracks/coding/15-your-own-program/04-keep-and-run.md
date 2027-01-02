---
id: coding.your-own-program.keep-and-run
title: "Keep it and run it on your own computer"
summary: "Save your program as a file, run it with real Python from a terminal, run its tests with pytest, and see what Python on a computer can do that the code pad can't."
level: 3
tags: [coding, python, project, terminal, tools]
track: coding
unit: your-own-program
prerequisites: [coding.your-own-program.let-someone-use-it, coding.a-programmers-tools.the-terminal, coding.a-programmers-tools.editor-and-tests, coding.functions-and-tools.reusing-code]
sims: [code-pad]
sources:
  - { title: "Python Setup and Usage", url: "https://docs.python.org/3/using/index.html", license: "PSF-2.0", use: reference }
  - { title: "Python Setup and Usage, Using Python on Windows", url: "https://docs.python.org/3/using/windows.html", license: "PSF-2.0", use: reference }
  - { title: "pytest documentation, Get Started", url: "https://docs.pytest.org/en/stable/getting-started.html", license: "MIT", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - keep your program as a `.py` file
> - run it with Python from a terminal on a computer
> - run its tests with pytest
> - say what the code pad is and what full Python adds

## From earlier lessons

- From [Let someone use it](./03-let-someone-use-it.md), unit 16: fix the program instead of explaining it.
- From [The terminal: talk to the computer in words](../12-a-programmers-tools/01-the-terminal.md), unit 12: a terminal does what the line says, from the folder you are in.
- From [An editor, and running your tests](../12-a-programmers-tools/02-editor-and-tests.md), unit 12: the terminal runs the file saved on disk.
- From [Reusing your code](../06-functions-and-your-own-tools/03-reusing-code.md), unit 6: importing a file runs its lines.

What does the terminal run, the file on screen or the file saved on disk?

<details><summary>Answer</summary>

The one saved on disk.

</details>

## Start here

You write a letter on paper and carry it to a friend's house. Can your friend read it there? You already know this one: yes.

Your Python so far ran in the code pad on these pages. The pad runs a small Python that was made for these lessons. It is honest Python: every example in this course was checked against the real thing. But it lives in a web page.

Your program doesn't have to. A Python program is a plain text file whose name ends in `.py`. Any computer with Python installed can run it: yours, a friend's, a school's, a server on the other side of the world. In this lesson your program leaves the page.

## The common wrong idea

"My program only works on this website."

It feels right because this is the only place you have seen it run. The website was a place to practice. The language is Python, the same one used to steer spacecraft, study diseases, and run large parts of the internet, and the file you keep is an ordinary Python file.

## The idea

**1. Keep the file.** In the code pad press **Keep a copy**. You get a file such as `my_program.py`. If no file appears, the page tells you; then select all of your program, copy it, and paste it into a new file in a plain text editor (Notepad, or TextEdit after **Format**, **Make Plain Text**), saved with a name ending in `.py`. If you kept copies before, the new one may have a number added, such as `my_program (1).py`, while `my_program.py` is still the oldest. Delete or move the old ones, then press **Keep a copy** once more. If you are signed in, the program is also kept in your notebook.

**2. Get Python.** It is free.

- **Windows:** install Python from [python.org/downloads](https://www.python.org/downloads/) or from the Microsoft Store.
- **Mac:** download the installer from [python.org/downloads](https://www.python.org/downloads/) and run it.
- **Linux:** Python is usually there already.
- **Chromebook:** Python runs in its Linux setting, which has to be turned on first.
- **A phone or tablet** can't do this lesson well. Use a computer at home, school, or a library. Ask whoever looks after the computer before installing anything.

**3. Open a terminal.** A terminal is a window where you type commands to the computer in words. On Windows open **Terminal** or **PowerShell** from the Start menu. On a Mac open **Terminal** from Applications, Utilities. Check Python is there:

```text
python3 --version
```

On Windows type `py --version` instead. You should see something like `Python 3.14.2`. Any number from 3.10 up is fine for this course.

**4. Go to your file and run it.** `cd` means "change directory", which is the terminal's word for a folder. If the file is in Downloads:

```text
cd Downloads
python3 my_program.py
```

On Windows: `py my_program.py`. Your program runs in the terminal. Its questions appear there and you type your answers there.

**5. Run the tests.** pytest has to be installed once, in a virtual environment, as in [An editor, and running your tests](../12-a-programmers-tools/02-editor-and-tests.md):

```text
python3 -m venv .venv
source .venv/bin/activate
python -m pip install pytest
python -m pytest my_program.py
```

On Ubuntu or Debian, if the first line fails, run `sudo apt install python3-venv` and try again.

On Windows, skip the second line and name the environment's own Python:

```text
py -m venv .venv
.venv\Scripts\python -m pip install pytest
.venv\Scripts\python -m pytest my_program.py
```

pytest finds every function whose name starts with `test_`, runs each one, and prints a dot for each pass and a summary such as `4 passed`.

For this to work the last lines of your program must be:

```python
def main():
    print("The program runs here.")

if __name__ == "__main__":
    main()
```

It prints:

```text
The program runs here.
```

`__name__` is a name Python sets for you. It is `"__main__"` when the file is run directly, and something else when another program, such as pytest, opens the file to use its functions. So `main()` runs when you run the program, and stays quiet while pytest runs the tests. The project starter in the code pad already ends this way.

**What is different on a computer?**

| | Code pad | Python on a computer |
|---|---|---|
| Where output goes | the Output box | the terminal |
| Step and "What the names hold" | built in | a debugger, in an editor or with `python3 -m pdb` |
| Turtle drawings | the drawing board | a window that opens on screen |
| Files | pretend files that last while the page is open | `open` reads and writes real files |
| What is included | the parts these lessons use | everything: hundreds of modules (ready-made sets of tools), and many thousands more to install |
| A feature that is missing | stops and says "not in the code pad" | it is there |

Anything you wrote in the pad runs on a computer unchanged, with one addition: a drawing needs `turtle.done()` as its last line, or its window closes the moment the drawing ends. The other way around is not always true, because full Python is much bigger. That is the direction you want: nothing you learned here has to be unlearned.

## Play with it

[![Code pad simulation, your own program](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=project)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=project)

Try this:
1. Press **Check my work**. Every check should pass before you take the program away.
2. Make sure the last two lines are the `if __name__ == "__main__":` guard around `main()`.
3. Press **Keep a copy**. Find the file.
4. On a computer: run it with Python, then run its tests with pytest.

## Worked example

The flash-card example from the first lesson of this unit, kept as `flash_cards.py`, on a computer. What is typed after each dollar sign is a command. The rest is what the computer answers.

```text
$ python3 flash_cards.py
What is the capital of France? paris
Yes!
How many sides does a pentagon have? 5
Yes!
What is the largest animal alive? whale
Not quite. It is blue whale.
You got 2 of 3: 67%.

$ python3 -m pytest flash_cards.py
....                                                [100%]
4 passed in 0.01s
```

1. The first command runs the program. The answers were typed in the terminal.
2. The second runs the four tests. Four dots, four passes. The quiz did not start, because of the guard at the end of the file.
3. This is the same file the code pad ran, with not one character changed.

## Your turn (faded example)

Fill in the commands for a file called `guess.py` in a folder called `projects`.

```text
$ cd ______
$ python3 ______
$ python3 -m ______ guess.py
```

<details><summary>Answer</summary>

```text
$ cd projects
$ python3 guess.py
$ python3 -m pytest guess.py
```

On Windows, use `py guess.py` to run it and `.venv\Scripts\python -m pytest guess.py` to test it.

</details>

## Say why

Why put the start of the program under the main guard? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Importing a file runs its lines.
- The guard starts the program only when the file itself is run.

</details>

## Practice

1. Keep a copy of your program and find the file. What is it called, and which folder is it in?
2. On a computer, run `python3 --version` (or `py --version`). What does it say?
3. Run your program in the terminal. Does it behave as it did in the pad?
4. Run its tests with pytest. How many passed?
5. Change one line of the file in a text editor, save it, and run it again. Then put the changed program somewhere it will last: a folder of its own, with a name you will recognize in a year.
6. Send the file to someone who has Python, or sit them at your computer. They run it. You say nothing.

<details><summary>Answer</summary>

These are yours. If something goes wrong:

- **"python3 is not recognized" or "command not found":** on Windows use `py`. Otherwise Python isn't installed yet, or the terminal was open before it was. Close the terminal and open a new one.
- **"No such file or directory":** the terminal is in a different folder from the file. Type `ls` (or `dir` on Windows) to see what is in the folder you are in, and `cd` to the right one.
- **The tests start the program instead of testing it:** the guard around `main()` is missing.
- **`No module named pytest`:** the virtual environment isn't turned on in this terminal, or pytest isn't installed in it yet. Turn it on, then run the install line again.

Each of those is an error message. You know what to do with one: read the last line first.

</details>

## Check yourself

1. What does a Python file's name end with?
2. What command runs `quiz.py`?
3. What does the `if __name__ == "__main__":` guard do?

<details><summary>Answer</summary>

1. `.py`
2. `python3 quiz.py`, or `py quiz.py` on Windows.
3. It runs `main()` only when the file is run directly, so a tool such as pytest can open the file and test its functions without starting the program.

</details>

## Try it outside the lesson

Today, save a copy of your program in a folder of its own, with a name you will recognize.

**Worth keeping:** your program is an ordinary `.py` file, and Python on a computer can run it.

## Where this goes next

You have planned a program, built it in tested steps, watched a person use it, and run it with the same tool professionals use. That is the whole job, in small.

From here: make the "later" list from your plan real, one item at a time. Read [A programmer's tools](../12-a-programmers-tools/index.md) to learn the editor, version control, and the rest. Or start a second program.

- Back to the [Coding track](../index.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
