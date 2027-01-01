// page-pad/page-read.js - neon1's own small reader for the HTML and CSS a learner types. It builds a tree from the text,
// says in plain words what looks unfinished, and writes a new page from the parts on its allow lists only. The learner's
// own text is never handed to the browser: what the preview shows is written here, tag by tag, with every word escaped.
// It has no screen of its own, so the same code runs in the pad and in tools/tests/page-pad.test.mjs.

(() => {
  const TAGS = new Set("html head body title style h1 h2 h3 p a ul ol li strong em b i br hr div span blockquote pre code header footer main nav section article small".split(" "));
  const EMPTY = new Set("br hr img input meta link source area base col embed track wbr".split(" ")); // tags with no closing tag
  // A new block ends an open paragraph, and a new list item ends the one before it, as a browser does
  const BLOCK = new Set("h1 h2 h3 p ul ol li div blockquote pre header footer main nav section article hr".split(" "));
  const LEFT_OUT = {
    script: "This pad never runs JavaScript, so the <script> part is left out.",
    img: "This pad can't load pictures, so <img> is left out.",
    iframe: "This pad can't put one page inside another, so <iframe> is left out.",
  };
  const MOST = 20000, DEEPEST = 40;
  const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", copy: "\u00a9" };
  const plain = (s) => s.replace(/&(amp|lt|gt|quot|apos|nbsp|copy|#\d{1,6});/g, (all, name) => {
    if (name[0] !== "#") return ENTITIES[name];
    const n = Number(name.slice(1));
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : all;
  });
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function read(source) {
    let text = String(source);
    const notes = [], root = { tag: "#page", attrs: {}, kids: [], line: 1 }, open = [root];
    if (text.length > MOST) { text = text.slice(0, MOST); notes.push("The page is very long. Only the first part is shown."); }
    const top = () => open[open.length - 1];
    const say = (note) => { if (notes.length < 8 && !notes.includes(note)) notes.push(note); };
    let at = 0, line = 1;
    const move = (to) => { for (let i = at; i < to; i++) if (text[i] === "\n") line++; at = to; };
    const addText = (s) => { if (s) top().kids.push({ text: plain(s) }); };
    const unclosed = (node) => say(`The <${node.tag}> on line ${node.line} is never closed. Add </${node.tag}> where it should end.`);
    // One tag, from "<" to its ">": a name, then attributes with or without quotes
    const TAG = /^<(\/?)([A-Za-z][A-Za-z0-9-]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>]+))?)*)\s*(\/?)>/;
    while (at < text.length) {
      const next = text.indexOf("<", at);
      if (next < 0) { addText(text.slice(at)); break; }
      addText(text.slice(at, next)); move(next);
      if (text.startsWith("<!", at)) {
        const comment = text.startsWith("<!--", at), end = text.indexOf(comment ? "-->" : ">", at + 2);
        if (end < 0) { say(`Something that starts with <! on line ${line} is never closed.`); break; }
        move(end + (comment ? 3 : 1)); continue;
      }
      const m = TAG.exec(text.slice(at, at + 2000));
      if (!m) {
        if (/^<\/?[A-Za-z]/.test(text.slice(at, at + 3))) say(`The tag that starts on line ${line} isn't finished. Check for its > and that each quote has a partner.`);
        addText("<"); move(at + 1); continue;
      }
      const [all, closing, rawName, rawAttrs, selfClosed] = m, tag = rawName.toLowerCase(), startLine = line;
      move(at + all.length);
      if (closing) {
        let i = open.length - 1;
        while (i > 0 && open[i].tag !== tag) i--;
        if (i === 0) { if (!LEFT_OUT[tag] && !EMPTY.has(tag)) say(`There is a </${tag}> on line ${startLine} with no <${tag}> open before it.`); continue; }
        while (open.length > i + 1) unclosed(open.pop());
        open.pop(); continue;
      }
      const attrs = {};
      if (/=\s*[\u2018\u2019\u201c\u201d]/.test(rawAttrs)) say(`The quote marks on line ${startLine} are curly. Type straight ones, like this: "`);
      for (const a of rawAttrs.matchAll(/([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g)) attrs[a[1].toLowerCase()] ??= plain(a[2] ?? a[3] ?? a[4] ?? "");
      if (LEFT_OUT[tag]) say(LEFT_OUT[tag]);
      else if (!TAGS.has(tag) && !["meta", "link"].includes(tag)) say(`This pad doesn't know the tag <${tag}> (line ${startLine}). Check the spelling.`);
      // What is inside a script, style, or title is words, not tags, up to its closing tag
      if (["script", "style", "title", "textarea"].includes(tag)) {
        const end = new RegExp(`</${tag}\\s*>`, "ig"); end.lastIndex = at;
        const found = end.exec(text), inner = text.slice(at, found ? found.index : text.length);
        top().kids.push({ tag, attrs, line: startLine, kids: [{ text: tag === "title" ? plain(inner) : inner }] });
        if (!found) { say(`The <${tag}> on line ${startLine} is never closed. Add </${tag}> where it should end.`); break; }
        move(found.index + found[0].length); continue;
      }
      if (BLOCK.has(tag) && top().tag === "p") unclosed(open.pop());
      if (tag === "li" && top().tag === "li") unclosed(open.pop());
      const node = { tag, attrs, kids: [], line: startLine };
      top().kids.push(node);
      if (!EMPTY.has(tag) && !selfClosed) {
        if (open.length > DEEPEST) say("There are too many tags inside one another.");
        else open.push(node);
      }
    }
    // A browser closes html, head, and body by itself, but a learner should still see theirs closed
    while (open.length > 1) unclosed(open.pop());
    return { root, notes };
  }

  function all(node, tag, into = []) {
    for (const k of node.kids ?? []) { if (k.tag === tag) into.push(k); if (k.tag) all(k, tag, into); }
    return into;
  }
  const words = (node) => node.text ?? (["style", "script"].includes(node.tag) ? "" : node.kids.map(words).join(""));
  const textOf = (node) => words(node).replace(/\s+/g, " ").trim();

  // ---- Style rules: a selector and "property: value" lines. Only these properties, and no value that could fetch anything
  const PROPS = new Set(("color background background-color font font-size font-family font-weight font-style text-align text-decoration text-transform letter-spacing " +
    "line-height margin margin-top margin-right margin-bottom margin-left padding padding-top padding-right padding-bottom padding-left border border-top border-right " +
    "border-bottom border-left border-color border-style border-width border-radius width max-width list-style list-style-type").split(" "));
  const VALUE = /^[#A-Za-z0-9 .,%'"()+\/*-]{1,120}$/, FETCHES = /url|image|src|expression|element|paint|cross-fade/i;
  const SELECTOR = /^[A-Za-z0-9 .#,:>+~*_-]{1,120}$/;

  function declarations(text, where, say) {
    const out = [];
    for (const part of text.split(";")) {
      if (!part.trim()) continue;
      const colon = part.indexOf(":");
      if (colon < 0) { say(`In the rule for ${where}, "${part.trim().slice(0, 40)}" has no colon. Write it as property: value;`); continue; }
      const property = part.slice(0, colon).trim().toLowerCase(), value = part.slice(colon + 1).trim().replace(/\s+/g, " ");
      if (value.includes(":")) { say(`In the rule for ${where}, a semicolon is missing after the ${property} line.`); continue; }
      if (!PROPS.has(property)) { say(`This pad doesn't use the property "${property.slice(0, 40)}". Check the spelling.`); continue; }
      if (property === "font-size" && /^(\d*\.)?\d+$/.test(value) && Number(value) !== 0) { say(`In the rule for ${where}, font-size needs a unit, such as ${value}px.`); continue; }
      if (!VALUE.test(value) || FETCHES.test(value)) { say(`This pad can't use that value for ${property}.`); continue; }
      out.push([property, value]);
    }
    return out;
  }
  function styles(source, say = () => {}) {
    const text = String(source).replace(/\/\*[\s\S]*?(\*\/|$)/g, " "), rules = [];
    let at = 0;
    while (at < text.length) {
      const brace = text.indexOf("{", at);
      if (brace < 0) { if (text.slice(at).trim()) say("A style rule needs { after its selector."); break; }
      const end = text.indexOf("}", brace), selector = text.slice(at, brace).trim().replace(/\s+/g, " ");
      if (end < 0) say(`The rule for ${selector.slice(0, 40)} is missing its closing }.`);
      const body = text.slice(brace + 1, end < 0 ? text.length : end);
      at = end < 0 ? text.length : end + 1;
      if (!SELECTOR.test(selector) || body.includes("{")) { say("This pad reads plain rules such as h1 { color: green; }."); continue; }
      rules.push({ selector, set: declarations(body, selector, say) });
    }
    return rules;
  }
  const cssText = (set) => set.map(([p, v]) => `${p}: ${v}`).join("; ");
  // The value a rule gives to a property for one tag name: the last rule that names the tag wins
  function styleOf(root, tag, property) {
    let value;
    for (const sheet of all(root, "style"))
      for (const rule of styles(sheet.kids[0]?.text ?? ""))
        if (rule.selector.split(",").some((s) => s.trim().toLowerCase() === tag))
          for (const [p, v] of rule.set) if (p === property || (property === "background-color" && p === "background")) value = v.toLowerCase();
    return value;
  }

  // ---- The page the preview shows, written from the tree
  const SAFE_ATTRS = ["class", "id", "title", "lang"];
  function write(node, say) {
    if (node.text !== undefined) return esc(node.text);
    if (["script", "style", "title", "iframe", "img", "textarea"].includes(node.tag)) return "";
    const inner = node.kids.map((k) => write(k, say)).join("");
    if (!TAGS.has(node.tag) || ["html", "head", "body"].includes(node.tag)) return inner;
    let attrs = SAFE_ATTRS.filter((a) => node.attrs[a] !== undefined).map((a) => ` ${a}="${esc(node.attrs[a])}"`).join("");
    if (node.attrs.style !== undefined) attrs += ` style="${esc(cssText(declarations(node.attrs.style, `this <${node.tag}>`, say)))}"`;
    // A link is drawn as a link and goes nowhere: it keeps its address only as the pad's own note of it
    if (node.tag === "a" && node.attrs.href !== undefined) attrs += " data-link";
    return EMPTY.has(node.tag) ? `<${node.tag}${attrs}>` : `<${node.tag}${attrs}>${inner}</${node.tag}>`;
  }
  const POLICY = "default-src 'none'; style-src 'unsafe-inline'";
  function build(source) {
    const { root, notes } = read(source);
    const say = (note) => { if (notes.length < 8 && !notes.includes(note)) notes.push(note); };
    const rules = all(root, "style").flatMap((s) => styles(s.kids[0]?.text ?? "", say));
    const css = rules.map((r) => `${r.selector} { ${cssText(r.set)} }`).join("\n");
    const bodyTag = all(root, "body")[0], bodyStyle = bodyTag?.attrs.style ? ` style="${esc(cssText(declarations(bodyTag.attrs.style, "this <body>", say)))}"` : "";
    const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${POLICY}">` +
      `<meta name="viewport" content="width=device-width, initial-scale=1">` +
      `<style>:where(html){background:#fff;color:#111;font-family:serif;overflow-wrap:anywhere} :where(a[data-link]){color:#0645ad;text-decoration:underline}</style>` +
      `<style>${css}</style></head><body${bodyStyle}>${write(root, say)}</body></html>`;
    const title = all(root, "title")[0];
    const links = all(root, "a").filter((a) => a.attrs.href !== undefined).map((a) => ({ words: textOf(a), to: a.attrs.href }));
    return { root, notes, page, links, title: title ? textOf(title) : "" };
  }

  globalThis.PagePad = { read, build, styles, styleOf, all, textOf };
})();
