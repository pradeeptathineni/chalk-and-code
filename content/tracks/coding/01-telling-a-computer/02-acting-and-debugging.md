---
id: coding.telling-a-computer.acting-and-debugging
title: "Acting out a program and debugging"
summary: "Trace a sequence, find the first wrong step, and test a corrected sequence."
level: 1
tags: ["coding", "algorithms", "debugging"]
track: "coding"
unit: "telling-a-computer"
prerequisites: [coding.telling-a-computer.instructions-in-order]
sims: ["card-robot"]
sources: []
audience: ["grades K–3"]
defaultView: "learn"
estimatedMinutes: 30
predict:
  - id: "first-step"
    prompt: "The goal is (2, 2) from (1, 1) facing north. What happens if RIGHT comes first?"
misconceptionFeedback:
  - id: "debug"
    prompt: "Must you change every card when the robot misses its goal?"
    feedback: "Find the first step that differs from your plan. Change the relevant card and trace the whole sequence again."
hints:
  - id: "reset"
    text: "Reset the position and direction before testing a change."
practice:
  - id: "repair"
    prompt: "Start at (0, 1) facing east. The goal is (1, 2) facing north. Trace FORWARD, RIGHT, FORWARD and fix the turn."
    answer: "The first move reaches (1, 1). RIGHT faces south, so the last move reaches (1, 0). Replace RIGHT with LEFT to reach (1, 2) facing north."
  - id: "direction"
    prompt: "A changed program reaches the right square. What else should you check if the goal names a direction?"
    answer: "Check the final direction and each move along the way. A turn changes direction without moving."
selfCheck:
  - id: "bug"
    prompt: "Your robot ends on the wrong square. Which card do you look for first?"
    answer: "The first card where the trace differs from the plan. Every step after it can go wrong too."
  - id: "reset"
    prompt: "Why reset before testing a changed sequence?"
    answer: "The same starting position and direction let you compare the steps."
  - id: "goal"
    prompt: "What should you write down before tracing?"
    answer: "The goal, starting position, and starting direction."
notebookPrompts:
  - id: "first-step"
    prompt: "Record the expected and actual first steps in the worked example."
---

> **After this lesson you can:**
> - find the first step where a program differs from a plan
> - change a card and trace the program again

## From earlier lessons

- From [Telling a computer: instructions in order](./01-instructions-in-order.md), unit 1: a computer follows the steps in the order they are given.

The cards say FORWARD, then RIGHT. What does RIGHT change, the square or the way you face?

<details><summary>Answer</summary>

Only the way you face.

</details>

## Start here

You get dressed and find one sock still on the bed, with both shoes tied. Which step was missed, and when would you have caught it? You already know this one: go back through the steps in order.

Now do it with a robot.

A robot should go from (1, 1) facing north to (2, 2) facing east. Its cards say RIGHT, FORWARD, FORWARD. Act them out. Where does it finish?

## The common wrong idea

It can be tempting to move the last card because the robot ends in the wrong place. It feels right because the mistake only shows at the end. Look at the first card too. A turn at the start changes where both moves go.

## The idea

A **program** is the list of cards the robot follows. A **bug** is a mistake that makes a program behave differently from what you intended. **Debugging** means finding and fixing it, then checking the result.

Write down the goal and the starting position and direction. Trace each card. Compare the trace with your plan until you find the first difference. A different route can still be correct if it meets every rule of the task.

## Play with it

[![Card robot simulation, find the first wrong step](../../../sims/card-robot/preview.png)](../../../sims/card-robot/index.html?mode=debug)

Open the sim: [Card robot](../../../sims/card-robot/index.html?mode=debug)

The board opens with the cards from Start here and the goal marked.

Try this:
1. Before you step, write the plan: north to (1, 2), turn right, east to (2, 2). Press **Step** and stop at the first row of the trace that differs from the plan.
2. Change the cards to follow the plan. Every change sends the robot back to its start, so step through the whole sequence again and check the square and the direction.
3. Add a LEFT card to the end of your fixed sequence. The robot still finishes on the goal square. Why does the board say the goal is not met?

With a partner and paper: one reads the cards one at a time while the other moves a counter on a four by four grid and records the square and direction. Then swap roles.

## Worked example

The goal is (2, 2) facing east. The program starts with RIGHT, FORWARD, FORWARD.

| Card just used | Actual position | Facing |
|---|---|---|
| Start | (1, 1) | north |
| RIGHT | (1, 1) | east |
| FORWARD | (2, 1) | east |
| FORWARD | (3, 1) | east |

Our plan was to go north to $(1, 2)$, turn right, and go east to $(2, 2)$. The first planned step is a move north, but the first card turns east. Try FORWARD, RIGHT, FORWARD.

| Card just used | New position | Facing |
|---|---|---|
| Start | (1, 1) | north |
| FORWARD | (1, 2) | north |
| RIGHT | (1, 2) | east |
| FORWARD | (2, 2) | east |

The new trace reaches the goal with the required direction.

## Your turn (faded example)

Start at (2, 1) facing north. The goal is (1, 2) facing west. The cards say FORWARD, RIGHT, FORWARD.

1. The first move reaches (2, 2) facing north.
2. The turn makes the robot face ___. The final move reaches ___.
3. Replace one turn card to reach the goal. Trace the last move again.

<details><summary>Answer</summary>

RIGHT faces east, so the last move reaches (3, 2). Replace RIGHT with LEFT. The robot then faces west and moves to (1, 2).

</details>

## Say why

Why fix the first step that goes wrong, not the last? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Every later step starts from where the one before left off.
- So one early slip makes the later ones land wrong too.

</details>

## Practice

1. Start at (0, 1) facing east. The goal is (1, 2) facing north. Trace FORWARD, RIGHT, FORWARD and fix the turn.

<details><summary>Answer</summary>

The first move reaches (1, 1). RIGHT faces south, so the last move reaches (1, 0). Replace RIGHT with LEFT to face north and reach (1, 2).

</details>

2. A changed program reaches the right square. What else should you check if the goal names a direction?

<details><summary>Answer</summary>

Check the final direction and each move along the way. A turn can leave the position unchanged while changing the direction.

</details>

## Check yourself

1. Your robot ends on the wrong square. Which card do you look for first?
2. Why reset before testing a changed sequence?
3. What should you write down before tracing?

<details><summary>Answer</summary>

1. The first card where the trace differs from the plan. Every step after it can go wrong too.
2. The same starting position and direction let you compare the steps.

3. The goal, starting position, and starting direction.

</details>

## Try it outside the lesson

Today, when something you made comes out wrong, go back to the start and check one step at a time.

**Worth keeping:** look for the first step that differs from the plan.

## Where this goes next

[Arrow-card routes](./03-arrow-card-routes.md) asks you to plan and test a route around a blocked square.

## Sources and credits

The traces and debugging exercises are original lesson activities. See [Credits](../../../credits.md).
