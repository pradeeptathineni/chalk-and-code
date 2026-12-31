// safety-plan/model.js - The rules behind the safety plan: what a household has, how each thing is protected, what falls when one thing is taken, and how six bad days go against the plan.
// It holds choices and first names only. Nothing here can hold a password, a code, or an account number.

const PlanModel = (() => {
  // What a home or a small team usually has. kind decides which questions the plan asks.
  const THINGS = [
    { id: "email", name: "Main email", kind: "account", weight: 3, note: "Reset links for other accounts arrive here." },
    { id: "bank", name: "Bank and money", kind: "account", weight: 3, note: "Costly to lose, slow to get back." },
    { id: "manager", name: "Password manager", kind: "account", weight: 3, note: "Holds the keys to everything saved in it." },
    { id: "phonenum", name: "Phone number", kind: "account", weight: 2, note: "The account with the phone company. Text codes go to this number." },
    { id: "photos", name: "Photos and files", kind: "files", weight: 3, note: "Often the only thing that can't be bought again." },
    { id: "school", name: "School or work account", kind: "account", weight: 2, note: "Other people's information sits behind it." },
    { id: "social", name: "Social and messaging", kind: "account", weight: 2, note: "Someone inside it can ask your friends for money as you." },
    { id: "shop", name: "Shopping accounts", kind: "account", weight: 1, note: "Saved cards and your address." },
    { id: "phone", name: "Phone", kind: "device", weight: 3, note: "Signed in to almost everything, and it leaves the house." },
    { id: "computer", name: "Computer or tablet", kind: "device", weight: 2, note: "Shared by several people in many homes." },
    { id: "router", name: "Home Wi-Fi box", kind: "router", weight: 2, note: "Every device at home talks through it." },
  ];
  const byId = Object.fromEntries(THINGS.map((thing) => [thing.id, thing]));

  // The questions for each kind, in the order they are stored. The first option of each is the weakest.
  const yesNo = (yes, no) => [{ id: "n", say: no }, { id: "y", say: yes }];
  const backup = { id: "backup", ask: "Spare copies", options: [
    { id: "0", say: "No spare copy" },
    { id: "1", say: "One spare copy" },
    { id: "2", say: "Two copies, one kept away from home" },
    { id: "3", say: "Two copies, one away, and a restore has been tried" },
  ] };
  const FIELDS = {
    account: [
      { id: "signin", ask: "How it is signed in to", options: [
        { id: "r", say: "A password also used somewhere else" },
        { id: "u", say: "Its own long password, saved in the manager" },
        { id: "t", say: "Its own password, plus a code by text" },
        { id: "a", say: "Its own password, plus a code from an app" },
        { id: "k", say: "A passkey or a security key" },
      ] },
      { id: "recover", ask: "The way back in", options: [
        { id: "n", say: "Not set up, or not sure" },
        { id: "c", say: "Recovery codes on paper, kept somewhere safe" },
        { id: "p", say: "A second device or a trusted person is set up" },
      ] },
    ],
    device: [
      { id: "lock", ask: "Screen lock", options: yesNo("Locks by itself, opens with a PIN, finger, or face", "No lock, or a lock anyone at home knows") },
      { id: "updates", ask: "Updates", options: yesNo("Install by themselves", "Installed when someone remembers") },
      { id: "find", ask: "Find and erase from afar", options: yesNo("Turned on and tried once", "Off, or not sure") },
      backup,
    ],
    router: [
      { id: "admin", ask: "The box's own settings password", options: yesNo("Changed from the one printed on it", "Still the one it came with") },
      { id: "wifi", ask: "The Wi-Fi password", options: yesNo("Long, and not shared outside the home", "Short, old, or known to half the street") },
      { id: "updates", ask: "Updates", options: yesNo("Install by themselves, or checked this year", "Never checked") },
      { id: "guest", ask: "Visitors and gadgets", options: yesNo("On a separate guest network", "On the same network as everything else") },
    ],
  };
  FIELDS.files = [...FIELDS.account, backup];
  const fieldsOf = (id) => FIELDS[byId[id].kind];

  const RULES = [
    { id: "callback", say: "Money or codes asked for by call or message: hang up, then call back on a number we already had." },
    { id: "codeword", say: "We have a word only we know, for \"is it really you?\"" },
    { id: "nocodes", say: "Nobody reads a sign-in code to anyone, ever." },
    { id: "nopay", say: "No gift cards, crypto, or wire transfers on someone's say-so." },
    { id: "ask", say: "Ask before installing an app or an add-on." },
    { id: "tell", say: "Anyone can say \"I think I clicked something\" and get thanks, not trouble." },
  ];
  const NUMBERS = [
    { id: "n", say: "Not written anywhere" },
    { id: "c", say: "We'd read them off the back of the card and the last bill" },
    { id: "f", say: "On a paper card at home that everyone can find" },
  ];
  const MONTHS = ["January and July", "February and August", "March and September", "April and October", "May and November", "June and December"];

  // ---- A plan, and its short stored form
  const blank = () => ({ home: "family", people: [], things: {}, rules: [], numbers: "", first: "", review: "", drills: {} });
  const cleanName = (text) => String(text ?? "").replace(/[^\p{L} '\-]/gu, "").replace(/(?<!\p{L})['\-]|['\-](?!\p{L})/gu, "").replace(/\s+/g, " ").trim().slice(0, 16);
  // A thing joins the plan with every answer still to choose ("-")
  function add(plan, id) {
    if (byId[id] && !plan.things[id]) plan.things[id] = { weight: byId[id].weight, who: "", answers: Object.fromEntries(fieldsOf(id).map((field) => [field.id, ""])) };
  }
  const starter = () => { const plan = blank(); for (const id of ["email", "bank", "photos", "phone"]) add(plan, id); return plan; };

  // state: at most seven short strings, each built from fixed letters, digits, and cleaned names
  function pack(plan) {
    const things = Object.entries(plan.things).map(([id, row]) => `${id}:${row.weight}:${fieldsOf(id).map((field) => row.answers[field.id] || "-").join("")}${row.who === "" ? "-" : row.who}`);
    return {
      v: 1, home: plan.home, people: plan.people.join("|"), things: things.join(";"), rules: plan.rules.join(","),
      bad: `${plan.numbers || "-"}${plan.first === "" ? "-" : plan.first}${plan.review === "" ? "-" : plan.review}`,
      drills: Object.entries(plan.drills).map(([id, score]) => `${id}${score}`).join(","),
    };
  }
  // What comes back is untrusted: every piece is checked against the lists above, and anything else is dropped
  function unpack(state) {
    const plan = blank();
    if (!state || typeof state !== "object") return plan;
    const text = (key) => (typeof state[key] === "string" ? state[key].slice(0, 200) : "");
    if (state.home === "team") plan.home = "team";
    plan.people = text("people").split("|").map(cleanName).filter(Boolean).slice(0, 6);
    const person = (mark) => (/^[0-5]$/.test(mark) && Number(mark) < plan.people.length ? mark : "");
    for (const part of text("things").split(";")) {
      const [id, weight, marks = ""] = part.split(":");
      if (!byId[id] || !/^[1-3]$/.test(weight)) continue;
      add(plan, id);
      const row = plan.things[id], fields = fieldsOf(id);
      row.weight = Number(weight);
      fields.forEach((field, i) => { if (field.options.some((option) => option.id === marks[i])) row.answers[field.id] = marks[i]; });
      row.who = person(marks[fields.length] ?? "");
    }
    plan.rules = text("rules").split(",").filter((id) => RULES.some((rule) => rule.id === id));
    const bad = text("bad");
    if (NUMBERS.some((option) => option.id === bad[0])) plan.numbers = bad[0];
    plan.first = person(bad[1] ?? "");
    if (/^[0-5]$/.test(bad[2] ?? "")) plan.review = bad[2];
    for (const part of text("drills").split(",")) if (SCENES.some((scene) => scene.id === part.slice(0, -1)) && /^[0-3]$/.test(part.slice(-1))) plan.drills[part.slice(0, -1)] = Number(part.slice(-1));
    return plan;
  }

  // ---- Gaps: what is weak, heaviest first
  const GAP = {
    signin: { "": [3, "No sign-in chosen yet."], r: [3, "Its password is used somewhere else too, so a leak anywhere opens it."], u: [2, "A password alone. One fake page is enough."], t: [1, "Text codes can be read out to a caller or sent to a moved number. An app code or a passkey is stronger."] },
    recover: { "": [2, "No way back in if the phone with the codes is lost."], n: [2, "No way back in if the phone with the codes is lost."] },
    backup: { "": [3, "No spare copy. One spill, theft, or bad click loses it all."], 0: [3, "No spare copy. One spill, theft, or bad click loses it all."], 1: [2, "One copy, kept beside the original. A fire, a thief, or harmful software can take both."], 2: [1, "Copies nobody has tried to restore from."] },
    lock: { "": [3, "No screen lock. Whoever picks it up is signed in as you."], n: [3, "No screen lock. Whoever picks it up is signed in as you."] },
    updates: { "": [2, "Updates wait for someone to remember, so known holes stay open."], n: [2, "Updates wait for someone to remember, so known holes stay open."] },
    find: { "": [1, "It can't be found or erased from afar."], n: [1, "It can't be found or erased from afar."] },
    admin: { "": [2, "The settings password is the one printed in the manual."], n: [2, "The settings password is the one printed in the manual."] },
    wifi: { "": [2, "The Wi-Fi password is short or widely known."], n: [2, "The Wi-Fi password is short or widely known."] },
    guest: {},
  };
  function gaps(plan) {
    const found = [];
    for (const [id, row] of Object.entries(plan.things)) {
      for (const field of fieldsOf(id)) {
        const gap = GAP[field.id][row.answers[field.id]];
        if (gap) found.push({ thing: id, field: field.id, size: gap[0] * row.weight, say: gap[1] });
      }
      if (row.who === "") found.push({ thing: id, field: "who", size: row.weight, say: "Nobody is named to look after it." });
    }
    if (!plan.rules.includes("callback")) found.push({ thing: "", field: "rules", size: 6, say: "No hang-up-and-call-back rule for money or codes." });
    if (!plan.numbers || plan.numbers === "n") found.push({ thing: "", field: "numbers", size: 4, say: "On a bad day nobody knows where the bank's real number is." });
    if (plan.review === "") found.push({ thing: "", field: "review", size: 2, say: "No months chosen to look at the plan again." });
    return found.sort((a, b) => b.size - a.size);
  }
  // How much of the heaviest possible list of gaps is closed, as a whole percent
  function covered(plan) {
    const worst = Object.entries(plan.things).reduce((sum, [id, row]) => sum + row.weight * (fieldsOf(id).reduce((most, field) => most + Math.max(0, ...Object.values(GAP[field.id]).map((gap) => gap[0])), 0) + 1), 12);
    const open = gaps(plan).reduce((sum, gap) => sum + gap.size, 0);
    return Math.round(100 * (1 - open / worst));
  }

  // ---- What falls: start with one thing in a stranger's hands and follow where it leads
  const accounts = (plan) => Object.keys(plan.things).filter((id) => byId[id].kind === "account" || byId[id].kind === "files");
  const signin = (plan, id) => plan.things[id]?.answers.signin || "r";
  const second = (mark) => mark === "t" || mark === "a" || mark === "k";
  function falls(plan, start) {
    const fallen = new Map([[start, "This is where it starts."]]), weak = new Map(), queue = [start];
    // Once an unlocked phone is in a stranger's hands, codes by text or from an app arrive in those same hands
    let codes = false;
    const stands = (mark) => mark === "k" || (!codes && second(mark));
    const take = (id, why) => { if (plan.things[id] && !fallen.has(id)) { fallen.set(id, why); queue.push(id); } };
    while (queue.length) {
      const id = queue.shift();
      if (id === "phone" || id === "computer") {
        if (id === "phone" && plan.things[id].answers.lock !== "y") codes = true;
        if (plan.things[id].answers.lock !== "y") for (const other of accounts(plan)) if (other !== "bank" && other !== "manager" && other !== "phonenum") take(other, `Already signed in on the ${byId[id].name.toLowerCase()}, which has no lock.`);
        continue;
      }
      if (byId[id].kind === "router") continue;
      if (signin(plan, id) === "r") for (const other of accounts(plan)) if (signin(plan, other) === "r") take(other, `Same password as ${byId[id].name.toLowerCase()}.`);
      if (id === "email") for (const other of accounts(plan)) {
        if (other === "manager" || other === "phonenum") continue;
        if (!stands(signin(plan, other))) take(other, second(signin(plan, other)) ? "Its reset link goes to the email, and its code comes to this phone." : "Its reset link goes to the email, and nothing else stands in the way.");
      }
      if (id === "manager") for (const other of accounts(plan)) if (signin(plan, other) === "u") take(other, "Its password was saved in the manager, and it has no second step.");
      if (id === "phonenum") for (const other of accounts(plan)) if (signin(plan, other) === "t" && !fallen.has(other)) weak.set(other, "Its text codes now go to someone else. Only the password still stands.");
    }
    const held = Object.keys(plan.things).filter((id) => !fallen.has(id) && !weak.has(id));
    return { fallen: [...fallen].map(([id, why]) => ({ id, why })), weak: [...weak].map(([id, why]) => ({ id, why })), held };
  }

  // ---- Six bad days. Each has three choices to make, and an ending worked out from the plan.
  // A choice lists its options with the right one first; the page shuffles them. Each wrong option says what it costs.
  const lost = (plan, id, level) => Number(plan.things[id]?.answers.backup || 0) < level;
  const SCENES = [
    { id: "lake", title: "The phone is in the lake", open: { family: "The phone that gets every sign-in code slid off the dock. It is gone.", team: "The phone that gets the team's sign-in codes was left in a taxi. It is gone." },
      moves: [
        { ask: "What comes first?", options: [["From another device, mark the phone as lost so it locks and can be erased.", "Right. That takes a minute and closes the phone first."], ["Buy a new phone, then sort it out.", "A new phone doesn't lock the old one, and the new one can't get codes yet."], ["Change every password tonight.", "Without the phone you can't pass the second step to change most of them."]] },
        { ask: "The email asks for a code from the lost phone. Now what?", options: [["Use the recovery codes, or the second device, set up earlier.", "Right. This is the moment they were made for."], ["Search for a phone number that promises to unlock accounts.", "Numbers found by searching are a favorite trap. The real way in is on the sign-in page itself."], ["Turn the second step off for good once you're in.", "The second step did its job. Move it to the new phone instead."]] },
        { ask: "Who else needs to know?", options: [["The phone company, to block the number until a new SIM arrives.", "Right. Text codes go wherever the number goes."], ["Nobody. It's at the bottom of a lake.", "Usually true for a lake, but the number is still live, and the habit matters for a taxi seat."], ["Everyone in your contacts.", "They only need to know if someone starts messaging as you."]] },
      ],
      end(plan) {
        const out = [];
        for (const id of accounts(plan)) if (second(signin(plan, id)) && signin(plan, id) !== "k") out.push(plan.things[id].answers.recover === "c" || plan.things[id].answers.recover === "p" ? { id, held: true, say: "Back in within the hour, through the way set up earlier." } : { id, held: false, say: "Locked out. Proving who you are can take days." });
        if (plan.things.phone) {
          out.push(plan.things.phone.answers.find === "y" ? { id: "phone", held: true, say: "Marked lost and erased from afar." } : { id: "phone", held: false, say: "Can't be locked or erased from afar." });
          out.push(lost(plan, "phone", 1) && lost(plan, "photos", 1) ? { id: "phone", held: false, say: "Everything that lived only on the phone is gone." } : { id: "phone", held: true, say: "Its contents come back from the spare copy." });
        }
        return out.length ? out : [{ id: "", held: true, say: "There is no phone on this plan and nothing that uses codes, so nothing here was tested. Add them." }];
      } },
    { id: "takeover", title: "Someone is in the email", open: { family: "A message says the email password was changed ten minutes ago. Nobody at home did it.", team: "A message says the shared mailbox password was changed ten minutes ago. Nobody on the team did it." },
      moves: [
        { ask: "How do you get to the account?", options: [["Type the email service's address yourself and use its \"can't sign in\" page.", "Right. You chose the door, so you know it's the real one."], ["Tap the \"wasn't you? secure your account\" button in the message.", "The warning itself may be the trap. Never use a link you were sent to fix a sign-in."], ["Reply to the message and ask what happened.", "A reply goes to whoever sent it, and that may be the intruder."]] },
        { ask: "You're back in. What comes before anything else?", options: [["Change the password to a new one from the manager, then sign out every other device.", "Right. The new password shuts the door, and signing out puts them on the far side of it."], ["Read through the sent mail to see what they did.", "Worth doing, but second. They are still signed in while you read."], ["Delete the account and start a new one.", "The reset links for every other account still point at this address."]] },
        { ask: "What do intruders leave behind?", options: [["A forwarding rule or a changed recovery address, so check both.", "Right. Either one lets them back in after you change the password."], ["Nothing. A new password ends it.", "A forwarding rule keeps sending them your mail, reset links included."], ["A warning to your contacts.", "They do the opposite: they write to your contacts as you, asking for money."]] },
      ],
      end(plan) {
        if (!plan.things.email) return [{ id: "", held: true, say: "There is no email on this plan, so nothing here was tested. Add it: almost every home has one." }];
        if (second(signin(plan, "email"))) return [{ id: "email", held: true, say: "With a second step on the email this bad day most likely never starts: a stolen password alone doesn't open it." }];
        const chain = falls(plan, "email");
        return [...chain.fallen.map(({ id, why }) => ({ id, held: false, say: id === "email" ? "Opened with a password alone." : why })), ...chain.held.filter((id) => byId[id].kind !== "device" && byId[id].kind !== "router").map((id) => ({ id, held: true, say: "Held: the intruder had no way past its sign-in." }))];
      } },
    { id: "voice", title: "A voice you know asks for money", open: { family: "The phone rings. It sounds exactly like your grandson, crying. He says he's been in an accident and needs money in the next hour, and please don't tell Mom.", team: "A voice message arrives that sounds exactly like the owner: pay a new supplier today, it's urgent, and keep it quiet until the deal closes." },
      moves: [
        { ask: "What tells you the most?", options: [["Hurry, secrecy, and money together. The voice itself proves nothing.", "Right. A few seconds of someone's voice from a video is enough to copy it."], ["How real the voice sounds.", "Copied voices sound real. That is the whole trick."], ["Whether the number on the screen is his.", "The number shown can be faked too."]] },
        { ask: "What do you do?", options: [["Hang up and call him back on the number you already have.", "Right. If it was him, he answers. If not, you've lost nothing."], ["Keep him talking and ask questions only he could answer.", "The caller is good at this, and public posts answer many such questions. Calling back is surer."], ["Send a small amount to be safe.", "Any payment marks you as someone who pays, and they call again."]] },
        { ask: "It was a fake. Then what?", options: [["Tell the others it happened, and report it.", "Right. The next call may go to someone else in the family or team."], ["Say nothing. No harm was done.", "The same caller tries the next person on the list."], ["Post the caller's number online.", "The number was likely faked and may belong to someone innocent."]] },
      ],
      end(plan) {
        const has = (id) => plan.rules.includes(id);
        return [
          has("callback") ? { id: "", held: true, say: "The call-back rule ends this in two minutes, whoever answers the phone." } : { id: "", held: false, say: "No call-back rule. It now depends on who picks up, and on how tired they are." },
          has("codeword") ? { id: "", held: true, say: "The family word settles it even when a call back isn't possible." } : { id: "", held: false, say: "No shared word. If he truly can't be reached, there's no second check." },
          has("nopay") ? { id: "", held: true, say: "Gift cards and wires are already off the table, so nothing can be sent in a hurry." } : { id: "", held: false, say: "No rule about how money may be sent. Gift cards and wires can't be pulled back." },
        ];
      } },
    { id: "ransom", title: "The files are locked", open: { family: "The computer shows a red page: your files are locked, pay within three days. The photo folders open as nonsense.", team: "The office computer shows a red page: your files are locked, pay within three days. The shared folders open as nonsense." },
      moves: [
        { ask: "What comes first?", options: [["Take it off the network: Wi-Fi off, cable out. Unplug the backup drive.", "Right. It stops the damage spreading to other devices and to the copy."], ["Plug in the backup drive and start restoring.", "The harmful program is still running and will lock the backup too."], ["Restart it a few times.", "It changes nothing, and some of these do more damage on restart."]] },
        { ask: "The note gives a payment address. Do you pay?", options: [["No. Take a photo of the note and report it.", "Right. Paying doesn't promise the files back, and it marks you as someone who pays."], ["Yes, if the photos matter enough.", "Many who pay get nothing, or get asked for more."], ["Write back and bargain.", "It keeps you talking to the person who robbed you, and proves someone is home."]] },
        { ask: "How do the files come back?", options: [["The computer is wiped and set up fresh, then files are restored from a copy made before the trouble.", "Right. Clean machine first, then clean files."], ["Run a cleaner program and carry on.", "You can't be sure what else was left behind. Start clean."], ["Copy the locked files to a new computer.", "They are still locked there."]] },
      ],
      end(plan) {
        const level = Math.max(Number(plan.things.photos?.answers.backup || 0), Number(plan.things.computer?.answers.backup || 0));
        const say = ["No spare copy exists. What was on the computer is gone.", "The one copy was plugged in beside the computer and is locked too.", "The copy kept away from home is safe. Nobody has restored from it before, so tonight is the first try.", "The copy kept away from home is safe, and the restore went the way it did in practice."][level];
        const out = [{ id: plan.things.photos ? "photos" : "computer", held: level >= 2, say }];
        if (plan.things.computer) out.push(plan.things.computer.answers.updates === "y" ? { id: "computer", held: true, say: "Up to date, so the usual ways in were already closed." } : { id: "computer", held: false, say: "Missing updates are one of the common ways this gets in." });
        out.push(plan.rules.includes("ask") ? { id: "", held: true, say: "Asking before installing stops many of these at the door." } : { id: "", held: false, say: "No ask-before-installing rule. A free game or a fake update is a common carrier." });
        return out;
      } },
    { id: "bag", title: "The bag is gone", open: { family: "A window is broken and the bag from the back seat is gone, with the laptop and a phone in it.", team: "A window is broken and the work bag is gone, with the laptop and a phone in it." },
      moves: [
        { ask: "What comes first?", options: [["From another device, mark both as lost so they lock, and erase them if they don't turn up.", "Right. Minutes matter more than the police report."], ["Drive around looking for the thief.", "It loses the minutes that matter and it isn't safe."], ["Wait a day to see if it's handed in.", "A day is long enough to read everything on an unlocked device."]] },
        { ask: "The devices were signed in to email and more. Then what?", options: [["Sign out those devices from each account's own device list, most important account first.", "Right. Email first, because it resets the rest."], ["Change the Wi-Fi password.", "Worth doing later. The accounts are the urgent part."], ["Close the accounts.", "You'd lose them too. Signing the devices out is enough."]] },
        { ask: "What is the report for?", options: [["Insurance, and the serial numbers on record in case they turn up.", "Right. It also helps if someone misuses what was on them."], ["Getting the devices back today.", "That is rare. The report is for the record."], ["Nothing. Skip it.", "Insurers and banks often ask for it later."]] },
      ],
      end(plan) {
        const out = [];
        for (const id of ["phone", "computer"]) {
          const row = plan.things[id];
          if (!row) continue;
          out.push(row.answers.lock === "y" ? { id, held: true, say: "Locked. To the thief it is a thing to sell, not a way in." } : { id, held: false, say: "No lock. Everything it was signed in to is open." });
          out.push(row.answers.find === "y" ? { id, held: true, say: "Marked lost and erased from afar." } : { id, held: false, say: "No way to erase it from afar." });
          out.push(lost(plan, id, 1) && lost(plan, "photos", 1) ? { id, held: false, say: "What lived only on it is gone." } : lost(plan, id, 2) && lost(plan, "photos", 2) ? { id, held: false, say: "The one spare copy was in the same bag." } : { id, held: true, say: "Its contents come back from the copy kept elsewhere." });
        }
        if (plan.things.phone && plan.things.phone.answers.lock !== "y") for (const { id, why } of falls(plan, "phone").fallen) if (id !== "phone") out.push({ id, held: false, say: why });
        return out.length ? out : [{ id: "", held: true, say: "There is no phone or computer on this plan, so nothing here was tested. Add them." }];
      } },
    { id: "text", title: "The bank text that wasn't", open: { family: "A text said the bank had seen an odd sign-in: tap to secure the account. Someone tapped, and typed the bank password into the page that opened. It wasn't the bank.", team: "A text said the business bank had seen an odd sign-in: tap to secure the account. Someone tapped, and typed the password into the page that opened. It wasn't the bank." },
      moves: [
        { ask: "What comes first?", options: [["Call the bank on the number printed on the card.", "Right. The bank can freeze things faster than you can change them."], ["Call the number in the text.", "That number belongs to whoever sent the text."], ["Wait to see whether any money moves.", "Minutes count. Once money has left, it is far harder to bring back."]] },
        { ask: "Then what?", options: [["Change that password, and any other account that used the same one.", "Right. The stolen password gets tried everywhere within hours."], ["Change only the bank password.", "Good for the bank, but the same password elsewhere is still open."], ["Delete the text and forget it.", "The password is already in someone else's hands."]] },
        { ask: "How should the person who tapped be treated?", options: [["Thanked for saying so at once.", "Right. Speed is what saved the money, and next time they'll speak up again."], ["Kept away from the banking.", "Then the next slip gets hidden, and hidden slips cost far more."], ["Reminded to be more careful.", "These messages fool careful people. Blame only teaches silence."]] },
      ],
      end(plan) {
        if (!plan.things.bank) return [{ id: "", held: true, say: "There is no bank on this plan, so nothing here was tested. Add it." }];
        const mark = signin(plan, "bank"), out = [];
        if (mark === "k") out.push({ id: "bank", held: true, say: "It uses a passkey. There was no password to type, and a passkey doesn't answer a fake page." });
        else if (mark === "a" || mark === "t") out.push({ id: "bank", held: true, say: "The password is theirs, but the code is not. It holds unless the page also asked for the code and got it." });
        else out.push({ id: "bank", held: false, say: "A password alone, and now they have it." });
        if (mark === "r") for (const { id, why } of falls(plan, "bank").fallen) if (id !== "bank") out.push({ id, held: false, say: why });
        out.push(plan.numbers === "c" || plan.numbers === "f" ? { id: "", held: true, say: "Everyone knew where the bank's real number was." } : { id: "", held: false, say: "Nobody knew where the bank's real number was, and searching for one in a hurry is how the second trap gets sprung." });
        out.push(plan.rules.includes("tell") ? { id: "", held: true, say: "Whoever tapped said so at once, because the plan says it's safe to." } : { id: "", held: false, say: "No rule that makes it safe to own up. Hours can pass before anyone hears." });
        return out;
      } },
  ];

  // ---- The plan as a page of plain words, for the notebook and for printing
  function words(plan) {
    const who = (mark) => (mark === "" ? "nobody yet" : plan.people[Number(mark)] ?? "nobody yet");
    const lines = [plan.home === "team" ? "OUR TEAM'S SAFETY PLAN" : "OUR SAFETY PLAN", ""];
    if (plan.people.length) lines.push(`Who: ${plan.people.join(", ")}`, "");
    for (const [id, row] of Object.entries(plan.things)) {
      lines.push(`${byId[id].name} (looked after by ${who(row.who)})`);
      for (const field of fieldsOf(id)) lines.push(`  ${field.ask}: ${field.options.find((option) => option.id === row.answers[field.id])?.say ?? "not chosen yet"}`);
    }
    lines.push("", "Our rules");
    for (const rule of RULES) if (plan.rules.includes(rule.id)) lines.push(`  - ${rule.say}`);
    if (!plan.rules.length) lines.push("  none chosen yet");
    lines.push("", "On a bad day", `  Tell first: ${who(plan.first)}`, `  The bank's and phone company's real numbers: ${NUMBERS.find((option) => option.id === plan.numbers)?.say ?? "not chosen yet"}`,
      `  We look at this plan again every: ${plan.review === "" ? "not chosen yet" : MONTHS[Number(plan.review)]}`, "", "This page says where things are kept. It never holds a password, a code, or an account number.");
    const done = Object.keys(plan.drills).length;
    if (done) lines.push("", `Tested in ${done} of ${SCENES.length} drills.`);
    return lines.join("\n");
  }

  return { THINGS, byId, fieldsOf, RULES, NUMBERS, MONTHS, SCENES, blank, starter, add, cleanName, pack, unpack, gaps, covered, falls, words };
})();

globalThis.PlanModel = PlanModel;
