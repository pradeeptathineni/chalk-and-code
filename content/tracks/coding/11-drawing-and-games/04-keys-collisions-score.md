---
id: coding.drawing-and-games.keys-collisions-score
title: "Keys, collisions, and a score"
summary: "Steer with the keyboard, detect when two things touch by measuring the distance between them, keep score, and read a whole small game."
level: 3
tags: [coding, python, turtle, games, events]
track: coding
unit: drawing-and-games
prerequisites: [coding.drawing-and-games.make-it-move, coding.functions-and-tools.inputs-and-outputs, math.geometry.pythagorean-theorem]
sims: [code-pad]
sources:
  - { title: "Python Standard Library, turtle", url: "https://docs.python.org/3/library/turtle.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - run a function when a key is pressed
> - tell when two things on screen are touching
> - keep a score and show it
> - read a complete game and say what each function is for

## From earlier lessons

- From [Make it move](./03-make-it-move.md), unit 11: movement on a screen is one small step, drawn again and again.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: `return` hands a value back to the program, and `print` only shows it.
- From [The Pythagorean theorem](../../math/07-geometry/04-pythagorean-theorem.md), unit 9 of Math: in a right triangle, the squares add up, not the sides.

Before you go on: a right triangle has short sides 6 and 8. How long is the long side?

<details><summary>Answer</summary>

10, because 36 + 64 = 100. If that was new, open the third lesson above, then come back.

</details>

## Start here

In a game of catch, you get 1 point for each catch. You catch the ball 3 times. What is your score? You already know this one: 3.

Think of the simplest game you know. Something moves. You steer something. When two things meet, a number changes. At some point it ends.

That is four parts: movement, control, collision, and score. You built movement in the last lesson. This lesson adds the other three, and then you read a finished game that is nothing but those four parts, in about a hundred lines.

## The common wrong idea

"A program can only notice a key by asking over and over, in its own loop."

It feels right because that is how you would do it by hand, and your Scratch catch game did it with `forever` and `if key pressed?`. Python's turtle screen does the looking for you. You tell it once, "when the Left key is pressed, call this function", and get on with other things. The screen calls your function when it happens. You met this in Scratch as the `when key pressed` block. It is called an **event**, and the function is its **handler**.

## The idea

`str(12)` turns the number 12 into the text `"12"`, so `+` can join it to other text.

**Keys.** Write a function for what the key should do. Hand it to the screen with the key's name. Then tell the screen to listen.

```python
import turtle

screen = turtle.Screen()
player = turtle.Turtle()
player.shape("turtle")
player.penup()

def go_left():
    player.setx(player.xcor() - 20)

def go_right():
    player.setx(player.xcor() + 20)

screen.onkeypress(go_left, "Left")
screen.onkeypress(go_right, "Right")
screen.listen()
screen.mainloop()
```

Key names are `"Left"`, `"Right"`, `"Up"`, `"Down"`, `"space"`, and single letters such as `"a"`. As with timers, there are no brackets after `go_left`: you hand over the function for the screen to call later.

In the code pad, click the drawing board first so it hears the keys. On a phone, the pad shows a button for each key your program listens for.

**Collisions.** Picture two round things, and a straight line from one middle to the other. Its length is the **distance** between them.

To find it, go across, then up. Across is the difference in x. Up is the difference in y. Those two and the straight line make a right triangle, so by the Pythagorean theorem:

distance² = (difference in x)² + (difference in y)²

```text
                  (x2, y2)
                 /|
       distance / | difference in y
               /  |
       (x1, y1)---+
       difference in x
```

**When do two circles touch?** From its middle, each circle reaches out by its radius. They meet when the two reaches together cover the gap: **distance = radius + radius**. Closer than that, they overlap.

The turtle shapes here are about 20 across, so each reaches about 10. That is where the limit of 20 comes from: 10 + 10.

Predict: circles of radius 10, with middles at (0, 0) and (16, 12). Touching, overlapping, or apart?

<details><summary>Answer</summary>

The distance is the square root of 256 + 144 = 400, which is 20. That is 10 + 10, so they just touch. The test `distance < 20` says `False` there; `<=` would count it.

</details>

```python
def touching(x1, y1, x2, y2):
    distance = ((x1 - x2) ** 2 + (y1 - y2) ** 2) ** 0.5
    return distance < 20

print(touching(0, 0, 10, 10), touching(0, 0, 30, 0))
```

It prints:

```text
True False
```

In Python, `**` means "to the power of": `** 2` squares a number, and `** 0.5` is the square root. `touching` takes four numbers and returns `True` or `False`, with no turtles in it at all, so it can be tested like any function from Unit 10. Turtles can also do the sum themselves: `player.distance(star)` gives the distance between two turtles.

**Score.** Keep the number in a dictionary, as with the steps in the last lesson, and use a hidden turtle as a pen to write it:

```python
import turtle

pen = turtle.Turtle()
pen.hideturtle()
pen.penup()
pen.goto(-185, 170)
game = {"score": 0}

def show_score():
    pen.clear()
    pen.write("Score " + str(game["score"]), font=("Arial", 12, "bold"))

game["score"] += 1
show_score()
```

Why a dictionary, and not a plain `score = 0`? `game["score"] += 1` changes what is inside the dictionary. Inside a function, `score += 1` on a plain outside name stops with `UnboundLocalError`, as in [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md).

`pen.clear()` wipes what this pen wrote before, so the old score doesn't show through the new one.

**Putting it together.** The frame function from the last lesson gains a check: if the player is touching the star, add to the score, move the star somewhere new, and show the score.

## Play with it

[![Code pad simulation, collect the stars](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=collect)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=collect)

Try this:
1. Run it, click the board, and press the left and right arrow keys. The player can't go up or down, and touching the star does nothing.
2. Write `go_up` and `go_down` and wire them to `"Up"` and `"Down"`.
3. Finish `touching` with the distance sum. Collect some stars. Press **Check my work**.
4. Make the game harder: a smaller touching distance, or a star that moves by itself.

## Worked example

A complete game: catch the falling apple. Open it, play it, then read it from the top.

[![Code pad simulation, catch the apple](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=project-catch)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=project-catch)

How it is built:

1. **The setup** at the top makes the screen, the basket, the apple, and a pen for the score, and one dictionary, `game`, that holds the score, the misses, and the apple's speed.
2. **`main`** is seven lines: drop an apple, show the score, wire two keys, listen, start the frames, stay alive. Read it and you know the whole game.
3. **Three small functions return values and touch no turtles:** `clamp` keeps a number between two limits, so the basket can't leave the board. `caught` says whether an apple at one place is touching a basket at another. A basket is wide and flat, so it checks a box (close enough across, and close enough down) instead of the round distance above. `next_speed` says how fast apples fall at a given score. Each has a test, and **Run tests** runs them without playing the game.
4. **`frame`** is the loop: move the apple down, check for a catch or a miss, draw, and ask for the next frame, unless three apples have been missed. Then it writes "Game over" and doesn't ask again. That is how the game ends.

Notice what was done to make a game testable: the rules (`caught`, `next_speed`, `clamp`) are kept apart from the drawing. The drawing is hard to test; the rules are not.

## Your turn (faded example)

Finish `clamp` and its test.

```text
def clamp(x, low, high):
    if x < low:
        return ______
    if x > high:
        return ______
    return x

def test_clamp():
    assert clamp(5, 0, 10) == 5
    assert clamp(-3, 0, 10) == ______
    assert clamp(99, 0, 10) == ______

test_clamp()
print(clamp(250, -180, 180))
```

<details><summary>Answer</summary>

```python
def clamp(x, low, high):
    if x < low:
        return low
    if x > high:
        return high
    return x

def test_clamp():
    assert clamp(5, 0, 10) == 5
    assert clamp(-3, 0, 10) == 0
    assert clamp(99, 0, 10) == 10

test_clamp()
print(clamp(250, -180, 180))
```

It prints:

```text
180
```

The game writes the same thing in one line with `max(low, min(high, x))`.

</details>

A case you haven't seen: a ball with radius 15 and a coin with radius 5 have middles at (0, 0) and (18, 24). What limit do you test against, and do they touch?

<details><summary>Answer</summary>

The limit is 15 + 5 = 20. The distance is the square root of 324 + 576 = 900, which is 30. They are apart, by 10.

</details>

## Say why

Why is the touching limit the two radii added, and why do you square the differences to find the distance? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each circle reaches one radius from its middle toward the other, so they meet when the distance between middles equals the two radii together.
- The difference in x and the difference in y are the short sides of a right triangle, and the distance is its long side.
- In a right triangle the squares of the short sides add up to the square of the long side.

</details>

## Practice

1. How far apart are (0, 0) and (30, 40)? Are they touching if the limit is 60?
2. In the catching game, find the line that decides how fast the apple falls. Make it start slower and speed up more quickly.
3. Add a key: pressing `"space"` moves the basket back to the middle.
4. The game ends after three misses. Change it so that it ends when the score reaches 10, with the message "You win".
5. Add a second kind of falling thing that should **not** be caught, and takes a point away if it is. List the functions you need to change or add before writing any code.

<details><summary>Answer</summary>

1. 30 squared is 900 and 40 squared is 1,600. Together 2,500, whose square root is 50. Yes, 50 is less than 60.
2. `next_speed`. For example `return 2 + score // 2`. Change its test to match, and run the tests.
3. Write a function that calls `basket.setx(0)` and wire it with `screen.onkeypress(to_middle, "space")`.
4. In `frame`, the game carries on while `game["misses"] < 3`. Add a check of the score before it, write the winning message, and don't ask for another frame.
5. One plan: a new turtle for the rock; `drop_rock` to place it; a few lines in `frame` to move it and check `caught` for it; a change to the score when it is caught. `caught` itself doesn't change, because it only knows about positions. That is the reward for keeping the rules apart from the drawing.

</details>

## Check yourself

1. What is a handler?
2. How does the program decide two things are touching?
3. Why keep rules such as `caught` apart from the drawing code?

<details><summary>Answer</summary>

1. A function you hand to the screen, to be called when a key is pressed or a timer runs out.
2. It works out the distance between them and compares it with a limit.
3. Rules that only take and return values can be tested. Drawing can't, easily.

</details>

## Try it outside the lesson

Today, pick a game you know and write down what moves, what you steer, what counts as a hit, and how it ends.

**Worth keeping:** keep the rules of a game apart from the drawing, so you can test them.

## Where this goes next

You have every piece of a game. In [Your own program](../15-your-own-program/index.md) you can build one of your own.

- [A bar chart from a table](./05-a-chart-from-a-table.md)

## Sources and credits

The programs, the game, and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
