---
id: coding.events-and-games.first-game
title: "Your first game"
summary: "Build a catch game with a steered sprite, a falling sprite, a touch test, and a message, then test it."
level: 2
tags: [coding, scratch, games]
track: coding
unit: events-and-games
prerequisites: [coding.events-and-games.sprites-that-talk, coding.events-and-games.when-something-happens, coding.loops-and-patterns.repeat-blocks]
sims: [catch-game]
sources:
  - { title: "Scratch Wiki, Events blocks", url: "https://en.scratch-wiki.info/wiki/Events_Blocks", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 3–6"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - split a game into jobs for each sprite
> - move a sprite smoothly while a key is held
> - detect a catch with `touching` and tell another sprite
> - test one part of a game at a time

## From earlier lessons

- From [When something happens](./01-when-something-happens.md), unit 3: a script starts only when the event on its top block happens.
- From [Sprites that talk](./02-sprites-that-talk.md), unit 3: a broadcast reaches everyone, and only those waiting for its name act.
- From [Repeat blocks](../02-loops-and-patterns/01-repeat-blocks.md), unit 2: what is inside a repeat happens on every pass.

Before you go on: `repeat 5` holds one block, `change x by 10`. How far does the sprite move?

<details><summary>Answer</summary>

50 steps: 10 on each of 5 passes. If that was new, open the repeat lesson, then come back.

</details>

## Start here

In a game of catch with a real ball, what do you do, what does the ball do, and how do you know you caught it? You already know this one: you move, it falls, and you feel it land.

A computer game has the same three jobs.

## The common wrong idea

"The apple script can't start until the bowl script has finished."

It feels right because you read and build one script at a time. Scripts that start on the same event run **side by side**. The bowl's `forever` loop never finishes, yet the apple still falls while you steer.

## The idea

Plan the jobs before you touch a block.

| Sprite | Job |
|---|---|
| Bowl | move left and right |
| Apple | fall, notice a catch, start again at the top |
| Cat | cheer after a catch |

### A loop that doesn't stop: `forever`

`repeat 5` makes 5 passes and ends. A game can't know how many passes it needs, so it uses **forever**: a loop that keeps making passes until you stop the program. Here it makes about 30 passes a second.

Predict: a `forever` loop holds `change y by -5`. Where is the sprite after 2 seconds?

<details><summary>Answer</summary>

About 60 passes × 5 = 300 steps lower.

</details>

### A question inside the loop: `if`

An **if** asks a yes-or-no question. It runs the blocks inside it only when the answer is yes at the moment it asks. It asks once each time the program reaches it. Put it inside `forever` and it asks again on every pass. The next unit looks at `if` closely.

### Job 1: the bowl

Predict: this script has no `forever`. You click the flag, wait, then hold the right arrow. Does the bowl move?

```text
when green flag clicked
    if key [right arrow] pressed?:
        change x by 10
```

<details><summary>Answer</summary>

No. The `if` asked once, at the click, when no key was down. Then the script ended.

</details>

```text
Bowl:
when green flag clicked
    go to x: 0 y: -140
    forever:
        if key [right arrow] pressed?:
            change x by 10
        if key [left arrow] pressed?:
            change x by -10
```

Why not `when [right arrow] key pressed`? That event fires once when the key goes down, waits a moment, and then repeats at the pace the computer uses for typing. The loop checks on every pass, so a held key moves the bowl on every pass with no gap.

### Job 2: the apple

The apple needs two questions on every pass: did the bowl catch me, and did I fall past the bottom?

```text
Apple:
when green flag clicked
    go to x: 0 y: 170
    forever:
        change y by -5
        if touching [Bowl]?:
            broadcast [caught]
            go to [random position]
            set y to 170
        if y position < -170:
            go to [random position]
            set y to 170
```

`<` means "is less than". `go to [random position]` picks a new place each time, and `set y to 170` then lifts the apple to the top, so only the left-to-right place stays random.

### Job 3: the cat

The apple knows about the catch and the cat doesn't. A broadcast tells it.

```text
Cat:
when I receive [caught]
    say "Got it!" for 1 seconds
```

The three scripts run **side by side**. The bowl's `forever` never ends, and the apple still falls while you steer.

## Play with it

[![Catch game simulation](../../../sims/catch-game/preview.png)](../../../sims/catch-game/index.html)

Open the sim: [Catch game](../../../sims/catch-game/index.html)

Play the game and pull it apart before you build it.

1. In step 1, hold an arrow both ways. Which one moves, pauses, and then carries on?
2. In step 2, change how fast the apple falls and how far the bowl steps.
3. In step 3, take out the touch check and catch an apple.

Build the bowl first and test it. Then add the apple. Add the cat last.

Try this:
1. Compare `when [right arrow] key pressed` with the `forever` version while you hold the key. Which one moves, pauses, and then carries on?
2. Change the apple's −5 to −2, then to −12. Which is fair to play?
3. Give the bowl a step of 3. Can you still reach every apple?

## Worked example

How long does an apple take to fall from y 170 to y −130?

1. Distance: 170 − (−130) = 300 steps.
2. Each pass falls 5 steps, so 300 ÷ 5 = 60 passes.
3. At about 30 passes a second, 60 ÷ 30 = about 2 seconds.

So the player has about 2 seconds to get under it. The bowl moves 10 per pass, so in 60 passes it can travel 600 steps. The stage is 480 wide, so every apple can be reached.

## Your turn (faded example)

The apple now falls 10 steps each pass, over the same 300 steps. How many passes and about how many seconds? With a bowl step of 3, how far can the bowl travel in that time?

<details><summary>Answer</summary>

300 ÷ 10 = 30 passes, about 1 second. The bowl travels 30 × 3 = 90 steps. An apple that lands far to one side can't be caught, so this setting is unfair.

</details>

A case you haven't seen: a friend's apple script has both `if` blocks **below** the `forever` block's last step, outside it. What happens when the apple reaches the bowl?

<details><summary>Answer</summary>

Nothing. The loop never ends, so the program never reaches the `if` blocks. The apple falls through the bowl and keeps going.

</details>

## Say why

Why do the bowl's key tests sit inside `forever`, when the cat's `say` does not? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- An `if` asks only when the program reaches it. `forever` makes the program reach it again on every pass, so a key pressed at any time is noticed.
- The cat doesn't need to keep asking. Its script starts when the `caught` message arrives.

</details>

## Practice

1. Which sprite needs the `touching` test here, and what is it looking for?
2. The apple falls 4 steps a pass. How many passes to fall 200 steps?
3. The apple falls once and stays at the bottom. Which part is missing or broken?
4. The bowl moves right but not left. List two things to check.
5. Design a second falling thing, a rock. Catching it should make the cat say "Ouch!". Write the rock script and the new cat script.

<details><summary>Answer</summary>

1. The apple checks whether it touches the bowl.
2. 200 ÷ 4 = 50 passes.
3. The test that sends it back to the top when y is low.
4. The key in the `if` block should be left arrow, and the change should be −10. Also check that the second `if` sits inside `forever`.
5. Copy the apple, change the picture, and change the message:

```text
Rock:
when green flag clicked
    go to x: 100 y: 170
    forever:
        change y by -5
        if touching [Bowl]?:
            broadcast [hit]
            go to [random position]
            set y to 170
        if y position < -170:
            go to [random position]
            set y to 170

Cat:
when I receive [hit]
    say "Ouch!" for 1 seconds
```

</details>

## Check yourself

1. Why do the bowl's key tests sit inside `forever`?
2. What tells the cat that a catch happened?
3. What should you do after adding one new part?

<details><summary>Answer</summary>

1. So the keys are checked again and again while the game runs.
2. The `caught` broadcast.
3. Run it and test that part before adding the next one.

</details>

## Try it outside the lesson

Today, think of a game you like and list its jobs, one line for each thing that moves or keeps count.

**Worth keeping:** give each sprite a short job, and test each one before adding the next.

## Where this goes next

- [If and else](../04-decisions-and-variables/01-if-and-else.md): make the game choose, then keep score.

## Sources and credits

The catch game plan and scripts are original. Listed in the front matter and in [Credits](../../../credits.md).
