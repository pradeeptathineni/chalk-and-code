// page-pad/checks.js - Decides whether a learner's page has what its lesson asks for. No screen of its own, so the tests
// in tools/tests/page-pad.test.mjs prove that every lesson's checks can be passed and that no starting page passes them.

(() => {
  const VAGUE = /^(click here|here|link|this link|this|read more)[.!]?$/i;
  function checkPage(c, source) {
    const { PagePad } = globalThis, built = PagePad.build(source), { root } = built;
    const found = (tag) => PagePad.all(root, tag).map(PagePad.textOf);
    if (c.kind === "own") {
      const text = found(c.tag)[0];
      return text === undefined ? { pass: false, note: `There is no <${c.tag}> yet.` } : !text ? { pass: false, note: `The <${c.tag}> is empty.` }
        : text.toLowerCase() === c.not.toLowerCase() ? { pass: false, note: `It still says "${c.not}".` } : { pass: true };
    }
    if (c.kind === "count") {
      const n = found(c.tag).filter(Boolean).length;
      return n >= c.min ? { pass: true } : { pass: false, note: `There ${n === 1 ? "is" : "are"} ${n} <${c.tag}> with words so far.` };
    }
    const links = built.links.filter((l) => /^https:\/\/[^\s.\/]+\.[^\s]+$/i.test(l.to));
    if (c.kind === "address") {
      return links.length ? { pass: true } : { pass: false, note: built.links.length ? `The address "${built.links[0].to.slice(0, 60)}" doesn't start with https:// and name a site.` : "There is no <a href=\"...\"> yet." };
    }
    if (c.kind === "linkwords") {
      const good = links.find((l) => l.words && !VAGUE.test(l.words) && !/^https?:/i.test(l.words));
      return good ? { pass: true } : { pass: false, note: !links.length ? "Make the link first." : "Put words between <a ...> and </a> that name the place." };
    }
    if (c.kind === "style") {
      const value = PagePad.styleOf(root, c.tag, c.property);
      return value === undefined ? { pass: false, note: `No rule for ${c.tag} sets ${c.property} yet.` }
        : c.not?.includes(value) ? { pass: false, note: `${c.property} is still ${value}.` } : { pass: true };
    }
    if (c.kind === "rule") {
      return PagePad.all(root, "style").some((s) => PagePad.styles(s.kids[0]?.text ?? "").some((r) => r.set.length)) ? { pass: true } : { pass: false, note: "Add a rule between <style> and </style>." };
    }
    if (c.kind === "private") {
      const text = `${PagePad.textOf(root)} ${built.title} ${built.links.map((l) => l.to).join(" ")}`;
      return /[^\s@]+@[^\s@]+\.[A-Za-z]{2,}|\b\d{3}[-. )]{1,2}\d{3}[-. ]\d{4}\b|\b\d{3}-\d{4}\b/.test(text) ? { pass: false, note: "Something on the page looks like an email address or a phone number. Take it out." } : { pass: true };
    }
    if (c.kind === "tidy") return built.notes.length ? { pass: false, note: built.notes[0] } : { pass: true };
    return { pass: false };
  }
  globalThis.checkPage = checkPage;
})();
