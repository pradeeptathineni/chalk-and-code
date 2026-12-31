// code-pad/starters.js - The program each lesson opens the code pad with, picked by ?mode=NAME in the address.
// Each has a title, a task in one or two sentences, the starting code, and optional checks for "Check my work":
//   { say, call, args, want }  call a function and compare      { say, out }      the whole output
//   { say, prints }            a pattern somewhere in the output { say, name, want } what a name holds at the end
//   { say, has } / { say, lacks }  a pattern in the program's text   { say, tests: true }  the learner's own tests pass
// `inputs` are the lines typed for the checks when the program calls input().

globalThis.PAD_STARTERS = {
  free: {
    title: "Code pad: write Python and run it",
    task: "Change the program, then press Run. Step runs one line at a time and shows what each name holds.",
    code: `# Change anything here, then press Run.
name = "world"
for count in range(3):
    print("Hello,", name, count + 1)
`,
  },

  // ---- The final project. The course ends with a program of the learner's own, shaped like this
  project: {
    title: "Your own program",
    task: "Build your program here. It needs a main function, at least three other functions, and tests that pass. Keep a copy when it works.",
    file: "my_program",
    code: `# My program: (say in one line what it does)
#
# Plan:
#   1. ...
#   2. ...
#   3. ...


def main():
    print("Replace this with your program.")


# Your functions go here. Small ones are easier to test.


# Your tests go here. Each one's name starts with test_.
def test_nothing_yet():
    assert 1 + 1 == 2


main()
`,
    checks: [
      { say: "The program runs to its end without an error." },
      { say: "It has a main function.", has: "^def main\\s*\\(" },
      { say: "It has at least three functions besides main and the tests.", has: "(^def (?!main\\b|test_)\\w+\\s*\\([\\s\\S]*){3}" },
      { say: "It has at least three tests.", has: "(^def test_\\w+\\s*\\([\\s\\S]*){3}" },
      { say: "Every test passes.", tests: true },
      { say: "The first line says what the program does.", lacks: "\\(say in one line what it does\\)" },
    ],
    done: "This is a finished program. Keep a copy, run it in Python on your own computer, and hand it to someone to try.",
  },

  "project-quiz": {
    title: "A finished example: flash cards",
    task: "A whole small program to read before you plan your own: a main function, small functions, and tests. Run it, then press Run tests.",
    file: "flash_cards",
    inputs: ["paris", "5", "", "blue whale"],
    code: `# Flash cards: asks each question, checks the answer, and keeps the score.

CARDS = {
    "What is the capital of France?": "Paris",
    "How many sides does a pentagon have?": "5",
    "What is the largest animal alive?": "blue whale",
}


def main():
    score = 0
    for question in CARDS:
        answer = input(question + " ")
        if is_right(answer, CARDS[question]):
            print("Yes!")
            score += 1
        else:
            print("Not quite. It is " + CARDS[question] + ".")
    print(report(score, len(CARDS)))


def clean(text):
    """Ignore capitals and spaces around the answer."""
    return text.strip().lower()


def is_right(answer, expected):
    return clean(answer) == clean(expected)


def percent(score, total):
    if total == 0:
        return 0
    return round(100 * score / total)


def report(score, total):
    return f"You got {score} of {total}: {percent(score, total)}%."


def test_clean():
    assert clean("  Paris ") == "paris"


def test_is_right():
    assert is_right("PARIS", "Paris")
    assert not is_right("London", "Paris")
    assert not is_right("", "5")


def test_percent():
    assert percent(1, 2) == 50
    assert percent(2, 3) == 67
    assert percent(0, 0) == 0


def test_report():
    assert report(3, 4) == "You got 3 of 4: 75%."


main()
`,
  },

  "project-catch": {
    title: "A finished example: catch the apple",
    task: "A whole small game to read before you plan your own. Run it, click the board, and use the arrow keys. Then press Run tests.",
    file: "catch_the_apple",
    code: `# Catch the apple: move the basket with the arrow keys. Three misses ends the game.
import random
import turtle

WIDTH = 180        # the board runs from -180 to 180 here
FLOOR = -170
BASKET_Y = -150

screen = turtle.Screen()
screen.setup(400, 400)
screen.bgcolor("lightblue")
screen.tracer(0)

basket = turtle.Turtle()
basket.shape("square")
basket.shapesize(1, 3)
basket.color("brown")
basket.penup()
basket.goto(0, BASKET_Y)

apple = turtle.Turtle()
apple.shape("circle")
apple.color("red")
apple.penup()

pen = turtle.Turtle()
pen.hideturtle()
pen.penup()
pen.goto(-185, 170)

game = {"score": 0, "misses": 0, "speed": 4}


def main():
    drop_apple()
    show_score()
    screen.onkeypress(move_left, "Left")
    screen.onkeypress(move_right, "Right")
    screen.listen()
    frame()
    screen.mainloop()


def clamp(x, low, high):
    """Keep x between low and high."""
    return max(low, min(high, x))


def caught(apple_x, apple_y, basket_x):
    """Is the apple touching the basket?"""
    return abs(apple_y - BASKET_Y) < 15 and abs(apple_x - basket_x) < 40


def next_speed(score):
    """The apple falls faster every 5 points."""
    return 4 + score // 5


def move_left():
    basket.setx(clamp(basket.xcor() - 25, -WIDTH, WIDTH))


def move_right():
    basket.setx(clamp(basket.xcor() + 25, -WIDTH, WIDTH))


def drop_apple():
    apple.goto(random.randint(-WIDTH, WIDTH), 190)


def show_score():
    pen.clear()
    pen.write(f"Score {game['score']}   Misses {game['misses']} of 3", font=("Arial", 12, "bold"))


def frame():
    apple.sety(apple.ycor() - game["speed"])
    if caught(apple.xcor(), apple.ycor(), basket.xcor()):
        game["score"] += 1
        game["speed"] = next_speed(game["score"])
        drop_apple()
        show_score()
    elif apple.ycor() < FLOOR:
        game["misses"] += 1
        drop_apple()
        show_score()
    screen.update()
    if game["misses"] < 3:
        screen.ontimer(frame, 30)
    else:
        pen.goto(0, 0)
        pen.write("Game over", align="center", font=("Arial", 24, "bold"))
        screen.update()


def test_clamp():
    assert clamp(5, 0, 10) == 5
    assert clamp(-3, 0, 10) == 0
    assert clamp(99, 0, 10) == 10


def test_caught():
    assert caught(0, BASKET_Y, 0)
    assert caught(30, BASKET_Y + 10, 0)
    assert not caught(60, BASKET_Y, 0)
    assert not caught(0, 100, 0)


def test_next_speed():
    assert next_speed(0) == 4
    assert next_speed(4) == 4
    assert next_speed(5) == 5
    assert next_speed(12) == 6


main()
`,
  },
};
