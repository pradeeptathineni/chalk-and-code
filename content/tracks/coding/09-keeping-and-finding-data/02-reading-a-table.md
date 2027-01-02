---
id: coding.keeping-and-finding-data.reading-a-table
title: "Reading a table of data"
summary: "Turn rows of comma-separated text into a list of dictionaries, then answer questions about it."
level: 3
tags: [coding, python, data, dictionaries]
track: coding
unit: keeping-and-finding-data
prerequisites: [coding.keeping-and-finding-data.dictionaries, coding.lists-and-text.working-with-text, coding.lists-and-text.walking-through-a-list]
sims: [code-pad]
sources:
  - { title: "RFC 4180, Common Format for Comma-Separated Values (CSV) Files", url: "https://www.rfc-editor.org/rfc/rfc4180", license: "IETF Trust", use: reference }
  - { title: "Python Standard Library, csv", url: "https://docs.python.org/3/library/csv.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - split a table of text into rows and each row into its values
> - keep each row as a dictionary, with the column names as keys
> - answer "how many", "what is the average", and "which is the largest" about a column

## From earlier lessons

- From [Dictionaries: look it up by name](./01-dictionaries.md), unit 9: a dictionary finds a value by its key, not by its position.
- From [Working with text](../08-lists-and-text/03-working-with-text.md), unit 8: a string method hands back new text.
- From [Walking through a list](../08-lists-and-text/02-walking-through-a-list.md), unit 8: a loop can keep a total or a best-so-far.

ages = {"Ana": 9}. How do you get Ana's age?

<details><summary>Answer</summary>

ages["Ana"].

</details>

## Start here

Here are a week's temperatures as they might come out of a spreadsheet:

```text
day,high,low
Mon,21,12
Tue,19,11
Wed,24,14
```

Which day had the highest temperature? You already know this one: Wednesday, at 24. Notice what your eyes did: found the `high` column in the first row, then ran down it. A program has to be told every one of those steps.

## The common wrong idea

"The numbers in the table are numbers."

It feels right because they look like numbers. Everything that comes out of a file, a web page, or `input` is **text**. `"21" + "19"` is `"2119"`, and `"9" > "10"` is `True`, because text is compared letter by letter. Turn text into numbers with `int` or `float` before you calculate.

## The idea

A table saved as text with commas between the values is called **CSV**, for comma-separated values. Every spreadsheet can save one. The first row usually holds the column names.

Reading one is `split`, twice: once on new lines to get the rows, and once on commas to get the values.

```python
table = """day,high,low
Mon,21,12
Tue,19,11
Wed,24,14"""

lines = table.split("\n")    # "\n" stands for a new line
print(lines[0])
print(lines[1].split(","))
```

It prints:

```text
day,high,low
['Mon', '21', '12']
```

Three quotes, `"""`, start and end a string that runs over several lines.

A list like `['Mon', '21', '12']` makes you remember that position 1 is the high. A dictionary per row is easier to read. The column names become the keys.

```python
table = """day,high,low
Mon,21,12
Tue,19,11
Wed,24,14"""

lines = table.split("\n")
columns = lines[0].split(",")
rows = []
for line in lines[1:]:
    values = line.split(",")
    row = {}
    for i in range(len(columns)):
        row[columns[i]] = values[i]
    rows.append(row)

print(rows[0])
print(rows[2]["day"], int(rows[2]["high"]) - int(rows[2]["low"]))
```

It prints:

```text
{'day': 'Mon', 'high': '21', 'low': '12'}
Wed 10
```

`lines[1:]` is a slice: every line after the first. Now `rows` is a **list of dictionaries**, the most common shape for data in any language. The four patterns from the last unit answer almost any question about it.

On your own computer, real files have extra cases, such as a comma inside a quoted value. Python's `csv` module (a ready-made set of tools that comes with Python) handles them. Here the table lives in a string, and the idea is the same. Reading one from a file comes later, in [Objects and files](../14-objects-and-files/index.md).

## Play with it

[![Code pad simulation, reading a table](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=table)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=table)

Try this:
1. Run it and read `rows` in "What the names hold". Each row is a dictionary.
2. `warmest` compares text, not numbers, so it gives the wrong day. Fix it with `int`.
3. Write `average(rows, column)`. Press **Check my work**.

## Worked example

Which days had a high above 20, and what was the average high?

```python
rows = [
    {"day": "Mon", "high": "21"},
    {"day": "Tue", "high": "19"},
    {"day": "Wed", "high": "24"},
]
warm = []
total = 0
for row in rows:
    high = int(row["high"])
    total += high
    if high > 20:
        warm.append(row["day"])
print(warm)
print(round(total / len(rows), 1))
```

It prints:

```text
['Mon', 'Wed']
21.3
```

1. Convert once, at the top of the loop, and use the number from then on.
2. One pass does two jobs: the total pattern and the build pattern.
3. 64 / 3 is 21.333…, and `round(…, 1)` keeps one decimal place.

## Your turn (faded example)

Finish `column` so it returns one column of the table as a list of numbers.

```text
def column(rows, name):
    values = []
    for row in rows:
        values.append(______)
    return values

rows = [{"day": "Mon", "high": "21"}, {"day": "Tue", "high": "19"}]
print(column(rows, "high"))
```

<details><summary>Answer</summary>

```python
def column(rows, name):
    values = []
    for row in rows:
        values.append(int(row[name]))
    return values

rows = [{"day": "Mon", "high": "21"}, {"day": "Tue", "high": "19"}]
print(column(rows, "high"))
```

It prints:

```text
[21, 19]
```

With the column as a plain list of numbers, `sum`, `max`, and `min` work on it directly.

</details>

## Say why

Why convert a number read from a file before you add it? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- What is read from a text file is text.
- Adding text joins it instead of adding amounts.

</details>

## Practice

1. What does `"3,4,5".split(",")` give? What is the type of each item?
2. What does this print, and why?

```python
print("21" + "19", int("21") + int("19"), "9" > "10", 9 > 10)
```

3. With `rows` from the worked example, write a loop that prints each day and its high like `Mon: 21`.
4. Write `count_where(rows, column, value)` that counts the rows whose column equals a value. Try it on a small table of pets with a `kind` column.
5. A row arrives as `"Thu,,13"`: the high is missing. What does `int("")` do? Change the loop from the worked example to skip rows with an empty high.

<details><summary>Answer</summary>

1. `['3', '4', '5']`. Each is a string.
2. Text joins and compares letter by letter. Numbers add and compare by size:

```text
2119 40 True False
```

3. Read two keys from each row:

```python
rows = [{"day": "Mon", "high": "21"}, {"day": "Tue", "high": "19"}]
for row in rows:
    print(f"{row['day']}: {row['high']}")
```

It prints:

```text
Mon: 21
Tue: 19
```

4. The count pattern, with the column as a parameter:

```python
def count_where(rows, column, value):
    count = 0
    for row in rows:
        if row[column] == value:
            count += 1
    return count

pets = [{"name": "Rex", "kind": "dog"}, {"name": "Tom", "kind": "cat"}, {"name": "Fido", "kind": "dog"}]
print(count_where(pets, "kind", "dog"))
```

It prints:

```text
2
```

5. `int("")` stops with `ValueError`. Test for the empty string first:

```python
rows = [{"day": "Wed", "high": "24"}, {"day": "Thu", "high": ""}]
total = 0
count = 0
for row in rows:
    if row["high"] != "":
        total += int(row["high"])
        count += 1
print(total / count)
```

It prints:

```text
24.0
```

Real data always has gaps. Deciding what to do about them is part of the job.

</details>

## Check yourself

1. What does CSV stand for?
2. Why do you call `int` on a value read from a table?
3. What shape of data does this lesson build from a table?

<details><summary>Answer</summary>

1. Comma-separated values.
2. Because it is text. Text doesn't add or compare like a number.
3. A list of dictionaries, one dictionary per row.

</details>

## Try it outside the lesson

Today, find a table you already have, such as a timetable or a receipt, and say what each column would be called.

**Worth keeping:** a value read from a text table is text, so turn it into a number before you calculate.

## Where this goes next

- [Searching: one by one, or by halves](./03-searching.md)

## Sources and credits

The programs, the table, and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
