---
id: coding.decisions-and-variables.rules-that-remember
title: "Rules that remember"
summary: "Write a rule that keeps what happened last time in a variable, and use it to decide what to do next."
level: 2
tags: [coding, variables, decisions, strategy]
track: coding
unit: decisions-and-variables
prerequisites: [coding.decisions-and-variables.keeping-score, coding.decisions-and-variables.if-and-else]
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

## From earlier lessons

- From [If and else](./01-if-and-else.md), unit 4: an if checks once, when the program reaches it, and runs one branch.
- From [Keeping score](./02-keeping-score.md), unit 4: a variable holds a value; set replaces it.

Before you go on: a variable `mood` is set to "sun", then set to "rain". What does `if mood = "sun"` do now?

<details><summary>Answer</summary>

The test is no, so the blocks inside don't run. The second set replaced the value.

</details>

## Start here

A classmate borrows your pencil and gives it back. Do you lend it again? What if they did not give it back?

<details><summary>Answer</summary>

Many people would lend it again in the first case and not in the second. Your rule remembers what happened last time.

</details>

Here is a game. Two players choose at the same time to **share** or **keep**. Sharing costs you 1 coin and gives the other player 3.

## The common wrong idea

"Keeping is always the smart choice." It feels right because in any one round you get more by keeping, whatever the other player does. But against a player who remembers, what you do now changes what they do next.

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

One round can go four ways:

| You | Them | You get | They get |
|---|---|---|---|
| share | share | 2 | 2 |
| keep | share | 3 | -1 |
| share | keep | -1 | 3 |
| keep | keep | 0 | 0 |

Two more rules to compare with: **always share** and **always keep**. Neither one remembers anything.

### What is best against a rule that forgets?

Predict: you will play 10 rounds against **always share**. Which earns you more, sharing or keeping?

<details><summary>Answer</summary>

Keeping: 30 coins against 20. In every round keeping gets you 1 more, and nothing you do changes what they do next. Against **always keep** it is the same story: keeping gets 0, sharing loses 10.

</details>

### What is best against a rule that remembers?

Now play against **copy**, once for 1 round and once for 10.

| Rounds | You keep every time | You share every time |
|---|---|---|
| 1 | 3 | 2 |
| 10 | 3 | 20 |

Why is the keeper stuck at 3 after 10 rounds?

<details><summary>Answer</summary>

Keeping takes 3 from copy in round 1. Copy remembers, and keeps from then on, so the other nine rounds pay 0 each. Keeping won 1 extra coin once and lost 2 coins in each later round.

</details>

So no rule is best everywhere. It depends on two things: whether the other player's next move depends on yours, and how many rounds are still to come.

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

A case you haven't seen: you play **copy** for 5 rounds and you know the fifth is the last. You share four times. What do you do in round 5, and what do you end with?

<details><summary>Answer</summary>

Keep. The four shared rounds give 8. In round 5 copy still shares, so keeping gets 3, for 11 in all, against 10 for sharing. There is no next round for copy to answer in. It works only because you know which round is last.

</details>

## Say why

Why is keeping best when you meet once, but not when you meet ten times against copy? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- In one round your choice can't change theirs, and keeping saves the 1 coin that sharing costs.
- Over many rounds copy remembers your move and gives it back next round.
- Keeping then costs you the shared rounds that would have followed, which are worth more than the 1 coin you saved.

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
