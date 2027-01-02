// card-box/box.js - The card box on the page: today's review, the piles, and the cards. The rules are in model.js.

(() => {
  const { h, shuffled, keeper } = SafeKit, B = BoxModel;
  const $ = (id) => document.getElementById(id);
  const TABS = [{ id: "review", name: "Today" }, { id: "piles", name: "Piles" }, { id: "cards", name: "Cards" }];
  const asked = new URLSearchParams(location.search).get("show");
  let tab = TABS.some((t) => t.id === asked) ? asked : "review";
  let box = B.fresh(), queue = [], shown = false, tally = { right: 0, wrong: 0 }, note = "";
  // How sure the learner said they were before turning a card, and how those cards went
  let sure = "", told = {};
  const SURE = ["Sure", "Not sure", "No idea"];
  let pending = ""; // which reset was pressed once and is waiting for a second press

  const keep = keeper({ name: "Card box", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state, text) => { const kept = B.unpack(state, text); if (kept.cards.length) { box = kept; start(); draw(); $("status").textContent = "These are your cards from last time."; } } });
  let timer = 0;
  const changed = () => { clearTimeout(timer); timer = setTimeout(() => keep.keep(B.pack(box), B.words(box)), 1500); draw(); };

  // Today's cards, in an order that changes from day to day
  function start() {
    queue = shuffled(B.today(box), box.day * 7 + box.cards.length).map(({ item }) => item);
    shown = false;
    tally = { right: 0, wrong: 0 };
    sure = "";
    told = {};
  }
  function answer(right) {
    const card = queue.shift();
    card.pile = B.after(card.pile, right);
    tally[right ? "right" : "wrong"] += 1;
    shown = false;
    if (sure) { const t = (told[sure] ??= [0, 0]); t[0] += right ? 1 : 0; t[1] += 1; sure = ""; }
    if (!queue.length) { box.done = true; box.late = 0; }
    changed();
    $("stage").querySelector("button.primary, button")?.focus();
  }
  function nextDay() { box.day += 1; box.done = false; box.late = 0; start(); changed(); }

  const pilesRow = () => { const dueNow = B.duePiles(box.day), n = B.counts(box);
    return h("div", { class: "piles", id: "piles" }, B.PILES.map((p, i) => h("div", { class: `pile${dueNow.includes(p.n) ? " due" : ""}` }, h("span", { class: "small" }, `Pile ${p.n}`), h("b", { id: `pile-${p.n}` }, String(n[i])), h("span", { class: "small" }, p.say)))); };

  function reviewTab() {
    const dueNow = B.duePiles(box.day);
    const head = h("p", { id: "day" }, h("b", {}, `Day ${box.day}.`), ` Today: pile${dueNow.length > 1 ? "s" : ""} ${dueNow.join(", ").replace(/, (\d)$/, " and $1")}.`);
    if (!box.cards.length) return [head, h("p", {}, "The box is empty. Open ", h("b", {}, "Cards"), " and write your first one.")];
    if (queue.length) {
      const card = queue[0];
      return [head, h("p", { class: "small", id: "left" }, `${queue.length} card${queue.length === 1 ? "" : "s"} left today. This one is in pile ${card.pile}.`),
        h("div", { class: "ask" }, h("p", { class: "front", id: "front" }, card.front),
          shown ? h("p", { class: "back", id: "back" }, card.back) : h("p", { class: "small" }, "Say or write your answer first.")),
        shown ? null : h("div", { class: "row", role: "group", "aria-label": "How sure are you? This is yours to skip" }, h("span", { class: "small" }, "How sure are you?"), SURE.map((how) => h("button", { type: "button", "aria-pressed": String(sure === how), onclick: () => { sure = sure === how ? "" : how; draw(); } }, how))),
        shown ? h("div", { class: "row" }, h("button", { type: "button", class: "primary", id: "right", onclick: () => answer(true) }, "I had it"), h("button", { type: "button", id: "wrong", onclick: () => answer(false) }, "I didn't have it"))
          : h("button", { type: "button", class: "primary", id: "turn", onclick: () => { shown = true; draw(); $("right")?.focus(); } }, "Turn the card over"),
        pilesRow()];
    }
    const did = tally.right + tally.wrong;
    return [head,
      h("p", { id: "done" }, did ? `Done for today: ${tally.right} right, ${tally.wrong} back to pile 1.` : box.done ? "Today's review is done." : "No cards come up today."),
      Object.keys(told).length ? h("ul", { class: "plain", id: "sureness" }, SURE.filter((how) => told[how]).map((how) => h("li", {}, `${how}: ${told[how][0]} of ${told[how][1]} right.`))) : null,
      pilesRow(),
      h("p", { class: "small" }, `Tomorrow is day ${box.day + 1}: pile${B.duePiles(box.day + 1).length > 1 ? "s" : ""} ${B.duePiles(box.day + 1).join(" and ")}.`),
      h("button", { type: "button", class: "primary", id: "next", onclick: nextDay }, `Start day ${box.day + 1}`),
      h("p", { class: "small" }, "For real study, come back tomorrow and press it then. To see how the piles work, press it now.")];
  }

  function pilesTab() {
    const from = Math.max(1, box.day - 1), days = Array.from({ length: 8 }, (_, i) => from + i);
    return [pilesRow(),
      h("h2", {}, "Which piles come up"),
      h("div", { class: "days", role: "list", id: "days" }, days.map((d) => h("span", { role: "listitem", class: d === box.day ? "now" : "" }, `Day ${d}`, h("br"), B.duePiles(d).join(" "))),),
      h("p", { class: "small" }, "A card in pile 3 that you miss goes back to pile 1 and comes up the very next day."),
      h("h2", {}, "Where each card is"),
      h("ul", { class: "plain", id: "where" }, box.cards.length ? box.cards.map((card) => h("li", {}, h("span", { class: "mark" }, `Pile ${card.pile}`), ` ${card.front} `, h("span", { class: "small" }, `next on day ${queue.includes(card) ? box.day : B.nextSeen(card.pile, box.day)}`))) : h("li", { class: "small" }, "No cards yet."))];
  }

  function cardsTab() {
    const front = h("input", { type: "text", id: "new-front", maxlength: String(B.LONG), autocomplete: "off" });
    const back = h("textarea", { id: "new-back", maxlength: String(B.LONG), rows: "2" });
    const addCard = () => { pending = ""; note = B.add(box, front.value, back.value); if (!note) { start(); note = "Added to pile 1."; } changed(); $("new-front")?.focus(); };
    // Cards the learner wrote are never thrown away on one press: the first press says how many would go, the second does it
    const own = box.cards.filter((card) => !B.DECKS.learning.cards.some(([made]) => made === card.front)).length;
    const swap = (deck) => {
      if (own && pending !== deck) { pending = deck; note = ""; draw(); $(deck === "blank" ? "empty" : "ready")?.focus(); return; }
      pending = ""; box = B.fresh(deck); start(); note = deck === "blank" ? "The box is empty and ready for your cards." : "The ready-made cards are back in pile 1, on day 1."; changed();
    };
    return [
      h("p", { class: "small" }, `${box.cards.length} of ${B.MOST} cards. Write the question so that it has one short answer.`),
      h("div", { class: "card" }, h("label", { class: "field" }, "Question (front)", front), h("label", { class: "field" }, "Answer (back)", back),
        h("button", { type: "button", class: "primary", id: "add", onclick: addCard }, "Add the card"), note ? h("p", { class: "small", id: "note", role: "status" }, note) : null),
      h("ul", { class: "plain", id: "cards" }, box.cards.map((card, i) => h("li", { class: "cardrow" }, h("span", {}, h("b", {}, card.front), h("br"), h("span", { class: "small" }, card.back)),
        h("button", { type: "button", "aria-label": `Take out: ${card.front}`, onclick: () => { box.cards.splice(i, 1); start(); note = ""; changed(); } }, "Take out")))),
      h("div", { class: "row" }, h("button", { type: "button", id: "empty", onclick: () => swap("blank") }, "Start with an empty box"), h("button", { type: "button", id: "ready", onclick: () => swap("learning") }, "Start again with the ready-made cards")),
      pending ? h("p", { class: "warn", id: "ask", role: "alert" }, `This throws away the ${own} card${own === 1 ? "" : "s"} you wrote. Press the button again to do it, or carry on to keep them.`) : null];
  }

  function draw() {
    $("tabs").replaceChildren(...TABS.map((t) => h("button", { type: "button", "aria-current": t.id === tab ? "step" : null, onclick: () => { tab = t.id; note = ""; draw(); } }, t.name)));
    $("stage").replaceChildren(...(tab === "review" ? reviewTab() : tab === "piles" ? pilesTab() : cardsTab()).filter(Boolean));
  }
  start();
  draw();
})();
