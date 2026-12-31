// link-check/model.js - The rules behind the link check: how an address splits into pieces, which piece decides where it goes, and what each made-up message is really doing.
// Every site here is made up and ends in .example or .test, which nobody can own. Phone numbers are 555-0100 to 555-0199. Nothing here can hold a password, a code, or an account number.

const LinkModel = (() => {
  // The sites Dana (made up) really uses, as saved in her browser
  const SITES = [
    { id: "bank", name: "Lake Bank", site: "lakebank.example" },
    { id: "post", name: "Parcel Post", site: "parcelpost.example" },
    { id: "school", name: "Maple School", site: "mapleschool.example" },
    { id: "mail", name: "Pine Mail", site: "pinemail.example" },
    { id: "shop", name: "Corner Shop", site: "cornershop.example" },
    { id: "clinic", name: "Riverside Clinic", site: "riversideclinic.example" },
  ];
  const byId = Object.fromEntries(SITES.map((site) => [site.id, site]));
  // Services that swap a long address for a short one, so the real one can't be seen
  const SHORT = ["short.example", "tiny.example"];

  // ---- Taking an address apart
  // A web address becomes pieces in the order they are written: scheme, user, sub, site, path. Exactly one piece is the site.
  function parts(address) {
    const out = [];
    let rest = String(address);
    const scheme = rest.match(/^[a-z]+:\/\//);
    if (scheme) { out.push({ kind: "scheme", text: scheme[0] }); rest = rest.slice(scheme[0].length); }
    const cut = rest.search(/[/?#]/);
    let host = cut < 0 ? rest : rest.slice(0, cut);
    const tail = cut < 0 ? "" : rest.slice(cut);
    const at = host.lastIndexOf("@");
    if (at >= 0) { out.push({ kind: "user", text: host.slice(0, at + 1) }); host = host.slice(at + 1); }
    const labels = host.split(".");
    if (labels.length > 2) out.push({ kind: "sub", text: `${labels.slice(0, -2).join(".")}.` });
    out.push({ kind: "site", text: labels.slice(-2).join(".") });
    if (tail) out.push({ kind: "path", text: tail });
    return out;
  }
  // A sender's address becomes box, sub, site
  function senderParts(address) {
    const at = String(address).lastIndexOf("@");
    return [{ kind: "box", text: address.slice(0, at + 1) }, ...parts(address.slice(at + 1))];
  }
  const piece = (list, kind) => list.find((part) => part.kind === kind)?.text ?? "";

  // ---- Telling a look-alike from the real name
  // Letters that pass for each other at a glance
  const look = (name) => name.replace(/rn/g, "m").replace(/vv/g, "w").replace(/0/g, "o").replace(/1/g, "l");
  // How many single slips (a letter added, dropped, changed, or two neighbors swapped) turn one name into the other
  function slips(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }

  // What each trick is called and what to say about it. {site} is where the address really goes, {real} the saved one.
  const TRICKS = {
    same: { ok: true, name: "The real site", say: "The part that decides is {site}, the same as the saved address." },
    "own-sub": { ok: true, name: "A room in the real site", say: "The part that decides is still {site}. Words in front of it are rooms inside the same site, made by its owner." },
    sub: { ok: false, name: "The real name in front", say: "The real name is there, but in front of the part that decides. This goes to {site}, and whoever owns that can put any words before it." },
    path: { ok: false, name: "The real name after the slash", say: "The real name comes after the first single slash, so it is only the name of a page. The site is {site}." },
    user: { ok: false, name: "The real name before an @", say: "A browser sets aside everything before an @ in an address. What decides comes after it: {site}." },
    box: { ok: false, name: "The real name before the @", say: "In a sender, the part before the @ is a mailbox name anyone can choose. The mail came from {site}, not {real}." },
    lookalike: { ok: false, name: "A look-alike spelling", say: "{site} is not {real}. Read it one letter at a time: a letter is swapped, doubled, or stood in for by one that looks the same." },
    extra: { ok: false, name: "An extra word joined on", say: "{site} is a different site from {real}. A word joined on with a hyphen makes a new name that anyone can buy." },
    ending: { ok: false, name: "The wrong ending", say: "The name matches but the ending doesn't: {site} and {real} are two different sites with two different owners." },
    other: { ok: false, name: "Somewhere else entirely", say: "This goes to {site}, which has nothing to do with {real}." },
    short: { ok: null, name: "A shortened link", say: "{site} is a link shortener. The real address is hidden until you have already gone there, so this can't be judged from here." },
  };

  // Which trick, if any, an address plays against the saved site it claims to be. sender is true for a sender's address.
  function classify(address, real, sender = false) {
    const list = sender ? senderParts(address) : parts(address);
    const site = piece(list, "site");
    const [name, ending] = site.split("."), [realName, realEnding] = real.split(".");
    let trick = "other";
    if (site === real) trick = piece(list, "sub") ? "own-sub" : "same";
    else if (SHORT.includes(site)) trick = "short";
    else if (name === realName && ending !== realEnding) trick = "ending";
    else if (look(name) === look(realName) || slips(name, realName) === 1) trick = "lookalike";
    else if (name.split("-").includes(realName)) trick = "extra";
    else if (piece(list, "sub").includes(realName)) trick = "sub";
    else if (piece(list, "user").includes(realName)) trick = "user";
    else if (piece(list, "box").includes(realName)) trick = "box";
    else if (piece(list, "path").includes(realName)) trick = "path";
    return { trick, ok: TRICKS[trick].ok, site, say: TRICKS[trick].say.replaceAll("{site}", site).replaceAll("{real}", real) };
  }

  // Why a piece that isn't the site doesn't decide anything
  const NOT_IT = {
    scheme: "That part only says how the page is fetched. https means nobody can listen in on the way, and a fake site can have it too.",
    user: "A browser sets aside everything before the @. It is there to be read by you, not by the browser.",
    sub: "Words in front are chosen by whoever owns the site that follows them. They can say anything, a bank's name included.",
    path: "Everything from the first single slash on is the name of a page, chosen by the site's owner. It can say anything.",
    box: "The part before the @ is a mailbox name. Whoever owns the site after the @ can make any mailbox they like.",
  };

  // ---- The made-up inbox. claims is the saved site the message says it is from.
  const MESSAGES = [
    { id: "a", kind: "email", claims: "bank", from: "Lake Bank Security", sender: "alerts@lakebank.example.mail-desk.example", subject: "Unusual sign-in to your account",
      body: "We stopped a sign-in from a new device. Confirm it was you within 30 minutes or your account will be locked.", shows: "lakebank.example/secure", goes: "https://lakebank.example.sign-in-check.example/secure" },
    { id: "b", kind: "email", claims: "school", from: "Maple School Office", sender: "office@mapleschool.example", subject: "January newsletter",
      body: "The newsletter is out, with the dates for the science fair and the new lunch menu.", shows: "Read the newsletter", goes: "https://news.mapleschool.example/january" },
    { id: "c", kind: "text", claims: "post", from: "555-0117", subject: "",
      body: "Parcel Post: your parcel is held. Pay the small redelivery fee today or it goes back to the sender.", shows: "parcelpost-redelivery.example/pay", goes: "https://parcelpost-redelivery.example/pay" },
    { id: "d", kind: "email", claims: "mail", from: "Pine Mail Team", sender: "team@pinemai1.example", subject: "Your mailbox is 98% full",
      body: "New mail will bounce from tomorrow. Add free storage now to keep receiving messages.", shows: "Add storage", goes: "https://pinemai1.example/upgrade" },
    { id: "e", kind: "email", claims: "shop", from: "Corner Shop", sender: "orders@cornershop.example", subject: "Your receipt",
      body: "Thanks for your order. Two notebooks and a box of pencils are on their way.", shows: "View your order", goes: "https://cornershop.example/orders/view?ref=CS88213&from=email" },
    { id: "f", kind: "text", claims: "bank", from: "555-0164", subject: "",
      body: "Lake Bank: your card has been locked for your safety. Unlock it here.", shows: "short.example/q7Lk", goes: "https://short.example/q7Lk" },
    { id: "g", kind: "email", claims: "clinic", from: "Riverside Clinic", sender: "reminders@riversideclinic.example", subject: "Confirm your appointment",
      body: "You have an appointment on Thursday. Confirm it and fill in the form before you arrive.", shows: "riversideclinic.example/appointments", goes: "https://forms.example/riversideclinic/appointments" },
    { id: "h", kind: "email", claims: "bank", from: "Lake Bank", sender: "statements@mail.lakebank.example", subject: "Your December statement is ready",
      body: "Your statement is ready to read. Sign in the way you normally do to see it.", shows: "lakebank.example/statements", goes: "https://lakebank.example/statements" },
    { id: "i", kind: "email", claims: "school", from: "Maple School IT Help", sender: "it-help@rnapleschool.example", subject: "Your password expires today",
      body: "Keep your current password by confirming it before 5 pm, or you will be locked out of your school account.", shows: "Keep my password", goes: "https://mapleschool.example@login-desk.example/reset" },
    { id: "j", kind: "text", claims: "post", from: "555-0131", subject: "",
      body: "Parcel Post: your parcel is out for delivery today. Follow it here.", shows: "parcelpost.example/track?item=PP4471", goes: "https://parcelpost.example/track?item=PP4471" },
    { id: "k", kind: "email", claims: "shop", from: "Corner Shop Rewards", sender: "rewards@cornershop.test", subject: "You've won a gift card",
      body: "You were picked from this month's shoppers. Claim your gift card before midnight.", shows: "Claim it", goes: "https://cornershop.test/gift" },
    { id: "l", kind: "email", claims: "bank", from: "Priya at Lake Bank", sender: "priya.lakebank@pinemail.example", subject: "A quick favor about your account",
      body: "I look after your account at the branch. Reply with a good time to call, and have your card with you.", shows: "lakebank.example/contact", goes: "https://lakebank.example/contact" },
  ];
  const messageById = Object.fromEntries(MESSAGES.map((message) => [message.id, message]));

  // What a message really is: "real", "fake", or "unsure" (can't be told from the message), with the reasons in order
  function judge(message) {
    const real = byId[message.claims].site, lines = [];
    const link = classify(message.goes, real);
    const sender = message.kind === "email" ? classify(message.sender, real, true) : null;
    if (sender) lines.push({ about: "sender", ok: sender.ok, trick: sender.trick, say: sender.say });
    else lines.push({ about: "sender", ok: null, trick: "", say: "A text shows only a number, and a number says nothing about who sent it." });
    lines.push({ about: "link", ok: link.ok, trick: link.trick, say: link.say });
    const shown = parts(message.shows.includes(".") ? message.shows : "").find((part) => part.kind === "site")?.text;
    if (shown && shown !== link.site) lines.push({ about: "words", ok: false, trick: "words", say: `The words of the link say ${shown}, and it goes to ${link.site}. The words of a link are only words.` });
    const verdict = lines.some((line) => line.ok === false) ? "fake" : link.ok === null ? "unsure" : "real";
    if (verdict === "real") lines.push({ about: "next", ok: true, trick: "", say: message.kind === "text" ? "The address is the real one. A text can still come from anyone, so if it asked for money or a sign-in you would type the address yourself." : "Sender and link both belong to the real site. If it ever asked for something odd, you would still check another way." });
    else lines.push({ about: "next", ok: null, trick: "", say: `Don't tap. If it might matter, type ${real} yourself or use the saved address.` });
    return { verdict, lines };
  }
  const VERDICTS = [["real", "It belongs to the real site"], ["fake", "It isn't what it says"], ["unsure", "Can't be told from here"]];

  // ---- Quick practice: an address made from a number, the same every time for the same number
  const PAGES = ["sign-in", "account", "help", "track", "pay", "news", "orders"];
  const ROOMS = ["accounts", "mail", "news", "help", "my"];
  const ELSEWHERE = ["sign-in-check", "account-desk", "secure-login", "verify-now", "customer-care"];
  const WORDS = ["secure", "help", "login", "support", "billing"];
  const SWAPS = [["m", "rn"], ["o", "0"], ["l", "1"], ["w", "vv"]];
  const KINDS = ["same", "own-sub", "sub", "path", "user", "lookalike", "extra", "ending", "other", "short", "same", "own-sub"];
  function make(seed) {
    let state = (Math.imul(seed | 0, 2654435761) >>> 0) || 1;
    const next = (n) => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return (state >>> 8) % n; };
    const of = (list) => list[next(list.length)];
    const real = of(SITES), trick = of(KINDS), page = of(PAGES), [name] = real.site.split(".");
    let address;
    if (trick === "same") address = `https://${real.site}/${page}`;
    else if (trick === "own-sub") address = `https://${of(ROOMS)}.${real.site}/${page}`;
    else if (trick === "sub") address = `https://${real.site}.${of(ELSEWHERE)}.example/${page}`;
    else if (trick === "path") address = `https://${of(ELSEWHERE)}.example/${name}/${page}`;
    else if (trick === "user") address = `https://${real.site}@${of(ELSEWHERE)}.example/${page}`;
    else if (trick === "extra") address = next(2) ? `https://${name}-${of(WORDS)}.example/${page}` : `https://${of(WORDS)}-${name}.example/${page}`;
    else if (trick === "ending") address = `https://${name}.test/${page}`;
    else if (trick === "other") address = `https://${of(ELSEWHERE)}.example/${page}`;
    else if (trick === "short") address = `https://${of(SHORT)}/${["q7Lk", "Zr2m", "b9Tx", "Hw4c"][next(4)]}`;
    else {
      const fits = SWAPS.filter(([from]) => name.includes(from));
      const way = next(fits.length + 1);
      const at = 1 + next(name.length - 2);
      const fake = way < fits.length ? name.replace(fits[way][0], fits[way][1]) : name.slice(0, at) + name[at] + name.slice(at);
      address = `https://${fake}.example/${page}`;
    }
    return { real, trick, address };
  }
  const verdictOf = (ok) => (ok === true ? "real" : ok === false ? "fake" : "unsure");

  // ---- What is kept: one letter per message (r right first time, w not, - not yet) and the best run in practice. Nothing typed.
  const blank = () => ({ marks: Object.fromEntries(MESSAGES.map((message) => [message.id, "-"])), best: 0 });
  const pack = (kept) => ({ marks: MESSAGES.map((message) => kept.marks[message.id]).join(""), best: kept.best });
  function unpack(state) {
    const kept = blank();
    if (!state || typeof state !== "object") return kept;
    // Marks come back only as the exact row of letters that was sent; anything else is dropped whole
    const marks = typeof state.marks === "string" && new RegExp(`^[rw-]{${MESSAGES.length}}$`).test(state.marks) ? state.marks : "";
    MESSAGES.forEach((message, i) => { if (marks[i] === "r" || marks[i] === "w") kept.marks[message.id] = marks[i]; });
    if (Number.isInteger(state.best) && state.best > 0 && state.best <= 999) kept.best = state.best;
    return kept;
  }
  const score = (kept) => ({ right: MESSAGES.filter((message) => kept.marks[message.id] === "r").length, done: MESSAGES.filter((message) => kept.marks[message.id] !== "-").length, of: MESSAGES.length });
  function words(kept) {
    const { right, done, of } = score(kept);
    const lines = ["Link check", "", `Messages judged: ${done} of ${of}. Right the first time: ${right}.`];
    if (kept.best) lines.push(`Best run in quick practice: ${kept.best} in a row.`);
    const missed = MESSAGES.filter((message) => kept.marks[message.id] === "w");
    if (missed.length) {
      lines.push("", "Worth another look:");
      for (const message of missed) for (const line of judge(message).lines) if (line.trick && TRICKS[line.trick]?.ok === false) lines.push(`- ${TRICKS[line.trick].name}`);
    }
    lines.push("", "The rule: find the first single slash, go left to the name and its ending. That decides where it goes.");
    return [...new Set(lines.map((line, i) => (line === "" ? `\u0000${i}` : line)))].map((line) => (line.startsWith("\u0000") ? "" : line)).join("\n");
  }

  return { SITES, byId, SHORT, TRICKS, NOT_IT, MESSAGES, messageById, VERDICTS, parts, senderParts, classify, judge, make, verdictOf, blank, pack, unpack, score, words, look, slips };
})();

globalThis.LinkModel = LinkModel;
