---
id: coding.objects-and-files.writing-and-reading-a-file
title: "Writing and reading a file"
summary: "Keep text in a file with open and with, read it back, and know when a file is wiped and when it grows."
level: 3
tags: [coding, python, files]
track: coding
unit: objects-and-files
prerequisites: [coding.objects-and-files.a-kind-of-a-kind, coding.from-blocks-to-python.variables, coding.lists-and-text.working-with-text]
sims: [code-pad]
sources:
  - { title: "Python documentation, The Python Tutorial, Reading and Writing Files", url: "https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files", license: "PSF-2.0", use: reference }
  - { title: "Python documentation, Built-in Functions, open", url: "https://docs.python.org/3/library/functions.html#open", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - write text to a file and read it back, with `open` and `with`
> - choose between `"w"`, which starts the file again, and `"a"`, which adds to the end
> - turn numbers into text on the way in and back into numbers on the way out

## From earlier lessons

- From [A kind of a kind](./04-a-kind-of-a-kind.md), unit 15: build one class on another only when the child really is a kind of the parent.
- From [Variables and input](../05-from-blocks-to-python/02-variables.md), unit 5: text must be turned into a number before you do sums with it.
- From [Working with text](../08-lists-and-text/03-working-with-text.md), unit 8: a string method hands back new text.

What does int("7") + 1 give?

<details><summary>Answer</summary>

8.

</details>

## Start here

You write a phone number on paper and go to bed. In the morning, is it still on the paper? You already know this one: yes.

Every program you have written so far forgets. A game counts your high score, the program ends, and the score is gone. Run it again and it starts from nothing.

That is because variables live in the computer's working memory, which is cleared when the program stops. To keep something, the program has to put it somewhere that stays: a **file**. A file is information stored under a name, outside the program. Your essays, your photos, and the `.py` file of the program itself are all files. This unit uses text files, which hold letters, digits, punctuation, spaces, and new lines.

## The common wrong idea

"Opening a file to write adds my text to what is already there."

It feels right because that is how a notebook works: you turn to the next empty line. Opening a file with `"w"` empties it **at once**, before you write a single letter.

```python
with open("list.txt", "w") as f:
    f.write("milk\n")

with open("list.txt", "w") as f:
    f.write("eggs\n")

with open("list.txt") as f:
    print(f.read())
```

It prints:

```text
eggs
```

The milk is gone. If you meant to add to the file, the letter you need is `"a"`, below.

## The idea

**Writing.** `open` takes the file's name and a letter for what you mean to do. `"w"` is for write. The line that starts with `with` opens the file and calls it `f` for the indented lines under it.

```python
with open("notes.txt", "w") as f:
    f.write("Feed the cat\n")
    f.write("Water the plants\n")

with open("notes.txt") as f:
    text = f.read()

print(text)
print(len(text))
```

It prints:

```text
Feed the cat
Water the plants

30
```

Four things to notice.

1. If `notes.txt` doesn't exist, `"w"` makes it. If it does exist, `"w"` empties it first.
2. `f.write` puts down exactly the text you give it. Unlike `print`, it adds no new line at the end. You write the `\n` yourself.
3. `open("notes.txt")` with no letter opens the file for reading. You can also write `"r"`. `f.read()` gives back the whole file as one string.
4. The text has two new-line characters in it, which is why `print` shows an empty line after it, and why its length is 30 and not 28.

**Why `with`?** A file that is open has to be closed, or the last of what you wrote may never reach it. That is because Python holds written text in memory and sends it to the file in batches, and closing sends what is left. `with` closes the file for you when the indented lines end, even if an error stops them halfway. After that, `f` is no use. `f.closed` says whether the file has been closed:

```python
with open("notes.txt", "w") as f:
    f.write("one line\n")

print(f.closed)
f.write("more")
```

It prints `True`, and then Python stops with:

```text
ValueError: I/O operation on closed file.
```

**Adding to the end.** `"a"` is for append. It keeps what is there and writes after it.

```python
with open("log.txt", "w") as f:
    f.write("Monday: 3 laps\n")

with open("log.txt", "a") as f:
    f.write("Tuesday: 5 laps\n")

with open("log.txt") as f:
    print(f.read())
```

It prints:

```text
Monday: 3 laps
Tuesday: 5 laps
```

So: `"w"` to start the file again, `"a"` to add to it, and nothing or `"r"` to read it.

**A text file holds only text.** Try to write a number and Python refuses.

```python
best = 42
with open("best.txt", "w") as f:
    f.write(best)
```

Python stops with:

```text
TypeError: write() argument must be str, not int
```

Turn the number into text with `str` on the way in. What you read back is text too, so turn it into a number with `int` before you do sums with it.

```python
best = 42
with open("best.txt", "w") as f:
    f.write(str(best))

with open("best.txt") as f:
    saved = f.read()

print(saved + "1")
print(int(saved) + 1)
```

It prints:

```text
421
43
```

**A file that isn't there.** Reading a file that doesn't exist is an error with its own name.

```python
with open("nope.txt") as f:
    print(f.read())
```

Python stops with:

```text
FileNotFoundError: [Errno 2] No such file or directory: 'nope.txt'
```

The next lesson shows how to catch it, because the first time a program runs, the file it saves to isn't there yet.

**Where is the file?** On a computer, a file opened by its name alone is in the folder the program was started from. You can open it afterwards in any editor. In the code pad on this page the files are pretend: they are listed under "The pad's files", they stay while the page is open, and they never touch your computer. The Python is the same either way.

## Play with it

[![Code pad simulation, writing a file](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=file-first)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=file-first)

Try this:
1. Press **Run** and look at `chores.txt` under "The pad's files". It holds only the fourth chore, which wiped out the other three. Now read the first loop: it wrote those three with no new lines between them, so they ran together.
2. Fix both faults, so the file ends with four chores, one on each line.
3. Read the file back and print it. Then write the number of chores to `count.txt`.
4. Press **Run** twice. The file should still hold four chores, not eight. Then press **Check my work**.

## Worked example

A program keeps the best score across games. This one plays three "games" in a row, so you can see the file change.

```python
def save_best(score):
    with open("best.txt", "w") as f:
        f.write(str(score))

def load_best():
    with open("best.txt") as f:
        return int(f.read())

save_best(0)
for score in [12, 30, 21]:
    best = load_best()
    if score > best:
        save_best(score)
        print(score, "is a new best")
    else:
        print(score, "does not beat", best)

with open("best.txt") as f:
    print("The file holds:", f.read())
```

It prints:

```text
12 is a new best
30 is a new best
21 does not beat 30
The file holds: 30
```

1. Two small functions hide the file. The rest of the program says `load_best()` and `save_best(score)` and never mentions `open`.
2. `"w"` is the right letter here. Only one number matters, so each save replaces the last one.
3. `str` on the way in, `int` on the way out. The file itself holds the two characters `3` and `0`.

## Your turn (faded example)

Finish the program so it prints the two lines `red` and `blue`.

```text
with open("colors.txt", ______) as f:
    f.write("red\n")

with open("colors.txt", ______) as f:
    f.write("blue\n")

with open("colors.txt") as f:
    print(f.______())
```

<details><summary>Answer</summary>

```python
with open("colors.txt", "w") as f:
    f.write("red\n")

with open("colors.txt", "a") as f:
    f.write("blue\n")

with open("colors.txt") as f:
    print(f.read())
```

It prints:

```text
red
blue
```

The second `open` must use `"a"`. With `"w"` the file would hold only `blue`.

</details>

## Say why

Why use "a" and not "w" to add to a saved file? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- "w" empties the file the moment it opens.
- "a" keeps what is there and adds at the end.

</details>

## Practice

1. What does this print?

```python
with open("t.txt", "w") as f:
    f.write("a")
    f.write("b\n")
with open("t.txt", "a") as f:
    f.write("c")
with open("t.txt", "w") as f:
    f.write("d")
with open("t.txt", "a") as f:
    f.write("e")
with open("t.txt") as f:
    print(f.read())
```

2. A file was written with `f.write("7")`. A program reads it into `n` and prints `n * 3`. What does it print, and how do you get 21?
3. Write a program that writes the numbers 1 to 5 to `count.txt`, one on each line, then reads the file and prints its text.
4. Which letter would you open the file with for each job? A diary that gets a new line every day. A settings file that holds only the newest settings. A story you only want to show on the screen.
5. Write a function `add_line(name, text)` that adds `text` and a new line to the end of the file called `name`. Call it twice and print the file.

<details><summary>Answer</summary>

1. The third `open` uses `"w"`, which wipes `ab` and `c`. Then `e` is added.

```text
de
```

2. It prints `777`, because `n` is the text `"7"` and text times 3 repeats it. Use `int(n) * 3`.
3. One way:

```python
with open("count.txt", "w") as f:
    for n in range(1, 6):
        f.write(str(n) + "\n")

with open("count.txt") as f:
    print(f.read())
```

It prints:

```text
1
2
3
4
5
```

4. `"a"` for the diary, `"w"` for the settings, and `"r"` or no letter for the story.
5. One way:

```python
def add_line(name, text):
    with open(name, "a") as f:
        f.write(text + "\n")

add_line("diary.txt", "Went swimming")
add_line("diary.txt", "Saw a heron")
with open("diary.txt") as f:
    print(f.read())
```

It prints:

```text
Went swimming
Saw a heron
```

`"a"` makes the file if it isn't there, so the first call works too.

</details>

## Check yourself

1. What happens to a file's old text when you open it with `"w"`?
2. What does `with` do for you?
3. Why does `f.write(42)` fail?

<details><summary>Answer</summary>

1. It is wiped the moment the file is opened.
2. It closes the file when the indented lines end, so everything written reaches the file.
3. A text file holds only text. Write `str(42)`.

</details>

## Try it outside the lesson

Today, name one thing you would want a program to keep after it stops, and say whether each save should replace it or add to it.

**Worth keeping:** `"w"` empties a file the moment it opens, and `"a"` adds to the end.

## Where this goes next

- [A file, line by line](./06-a-file-line-by-line.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
