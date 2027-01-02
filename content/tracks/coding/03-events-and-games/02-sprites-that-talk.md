---
id: coding.events-and-games.sprites-that-talk
title: "Sprites that talk"
summary: "Send a broadcast from one sprite and make other sprites respond to it in the right order."
level: 1
tags: [coding, scratch, events, broadcast]
track: coding
unit: events-and-games
prerequisites: [coding.events-and-games.when-something-happens]
sims: []
sources:
  - { title: "Scratch Wiki, Broadcast", url: "https://en.scratch-wiki.info/wiki/Broadcast", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 3–6"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - send a message with `broadcast`
> - make a sprite act when it receives a message
> - choose between `broadcast` and `broadcast and wait`

## From earlier lessons

- From [When something happens](./01-when-something-happens.md), unit 3: a script starts only when the event on its top block happens.

When does a script under "when flag clicked" start?

<details><summary>Answer</summary>

When the flag is clicked.

</details>

## Start here

A coach blows a whistle and the whole team starts running. Did the coach have to name each player? You already know this one: no. Each player was waiting for the whistle.

A computer program can send a signal like that.

## The common wrong idea

"A broadcast is sent to one sprite, the one I have in mind."

It feels right because when you speak, you usually have one listener in mind.

A broadcast goes to **every** sprite and the stage. It has a name but no address. Any script that waits for that name runs. Sprites without such a script ignore it.

## The idea

A **broadcast** is an event your own program makes. One block sends it. Another waits for it.

```text
Cat:                               Dog:
when this sprite clicked           when I receive [greet]
    say "Hello!" for 2 seconds         say "Woof!" for 2 seconds
    broadcast [greet]
```

- `broadcast` sends the message and **keeps going** right away.
- `broadcast and wait` sends it, then **pauses** until every script that received it has finished.

## Play with it

Add a second sprite and build the two scripts.

Try this:
1. Click the cat. Who talks first? Why?
2. Move `broadcast [greet]` above the cat's `say` block. Predict what you see, then run it.
3. Add a third sprite that also receives `greet`. Did you change the cat's script?

With people: one person is the sender and calls a message word. Each other person holds a card with one word and one action. Call a word two people hold.

## Worked example

Make the two sprites take turns.

```text
Cat:
when green flag clicked
    say "Knock knock" for 2 seconds
    broadcast [dog turn] and wait
    say "Boo" for 2 seconds

Dog:
when I receive [dog turn]
    say "Who is there?" for 2 seconds
```

| Time in seconds | What you see |
|---|---|
| 0 to 2 | Cat: "Knock knock" |
| 2 to 4 | Dog: "Who is there?" |
| 4 to 6 | Cat: "Boo" |

The cat waits because of `and wait`. Without it, "Boo" and "Who is there?" would both show from second 2.

## Your turn (faded example)

Add a third line to the joke: after "Boo", the dog says "Boo who?" for 2 seconds. Which block goes in the cat script, and what script does the dog need?

<details><summary>Answer</summary>

After the cat's last `say`, add `broadcast [dog again] and wait`. Give the dog:

```text
when I receive [dog again]
    say "Boo who?" for 2 seconds
```

A new message name is needed. Reusing `dog turn` would make the dog ask "Who is there?" again.

</details>

## Say why

Why use "broadcast and wait" instead of plain "broadcast"? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Plain broadcast starts the others and the sender carries on at once.
- "And wait" holds the sender until they have finished.

</details>

## Practice

1. Three sprites wait for `go`. One broadcast `go` is sent. How many scripts start?
2. Sprite A says "1" for 1 second, broadcasts `two` (no wait), then says "3" for 1 second. Sprite B says "2" for 1 second when it receives `two`. What appears, and when?
3. Change problem 2 to `broadcast and wait`. When does "3" appear?
4. A script receives `start` but you typed `Start game` in the broadcast block. What happens?
5. Design: clicking a button sprite should make two other sprites hide, and only then make the button say "Done". Write the scripts.

<details><summary>Answer</summary>

1. Three.
2. "1" from second 0 to 1. Then "2" and "3" show together from second 1 to 2.
3. "2" runs from second 1 to 2, so "3" appears at second 2.
4. Nothing. The names differ, so the script never gets its message.
5. `and wait` holds the button until both have hidden.

```text
Button:
when this sprite clicked
    broadcast [clear] and wait
    say "Done"

Each of the other two sprites:
when I receive [clear]
    hide
```

Add `when green flag clicked` with `show` to each so you can play again.

</details>

## Check yourself

1. Who can hear a broadcast?
2. What does `and wait` change?
3. Why give messages clear names?

<details><summary>Answer</summary>

1. Every sprite and the stage, including the sender.
2. The sender pauses until all scripts started by the message have finished.
3. The name is how sender and receiver match, and it tells you later what the message is for.

</details>

## Try it outside the lesson

Today, agree on a signal word with someone, and have each of you do one thing when you hear it.

**Worth keeping:** a broadcast reaches everyone, and only those waiting for its name act.

## Where this goes next

- [Your first game](./03-first-game.md)

## Sources and credits

The joke, traces, and activities are original. Listed in the front matter and in [Credits](../../../credits.md).
