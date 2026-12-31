// tools/tests/sim-pages.test.mjs - A simulation's page holds no script of its own: bright serves them under a rule that runs only files, so
// one written inside the page never starts, and the page stays blank. Run: node --test tools/tests/sim-pages.test.mjs

import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"

const folder = new URL("../../content/sims/", import.meta.url)

test("every simulation page runs only scripts in files, and each file is there", () => {
  const pages = readdirSync(folder).filter((name) => existsSync(new URL(`${name}/index.html`, folder)))
  assert.ok(pages.length > 100)
  for (const name of pages) {
    const page = readFileSync(new URL(`${name}/index.html`, folder), "utf8")
    for (const [, attributes, words] of page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const src = /\bsrc="([^"]+)"/.exec(attributes)?.[1]
      assert.ok(src && !words.trim(), `${name} has a script written inside its page`)
      assert.ok(existsSync(new URL(src, new URL(`${name}/`, folder))), `${name} asks for ${src}, which isn't there`)
    }
    assert.doesNotMatch(page, /<[^>]+\son[a-z]+\s*=/i, `${name} has a script in an attribute`)
  }
})
