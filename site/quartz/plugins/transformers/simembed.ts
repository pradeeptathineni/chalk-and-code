// simembed.ts - Turns a sim's preview picture back into the live sim on the site.
//
// GitHub strips <iframe> tags, so lessons link a screenshot of each sim instead:
//
//   [![Gps simulation](../../../sims/gps/preview.png)](../../../sims/gps/index.html)
//
// GitHub shows the picture. This plugin finds that pattern while Quartz builds the
// site and swaps it for the iframe, so readers here get the working sim.
import { QuartzTransformerPlugin } from "../types"
import { visit } from "unist-util-visit"
import { existsSync, readFileSync } from "fs"
import path from "path"

// A picture such as "../../../sims/gps/preview.png" (any depth) is a sim preview.
// The topic map follows the same rule with "./preview.png" in the map folder.
const PREVIEW_PATTERN = /sims\/([^/]+)\/preview\.png$|^\.\/preview\.png$/
const DEFAULT_HEIGHT = 760

// Each sim has its own frame height in data/sims.json, so tall sims do not scroll inside the frame
function loadHeights(contentDir: string): Record<string, number> {
  const file = path.join(contentDir, "..", "data", "sims.json")
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")).heights ?? {}) : {}
}

// Remark (markdown) plugin: runs on the parsed markdown tree of every lesson
function replacePreviewLinks(heights: Record<string, number>) {
  return (tree: any) => {
    visit(tree, "paragraph", (paragraph: any, index: number | undefined, parent: any) => {
      // Only a paragraph that holds nothing but one link counts
      if (!parent || index === undefined || paragraph.children.length !== 1) return
      const link = paragraph.children[0]
      if (link.type !== "link" || link.children.length !== 1) return

      // The link must wrap exactly one image that points at a sim preview
      const image = link.children[0]
      if (image.type !== "image") return
      const match = PREVIEW_PATTERN.exec(image.url)
      if (!match) return

      // The sim's folder name picks its frame height ("./preview.png" is the topic map)
      const height = heights[match[1] ?? "map"] ?? DEFAULT_HEIGHT

      // Keep the link's address, including any ?mode= query, and reuse the alt text as the title
      const title = (image.alt ?? "").replace(/"/g, "&quot;")
      const src = link.url.replace(/"/g, "&quot;")

      // Replace the paragraph with an iframe. The address goes in data-sim-src for now:
      // Quartz's link crawler rewrites every iframe "src" and would drop the "?mode=" part,
      // so the HTML step below sets the real src afterwards.
      parent.children[index] = {
        type: "html",
        value:
          `<iframe data-sim-src="${src}" title="${title}" width="100%" height="${height}" loading="lazy" ` +
          `style="border:0;border-radius:8px"></iframe>`,
      }
    })
  }
}

// Rehype (HTML) plugin: must run after CrawlLinks in quartz.config.ts so its rewriting is already done
function restoreSimSrc() {
  return (tree: any) => {
    visit(tree, "element", (node: any) => {
      if (node.tagName !== "iframe" || !node.properties?.dataSimSrc) return
      // Move the untouched address from data-sim-src into src
      node.properties.src = node.properties.dataSimSrc
      delete node.properties.dataSimSrc
    })
  }
}

export const SimEmbed: QuartzTransformerPlugin = () => {
  return {
    name: "SimEmbed",
    markdownPlugins(ctx) {
      return [() => replacePreviewLinks(loadHeights(ctx.argv.directory))]
    },
    htmlPlugins() {
      return [restoreSimSrc]
    },
  }
}
