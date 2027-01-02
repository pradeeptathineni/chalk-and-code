---
id: coding.a-page-of-your-own.style-rules
title: "Style rules: how a page looks"
summary: "Write a CSS rule to change a color or a text size, and leave the words as they are."
level: 2
tags: [coding, web, css]
track: coding
unit: a-page-of-your-own
prerequisites: [coding.a-page-of-your-own.links, coding.a-programmers-tools.the-browser-inspector, coding.a-page-of-your-own.tags]
sims: [page-pad]
sources:
  - { title: "MDN Web Docs, What is CSS?", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/What_is_CSS", license: "CC BY-SA 2.5, reference only", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - write a rule that changes how a tag looks
> - find which part of a rule picks the tag and which part makes the change

## From earlier lessons

- From [Links: a way to another page](./02-links.md), unit 13: a link's words are for the reader, and its address decides where it really goes.
- From [The browser's inspector](../12-a-programmers-tools/04-the-browser-inspector.md), unit 12: the inspector lists the style rules for a piece of the page.
- From [Tags: naming the pieces of a page](./01-tags.md), unit 13: a tag says what a piece is.

Which tag marks a paragraph?

<details><summary>Answer</summary>

The p tag.

</details>

## Start here

You put a red cover on a notebook. Did the words inside change? You already know this one: no, only how it looks.

## The common wrong idea

"To make a heading green, I have to change the heading."

It feels right because you want the heading to be different. You leave the heading's words and tags alone. You write the change somewhere else, once, and it reaches every heading of that kind.

## The idea

A **rule** says how one kind of tag should look. Rules are written in a second language called **CSS**, between `<style>` and `</style>`.

```text
<style>
  h1 {
    color: green;
    font-size: 40px;
  }
</style>
```

- `h1` picks which tags the rule is for.
- The braces, `{` and `}`, hold the changes.
- `color: green;` is one change. `color` is the **property**, the thing to change, and `green` is the **value**, what to change it to. A colon goes between them and a semicolon ends the change.

It is like a rule for a team: "everyone in defense wears green". You say it once, and it covers each player.

## Play with it

[![Page pad simulation, write a web page and see it](../../../sims/page-pad/preview.png)](../../../sims/page-pad/index.html?mode=style)

Open the sim: [Page pad: style rules](../../../sims/page-pad/index.html?mode=style)

Try this:
1. Change `black` to `green`, then try `tomato` and `rebeccapurple`.
2. Add a second rule for `p` that sets `font-size: 20px;`.
3. In the `h1` rule, add `font-size: 40px;` on a new line under the color. Delete the semicolon after the color, read what the pad says, then put it back.
4. Press **Check my work**.

## Worked example

You want every paragraph in blue.

1. Pick the tag: `p`.
2. Open and close the braces: `p { }`.
3. Put the change inside: `p { color: blue; }`.
4. Put the rule between `<style>` and `</style>`.

## Your turn (faded example)

Fill in the blanks.

```text
<style>
  ______ {
    color______ teal;
  }
</style>
<h1>Tide pools</h1>
```

<details><summary>Answer</summary>

`h1` and `:`.

</details>

## Say why

Why does one rule change every paragraph at once? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A rule names a kind of tag.
- It reaches every tag of that kind.

</details>

## Practice

1. Write a rule that gives the whole page a yellow background. The tag for the whole page is `body`, and the property is `background-color`.
2. A page has three paragraphs and one rule for `p`. How many paragraphs change?
3. What is missing in `h1 { color green; }`?

<details><summary>Answer</summary>

1. `body { background-color: lightyellow; }`, or any yellow you like.
2. All three.
3. The colon after `color`.

</details>

## Check yourself

1. Which part of a rule picks the tags?
2. Does a rule change the page's words?

<details><summary>Answer</summary>

1. The name before `{`.
2. No. It changes how they look.

</details>

## Try it outside the lesson

Today, pick two colors that are easy to read together, such as dark text on a light background, and try them in the pad.

**Worth keeping:** HTML says what each piece is, and a CSS rule says how it looks.

## Where this goes next

- [Your page, in a file](./04-your-page.md)

## Sources and credits

The explanations and the exercises are original. The rules follow MDN's page on CSS. Listed in the front matter and in [Credits](../../../credits.md).
