---
id: coding.drawing-and-games.make-it-move
title: "Make it move"
summary: "Animate by moving a little, drawing, and waiting, many times a second, with a frame function, a timer, and a step for each direction."
level: 3
tags: [coding, python, turtle, animation, games]
track: coding
unit: drawing-and-games
prerequisites: [coding.drawing-and-games.functions-that-draw, coding.making-things-move.animation, coding.making-things-move.bouncing-ball, coding.keeping-and-finding-data.dictionaries]
sims: [code-pad]
sources:
  - { title: "Python Standard Library, turtle", url: "https://docs.python.org/3/library/turtle.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - explain how a still screen shows movement
> - write a frame function that runs again and again on a timer
> - move a shape with a step in x and a step in y, and bounce it off the walls

## From earlier lessons

- From [Functions that draw](./02-functions-that-draw.md), unit 11: a drawing function that ends where it began is safe to use again.
- From [Animation](../07-making-things-move/02-animation.md), unit 7: an animation is a row of still pictures, each drawn a little differently.
- From [A bouncing ball](../07-making-things-move/03-bouncing-ball.md), unit 7: gravity changes the speed, and the speed changes the position.
- From [Dictionaries: look it up by name](../09-keeping-and-finding-data/01-dictionaries.md), unit 9: a dictionary holds values under names, and you can change one. A function given a dictionary changes that same dictionary.

Speed is 3. What is the speed after gravity adds 1 twice?

<details><summary>Answer</summary>

5.

</details>

## Start here

You take one step toward a door, then another, then another. Is the door closer than when you started? You already know this one: yes.

Draw a ball in the corner of each page of a notepad, a little further along on each page. Flick the pages. The ball moves.

Nothing on any page moved. You saw twenty still pictures in a second, each slightly different, and your eyes joined them up. Every film, every cartoon, and every game works this way. Each of those still pictures is called a **frame**. A game draws a still picture, changes the numbers a little, and draws again, 30 or 60 times a second.

## The common wrong idea

"To move the ball across the screen, tell it to go to the other side."

It feels right because that is where you want it to end up. `ball.goto(180, 0)` does put it there, in one jump. Movement is many small jumps with a picture drawn after each. You don't program the journey. You program one small step, and repeat it.

## The idea

A moving thing needs two numbers besides where it is: how far it moves in x each frame, and how far in y. Call them `dx` and `dy`. Each frame:

1. **Move:** add `dx` to x and `dy` to y.
2. **Check:** has it hit something? Change the numbers if so.
3. **Draw** the new picture.
4. **Wait** a moment, then do it all again.

```python
import turtle

screen = turtle.Screen()
screen.tracer(0)

ball = turtle.Turtle()
ball.shape("circle")
ball.penup()

move = {"dx": 4, "dy": 0}

def frame():
    ball.setx(ball.xcor() + move["dx"])
    if ball.xcor() > 180 or ball.xcor() < -180:
        move["dx"] = -move["dx"]
    screen.update()
    screen.ontimer(frame, 20)

frame()
screen.mainloop()
```

The new parts:

- `turtle.Screen()` is the board itself. `screen.tracer(0)` tells it to stop redrawing after every command and wait until you say `screen.update()`. That gives one clean picture per frame.
- `ball.shape("circle")` makes the turtle look like a ball. `penup` stops it leaving a trail.
- `ball.xcor()` and `ball.ycor()` give where it is. `setx`, `sety`, and `goto` put it somewhere.
- `screen.ontimer(frame, 20)` means "call `frame` again in 20 thousandths of a second". Because `frame` asks for itself to be called again each time, it runs about 50 times a second for as long as the program lives. Notice there are no brackets after `frame` there: you are handing over the function, as with `key=` in sorting.
- `screen.mainloop()` goes last. It keeps the program alive, waiting for timers and keys.
- `move` is a dictionary so that `frame` can change the step. A function can change what is inside a dictionary it didn't make.

**Bouncing** is one line: when the ball passes a wall, flip the sign of the step. `-move["dx"]` turns 4 into -4 and -4 into 4.

**Why not a `while True` loop with `time.sleep`?** It does animate, but it also blocks everything else: while your loop runs, the program can't hear the keyboard. A timer hands control back between frames, which the next lesson needs.

## Play with it

[![Code pad simulation, keep the ball in the box](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=bounce)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=bounce)

Try this:
1. Run it. The ball leaves the board and never comes back. Press **Stop**.
2. Finish `bounce(position, step)`: it gives back the step to use next. Past a wall and still heading out, turn the step round. Otherwise leave it.
3. Use `bounce` for `dy` as well, with the ball's y. Press **Check my work**.
4. Change the starting steps and the timer's 20. What makes the ball look faster: bigger steps or a shorter wait? What makes it look smoother?

## Worked example

Gravity: a ball that falls faster and faster, and bounces a little lower each time.

```python
import turtle

FLOOR = -170

screen = turtle.Screen()
screen.tracer(0)

ball = turtle.Turtle()
ball.shape("circle")
ball.color("tomato")
ball.penup()
ball.goto(0, 150)

move = {"dy": 0}

def frame():
    move["dy"] -= 0.5
    ball.sety(ball.ycor() + move["dy"])
    if ball.ycor() < FLOOR:
        ball.sety(FLOOR)
        move["dy"] = -move["dy"] * 0.8
    screen.update()
    screen.ontimer(frame, 20)

frame()
screen.mainloop()
```

1. Each frame the step itself changes: `dy` goes down by 0.5. A step that grows every frame is what falling is. The ball speeds up on the way down and slows on the way up, with no extra code.
2. At the floor the step flips and is multiplied by 0.8, so each bounce keeps four fifths of its speed.
3. `ball.sety(FLOOR)` puts the ball back on the floor. Without it, a ball that has sunk below the floor can get stuck flipping back and forth underneath it.

Those three ideas, a position, a step that changes it, and a pull that changes the step, are how games move everything from a jumping character to a thrown ball. The physics course meets them again as position, velocity, and acceleration.

## Your turn (faded example)

Finish the frame function so the ball moves diagonally and bounces off all four walls.

```text
def frame():
    ball.goto(ball.xcor() + move["dx"], ball.ycor() + ______)
    if ball.xcor() > 180 or ball.xcor() < -180:
        move["dx"] = ______
    if ball.ycor() > 180 or ball.ycor() < -180:
        ______
    screen.update()
    screen.ontimer(frame, 20)
```

<details><summary>Answer</summary>

```python
import turtle

screen = turtle.Screen()
screen.tracer(0)
ball = turtle.Turtle()
ball.shape("circle")
ball.penup()
move = {"dx": 4, "dy": 3}

def frame():
    ball.goto(ball.xcor() + move["dx"], ball.ycor() + move["dy"])
    if ball.xcor() > 180 or ball.xcor() < -180:
        move["dx"] = -move["dx"]
    if ball.ycor() > 180 or ball.ycor() < -180:
        move["dy"] = -move["dy"]
    screen.update()
    screen.ontimer(frame, 20)

frame()
screen.mainloop()
```

x and y are handled separately. A wall on the left or right only changes `dx`. The floor and ceiling only change `dy`.

</details>

## Say why

Why does changing the speed a little each frame look like falling? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The speed changes the position.
- A growing speed makes each step longer than the last.

</details>

## Practice

1. A ball is at x = 100 with `dx` = 6. Where is it after 5 frames? After how many frames does it pass 180?
2. The timer waits 20 thousandths of a second. About how many frames is that each second? What about 40?
3. Leave the pen down (`ball.pendown()`) in the bouncing program. What do you see, and why?
4. Add a second ball with its own steps. What would make this easier if you wanted ten balls?
5. In the gravity example, change 0.8 to 1, then to 0.5. Then change 0.5 in the first line of `frame` to 0.1. Describe each world.

<details><summary>Answer</summary>

1. 100 + 5 × 6 = 130. It passes 180 on frame 14, at 184.
2. About 50. With 40, about 25.
3. The ball's path stays on the board as a line, bouncing round the box. Each frame draws a short line from the old place to the new.
4. Each ball needs its own turtle and its own steps. A list of balls, each with its turtle and its `dx` and `dy` in a dictionary, lets one loop in `frame` move them all.
5. With 1 the ball never loses height. With 0.5 it stops after a few bounces. A pull of 0.1 is low gravity: slow falls and long, floating bounces, like the Moon.

</details>

## Check yourself

1. What four things does a frame function do?
2. What does `screen.ontimer(frame, 20)` do?
3. How do you make a moving thing bounce off a wall?

<details><summary>Answer</summary>

1. Move, check, draw, and ask to be called again after a short wait.
2. It calls `frame` again in 20 thousandths of a second.
3. Flip the sign of its step in that direction.

</details>

## Try it outside the lesson

Today, work out on paper where a ball that starts at 0 and moves 4 each frame is after each of five frames.

**Worth keeping:** movement on a screen is one small step, drawn again and again.

## Where this goes next

- [Keys, collisions, and a score](./04-keys-collisions-score.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
