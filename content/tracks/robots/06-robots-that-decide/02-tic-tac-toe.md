---
id: robots.decide.tic-tac-toe
title: "A tic-tac-toe player"
summary: "Store a board in a list and write rules that choose a sensible move."
level: 3
tags: [robots, python, lists, games]
track: robots
unit: decide
prerequisites: [robots.decide.if-and-else, robots.loops-that-dance.build-your-moves, coding.lists-and-text.lists, coding.functions-and-tools.inputs-and-outputs]
sims: [robot-yard]
sources:
  - { title: "Python tutorial, lists", url: "https://docs.python.org/3/tutorial/introduction.html#lists", license: "PSF-2.0", use: reference }
  - { title: "Python tutorial, control flow", url: "https://docs.python.org/3/tutorial/controlflow.html", license: "PSF-2.0", use: reference }
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 60
---

> **After this lesson you can:**
> - keep a game board in a list
> - find a winning or blocking move
> - explain your player's rules in order

## From earlier lessons

- From [If, elif and else](./01-if-and-else.md), unit 6: in one chain, only the first true branch runs.
- From [Build your own moves](../03-loops-that-dance/02-build-your-moves.md), unit 3: def teaches the word; calling it does the work.
- From [Lists: many values, one name](../../coding/08-lists-and-text/01-lists.md), unit 8 of Coding: the first item in a list is at position 0.
- From [Inputs and outputs](../../coding/06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6 of Coding: `return` hands a value back.

In a board list, what position is the first square?

<details><summary>Answer</summary>

0.

</details>

## Start here

First, one from daily life. In tic-tac-toe you have two marks in a row and the third square is empty. It is your turn. Where do you play?

<details><summary>Answer</summary>

In the third square, to win. You already know this one.

</details>

Play three games of tic-tac-toe on paper. Each time you are about to move, say out loud why you chose that square. Which reasons keep coming up?

## The common wrong idea

"The computer thinks of a clever move." It feels right because it can block you or beat you, as a person would. It follows the rules you wrote, in your order. If you forget to tell it to block, it will watch you win.

## The idea

Number the squares, then put them in a **list**:

```text
1 2 3
4 5 6
7 8 9
```

```python
board = ["1", "2", "3", "4", "5", "6", "7", "8", "9"]
```

List positions start at 0, so square 1 is `board[0]` and the center, square 5, is `board[4]`. Writing `board[4] = "X"` takes the center.

There are 8 winning lines: 3 rows, 3 columns, 2 diagonals. Store them as a list of positions and check each one.

The player in the yard picks its move with these rules, in this order:

1. If I can win now, win.
2. Else if you could win next turn, block.
3. Else if the center is free, take it.
4. Else take the first free square.

To test a move, it tries it on the board, checks for a winner and then puts the square back. The program does this in a function called `finisher`. For a square at position `i`, whose label is `spot`, it runs `board[i] = mark`, then `won = winner(mark)`, then `board[i] = spot`.

`askQuestion` shows buttons and returns the one you choose. The game works on a real robot too. The thinking all happens in your computer.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=tictactoe)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=tictactoe)

Run it and play by pressing the square numbers under the yard.

Try this:
1. Find a way to beat it. Which rule is missing?
2. Delete the blocking rule (the line `i = finisher("X")` and the `if i < 0:` just above it). Play again.
3. Prefer corners (1, 3, 7, 9) before edges: just above the last rule, copy the center rule once for each corner. The corners are at positions 0, 2, 6 and 8.

## Worked example

The board is below. It is the robot's turn as O.

```text
X X 3
4 O 6
7 8 9
```

1. Can O win now? O has only the center. No.
2. Could X win next? X has squares 1 and 2, and square 3 finishes the top row. Block there.
3. The rules stop at the first one that fits, so it plays square 3.

In the list, square 3 is position 2: `board[2] = "O"`.

## Your turn (faded example)

O's turn.

```text
O 2 X
4 O 6
X X 9
```

```text
1. Can O win now? O has squares ____ and ____, so square ____ finishes a line.
2. O plays that square: board[____] = "O".
```

<details><summary>Answer</summary>

O holds squares 1 and 5, so square 9 finishes the diagonal. Rule 1 fires: O plays square 9 and wins. In the list that is `board[8] = "O"`.

</details>

## Say why

Why does the rule for winning come before the rule for blocking? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The first rule that fits picks the move.
- A winning move ends the game, so there is nothing left to block.

</details>

## Practice

1. What is `board[0]` at the start?

<details><summary>Answer</summary>

The string `1`, the top left square.

</details>

2. Which positions make up the middle column?

<details><summary>Answer</summary>

Positions 1, 4 and 7, which are squares 2, 5 and 8.

</details>

3. Why does `finisher` write `board[i] = spot` after testing?

<details><summary>Answer</summary>

To put the square back. The test was only pretend, so the real board must be left as it was.

</details>

4. You play square 1 and the robot takes 5. You play 8 and it takes 2. Now you play 7. What happens next, and what rule is it missing?

<details><summary>Answer</summary>

You hold 1, 7 and 8. Square 4 would finish the left column and square 9 the bottom row. The robot can block only one, so you win. It is missing a rule that notices a move which would make **two** threats at once, and stops it early.

</details>

## Check yourself

1. What position holds square 9?
2. How many winning lines are there?
3. Why does the order of the rules matter?

<details><summary>Answer</summary>

1. Position 8, because list positions start at 0.
2. Eight.
3. The first rule that fits chooses the move, so winning must be checked before blocking.

</details>

## Try it outside the lesson

**One thing to do today:** play one game on paper and name the rule behind each of your moves.

**Worth keeping:** the program follows your rules in your order, and the first one that fits picks the move.

## Where this goes next

- [A maze runner](./03-maze-runner.md)

## Sources and credits

The game rules, programs and problems are original. `askQuestion` follows the Myro textbook, and the list and branch features follow the Python tutorial. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
