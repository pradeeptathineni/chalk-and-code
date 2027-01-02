---
id: coding.decisions-and-variables.rules-that-remember
title: "Rules that remember"
summary: "Write a rule that keeps what happened last time in a variable, and use it to decide what to do next."
level: 2
tags: [coding, variables, decisions, strategy]
track: coding
unit: decisions-and-variables
prerequisites: [coding.decisions-and-variables.keeping-score]
sims: [sharing-game]
sources:
  - { title: "Stanford Encyclopedia of Philosophy, Prisoner's Dilemma", url: "https://plato.stanford.edu/entries/prisoner-dilemma/", license: "all rights reserved", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - keep what happened last time in a variable
> - write an if that decides from that variable
> - explain why the best rule depends on the other players and on how often you meet

## Start here

A classmate borrows your pencil and gives it back. Do you lend it again? What if they did not give it back?

<details><summary>Answer</summary>

Many people would lend it again in the first case and not in the second. Your rule remembers what happened last time.

</details>

Here is a game. Two players choose at the same time to **share** or **keep**. Sharing costs you 1 coin and gives the other player 3.

## The common wrong idea

"Keeping is always the smart choice." It feels right because in any one round you get more by keeping, whatever the other player does. But over many rounds, what you do now changes what they do next.

## The idea

A rule can remember. Make a variable called `their last move`, and set it after every round. Then decide with an if:

```text
set [their last move] to "share"
repeat 10
  if their last move = "share"
    share
  else
    keep
  set [their last move] to what they just did
```

This rule is called **copy**: start by sharing, then do what they did last. It shares with sharers and stops sharing with keepers.

When both share, each round gives each player 3 and costs 1, so each gains 2. When both keep, neither gains anything.

## Play with it

[![Share or keep](../../../sims/sharing-game/preview.png)](../../../sims/sharing-game/index.html)

Open the sim: [Share or keep](../../../sims/sharing-game/index.html)

Try this:
1. Play ten rounds and work out your partner's rule.
2. Give both sides a rule and compare their coins.
3. Change how many rounds each pair plays. When does keeping do best?
4. Add slips, where a share is dropped by accident. Then let a whole crowd play.

## Worked example

**Copy** plays **always keep** for 10 rounds.

| Round | Copy does | Keep does | Copy's coins | Keep's coins |
|---|---|---|---|---|
| 1 | share | keep | -1 | 3 |
| 2 to 10 | keep | keep | 0 each | 0 each |
| Total | | | -1 | 3 |

Copy loses only once. A rule that always shares would lose 10 coins.

## Your turn (faded example)

**Copy** plays **copy** for 10 rounds with no slips. Each round both ____. Each player ends with ____ coins.

<details><summary>Answer</summary>

Both share every round, and each ends with 20 coins.

</details>

## Practice

1. **Always share** plays **always keep** for 10 rounds. What does each end with?

<details><summary>Answer</summary>

Always share ends with -10 and always keep with 30.

</details>

2. You will meet a player only once. Which choice gets you more in that round?

<details><summary>Answer</summary>

Keep. Nothing you do can change what they do later, because there is no later.

</details>

## Check yourself

1. What does the variable in the copy rule hold?
2. Why can copy do well over many rounds?
3. What can one slip do to two players who both use copy?

<details><summary>Answer</summary>

1. The other player's last move.
2. It earns from players who share and loses very little to players who keep.
3. One copies the dropped share with a keep, then the other copies that, and they can go back and forth.

</details>

## Where this goes next

Any program that reacts to what happened before keeps it in a variable, as this rule does.

## Sources and credits

The words, numbers, and simulation are original. The game is a well-known puzzle often called the prisoner's dilemma. See [Credits](../../../credits.md).
