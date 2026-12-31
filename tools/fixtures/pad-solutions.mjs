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


def share(sweets, children):
    if children == 0:
        return 0
    return sweets // children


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
};
