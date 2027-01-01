// tools/tests/page-pad.test.mjs - The page pad: nothing a learner types reaches the preview except allowed tags and styles,
// and every lesson's checks can be passed, with no starting page passing them.
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/page-pad/page-read.js";
import "../../content/sims/page-pad/starters.js";
import "../../content/sims/page-pad/checks.js";

const { PagePad, PAGE_STARTERS, checkPage } = globalThis;
const results = (mode, source) => PAGE_STARTERS[mode].checks.map((c) => checkPage(c, source));

// The preview's document holds no way to run a script or to ask the network for anything
function inert(page) {
  const body = page.slice(page.indexOf("<body"));
  assert.match(page, /default-src 'none'; style-src 'unsafe-inline'/);
  assert.doesNotMatch(body, /<\s*(script|img|iframe|object|embed|form|input|link|meta|base|svg|math|video|audio|style)\b/i);
  for (const tag of body.match(/<[a-z][^>]*>/gi) ?? []) assert.doesNotMatch(tag, /\s(on\w+|href|src|action|srcdoc|srcset|http-equiv)\s*=/i, tag);
  const css = [...page.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  assert.doesNotMatch(css, /url|@|\\|</i);
}

test("hostile pages come out inert", () => {
  const nasty = [
    "<script>fetch('https://x.example')</script><p>hi</p>", "<img src=https://x.example/a.png onerror=alert(1)>", "<p onclick=\"alert(1)\">a</p>",
    "<a href=\"javascript:alert(1)\">go</a>", "<a href='https://x.example' target=_top>go</a>", "<meta http-equiv=refresh content='0;url=https://x.example'>",
    "<style>@import url(https://x.example/a.css); p { background: url(https://x.example/a.png) }</style><p>a</p>",
    "<style>p { background: u\\72l(https://x.example) } a{color:red}</style></style><script>1</script>",
    "<style></style ><img src=x>", "<p style=\"background-image:url(//x.example)\">a</p>", "<iframe srcdoc=\"<script>1</script>\"></iframe>",
    "<form action=https://x.example><input></form>", "<svg onload=alert(1)><a xlink:href=x>", "<p title='\"><script>1</script>'>a</p>",
    "<scr<script>ipt>alert(1)</script>", "<!--<p>--><base href=https://x.example>", "<link rel=stylesheet href=https://x.example>",
    "<p class=\"a\" data-x=1 contenteditable>a</p>", "<style>p { color: image-set('https://x.example/a.png' 1x) }</style>",
  ];
  for (const source of nasty) inert(PagePad.build(source).page);
});

test("long and deeply nested pages finish quickly", () => {
  const start = Date.now();
  for (const source of ["<div>".repeat(5000), "<".repeat(20000), "<a ".repeat(6000), "<p x=\"".repeat(3000), "<style>" + "a{".repeat(8000)]) PagePad.build(source);
  assert.ok(Date.now() - start < 4000);
});

test("the pad says what is unfinished, in plain words", () => {
  assert.match(PagePad.build("<h1>Hi").notes[0], /<h1> on line 1 is never closed/);
  assert.match(PagePad.build("<p>a</p>\n</div>").notes[0], /<\/div> on line 2 with no <div>/);
  assert.match(PagePad.build("<a href=\"https://x.example>a</a>").notes.join(" "), /isn't finished/);
  assert.match(PagePad.build("<style>h1 { color green; }</style>").notes[0], /no colon/);
  assert.match(PagePad.build("<style>h1 { color: green font-size: 20px }</style>").notes[0], /semicolon is missing/);
  assert.match(PagePad.build("<a href=\u201chttps://x.example\u201d>a</a>").notes[0], /curly/);
  assert.match(PagePad.build("<style>p { font-size: 20; }</style>").notes[0], /needs a unit/);
  assert.deepEqual(PagePad.build("<!doctype html>\n<h1>Tom &amp; Jo</h1>").notes, []);
});

const PASSING = {
  tags: "<h1>Rockets</h1>\n<p>They go up.</p>\n<p>Some come back.</p>\n",
  links: "<h1>Planets</h1>\n<p>See <a href=\"https://science.nasa.gov/mars/\">NASA's page on Mars</a>.</p>\n",
  style: "<style>h1 { color: green; }\np { font-size: 20px; }</style><h1>Autumn</h1><p>Leaves.</p>",
  page: "<!doctype html><html><head><title>Frogs</title><style>h1 { color: green; }</style></head><body><h1>Frogs</h1><p>They jump.</p><p><a href=\"https://www.nwf.org/\">A wildlife group's site</a></p></body></html>",
};

test("each lesson's checks pass on a finished page and not on the starting one", () => {
  for (const [mode, starter] of Object.entries(PAGE_STARTERS)) {
    if (!starter.checks) continue;
    const done = results(mode, PASSING[mode]);
    assert.ok(done.every((r) => r.pass), `${mode}: ${JSON.stringify(done)}`);
    assert.ok(results(mode, starter.code).some((r) => !r.pass), `${mode} starter passes`);
  }
});

test("common slips don't pass", () => {
  assert.equal(results("tags", "<h1>Rockets</h1><p>a<p>b")[2].pass, false);
  assert.equal(results("links", "<p><a href=\"www.nasa.gov\">NASA</a></p>")[0].pass, false);
  assert.equal(results("links", "<p><a href=\"https://nasa.gov\">click here</a></p>")[1].pass, false);
  assert.equal(results("style", "<style>h1 { color: black; }</style>")[0].pass, false);
  assert.equal(results("page", "<p>call 555-0100</p>")[5].pass, false);
  assert.equal(results("page", "<p>write me: a@b.example</p>")[5].pass, false);
});
