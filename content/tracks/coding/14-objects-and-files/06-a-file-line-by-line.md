---
id: coding.objects-and-files.a-file-line-by-line
title: "A file, line by line"
summary: "Read a file one line at a time, turn each line into a row of data, and carry on when the file isn't there yet."
level: 3
tags: [coding, python, files, data]
track: coding
unit: objects-and-files
prerequisites: [coding.objects-and-files.writing-and-reading-a-file, coding.keeping-and-finding-data.reading-a-table, coding.when-things-go-wrong.reading-errors, coding.keeping-and-finding-data.dictionaries]
sims: [code-pad]
sources:
  - { title: "Python documentation, The Python Tutorial, Methods of File Objects", url: "https://docs.python.org/3/tutorial/inputoutput.html#methods-of-file-objects", license: "PSF-2.0", use: reference }
  - { title: "Python documentation, Built-in Exceptions, FileNotFoundError", url: "https://docs.python.org/3/library/exceptions.html#FileNotFoundError", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - loop over a file's lines and strip the new line from each
> - split each line into values and build a list of rows
> - catch `FileNotFoundError`, so a program works the first time it runs

## From earlier lessons

- From [Writing and reading a file](./05-writing-and-reading-a-file.md), unit 15: `"w"` empties a file the moment it opens, and `"a"` adds to the end.
- From [Reading a table of data](../09-keeping-and-finding-data/02-reading-a-table.md), unit 9: split a row into its values.
- From [Errors are messages, not verdicts](../10-when-things-go-wrong/01-reading-errors.md), unit 10: try and except catch a failure you expect.
- From [Dictionaries: look it up by name](../09-keeping-and-finding-data/01-dictionaries.md), unit 9: a dictionary can keep a count under each key.

What does "a,b".split(",") give?

<details><summary>Answer</summary>

["a", "b"].

</details>

## Start here

A shopping list has milk on the first line and bread on the second. What is on the second line? You already know this one: bread.

In Unit 9 you read a table that lived in a string inside the program. Real tables live in files: a line for each row, with commas between the values.

```text
Ana,9
Bo,7
Cy,10
```

`f.read()` would give you all of that as one long string. What you want is one row at a time. A file can be looped over like a list, and each trip of the loop gives the next line.

Every example in this lesson that reads a file writes it first, except the one that shows a missing file. That way each one runs by itself, here or on your own computer.

## The common wrong idea

"Each line I read is just the text I can see."

It feels right because that is all an editor shows. Each line also ends with the new-line character, `\n`, and the loop hands it to you along with the rest. (Only the very last line may lack one, if the file doesn't end with a new line.)

```python
with open("names.txt", "w") as f:
    f.write("Ana\nBo\nCy\n")

names = []
with open("names.txt") as f:
    for line in f:
        names.append(line)

print(names)
print("Bo" in names)
```

It prints:

```text
['Ana\n', 'Bo\n', 'Cy\n']
False
```

`"Bo"` is not in the list, because the list holds `"Bo\n"`. This one slip is behind most "but it's right there in the file" bugs. The cure is `.strip()`, which gives back the text without spaces and new lines at its ends.

## The idea

**Loop, then strip.**

```python
with open("names.txt", "w") as f:
    f.write("Ana\nBo\nCy\n")

names = []
with open("names.txt") as f:
    for line in f:
        names.append(line.strip())

print(names)
print("Bo" in names)
```

It prints:

```text
['Ana', 'Bo', 'Cy']
True
```

**Split each line into values.** This is the table lesson again, with the lines coming from a file. Everything read from a file is text, so a number needs `int`.

```python
with open("scores.txt", "w") as f:
    f.write("Ana,9\nBo,7\nCy,10\n")

rows = []
with open("scores.txt") as f:
    for line in f:
        parts = line.strip().split(",")
        rows.append({"name": parts[0], "points": int(parts[1])})

print(rows[0])
total = 0
for row in rows:
    total = total + row["points"]
print(total)
```

It prints:

```text
{'name': 'Ana', 'points': 9}
26
```

Once the rows are a list of dictionaries, the file is behind you. Totals, best so far, filters, and `sorted` with a key all work as before. You could build objects from the rows the same way: `Player(parts[0], int(parts[1]))`.

**Skip what isn't a row.** Files made by people have empty lines, often one at the very end. An empty line splits into one empty piece, and `parts[1]` is then an `IndexError`. Check before you split.

```python
with open("scores.txt", "w") as f:
    f.write("Ana,9\n\nBo,7\n\n")

count = 0
with open("scores.txt") as f:
    for line in f:
        line = line.strip()
        if line == "":
            continue
        count = count + 1
print(count)
```

It prints:

```text
2
```

**The first run.** A program that saves its data reads the file when it starts. The very first time, there is no file, and `open` stops with `FileNotFoundError`. That isn't a mistake in the program. It means "nothing saved yet". Catch it with `try` and `except` from Unit 10, and start with an empty list.

```python
def load(name):
    rows = []
    try:
        with open(name) as f:
            for line in f:
                line = line.strip()
                if line == "":
                    continue
                parts = line.split(",")
                rows.append({"name": parts[0], "points": int(parts[1])})
    except FileNotFoundError:
        print("No file yet. Starting fresh.")
    return rows

print(load("new-scores.txt"))
```

It prints:

```text
No file yet. Starting fresh.
[]
```

Name the error you expect. A bare `except:` would also hide a misspelled variable or a bad number in the file, and you want to hear about those.

**Writing rows back.** Going the other way, build each line from the row's values, with a comma between and `\n` at the end.

```python
rows = [{"name": "Ana", "points": 9}, {"name": "Bo", "points": 7}]

with open("scores.txt", "w") as f:
    for row in rows:
        f.write(f"{row['name']},{row['points']}\n")

with open("scores.txt") as f:
    print(f.read())
```

It prints:

```text
Ana,9
Bo,7
```

A file with commas between its values is called a CSV file, for comma-separated values. A spreadsheet can open it.

## Play with it

[![Code pad simulation, a file line by line](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=file-lines)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=file-lines)

Try this:
1. Look at `scores.txt` under "The pad's files". Some names appear more than once.
2. Finish `load` so it gives back one dictionary for each line, with the keys `name` and `points`, and an empty list when the file isn't there.
3. Finish `save_totals` so it writes each person's total to `totals.txt` on a line such as `Ana,15`, with the names in order from A to Z.
4. Press **Run**, read `totals.txt`, then press **Check my work**.

## Worked example

A reading log has a line for each day: the reader's name and the pages they read. Print each reader's total, most pages first.

```python
with open("pages.txt", "w") as f:
    f.write("Ana,12\nBo,30\nAna,25\nCy,8\nBo,4\n\n")

totals = {}
with open("pages.txt") as f:
    for line in f:
        line = line.strip()
        if line == "":
            continue
        parts = line.split(",")
        name = parts[0]
        pages = int(parts[1])
        totals[name] = totals.get(name, 0) + pages

for name in sorted(totals, key=totals.get, reverse=True):
    print(name, totals[name])
```

It prints:

```text
Ana 37
Bo 34
Cy 8
```

1. The loop does four things to each line, in this order: strip it, skip it if empty, split it, turn the numbers into numbers.
2. `totals.get(name, 0) + pages` is the counting pattern from the dictionaries lesson, adding pages instead of 1.
3. Sorting a dictionary sorts its keys. `key=totals.get` orders the names by their totals.

## Your turn (faded example)

Finish the program so it prints `19`, the total of the numbers in the file.

```text
with open("nums.txt", "w") as f:
    f.write("4\n7\n8\n")

total = 0
with open("nums.txt") as f:
    for line in ______:
        total = total + ______(line.strip())
print(total)
```

<details><summary>Answer</summary>

```python
with open("nums.txt", "w") as f:
    f.write("4\n7\n8\n")

total = 0
with open("nums.txt") as f:
    for line in f:
        total = total + int(line.strip())
print(total)
```

It prints:

```text
19
```

</details>

## Say why

Why strip a line before comparing it? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each line ends with a newline character.
- "yes" with a newline is not equal to "yes".

</details>

## Practice

1. What does this print?

```python
with open("pets.txt", "w") as f:
    f.write("Rex,dog\nTom,cat\nPip,dog\n")

count = 0
with open("pets.txt") as f:
    for line in f:
        parts = line.strip().split(",")
        if parts[1] == "dog":
            count = count + 1
print(count)
```

2. In question 1, take out `.strip()`. What does it print now, and why?
3. Write a program that reads a file of words, one on each line, and prints the longest word. Write the file first with the words `kiwi`, `banana`, and `fig`.
4. What does this function give back when the file doesn't exist? What if it holds the text `ten`?

```text
def read_number(name):
    try:
        with open(name) as f:
            return int(f.read())
    except FileNotFoundError:
        return 0
```

5. A file `stock.txt` has lines such as `pen,2,40`: a name, a price, and a count. Write the file with three lines of your own, then read it and print what the whole stock is worth.

<details><summary>Answer</summary>

1. Two lines have `dog` as their second value.

```text
2
```

2. It prints `0`. Without `strip`, the second value is `"dog\n"`, which is not equal to `"dog"`.
3. One way:

```python
with open("words.txt", "w") as f:
    f.write("kiwi\nbanana\nfig\n")

longest = ""
with open("words.txt") as f:
    for line in f:
        word = line.strip()
        if len(word) > len(longest):
            longest = word
print(longest)
```

It prints:

```text
banana
```

4. It gives back 0 when there is no file. With `ten` in the file it stops with `ValueError`, because only `FileNotFoundError` is caught. That is right: a file with the wrong thing in it is a real problem, and hiding it would give wrong answers later.
5. One way:

```python
with open("stock.txt", "w") as f:
    f.write("pen,2,40\npad,5,6\nbag,12,3\n")

worth = 0
with open("stock.txt") as f:
    for line in f:
        parts = line.strip().split(",")
        worth = worth + int(parts[1]) * int(parts[2])
print(worth)
```

It prints:

```text
146
```

</details>

## Check yourself

1. What is at the end of each line a file loop gives you, and how do you remove it?
2. Why is `FileNotFoundError` on the first run not a bug?
3. Why turn the lines into a list of dictionaries or objects, instead of using the lines as they are?

<details><summary>Answer</summary>

1. The new-line character, `\n`. `.strip()` removes it.
2. Nothing has been saved yet, so there is no file. The program should start with empty data.
3. Then the rest of the program works with names and numbers, and only one small part knows what the file looks like.

</details>

## Try it outside the lesson

Today, write three lines on paper, each a name, a comma, and a number, and split each one by hand.

**Worth keeping:** strip each line before you compare or split it.

## Where this goes next

- [A program that remembers](./07-a-program-that-remembers.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
