---
id: coding.a-page-of-your-own.your-page
title: "Your page, in a file"
summary: "Put a whole page together, save it as a file on your computer, and open it in a browser."
level: 2
tags: [coding, web, html, files, safety]
track: coding
unit: a-page-of-your-own
prerequisites: [coding.a-page-of-your-own.style-rules, coding.a-programmers-tools.editor-and-tests, coding.a-programmers-tools.the-browser-inspector]
sims: [page-pad]
sources:
  - { title: "MDN Web Docs, Publishing your website", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Publishing_your_website", license: "CC BY-SA 2.5, reference only", use: reference }
  - { title: "FTC, What Info Is Personal? (lesson)", url: "https://consumer.ftc.gov/system/files/consumer_ftc_gov/pdf/WhatInfoIsPersonal-Lesson-508.pdf", license: "Public domain (US government work)", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - put a title, a heading, paragraphs, a link, and rules into one page
> - save the page as a file and open it in a browser
> - say who can see it, and what to leave out

## From earlier lessons

- From [Style rules: how a page looks](./03-style-rules.md), unit 13: HTML says what each piece is, and a CSS rule says how it looks.
- From [An editor, and running your tests](../12-a-programmers-tools/02-editor-and-tests.md), unit 12: a change is in the file only after you save it.
- From [The browser's inspector](../12-a-programmers-tools/04-the-browser-inspector.md), unit 12: your browser works on its own copy of a page.

You edit the page file but don't save. What does a reload show?

<details><summary>Answer</summary>

The old page.

</details>

## Start here

You draw a picture at your kitchen table. Can a stranger in another town see it? You already know this one: no, not unless someone sends it out.

A page you save on your computer is like that.

## The common wrong idea

"Once I've made a web page, it's on the internet."

It feels right because it opens in the same browser as every other page. A file on your computer is only there. Other people can see it after someone **publishes** it, which means putting a copy on a computer that sends it to visitors.

## The idea

A web page is a text **file** whose name ends in `.html`, and any browser can open it.

A whole page has these parts:

```text
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Frogs</title>
  <style>
    h1 { color: green; }
  </style>
</head>
<body>
  <h1>Frogs</h1>
  <p>Frogs start life as eggs in water.</p>
</body>
</html>
```

`<!doctype html>` says this is a modern page. `<meta charset="utf-8">` tells the browser how the letters were saved, so an é or a curly apostrophe shows as you typed it. The `head` holds what is about the page: its title, which shows on the browser's tab, and its rules. The `body` holds what the reader sees.

## Play with it

[![Page pad simulation, write a web page and see it](../../../sims/page-pad/preview.png)](../../../sims/page-pad/index.html?mode=page)

Open the sim: [Page pad: your own page](../../../sims/page-pad/index.html?mode=page)

Try this:
1. Give the page a title, a heading, and two paragraphs about something you like.
2. Add a link and at least one rule.
3. Press **Check my work**.
4. Press **Copy all**.

**Leave out** your full name, your address, the street you live on, your school, your phone number, and your passwords. Don't add photos or details about other people without asking them.

## Worked example

Turning the pad's page into a file on a computer:

First, make the computer show the endings of file names, such as `.txt`. On Windows, open File Explorer and choose **View**, **Show**, **File name extensions**. On a Mac, in Finder choose **Finder**, **Settings**, **Advanced**, and turn on **Show all filename extensions**.

1. Open a plain text editor: Notepad on Windows. On a Mac, open TextEdit, choose **File**, **New**, then **Format**, **Make Plain Text**.
2. Paste the page.
3. Save it with the name `my_page.html`. The ending matters: `.txt` would open as plain words. If the Mac asks which ending, choose **Use .html**.
4. Double-click the file. It appears in your browser, with your title on the tab.

**Keep a copy** in a lesson's pad gives you the text as `my_page.txt`. Rename it to `my_page.html`. The computer asks if you are sure about changing the ending: on Windows say **Yes**, and on a Mac choose **Use .html**.

To change the page later, open the file from the editor, because double-clicking opens the browser. On Windows, right-click the file and choose **Open with**, **Notepad**. On a Mac, in TextEdit choose **File**, **Open**, pick the file, click **Show Options**, turn on **Ignore rich text commands**, and click **Open**.

No computer today? The pad keeps your page in your notebook, and the steps will work whenever you have one.

## Your turn (faded example)

Fill in the blanks.

```text
The name of a page file ends in ______.
The words on the browser's tab come from the ______ tag.
What the reader sees goes inside the ______ tag.
```

<details><summary>Answer</summary>

`.html`, `title`, and `body`.

</details>

## Say why

Why can't other people see the page on your computer? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It is a file on one computer.
- They see it only when a copy is on a computer that sends it to them.

</details>

## Practice

1. You change the file in the editor, but the browser shows the old page. What two things do you do?
2. A friend asks for your page. What could you send them?
3. Which of these should stay off a page: a favorite animal, your school's name, a recipe?

<details><summary>Answer</summary>

1. Save the file, then reload the page in the browser.
2. The `.html` file itself, if an adult agrees when you are under 18.
3. Your school's name.

</details>

## Check yourself

1. Who can see a page saved only on your computer?
2. What does publishing a page mean?

<details><summary>Answer</summary>

1. People who use that computer, or whom you send the file.
2. Putting a copy on a computer that sends it to visitors.

</details>

## Try it outside the lesson

Today, save your page as a file and open it, or write down the three things you want on it if you have no computer.

**Worth keeping:** a page is a text file, and it stays yours until someone publishes it.

If you want to publish one day, ask an adult first when you are under 18, and check the age rule of the company that would publish it. If something private is already on a published page, take the page down and tell an adult or someone you trust. Copies may remain, and it happens to people of any age.

## Where this goes next

- [The Coding track](../index.md)

## Sources and credits

The explanations and the exercises are original. The note on publishing follows MDN, and what to leave out follows the FTC's lesson (both checked January 1, 2027). Listed in the front matter and in [Credits](../../../credits.md).
