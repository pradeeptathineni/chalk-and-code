// tools/fixtures/pad-solutions.mjs - One program per lesson exercise that passes every check, so tools/py.test.mjs can
// prove each exercise can be finished. These are not sent to learners.

export const SOLUTIONS = {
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
};
