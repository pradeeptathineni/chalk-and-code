---
id: logic-and-circuits.true-or-false.statements
title: "True or false: statements"
summary: "Tell a statement from a question, a command, or an opinion, and say whether a statement is true or false."
level: 0
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: true-or-false
prerequisites: []
sims: []
sources:
  - { title: "OpenStax Contemporary Mathematics, Chapter 3 (Logic)", url: "https://openstax.org/books/contemporary-mathematics/pages/3-introduction", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "Wikipedia, Truth value", url: "https://en.wikipedia.org/wiki/Truth_value", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 4–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - tell a statement from a question, a command, and an opinion
> - explain why a statement can have a truth value even if you don't know it
> - flip a statement with "not" and say what happens to its truth
> - use 1 for true and 0 for false

## Start here

Someone says, "A week has seven days." Is that true or false?

<details><summary>Answer</summary>

True. You already know this one: some sentences can be judged true or false. This lesson is about telling which ones.

</details>

Read these six sentences. Which ones make a claim that can be true or false?

1. Seven plus five is twelve.
2. Close the door.
3. Is it raining?
4. Blue is the nicest color.
5. Nine times three is twenty-four.
6. There are exactly 1,000,000 grains of sand in this jar.

Compare sentences 5 and 6. Does it matter whether you know the answer?

## The common wrong idea

"A statement has to be true."

It feels right because we usually say things we think are true. If someone says "Nine times three is twenty-four," it sounds like a mistake, not a statement.

"Nine times three is twenty-four" is a statement. You can tell it's false because nine times three is 27.

"If I can't tell whether it's true, it isn't a statement." Try that with sentence 6. Either the jar holds exactly 1,000,000 grains of sand or it doesn't. You don't have to count them to know it's a statement.

## The idea

A **statement** is a sentence that's either true or false, but never both.

We call **true** and **false** the two possible **truth values**.

Many sentences are not statements:

| Kind | Example | Why not |
|---|---|---|
| Question | Is it raining? | You answer it, but you can't call it true or false. |
| Command | Close the door. | You obey it, but it isn't true or false. |
| Opinion | Blue is the nicest color. | Each person gets to decide what counts as "nicest." |

You can check whether the door is closed. To decide whether it's beautiful, you'd need to know whose taste to go by.

Words like "it" and "now" need care. "It is raining" is true or false at a particular place and time. Once you fix those, it's a statement.

Some sentences have a blank in them. "$x + 2 = 5$" is true if $x$ is 3 and false if $x$ is 4. Until you say what $x$ is, it isn't a statement. Once you say "$x$ is 3," it is.

**Not** flips a statement. If "The door is closed" is true, then "The door is not closed" is false. If the first is false, the second is true.

| The door is closed | The door is not closed |
|---|---|
| true | false |
| false | true |

In these circuits, **1** stands for true and **0** stands for false. For "The door is closed," set the **input**, the value you feed into a circuit, to 1 when the door is closed and 0 otherwise.

## Play with it

Sort these six. Decide each one before you open the answer, and say what would settle it.

1. The number of people living on your street is even.
2. Wear a coat.
3. Pizza tastes better than soup.
4. There is a coin under the bed.
5. Are you ready?
6. 40 + 2 = 43.

<details><summary>Answer</summary>

Statements: 1, 4, and 6. Counting would settle 1, looking would settle 4, and adding settles 6, which is false. You don't know 1 or 4 yet, and they are statements all the same. 2 is a command, 3 is a matter of taste, and 5 is a question: nothing anyone could check would make them true or false.

</details>

Now put "not" in each statement you found. Predict its truth value from the old one before you check: "40 + 2 is not 43" has to be true, because "40 + 2 = 43" is false.

Then make two sentences of your own: one that nobody knows the answer to but that is still a statement, and one that sounds like a fact but is a matter of taste.

## Worked example

Sort these six sentences into statements and non-statements. For each statement, say whether it's true or false.

1. A triangle has three sides.
2. Please sit down.
3. Nine times three is 24.
4. Which way is north?
5. The summit of Mount Everest is more than 9,000 meters above sea level.
6. Green is the best color.

Steps:

1. Does the sentence make a claim you can judge as true or false?
2. Sentence 1 can. It's a statement, and it's true.
3. Sentence 2 is a command. Not a statement.
4. Sentence 3 can be checked. Nine times three is 27, so it's a statement, and it's false.
5. Sentence 4 is a question. Not a statement.
6. Sentence 5 is a false statement. Everest's summit is about 8,849 meters above sea level, less than 9,000.
7. Sentence 6 is an opinion. Not a statement.

Result: the statements are 1, 3, and 5. Sentence 1 is true. Sentences 3 and 5 are false.

## Your turn (faded example)

Sort these:

A. Seventeen is a prime number.
B. Add seventeen and four.
C. Seventeen plus four is 22.
D. Seventeen is a scary number.

1. Which are statements?
2. For each statement, is it true or false?
3. Take statement C and put "not" in it. What's the new sentence, and is it true or false?

<details><summary>Answer</summary>

1. A and C are statements. B is a command. D is an opinion.
2. A is true because the only positive factors of 17 are 1 and 17. C is false because 17 + 4 is 21.
3. "Seventeen plus four is not 22." It's true, because C was false and "not" flips it.

</details>

## Say why

"There is a coin under the bed" is a statement before anyone looks. "Pizza tastes better than soup" is not, even after everyone has tasted both. Why? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A statement is true or false, never both.
- The coin is there or it isn't, whether or not you know. Looking only tells you which.
- For the pizza there is nothing to find out: the answer changes with who is judging.

</details>

## Practice

1. Is "$x + 2 = 5$" a statement? What if you add "where $x$ is 3"? What if you add "where $x$ is 4"?

<details><summary>Answer</summary>

On its own it isn't a statement, because its truth depends on $x$. With $x$ equal to 3 it's a statement and it's true, since $3 + 2 = 5$. With $x$ equal to 4 it's a statement and it's false, since $4 + 2 = 6$.

</details>

2. Write one false statement about your own classroom or home. Then write its "not" version and give the truth value of each.

<details><summary>Answer</summary>

Suppose your classroom has two windows. "My classroom has three windows" is false because it has only two. "My classroom does not have three windows" is true.

</details>

3. Ana says, "There are exactly 412 leaves on that tree." She hasn't counted. Is it a statement?

<details><summary>Answer</summary>

Yes. At the time Ana speaks, the tree either has exactly 412 leaves or it doesn't. Counting would tell her which.

</details>

4. Stretch. "This sentence is false." Try to give it a truth value. What goes wrong?

<details><summary>Answer</summary>

If it's true, then what it says is right, so it's false. If it's false, then what it says is wrong, so it's true. Neither truth value works. This is the liar paradox.

</details>

## Check yourself

1. Name two kinds of sentence that are not statements.
2. Can a statement be false?
3. "The door is closed" is true. What is the truth value of "The door is not closed"? What would you write for each as 1 or 0?

<details><summary>Answer</summary>

1. A question asks for an answer. A command tells you what to do. Neither makes a claim that can be true or false.
2. Yes. "Nine times three is 24" is a statement because it has a truth value. It's false because nine times three is 27.
3. The first is true, or 1. The second is false, or 0. "Not" flips the value.

</details>

## Try it outside the lesson

**One thing to do today:** listen for three sentences people say at home. Say for each whether it is a statement, a question, a command, or an opinion.

**Worth keeping:** a statement is true or false, even when you don't know which.

## Where this goes next

Next, [AND, OR, and NOT in words](./02-and-or-not-in-words.md) joins two statements into one and works out when the result is true. That's the same job a logic gate does later in this track.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
