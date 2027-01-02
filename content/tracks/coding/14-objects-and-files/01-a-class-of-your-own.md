---
id: coding.objects-and-files.a-class-of-your-own
title: "A class: your own kind of thing"
summary: "Write a class, make objects from it, and read and change what each object holds."
level: 3
tags: [coding, python, classes, objects]
track: coding
unit: objects-and-files
prerequisites: [coding.when-things-go-wrong.reading-errors, coding.keeping-and-finding-data.dictionaries, coding.functions-and-tools.inputs-and-outputs]
sims: [code-pad]
sources:
  - { title: "Python documentation, The Python Tutorial, Classes", url: "https://docs.python.org/3/tutorial/classes.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - write a class with `__init__` and make objects from it
> - read and change an object's attributes with a dot
> - say what `self` is, and tell a class from the objects made from it

## From earlier lessons

- From [Errors are messages, not verdicts](../10-when-things-go-wrong/01-reading-errors.md), unit 10: read an error from the last line up.
- From [Dictionaries: look it up by name](../09-keeping-and-finding-data/01-dictionaries.md), unit 9: a dictionary keeps several facts about one thing under their names.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: a function gets values through its parameters.

pet = {"name": "Rex"}. How do you get the name?

<details><summary>Answer</summary>

pet["name"].

</details>

## Start here

You use one cookie cutter three times. How many cookies do you have? You already know this one: 3. There is one cutter and three cookies.

Here is a pet kept the way Unit 9 taught, as a dictionary.

```python
rex = {"name": "Rex", "age": 3}
tom = {"name": "Tom", "agee": 5}
print(rex["age"] + tom["age"])
```

Python stops on the last line:

```text
KeyError: 'age'
```

The slip is on line 2, where `agee` has one letter too many. Python had no way to catch it there, because a dictionary may hold any keys at all. Nothing in the program says what a pet is. That knowledge is only in your head.

A **class** writes it down. It says once, in one place, what every pet has.

## The common wrong idea

"The class is the pet."

It feels right because the class is called `Pet`. A class is the plan for a pet, the way a cookie cutter is the shape of a cookie. You can't eat the cutter. The things made from the plan are called **objects**, and only they have a name and an age.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

print(Pet.name)
```

Python stops with:

```text
AttributeError: type object 'Pet' has no attribute 'name'
```

The plan has no name. No pet has been made yet.

## The idea

A class starts with the word `class`, a name with a capital letter, and a colon. Inside it, the function `__init__` (two underscores on each side) says what happens when a new object is made.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

rex = Pet("Rex", 3)
tom = Pet("Tom", 5)
print(rex.name)
print(rex.age + tom.age)
```

It prints:

```text
Rex
8
```

Read `rex = Pet("Rex", 3)` slowly, because three things happen.

1. Python makes a new, empty object.
2. Python calls `__init__` for you. The new object goes in as `self`, `"Rex"` goes in as `name`, and `3` goes in as `age`.
3. `self.name = name` stores the name on the object. When `__init__` ends, the finished object is handed back and `rex` names it.

So **`self` is the object being worked on**. You write it as the first input of `__init__`, and you never pass it yourself. That is why `Pet("Rex", 3)` has two values while `__init__` lists three inputs.

The values stored on an object are its **attributes**. You read one with a dot: `rex.name`. A dot means "look inside". You have used it since `scores.append(9)`.

Each object has its own attributes. Changing one pet leaves the other alone.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

rex = Pet("Rex", 3)
tom = Pet("Tom", 5)
rex.age = rex.age + 1
print(rex.age, tom.age)
print(type(rex).__name__)
```

It prints:

```text
4 5
Pet
```

`type(rex).__name__` asks an object what kind of thing it is. You have met other kinds already: `int`, `str`, `list`, `dict`. `Pet` is a kind you made.

You no longer type `"name"` and `"age"` again for every new pet. And a class catches another slip on the spot. Leave out a value, and Python stops on the very line that makes the pet:

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

tom = Pet("Tom")
```

Python stops with:

```text
TypeError: Pet.__init__() missing 1 required positional argument: 'age'
```

And a misspelled attribute is an error on the line that reads it: `'Pet' object has no attribute 'agee'`.

One warning. Python lets you set any attribute from outside, so `tom.agee = 6` quietly makes a new attribute and leaves `tom.age` alone. Set attributes in `__init__`, and after that change only the ones it made.

## Play with it

[![Code pad simulation, a first class](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=class-first)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=class-first)

Try this:
1. Press **Run**. The class `Book` has no `__init__` yet, so making a book with a title fails. Read the error. The word `pass` is a line that does nothing. It holds the place where your code will go.
2. Write `__init__` so that a book keeps its `title` and its `pages`.
3. At the end, make a third book of your own and print its title.
4. Press **Step** and watch "What the names hold" as each book is made. Then press **Check my work**.

## Worked example

A player in a game has a name and a score that starts at 0.

```python
class Player:
    def __init__(self, name):
        self.name = name
        self.score = 0

ana = Player("Ana")
bo = Player("Bo")
ana.score = ana.score + 10
ana.score = ana.score + 5
bo.score = bo.score + 7

if ana.score > bo.score:
    print(ana.name, "leads by", ana.score - bo.score)
else:
    print(bo.name, "leads by", bo.score - ana.score)
```

It prints:

```text
Ana leads by 8
```

1. `__init__` takes only a name. The score isn't an input, because every player starts at 0. `__init__` may set an attribute to any value it likes.
2. `ana` and `bo` are two objects made from one class. Each has its own `score`.
3. The last lines read attributes the same way they would read variables, with the object's name and a dot in front.

## Your turn (faded example)

Finish the class so the program prints `Lima 18`.

```text
class City:
    def __init__(self, name, high):
        ______ = name
        ______ = high

lima = City("Lima", 18)
print(lima.name, lima.high)
```

<details><summary>Answer</summary>

```python
class City:
    def __init__(self, name, high):
        self.name = name
        self.high = high

lima = City("Lima", 18)
print(lima.name, lima.high)
```

It prints:

```text
Lima 18
```

Without `self.` in front, `name = name` would only copy an input onto itself, and the object would stay empty.

</details>

## Say why

Why does changing one object leave another of the same class alone? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The class is the plan.
- Each object holds its own values.

</details>

## Practice

1. What does this print?

```python
class Box:
    def __init__(self, wide, tall):
        self.wide = wide
        self.tall = tall

a = Box(2, 5)
b = Box(4, 1)
a.wide = b.wide
print(a.wide * a.tall, b.wide * b.tall)
```

2. `__init__` in `Box` lists three inputs. Why does `Box(2, 5)` pass only two?
3. Write a class `Song` whose objects keep a `title` and a length in `seconds`. Make one song and print its length in whole minutes.
4. What goes wrong here, and on which line?

```text
class Dog:
    def __init__(self, name):
        name = name

d = Dog("Pip")
print(d.name)
```

5. Write a class `Counter` whose objects start with `count` at 0. Make two counters, add 1 to the first three times in a loop, and print both counts.

<details><summary>Answer</summary>

1. `a.wide` becomes 4, so `a` is 4 by 5. `b` is unchanged.

```text
20 4
```

2. The first input, `self`, is the new object. Python passes it for you.
3. One way:

```python
class Song:
    def __init__(self, title, seconds):
        self.title = title
        self.seconds = seconds

song = Song("Blue Sky", 215)
print(song.seconds // 60)
```

It prints:

```text
3
```

4. The last line stops with `AttributeError: 'Dog' object has no attribute 'name'`. Line 3 never stored anything on the object, because it has no `self.` in front.
5. One way:

```python
class Counter:
    def __init__(self):
        self.count = 0

first = Counter()
second = Counter()
for i in range(3):
    first.count = first.count + 1
print(first.count, second.count)
```

It prints:

```text
3 0
```

</details>

## Check yourself

1. What is the difference between a class and an object?
2. What is `self` inside `__init__`?
3. When does `__init__` run?

<details><summary>Answer</summary>

1. A class is the plan. An object is one thing made from the plan, with its own values.
2. The new object that is being made.
3. Every time an object is made from the class, such as `Pet("Rex", 3)`. Python calls it for you.

</details>

## Try it outside the lesson

Today, pick a kind of thing near you, such as a book, and write two or three facts that every one of them has.

**Worth keeping:** a class is the plan, and each object made from it holds its own values.

## Where this goes next

- [Methods: what an object can do](./02-methods.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
