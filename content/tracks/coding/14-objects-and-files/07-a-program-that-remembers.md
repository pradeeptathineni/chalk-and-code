---
id: coding.objects-and-files.a-program-that-remembers
title: "A program that remembers"
summary: "Save a program's data as JSON when it ends and load it when it starts, so each run picks up where the last one stopped."
level: 3
tags: [coding, python, files, json, objects]
track: coding
unit: objects-and-files
prerequisites: [coding.objects-and-files.a-file-line-by-line, coding.objects-and-files.methods, coding.when-things-go-wrong.reading-errors, coding.keeping-and-finding-data.sorting]
sims: [code-pad]
sources:
  - { title: "Python documentation, json, JSON encoder and decoder", url: "https://docs.python.org/3/library/json.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - save lists and dictionaries to a file with `json.dump` and load them with `json.load`
> - write the three steps of a program that remembers: load, change, save
> - turn your own objects into dictionaries to save them, and back into objects after loading

## From earlier lessons

- From [A file, line by line](./06-a-file-line-by-line.md), unit 15: strip each line before you compare or split it.
- From [Methods: what an object can do](./02-methods.md), unit 15: a method is something an object can do.
- From [Errors are messages, not verdicts](../10-when-things-go-wrong/01-reading-errors.md), unit 10: try and except catch a failure you expect.
- From [Sorting: putting things in order](../09-keeping-and-finding-data/04-sorting.md), unit 9: `sorted` with `key=` orders items by what a function gives back, and `reverse=True` puts the largest first.

Where do a program's variables go when it ends?

<details><summary>Answer</summary>

They are gone.

</details>

## Start here

You leave a bookmark at page 12 and close the book. Which page do you open to tomorrow? You already know this one: page 12.

Here is the smallest program that remembers anything. It counts how many times it has been run.

```python
try:
    with open("runs.txt") as f:
        runs = int(f.read())
except FileNotFoundError:
    runs = 0

runs = runs + 1

with open("runs.txt", "w") as f:
    f.write(str(runs))

print("Run number", runs)
```

The first time, it prints:

```text
Run number 1
```

Run it again and it prints `Run number 2`, then 3. Nothing in the program's text changed. The file did. Every program that remembers has these three steps: **load** what was saved or start fresh, **change** it, and **save** it.

One number takes one line to save. A list of dictionaries took a whole lesson of stripping and splitting. For anything with more shape than that, such as a list inside a dictionary inside a list, writing your own lines gets slow and full of mistakes. There is a standard way to write data as text, and Python can read and write it for you. It is called **JSON**.

## The common wrong idea

"`json` can save my objects just as they are."

It feels right because `json` saves lists and dictionaries with no help. JSON is a format shared by nearly every programming language, and none of the others know what your `Pet` class is. So `json` refuses.

```python
import json

class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

print(json.dumps(Pet("Rex", 3)))
```

Python stops with:

```text
TypeError: Object of type Pet is not JSON serializable
```

"Serializable" means "can be written out as text". JSON can hold dictionaries, lists, text, numbers, `True`, `False`, and `None`, and nothing else. To save an object, turn it into a dictionary first. You'll do that below.

## The idea

**Data to text and back.** `json.dumps` gives back a string that holds your data. `json.loads` reads such a string and gives back the data.

```python
import json

data = {"name": "Rex", "tricks": ["sit", "roll over"], "age": 3, "shy": False}
text = json.dumps(data)
print(text)
print(type(text).__name__)

back = json.loads(text)
print(back["tricks"][1])
print(back == data)
```

It prints:

```text
{"name": "Rex", "tricks": ["sit", "roll over"], "age": 3, "shy": false}
str
roll over
True
```

JSON looks almost like Python. The differences are small: text always uses double quotes, and `True`, `False`, and `None` are written `true`, `false`, and `null`. You don't have to remember them, because `json` does the changing both ways. The number 3 came back as a number and the list came back as a list. No `strip`, no `split`, no `int`.

**Straight to a file.** `json.dump` and `json.load`, without the `s`, write to an open file and read from one.

```python
import json

scores = [{"name": "Ana", "points": 9}, {"name": "Bo", "points": 7}]

with open("scores.json", "w") as f:
    json.dump(scores, f)

with open("scores.json") as f:
    loaded = json.load(f)

print(loaded[1]["name"], loaded[0]["points"] + loaded[1]["points"])
```

It prints:

```text
Bo 16
```

**Load, change, save.** Here is the pattern from the start of the lesson, holding a list this time. Notice `"w"`: the whole list is written out each time, so the old file should be replaced.

```python
import json

def load(name):
    try:
        with open(name) as f:
            return json.load(f)
    except FileNotFoundError:
        return []

def save(data, name):
    with open(name, "w") as f:
        json.dump(data, f)

for word in ["first", "second", "third"]:
    notes = load("notes.json")
    notes.append(word)
    save(notes, "notes.json")

print(load("notes.json"))
```

It prints:

```text
['first', 'second', 'third']
```

The loop stands in for running the program three times. Each trip loads what the trip before saved. That is the output the first time. Run it again on a computer and the list has six words, because `notes.json` is still there.

**Objects.** Give the class a method that turns an object into a dictionary. To load, make an object from each dictionary.

```python
import json

class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def to_dict(self):
        return {"name": self.name, "age": self.age}

pets = [Pet("Rex", 3), Pet("Luna", 1)]

rows = []
for pet in pets:
    rows.append(pet.to_dict())
with open("pets.json", "w") as f:
    json.dump(rows, f)

loaded = []
with open("pets.json") as f:
    for row in json.load(f):
        loaded.append(Pet(row["name"], row["age"]))

print(len(loaded), loaded[1].name, loaded[0].age + 1)
```

It prints:

```text
2 Luna 4
```

The file holds `[{"name": "Rex", "age": 3}, {"name": "Luna", "age": 1}]`. The objects that come back are new ones, built from the saved values.

**Two things to know.** A dictionary's keys are always text in JSON, so a key that was the number `1` comes back as `"1"`. And a file that isn't proper JSON, such as an empty one, stops `json.load` with `json.JSONDecodeError`.

JSON is not only for Python. Web pages get their data as JSON, apps keep their settings in it, and games save in it. You have now written the same kind of save file they use.

## Play with it

[![Code pad simulation, a program that remembers](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=file-remember)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=file-remember)

Try this:
1. Press **Run** twice. Both times it says `Visits so far: 1`, because nothing is saved.
2. Finish `to_dict`, `save`, and `load`. `load` must give back `Visit` objects, and an empty list when there is no file.
3. Press **Run** three times and watch `visits.json` grow under "The pad's files". Press "Reset the files" to start again from nothing.
4. Press **Check my work**.

**Unit problems.** You have reached the end of the unit. The pad below has problems that use what the whole unit taught, each with a check. Write them without looking back, then go back for anything you needed.

Open the sim: [Objects and files problems](../../../sims/code-pad/index.html?mode=unit14)

## Worked example

A high-score table keeps the best three scores, with names, between runs.

```python
import json

def load(name):
    try:
        with open(name) as f:
            return json.load(f)
    except FileNotFoundError:
        return []

def save(table, name):
    with open(name, "w") as f:
        json.dump(table, f)

def points_of(row):
    return row["points"]

def add_score(table, name, points):
    longer = table + [{"name": name, "points": points}]
    return sorted(longer, key=points_of, reverse=True)[:3]

for name, points in [["Ana", 40], ["Bo", 65], ["Cy", 20], ["Di", 50]]:
    table = load("high.json")
    table = add_score(table, name, points)
    save(table, "high.json")

for row in load("high.json"):
    print(row["name"], row["points"])
```

It prints:

```text
Bo 65
Di 50
Ana 40
```

1. `load` and `save` are the same two functions as before. They work for any data JSON can hold, so you can carry them from program to program.
2. `add_score` knows nothing about files. It takes a table and gives back a new one, leaving the old one as it was, which makes it easy to test with `assert`.
3. Each trip of the loop is one "run": load, change, save. Cy's 20 was in the table for a while and was pushed out when Di scored 50.
4. That is the output the first time. Run the whole program again on a computer and Bo is there twice, because `high.json` still holds the first run's table.

## Your turn (faded example)

Finish the program so it prints `['milk', 'eggs']`.

```text
import json

with open("list.json", "w") as f:
    json.______(["milk"], f)

with open("list.json") as f:
    items = json.______(f)

items.append("eggs")
print(items)
```

<details><summary>Answer</summary>

```python
import json

with open("list.json", "w") as f:
    json.dump(["milk"], f)

with open("list.json") as f:
    items = json.load(f)

items.append("eggs")
print(items)
```

It prints:

```text
['milk', 'eggs']
```

`dump` writes to the file and `load` reads from it. The list in the file still holds only `milk`, because the program never saved it again.

</details>

## Say why

Why must a program load before it changes and saves? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Its memory starts empty each run.
- Saving without loading would replace the old records with only the new ones.

</details>

## Practice

1. What does this print?

```python
import json

text = json.dumps({"a": [1, 2], "b": None, "c": True})
print(text)
back = json.loads(text)
print(len(back["a"]), back["b"], back["c"])
```

2. What does this print, and why isn't it `True`?

```python
import json

ages = {7: "Ana", 9: "Bo"}
back = json.loads(json.dumps(ages))
print(7 in back, "7" in back)
```

3. Write `load` and `save` for a dictionary of settings. If there is no file, `load` gives back `{"sound": True, "level": 1}`. Load the settings, raise the level by 1, save them, load them again, and print the level.
4. A program loads a list, appends to it, and prints it, but each run shows only one item. Which step is missing?
5. A class `Book` has a `title` and a `rating`. Write `to_dict` for it. Save two books to `books.json`, load them back as `Book` objects, and print the title of the one with the higher rating.

<details><summary>Answer</summary>

1. `None` and `True` are written `null` and `true` in the text and come back as Python's own.

```text
{"a": [1, 2], "b": null, "c": true}
2 None True
```

2. JSON keys are always text, so the key `7` came back as `"7"`.

```text
False True
```

3. One way:

```python
import json

def load(name):
    try:
        with open(name) as f:
            return json.load(f)
    except FileNotFoundError:
        return {"sound": True, "level": 1}

def save(settings, name):
    with open(name, "w") as f:
        json.dump(settings, f)

settings = load("settings.json")
settings["level"] = settings["level"] + 1
save(settings, "settings.json")
print(load("settings.json")["level"])
```

It prints:

```text
2
```

4. The save. The list is changed in memory and then forgotten when the program ends.
5. One way:

```python
import json

class Book:
    def __init__(self, title, rating):
        self.title = title
        self.rating = rating

    def to_dict(self):
        return {"title": self.title, "rating": self.rating}

def rating_of(book):
    return book.rating

books = [Book("Holes", 4), Book("Hatchet", 5)]
rows = []
for book in books:
    rows.append(book.to_dict())
with open("books.json", "w") as f:
    json.dump(rows, f)

loaded = []
with open("books.json") as f:
    for row in json.load(f):
        loaded.append(Book(row["title"], row["rating"]))
print(max(loaded, key=rating_of).title)
```

It prints:

```text
Hatchet
```

That is most of the unit check. Add the three steps around it and you have it.

</details>

## Check yourself

1. What are the three steps of a program that remembers?
2. What can JSON hold?
3. How do you save an object of your own class?

<details><summary>Answer</summary>

1. Load what was saved, or start fresh. Change it. Save it.
2. Dictionaries, lists, text, numbers, `True`, `False`, and `None`.
3. Turn it into a dictionary and save that. After loading, build the object again from the dictionary.

</details>

## Try it outside the lesson

Today, think of an app you use and name one thing it still knows when you open it again.

**Worth keeping:** a program that remembers loads, changes, and saves.

## Where this goes next

- [Unit 15: Your own program](../15-your-own-program/index.md)
- Back to the [Coding track](../index.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
