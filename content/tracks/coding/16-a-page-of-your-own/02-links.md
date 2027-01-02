---
id: coding.a-page-of-your-own.links
title: "Links: a way to another page"
summary: "Add a link: the words the reader sees, and the address it goes to."
level: 2
tags: [coding, web, html, links]
track: coding
unit: a-page-of-your-own
prerequisites: [coding.a-page-of-your-own.tags]
sims: [page-pad]
sources:
  - { title: "MDN Web Docs, Creating links", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Creating_links", license: "CC BY-SA 2.5, reference only", use: reference }
  - { title: "W3C, Understanding Success Criterion 2.4.4, Link Purpose", url: "https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html", license: "W3C Document License, reference only", use: reference }
  - { title: "FTC, How To Recognize and Avoid Phishing Scams", url: "https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams", license: "Public domain (US government work)", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - add a link to a page
> - tell the words of a link apart from its address
> - write link words that say where the link goes

## From earlier lessons

- From [Tags: naming the pieces of a page](./01-tags.md), unit 13: a tag opens a piece, and the same tag with a slash closes it.

What closes a <p> tag?

<details><summary>Answer</summary>

</p>

</details>

## Start here

A sign in a library says "Children's books" and has an arrow. What does the sign give you: the books, or the way to them? You already know this one: the way.

## The common wrong idea

"The blue words are the address."

It feels right because you tap the words and you arrive. The words and the address are two separate things. The words are for the reader. The address is for the browser, and the reader often never sees it.

## The idea

A **link** has two parts: the words a reader sees, and the **address** where it goes.

```text
<p>Read <a href="https://science.nasa.gov/mars/">NASA's page about Mars</a>.</p>
```

- `<a` opens a link.
- `href="..."` holds the address, between quote marks.
- `NASA's page about Mars` is what the reader sees.
- `</a>` closes the link.

A full address starts with `https://`. Without it, the browser looks for a file of your own with that name.

Choose words that say where the link goes. "Click here" tells the reader nothing, and someone who listens to the page may hear only the link's words.

## Play with it

[![Page pad simulation, write a web page and see it](../../../sims/page-pad/preview.png)](../../../sims/page-pad/index.html?mode=links)

Open the sim: [Page pad: links](../../../sims/page-pad/index.html?mode=links)

Try this:
1. Add a link to a site you know, inside a new paragraph.
2. Look at the list of links under the page. It shows each link's words and address.
3. Change the words and leave the address. What changed on the page?
4. Press **Check my work**.

Links don't open from the pad, so you can try any address safely.

On a real page, the words can say one thing and the address another. Before you follow a link someone sends you, check where it goes. If you already followed one and typed a password there, change that password now. Under 18, tell an adult. As an adult, contact the company the account is with through an address or phone number you already know. It happens to careful people too.

## Worked example

You want the words "Our library" to lead to `https://library.example/`.

1. Write the words: `Our library`.
2. Put the link tags around them: `<a>Our library</a>`.
3. Add the address inside the opening tag: `<a href="https://library.example/">Our library</a>`.

## Your turn (faded example)

Fill in the blanks.

```text
<a ______="https://birds.example/">Birds near us______
```

<details><summary>Answer</summary>

`href` and `</a>`.

</details>

## Say why

Why can a link's words mislead you? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The words are only for the reader.
- The address inside the tag alone decides where it goes.

</details>

## Practice

1. In `<a href="https://maps.example/">The park map</a>`, what does the reader see?
2. Rewrite `<a href="https://maps.example/">click here</a>` with better words.
3. A link's address is `maps.example` with no `https://`. What is likely to go wrong?

<details><summary>Answer</summary>

1. The words "The park map".
2. For example, `<a href="https://maps.example/">Map of the park</a>`.
3. The browser looks for a file of yours called `maps.example` and doesn't find it.

</details>

## Check yourself

1. What are the two parts of a link?
2. Where does the address go?

<details><summary>Answer</summary>

1. The words and the address.
2. Inside the opening tag, after `href=`, between quote marks.

</details>

## Try it outside the lesson

Today, on a computer, rest the pointer on a link without clicking, and read the address the browser shows.

**Worth keeping:** a link's words are for the reader, and its address decides where it really goes.

## Where this goes next

- [Style rules: how a page looks](./03-style-rules.md)

## Sources and credits

The explanations and the exercises are original. The tags follow MDN's page on links, and the advice on link words follows the W3C's guidance. The advice on links people send you follows the FTC's page on phishing (checked January 1, 2027). Listed in the front matter and in [Credits](../../../credits.md).
