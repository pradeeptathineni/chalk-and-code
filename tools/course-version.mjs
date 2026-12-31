#!/usr/bin/env node
// tools/course-version.mjs - Sets course.json's version to a digest of every lesson it lists, so the version changes
// exactly when a lesson's words or the course's order do.
//
//   node tools/course-version.mjs          write the version
//   node tools/course-version.mjs --check  exit 1 if it is out of date
import { createHash } from "node:crypto"
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name)
  return statSync(path).isDirectory() ? walk(path) : path.endsWith(".md") ? [path] : []
})

// Each lesson's id, from its front matter, with the digest of its file
const digests = new Map()
for (const path of walk(join(root, "content/tracks"))) {
  const bytes = readFileSync(path)
  const id = /^id:\s*(\S+)/m.exec(bytes.toString("utf8").split("\n---")[0])?.[1]
  if (id) digests.set(id, createHash("sha256").update(bytes).digest("hex"))
}

const path = join(root, "course.json")
const course = JSON.parse(readFileSync(path, "utf8"))
const lines = course.units.flatMap((unit) => unit.lessons.map((id) => {
  if (!digests.has(id)) throw new Error(`course.json lists ${id}, which no lesson file has`)
  return `${unit.id} ${id} ${digests.get(id)}`
}))
const version = "sha256:" + createHash("sha256").update(lines.join("\n")).digest("hex")

if (process.argv.includes("--check")) {
  if (course.version !== version) {
    console.error(`course.json's version is out of date. Run: node tools/course-version.mjs`)
    process.exit(1)
  }
} else if (course.version !== version) {
  course.version = version
  writeFileSync(path, JSON.stringify(course, null, 2) + "\n")
  console.log(`version ${version}`)
}
