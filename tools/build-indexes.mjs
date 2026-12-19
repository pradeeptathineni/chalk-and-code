#!/usr/bin/env node
// Reads every lesson's front matter, checks it, and writes the topic graph.
//
//   node tools/build-indexes.mjs          check + write data/graph.json and content/map/graph.json
//   node tools/build-indexes.mjs --check  check only (exit 1 on any problem)
//
// A lesson is any Markdown file under content/tracks/ whose front matter has an `id`.
// Graph format (shared with Ready, Secure, Go): {nodes:[{id,type,label}], edges:[{source,target,type}]}

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from "node:fs"
import { join, relative, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const require = createRequire(join(root, "site", "package.json"))
const matter = require("gray-matter")

const checkOnly = process.argv.includes("--check")
const schema = JSON.parse(readFileSync(join(root, "data/schema/lesson.schema.json"), "utf8"))
const LEVEL_NAMES = ["At rest", "Nudge", "Rolling", "Accelerating", "Orbit"]

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".md") ? [p] : []
  })
}

const problems = []
const lessons = []

// Catch unmatched inline math while allowing display math and code examples
function unmatchedMathLines(body) {
  const failures = []
  let inCode = false
  for (const [index, line] of body.split("\n").entries()) {
    if (/^\s*```/.test(line)) {
      inCode = !inCode
      continue
    }
    if (inCode) continue
    const inline = line.replace(/\$\$/g, "")
    if ((inline.match(/\$/g) ?? []).length % 2) failures.push(index + 1)
  }
  return failures
}

// Find math that GitHub shows wrongly. GitHub escapes markdown before it reads
// math, so "\;" renders as ";" and "\," as ",". Use \medspace, \thinspace or
// \square instead. Returns the line numbers that contain such math.
function escapedPunctuationMathLines(body) {
  const failures = []
  let inCode = false
  for (const [index, line] of body.split("\n").entries()) {
    if (/^\s*```/.test(line)) {
      inCode = !inCode
      continue
    }
    if (inCode) continue
    // Inline ($...$) and display ($$...$$) math on the same line
    const spans = line.match(/\$\$[^$]+\$\$|\$[^$]+\$/g) ?? []
    if (spans.some((span) => /\\[!-\/:-@[-`{-~]/.test(span))) failures.push(index + 1)
  }
  return failures
}

// Find raw <iframe> tags in a lesson body. GitHub strips them and shows the tag as
// text, so lessons link a sim's preview.png instead (see templates/lesson.md).
function rawIframeLines(body) {
  const failures = []
  let inCode = false
  for (const [index, line] of body.split("\n").entries()) {
    if (/^\s*```/.test(line)) {
      inCode = !inCode
      continue
    }
    if (!inCode && /<iframe\b/i.test(line)) failures.push(index + 1)
  }
  return failures
}

// List the sims a lesson body links to, such as "(../../../sims/gps/index.html?mode=a)" -> "gps"
function linkedSims(body) {
  const names = new Set()
  for (const match of body.matchAll(/\]\([^)\s]*sims\/([^/)\s]+)\/index\.html[^)]*\)/g)) names.add(match[1])
  return names
}

// Keep the known regressions covered even when lesson text changes
const mathExamples = [
  ["0 + 30 = 60$", true],
  ["00{,}000 \\times 0.07 = 21{,}000$", true],
  ["$30 + 30 = 60$", false],
  ["$300{,}000 \\times 0.07 = 21{,}000$", false],
]
for (const [example, invalid] of mathExamples) {
  if ((unmatchedMathLines(example).length > 0) !== invalid) {
    throw new Error(`Math delimiter regression example failed: ${example}`)
  }
}

const punctuationExamples = [
  ["$30 + (-30) = \\;?$", true],
  ["$a\\,b$", true],
  ["$$a\\!b$$", true],
  ["$30 + (-30) = \\square$", false],
  ["$a\\thinspace b$", false],
]
for (const [example, invalid] of punctuationExamples) {
  if ((escapedPunctuationMathLines(example).length > 0) !== invalid) {
    throw new Error(`Math punctuation regression example failed: ${example}`)
  }
}

const iframeExamples = [
  ['<iframe src="../../../sims/gps/index.html"></iframe>', true],
  ["[![GPS simulation](../../../sims/gps/preview.png)](../../../sims/gps/index.html)", false],
  ["```html\n<iframe></iframe>\n```", false],
]
for (const [example, invalid] of iframeExamples) {
  if ((rawIframeLines(example).length > 0) !== invalid) {
    throw new Error(`Raw iframe regression example failed: ${example}`)
  }
}
const simLinkExample = "Open the sim: [Latch lab](../../../sims/latch-lab/index.html?mode=sr) and [Gps](../../../sims/gps/index.html)"
if ([...linkedSims(simLinkExample)].sort().join() !== "gps,latch-lab") {
  throw new Error("Linked sims regression example failed")
}

for (const file of walk(join(root, "content/tracks"))) {
  const { data, content } = matter(readFileSync(file, "utf8"))
  if (!data.id) continue // track and unit landing pages
  const rel = relative(root, file)
  for (const line of unmatchedMathLines(content)) {
    problems.push(`${rel}:${line}: unmatched math delimiter`)
  }
  for (const line of escapedPunctuationMathLines(content)) {
    problems.push(`${rel}:${line}: math has a backslash before punctuation, which GitHub renders wrongly (use \\medspace, \\thinspace or \\square)`)
  }
  // Every sim named in the front matter must be linked in the body
  const linked = linkedSims(content)
  for (const sim of data.sims ?? []) {
    if (!linked.has(sim)) problems.push(`${rel}: front-matter sim "${sim}" is not linked in the lesson body`)
  }
  for (const key of schema.required) {
    if (!(key in data)) problems.push(`${rel}: missing "${key}"`)
  }
  if (!Number.isInteger(data.level) || data.level < 0 || data.level > 4) {
    problems.push(`${rel}: level must be an integer 0–4`)
  }
  for (const s of data.sources ?? []) {
    for (const k of ["title", "url", "license", "use"]) if (!s[k]) problems.push(`${rel}: a source is missing "${k}"`)
    if (s.use && !["copy", "adapt", "reference"].includes(s.use)) problems.push(`${rel}: source use "${s.use}" is not copy|adapt|reference`)
  }
  for (const sim of data.sims ?? []) {
    if (!existsSync(join(root, "content/sims", sim, "index.html"))) problems.push(`${rel}: sim "${sim}" not found in content/sims`)
  }
  lessons.push({ ...data, file: rel })
}

// Every page under content/ (lessons, the map, index pages) follows the sim picture rule:
// no raw <iframe>, and every linked preview picture exists and has a frame height in data/sims.json.
// The topic map's picture is "./preview.png" in content/map, and its manifest key is "map".
const simHeights = JSON.parse(readFileSync(join(root, "data/sims.json"), "utf8")).heights ?? {}
for (const file of walk(join(root, "content"))) {
  const body = matter(readFileSync(file, "utf8")).content
  const rel = relative(root, file)
  for (const line of rawIframeLines(body)) {
    problems.push(`${rel}:${line}: raw <iframe> tag, which GitHub does not show (link the sim's preview.png instead)`)
  }
  for (const match of body.matchAll(/!\[[^\]]*\]\((?:[^)\s]*sims\/([^/)\s]+)\/preview\.png|\.\/preview\.png)\)/g)) {
    const name = match[1] ?? "map"
    const picture = match[1] ? join(root, "content/sims", name, "preview.png") : join(dirname(file), "preview.png")
    if (!existsSync(picture)) problems.push(`${rel}: "${name}" has no preview.png (run node tools/sim-previews.mjs)`)
    if (!Number.isInteger(simHeights[name])) problems.push(`${rel}: "${name}" has no frame height in data/sims.json`)
  }
}

const ids = new Set()
for (const l of lessons) {
  if (ids.has(l.id)) problems.push(`${l.file}: duplicate id "${l.id}"`)
  ids.add(l.id)
}
for (const l of lessons) {
  for (const pre of l.prerequisites ?? []) {
    if (!ids.has(pre)) problems.push(`${l.file}: prerequisite "${pre}" is not a lesson id`)
  }
}

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"))
  process.exit(1)
}
console.log(`✓ ${lessons.length} lessons checked`)
if (checkOnly) process.exit(0)

// Build the graph.
const nodes = []
const edges = []
const seen = new Set()
const add = (node) => {
  if (!seen.has(node.id)) {
    seen.add(node.id)
    nodes.push(node)
  }
}

for (const l of lessons) {
  const trackId = `track.${l.track}`
  const unitId = `unit.${l.track}.${l.unit}`
  add({ id: trackId, type: "track", label: l.track })
  add({ id: unitId, type: "unit", label: l.unit })
  add({
    id: l.id,
    type: "lesson",
    label: l.title,
    level: l.level,
    levelName: LEVEL_NAMES[l.level],
    track: l.track,
    unit: l.unit,
    summary: l.summary,
    // Site path relative to the site root, without the .md extension.
    href: l.file.replace(/^content\//, "").replace(/\.md$/, ""),
  })
  edges.push({ source: unitId, target: trackId, type: "part-of" })
  edges.push({ source: l.id, target: unitId, type: "part-of" })
  for (const pre of l.prerequisites ?? []) edges.push({ source: pre, target: l.id, type: "prerequisite" })
  for (const sim of l.sims ?? []) {
    add({ id: `sim.${sim}`, type: "sim", label: sim, href: `sims/${sim}/index.html` })
    edges.push({ source: l.id, target: `sim.${sim}`, type: "uses-sim" })
  }
}

const unique = new Map(edges.map((e) => [`${e.source}|${e.target}|${e.type}`, e]))
const graph = { nodes, edges: [...unique.values()] }
const json = JSON.stringify(graph, null, 2) + "\n"

mkdirSync(join(root, "content/map"), { recursive: true })
writeFileSync(join(root, "data/graph.json"), json)
writeFileSync(join(root, "content/map/graph.json"), json)
console.log(`✓ graph: ${nodes.length} nodes, ${graph.edges.length} edges → data/graph.json, content/map/graph.json`)
