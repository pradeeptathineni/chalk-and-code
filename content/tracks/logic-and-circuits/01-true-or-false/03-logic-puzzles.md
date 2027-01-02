---
id: logic-and-circuits.true-or-false.logic-puzzles
title: "Logic puzzles: knights, knaves, and a missing cookie"
summary: "Solve puzzles about who tells the truth by trying every case and keeping only the ones that fit."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: true-or-false
prerequisites: [logic-and-circuits.true-or-false.mixing-and-or-not]
sims: [knights]
sources:
  - { title: "Wikipedia, Knights and Knaves", url: "https://en.wikipedia.org/wiki/Knights_and_Knaves", license: "CC-BY-SA-4.0", use: reference }
  - { title: "OpenStax Contemporary Mathematics, Chapter 3 (Logic)", url: "https://openstax.org/books/contemporary-mathematics/pages/3-introduction", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - solve a puzzle by listing every case and crossing out the ones that break a rule
> - tell whether a statement fits a knight or a knave
> - use AND, OR, and NOT to check what someone said
> - explain why trying every case finds every solution

## Start here

A friend says, "It is raining." You look out of the window and see dry ground and a clear sky. Was that true?

<details><summary>Answer</summary>

No. You already know this one: you checked the words against what you could see. Puzzles in this lesson work the same way.

</details>

On an island, every person is either a **knight** or a **knave**. Knights always tell the truth. Knaves always lie.

Ann says: "I am a knight."

Is Ann a knight or a knave? Think it through. Then Ben says: "I am a knave." What do you make of that?

## The common wrong idea

"A liar's words tell you nothing."

It feels right because we don't trust liars. If someone lies to you in real life, you may not know what to believe.

A knave always lies. If a knave says "The gate is open," you know it isn't open.

Ann could be either. "I am a knight" is true for a knight and false for a knave.

Ben can't say "I am a knave." If he's a knight, he'd be lying. If he's a knave, he'd be telling the truth.

## The idea

For a puzzle like this, you don't have to guess. You can **try every case** and keep only the ones that work. You do this when you hunt for lost keys: you think of each place they could be, and drop each place that turns out wrong.

1. **List the cases.** Each person is a knight or a knave. One person gives 2 cases. Two people give $2 \times 2 = 4$. Three people give $2^3 = 8$.
2. **Test each case.** Is each statement true or false in that case?
3. **Check each speaker.** A knight's statement must be true. A knave's must be false. If any speaker breaks the rule, cross the case out.
4. **Read the answer.** Each case that fits is a solution. If none fit, there's no solution.

Think of it as a truth table with one more column, "Fits?" Since you listed every case, you can't miss a solution.

The tools are the ones from the last lesson. "We are both knaves" is (NOT A) AND (NOT B), where A means "Ann is a knight" and B means "Ben is a knight." "At least one of us is a knave" is (NOT A) OR (NOT B).

The same method works on other puzzles. If three kids each make a claim and exactly one claim is true, try each possible culprit and count the true claims.

## Play with it

[![Knights and knaves simulation](../../../sims/knights/preview.png)](../../../sims/knights/index.html)

Open the sim: [Knights and knaves](../../../sims/knights/index.html)

Try every case here first, then build the checker.

1. Work through steps 1 to 4. At each one, tap rows of the table until none says "not tried".
2. In step 2, why does neither case fit?
3. In **Everything**, write a puzzle of your own with exactly one answer.

You'll build a puzzle checker in [CircuitVerse](https://circuitverse.org) (simulator, no account needed). The puzzle:

- Ann says: "Ben and I are both knights."
- Ben says: "Ann is a knave."

Let input A be 1 if Ann is a knight and 0 if she's a knave, and B the same for Ben.

1. Place two **Input** items (A and B) and one **Output**. Add these gates: two **AND** gates, one **NOT** gate, and two **XNOR** gates. An XNOR outputs 1 when its two inputs are the same.
2. Wire A and B into the first AND. That's what Ann said: "A and B."
3. Wire A and the first AND's output into an XNOR. It gives 1 when Ann's kind matches what she said: a knight said something true (1 and 1), or a knave said something false (0 and 0). Call this the Ann check.
4. Wire A into the NOT. That's what Ben said: "Ann is a knave." Wire B and the NOT's output into the second XNOR. That's the Ben check.
5. Wire both XNOR outputs into the second AND, and that into the Output. The Output is 1 only when both speakers fit their kind.
6. Click the inputs through all four cases: 00, 01, 10, 11. Which case gives 1? Who is the knight?

If you'd rather not build it, make a four-row table on paper and test each case by hand.

For the case that gives 1, check both sentences by hand: does each speaker's kind match what they said?

## Worked example

Ann says: "We are both knaves." (Ben says nothing.) Who is a knight?

1. Say what the statement means. Let A mean "Ann is a knight" and B mean "Ben is a knight." Then Ann said: NOT A AND NOT B.
2. List the four cases.
3. Check whether Ann's statement is true when she's a knight and false when she's a knave.

| Ann | Ben | "Both knaves" is | Ann must say | Fits? |
|---|---|---|---|---|
| knight | knight | false | true (she's a knight) | no |
| knight | knave | false | true | no |
| knave | knight | false | false (she's a knave) | yes |
| knave | knave | true | false | no |

4. Case 3 is the only one that fits. Ann is a knave and Ben is a knight.

Check it. Ben is a knight, so Ann's claim that they're both knaves is false.

A shortcut gives the same answer. If Ann were a knight, her words would be true, so she'd be a knave. That's a contradiction. So Ann is a knave. Since she's lying about both of them being knaves, Ben must be a knight.

## Your turn (faded example)

Cy says: "At least one of us is a knave." (Cy and Di are the two people. Di says nothing.)

1. In which cases is "at least one of us is a knave" true? Fill in the table.

| Cy | Di | Statement is | Cy must say | Fits? |
|---|---|---|---|---|
| knight | knight | ___ | true | ___ |
| knight | knave | ___ | true | ___ |
| knave | knight | ___ | false | ___ |
| knave | knave | ___ | false | ___ |

2. Which case is left? What are Cy and Di?

<details><summary>Answer</summary>

From top to bottom, the statement is false, true, true, and true. In row 1, a knight would be lying. In rows 3 and 4, a knave would be telling the truth. Only row 2 fits. Cy is a knight, and Di is a knave.

</details>

## Practice

1. Eve says: "I am a knight or I am a knave." What is Eve?

<details><summary>Answer</summary>

Everyone is one or the other, so Eve's statement is always true. A knave can't say a true thing, so Eve is a knight.

</details>

2. Fay says: "Gus is a knight." Gus says: "Fay and I are different kinds." Who is what?

<details><summary>Answer</summary>

If Fay is a knight, so is Gus. Then Gus would be lying when he says they're different kinds. So Fay is a knave. Her claim that Gus is a knight is false, so he's a knave, too. That makes his claim false, as it should be.

</details>

3. A cookie is missing. Exactly one of Amy, Ben, and Cal ate it. Amy says: "Cal ate it." Ben says: "I didn't eat it." Cal says: "Amy is lying." You know exactly one of the three statements is true. Who ate the cookie?

<details><summary>Answer</summary>

Amy and Cal make opposite claims, so exactly one of them is telling the truth. That means Ben must be lying when he says he didn't eat it. Ben ate the cookie.

</details>

4. Stretch. Hal says: "Ivy is a knave." Ivy says: "Jo is a knave." Jo says: "Hal and Ivy are both knights." Find the kind of each.

<details><summary>Answer</summary>

If Hal is a knight, Ivy is a knave. If Hal is a knave, Ivy is a knight. Either way, Jo is wrong about them both being knights. So Jo is a knave. Ivy tells the truth about Jo, so she's a knight. That makes Hal a knave.

</details>

## Check yourself

1. If a knave says "It is raining," what do you know about the weather?
2. Two people can each be a knight or a knave. How many cases is that?
3. In a case, a knight said something false. What do you do with that case?

<details><summary>Answer</summary>

1. It is not raining. A knave's statement is always false.
2. Four. Whether the first person is a knight or a knave, the second can be either. That's $2 \times 2 = 4$.
3. Cross it out. A knight's statement must be true, so that case can't be the answer.

</details>

## Try it outside the lesson

**One thing to do today:** tell someone at home the puzzle about the person who says "I am a knave." Have them try both cases, knight and knave.

**Worth keeping:** try every case and keep the ones that fit every rule.

## Where this goes next

You used 0 for false and 1 for true. [Why two digits](../04-counting-in-binary/01-why-two-digits.md) shows how computers use those same two digits to count.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
