---
id: coding.a-page-of-your-own.tags
title: "Tags: naming the pieces of a page"
summary: "Write a heading and paragraphs in HTML, and watch them become a web page."
level: 2
tags: [coding, web, html]
track: coding
unit: a-page-of-your-own
prerequisites: [coding.a-programmers-tools.the-browser-inspector]
sims: [page-pad]
sources:
  - { title: "MDN Web Docs, Basic HTML syntax", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax", license: "CC BY-SA 2.5, reference only", use: reference }
  - { title: "MDN Web Docs, Headings and paragraphs", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Headings_and_paragraphs", license: "CC BY-SA 2.5, reference only", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - write a heading and a paragraph that a browser understands
> - say which tag opens a piece and which closes it
> - find a tag that was left open

## From earlier lessons

- From [The browser's inspector](../12-a-programmers-tools/04-the-browser-inspector.md), unit 12: the inspector shows each piece of a page with its tags.

Where can you see what a page is made of?

<details><summary>Answer</summary>

In the browser's inspector.

</details>

## Start here

A page of a newspaper has big words at the top and small words under them. Which is the headline? You already know this one: the big words at the top.

A browser has to be told which words are which. You tell it by writing a short label before and after them.

## The common wrong idea

"If it looks like a heading when I type it, the browser will show a heading."

It feels right because in a message to a friend, a short line on its own looks like a title. A browser doesn't guess. It runs your lines together unless you say what each one is.

## The idea

A web page is text, and **tags** say what each piece of it is. A tag is a name between `<` and `>`. The language of these tags is called **HTML**.

```text
<h1>My garden</h1>
<p>Beans grow up a stick.</p>
```

`<h1>` opens a heading. `</h1>` closes it: the same name with a slash. `<p>` opens a paragraph and `</p>` closes it. The words between the two are what the reader sees. The tags themselves don't show.

It is like putting labeled boxes around things when you move house: the label says what is inside, and the box has a start and an end.

## Play with it

[![Page pad simulation, write a web page and see it](../../../sims/page-pad/preview.png)](../../../sims/page-pad/index.html?mode=tags)

Open the sim: [Page pad: tags](../../../sims/page-pad/index.html?mode=tags)

Try this:
1. Change the words inside `<h1>` and watch the page.
2. Delete `</h1>` and look at what happens to the paragraph. Read what the pad says, then put it back.
3. Add a second paragraph with its own `<p>` and `</p>`.
4. Press **Check my work**.

## Worked example

You want a page that says "Soup night" as its heading and "Bring a bowl." under it.

1. The heading goes between the heading tags: `<h1>Soup night</h1>`.
2. The sentence goes between the paragraph tags: `<p>Bring a bowl.</p>`.
3. Read it back. Each tag that opens has a partner that closes, so the page is finished.

## Your turn (faded example)

Fill in the blanks.

```text
<h1>Pet show______
<p>Saturday at two.______
```

<details><summary>Answer</summary>

`</h1>` on the first line and `</p>` on the second.

</details>

## Say why

Why does a piece of text need a tag on both sides? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The browser can't guess what the text is.
- The pair says where it starts, what it is, and where it ends.

</details>

## Practice

1. Write the line that makes "Lost cat" a heading.
2. What is wrong with `<p>Hello<p>`?
3. Type two lines with no tags at all into the pad. What happens to them?

<details><summary>Answer</summary>

1. `<h1>Lost cat</h1>`
2. The closing tag has no slash. It should be `</p>`.
3. They join into one line, because nothing says they are separate pieces.

</details>

## Check yourself

1. What does a tag do?
2. How is a closing tag different from an opening tag?

<details><summary>Answer</summary>

1. It says what a piece of the page is.
2. It has a slash before the name.

</details>

## Try it outside the lesson

Today, look at any printed page and point to what would be the heading and what would be the paragraphs.

**Worth keeping:** a tag opens a piece, and the same tag with a slash closes it.

## Where this goes next

- [Links: a way to another page](./02-links.md)

## Sources and credits

The explanations and the exercises are original. The tags follow MDN's pages on HTML. Listed in the front matter and in [Credits](../../../credits.md).
