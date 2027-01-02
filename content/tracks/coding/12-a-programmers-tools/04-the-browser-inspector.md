---
id: coding.a-programmers-tools.the-browser-inspector
title: "The browser's inspector"
summary: "Open the tools built into every desktop browser to see what a web page is made of, change it on your own screen, and run a line of JavaScript."
level: 3
tags: [coding, tools, browser, html, javascript]
track: coding
unit: a-programmers-tools
prerequisites: [coding.a-programmers-tools.version-control, coding.making-things-move.drawing-with-code, coding.when-things-go-wrong.hunting-bugs, coding.when-things-go-wrong.reading-errors]
sims: [inspector]
sources:
  - { title: "MDN Web Docs, What are browser developer tools?", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Tools_and_setup/What_are_browser_developer_tools", license: "CC BY-SA 2.5, reference only", use: reference }
  - { title: "Chrome for Developers, How Chrome DevTools helps to defend against self-XSS attacks", url: "https://developer.chrome.com/blog/self-xss", license: "reference only", use: reference }
  - { title: "FTC, How To Recover Your Hacked Email or Social Media Account", url: "https://consumer.ftc.gov/articles/how-recover-your-hacked-email-or-social-media-account", license: "Public domain (US government work)", use: reference }
  - { title: "Chrome DevTools documentation", url: "https://developer.chrome.com/docs/devtools", license: "CC BY 4.0, reference only", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - open the inspector in a desktop browser
> - find the piece of a page that draws any part of it, and change it on your own screen
> - run JavaScript in the console and read its error messages
> - explain why changing a page this way changes nothing for anyone else

## From earlier lessons

- From [Version control: never lose working code](./03-version-control.md), unit 12: commit small and often, because what you never committed may be gone for good.
- From [Drawing with code](../07-making-things-move/01-drawing-with-code.md), unit 7: a program can say what a page draws and where.
- From [Hunting bugs](../10-when-things-go-wrong/03-hunting-bugs.md), unit 10: say what should happen, then look for the first place where it does not.
- From [Errors are messages, not verdicts](../10-when-things-go-wrong/01-reading-errors.md), unit 10: an error message names what failed.

What do you look at when an error appears?

<details><summary>Answer</summary>

The line that says what failed.

</details>

## Start here

A friend draws a mustache on a photocopy of your drawing. Does your own drawing have a mustache now? You already know this one: no.

Every web page you have ever looked at arrived as text: instructions your browser read and turned into the page. The browser still has that text, and it will show it to you. Every desktop browser has a set of tools for looking inside any page, built in and free. Web developers have them open all day.

The real tools are in desktop and laptop browsers: Chrome, Edge, Firefox, and Safari. Phone and tablet browsers leave them out. So this lesson comes with a practice inspector that works on any screen, and everything in it can be done again on a real page when you are at a computer.

## The common wrong idea

"If I change a website with the inspector, I've hacked it."

It feels right because the page really does change in front of you. What you change is **your browser's copy**. The page was sent to your computer, and the copy is yours to poke at. The website's own files, on its own computer far away, are untouched. Reload and your changes are gone. Nobody else ever saw them. That is why it is a safe place to experiment, and also why a screenshot of a web page proves nothing by itself.

## The idea

**Opening it.** Right-click anything on a page and choose **Inspect**. Or press **F12**, or Ctrl+Shift+I, on Windows and Linux, and Cmd+Option+I on a Mac. In Safari, first turn on "Show features for web developers" in the Advanced settings. A panel opens with several tabs. Two matter today.

**Elements** (Firefox calls it Inspector) shows what the page is made of. A page is written in a language called **HTML**: pieces called **elements**, one inside another, like folders inside folders. A heading is an element. A paragraph is an element. A whole menu is an element with a link element for each entry inside it.

```text
<h1>Unit 12: A programmer's tools</h1>
<p>Knowing a language is <strong>half</strong> of programming.</p>
```

`<h1>` opens a top-level heading and `</h1>` closes it. `<p>` is a paragraph. `<strong>` marks strong words, inside the paragraph.

- Move the pointer over a line in the panel and the browser lights up that piece of the page.
- Double-click the text in an element and type. The page changes at once.
- Beside it, the **Styles** list shows the rules that set the element's color, size, and spacing, in a second language called **CSS**. Click a value and change it. Clear a rule's check box to switch it off.

**Console** is a place to type JavaScript, the language browsers run, one line at a time. It is also where a page's error messages appear. They read like Python's: a kind, a message, a file, and a line number.

```text
> 2 + 2
4
> document.title
"The browser's inspector"
> document.body.style.background = "lightyellow"
"lightyellow"
```

`document` is the page, as something your code can ask questions of and change. That last line is what every interactive page does all day: JavaScript changing the page while you look at it. [Making things move in JavaScript](../07-making-things-move/index.md) is written in this language.

**A rule for the console.** Only type what you understand. If a website, a message, or a stranger tells you to paste something into the console, don't. A line pasted there runs with your sign-in on that site, and it can hand your account to someone else. If you already pasted one, change your password, sign out of that site on every device, and tell someone you trust (under 18, an adult). It happens to people of any age.

## Play with it

[![Practice inspector simulation, change your copy of a page](../../../sims/inspector/preview.png)](../../../sims/inspector/index.html?mode=first)

Open the sim: [Practice inspector](../../../sims/inspector/index.html?mode=first)

The practice inspector is a small made-up page with its own **Elements** and **Console**, so it works on a phone too.

Try this:
1. Tap the heading on the page. Its line lights up in **Elements**.
2. Change the heading's text to something of your own.
3. In **Styles**, change the `color`. Then switch a rule off with its check box and watch the page.
4. Press **Reload the page**. What is left of your changes?
5. Open the **Console**. Type `2 + 2`, then `document.title`, then `document.title = "Mine"`, and look at the tab above the page.

Then talk to the page from the Console, one line at a time: [Practice inspector, talk to the page](../../../sims/inspector/index.html?mode=console)

On a desktop browser, do the same to this page: right-click the lesson's title, choose Inspect, change it, and reload.

## Worked example

A button on a page you are making does nothing when clicked. The inspector finds out why in three looks.

1. **Console first.** Open it and click the button. A red line appears:

```text
Uncaught ReferenceError: addScore is not defined
    at HTMLButtonElement.onclick (game.html:14)
```

Read it from the top, as JavaScript puts the message first: a name that doesn't exist, `addScore`, used at line 14 of `game.html`. It is Python's `NameError` under another name.

2. **Elements next.** Inspect the button. It says `onclick="addScore()"`.
3. **Then the code.** The function in the file is called `addPoint`. A name was changed in one place and not the other.

Do it yourself on the bake sale page, where the same slip is waiting: [Practice inspector, why does the button do nothing?](../../../sims/inspector/index.html?mode=fix)

The same method as the bug-hunting lesson, with a different tool: make it happen, read the message, go to the line, compare what you expected with what is there.

## Your turn (faded example)

Fill in the missing words.

```text
To see what a part of a page is made of, right-click it and choose ______.
The ______ tab shows the page's elements. The ______ tab runs JavaScript and shows errors.
Changes made here last until you ______ the page, and are seen by ______.
```

<details><summary>Answer</summary>

Inspect. Elements (or Inspector). Console. Reload. Nobody else.

</details>

## Say why

Why doesn't changing a page in the inspector change the website? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Your browser holds its own copy of the page.
- The website's files are on another computer.

</details>

## Practice

1. Open the inspector on any news site. Find the element that holds the main headline. What kind of element is it?
2. In the console, type `document.querySelectorAll("a").length`. What does the number count? Try `"img"` in place of `"a"`.
3. Change a headline on a page to something silly and show someone. Then explain to them why a screenshot of a web page isn't proof of what the site said.
4. In the console, type `scroe + 1`. What kind of error is it? Which Python error is it like?
5. A video says "paste this into your console for free game coins". What should you do, and why?

<details><summary>Answer</summary>

1. Usually `h1`, the top-level heading. Some sites use `h2` or a link inside a heading.
2. The number of links on the page. With `"img"`, the number of pictures.
3. Anyone can change their own copy of a page in seconds, so a picture of a page shows only what one browser was made to display.
4. `ReferenceError: scroe is not defined`. It is like Python's `NameError`.
5. Don't. Code pasted into the console runs as you on that site and can take over your account. No real offer works that way.

</details>

## Check yourself

1. How do you open the inspector on a part of a page?
2. What are the three languages a web page is made of, and what is each for?
3. Who sees a change you make with the inspector?

<details><summary>Answer</summary>

1. Right-click it and choose Inspect, or press F12.
2. HTML for what is on the page, CSS for how it looks, JavaScript for what it does.
3. Only you, until you reload.

</details>

## Try it outside the lesson

Today, open the practice inspector, change one word on the page, reload, and see what is left of your change.

**Worth keeping:** the inspector changes only your browser's copy, and you never paste into the console what you don't understand.

## Where this goes next

- [AI assistants: a tool to check, not to trust](./05-ai-assistants.md)

## Sources and credits

The explanations and the exercises are original. The console warning follows Chrome's How Chrome DevTools helps to defend against self-XSS attacks, and what to do afterward follows the FTC's How To Recover Your Hacked Email or Social Media Account (both checked January 1, 2027). Listed in the front matter and in [Credits](../../../credits.md).
