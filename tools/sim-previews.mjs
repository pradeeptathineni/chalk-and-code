// tools/sim-previews.mjs - Takes a preview.png of every sim so lessons can show a picture on GitHub.
//
// GitHub strips <iframe> tags, so each lesson links a screenshot of the sim instead
// (see templates/lesson.md). The Quartz site turns that link back into the live sim.
//
// Usage (from the repository root):
//   node tools/sim-previews.mjs            screenshot every sim
//   node tools/sim-previews.mjs gps adder  screenshot only the sims named
//
// Needs Playwright with Chromium: `npm i --no-save playwright && npx playwright install chromium`.
import { readdirSync, existsSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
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

// A sim is any folder in content/sims that has an index.html ("lib" holds shared files)
const all = readdirSync(simsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(simsDir, d.name, "index.html")))
  .map((d) => d.name)
const wanted = process.argv.slice(2)
const sims = wanted.length ? all.filter((name) => wanted.includes(name)) : all

const browser = await chromium.launch()
// Light theme at 1x, so every preview matches the lesson's default look
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
  colorScheme: "light",
})

for (const name of sims) {
  await page.goto(pathToFileURL(join(simsDir, name, "index.html")).href)
  await page.waitForLoadState("load")
  await page.waitForTimeout(1200) // let the sketch draw its first frames
  await page.screenshot({ path: join(simsDir, name, "preview.png"), clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT } })
  console.log(`✓ ${name}/preview.png`)
}

await browser.close()
