// What can it work out?: what a made-up app can do, work out, and let through, from what is switched on.
// No drawing in here. The conclusions are what an app could work out, not a claim about any real one.

(() => {
  const PERMS = [
    { id: "location", name: "Location" },
    { id: "contacts", name: "Contacts" },
    { id: "camera", name: "Camera" },
    { id: "mic", name: "Microphone" },
    { id: "photos", name: "Photos" },
  ];
  const APPS = [
    { id: "map", name: "Map", needs: ["location"], job: "show the way from where you are" },
    { id: "game", name: "Game", needs: [], job: "let you play" },
    { id: "camera", name: "Camera app", needs: ["camera"], job: "take a picture" },
  ];
  // Worked out from these permissions together; an empty list happens just by using the app
  const FINDS = [
    { needs: [], text: "when you are usually awake" },
    { needs: [], text: "what you tap, and on which device" },
    { needs: ["location"], text: "where you sleep" },
    { needs: ["location"], text: "your school or work hours" },
    { needs: ["contacts"], text: "who your family and friends are" },
    { needs: ["photos"], text: "what your home and things look like" },
    { needs: ["camera"], text: "what is in front of the lens" },
    { needs: ["mic"], text: "who is talking near you" },
    { needs: ["location", "contacts"], text: "who you spend time with" },
    { needs: ["location", "photos"], text: "where each photo was taken" },
  ];
  // open: the choice a service may start with. safer: the lesson's choice.
  const REACH = [
    { id: "posts", short: "Posts", name: "Who sees your posts", open: "Everyone", safer: "Friends", risk: "read your posts" },
    { id: "messages", short: "Messages", name: "Who can message you", open: "Anyone", safer: "People you know", risk: "message or call you" },
    { id: "live", short: "Live location", name: "Live location", open: "On", safer: "Off", risk: "see where you are now" },
    { id: "lookup", short: "Number lookup", name: "Find you by phone number", open: "Anyone", safer: "No one", risk: "find you from your number" },
  ];
  const app = (id) => APPS.find((a) => a.id === id);
  const works = (id, on) => app(id).needs.every((n) => on.includes(n));
  const extra = (id, on) => on.filter((n) => !app(id).needs.includes(n));
  const finds = (on) => FINDS.filter((f) => f.needs.every((n) => on.includes(n)));
  const strangers = (open) => REACH.filter((r) => open.includes(r.id)).map((r) => r.risk);
  globalThis.PermissionModel = { PERMS, APPS, FINDS, REACH, app, works, extra, finds, strangers };
})();
