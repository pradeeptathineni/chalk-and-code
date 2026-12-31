// page-trip/model.js - The rules behind the page trip: the steps a page request takes, who along the way can tell where you're going and read what you send, and how routers find another way when one is switched off.
// Every person, place, and site is made up. Sites end in .example and addresses come from 203.0.113.0, a block set aside for examples. Nothing here can hold a password, a code, or an account number.

const TripModel = (() => {
  const SITE = "mapleschool.example", NUMBER = "203.0.113.20", HOME = "198.51.100.7";

  // ---- The trip, in order. Each step says what happens; lock says what changes when the connection is locked (https).
  const STEPS = [
    { id: "ask", name: "Ask for the number", say: `Dana's phone only has a name, ${SITE}. Computers find each other by number, so the phone asks a lookup service: "What is the number for ${SITE}?" The answer comes back: ${NUMBER}.`, lock: "The lookup usually travels in the open, so the network learns the site's name either way." },
    { id: "hello", name: "Say hello", say: `The phone calls ${NUMBER} and the school's computer answers.`, lock: "Before anything else, the school's computer shows its certificate. The phone checks it, and the two agree on a key that nobody listening can work out. From here on, everything is locked with that key." },
    { id: "cut", name: "Cut into packets", say: `The phone's request ("send me the grades page") is cut into small pieces called packets. Each gets a label: to ${NUMBER}, from ${HOME}, and its place in line.`, lock: "The inside of each packet is locked. The label is not: the routers need it." },
    { id: "hop", name: "Hop by hop", say: "Each packet is handed from router to router: the cafe's Wi-Fi box, the cafe's internet company, then other networks. Every router reads the label and passes the packet one step closer. None of them knows the whole route.", lock: "A router can read the label and nothing more." },
    { id: "answer", name: "The page comes back", say: "The school's computer puts the request together, finds the page, cuts it into packets, and sends them back the same way, hop by hop.", lock: "The page is locked with the same key on the way back." },
    { id: "build", name: "Put it together", say: "Packets can arrive out of order, and one can get lost. The phone uses the place-in-line numbers to put them in order and asks again for any that are missing. Then it draws the page.", lock: "If a packet was changed on the way, the lock doesn't open, and the phone refuses it." },
  ];

  // ---- Who could be watching, in the order the packets pass them
  const WATCHERS = [
    { id: "nearby", name: "Someone else on the cafe's Wi-Fi" },
    { id: "cafe", name: "The cafe, which owns the Wi-Fi box" },
    { id: "provider", name: "The cafe's internet company" },
    { id: "vpn", name: "The VPN company" },
    { id: "between", name: "Networks in between" },
    { id: "site", name: "Maple School, the site itself" },
  ];
  // What one watcher learns with these settings: where (which site Dana is visiting), what (can read the page and what she sends, and so could change it), and a line of plain words.
  // lock is https. vpn sends everything through a locked tunnel to a VPN company first, which then does the visiting.
  function sees(id, { lock, vpn }) {
    if (id === "site") return { on: true, where: true, what: true, say: `It is the place Dana is talking to, so it gets everything she sends${vpn ? ". It sees the VPN company's number, not the cafe's" : ""}.` };
    if (id === "vpn" && !vpn) return { on: false, where: false, what: false, say: "Not in use." };
    const beforeTunnel = id === "nearby" || id === "cafe" || id === "provider";
    if (vpn && beforeTunnel) return { on: true, where: false, what: false, say: "Sees only that Dana is connected to a VPN." };
    // Past the VPN company the packets carry its number, so a network there can tell the site and not the visitor
    const who = vpn && id === "between" ? "someone at the VPN company" : "Dana";
    return lock
      ? { on: true, where: true, what: false, say: `Sees that ${who} is visiting ${SITE}, and nothing inside.` }
      : { on: true, where: true, what: true, say: vpn && id === "between" ? `Sees ${who} visiting ${SITE}. Can read the page and the form, and could change either.` : "Can read the page and the form Dana sends, and could change either." };
  }
  const table = (settings) => WATCHERS.map((w) => ({ ...w, ...sees(w.id, settings) }));
  // Everyone other than the site itself who can read what Dana sends, or who knows which site she is on
  const readers = (settings) => table(settings).filter((w) => w.id !== "site" && w.what).map((w) => w.id);
  const knowers = (settings) => table(settings).filter((w) => w.id !== "site" && w.where).map((w) => w.id);

  // ---- Jobs to do with the two switches. done says whether the settings meet the job.
  const GOALS = [
    { id: "form", ask: "Dana is about to send a form with her home address. Set the switches so that nobody on the way can read it.", done: (s) => readers(s).length === 0,
      yes: "Locked. With https, only Maple School can read the form.", no: "Someone on the way can still read the form. Which switch locks what's inside the packets?" },
    { id: "cafe", ask: "Now Dana would rather the cafe didn't know which site she is on. Keep the form unreadable too.", done: (s) => readers(s).length === 0 && !sees("cafe", s).where && !sees("provider", s).where && !sees("nearby", s).where,
      yes: "The cafe now sees only a VPN. Look at who learned the site's name instead: the VPN company. The trust moved; it didn't go away.", no: "Either the cafe can still see the site's name, or the form can be read on the way. Both switches matter here." },
    { id: "vpnonly", ask: "Switch https off and leave the VPN on. Who can read the form now?", done: (s) => !s.lock && s.vpn,
      yes: "The VPN company and every network after it. A VPN protects the first stretch only. It is https that protects the whole trip.", no: "Set https off and the VPN on, then read the list." },
  ];

  // ---- Spare routes: the map of routers between the cafe's internet company and the school. Lines join routers that pass packets to each other.
  const PLACES = [
    { id: "phone", name: "Dana's phone", x: 160, y: 22 }, { id: "box", name: "Cafe Wi-Fi box", x: 160, y: 70 }, { id: "prov", name: "Internet company", x: 160, y: 118 },
    { id: "A", name: "A", x: 62, y: 172 }, { id: "B", name: "B", x: 258, y: 172 }, { id: "E", name: "E", x: 160, y: 204 },
    { id: "C", name: "C", x: 62, y: 248 }, { id: "D", name: "D", x: 258, y: 248 }, { id: "school", name: "Maple School", x: 160, y: 300 },
  ];
  const LINKS = [["phone", "box"], ["box", "prov"], ["prov", "A"], ["prov", "B"], ["A", "C"], ["A", "E"], ["B", "E"], ["B", "D"], ["E", "C"], ["E", "D"], ["C", "school"], ["D", "school"]];
  const ROUTERS = ["A", "B", "C", "D", "E"];
  const SWITCHABLE = ["box", ...ROUTERS];
  const nextTo = (id, down) => LINKS.filter((pair) => pair.includes(id)).map((pair) => (pair[0] === id ? pair[1] : pair[0])).filter((other) => !down.includes(other));
  // The way with the fewest hops from the phone to the school, skipping anything switched off; null when there is no way.
  // Each router only knows which neighbor is closer, which comes to the same thing as spreading outward from the phone one hop at a time.
  function route(down = []) {
    if (down.includes("phone") || down.includes("school")) return null;
    const from = { phone: null }, line = ["phone"];
    for (let i = 0; i < line.length; i++) {
      const here = line[i];
      if (here === "school") { const path = []; for (let at = here; at; at = from[at]) path.unshift(at); return path; }
      for (const other of nextTo(here, down)) if (!(other in from)) { from[other] = here; line.push(other); }
    }
    return null;
  }
  const nameOf = (id) => { const place = PLACES.find((p) => p.id === id); return ROUTERS.includes(id) ? `Router ${place.name}` : place.name; };
  // What the map says about a route
  function report(down = []) {
    const path = route(down);
    if (!path) return { path, say: down.includes("box") ? "No way through. The cafe's Wi-Fi box is the only door out of the cafe, so there is nothing to go around it." : "No way through. Every route to the school crosses a router that is off." };
    return { path, say: `${path.map(nameOf).join(" \u2192 ")}. ${path.length - 1} hops.` };
  }

  return { SITE, NUMBER, HOME, STEPS, WATCHERS, GOALS, PLACES, LINKS, ROUTERS, SWITCHABLE, sees, table, readers, knowers, route, report, nameOf };
})();
globalThis.TripModel = TripModel;
