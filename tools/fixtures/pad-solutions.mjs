// tools/fixtures/pad-solutions.mjs - One program per lesson exercise that passes every check, so tools/py.test.mjs can
// prove each exercise can be finished. These are not sent to learners.

export const SOLUTIONS = {
  print: `print("2 + 3")
print("6 * 7")
print(6 * 7)
`,
  variables: `age = input("How old are you? ")
print("Next year:", int(age) + 1)
stickers = 17
each = stickers // 5
left = stickers % 5
`,
  "if": `temperature = int(input("Temperature? "))
if temperature < 10:
    print("cold")
elif temperature >= 25:
    print("hot")
else:
    print("mild")
`,
  loops: `total = 0
for n in range(2, 21, 2):
    total += n
saved = 0
weeks = 0
while saved < 50:
    saved += 8
    weeks += 1
`,
  naming: `def dance():
    print("step")
    print("spin")

dance()
dance()
dance()
`,
  inputs: `def perimeter(width, height):
    return 2 * (width + height)
`,
  reuse: `import math

def area(width, height):
    return width * height

def floor_cost(width, height, price):
    return area(width, height) * price

def side_of_square(size):
    return math.sqrt(size)
`,
  lists: `scores = [7, 3, 8]
print(scores[0])
print(len(scores))
scores.append(9)
scores[0] = 10
print(scores[-1])
`,
  "list-loops": `def biggest(numbers):
    best = numbers[0]
    for n in numbers:
        if n > best:
            best = n
    return best


def total(numbers):
    result = 0
    for n in numbers:
        result += n
    return result


print(biggest([3, 9, 2]))
print(total([3, 4, 5]))
`,
  text: `def same(answer, expected):
    return answer.strip().lower() == expected.strip().lower()


def initials(name):
    letters = ""
    for word in name.split():
        letters += word[0].upper()
    return letters


print(same("Paris", " paris "))
print(initials("ada lovelace"))
`,
  grids: `grid = [
    ["X", "O", "X"],
    [".", "X", "O"],
    ["O", ".", "X"],
]


def count_in(grid, mark):
    count = 0
    for row in grid:
        for square in row:
            if square == mark:
                count += 1
    return count


def show(grid):
    for row in grid:
        print("".join(row))


show(grid)
print(count_in(grid, "X"))
`,
  dicts: `def count_letters(word):
    counts = {}
    for letter in word:
        counts[letter] = counts.get(letter, 0) + 1
    return counts


def most_common(counts):
    best = ""
    most = 0
    for key in counts:
        if counts[key] > most:
            most = counts[key]
            best = key
    return best


counts = count_letters("banana")
print(counts)
print(most_common(counts))
`,
  table: `TABLE = """day,high,low
Mon,21,12
Tue,19,11
Wed,24,14
Thu,9,3
Fri,17,8"""


def read_table(text):
    lines = text.split("\\n")
    columns = lines[0].split(",")
    rows = []
    for line in lines[1:]:
        values = line.split(",")
        row = {}
        for i in range(len(columns)):
            row[columns[i]] = values[i]
        rows.append(row)
    return rows


def warmest(rows):
    best = rows[0]
    for row in rows:
        if int(row["high"]) > int(best["high"]):
            best = row
    return best["day"]


def average(rows, column):
    total = 0
    for row in rows:
        total += int(row[column])
    return total / len(rows)


rows = read_table(TABLE)
print(warmest(rows))
print(average(rows, "high"))
`,
  search: `looks = 0


def find(items, target):
    global looks
    looks = 0
    low = 0
    high = len(items) - 1
    while low <= high:
        middle = (low + high) // 2
        looks += 1
        if items[middle] == target:
            return middle
        if items[middle] < target:
            low = middle + 1
        else:
            high = middle - 1
    return -1


numbers = list(range(0, 2000, 2))
print(find(numbers, 1998), looks)
print(find(numbers, 7), looks)
`,
  sort: `def smallest_at(items):
    best = 0
    for i in range(len(items)):
        if items[i] < items[best]:
            best = i
    return best


def in_order(items):
    left = list(items)
    result = []
    while left:
        result.append(left.pop(smallest_at(left)))
    return result


scores = [31, 8, 19, 8, 2]
print(in_order(scores))
print(scores)
`,
  errors: `def to_number(text):
    try:
        return int(text)
    except ValueError:
        return None


def share(candies, children):
    if children == 0:
        return 0
    return candies // children


print(to_number("12"))
print(to_number("twelve"))
print(share(12, 0))
`,
  tests: `def is_leap(year):
    if year % 400 == 0:
        return True
    if year % 100 == 0:
        return False
    return year % 4 == 0


def test_ordinary_leap_year():
    assert is_leap(2024)


def test_century_is_not_leap():
    assert not is_leap(1900)


def test_four_hundred_is_leap():
    assert is_leap(2000)


def test_ordinary_year():
    assert not is_leap(2023)


print(is_leap(2024))
`,
  debug: `def longest_word(sentence):
    longest = ""
    for word in sentence.split():
        if len(word) > len(longest):
            longest = word
    return longest


def count_long(sentence, size):
    count = 0
    for word in sentence.split():
        if len(word) >= size:
            count += 1
    return count


print(longest_word("a zoo of elephants"))
print(count_long("a zoo of elephants", 2))
`,
  turtle: `import turtle

pen = turtle.Turtle()
pen.pensize(3)
pen.color("navy", "gold")

pen.begin_fill()
for side in range(4):
    pen.forward(120)
    pen.left(90)
pen.end_fill()
`,
  shapes: `import turtle

pen = turtle.Turtle()
pen.pensize(2)


def turn_for(sides):
    return 360 / sides


def polygon(sides, size):
    for side in range(sides):
        pen.forward(size)
        pen.left(turn_for(sides))


pen.color("crimson")
polygon(3, 80)
pen.color("navy")
polygon(4, 80)
pen.color("green")
polygon(6, 80)
`,
  bounce: `import turtle

EDGE = 180

screen = turtle.Screen()
screen.tracer(0)

ball = turtle.Turtle()
ball.shape("circle")
ball.color("tomato")
ball.penup()

move = {"dx": 5, "dy": 3}


def bounce(position, step):
    if position > EDGE and step > 0:
        return -step
    if position < -EDGE and step < 0:
        return -step
    return step


def frame():
    ball.goto(ball.xcor() + move["dx"], ball.ycor() + move["dy"])
    move["dx"] = bounce(ball.xcor(), move["dx"])
    move["dy"] = bounce(ball.ycor(), move["dy"])
    screen.update()
    screen.ontimer(frame, 20)


frame()
screen.mainloop()
`,
  collect: `import random
import turtle

screen = turtle.Screen()
screen.tracer(0)

player = turtle.Turtle()
player.shape("turtle")
player.color("green")
player.penup()

star = turtle.Turtle()
star.shape("circle")
star.color("gold")
star.penup()
star.goto(100, 60)

pen = turtle.Turtle()
pen.hideturtle()
pen.penup()
pen.goto(-185, 170)

game = {"score": 0}


def touching(x1, y1, x2, y2):
    return ((x1 - x2) ** 2 + (y1 - y2) ** 2) ** 0.5 < 20


def go_left():
    player.setx(player.xcor() - 20)


def go_right():
    player.setx(player.xcor() + 20)


def go_up():
    player.sety(player.ycor() + 20)


def go_down():
    player.sety(player.ycor() - 20)


def frame():
    if touching(player.xcor(), player.ycor(), star.xcor(), star.ycor()):
        game["score"] += 1
        star.goto(random.randint(-160, 160), random.randint(-160, 160))
        pen.clear()
        pen.write("Stars: " + str(game["score"]), font=("Arial", 12, "bold"))
    screen.update()
    screen.ontimer(frame, 30)


screen.onkeypress(go_left, "Left")
screen.onkeypress(go_right, "Right")
screen.onkeypress(go_up, "Up")
screen.onkeypress(go_down, "Down")
screen.listen()
frame()
screen.mainloop()
`,
  "ai-check": `def median(numbers):
    """Return the middle value of a list of numbers."""
    ordered = sorted(numbers)
    middle = len(ordered) // 2
    if len(ordered) % 2 == 1:
        return ordered[middle]
    return (ordered[middle - 1] + ordered[middle]) / 2


def test_three_numbers():
    assert median([1, 2, 3]) == 2


def test_out_of_order():
    assert median([3, 1, 2]) == 2


def test_even_count():
    assert median([1, 2, 3, 4]) == 2.5


scores = [3, 1, 2]
print(median(scores))
print(scores)
`,
  steps: `looks = 0


def has_repeat(items):
    global looks
    looks = 0
    seen = {}
    for item in items:
        looks += 1
        if item in seen:
            return True
        seen[item] = True
    return False


numbers = list(range(150))
print(has_repeat(numbers), looks)
print(has_repeat([4, 7, 4]), looks)
`,
  recurse: `def countdown(n):
    if n == 0:
        print("Lift off")
        return
    print(n)
    countdown(n - 1)


def total(items):
    if items == []:
        return 0
    return items[0] + total(items[1:])


countdown(3)
print(total([4, 7, 2]))
`,
  branches: `import turtle

pen = turtle.Turtle()
pen.speed(0)
pen.left(90)
pen.penup()
pen.goto(0, -150)
pen.pendown()
calls = 0


def tree(size, depth):
    global calls
    calls += 1
    if depth == 0:
        return
    pen.forward(size)
    pen.left(25)
    tree(size * 0.7, depth - 1)
    pen.right(50)
    tree(size * 0.7, depth - 1)
    pen.left(25)
    pen.backward(size)


tree(80, 5)
print(calls)
`,
  ask: `name = input("What is your name? ")
print("Hello,", name)
minutes = input("How many minutes can you hold a plank? ")
seconds = int(minutes) * 60
print(name, "can plank for", seconds, "seconds")
`,
  step: `def change(paid, first, second):
    spent = first
    spent = spent + second
    return paid - spent


left = change(50, 20, 5)
print("Change:", left)
`,
  "class-first": `class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages


first = Book("Holes", 233)
second = Book("Hatchet", 186)
print(first.title)
print(first.pages + second.pages)
third = Book("Wonder", 310)
print(third.title)
`,
  "class-methods": `class Jar:
    def __init__(self, owner):
        self.owner = owner
        self.coins = 0

    def add(self, count):
        self.coins = self.coins + count

    def take(self, count):
        if count <= self.coins:
            self.coins = self.coins - count
            return True
        return False

    def __str__(self):
        return f"{self.owner}'s jar: {self.coins} coins"


def after(owner, adds, takes):
    jar = Jar(owner)
    for count in adds:
        jar.add(count)
    for count in takes:
        jar.take(count)
    return str(jar)


jar = Jar("Ana")
jar.add(5)
jar.add(4)
print(jar.take(2))
print(jar.take(50))
print(jar)
`,
  "class-many": `class Runner:
    def __init__(self, name, seconds):
        self.name = name
        self.seconds = seconds

    def __str__(self):
        return f"{self.name}: {self.seconds} s"


def make_runners(rows):
    runners = []
    for row in rows:
        runners.append(Runner(row[0], row[1]))
    return runners


def seconds_of(runner):
    return runner.seconds


def fastest(runners):
    best = runners[0]
    for runner in runners:
        if runner.seconds < best.seconds:
            best = runner
    return best


def names_in_order(runners):
    names = []
    for runner in sorted(runners, key=seconds_of):
        names.append(runner.name)
    return names


def check(rows):
    runners = make_runners(rows)
    return [len(runners), fastest(runners).name, names_in_order(runners)]


race = [["Ana", 62], ["Bo", 58], ["Cy", 71], ["Di", 60]]
runners = make_runners(race)
print(len(runners))
print(fastest(runners))
print(names_in_order(runners))
`,
  "class-kinds": `class Ticket:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def cost(self):
        return self.price

    def __str__(self):
        return f"{self.name}: {self.cost()}"


class ChildTicket(Ticket):
    def cost(self):
        return self.price / 2


class GroupTicket(Ticket):
    def __init__(self, name, price, people):
        super().__init__(name, price)
        self.people = people

    def cost(self):
        return self.price * self.people


def bill(price, people):
    tickets = [Ticket("Adult", price), ChildTicket("Child", price)]
    if people > 0:
        tickets.append(GroupTicket("Group", price, people))
    total = 0
    for ticket in tickets:
        total = total + ticket.cost()
    return total


for ticket in [Ticket("Adult", 12), ChildTicket("Child", 12)]:
    print(ticket)
print(bill(12, 0))
print(isinstance(ChildTicket("Child", 12), Ticket))
print(GroupTicket("Class 6B", 12, 20))
`,
  "file-first": `chores = ["feed the cat", "water the plants", "take out the bins"]

with open("chores.txt", "w") as f:
    for chore in chores:
        f.write(chore + "\\n")

with open("chores.txt", "a") as f:
    f.write("sweep the hall\\n")

with open("chores.txt") as f:
    text = f.read()
print(text)

with open("count.txt", "w") as f:
    f.write(str(len(chores) + 1))
`,
  "file-lines": `def load(name):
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
        pass
    return rows


def save_totals(rows, name):
    totals = {}
    for row in rows:
        totals[row["name"]] = totals.get(row["name"], 0) + row["points"]
    with open(name, "w") as f:
        for person in sorted(totals):
            f.write(f"{person},{totals[person]}\\n")


rows = load("scores.txt")
print(len(rows))
save_totals(rows, "totals.txt")
print(load("missing.txt"))
`,
  "file-remember": `import json


class Visit:
    def __init__(self, number, note):
        self.number = number
        self.note = note

    def to_dict(self):
        return {"number": self.number, "note": self.note}


def load(name):
    visits = []
    try:
        with open(name) as f:
            for row in json.load(f):
                visits.append(Visit(row["number"], row["note"]))
    except FileNotFoundError:
        pass
    return visits


def save(visits, name):
    rows = []
    for visit in visits:
        rows.append(visit.to_dict())
    with open(name, "w") as f:
        json.dump(rows, f)


visits = load("visits.json")
visits.append(Visit(len(visits) + 1, "hello again"))
save(visits, "visits.json")
print("Visits so far:", len(visits))
print("Last visit:", visits[-1].number, visits[-1].note)
`,
  unit5: "for n in range(5, 0, -1):\n    print(n)\nprint(\"Go!\")\ntotal = 0\nfor n in range(1, 101):\n    if n % 3 == 0 or n % 5 == 0:\n        total += n\nnumber = int(input(\"A number? \"))\nif number % 2 == 0:\n    print(\"even\")\nelse:\n    print(\"odd\")\n",
  unit6: "def fare(age):\n    if age < 5:\n        return 0\n    if age < 18:\n        return 2\n    return 4\n\ndef total_fare(first, second, third):\n    return fare(first) + fare(second) + fare(third)\n\ndef is_even(n):\n    return n % 2 == 0\n",
  unit8: "def longest(words):\n    best = \"\"\n    for word in words:\n        if len(word) > len(best):\n            best = word\n    return best\n\ndef acronym(phrase):\n    out = \"\"\n    for word in phrase.split():\n        out += word[0].upper()\n    return out\n\ndef count_x(grid):\n    found = 0\n    for row in grid:\n        for square in row:\n            if square == \"x\":\n                found += 1\n    return found\n",
  unit9: "def count_words(text):\n    counts = {}\n    for word in text.lower().split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts\n\ndef top_player(table):\n    best, top = \"\", -1\n    for line in table.split(\"\\n\"):\n        name, score = line.split(\",\")\n        if int(score) > top:\n            best, top = name, int(score)\n    return best\n\ndef top_three(scores):\n    return sorted(scores, reverse=True)[:3]\n",
  unit10: "def share(a, b):\n    if b == 0:\n        return None\n    return a / b\n\ndef to_number(text):\n    try:\n        return int(text)\n    except ValueError:\n        return 0\n\ndef average(numbers):\n    if len(numbers) == 0:\n        return 0\n    total = 0\n    for n in numbers:\n        total = total + n\n    return total / len(numbers)\n\ndef test_average():\n    assert average([2, 4, 9]) == 5\n    assert average([]) == 0\n",
  unit13: "def power(base, n):\n    if n == 0:\n        return 1\n    return base * power(base, n - 1)\n\ndef backwards(text):\n    if text == \"\":\n        return \"\"\n    return backwards(text[1:]) + text[0]\n\ndef halvings(n):\n    count = 0\n    while n > 1:\n        n = n // 2\n        count += 1\n    return count\n",
  unit14: "class Jar:\n    def __init__(self):\n        self.count = 0\n\n    def add(self, n):\n        self.count += n\n\n    def take(self, n):\n        if n > self.count:\n            return False\n        self.count -= n\n        return True\n\ndef save_names(names):\n    with open(\"names.txt\", \"w\") as f:\n        for name in names:\n            f.write(name + \"\\n\")\n\ndef load_names():\n    try:\n        with open(\"names.txt\") as f:\n            return f.read().splitlines()\n    except FileNotFoundError:\n        return []\n\n# These two try your work. Leave them as they are.\ndef try_jar(first, second, wanted):\n    jar = Jar()\n    jar.add(first)\n    jar.add(second)\n    ok = jar.take(wanted)\n    return [ok, jar.count, Jar().count]\n\n\ndef save_and_load(names):\n    save_names([\"old\"])\n    save_names(names)\n    return load_names()\n",
  chart: "import turtle\n\ntable = \"\"\"club,members\nChess,12\nArt,20\nRobots,8\nGarden,16\"\"\"\n\nrows = []\nfor line in table.split(\"\\n\")[1:]:\n    name, members = line.split(\",\")\n    rows.append({\"name\": name, \"members\": int(members)})\n\n\ndef biggest(rows):\n    best = 0\n    for row in rows:\n        if row[\"members\"] > best:\n            best = row[\"members\"]\n    return best\n\n\ndef bar_height(value, most):\n    return value * 300 / most\n\n\npen = turtle.Turtle()\npen.hideturtle()\npen.color(\"navy\", \"gold\")\n\n\ndef bar(x, height):\n    pen.penup()\n    pen.goto(x, -150)\n    pen.pendown()\n    pen.begin_fill()\n    pen.goto(x + 50, -150)\n    pen.goto(x + 50, -150 + height)\n    pen.goto(x, -150 + height)\n    pen.goto(x, -150)\n    pen.end_fill()\n\n\nmost = biggest(rows)\nx = -180\nfor row in rows:\n    bar(x, bar_height(row[\"members\"], most))\n    pen.penup()\n    pen.goto(x + 25, -172)\n    pen.write(row[\"name\"], align=\"center\")\n    x = x + 95\n",
  short: "scores = [(\"Ana\", 7), (\"Bo\", 12), (\"Cy\", 9)]\n\ndef names(pairs):\n    return [name for name, score in pairs]\n\ndef passing(pairs, least):\n    return [name for name, score in pairs if score >= least]\n\ndef low_high(numbers):\n    return min(numbers), max(numbers)\n",
};
