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

// A link target such as "../../../sims/gps/preview.png" (any depth) is a sim preview
const PREVIEW_PATTERN = /sims\/[^/]+\/preview\.png$/

// Remark (markdown) plugin: runs on the parsed markdown tree of every lesson
function replacePreviewLinks() {
  return (tree: any) => {
    visit(tree, "paragraph", (paragraph: any, index: number | undefined, parent: any) => {
      // Only a paragraph that holds nothing but one link counts
      if (!parent || index === undefined || paragraph.children.length !== 1) return
      const link = paragraph.children[0]
      if (link.type !== "link" || link.children.length !== 1) return

      // The link must wrap exactly one image that points at a sim preview
      const image = link.children[0]
      if (image.type !== "image" || !PREVIEW_PATTERN.test(image.url)) return

      // Keep the link's address, including any ?mode= query, and reuse the alt text as the title
      const title = (image.alt ?? "").replace(/"/g, "&quot;")
      const src = link.url.replace(/"/g, "&quot;")

      // Replace the paragraph with the same iframe the lessons used before
      parent.children[index] = {
        type: "html",
        value:
          `<iframe src="${src}" title="${title}" width="100%" height="760" loading="lazy" ` +
          `style="border:0;border-radius:8px"></iframe>`,
      }
    })
  }
}

export const SimEmbed: QuartzTransformerPlugin = () => {
  return {
    name: "SimEmbed",
    markdownPlugins() {
      return [replacePreviewLinks]
    },
  }
}
