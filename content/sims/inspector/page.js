// inspector/page.js - A made-up web page as data, and a small practice console that reads and changes it.
// Nothing here runs typed text as JavaScript: the console understands a short list of forms and works them out itself.
(() => {
  const STYLES = ["color", "background", "font-size", "font-weight", "padding"];
  const camel = (name) => name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  // A style value the page will accept: short, plain, and never a link to somewhere else
  const safe = (value) => typeof value === "string" && /^[#a-z0-9 .%(),-]{1,30}$/i.test(value) && !/url|expression/i.test(value);

  const START = () => [
    { tag: "h1", id: "title", text: "Maple Street Bake Sale", styles: [["color", "#7a2e2e", true], ["font-size", "24px", true]] },
    { tag: "p", id: "when", text: "Saturday at 10, outside the library.", styles: [["color", "#333333", true]] },
    { tag: "ul", id: "menu", styles: [["background", "#fff3d6", true], ["padding", "8px 8px 8px 28px", true]], children: [
      { tag: "li", text: "Lemon bars", styles: [] }, { tag: "li", text: "Oat cookies", styles: [] }, { tag: "li", text: "Cupcakes", styles: [["font-weight", "700", true]] },
    ] },
    { tag: "button", id: "add", text: "Sold a cupcake", attrs: { onclick: "addScore()" }, styles: [] },
    { tag: "p", id: "count", text: "Cupcakes sold: 0", styles: [] },
  ];

  class Fault extends Error { constructor(kind, message) { super(message); this.kind = kind; } }

  class Page {
    constructor() { this.reload(); this.loads = 0; }
    // Everything goes back to how the site sent it: the changes were only ever in this copy
    reload() {
      this.title = "Bake sale"; this.score = 0; this.background = ""; this.tree = START(); this.loads = (this.loads ?? -1) + 1;
      this.edits = { text: 0, style: 0, off: 0, attr: 0 }; this.errors = []; this.said = [];
    }
    all() { return this.tree.flatMap((el) => [el, ...(el.children ?? [])]); }
    find(selector) {
      const want = String(selector).trim();
      return this.all().filter((el) => (want.startsWith("#") ? el.id === want.slice(1) : el.tag === want.toLowerCase()));
    }
    // The line the Elements tab shows for a piece of the page
    line(el) {
      const attrs = [el.id ? ` id="${el.id}"` : "", ...Object.entries(el.attrs ?? {}).map(([k, v]) => ` ${k}="${v}"`)].join("");
      return el.children ? `<${el.tag}${attrs}>` : `<${el.tag}${attrs}>${el.text}</${el.tag}>`;
    }
    setText(el, text) { el.text = String(text).slice(0, 80); this.edits.text++; }
    setAttr(el, name, value) { el.attrs = { ...el.attrs, [name]: String(value).slice(0, 60) }; this.edits.attr++; }
    setStyle(el, name, value) {
      if (!STYLES.includes(name) || !safe(value)) return false;
      const rule = el.styles.find((s) => s[0] === name);
      if (rule) { rule[1] = value; rule[2] = true; } else el.styles.push([name, value, true]);
      this.edits.style++;
      return true;
    }
    toggle(el, name) { const rule = el.styles.find((s) => s[0] === name); if (rule) { rule[2] = !rule[2]; this.edits.off++; } }
    // A press of the page's button runs what its onclick says, as a browser does, and reports a failure in the console
    press(el) {
      const code = el.attrs?.onclick;
      if (!code) return null;
      const out = this.run(code, true);
      if (out.error) { out.where = `    at button#${el.id}.onclick (bake-sale.html:14)`; this.errors.push(out.error); }
      return out;
    }

    // ---- The practice console
    run(text, quiet = false) {
      if (!quiet) this.said.push(text.trim());
      try { return { value: show(new Reader(text, this).whole()) }; }
      catch (e) {
        if (!(e instanceof Fault)) throw e;
        const error = `Uncaught ${e.kind}: ${e.message}`;
        if (!quiet) this.errors.push(error);
        return { error };
      }
    }
  }

  // What the console prints for a value
  const show = (v) => {
    if (typeof v === "string") return JSON.stringify(v);
    if (v === undefined) return "undefined";
    if (v === null) return "null";
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    if (v.kind === "element") return v.el === "body" ? "<body>" : `<${v.el.tag}${v.el.id ? ` id="${v.el.id}"` : ""}>`;
    if (v.kind === "list") return `NodeList(${v.items.length})`;
    if (v.kind === "function") return `ƒ ${v.name}()`;
    return `[${v.kind}]`;
  };

  // Reads one line: numbers, text in quotes, names, dots, calls, + - * /, and one = to set something
  class Reader {
    constructor(text, page) {
      this.page = page; this.at = 0;
      this.tokens = text.match(/\s*(\d+\.?\d*|"[^"]*"|'[^']*'|[A-Za-z_$][\w$]*|[-+*/=().,;[\]]|\S)/g)?.map((t) => t.trim()) ?? [];
    }
    peek() { return this.tokens[this.at]; }
    take(want) {
      const t = this.tokens[this.at];
      if (want && t !== want) throw new Fault("SyntaxError", t === undefined ? "Unexpected end of input" : `Unexpected token '${t}'`);
      this.at++; return t;
    }
    whole() {
      if (!this.tokens.length) return undefined;
      const value = this.assign();
      if (this.peek() === ";") this.take();
      if (this.peek() !== undefined) throw new Fault("SyntaxError", `Unexpected token '${this.peek()}'`);
      return value;
    }
    assign() {
      const from = this.at, target = this.place();
      if (target && this.peek() === "=") { this.take("="); const value = this.assign(); target.set(value); return value; }
      this.at = from;
      return this.sum();
    }
    // Something that can be set: a bare name, or a dotted path ending in a name
    place() {
      if (!/^[A-Za-z_$]/.test(this.peek() ?? "")) return null;
      const name = this.take();
      if (this.peek() === "=") return { set: (v) => this.setName(name, v) };
      let value = () => this.name(name);
      while (this.peek() === "." || this.peek() === "(") {
        const owner = value;
        if (this.take() === ".") {
          const key = this.take();
          if (!/^[A-Za-z_$]/.test(key ?? "")) throw new Fault("SyntaxError", "Unexpected token '.'");
          if (this.peek() === "=") return { set: (v) => this.setMember(owner(), key, v) };
          value = () => this.member(owner(), key);
        } else { const args = this.args(); value = () => this.call(owner(), args); }
      }
      return null;
    }
    sum() {
      let left = this.product();
      while (this.peek() === "+" || this.peek() === "-") { const op = this.take(), right = this.product(); left = op === "+" ? left + right : left - right; }
      return left;
    }
    product() {
      let left = this.unit();
      while (this.peek() === "*" || this.peek() === "/") { const op = this.take(), right = this.unit(); left = op === "*" ? left * right : left / right; }
      return left;
    }
    args() { const out = []; while (this.peek() !== ")") { out.push(this.sum()); if (this.peek() === ",") this.take(); else break; } this.take(")"); return out; }
    unit() {
      const t = this.take();
      if (t === undefined) throw new Fault("SyntaxError", "Unexpected end of input");
      let value;
      if (/^\d/.test(t)) value = Number(t);
      else if (/^["']/.test(t)) { if (t.length < 2 || t.at(-1) !== t[0]) throw new Fault("SyntaxError", "Invalid or unexpected token"); value = t.slice(1, -1); }
      else if (t === "(") { value = this.sum(); this.take(")"); }
      else if (t === "-") return -this.unit();
      else if (/^[A-Za-z_$]/.test(t)) value = this.name(t);
      else throw new Fault("SyntaxError", `Unexpected token '${t}'`);
      for (;;) {
        if (this.peek() === ".") { this.take(); value = this.member(value, this.take()); }
        else if (this.peek() === "(") { this.take(); value = this.call(value, this.args()); }
        else if (this.peek() === "[") { this.take(); const i = this.sum(); this.take("]"); value = value?.kind === "list" ? value.items[i] : typeof value === "string" ? value[i] : undefined; }
        else return value;
      }
    }
    element(el) { return { kind: "element", el }; }
    name(name) {
      const page = this.page;
      if (name === "document") return { kind: "document" };
      if (name === "score") return page.score;
      if (name === "true" || name === "false") return name === "true";
      if (name === "null") return null;
      if (name === "undefined") return undefined;
      if (name === "addPoint") return { kind: "function", name, run: () => { page.score++; const count = page.find("#count")[0]; if (count) count.text = `Cupcakes sold: ${page.score}`; return undefined; } };
      throw new Fault("ReferenceError", `${name} is not defined`);
    }
    setName(name, value) {
      if (name === "score" && typeof value === "number") { this.page.score = value; return; }
      throw new Fault("TypeError", `This practice console can't make or change ${name}`);
    }
    member(owner, key) {
      if (owner === null || owner === undefined) throw new Fault("TypeError", `Cannot read properties of ${owner} (reading '${key}')`);
      const page = this.page;
      if (typeof owner === "string") return key === "length" ? owner.length : key === "toUpperCase" ? { kind: "function", name: key, run: () => owner.toUpperCase() } : undefined;
      if (owner.kind === "document") {
        if (key === "title") return page.title;
        if (key === "body") return this.element("body");
        if (key === "querySelector") return { kind: "function", name: key, run: (s) => { const el = page.find(s ?? "")[0]; return el ? this.element(el) : null; } };
        if (key === "querySelectorAll") return { kind: "function", name: key, run: (s) => ({ kind: "list", items: page.find(s ?? "").map((el) => this.element(el)) }) };
      }
      if (owner.kind === "list" && key === "length") return owner.items.length;
      if (owner.kind === "element") {
        if (key === "style") return { kind: "style", el: owner.el };
        if (owner.el === "body") return undefined;
        if (key === "textContent") return owner.el.children ? owner.el.children.map((c) => c.text).join("") : owner.el.text;
        if (key === "id") return owner.el.id ?? "";
        if (key === "tagName") return owner.el.tag.toUpperCase();
      }
      if (owner.kind === "style") {
        if (owner.el === "body") return key === "background" ? page.background : "";
        return owner.el.styles.find((s) => camel(s[0]) === key && s[2])?.[1] ?? "";
      }
      return undefined;
    }
    setMember(owner, key, value) {
      if (owner === null || owner === undefined) throw new Fault("TypeError", `Cannot set properties of ${owner} (setting '${key}')`);
      const page = this.page;
      if (owner.kind === "document" && key === "title") { page.title = String(value).slice(0, 40); return; }
      if (owner.kind === "element" && key === "textContent" && owner.el !== "body" && !owner.el.children) { page.setText(owner.el, value); return; }
      if (owner.kind === "style") {
        if (owner.el === "body") { if (key === "background" && safe(value)) { page.background = value; page.edits.style++; } return; }
        const name = STYLES.find((s) => camel(s) === key);
        if (name) page.setStyle(owner.el, name, String(value));
      }
    }
    call(fn, args) {
      if (fn?.kind !== "function") throw new Fault("TypeError", `${show(fn)} is not a function`);
      return fn.run(...args);
    }
  }

  globalThis.Inspector = { Page, STYLES, safe, camel };
})();
