// code-pad/starters.js - The program each lesson opens the code pad with, picked by ?mode=NAME in the address.
// Each has a title, a task in one or two sentences, the starting code, and optional checks for "Check my work":
//   { say, call, args, want }  call a function and compare      { say, out }      the whole output
//   { say, prints }            a pattern somewhere in the output { say, name, want } what a name holds at the end
//   { say, has } / { say, lacks }  a pattern in the program's text   { say, tests: true }  the learner's own tests pass
//   { say, chart }  a bar chart the program draws from its rows: one bar each, scaled, labelled
//   { say, file, holds } / { say, file, matches }  a file the program leaves: its whole text, or a pattern in it
// `inputs` are the lines typed for the checks when the program calls input(). `files` are the pad's files when the lesson opens,
// name to text. A check may bring its own `files`, and `runs: 2` runs the program twice, the second time with the first run's files.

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

  // ---- Units 5 and 6: the first Python lessons
  print: {
    title: "Code pad: your first program",
    task: "Press Run, then change the program. Then add the two lines the comments ask for and press Check my work.",
    code: `print("2 + 3")
print(2 + 3)
print("Total:", 4 * 5)

# Your task: add two lines under these comments.
# 1. Print 6 * 7 just as it is written, as text.
# 2. Print what 6 * 7 comes to. Let Python work it out.
`,
    checks: [
      { say: "One line shows 6 * 7 as written. That needs quotes around it.", prints: "^6 *\\* *7 *$" },
      { say: "Another line shows the answer, 42. That needs no quotes.", prints: "^(?:[^0-9\\n]*[ :=])?42 *$" },
      { say: "Python works the answer out: the program has 6 * 7 outside quotes.", has: "^(?:[^#\"'\\n]|\"[^\"\\n]*\"|'[^'\\n]*')*\\b(?:6 *\\* *7|7 *\\* *6)\\b" },
    ],
    done: "Quotes keep the text as it is. Without quotes, Python does the sum first.",
  },
  variables: {
    title: "Code pad: variables and input",
    task: "Press Run and answer the question under the output. Then do the task in the comments and press Check my work.",
    inputs: ["10"],
    code: `age = input("How old are you? ")
print("Next year:", int(age) + 1)

# Your task: share 17 stickers among 5 friends. Write it under these comments.
# 1. Make a name stickers that holds 17.
# 2. Use stickers to set a name each: how many whole stickers each friend gets.
# 3. Use stickers to set a name left: how many are left over.
`,
    checks: [
      { say: "stickers holds 17.", name: "stickers", want: 17 },
      { say: "each holds how many one friend gets, which is 3. The // sign keeps the whole number.", name: "each", want: 3 },
      { say: "left holds how many are left over, which is 2. The % sign gives the remainder.", name: "left", want: 2 },
      { say: "each is worked out from stickers, not typed in.", has: "^[^#\\n]*\\beach\\b[^#\\n=]*=[^#\\n]*\\bstickers\\b" },
      { say: "left is worked out from stickers, not typed in.", has: "^[^#\\n]*\\bleft\\b[^#\\n=]*=[^#\\n]*\\b(?:stickers|each)\\b" },
    ],
    done: "You stored a number once and worked two more out from it.",
  },
  "if": {
    title: "Code pad: decisions",
    task: "Press Run and change the score. Then do the task in the comments and press Check my work.",
    inputs: ["18"],
    code: `score = 82

if score >= 95:
    print("gold")
elif score >= 70:
    print("silver")
else:
    print("try again")
print("done")

# Your task: the next line asks for a temperature.
temperature = int(input("Temperature? "))
# Under these comments, print one word for it:
#   cold  if it is under 10
#   hot   if it is 25 or more
#   mild  for anything in between
`,
    checks: [
      { say: "With 9 typed, it prints cold and neither of the other two words.", inputs: ["9"], prints: "(?<![\\s\\S])(?![\\s\\S]*\\b(?:[Mm]ild|[Hh]ot)\\b)[\\s\\S]*\\b[Cc]old\\b" },
      { say: "With 10 typed, it prints mild and neither of the other two words.", inputs: ["10"], prints: "(?<![\\s\\S])(?![\\s\\S]*\\b(?:[Cc]old|[Hh]ot)\\b)[\\s\\S]*\\b[Mm]ild\\b" },
      { say: "With 24 typed, it prints mild and neither of the other two words.", inputs: ["24"], prints: "(?<![\\s\\S])(?![\\s\\S]*\\b(?:[Cc]old|[Hh]ot)\\b)[\\s\\S]*\\b[Mm]ild\\b" },
      { say: "With 25 typed, it prints hot and neither of the other two words.", inputs: ["25"], prints: "(?<![\\s\\S])(?![\\s\\S]*\\b(?:[Cc]old|[Mm]ild)\\b)[\\s\\S]*\\b[Hh]ot\\b" },
    ],
    done: "You checked both sides of each edge, which is where mistakes in an if usually hide.",
  },
  loops: {
    title: "Code pad: for and while",
    task: "Press Step and watch i and time_left change. Then do the tasks in the comments and press Check my work.",
    code: `for i in range(1, 6):
    print(i, end=" ")
print()

time_left = 3
while time_left > 0:
    print(time_left)
    time_left -= 1
print("Time!")

# Your tasks: write them under these comments.
# 1. With a for loop, add up the even numbers from 2 to 20 in a name total.
# 2. You save 8 a week. With a while loop, keep saving until you have 50 or more.
#    Keep the money in a name saved, and count the weeks in a name weeks.
`,
    checks: [
      { say: "total ends up as 110, the even numbers from 2 to 20 added together.", name: "total", want: 110 },
      { say: "total grows inside a loop, one number at a time.", has: "(?:^[ \\t]+|[:;][ \\t]*)total[ \\t]*(?:\\+=|=[^\\n]*\\btotal\\b)" },
      { say: "saved ends up as 56, the first amount that is 50 or more.", name: "saved", want: 56 },
      { say: "weeks ends up as 7.", name: "weeks", want: 7 },
      { say: "A while loop does the saving.", has: "^[ \\t]*while\\b[^\\n]*\\bsaved\\b|^[ \\t]*while\\b[^\\n]*\\bweeks\\b|^[ \\t]*while +True\\b" },
      { say: "weeks is counted up inside the loop.", has: "(?:^[ \\t]+|[:;][ \\t]*)weeks[ \\t]*(?:\\+=|=[^\\n]*\\bweeks\\b)" },
    ],
    done: "A for loop suits a known set of numbers. A while loop suits going on until something is true.",
  },
  naming: {
    title: "Code pad: naming steps",
    task: "Press Step and watch the jump into cheer and back. Then do the task in the comments and press Check my work.",
    code: `def cheer():
    print("Hip hip")
    print("Hooray!")

print("start")
cheer()
cheer()
print("end")

# Your task: write it under these comments.
# 1. Make a function called dance that prints step on one line and spin on the next.
# 2. Call dance three times.
`,
    checks: [
      { say: "There is a function called dance, with empty brackets: def dance():", has: "^def dance[ \\t]*\\([ \\t]*\\)[ \\t]*:" },
      { say: "The program calls it by writing dance() on a line.", has: "^[ \\t]*(?:(?:for|while)\\b[^\\n]*:[ \\t]*)?dance[ \\t]*\\([ \\t]*\\)" },
      { say: "step and then spin are printed three times over.", prints: "^[Ss]tep *\\n[Ss]pin *$[\\s\\S]*^[Ss]tep *\\n[Ss]pin *$[\\s\\S]*^[Ss]tep *\\n[Ss]pin *$" },
    ],
    done: "The dance is written once and used three times. Change it in one place and all three change.",
  },
  inputs: {
    title: "Code pad: inputs and outputs",
    task: "Press Step and watch width and height come and go. Then do the task in the comments and press Check my work.",
    code: `def area(width, height):
    return width * height

room = area(4, 3)
rug = area(2, 1)
print(room - rug)

# Your task: write it under these comments.
# Make a function perimeter(width, height) that gives back the distance
# all the way round a rectangle. Use return.
`,
    checks: [
      { say: "perimeter(4, 3) gives back 14. To give a value back, use return, not print.", call: "perimeter", args: [4, 3], want: 14 },
      { say: "perimeter(10, 1) gives back 22.", call: "perimeter", args: [10, 1], want: 22 },
      { say: "perimeter(2.5, 2) gives back 9.", call: "perimeter", args: [{"float": 2.5}, 2], want: 9 },
    ],
    done: "Your function takes any two sides and hands the answer back, so other code can use it.",
  },
  ask: {
    title: "Code pad: ask, work out, answer",
    task: "The program asks for a name and stops there. Make it ask for a number of minutes too, and print the name with the time in seconds.",
    inputs: ["Ana", "3"],
    code: `name = input("What is your name? ")
print("Hello,", name)

# 1. Ask how many minutes they can hold a plank, and keep the answer.

# 2. Turn the answer into a number and work out the seconds.

# 3. Print a line such as: Ana can plank for 180 seconds
`,
    checks: [
      { say: 'With Ana and 3 typed, it prints "Ana can plank for 180 seconds".', prints: "Ana can plank for 180 seconds\\s*$" },
      { say: 'With Bo and 10 typed, it prints "Bo can plank for 600 seconds".', inputs: ["Bo", "10"], prints: "Bo can plank for 600 seconds\\s*$" },
      { say: "It asks two questions.", has: "(input\\([\\s\\S]*){2}" },
    ],
    done: "Ask, turn the text into a number, work it out, answer. Most programs that talk to a person have that shape.",
  },

  step: {
    title: "Code pad: step through it",
    task: "The change is wrong: 50 take away 20 and 5 should leave 25. Press Step, watch the names, find the line, and fix it.",
    code: `def change(paid, first, second):
    spent = first
    spent = second
    return paid - spent


left = change(50, 20, 5)
print("Change:", left)
`,
    checks: [
      { say: "change(50, 20, 5) gives 25.", call: "change", args: [50, 20, 5], want: 25 },
      { say: "change(10, 4, 6) gives 0.", call: "change", args: [10, 4, 6], want: 0 },
      { say: 'It prints "Change: 25".', prints: "^Change: 25$" },
    ],
    done: "You found it by watching a value go wrong on one line. No guessing was needed.",
  },

  reuse: {
    title: "Code pad: build on what you have",
    task: "Write the two functions the comments ask for, then press Check my work.",
    code: `import math


def area(width, height):
    return width * height


# 1. Write floor_cost(width, height, price). It gives back what it costs to
#    cover a floor when one square unit costs price. Call area to get the size.

# 2. Write side_of_square(size). It gives back the side of a square whose area
#    is size. math.sqrt can work that out.


print(area(5, 3))
`,
    checks: [
      { say: "floor_cost(5, 3, 2) gives back 30.", call: "floor_cost", args: [5, 3, 2], want: 30 },
      { say: "floor_cost(4, 4, 10) gives back 160.", call: "floor_cost", args: [4, 4, 10], want: 160 },
      { say: "floor_cost calls area instead of doing that sum again.", has: "^def floor_cost\\b(?:[^\\n]|\\n(?=[ \\t#\\n]))*?\\barea[ \\t]*\\(" },
      { say: "side_of_square(16) gives back 4.", call: "side_of_square", args: [16], want: 4 },
      { say: "side_of_square(81) gives back 9.", call: "side_of_square", args: [81], want: 9 },
    ],
    done: "One function used another, and a module did the hard sum. That is how bigger programs are built.",
  },

  // ---- Unit 8: lists and text
  lists: {
    title: "Code pad: a list of scores",
    task: "Do the three tasks in the comments, then press Check my work. Step shows the list after every line.",
    code: `scores = [7, 3, 8]
print(scores[0])
print(len(scores))

# 1. Add 9 to the end of the list.

# 2. Change the first score to 10.

# 3. Print the last score.
`,
    checks: [
      { say: "scores ends up as [10, 3, 8, 9].", name: "scores", want: [10, 3, 8, 9] },
      { say: "The last thing printed is the last score, 9.", prints: "(^|\\n)9\\n$" },
      { say: "The 9 you print is read from the list, not typed into print.", lacks: "print\\s*\\(\\s*[\"']?9\\b" },
      { say: "The first score is changed by its position. The list is not typed out again.", lacks: "\\[\\s*10\\s*," },
    ],
    done: "You made a list longer, changed an item in place, and read from the end.",
  },

  "list-loops": {
    title: "Code pad: total and biggest",
    task: "biggest has a bug, and total is not written yet. Fix one, write the other, without using sum or max.",
    code: `def biggest(numbers):
    best = 0
    for n in numbers:
        if n > best:
            best = n
    return best


def total(numbers):
    # Write this one. Start at 0 and add each number.
    return 0


print(biggest([3, 9, 2]))
print(total([3, 4, 5]))
`,
    checks: [
      { say: "biggest([3, 9, 2]) gives 9.", call: "biggest", args: [[3, 9, 2]], want: 9 },
      { say: "biggest([-5, -2, -9]) gives -2.", call: "biggest", args: [[-5, -2, -9]], want: -2 },
      { say: "total([3, 4, 5]) gives 12.", call: "total", args: [[3, 4, 5]], want: 12 },
      { say: "total([]) gives 0.", call: "total", args: [[]], want: 0 },
      { say: "It doesn't lean on sum or max.", lacks: "\\b(sum|max)\\(" },
    ],
    done: "Total and best-so-far are two of the four patterns. You will use them in every program from here on.",
  },

  text: {
    title: "Code pad: cleaning up text",
    task: "Make same ignore capitals and spaces around an answer, and write initials. Then press Check my work.",
    code: `def same(answer, expected):
    return answer == expected


def initials(name):
    # "ada lovelace" should give "AL"
    return ""


print(same(" paris ", "Paris"))
print(initials("ada lovelace"))
`,
    checks: [
      { say: 'same(" paris ", "Paris") gives True.', call: "same", args: [" paris ", "Paris"], want: true },
      { say: 'same("Paris", "London") gives False.', call: "same", args: ["Paris", "London"], want: false },
      { say: 'initials("ada lovelace") gives "AL".', call: "initials", args: ["ada lovelace"], want: "AL" },
      { say: 'initials("Katherine Coleman Johnson") gives "KCJ".', call: "initials", args: ["Katherine Coleman Johnson"], want: "KCJ" },
    ],
    done: "strip, lower, and split are the three methods you will reach for most.",
  },

  grids: {
    title: "Code pad: a board of squares",
    task: "Step to watch row and col. Then make count_in count a mark, and write show to print the board.",
    code: `grid = [
    ["X", "O", "X"],
    [".", "X", "O"],
    ["O", ".", "X"],
]

for row in range(3):
    for col in range(3):
        print(row, col, grid[row][col])


def count_in(grid, mark):
    # Count the squares that hold mark.
    return 0


def show(grid):
    # Print each row on its own line, like XOX
    pass


show(grid)
print(count_in(grid, "X"))
`,
    checks: [
      { say: 'count_in(grid, "X") gives 4.', call: "count_in", args: [[["X", "O", "X"], [".", "X", "O"], ["O", ".", "X"]], "X"], want: 4 },
      { say: 'count_in works on a board of another size.', call: "count_in", args: [[["O", "O"], ["O", "X"], ["O", "O"]], "O"], want: 5 },
      { say: "show prints the three rows as XOX, .XO, and O.X.", prints: "XOX\\n\\.XO\\nO\\.X\\n" },
      { say: "show builds each line from the grid, not from typed-out rows.", lacks: "[\"']XOX[\"']" },
    ],
    done: "Rows first, then columns. Every board game, picture, and spreadsheet is a grid like this one.",
  },

  // ---- The final project. The course ends with a program of the learner's own, shaped like this
  dicts: {
    title: "Code pad: counting letters",
    task: "count_letters stops with a KeyError. Fix it with .get, then write most_common.",
    stops: "KeyError",
    code: `def count_letters(word):
    counts = {}
    for letter in word:
        counts[letter] = counts[letter] + 1
    return counts


def most_common(counts):
    # Give back the key with the largest count.
    return ""


counts = count_letters("banana")
print(counts)
print(most_common(counts))
`,
    checks: [
      { say: 'count_letters("banana") gives {"b": 1, "a": 3, "n": 2}.', call: "count_letters", args: ["banana"], want: { b: 1, a: 3, n: 2 } },
      { say: 'count_letters("") gives an empty dictionary.', call: "count_letters", args: [""], want: {} },
      { say: 'most_common({"b": 1, "a": 3, "n": 2}) gives "a".', call: "most_common", args: [{ b: 1, a: 3, n: 2 }], want: "a" },
      { say: 'most_common({"x": 2, "y": 5}) gives "y".', call: "most_common", args: [{ x: 2, y: 5 }], want: "y" },
    ],
    done: "Counting with a dictionary and .get is a pattern you will reach for whenever a question starts with \"how many of each\".",
  },
  table: {
    title: "Code pad: reading a table",
    task: "warmest compares text, so it names the wrong day. Fix it, then write average.",
    code: `TABLE = """day,high,low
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
        if row["high"] > best["high"]:
            best = row
    return best["day"]


def average(rows, column):
    # Add up the column as numbers, then divide by how many rows there are.
    return 0


rows = read_table(TABLE)
print(warmest(rows))
print(average(rows, "high"))
`,
    checks: [
      { say: "warmest gives Wed for the week in TABLE.", prints: "^Wed\\n" },
      { say: "warmest gives Mon when Mon is 21, Tue is 19, and Thu is 9.", call: "warmest", args: [[{"day":"Mon","high":"21","low":"12"},{"day":"Tue","high":"19","low":"11"},{"day":"Thu","high":"9","low":"3"}]], want: "Mon" },
      { say: 'average of "high" for the week is 18.0.', prints: "\\n18\\.0\\n$" },
      { say: 'average of "low" for Mon, Tue, and Thu is 8.666666666666666.', call: "average", args: [[{"day":"Mon","high":"21","low":"12"},{"day":"Tue","high":"19","low":"11"},{"day":"Thu","high":"9","low":"3"}], "low"], want: 8.666666666666666 },
    ],
    done: "Text to rows, rows to answers. That is most of what a data program does.",
  },
  search: {
    title: "Code pad: halving search",
    task: "find looks at every item. Rewrite it to halve the list each time, and keep the count of looks honest.",
    code: `looks = 0


def find(items, target):
    # Gives the position of target in a sorted list, or -1.
    global looks  # lets this function change the counter made outside it
    looks = 0
    for i in range(len(items)):
        looks += 1
        if items[i] == target:
            return i
    return -1


numbers = list(range(0, 2000, 2))
print(find(numbers, 1998), looks)
print(find(numbers, 7), looks)
`,
    checks: [
      { say: "find([1, 3, 5, 7, 9], 7) gives 3.", call: "find", args: [[1, 3, 5, 7, 9], 7], want: 3 },
      { say: "find([1, 3, 5, 7, 9], 9) gives 4.", call: "find", args: [[1, 3, 5, 7, 9], 9], want: 4 },
      { say: "find([1, 3, 5, 7, 9], 4) gives -1.", call: "find", args: [[1, 3, 5, 7, 9], 4], want: -1 },
      { say: "find([], 4) gives -1.", call: "find", args: [[], 4], want: -1 },
      { say: "It finds 1998 among 1,000 numbers in 10 looks or fewer.", prints: "^999 ([1-9]|10)\\n" },
      { say: "It still counts its looks.", has: "looks\\s*(\\+=\\s*1\\b|=\\s*looks\\s*\\+\\s*1\\b|=\\s*1\\s*\\+\\s*looks\\b)" },
    ],
    done: "A thousand items in ten looks, a million in twenty. That only works because the list is sorted.",
  },
  sort: {
    title: "Code pad: sorting by hand",
    task: "Finish in_order so it gives back a sorted copy, by finding the smallest item again and again.",
    code: `def smallest_at(items):
    # The position of the smallest item.
    best = 0
    for i in range(len(items)):
        if items[i] < items[best]:
            best = i
    return best


def in_order(items):
    left = list(items)   # a copy, so the list you were given stays as it was
    result = []
    # While anything is left: find the smallest, pop it out of left, append it to result.
    return result


scores = [31, 8, 19, 8, 2]
print(in_order(scores))
print(scores)
`,
    checks: [
      { say: "in_order([31, 8, 19, 8, 2]) gives [2, 8, 8, 19, 31].", call: "in_order", args: [[31, 8, 19, 8, 2]], want: [2, 8, 8, 19, 31] },
      { say: 'in_order(["pear", "fig", "apple"]) gives ["apple", "fig", "pear"].', call: "in_order", args: [["pear", "fig", "apple"]], want: ["apple", "fig", "pear"] },
      { say: "in_order([]) gives [].", call: "in_order", args: [[]], want: [] },
      { say: "The list it was given is left alone.", prints: "\\n\\[31, 8, 19, 8, 2\\]\\n$" },
      { say: "It doesn't lean on sorted, .sort, or min.", lacks: "\\b(sorted|min)\\(|\\.sort\\(" },
    ],
    done: "That is selection sort. Python's own sorted does the same job far faster, and now you know what it is doing for you.",
  },

  errors: {
    title: "Code pad: catching what goes wrong",
    task: "Run it and read the error. Then make to_number and share handle bad input instead of stopping.",
    stops: "ValueError",
    code: `def to_number(text):
    # Give back the whole number in text, or None when it isn't one.
    return int(text)


def share(candies, children):
    # How many candies each child gets, or 0 when there are no children.
    return candies // children


print(to_number("12"))
print(to_number("twelve"))
print(share(12, 0))
`,
    checks: [
      { say: 'to_number("12") gives 12.', call: "to_number", args: ["12"], want: 12 },
      { say: 'to_number("twelve") gives None.', call: "to_number", args: ["twelve"], want: null },
      { say: 'to_number("") gives None.', call: "to_number", args: [""], want: null },
      { say: "share(12, 5) gives 2.", call: "share", args: [12, 5], want: 2 },
      { say: "share(12, 0) gives 0.", call: "share", args: [12, 0], want: 0 },
      { say: "It names the error it catches, such as except ValueError.", has: "except\\b\\s*\\(?\\s*[A-Za-z_]" },
      { say: "The program runs to its end without an error." },
    ],
    done: "The program now finishes whatever it is given. Catch the error you expect, by name, and let surprises still stop the program.",
  },
  tests: {
    title: "Code pad: tests find the bug",
    task: "One test passes, but is_leap is wrong. Write tests for 1900, 2000, and 2023, watch one fail, then fix is_leap.",
    code: `def is_leap(year):
    # Leap years divide by 4. Century years (1900, 2000) are leap only when they divide by 400.
    return year % 4 == 0


def test_ordinary_leap_year():
    assert is_leap(2024)


# Write three more tests here: 1900 is not a leap year, 2000 is, and 2023 is not.


print(is_leap(2024))
`,
    checks: [
      { say: "There are at least four tests, and each one has an assert.", has: "(^def test_\\w+\\s*\\([^\\n]*\\n(?:[ \\t][^\\n]*\\n|\\n)*?[ \\t]+assert\\b[\\s\\S]*){4}" },
      { say: "is_leap(1900) gives False.", call: "is_leap", args: [1900], want: false },
      { say: "is_leap(2000) gives True.", call: "is_leap", args: [2000], want: true },
      { say: "is_leap(2023) gives False.", call: "is_leap", args: [2023], want: false },
      { say: "is_leap(2024) gives True.", call: "is_leap", args: [2024], want: true },
      { say: "Every test passes.", tests: true },
    ],
    done: "A test caught a bug that one passing test hid. From now on the tests stand guard every time you change the function.",
  },
  debug: {
    title: "Code pad: hunt three bugs",
    task: "No error, but two wrong answers and three bugs. Step through with a short sentence, find each one, and fix it.",
    code: `def longest_word(sentence):
    longest = ""
    for word in sentence.split():
        if word > longest:
            longest = word
    return longest


def count_long(sentence, size):
    # How many words have at least size letters.
    count = 0
    for word in sentence.split():
        if len(word) > size:
            count = 1
    return count


print(longest_word("a zoo of elephants"))
print(count_long("a zoo of elephants", 2))
`,
    checks: [
      { say: 'longest_word("a zoo of elephants") gives "elephants".', call: "longest_word", args: ["a zoo of elephants"], want: "elephants" },
      { say: 'longest_word("we go") gives "we", the first of the longest.', call: "longest_word", args: ["we go"], want: "we" },
      { say: 'count_long("a zoo of elephants", 2) gives 3.', call: "count_long", args: ["a zoo of elephants", 2], want: 3 },
      { say: 'count_long("a zoo of elephants", 10) gives 0.', call: "count_long", args: ["a zoo of elephants", 10], want: 0 },
    ],
    done: "Three bugs in two functions, found by watching the values instead of guessing. That is the whole method.",
  },

  turtle: {
    title: "Code pad: first drawing",
    task: "Two sides of a square are drawn. Finish it with a loop, then give it a color and fill it in.",
    code: `import turtle

pen = turtle.Turtle()
pen.pensize(3)

pen.forward(120)
pen.left(90)
pen.forward(120)
pen.left(90)

# Your lines go above this one. On a computer it keeps the window open.
turtle.done()
`,
    checks: [
      { say: "The square has four sides.", drawn: { lines: 4, most: 4 } },
      { say: "The pen ends where it began.", drawn: { closed: true } },
      { say: "It uses a loop.", has: "^[ \\t]*(for \\w+ in |while )" },
      { say: "The square is filled in.", drawn: { fills: 1 } },
    ],
    done: "Forward, turn, repeat. Every shape with straight sides is that one idea with different numbers.",
  },
  shapes: {
    title: "Code pad: one function, every shape",
    task: "turn_for is wrong for anything but a square. Fix it, then use polygon to draw a triangle, a square, and a hexagon in three colors.",
    code: `import turtle

pen = turtle.Turtle()
pen.pensize(2)


def turn_for(sides):
    # How far to turn at each corner so the shape closes.
    return 90


def polygon(sides, size):
    for side in range(sides):
        pen.forward(size)
        pen.left(turn_for(sides))


pen.color("crimson")
polygon(3, 80)

# Your lines go above this one. On a computer it keeps the window open.
turtle.done()
`,
    checks: [
      { say: "turn_for(3) gives 120.", call: "turn_for", args: [3], want: 120 },
      { say: "turn_for(4) gives 90.", call: "turn_for", args: [4], want: 90 },
      { say: "turn_for(6) gives 60.", call: "turn_for", args: [6], want: 60 },
      { say: "A triangle, a square, and a hexagon make 13 lines.", drawn: { lines: 13, most: 13 } },
      { say: "Each shape closes: the pen ends where it began.", drawn: { closed: true } },
      { say: "Three pen colors are used.", drawn: { colors: 3 } },
    ],
    done: "One function with two inputs now draws any regular shape. The turns always add up to one full turn, 360.",
  },
  bounce: {
    title: "Code pad: keep the ball in the box",
    task: "The ball flies off the board. Finish bounce so it turns round at the walls, then make it bounce off the floor and ceiling too.",
    code: `import turtle

EDGE = 180   # the walls are at -180 and 180

screen = turtle.Screen()
screen.tracer(0)

ball = turtle.Turtle()
ball.shape("circle")
ball.color("tomato")
ball.penup()

move = {"dx": 5, "dy": 3}


def bounce(position, step):
    # Give back the step to use next: turned round if the ball is past a wall, the same if not.
    return step


def frame():
    ball.goto(ball.xcor() + move["dx"], ball.ycor() + move["dy"])
    move["dx"] = bounce(ball.xcor(), move["dx"])
    screen.update()
    screen.ontimer(frame, 20)


frame()
screen.mainloop()
`,
    checks: [
      { say: "bounce(0, 5) gives 5: in the middle, nothing changes.", call: "bounce", args: [0, 5], want: 5 },
      { say: "bounce(185, 5) gives -5: past the right wall, it turns back.", call: "bounce", args: [185, 5], want: -5 },
      { say: "bounce(-185, -5) gives 5: past the left wall, it turns back.", call: "bounce", args: [-185, -5], want: 5 },
      { say: "bounce(185, -5) gives -5: already heading back, it is left alone.", call: "bounce", args: [185, -5], want: -5 },
      { say: "The floor and ceiling bounce too.", walls: 200 },
    ],
    done: "Move, check, draw, wait, repeat. That loop is inside every game you have played.",
  },
  collect: {
    title: "Code pad: collect the stars",
    task: "The arrow keys move the player left and right only, and touching a star does nothing. Add up and down, then finish touching.",
    code: `import random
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
    # True when the two points are less than 20 apart.
    return False


def go_left():
    player.setx(player.xcor() - 20)


def go_right():
    player.setx(player.xcor() + 20)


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
screen.listen()
frame()
screen.mainloop()
`,
    checks: [
      { say: "touching(0, 0, 10, 10) gives True.", call: "touching", args: [0, 0, 10, 10], want: true },
      { say: "touching(0, 0, 30, 0) gives False.", call: "touching", args: [0, 0, 30, 0], want: false },
      { say: "touching(100, 60, 100, 60) gives True.", call: "touching", args: [100, 60, 100, 60], want: true },
      { say: "touching(0, 0, 15, 15) gives False: that is more than 20 away.", call: "touching", args: [0, 0, 15, 15], want: false },
      { say: "Pressing Up moves the player up.", press: "Up", rise: 1 },
      { say: "Pressing Down moves the player down.", press: "Down", rise: -1 },
    ],
    done: "Keys, movement, touching, score. You have every piece of the catching game, and of your own.",
  },

  "ai-check": {
    title: "Code pad: check the assistant's work",
    task: "An AI assistant wrote median and said it works. Its one test passes. Write tests that find what is wrong, then fix it.",
    code: `def median(numbers):
    """Return the middle value of a list of numbers."""
    middle = len(numbers) // 2
    return numbers[middle]


def test_three_numbers():
    assert median([1, 2, 3]) == 2


# Your tests go here. Try a list that is out of order, and a list with an even number of items.


scores = [3, 1, 2]
print(median(scores))
print(scores)
`,
    checks: [
      { say: "median([3, 1, 2]) gives 2: the middle by size, not by position.", call: "median", args: [[3, 1, 2]], want: 2 },
      { say: "median([1, 2, 3, 4]) gives 2.5: halfway between the middle two.", call: "median", args: [[1, 2, 3, 4]], want: 2.5 },
      { say: "median([5]) gives 5.", call: "median", args: [[5]], want: 5 },
      { say: "The list it was given is left in the order it came in.", prints: "^\\[3, 1, 2\\]$" },
      { say: "There are at least three tests.", has: "(^def test_\\w+\\s*\\([\\s\\S]*){3}" },
      { say: "Every test passes.", tests: true },
    ],
    done: "The code looked right, came with a confident note, and was wrong in two ways. Your tests found both. That is how to use an assistant.",
  },

  steps: {
    title: "Code pad: fewer looks",
    task: "has_repeat compares every item with every other. Rewrite it to walk the list once, remembering what it has seen in a dictionary.",
    code: `looks = 0


def has_repeat(items):
    # True when any value appears more than once.
    global looks  # lets this function change the counter made outside it
    looks = 0
    for i in range(len(items)):
        for j in range(len(items)):
            looks += 1
            if i != j and items[i] == items[j]:
                return True
    return False


numbers = list(range(150))
print(has_repeat(numbers), looks)
print(has_repeat([4, 7, 4]), looks)
`,
    checks: [
      { say: "has_repeat([4, 7, 4]) gives True.", call: "has_repeat", args: [[4, 7, 4]], want: true },
      { say: "has_repeat([1, 2, 3]) gives False.", call: "has_repeat", args: [[1, 2, 3]], want: false },
      { say: 'has_repeat(["a", "b", "a"]) gives True.', call: "has_repeat", args: [["a", "b", "a"]], want: true },
      { say: "has_repeat([]) gives False.", call: "has_repeat", args: [[]], want: false },
      { say: "150 different numbers take 150 looks or fewer.", prints: "^False (\\d{1,2}|1[0-4]\\d|150)\\n" },
      { say: "It still counts its looks.", has: "looks (\\+=|= *looks *\\+) *1\\b" },
      { say: "It remembers what it has seen in a dictionary, not a list.", has: "= *(\\{ *\\}|dict\\(\\))" },
    ],
    done: "From 22,500 looks to 150. For a million items that is the difference between hours and a blink.",
  },

  // ---- Unit 14: objects and files
  "class-first": {
    title: "Code pad: a first class",
    task: "Write __init__ so a book keeps its title and its pages. Then make a third book of your own and print its title.",
    stops: "TypeError",
    code: `class Book:
    # Write __init__ here. A book keeps its title and its pages.
    pass


first = Book("Holes", 233)
second = Book("Hatchet", 186)
print(first.title)
print(first.pages + second.pages)
# Make a third book of your own here and print its title.
`,
    checks: [
      { say: "It prints Holes, then 419.", prints: "^Holes\\n419\\n" },
      { say: "__init__ stores the title on the object.", has: "self\\.title\\b[^=\\n]*=" },
      { say: "__init__ stores the pages on the object.", has: "self\\.pages\\b[^=\\n]*=" },
      { say: "There are three books.", has: "(\\bBook\\([\\s\\S]*){3}" },
      { say: "A third book's title is printed.", prints: "^Holes\\n419\\n(?!<).+" },
    ],
    done: "One class, three books. Each object carries its own title and pages.",
  },
  "class-methods": {
    title: "Code pad: methods",
    task: "Write add, take, and __str__ for the coin jar. take must refuse to take more coins than the jar holds.",
    code: `class Jar:
    def __init__(self, owner):
        self.owner = owner
        self.coins = 0

    def add(self, count):
        # Put count coins in the jar.
        pass

    def take(self, count):
        # Take count coins out, but only if the jar holds that many.
        # Give back True if the coins came out, and False if they did not.
        pass

    # Write __str__ here, so that print(jar) shows:  Ana's jar: 7 coins


def after(owner, adds, takes):
    # The checks use this. Leave it as it is.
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
    checks: [
      { say: "It prints True, False, then Ana's jar: 7 coins.", out: "True\nFalse\nAna's jar: 7 coins" },
      { say: "Bo adds 3 and 3 and takes 1: Bo's jar: 5 coins.", call: "after", args: ["Bo", [3, 3], [1]], want: "Bo's jar: 5 coins" },
      { say: "Cy adds 2 and tries to take 5: Cy's jar: 2 coins.", call: "after", args: ["Cy", [2], [5]], want: "Cy's jar: 2 coins" },
      { say: "Taking every coin is allowed: Di's jar: 0 coins.", call: "after", args: ["Di", [4], [4]], want: "Di's jar: 0 coins" },
      { say: "__str__ gives the text back with return.", has: "def __str__\\(self\\):[^\\n]*\\n(?:(?![ \\t]*def |\\S)[^\\n]*\\n)*?[ \\t]+return\\b" },
    ],
    done: "The jar looks after its own coins. Nothing outside it can take more than it holds.",
  },
  "class-many": {
    title: "Code pad: many objects",
    task: "Finish make_runners, fastest, and names_in_order. A lower time is a better time.",
    code: `class Runner:
    def __init__(self, name, seconds):
        self.name = name
        self.seconds = seconds

    def __str__(self):
        return f"{self.name}: {self.seconds} s"


def make_runners(rows):
    # Give back a list with one Runner for each row. A row looks like ["Ana", 62].
    runners = []
    return runners


def fastest(runners):
    # Give back the Runner with the lowest time.
    return runners[0]


def names_in_order(runners):
    # Give back the names, from the fastest runner to the slowest.
    names = []
    return names


def check(rows):
    # The checks use this. Leave it as it is.
    runners = make_runners(rows)
    return [len(runners), fastest(runners).name, names_in_order(runners)]


race = [["Ana", 62], ["Bo", 58], ["Cy", 71], ["Di", 60]]
runners = make_runners(race)
print(len(runners))
print(fastest(runners))
print(names_in_order(runners))
`,
    stops: "IndexError",
    checks: [
      { say: "The race prints 4, then Bo: 58 s, then the names from fastest to slowest.", out: "4\nBo: 58 s\n['Bo', 'Di', 'Ana', 'Cy']" },
      { say: "Another race: Lu 45, Mo 44, Ny 50 gives Mo first.", call: "check", args: [[["Lu", 45], ["Mo", 44], ["Ny", 50]]], want: [3, "Mo", ["Mo", "Lu", "Ny"]] },
      { say: "A race of one runner works.", call: "check", args: [[["Zed", 90]]], want: [1, "Zed", ["Zed"]] },
      { say: "make_runners makes Runner objects.", has: "\\bRunner\\( *[*A-Za-z_][^\\n]*\\)" },
    ],
    done: "Rows went in, objects came out, and every question after that was asked of the objects.",
  },
  "class-kinds": {
    title: "Code pad: a kind of a kind",
    task: "A child's ticket costs half. A group ticket costs the price for each person. Finish the two child classes.",
    code: `class Ticket:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def cost(self):
        return self.price

    def __str__(self):
        return f"{self.name}: {self.cost()}"


class ChildTicket(Ticket):
    # Replace cost here, so a child's ticket costs half the price.
    pass


class GroupTicket(Ticket):
    # Write __init__(self, name, price, people) here. Call super().__init__ and keep people.
    # Then replace cost, so the group pays the price for each person.
    pass


def bill(price, people):
    # The checks use this. Leave it as it is.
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
    stops: "TypeError",
    checks: [
      { say: "It prints Adult: 12, Child: 6.0, 18.0, True, then Class 6B: 240.", out: "Adult: 12\nChild: 6.0\n18.0\nTrue\nClass 6B: 240" },
      { say: "At a price of 10 with a group of 4, the bill is 55.", call: "bill", args: [10, 4], want: 55 },
      { say: "At a price of 8 with a group of 1, the bill is 20.", call: "bill", args: [8, 1], want: 20 },
      { say: "GroupTicket lets Ticket store the name and price, with super().", has: "super\\(\\)\\.__init__\\( *\\w+, *\\w+ *\\)" },
      { say: "Neither child class writes __str__ again.", lacks: "def __str__[\\s\\S]*def __str__" },
    ],
    done: "Both kinds of ticket print themselves with a method they never wrote. They got it from Ticket.",
  },
  "file-first": {
    title: "Code pad: writing a file",
    task: "Fix the program so chores.txt ends with four chores, one on each line. Print the file, and write the number of chores to count.txt.",
    code: `chores = ["feed the cat", "water the plants", "take out the bins"]

# Each chore should be on a line of its own. These run together.
with open("chores.txt", "w") as f:
    for chore in chores:
        f.write(chore)

# This should add one more chore to the end. It wipes the file instead.
with open("chores.txt", "w") as f:
    f.write("sweep the hall\\n")

# Read chores.txt back and print its text here.

# Write the number of chores, 4, to count.txt here. A text file holds only text.
`,
    checks: [
      { say: "chores.txt holds four chores, one on each line.", file: "chores.txt", holds: "feed the cat\nwater the plants\ntake out the bins\nsweep the hall" },
      { say: "The program prints the file's text.", out: "feed the cat\nwater the plants\ntake out the bins\nsweep the hall" },
      { say: "count.txt holds 4.", file: "count.txt", holds: "4" },
      { say: "Run twice, chores.txt still holds four chores.", runs: 2, file: "chores.txt", holds: "feed the cat\nwater the plants\ntake out the bins\nsweep the hall" },
      { say: "The fourth chore is added with \"a\".", has: "open\\( *[\"']chores\\.txt[\"'], *(mode *= *)?[\"']a[\"']" },
    ],
    done: "\"w\" started the list again on every run, and \"a\" added to it. Both letters did their job.",
  },
  "file-lines": {
    title: "Code pad: a file, line by line",
    task: "Finish load, which reads scores.txt into a list of dictionaries, and save_totals, which writes each person's total to totals.txt.",
    files: { "scores.txt": "Ana,9\nBo,7\nCy,10\nAna,6\nBo,8\n" },
    code: `def load(name):
    # Give back a list with one dictionary for each line of the file,
    # such as {"name": "Ana", "points": 9}. The points are a number.
    # If the file isn't there, give back an empty list.
    rows = []
    return rows


def save_totals(rows, name):
    # Add up each person's points. Then write one line for each person to the file,
    # such as Ana,15 with the names in order from A to Z.
    totals = {}
    with open(name, "w") as f:
        pass


rows = load("scores.txt")
print(len(rows))
save_totals(rows, "totals.txt")
print(load("missing.txt"))
`,
    checks: [
      { say: "It prints 5, for five rows, and then [].", out: "5\n[]" },
      { say: "load gives dictionaries with the points as numbers.", call: "load", args: ["scores.txt"], want: [{ name: "Ana", points: 9 }, { name: "Bo", points: 7 }, { name: "Cy", points: 10 }, { name: "Ana", points: 6 }, { name: "Bo", points: 8 }] },
      { say: "load gives [] for a file that isn't there.", call: "load", args: ["nothing-here.txt"], want: [] },
      { say: "totals.txt holds Ana,15 then Bo,15 then Cy,10.", file: "totals.txt", holds: "Ana,15\nBo,15\nCy,10" },
      { say: "With other scores in the file, the totals follow them.", files: { "scores.txt": "Zed,4\nMo,1\nZed,5\n" }, file: "totals.txt", holds: "Mo,1\nZed,9" },
      { say: "Only the missing file is caught, by name.", has: "except FileNotFoundError" },
    ],
    done: "One function knows what the file looks like. Everything after it works with names and numbers.",
  },
  "file-remember": {
    title: "Code pad: a program that remembers",
    task: "Finish to_dict, load, and save, so each run finds the visits saved by the runs before it.",
    code: `import json


class Visit:
    def __init__(self, number, note):
        self.number = number
        self.note = note

    def to_dict(self):
        # Give back this visit as a dictionary with the keys "number" and "note".
        return {}


def load(name):
    # Give back the list of Visit objects saved in the file.
    # If there is no file yet, give back an empty list.
    return []


def save(visits, name):
    # Write the visits to the file as JSON: a list of dictionaries.
    pass


visits = load("visits.json")
visits.append(Visit(len(visits) + 1, "hello again"))
save(visits, "visits.json")
print("Visits so far:", len(visits))
print("Last visit:", visits[-1].number, visits[-1].note)
`,
    checks: [
      { say: "The first run prints Visits so far: 1.", out: "Visits so far: 1\nLast visit: 1 hello again" },
      { say: "The first run leaves visit number 1 in visits.json.", file: "visits.json", matches: "\"number\": ?1\\b" },
      { say: "The second run prints Visits so far: 2.", runs: 2, out: "Visits so far: 2\nLast visit: 2 hello again" },
      { say: "After three runs, visits.json holds visit number 3.", runs: 3, file: "visits.json", matches: "\"number\": ?3\\b" },
      { say: "Starting from a file with two saved visits, it prints Visits so far: 3.", files: { "visits.json": "[{\"number\": 1, \"note\": \"first\"}, {\"number\": 2, \"note\": \"second\"}]" }, prints: "^Visits so far: 3$" },
    ],
    done: "Load, change, save. The program now picks up where its last run stopped.",
  },
  // ---- Unit 13: functions that call themselves
  recurse: {
    title: "Code pad: a function that calls itself",
    task: "countdown calls itself. Step through it, then write total the same way: the first item plus the total of the rest. No loop.",
    code: `def countdown(n):
    if n == 0:
        print("Lift off")
        return
    print(n)
    countdown(n - 1)


def total(items):
    # The sum of a list, with no loop:
    # an empty list adds up to 0. Any other list is its first item plus the total of the rest.
    return 0


countdown(3)
print(total([4, 7, 2]))
`,
    checks: [
      { say: "total([4, 7, 2]) gives 13.", call: "total", args: [[4, 7, 2]], want: 13 },
      { say: "total([]) gives 0.", call: "total", args: [[]], want: 0 },
      { say: "total([9]) gives 9.", call: "total", args: [[9]], want: 9 },
      { say: "total([1, 2, 3, 4, 5, 6]) gives 21.", call: "total", args: [[1, 2, 3, 4, 5, 6]], want: 21 },
      { say: "total calls total.", has: "def total\\(items\\):[\\s\\S]*\\n[ \\t]+[^#\\n]*total\\(" },
      { say: "It has no loop and doesn't use sum.", lacks: "^[ \\t]*(for|while) |sum\\(" },
    ],
    done: "total never adds up a whole list. Each call does one small thing and trusts a smaller call with the rest.",
  },
  branches: {
    title: "Code pad: a tree that draws itself",
    task: "tree draws a trunk, then calls itself for a smaller tree on the left. Add the missing call so every branch splits in two.",
    code: `import turtle

pen = turtle.Turtle()
pen.speed(0)
pen.left(90)
pen.penup()
pen.goto(0, -150)
pen.pendown()
calls = 0


def tree(size, depth):
    global calls  # lets this function change the counter made outside it
    calls += 1
    if depth == 0:
        return
    pen.forward(size)
    pen.left(25)
    tree(size * 0.7, depth - 1)
    pen.right(50)
    # The right-hand branch belongs here.
    pen.left(25)
    pen.backward(size)


tree(80, 5)
print(calls)
`,
    checks: [
      { say: "A tree 5 deep takes 63 calls.", out: "63" },
      { say: "It draws every branch.", drawn: { lines: 62 } },
      { say: "The pen ends where it began.", drawn: { closed: true } },
      { say: "It still counts its calls.", has: "calls (\\+=|= *calls *\\+) *1\\b" },
      { say: "Both smaller trees are smaller than the one they grow from.", lacks: "^[ \\t]+tree\\( *size *," },
    ],
    done: "One short function drew 31 branches. Each call drew a single line and left the rest to two smaller calls.",
  },

  chart: {
    title: "Code pad: a chart from a table",
    task: "Run it. The bars are only a few steps tall. Finish biggest and bar_height, label the bars, then press Check my work.",
    code: `import turtle

table = """club,members
Chess,12
Art,20
Robots,8
Garden,16"""

rows = []
for line in table.split("\\n")[1:]:
    name, members = line.split(",")
    rows.append({"name": name, "members": int(members)})


def biggest(rows):
    # 1. Give the largest "members" in the rows.
    return 0


def bar_height(value, most):
    # 2. The largest value gets a bar 300 steps tall. The others follow it.
    return value


pen = turtle.Turtle()
pen.hideturtle()
pen.color("navy", "gold")


def bar(x, height):
    pen.penup()
    pen.goto(x, -150)
    pen.pendown()
    pen.begin_fill()
    pen.goto(x + 50, -150)
    pen.goto(x + 50, -150 + height)
    pen.goto(x, -150 + height)
    pen.goto(x, -150)
    pen.end_fill()


most = biggest(rows)
x = -180
for row in rows:
    bar(x, bar_height(row["members"], most))
    # 3. Write the club's name under its bar with pen.goto and pen.write.
    x = x + 95
`,
    checks: [
      { say: "biggest gives the largest number of members.", call: "biggest", args: [[{ name: "a", members: 3 }, { name: "b", members: 30 }, { name: "c", members: 7 }]], want: 30 },
      { say: "The largest value gets a bar 300 tall.", call: "bar_height", args: [50, 50], want: 300 },
      { say: "A value half the largest gets a bar half as tall.", call: "bar_height", args: [10, 20], want: 150 },
      { say: "Four bars stand side by side, each as tall as its number calls for.", chart: { rows: "rows", value: "members", tall: 300 } },
      { say: "Each club's name is written under its own bar.", chart: { rows: "rows", value: "members", label: "name", base: -150 } },
    ],
    done: "A table became a picture: one scale for every bar, and all of them standing on the same line.",
  },

  short: {
    title: "Code pad: tuples and comprehensions",
    task: "Press Run and read what the first lines print. Then write the three functions and press Check my work.",
    code: `scores = [("Ana", 7), ("Bo", 12), ("Cy", 9)]
name, score = scores[0]
print(name, score)
print([s * 2 for n, s in scores])


# 1. Give a list of just the names. Use one comprehension.
def names(pairs):
    return []


# 2. Give the names whose score is at least \`least\`. Use one comprehension with an if.
def passing(pairs, least):
    return []


# 3. Give the smallest and the largest number together, as a tuple.
def low_high(numbers):
    return (0, 0)
`,
    checks: [
      { say: "names gives every name, in order.", call: "names", args: [[{ tuple: ["Dee", 1] }, { tuple: ["Eli", 2] }]], want: ["Dee", "Eli"] },
      { say: "passing with least 9 keeps a score of exactly 9.", call: "passing", args: [[{ tuple: ["Ana", 7] }, { tuple: ["Bo", 12] }, { tuple: ["Cy", 9] }], 9], want: ["Bo", "Cy"] },
      { say: "passing gives an empty list when nobody has enough.", call: "passing", args: [[{ tuple: ["Ana", 7] }], 20], want: [] },
      { say: "low_high([4, 9, 2]) gives (2, 9).", call: "low_high", args: [[4, 9, 2]], want: { tuple: [2, 9] } },
      { say: "low_high works with numbers below zero too.", call: "low_high", args: [[-3, -8]], want: { tuple: [-8, -3] } },
      { say: "names is written with a comprehension.", has: "^def names\\b(?:[^\\n]*\\n(?=[ \\t#\\n]))*?[^\\n#]*\\[(?:[^\\[\\]]|\\[(?:[^\\[\\]]|\\[[^\\[\\]]*\\])*\\])*?\\bfor\\b" },
      { say: "passing uses an if inside its comprehension.", has: "^def passing\\b(?:[^\\n]*\\n(?=[ \\t#\\n]))*?[^\\n#]*\\[(?:[^\\[\\]]|\\[(?:[^\\[\\]]|\\[[^\\[\\]]*\\])*\\])*?\\bfor\\b(?:[^\\[\\]]|\\[(?:[^\\[\\]]|\\[[^\\[\\]]*\\])*\\])*?\\bif\\b" },
    ],
    done: "You can now read the short forms you will meet in other people's code.",
  },

  // ---- Problem sets at the end of the Python units. Each has three problems in one program, and a check for each
  unit5: {
    title: "Code pad: Unit 5 problems",
    task: "Three problems from this unit. Write each one under its comment, run it, then press Check my work.",
    inputs: ["7"],
    code: `# Problem 1. With a loop, print 5, 4, 3, 2, 1, each on its own line. Then print Go!


# Problem 2. Add up every number from 1 to 100 that divides by 3 or by 5.
#            A number that divides by both is added once. Keep the sum in total.
total = 0


# Problem 3. Print even or odd for the number typed.
number = int(input("A number? "))
`,
    checks: [
      { say: "Problem 1: it counts down from 5 to 1, then prints Go!", prints: "(?<!^6 *\\n)^5\\n4\\n3\\n2\\n1\\nGo!$" },
      { say: "Problem 1: the numbers are printed from inside a loop, not typed one by one.", has: "(?:^[ \\t]+|^(?:for|while)\\b[^\\n#]*:[ \\t]*)print\\(\\s*[A-Za-z_]" },
      { say: "Problem 2: total holds the right sum.", name: "total", want: 2418 },
      { say: "Problem 3: with 7 typed it prints odd, and not even.", inputs: ["7"], prints: "(?<![\\s\\S])(?![\\s\\S]*\\b[Ee]ven\\b)[\\s\\S]*\\b[Oo]dd\\b" },
      { say: "Problem 3: with 10 typed it prints even, and not odd.", inputs: ["10"], prints: "(?<![\\s\\S])(?![\\s\\S]*\\b[Oo]dd\\b)[\\s\\S]*\\b[Ee]ven\\b" },
      { say: "Problem 3: with 0 typed it prints even, and not odd.", inputs: ["0"], prints: "(?<![\\s\\S])(?![\\s\\S]*\\b[Oo]dd\\b)[\\s\\S]*\\b[Ee]ven\\b" },
    ],
    done: "A countdown, a running total, and a choice: most first programs are made of these three.",
  },
  unit6: {
    title: "Code pad: Unit 6 problems",
    task: "Three functions to write. Each one should return its answer. Then press Check my work.",
    code: `# Problem 1. A bus fare: under 5 years rides free (0), under 18 pays 2, everyone else pays 4.
def fare(age):
    return 0


# Problem 2. The fare for three riders together. Use fare to work it out.
def total_fare(first, second, third):
    return 0


# Problem 3. Give True when n is even and False when it is odd.
def is_even(n):
    return False
`,
    checks: [
      { say: "fare(4) gives 0.", call: "fare", args: [4], want: 0 },
      { say: "fare(5) gives 2.", call: "fare", args: [5], want: 2 },
      { say: "fare(17) gives 2.", call: "fare", args: [17], want: 2 },
      { say: "fare(18) gives 4.", call: "fare", args: [18], want: 4 },
      { say: "total_fare(3, 10, 40) gives 6.", call: "total_fare", args: [3, 10, 40], want: 6 },
      { say: "total_fare(30, 30, 30) gives 12.", call: "total_fare", args: [30, 30, 30], want: 12 },
      { say: "total_fare uses fare, so the prices are written in one place.", has: "^def total_fare\\b(?:[^\\n]*\\n(?=[ \\t#\\n]))*?[^\\n#]*(?<![A-Za-z0-9_])fare(?=[ \\t]*[(,)\\]])" },
      { say: "is_even(8) gives True.", call: "is_even", args: [8], want: true },
      { say: "is_even(7) gives False.", call: "is_even", args: [7], want: false },
      { say: "is_even(0) gives True.", call: "is_even", args: [0], want: true },
    ],
    done: "Each function does one job and hands its answer back, so another function can build on it.",
  },
  unit8: {
    title: "Code pad: Unit 8 problems",
    task: "Three functions about lists and text. Write each one, then press Check my work.",
    code: `# Problem 1. The longest word in a list. With two of the same length, give the first.
#            For an empty list, give empty text.
def longest(words):
    return ""


# Problem 2. The first letter of every word, as capitals: "as soon as possible" gives "ASAP".
def acronym(phrase):
    return ""


# Problem 3. How many squares in the grid hold "x". A grid is a list of rows.
def count_x(grid):
    return 0
`,
    checks: [
      { say: 'longest(["a", "ccc", "bb"]) gives "ccc".', call: "longest", args: [["a", "ccc", "bb"]], want: "ccc" },
      { say: 'longest(["to", "be", "or"]) gives "to", the first of the equal ones.', call: "longest", args: [["to", "be", "or"]], want: "to" },
      { say: 'longest(["zoo", "apple", "by"]) gives "apple": length counts, not the alphabet.', call: "longest", args: [["zoo", "apple", "by"]], want: "apple" },
      { say: "longest([]) gives empty text.", call: "longest", args: [[]], want: "" },
      { say: 'acronym("as soon as possible") gives "ASAP".', call: "acronym", args: ["as soon as possible"], want: "ASAP" },
      { say: 'acronym("Light Emitting Diode") gives "LED".', call: "acronym", args: ["Light Emitting Diode"], want: "LED" },
      { say: 'acronym("") gives empty text.', call: "acronym", args: [""], want: "" },
      { say: "count_x finds all four in a grid of three rows.", call: "count_x", args: [[["x", "."], [".", "x"], ["x", "x"]]], want: 4 },
      { say: "count_x gives 0 when there are none.", call: "count_x", args: [[[".", "."]]], want: 0 },
    ],
    done: "You kept the best so far, built up text, and walked a grid with a loop inside a loop.",
  },
  unit9: {
    title: "Code pad: Unit 9 problems",
    task: "Three functions about looking things up and putting them in order. Write each one, then press Check my work.",
    code: `# Problem 1. Count each word in a text. Capitals don't matter.
#            "Tea tea cake" gives {"tea": 2, "cake": 1}
def count_words(text):
    return {}


# Problem 2. The table is text with one "name,score" line for each player.
#            Give the name with the highest score.
def top_player(table):
    return ""


# Problem 3. The three highest scores, biggest first. With fewer than three, give them all.
def top_three(scores):
    return []
`,
    checks: [
      { say: 'count_words("Tea tea cake") gives {"tea": 2, "cake": 1}.', call: "count_words", args: ["Tea tea cake"], want: { tea: 2, cake: 1 } },
      { say: 'count_words("") gives an empty dictionary.', call: "count_words", args: [""], want: {} },
      { say: "top_player finds the best of three.", call: "top_player", args: ["Ana,7\nBo,12\nCy,9"], want: "Bo" },
      { say: "top_player compares scores as numbers, so 10 beats 9.", call: "top_player", args: ["Dee,9\nEli,10"], want: "Eli" },
      { say: "top_three([3, 9, 1, 7, 5]) gives [9, 7, 5].", call: "top_three", args: [[3, 9, 1, 7, 5]], want: [9, 7, 5] },
      { say: "top_three([10, 9, 100]) gives [100, 10, 9].", call: "top_three", args: [[10, 9, 100]], want: [100, 10, 9] },
      { say: "top_three([2, 2]) gives [2, 2].", call: "top_three", args: [[2, 2]], want: [2, 2] },
    ],
    done: "A dictionary to count, a loop to find the best, and sorting to rank: the usual questions asked of data.",
  },
  unit10: {
    title: "Code pad: Unit 10 problems",
    task: "Handle two things that can go wrong, then fix a function and prove it with tests. Press Check my work.",
    code: `# Problem 1. a divided by b. When b is 0, give None instead of stopping with an error.
def share(a, b):
    return a / b


# Problem 2. Turn text into a whole number. When the text isn't one, give 0.
def to_number(text):
    return int(text)


# Problem 3. average is wrong in two ways: one answer is off, and an empty list stops it.
#            An empty list should give 0. Fix it, then write def test_average(): with asserts.
def average(numbers):
    total = 0
    for n in numbers[1:]:
        total = total + n
    return total / len(numbers)
`,
    checks: [
      { say: "share(12, 4) gives 3.", call: "share", args: [12, 4], want: 3 },
      { say: "share(5, 2) gives 2.5.", call: "share", args: [5, 2], want: { float: 2.5 } },
      { say: "share(5, 0) gives None.", call: "share", args: [5, 0], want: null },
      { say: 'to_number("12") gives 12.', call: "to_number", args: ["12"], want: 12 },
      { say: 'to_number("-3") gives -3.', call: "to_number", args: ["-3"], want: -3 },
      { say: 'to_number("twelve") gives 0.', call: "to_number", args: ["twelve"], want: 0 },
      { say: 'to_number("") gives 0.', call: "to_number", args: [""], want: 0 },
      { say: "average([2, 4, 9]) gives 5.", call: "average", args: [[2, 4, 9]], want: 5 },
      { say: "average([1, 2]) gives 1.5.", call: "average", args: [[1, 2]], want: { float: 1.5 } },
      { say: "average([]) gives 0.", call: "average", args: [[]], want: 0 },
      { say: "Your test_average function passes.", tests: true },
      { say: "One of your asserts tries the empty list.", has: "^[ \\t]+assert\\b[^\\n]*average\\(\\s*\\[\\s*\\]\\s*\\)" },
    ],
    done: "You decided what each function does when things go wrong, and wrote that down as a test.",
  },
  unit13: {
    title: "Code pad: Recursion problems",
    task: "Three functions. Two of them must call themselves. Write each one, then press Check my work.",
    code: `# Problem 1. base multiplied by itself n times, with no ** and no loop.
#            power(base, 0) is 1. Make power call itself.
def power(base, n):
    return 0


# Problem 2. The text backwards, with no loop and no [::-1]. Make backwards call itself.
def backwards(text):
    return ""


# Problem 3. How many times can n be halved (with //) before it reaches 1?
def halvings(n):
    return 0
`,
    checks: [
      { say: "power(2, 5) gives 32.", call: "power", args: [2, 5], want: 32 },
      { say: "power(7, 0) gives 1.", call: "power", args: [7, 0], want: 1 },
      { say: "power calls itself.", has: "^def power\\b[^\\n]*\\n(?:[ \\t][^\\n]*\\n|\\n)*?[ \\t][^\\n#]*(?<![A-Za-z_])power\\(" },
      { say: "power uses no **, no pow, and no loop.", lacks: "^def power\\b(?:[^\\n]*\\n(?=[ \\t#\\n]))*?(?:[^\\n#\"']|\"[^\"\\n]*\"|'[^'\\n]*')*(?:\\*\\*|\\bfor\\b|\\bwhile\\b|\\bpow *\\()" },
      { say: 'backwards("stop") gives "pots".', call: "backwards", args: ["stop"], want: "pots" },
      { say: 'backwards("") gives empty text.', call: "backwards", args: [""], want: "" },
      { say: "backwards calls itself.", has: "^def backwards\\b[^\\n]*\\n(?:[ \\t][^\\n]*\\n|\\n)*?[ \\t][^\\n#]*(?<![A-Za-z_])backwards\\(" },
      { say: "backwards uses no loop, no [::-1], and no reversed.", lacks: "^def backwards\\b(?:[^\\n]*\\n(?=[ \\t#\\n]))*?(?:[^\\n#\"']|\"[^\"\\n]*\"|'[^'\\n]*')*(?:\\bfor\\b|\\bwhile\\b|\\[ *: *: *-1 *\\]|\\breversed *\\()" },
      { say: "halvings(1) gives 0.", call: "halvings", args: [1], want: 0 },
      { say: "halvings(8) gives 3.", call: "halvings", args: [8], want: 3 },
      { say: "halvings(1000) gives 9.", call: "halvings", args: [1000], want: 9 },
    ],
    done: "Each call took a smaller piece, and one case stopped without calling again.",
  },
  unit14: {
    title: "Code pad: Objects and files problems",
    task: "A class, and a pair of functions that save names to a file and read them back. Then press Check my work.",
    code: `# Problem 1. A Jar holds marbles. A new jar holds 0. add(n) puts n more in.
#            take(n) removes n and gives True, or gives False and removes nothing
#            when the jar holds fewer than n. Keep the number in self.count.
class Jar:
    pass


# Problem 2. Write each name on its own line of names.txt, replacing what was there.
def save_names(names):
    pass


# Problem 3. Give the names in names.txt as a list. With no file yet, give an empty list.
def load_names():
    return None


# These two try your work. Leave them as they are.
def try_jar(first, second, wanted):
    jar = Jar()
    jar.add(first)
    jar.add(second)
    ok = jar.take(wanted)
    return [ok, jar.count, Jar().count]


def save_and_load(names):
    save_names(["old"])
    save_names(names)
    return load_names()
`,
    checks: [
      { say: "A jar with 5 and 3 marbles gives up 6, and holds 2. A new jar holds 0.", call: "try_jar", args: [5, 3, 6], want: [true, 2, 0] },
      { say: "A jar can be emptied exactly.", call: "try_jar", args: [2, 2, 4], want: [true, 0, 0] },
      { say: "Asked for more than it holds, the jar gives False and keeps them all.", call: "try_jar", args: [1, 2, 4], want: [false, 3, 0] },
      { say: 'Names saved are the names loaded, and "old" is gone.', call: "save_and_load", args: [["Ana", "Bo"]], want: ["Ana", "Bo"] },
      { say: "A name with a space in it stays one name.", call: "save_and_load", args: [["Ana Lee", "Bo"]], want: ["Ana Lee", "Bo"] },
      { say: "load_names reads a file that is already there.", files: { "names.txt": "Cy\nDee\n" }, call: "load_names", want: ["Cy", "Dee"] },
      { say: "With no file yet, load_names gives an empty list.", call: "load_names", want: [] },
    ],
    done: "The class looks after its own numbers, and the file keeps the names after the program ends.",
  },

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


if __name__ == "__main__":
    main()
`,
    checks: [
      { say: "The program runs without an error, up to where it first asks you to type.", asks: true },
      { say: "It has a main function.", has: "^def main\\s*\\(" },
      { say: "It has at least three functions besides main and the tests.", has: "(^def (?!main\\b|test_)\\w+\\s*\\([\\s\\S]*){3}" },
      { say: "It has at least three tests, and each one has an assert.", has: "(^def test_\\w+\\s*\\([^\\n]*\\n(?:[ \\t][^\\n]*\\n|\\n)*?[ \\t]+assert\\b[\\s\\S]*){3}" },
      { say: "No function is left empty.", lacks: "^def \\w+\\s*\\([^\\n]*\\n(\\s*#[^\\n]*\\n)*\\s+pass\\s*$" },
      { say: "Every test passes.", tests: true },
      { say: "The first line says what the program does.", lacks: "\\(say in one line what it does\\)" },
      { say: "That line is a name, a colon, and a few words on what it does.", has: "^# [^\\n:]{2,40}: [^\\n]{12,}" },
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


if __name__ == "__main__":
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
basket.shapesize(1, 3)  # stretch the square: 1 high, 3 wide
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
    # A line of text in triple quotes under a def says what the function is for. Python skips it.
    return max(low, min(high, x))


def caught(apple_x, apple_y, basket_x):
    """Is the apple touching the basket?"""
    # abs gives the size of a number without its sign: abs(-4) is 4. So this asks "how far apart?"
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


# Start the game when this file is the program being run.
if __name__ == "__main__":
    main()
`,
  },
};
