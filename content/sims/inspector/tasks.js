// inspector/tasks.js - The exercises for the practice inspector, picked with ?mode=NAME. Each step checks what was really done.
(() => {
  const said = (log, re) => log.said.some((line) => re.test(line));
  globalThis.INSPECTOR_TASKS = {
    free: { title: "Practice inspector", task: "A made-up web page with its Elements and its Console. Tap a piece of the page to inspect it.", tab: "elements", steps: [] },
    first: {
      title: "Practice inspector: change your copy of a page",
      task: "Tap a piece of the page to inspect it. Then change what it says and how it looks, and reload.",
      tab: "elements",
      steps: [
        { say: "Inspect the heading: tap <strong>Maple Street Bake Sale</strong> on the page", ok: (log) => log.picked.has("title") },
        { say: "Change the heading's text to something of your own", ok: (log) => log.text > 0 },
        { say: "Change a value in Styles, such as the heading's <code>color</code>", ok: (log) => log.style > 0 },
        { say: "Switch a rule off with its check box and watch the page", ok: (log) => log.off > 0 },
        { say: "Press <strong>Reload the page</strong>. What is left of your changes?", ok: (log) => log.undone > 0 },
      ],
      done: "Every change was in your copy of the page. The site never heard about it, and a reload brought its version back.",
    },
    console: {
      title: "Practice inspector: talk to the page",
      task: "Open the Console and type each line. The page is an object called document that your code can ask questions of and change.",
      tab: "console",
      steps: [
        { say: "Try some arithmetic: <code>2 + 2</code>", ok: (log) => said(log, /^\d+\s*[-+*/]\s*\d+/) },
        { say: "Ask for the tab's name: <code>document.title</code>", ok: (log) => said(log, /^document\.title;?$/) },
        { say: "Change it: <code>document.title = \"Mine\"</code>, then look at the tab above the page", ok: (log) => said(log, /^document\.title\s*=/) && log.page.title !== "Bake sale" },
        { say: "Count the list items: <code>document.querySelectorAll(\"li\").length</code>", ok: (log) => said(log, /querySelectorAll\(\s*["']li["']\s*\)\.length/) },
        { say: "Color the page: <code>document.body.style.background = \"lightyellow\"</code>", ok: (log) => log.page.background !== "" },
        { say: "Make a spelling slip on purpose: <code>scroe + 1</code>. Read the red line", ok: (log) => log.errors.some((e) => /ReferenceError/.test(e)) },
      ],
      done: "JavaScript read the page and changed it while you watched. Every page that reacts to you is doing the same.",
    },
    fix: {
      title: "Practice inspector: why does the button do nothing?",
      task: "The Sold a cupcake button should add 1 to the count. Find out why it doesn't, and fix it in your copy.",
      tab: "console",
      steps: [
        { say: "Press <strong>Sold a cupcake</strong> on the page", ok: (log) => log.presses > 0 },
        { say: "Read the red line in the Console. Which name doesn't exist?", ok: (log) => log.errors.some((e) => /addScore is not defined/.test(e)) },
        { say: "In the Console, type <code>addPoint</code> to check that the real function is there", ok: (log) => said(log, /^addPoint;?$/) },
        { say: "In Elements, inspect the button and correct its <code>onclick</code>", ok: (log) => log.page.find("#add")[0]?.attrs?.onclick.replace(/[\s;]/g, "") === "addPoint()" },
        { say: "Press the button until the page says 3 cupcakes are sold", ok: (log) => log.page.score >= 3 && log.page.find("#add")[0]?.attrs?.onclick.replace(/[\s;]/g, "") === "addPoint()" },
      ],
      done: "Make it happen, read the message, go to the line, compare the two names. To fix it for everyone, the same change has to go into the site's own file.",
    },
  };
})();
