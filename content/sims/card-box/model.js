// card-box/model.js - The rules of the card box: which piles come up on which day, where a card goes after an answer, and what is kept.
// Three piles, as in the lesson "Space it out": pile 1 every day, pile 2 every second day, pile 3 every fourth day.

(() => {
  const PILES = [{ n: 1, every: 1, say: "every day" }, { n: 2, every: 2, say: "every 2nd day" }, { n: 3, every: 4, say: "every 4th day" }];
  const MOST = 40, LONG = 90;

  // Words a learner typed, or words handed back by the page: one line, no bars or tabs (they split a kept card), cut to length
  const clean = (words) => String(words ?? "").replace(/[\u0000-\u001f\u007f|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, LONG);

  // Ready-made decks. The first asks about this course's own ideas, so the box can be tried before any card is written.
  const DECKS = {
    learning: { name: "How learning works", cards: [
      ["What is retrieval practice?", "Pulling an answer out of your own memory, with the page closed"],
      ["Why does rereading feel like it works?", "The page looks familiar, and familiar feels like known"],
      ["What is spacing?", "Coming back to the same thing after a gap, instead of all at once"],
      ["A test is far away. Longer gaps or shorter?", "Longer gaps"],
      ["What do you do with a card you got wrong?", "Put it back in pile 1, so it comes back tomorrow"],
      ["What is mixed practice?", "Shuffling problem types, so you have to choose the method each time"],
      ["What does a worked example show?", "Every step of one solved problem, with the reason for each step"],
      ["First move when you're stuck on a problem?", "Write what you know and what you're asked to find"],
      ["When should the first review come?", "A day or two after learning it"],
      ["What should each review be?", "A quiz from memory, not a reread"],
      ["Why isn't forgetting a little between reviews a waste?", "Working to bring it back makes the memory stronger"],
      ["What is a good first step in an exam?", "Read every question once and plan the time for each"]] },
    blank: { name: "My own cards", cards: [] },
  };

  const fresh = (deck = "learning") => ({ day: 1, done: false, late: 0, cards: (DECKS[deck] ?? DECKS.blank).cards.map(([front, back]) => ({ front, back, pile: 1 })) });

  // The piles that come up on a day, counting days from 1
  const duePiles = (day) => PILES.filter((p) => day % p.every === 0).map((p) => p.n);
  const due = (box) => box.cards.filter((card) => duePiles(box.day).includes(card.pile));
  // The next day after this one on which a pile comes up
  const nextSeen = (pile, day) => { const every = PILES[pile - 1].every; return (Math.floor(day / every) + 1) * every; };
  // Right: up one pile, staying in pile 3. Wrong: back to pile 1.
  const after = (pile, right) => (right ? Math.min(3, pile + 1) : 1);
  const counts = (box) => PILES.map((p) => box.cards.filter((card) => card.pile === p.n).length);

  function add(box, front, back) {
    const card = { front: clean(front), back: clean(back), pile: 1 };
    if (!card.front || !card.back) return "A card needs a question and an answer.";
    if (box.cards.length >= MOST) return `The box holds ${MOST} cards. Take one out first.`;
    if (box.cards.some((c) => c.front === card.front)) return "That question is already in the box.";
    box.cards.push(card);
    if (box.done) box.late = (box.late ?? 0) + 1; // written after today's review was finished: it still comes up today
    return "";
  }

  // What is kept: the day and whether today's review is finished go in the state, the cards go in the words, one a line
  const words = (box) => box.cards.map((card) => `Pile ${card.pile} | ${card.front} | ${card.back}`).join("\n");
  // Today's cards: the piles that are due, or, once the review is finished, only the cards written since
  const today = (box) => (box.done ? box.cards.slice(box.cards.length - Math.min(box.late ?? 0, box.cards.length)).filter((card) => card.pile === 1) : due(box));
  const pack = (box) => ({ day: box.day, done: box.done, late: box.late ?? 0 });
  function unpack(state, text) {
    const box = { day: 1, done: false, cards: [] };
    const day = Number(state?.day);
    if (Number.isInteger(day) && day >= 1 && day <= 9999) box.day = day;
    box.done = state?.done === true;
    for (const line of String(text ?? "").split("\n").slice(0, MOST * 2)) {
      const found = /^Pile ([123]) \| (.+?) \| (.+)$/.exec(line);
      if (!found || box.cards.length >= MOST) continue;
      const front = clean(found[2]), back = clean(found[3]);
      if (front && back && !box.cards.some((c) => c.front === front)) box.cards.push({ front, back, pile: Number(found[1]) });
    }
    const late = Number(state?.late);
    box.late = box.done && Number.isInteger(late) && late >= 0 ? Math.min(late, box.cards.length) : 0;
    return box;
  }

  globalThis.BoxModel = { PILES, MOST, LONG, DECKS, clean, fresh, duePiles, due, nextSeen, after, counts, add, today, words, pack, unpack };
})();
