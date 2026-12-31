// tools/inspector.test.mjs - The practice inspector's page and console: what it answers, what it refuses, and that every exercise can be finished.
import test from "node:test"
import assert from "node:assert/strict"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
require("../content/sims/inspector/page.js")
require("../content/sims/inspector/tasks.js")
const { Page } = globalThis.Inspector, TASKS = globalThis.INSPECTOR_TASKS

test("the console answers the lines the lesson teaches", () => {
  const page = new Page()
  const say = (line) => page.run(line)
  assert.equal(say("2 + 2").value, "4")
  assert.equal(say("(2 + 3) * 4").value, "20")
  assert.equal(say("document.title").value, '"Bake sale"')
  say('document.title = "Mine"')
  assert.equal(page.title, "Mine")
  assert.equal(say('document.querySelectorAll("li").length').value, "3")
  assert.equal(say('document.querySelectorAll("img").length').value, "0")
  assert.equal(say('document.querySelector("h1").textContent').value, '"Maple Street Bake Sale"')
  say('document.querySelector("#title").style.color = "teal"')
  assert.equal(page.find("#title")[0].styles.find((s) => s[0] === "color")[1], "teal")
  say('document.body.style.background = "lightyellow"')
  assert.equal(page.background, "lightyellow")
})

test("mistakes read as a browser's do", () => {
  const page = new Page()
  assert.equal(page.run("scroe + 1").error, "Uncaught ReferenceError: scroe is not defined")
  assert.equal(page.run('document.querySelector("h9").textContent').error, "Uncaught TypeError: Cannot read properties of null (reading 'textContent')")
  assert.match(page.run("2 +").error, /SyntaxError/)
  assert.match(page.run("score()").error, /is not a function/)
})

test("nothing typed reaches the real page or the network", () => {
  const page = new Page()
  for (const line of ["alert(1)", "window.location", "fetch('https://example.com')", "eval('1')", "constructor.constructor('return 1')()", "document.cookie = 'a=1'", "this"]) {
    const out = page.run(line)
    assert.ok(out.error || out.value === "undefined" || out.value === '"a=1"', `${line}: ${JSON.stringify(out)}`)
  }
  page.run('document.body.style.background = "url(https://example.com/x.png)"')
  assert.equal(page.background, "")
  assert.equal(page.setStyle(page.find("#title")[0], "color", "red; background: url(x)"), false)
  assert.equal(page.setStyle(page.find("#title")[0], "position", "fixed"), false)
})

test("the broken button reports its error, and works once its onclick is corrected", () => {
  const page = new Page(), button = page.find("#add")[0]
  assert.equal(page.press(button).error, "Uncaught ReferenceError: addScore is not defined")
  page.setAttr(button, "onclick", "addPoint()")
  page.press(button); page.press(button); page.press(button)
  assert.equal(page.score, 3)
  assert.equal(page.find("#count")[0].text, "Cupcakes sold: 3")
  page.reload()
  assert.equal(page.find("#add")[0].attrs.onclick, "addScore()")
  assert.equal(page.score, 0)
})

test("every exercise starts undone and can be finished", () => {
  const fresh = () => { const page = new Page(); return { page, picked: new Set(), text: 0, style: 0, off: 0, undone: 0, presses: 0, said: [], errors: [] } }
  for (const [name, task] of Object.entries(TASKS)) for (const step of task.steps) assert.equal(Boolean(step.ok(fresh())), false, `${name}: "${step.say}" is done before anything is`)
  const log = fresh(), { page } = log
  const say = (line) => { log.said.push(line); const out = page.run(line); if (out.error) log.errors.push(out.error) }
  log.picked.add("title"); log.text = 1; log.style = 1; log.off = 1; log.undone = 1
  assert.ok(TASKS.first.steps.every((s) => s.ok(log)))
  for (const line of ["2 + 2", "document.title", 'document.title = "Mine"', 'document.querySelectorAll("li").length', 'document.body.style.background = "lightyellow"', "scroe + 1"]) say(line)
  assert.ok(TASKS.console.steps.every((s) => s.ok(log)))
  const button = page.find("#add")[0]
  log.presses++; log.errors.push(page.press(button).error); say("addPoint")
  page.setAttr(button, "onclick", "addPoint();")
  for (let i = 0; i < 3; i++) page.press(button)
  assert.ok(TASKS.fix.steps.every((s) => s.ok(log)))
})
