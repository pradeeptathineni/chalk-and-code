---
id: coding.objects-and-files.many-objects
title: "Many objects"
summary: "Keep objects in a list, loop over them, find and sort them, and see why two names can mean one object."
level: 3
tags: [coding, python, classes, objects, lists]
track: coding
unit: objects-and-files
prerequisites: [coding.objects-and-files.methods, coding.keeping-and-finding-data.sorting, coding.lists-and-text.lists, coding.lists-and-text.walking-through-a-list]
sims: [code-pad]
sources:
  - { title: "Python documentation, Sorting Techniques", url: "https://docs.python.org/3/howto/sorting.html", license: "PSF-2.0", use: reference }
  - { title: "Python documentation, Programming FAQ, Why did changing list 'y' also change list 'x'?", url: "https://docs.python.org/3/faq/programming.html#why-did-changing-list-y-also-change-list-x", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - build a list of objects from rows of data
> - loop over objects to total, find, pick out, and sort them
> - say what happens when two names mean the same object

## From earlier lessons

- From [Methods: what an object can do](./02-methods.md), unit 15: a method is something an object can do, and the object arrives as `self`.
- From [Sorting: putting things in order](../09-keeping-and-finding-data/04-sorting.md), unit 9: `sorted` gives back a new list, and can be told what to sort by.
- From [Lists: many values, one name](../08-lists-and-text/01-lists.md), unit 8: two names can point to the same list.
- From [Walking through a list](../08-lists-and-text/02-walking-through-a-list.md), unit 8: a loop can keep a total or a best-so-far.

b = a for a list a. You append to b. Does a change?

<details><summary>Answer</summary>

Yes. They are one list.

</details>

## Start here

Your friend Samantha also goes by Sam. Sam gets a haircut. Did Samantha get a haircut? You already know this one: yes. Two names, one person.

A shelter has forty pets. You are not going to write `pet1`, `pet2`, and on to `pet40`. In Unit 8 the answer to "many of something" was a list, and it still is. A list can hold objects as easily as it holds numbers.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

pets = [Pet("Rex", 3), Pet("Tom", 5), Pet("Luna", 1)]
print(len(pets))
print(pets[1].name)
```

It prints:

```text
3
Tom
```

Read `pets[1].name` from the left: the list, then the object in position 1, then that object's name.

## The common wrong idea

"`b = a` makes a second pet."

It feels right because it looks like copying. `b = a` makes a second **name** for the same object. There is still one pet, and a change made through either name shows through both.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

a = Pet("Rex", 3)
b = a
b.age = 9
print(a.age)
print(a is b)

c = Pet("Rex", 3)
print(a is c)
```

It prints:

```text
9
True
False
```

`is` asks "are these the very same object?" `a` and `b` are. `c` was made by its own call to `Pet`, so it is a different pet, even though it started with the same name and age. To get a second object, make one.

This is useful, as you are about to see. When a loop hands you an object from a list, it hands you the real one.

## The idea

**Build the list from data.** Objects usually come from rows: a table, a file, or what someone types. Loop over the rows and make one object from each.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def __str__(self):
        return f"{self.name} ({self.age})"

rows = [["Rex", 3], ["Tom", 5], ["Luna", 1]]
pets = []
for row in rows:
    pets.append(Pet(row[0], row[1]))

for pet in pets:
    print(pet)
```

It prints:

```text
Rex (3)
Tom (5)
Luna (1)
```

**The patterns from Unit 8 all still work.** The only change is a dot and an attribute where a plain value used to be.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

pets = [Pet("Rex", 3), Pet("Tom", 5), Pet("Luna", 1)]

total = 0
for pet in pets:
    total = total + pet.age
print(total)

oldest = pets[0]
for pet in pets:
    if pet.age > oldest.age:
        oldest = pet
print(oldest.name)

young = []
for pet in pets:
    if pet.age < 4:
        young.append(pet.name)
print(young)
```

It prints:

```text
9
Tom
['Rex', 'Luna']
```

Those are the total, the best so far, and the filter. In the best-so-far loop, `oldest` holds a whole pet, so at the end you can ask it for anything: its name, its age, or a method.

**A loop can change the objects.** Because the loop hands over the real objects, a method called in the loop changes the ones in the list.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def birthday(self):
        self.age = self.age + 1

pets = [Pet("Rex", 3), Pet("Tom", 5)]
for pet in pets:
    pet.birthday()
print(pets[0].age, pets[1].age)
```

It prints:

```text
4 6
```

**Sorting needs a key.** Python can't know whether pets go in order of name or of age, so `sorted(pets)` on its own stops with a `TypeError`. Tell it with `key=`, as in the sorting lesson: a function that takes one pet and gives back the value to sort by.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

def age_of(pet):
    return pet.age

def name_of(pet):
    return pet.name

pets = [Pet("Rex", 3), Pet("Tom", 5), Pet("Luna", 1)]
for pet in sorted(pets, key=age_of):
    print(pet.name, pet.age)
print(sorted(pets, key=name_of)[0].name)
print(max(pets, key=age_of).name)
```

It prints:

```text
Luna 1
Rex 3
Tom 5
Luna
Tom
```

`max` and `min` take a key too. `max(pets, key=age_of)` is the best-so-far loop in one line.

## Play with it

[![Code pad simulation, many objects](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=class-many)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=class-many)

Try this:
1. Read the class `Runner` and the rows of race times at the bottom. A lower time is better. Press **Run**: the list of runners is empty, so asking for the fastest stops with an `IndexError`.
2. Finish `make_runners` so it gives back one `Runner` for each row.
3. Finish `fastest` and `names_in_order`. Press **Step** to watch the list fill, then press **Check my work**.

## Worked example

A small shop wants to know what its stock is worth and what to order.

```python
class Item:
    def __init__(self, name, price, count):
        self.name = name
        self.price = price
        self.count = count

    def worth(self):
        return self.price * self.count

def worth_of(item):
    return item.worth()

rows = [["pen", 2, 40], ["pad", 5, 6], ["bag", 12, 3], ["cap", 8, 0]]
stock = []
for row in rows:
    stock.append(Item(row[0], row[1], row[2]))

total = 0
for item in stock:
    total = total + item.worth()
print("Worth:", total)

low = []
for item in stock:
    if item.count < 5:
        low.append(item.name)
print("Order:", low)

best = max(stock, key=worth_of)
print("Most money in:", best.name)
```

It prints:

```text
Worth: 146
Order: ['bag', 'cap']
Most money in: pen
```

1. Each row becomes one `Item`. After that the program never touches positions like `row[2]` again. It says `item.count`, which reads as what it means.
2. `worth` is a method, so the calculation `price * count` is written once. The total, and the key for `max`, both use it.
3. The key function `worth_of` calls the method on whichever item it is handed.

## Your turn (faded example)

Finish the program so it prints the names from the highest score to the lowest: `Cy`, `Ana`, `Bo`.

```text
class Player:
    def __init__(self, name, score):
        self.name = name
        self.score = score

def score_of(player):
    return ______

players = [Player("Ana", 12), Player("Bo", 7), Player("Cy", 15)]
for player in sorted(players, key=______, reverse=True):
    print(player.name)
```

<details><summary>Answer</summary>

```python
class Player:
    def __init__(self, name, score):
        self.name = name
        self.score = score

def score_of(player):
    return player.score

players = [Player("Ana", 12), Player("Bo", 7), Player("Cy", 15)]
for player in sorted(players, key=score_of, reverse=True):
    print(player.name)
```

It prints:

```text
Cy
Ana
Bo
```

`key=score_of` has no brackets. You hand `sorted` the function, and it calls it on each player.

</details>

## Say why

Why does changing an object through a loop variable change the list's object? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The variable points at the object; it holds no copy.
- So there is only one object to change.

</details>

## Practice

1. What does this print?

```python
class Cup:
    def __init__(self, size):
        self.size = size

cups = [Cup(2), Cup(6), Cup(4)]
big = cups[1]
big.size = 1
total = 0
for cup in cups:
    total = total + cup.size
print(total)
```

2. In question 1, how many `Cup` objects exist when the program ends?
3. Write a function `average_size(cups)` that gives back the average size of a list of cups.
4. What is the difference between these two lines, if `a` is a `Cup`?

```text
b = a
b = Cup(a.size)
```

5. A class `Day` has a `name` and a `high` temperature. From the rows `[["Mon", 21], ["Tue", 19], ["Wed", 24]]`, build a list of days and print the name of the warmest and the name of the coolest.

<details><summary>Answer</summary>

1. `big` is another name for the cup in position 1, so that cup's size becomes 1. The sizes are now 2, 1, and 4.

```text
7
```

2. Three. `big = cups[1]` made a name, not a cup.
3. One way:

```python
class Cup:
    def __init__(self, size):
        self.size = size

def average_size(cups):
    total = 0
    for cup in cups:
        total = total + cup.size
    return total / len(cups)

print(average_size([Cup(2), Cup(6), Cup(4)]))
```

It prints:

```text
4.0
```

4. The first gives the same cup a second name, so a change through `b` changes `a`. The second makes a new cup of the same size, which can then change by itself.
5. One way:

```python
class Day:
    def __init__(self, name, high):
        self.name = name
        self.high = high

def high_of(day):
    return day.high

days = []
for row in [["Mon", 21], ["Tue", 19], ["Wed", 24]]:
    days.append(Day(row[0], row[1]))
print(max(days, key=high_of).name)
print(min(days, key=high_of).name)
```

It prints:

```text
Wed
Tue
```

</details>

## Check yourself

1. After `b = a`, how many objects are there?
2. Why does `sorted(pets)` need a `key`?
3. A loop calls a method that changes each object in a list. Does the list see the changes?

<details><summary>Answer</summary>

1. One, with two names.
2. Python doesn't know which attribute puts your objects in order. The key function tells it.
3. Yes. The loop hands over the real objects, not copies.

</details>

## Try it outside the lesson

Today, think of someone or something you know by two names, and say how many of them there are.

**Worth keeping:** `b = a` makes a second name, not a second object.

## Where this goes next

- [A kind of a kind](./04-a-kind-of-a-kind.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
