// tools/sim-previews.mjs - Takes a preview.png of every sim (and the topic map) so GitHub can show a picture.
//
// GitHub strips <iframe> tags, so each lesson links a screenshot of the sim instead
// (see templates/lesson.md). The Quartz site turns that link back into the live sim.
//
// Usage (from the repository root):
//   node tools/sim-previews.mjs            screenshot every sim
//   node tools/sim-previews.mjs gps map   screenshot only the ones named ("map" is the topic map)
//
// Needs Playwright with Chromium: `npm i --no-save playwright && npx playwright install chromium`.
import { readdirSync, existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"

// The size every preview uses, so lessons look the same everywhere
const WIDTH = 1200
const HEIGHT = 750

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const simsDir = join(root, "content/sims")

// Load Playwright late so the error message can explain how to install it
let chromium
try {
  ;({ chromium } = createRequire(import.meta.url)("playwright"))
} catch {
  console.error("Playwright is missing. Run: npm i --no-save playwright && npx playwright install chromium")
  process.exit(1)
}

// A sim is any folder in content/sims that has an index.html ("lib" holds shared files).
// "map" is the topic map: its viewer lives at content/map/view and its picture at content/map/preview.png.
const targets = readdirSync(simsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(simsDir, d.name, "index.html")))
  .map((d) => ({ name: d.name, page: `sims/${d.name}/index.html`, out: join(simsDir, d.name, "preview.png") }))
targets.push({ name: "map", page: "map/view/index.html", out: join(root, "content/map/preview.png") })
const wanted = process.argv.slice(2)
const chosen = wanted.length ? targets.filter((t) => wanted.includes(t.name)) : targets

// Serve content/ over http so pages that fetch files (the map loads graph.json) work too
const contentDir = join(root, "content")
const server = createServer((req, res) => {
  try {
    const path = join(contentDir, decodeURIComponent(new URL(req.url, "http://x").pathname))
    const type = path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : path.endsWith(".json") ? "application/json" : "application/octet-stream"
    res.writeHead(200, { "content-type": type })
    res.end(readFileSync(path))
  } catch {
    res.writeHead(404)
    res.end()
  }
})
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
const base = `http://127.0.0.1:${server.address().port}`

const browser = await chromium.launch()
// Light theme at 1x, so every preview matches the lesson's default look
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
  colorScheme: "light",
})

for (const target of chosen) {
  await page.goto(`${base}/${target.page}`)
  await page.waitForLoadState("load")
  await page.waitForTimeout(1200) // let the sketch draw its first frames
  await page.screenshot({ path: target.out, clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT } })
  console.log(`✓ ${target.name} -> ${target.out.replace(root + "/", "")}`)
}

await browser.close()
server.close()
