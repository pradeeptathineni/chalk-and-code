// Certificate check: what a browser checks before it trusts a site's key. No drawing in here. Every name is made up.
// A real browser checks more than this (revocation, transparency logs, allowed uses); these are the lesson's checks.

(() => {
  const ROOTS = ["Root One"];
  // What the site shows, and who signed it. "changed" means a letter was altered after signing.
  const SHOWN = [
    { id: "real", button: "The real site", name: "school.example", signer: "Middle CA", root: "Root One", live: true },
    { id: "self", button: "A pretender's own slip", name: "school.example", signer: "themselves", root: "themselves", live: true },
    { id: "old", button: "Out of date", name: "school.example", signer: "Middle CA", root: "Root One", live: false },
    { id: "changed", button: "One letter changed", name: "schoo1.example", signer: "Middle CA", root: "Root One", live: true, changed: true },
    { id: "alike", button: "A look-alike site", name: "school-login.example", signer: "Middle CA", root: "Root One", live: true },
    { id: "added", button: "Signed by an added root", name: "school.example", signer: "Helper CA", root: "Helper Root", live: true },
  ];
  // The checks in the browser's order. Each says whether it passed and why.
  function check(cert, typed, trusted = ROOTS) {
    return [
      { label: "signer leads to a trusted root", ok: trusted.includes(cert.root), why: cert.root === "themselves" ? "Nobody the browser trusts vouches for it." : `${cert.root} is ${trusted.includes(cert.root) ? "on" : "not on"} the browser's list.` },
      { label: "signature fits the contents", ok: !cert.changed, why: cert.changed ? "The contents no longer match what was signed." : "Nothing was altered after signing." },
      { label: "date is current", ok: cert.live, why: cert.live ? "Today is inside its dates." : "Its end date has passed." },
      { label: "name matches the address", ok: cert.name === typed, why: `It is for ${cert.name}.` },
    ];
  }
  const passes = (results) => results.every((r) => r.ok);
  globalThis.CertModel = { ROOTS, SHOWN, check, passes };
})();
