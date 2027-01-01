// page-pad/starters.js - The page each lesson starts with, picked by ?mode= in the address, and what "Check my work" asks.

(() => {
  const closed = { say: "Every tag that opens is closed", kind: "tidy" };
  globalThis.PAGE_STARTERS = {
    free: {
      title: "Page pad: write a web page",
      task: "Write tags on one side and watch the page change on the other.",
      code: "<h1>My page</h1>\n<p>Write something here.</p>\n",
    },
    tags: {
      title: "Page pad: tags",
      task: "Make the heading your own, then add a second paragraph.",
      code: "<h1>My page</h1>\n<p>I am learning to make a web page.</p>\n",
      checks: [
        { say: "The <h1> heading says something of your own", kind: "own", tag: "h1", not: "My page" },
        { say: "There are at least two paragraphs, each with words", kind: "count", tag: "p", min: 2 },
        closed,
      ],
      done: "You wrote a page with a heading and two paragraphs.",
    },
    links: {
      title: "Page pad: links",
      task: "Add a link inside a paragraph. Its address starts with https://",
      code: "<h1>Things I like</h1>\n<p>I like looking at the planets.</p>\n",
      checks: [
        { say: "There is a link whose address starts with https://", kind: "address" },
        { say: "The link's words say where it goes, not \"click here\"", kind: "linkwords" },
        closed,
      ],
      done: "Your link has an address and words that say where it goes.",
    },
    style: {
      title: "Page pad: style rules",
      task: "Change the heading's color, then write a rule for the paragraph.",
      code: "<style>\n  h1 {\n    color: black;\n  }\n</style>\n\n<h1>My favorite season</h1>\n<p>I like autumn best.</p>\n",
      checks: [
        { say: "The rule for h1 gives it a color that isn't black", kind: "style", tag: "h1", property: "color", not: ["black", "#000", "#000000"] },
        { say: "There is a rule for p that sets a font-size", kind: "style", tag: "p", property: "font-size" },
        closed,
      ],
      done: "Your rules changed how the page looks and left its words alone.",
    },
    page: {
      title: "Page pad: your own page",
      task: "Make a whole page about something you like. Leave out your name, address, school, and phone number.",
      file: "my_page",
      code: "<!doctype html>\n<html>\n<head>\n  <meta charset=\"utf-8\">\n  <title>My page</title>\n  <style>\n  </style>\n</head>\n<body>\n  <h1></h1>\n  <p></p>\n</body>\n</html>\n",
      checks: [
        { say: "The <title> names your page", kind: "own", tag: "title", not: "My page" },
        { say: "There is an <h1> heading with words", kind: "count", tag: "h1", min: 1 },
        { say: "There are at least two paragraphs, each with words", kind: "count", tag: "p", min: 2 },
        { say: "There is a link whose address starts with https://", kind: "address" },
        { say: "There is at least one style rule", kind: "rule" },
        { say: "There is no email address or phone number on the page", kind: "private" },
        closed,
      ],
      done: "That is a whole page. Press Copy all or Keep a copy, and it is yours.",
    },
  };
})();
