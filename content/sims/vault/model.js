// vault/model.js - The rules behind the practice vault: making a password, deciding whether a saved login may be filled on a page, rolling two-step codes, and the health check.
// Everything is made up: the sites end in .example, Dana is invented, and every password and code is produced here by chance for practice.
// Nothing here can take in a password, a code, or an account number, and none is ever kept: what is kept is which missions were finished.

const VaultModel = (() => {
  const SITES = {
    games: { name: "Brick Games", site: "brickgames.example" },
    mail: { name: "Pine Mail", site: "pinemail.example" },
    shop: { name: "Corner Shop", site: "cornershop.example" },
    video: { name: "Stream Hill", site: "streamhill.example" },
    school: { name: "Maple School", site: "mapleschool.example" },
    bank: { name: "Lake Bank", site: "lakebank.example" },
  };

  // ---- Chance: the same numbers every time for the same seed, so tests can check what the page shows
  function chance(seed) {
    let state = (Math.imul(seed | 0, 2654435761) >>> 0) || 1;
    return (n) => { state ^= state << 13; state >>>= 0; state ^= state >>> 17; state ^= state << 5; state >>>= 0; return state % n; };
  }

  // ---- Making a password. 20 characters from 62, chosen by chance: nothing a person would think of.
  const POOL = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789-_.!?";
  const LENGTH = 20;
  function password(seed) {
    const pick = chance(seed);
    let text = "";
    for (let i = 0; i < LENGTH; i++) text += POOL[pick(POOL.length)];
    return { text, length: LENGTH, made: true };
  }
  // How many guesses a made password stands up to, as a power of ten, for a plain sentence on the page
  const guesses = (length) => Math.floor(length * Math.log10(POOL.length));

  // ---- Which site a page belongs to: the name and its ending, just left of the first single slash
  function siteOf(address) {
    let rest = String(address).replace(/^[a-z]+:\/\//, "");
    const cut = rest.search(/[/?#]/);
    if (cut >= 0) rest = rest.slice(0, cut);
    rest = rest.slice(rest.lastIndexOf("@") + 1);
    return rest.split(".").slice(-2).join(".");
  }

  // ---- The vault Dana starts with. An old password is known only by a letter and a length: "A" is the same password wherever it appears.
  const starter = () => ({
    entries: [
      { id: "mail", site: SITES.mail.site, user: "dana", pw: { old: "A", length: 9 }, leaked: false },
      { id: "shop", site: SITES.shop.site, user: "dana", pw: { old: "A", length: 9 }, leaked: false },
      { id: "video", site: SITES.video.site, user: "dana", pw: { old: "A", length: 9 }, leaked: true },
      { id: "school", site: SITES.school.site, user: "dana.r", pw: { old: "B", length: 8 }, leaked: false },
      { id: "bank", site: SITES.bank.site, user: "dana", pw: { old: "C", length: 18 }, leaked: false },
    ],
    // Old passwords known to have leaked. One stays leaked after the login it leaked from is changed.
    leakedOld: ["A"],
  });
  const entryFor = (vault, id) => vault.entries.find((entry) => entry.id === id);
  function save(vault, id, pw) {
    const entry = entryFor(vault, id);
    if (entry) { entry.pw = pw; entry.leaked = false; } else vault.entries.push({ id, site: SITES[id].site, user: "dana", pw, leaked: false });
  }

  // ---- Filling. The vault compares the page's site with the saved site, letter for letter. It cannot be talked round.
  function fill(vault, address) {
    const site = siteOf(address);
    const entry = vault.entries.find((saved) => saved.site === site);
    if (entry) return { ok: true, entry, site, say: `This page is ${site}, the site this login was saved for.` };
    const near = vault.entries.find((saved) => { const [name] = saved.site.split("."); return String(address).includes(name); });
    return { ok: false, entry: null, site, say: near ? `Nothing is saved for ${site}. The login you have is for ${near.site}, which is a different site.` : `Nothing is saved for ${site}.` };
  }

  // ---- Two-step codes. Site and vault share a secret once, at setup. After that each works out the same six digits from the secret and the clock.
  const STEP = 30000;
  const stepAt = (ms) => Math.floor(ms / STEP);
  const left = (ms) => Math.ceil((STEP - (ms % STEP)) / 1000);
  function code(secret, step) {
    let x = ((secret >>> 0) ^ Math.imul(step + 1, 2654435761)) >>> 0;
    for (let i = 0; i < 4; i++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; x = (Math.imul(x, 1597334677) + step) >>> 0; }
    return String(x % 1000000).padStart(6, "0");
  }
  // The site's side of the check: the code for this half minute, or the one just before it in case the clocks differ a little
  const accepts = (secret, given, ms) => given === code(secret, stepAt(ms)) || given === code(secret, stepAt(ms) - 1);
  // Eight spare codes for the day the phone is gone: letters only, in two groups of four
  function recovery(seed) {
    const pick = chance(seed), letters = "abcdefghjkmnpqrstuvwxyz";
    return Array.from({ length: 8 }, () => Array.from({ length: 2 }, () => Array.from({ length: 4 }, () => letters[pick(letters.length)]).join("")).join("-"));
  }

  // ---- The health check: what is wrong with each saved login, worst first
  const WEIGHT = { mail: 5, bank: 4, school: 3, shop: 2, video: 2, games: 1 };
  function health(vault) {
    const shared = {};
    for (const entry of vault.entries) if (entry.pw.old) (shared[entry.pw.old] ??= []).push(entry);
    const leakedOld = new Set(vault.leakedOld);
    const rows = vault.entries.map((entry) => {
      const flags = [];
      const twins = entry.pw.old ? shared[entry.pw.old].filter((other) => other !== entry) : [];
      if (entry.leaked) flags.push({ id: "leaked", say: "This password was in a leak. Anyone may have it." });
      else if (entry.pw.old && leakedOld.has(entry.pw.old)) flags.push({ id: "exposed", say: "The same password leaked from another site, so this one is as good as known." });
      if (twins.length) flags.push({ id: "reused", say: `Used on ${twins.length} other ${twins.length === 1 ? "site" : "sites"} too. One leak opens all of them.` });
      if (entry.pw.length < 15) flags.push({ id: "short", say: `Only ${entry.pw.length} characters. Quick to guess by machine.` });
      const risk = flags.length ? flags.length * 10 + (WEIGHT[entry.id] ?? 1) + (flags.some((flag) => flag.id === "leaked" || flag.id === "exposed") ? 20 : 0) : 0;
      return { id: entry.id, site: entry.site, flags, risk };
    });
    const flagged = rows.filter((row) => row.flags.length).sort((a, b) => b.risk - a.risk || a.id.localeCompare(b.id));
    return { rows, flagged, first: flagged[0]?.id ?? "", percent: Math.round((100 * (rows.length - flagged.length)) / rows.length) };
  }

  // ---- The missions, in order. Each choice is [words, right?, what to say].
  const MISSIONS = [
    { id: "m", name: "Make and save", goal: "Open an account at Brick Games with a password nobody thought of." },
    { id: "f", name: "Fill", goal: "Sign in to Brick Games again without looking at the password." },
    { id: "l", name: "The look-alike", goal: "A message says you've won a prize at Brick Games. See what the vault does on the page it leads to." },
    { id: "c", name: "A second step", goal: "Turn on two-step sign-in at Pine Mail and put the spare codes somewhere safe." },
    { id: "h", name: "Health check", goal: "Find Dana's weak and reused passwords and replace them, worst first." },
    { id: "k", name: "The key to the vault", goal: "Decide how the vault itself is locked, and what happens if its key is lost." },
  ];
  const CHOICES = {
    signup: [
      ["Let the vault make one", true, "Made by chance, 20 characters, and used nowhere else."],
      ["Use the one Dana uses for Pine Mail", false, "Then a leak at a games site would hand over her email as well. One account, one password."],
      ["Use Dana's name and birth year", false, "Names, dates, and teams are the first things a guesser tries."],
    ],
    lookalike: [
      ["Close the page", true, "Right. The vault refusing to fill was the warning. If there is a prize, it will be there when Dana goes to the real site herself."],
      ["Open the vault and copy the password in by hand", false, "That hands the password to whoever built this page. The vault read the address correctly; trust it over the page."],
      ["Ask the page to send a reset link", false, "The page isn't Brick Games, so anything typed into it goes to its owner."],
    ],
    spare: [
      ["Print them and keep the page in a drawer at home", true, "Right. They are for the day the phone is gone, so they must not live on the phone."],
      ["Take a photo of them with the phone", false, "The photo is lost on the same day as the phone, which is the day they are needed."],
      ["Email them to herself", false, "They would sit inside the very account they unlock, for anyone who gets into it."],
    ],
    key: [
      ["One long passphrase she remembers, plus a second step", true, "Right. This is the one password worth remembering, so it is long, used nowhere else, and backed by a second step."],
      ["The same password as her email, so it's easy to remember", false, "Then one leak opens the email and every login in the vault with it."],
      ["A short one, since the vault is on her own phone", false, "A stolen or copied vault can be guessed at by machine for as long as it takes. Length is what holds."],
    ],
    lost: [
      ["A recovery sheet on paper, kept where the family's important papers are", true, "Right. Most vaults can't be opened by the company that makes them, so a paper sheet at home is the way back in."],
      ["Nothing: the company can always reset it", false, "For most vaults it can't. The company never has the key, which is what keeps the vault private."],
      ["A note with the passphrase stuck to the screen", false, "Anyone who walks past has it. Paper is fine; where it is kept matters."],
    ],
  };

  // ---- What is kept: the letters of finished missions, in order. Nothing made here is kept, and nothing can be typed.
  const blank = () => ({ done: [] });
  const pack = (kept) => ({ done: MISSIONS.filter((mission) => kept.done.includes(mission.id)).map((mission) => mission.id).join("") });
  function unpack(state) {
    const kept = blank();
    const letters = state && typeof state === "object" && typeof state.done === "string" && /^[a-z]{0,6}$/.test(state.done) ? state.done : "";
    kept.done = MISSIONS.filter((mission) => letters.includes(mission.id)).map((mission) => mission.id);
    return kept;
  }
  function words(kept) {
    const lines = ["Practice vault", "", `Missions finished: ${kept.done.length} of ${MISSIONS.length}.`];
    for (const mission of MISSIONS) lines.push(`${kept.done.includes(mission.id) ? "Done" : "To do"}: ${mission.name}`);
    lines.push("", "Worth keeping: the vault fills only where the address matches, letter for letter. When it won't fill, close the page.");
    return lines.join("\n");
  }

  return { SITES, POOL, LENGTH, STEP, MISSIONS, CHOICES, chance, password, guesses, siteOf, starter, entryFor, save, fill, stepAt, left, code, accepts, recovery, health, blank, pack, unpack, words };
})();

globalThis.VaultModel = VaultModel;
