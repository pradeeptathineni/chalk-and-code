---
id: coding.events-and-games.when-something-happens
title: "When something happens"
summary: "Start a script with the green flag, a key press, or a click on a sprite, and predict which scripts run."
level: 1
tags: [coding, scratch, events]
track: coding
unit: events-and-games
prerequisites: [coding.loops-and-patterns.drawing-shapes, coding.telling-a-computer.instructions-in-order]
sims: [event-scripts]
sources:
  - { title: "Scratch Wiki, Events blocks", url: "https://en.scratch-wiki.info/wiki/Events_Blocks", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 3–6"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - say what an event is
> - start scripts with the green flag, a key, or a click on a sprite
> - predict which scripts run after an event

## From earlier lessons

- From [Drawing shapes with loops](../02-loops-and-patterns/03-drawing-shapes.md), unit 2: a place on the stage is named by x across and y up.
- From [Telling a computer: instructions in order](../01-telling-a-computer/01-instructions-in-order.md), unit 1: a computer follows the steps in the order they are given.

Which is farther right, x = 20 or x = 80?

<details><summary>Answer</summary>

x = 80.

</details>

## Start here

A doorbell does nothing all day. Then someone presses it. What does it do? You already know this one: it rings, because something happened.

Name one more thing at home that waits for you to do something first.

## The common wrong idea

Scratch is a free program where you snap blocks together to tell a sprite (a character on the screen, such as a cat) what to do. The common wrong idea about it is this:

"Scratch runs all my blocks, from the top of the screen to the bottom."

It feels right because we read pages that way. Scratch does not care where a stack (a column of blocks snapped together) sits. A stack runs when **its own** top block's event happens. A stack with no event block on top waits until you click it yourself.

## The idea

An **event** is something that happens: the flag is clicked, a key goes down, a sprite is clicked. An **event block** sits on top of a script and says what the script waits for.

```text
when green flag clicked          when [space] key pressed
    go to x: 0 y: 0                  change y by 50
    say "Ready"                      wait 0.3 seconds
                                     change y by -50
```

The **stage** is the area of the screen where sprites appear. It is a grid. The middle is x 0, y 0. x grows to the right and y grows upward. The stage runs from x −240 to 240 and y −180 to 180.

The same event can start several scripts. They all run at the same time.

## Play with it

[![Events and scripts simulation](../../../sims/event-scripts/preview.png)](../../../sims/event-scripts/index.html)

Open the sim: [Events and scripts](../../../sims/event-scripts/index.html)

Make things happen and watch which stacks wake up.

1. Before each press, say which stacks will light.
2. In step 3, press space. Do the jump and the sound take turns?
3. In step 4, try to run the stack with no event block.

[![Events and scripts simulation](../../../sims/event-scripts/preview.png)](../../../sims/event-scripts/index.html)

Open the sim: [Events and scripts](../../../sims/event-scripts/index.html)

Make things happen and watch which stacks wake up.

1. Before each press, say which stacks will light.
2. In step 3, press space. Do the jump and the sound take turns?
3. In step 4, try to run the stack with no event block.

Build the two scripts above on the cat.

Try this:
1. Click the flag, then press space. Predict where the cat ends up, then check.
2. Add `when this sprite clicked` with `say "Hi" for 2 seconds`. Which clicks make the cat talk?
3. Add a second `when [space] key pressed` script that plays a sound. Do the jump and the sound take turns or happen together?

No computer nearby? Write events on cards ("clap", "tap shoulder") and actions under each. A partner does only the card for the event you make.

## Worked example

Here are three scripts on one sprite.

```text
when green flag clicked
    go to x: 0 y: 0

when [right arrow] key pressed
    change x by 10

when [left arrow] key pressed
    change x by -10
```

You click the flag, tap right three times, then tap left once. Where is the sprite?

| Event | Script that runs | x after |
|---|---|---|
| flag | go to the middle | 0 |
| right | change x by 10 | 10 |
| right | change x by 10 | 20 |
| right | change x by 10 | 30 |
| left | change x by −10 | 20 |

The sprite ends at x 20, y 0. No script changed y.

## Your turn (faded example)

Add these two scripts.

```text
when [up arrow] key pressed
    change y by 20

when [down arrow] key pressed
    change y by -20
```

Start with the flag. Tap up, up, right, down. What are x and y now?

<details><summary>Answer</summary>

Up and up make y 40. Right makes x 10. Down brings y to 20. The sprite is at x 10, y 20. Each tap changes only the number its script names.

</details>

## Say why

Why can a script sit on the screen and do nothing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A script runs only when the event on its top block happens.
- Where it sits doesn't matter.

</details>

## Practice

1. A script has no event block on top. You click the green flag. Does it run?
2. Starting at x 0, a sprite gets right, right, left, right. Each tap moves 10. What is x?
3. Two scripts both start `when green flag clicked`. One says "A" and one plays a drum. You click the flag once. What happens?
4. You want a sprite to travel from x −100 to x 50 using a key that does `change x by 15`. How many taps?
5. Design: you want the c key to make a sprite spin in one full turn, in four steps. Write the script.

<details><summary>Answer</summary>

1. No. It has no event to wait for. You can still click the stack to run it.
2. 10, 20, 10, 20. x is 20.
3. Both run. The sprite says "A" and the drum plays together.
4. The distance is 50 − (−100) = 150. Then 150 ÷ 15 = 10 taps.
5. A full turn is 360 degrees, so each step is 360 ÷ 4 = 90.

```text
when [c] key pressed
    repeat 4:
        turn 90 degrees
        wait 0.2 seconds
```

</details>

## Check yourself

1. What is an event?
2. Where does the event block go in a script?
3. Can one key press start two scripts?

<details><summary>Answer</summary>

1. Something that happens and that a script can wait for, such as a click or a key press.
2. On top. The blocks under it run when the event happens.
3. Yes. Every script waiting for that key starts.

</details>

## Try it outside the lesson

Today, pick one thing that waits for you, such as a light switch, and say what it waits for and what it then does.

**Worth keeping:** a script starts only when the event on its top block happens.

## Where this goes next

- [Sprites that talk](./02-sprites-that-talk.md): one sprite makes an event that others wait for.

## Sources and credits

The scripts and activities are original. Block names follow Scratch. Listed in the front matter and in [Credits](../../../credits.md).
