// home-network/model.js - The rules behind the home network: a Wi-Fi box's settings, which network each gadget is on, and what four kinds of outsider can reach.
// The home is made up. A plan is a set of choices: nothing here takes in a network name, a passphrase, or anything else typed.

const NetModel = (() => {
  // The box's settings. The first option of each is the weakest and is how many boxes arrive.
  const SETTINGS = [
    { id: "admin", ask: "The sign-in for the box's own settings page", weight: 3, options: [
      { id: "d", say: "Still the one it came with" }, { id: "c", say: "Changed to a long one, saved in the password manager" }],
      gap: "Change the box's own sign-in. On many boxes the one it came with is the same for every box of that model, and easy to look up." },
    { id: "lock", ask: "How the Wi-Fi is protected", weight: 3, options: [
      { id: "o", say: "Open: no passphrase at all" }, { id: "w", say: "WEP, the oldest kind" }, { id: "2", say: "WPA2" }, { id: "3", say: "WPA3, or WPA2 and WPA3 together" }],
      gap: "Set the Wi-Fi to WPA3, or WPA2 if a device can't use WPA3. Open and WEP keep nobody out." },
    { id: "phrase", ask: "The Wi-Fi passphrase", weight: 3, options: [
      { id: "s", say: "Short and guessable, like the street name" }, { id: "l", say: "Long, made by chance, saved in the password manager" }],
      gap: "Make the Wi-Fi passphrase long and random. A short one can be guessed by a machine from outside the house." },
    { id: "update", ask: "The box's own software", weight: 2, options: [
      { id: "n", say: "Never updated since it was plugged in" }, { id: "a", say: "Updates itself" }],
      gap: "Turn on automatic updates for the box. If the maker has stopped updating it, plan to replace it." },
    { id: "wps", ask: "The push-button and PIN way of joining (WPS)", weight: 2, options: [
      { id: "y", say: "On" }, { id: "n", say: "Off" }],
      gap: "Turn off WPS. On many boxes its PIN can be guessed, and that hands over the Wi-Fi however long the passphrase is." },
    { id: "remote", ask: "Changing the box's settings from the internet", weight: 3, options: [
      { id: "y", say: "On" }, { id: "n", say: "Off" }],
      gap: "Turn off remote management. Settings should be reachable only from inside the house." },
    { id: "doors", ask: "Letting gadgets open their own doors to the internet (UPnP)", weight: 2, options: [
      { id: "y", say: "On" }, { id: "n", say: "Off" }],
      gap: "Turn off UPnP. With it on, any gadget can make itself reachable from the internet without asking. If a games console then has trouble playing online, look up its maker's advice before turning this back on." },
    { id: "guest", ask: "A separate guest network", weight: 2, options: [
      { id: "n", say: "Off: everyone and everything shares one network" }, { id: "y", say: "On: visitors and smart gadgets are kept apart" }],
      gap: "Turn on the guest network and put visitors and smart gadgets on it, away from the laptops and phones. A phone on the main network usually can't cast to a TV on the guest one: if the family casts, the TV can stay on the main network, kept updated." },
  ];
  const settingById = Object.fromEntries(SETTINGS.map((setting) => [setting.id, setting]));
  // What is in the home. movable: can be put on the guest network. smart: a gadget that is rarely updated.
  const DEVICES = [
    { id: "laptop", name: "Family laptop", movable: false, smart: false },
    { id: "phone", name: "Phones", movable: false, smart: false },
    { id: "printer", name: "Printer", movable: false, smart: false },
    { id: "tv", name: "Smart TV", movable: true, smart: true },
    { id: "camera", name: "Doorbell camera", movable: true, smart: true },
    { id: "plug", name: "Smart plug", movable: true, smart: true },
  ];
  const deviceById = Object.fromEntries(DEVICES.map((device) => [device.id, device]));

  const first = () => ({ set: Object.fromEntries(SETTINGS.map((setting) => [setting.id, setting.options[0].id])), guest: [] });
  // How a typical box arrives: protected Wi-Fi with a weak passphrase, and everything else as the maker left it
  const starter = () => { const plan = first(); plan.set.lock = "2"; plan.set.remote = "n"; return plan; };
  const strongest = () => ({ set: Object.fromEntries(SETTINGS.map((setting) => [setting.id, setting.options[setting.options.length - 1].id])), guest: DEVICES.filter((device) => device.movable).map((device) => device.id) });
  const netOf = (plan, id) => (plan.set.guest === "y" && plan.guest.includes(id) ? "guest" : "main");

  // ---- What is still weak, heaviest first
  function gaps(plan) {
    const out = [];
    for (const setting of SETTINGS) {
      const weak = setting.id === "lock" ? ["o", "w"].includes(plan.set.lock) : plan.set[setting.id] === setting.options[0].id;
      // A passphrase means nothing on an open network, so it isn't a second gap there
      if (setting.id === "phrase" && plan.set.lock === "o") continue;
      if (weak) out.push({ id: setting.id, weight: setting.weight, say: setting.gap });
    }
    if (plan.set.guest === "y") { const left = DEVICES.filter((device) => device.smart && netOf(plan, device.id) === "main"); if (left.length) out.push({ id: "place", weight: 1, say: `Move the smart gadgets to the guest network. Still on the main one: ${left.map((device) => device.name.toLowerCase()).join(", ")}.` }); }
    return out.sort((a, b) => b.weight - a.weight);
  }
  const TOTAL = SETTINGS.reduce((sum, setting) => sum + setting.weight, 0) + 1;
  const covered = (plan) => Math.round((100 * (TOTAL - gaps(plan).reduce((sum, gap) => sum + gap.weight, 0))) / TOTAL);

  // ---- Four outsiders. Each answer says what they reach and why.
  const ACTORS = [
    { id: "neighbor", name: "Someone in range", say: "A stranger within reach of the Wi-Fi signal: next door, or parked outside." },
    { id: "visitor", name: "A visitor", say: "A friend who is given the Wi-Fi for the evening. Their phone has an app on it that snoops, and they don't know." },
    { id: "internet", name: "Someone far away", say: "A stranger anywhere on the internet, trying every home box they can find." },
    { id: "gadget", name: "A gadget gone bad", say: "The smart plug has been taken over through a fault its maker never fixed." },
  ];
  // How someone in range gets onto the main Wi-Fi, or "" if they can't
  function wayIn(plan) {
    if (plan.set.lock === "o") return "The Wi-Fi is open, so anyone in range is on it.";
    if (plan.set.lock === "w") return "WEP was broken many years ago. It keeps nobody out.";
    if (plan.set.wps === "y") return "WPS is on. On many boxes its PIN can be guessed, and the PIN hands over the passphrase.";
    if (plan.set.phrase === "s") return "The passphrase is short, so a machine can guess it without anyone coming inside.";
    return "";
  }
  function reach(plan, actorId) {
    let on = "", why = "", admin = false, adminWhy = "";
    const direct = {};
    if (actorId === "neighbor") { why = wayIn(plan); on = why ? "main" : ""; if (!why) why = "The Wi-Fi uses modern protection, a long passphrase, and no WPS. They can see the network's name and nothing more."; }
    else if (actorId === "visitor") { on = plan.set.guest === "y" ? "guest" : "main"; why = on === "guest" ? "They were given the guest network, which is walled off from the main one." : "There is one network, so the visitor's phone sits beside everything in the house."; }
    else if (actorId === "gadget") { on = netOf(plan, "plug"); why = on === "guest" ? "The plug is on the guest network, so that is all it can see." : "The plug is on the main network, beside the laptop and the phones."; }
    else {
      why = "From far away, only what the box holds open can be reached.";
      if (plan.set.doors === "y") for (const device of DEVICES) if (device.smart) direct[device.id] = "It opened its own door to the internet through UPnP.";
      if (plan.set.remote === "y") { admin = plan.set.admin === "d" || plan.set.update === "n"; adminWhy = plan.set.admin === "d" ? "Remote management is on and the sign-in is the one the box came with." : plan.set.update === "n" ? "Remote management is on, and old box software has known faults that get past the sign-in." : "Remote management is on, but the sign-in is long and the software is up to date. The door is shut, though it would be better not to have it."; }
      else adminWhy = "Remote management is off, so the settings page can't be reached from outside.";
    }
    if (on === "main") { admin = plan.set.admin === "d" || plan.set.update === "n"; adminWhy = plan.set.admin === "d" ? "They are on the main network, and the settings sign-in is the one the box came with." : plan.set.update === "n" ? "The sign-in was changed, but old box software has known faults that get past it." : "They are on the network, but the settings sign-in is long and the software is up to date."; }
    else if (on === "guest") adminWhy = "The settings page can't be opened from the guest network.";
    else if (actorId !== "internet") adminWhy = "They never get onto the network.";
    const rows = DEVICES.map((device) => {
      if (actorId === "gadget" && device.id === "plug") return { id: device.id, reached: true, say: "This is the gadget that was taken over." };
      if (direct[device.id]) return { id: device.id, reached: true, say: direct[device.id] };
      if (on && netOf(plan, device.id) === on) return { id: device.id, reached: true, say: on === "guest" ? "On the guest network with them." : "On the same network, so it can be seen and talked to." };
      return { id: device.id, reached: false, say: on ? "On the other network." : "Out of reach." };
    });
    // Whoever runs the box's settings can send every device in the house wherever they like
    return { actor: actorId, on, why, admin, adminWhy, rows, count: rows.filter((row) => row.reached).length, personal: rows.some((row) => row.reached && !deviceById[row.id].smart) };
  }
  const tally = (plan) => { const all = ACTORS.map((actor) => reach(plan, actor.id)); return { reached: all.reduce((sum, one) => sum + one.count, 0), of: ACTORS.length * DEVICES.length, boxes: all.filter((one) => one.admin).length }; };

  // ---- What is kept: one letter per setting, and which gadgets are on the guest network
  const pack = (plan) => ({ set: SETTINGS.map((setting) => plan.set[setting.id]).join(""), guest: plan.guest.join(",") });
  function unpack(state) {
    const plan = starter();
    if (!state || typeof state !== "object" || typeof state.set !== "string" || state.set.length !== SETTINGS.length) return plan;
    if (!SETTINGS.every((setting, i) => setting.options.some((option) => option.id === state.set[i]))) return plan;
    SETTINGS.forEach((setting, i) => { plan.set[setting.id] = state.set[i]; });
    plan.guest = typeof state.guest === "string" ? DEVICES.filter((device) => device.movable && state.guest.split(",").includes(device.id)).map((device) => device.id) : [];
    return plan;
  }
  function words(plan) {
    const lines = ["Home network plan", ""];
    for (const setting of SETTINGS) lines.push(`${setting.ask}: ${setting.options.find((option) => option.id === plan.set[setting.id]).say}`);
    if (plan.set.guest === "y") lines.push(`On the guest network: ${plan.guest.length ? plan.guest.map((id) => deviceById[id].name.toLowerCase()).join(", ") : "nothing yet"}`);
    const left = gaps(plan), sum = tally(plan);
    lines.push("", `Covered: ${covered(plan)}%.`, `Across four outsiders: ${sum.reached} of ${sum.of} devices reached, the box's settings open to ${sum.boxes}.`);
    if (left.length) { lines.push("", "Still to do:"); for (const gap of left) lines.push(`- ${gap.say}`); }
    return lines.join("\n");
  }

  return { SETTINGS, settingById, DEVICES, deviceById, ACTORS, first, starter, strongest, netOf, gaps, covered, wayIn, reach, tally, pack, unpack, words };
})();

globalThis.NetModel = NetModel;
