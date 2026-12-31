// claim-check/model.js - The rules behind the claim check: eight made-up posts, the four checks a reader can run on each, what each check finds, and the verdict that fits.
// Every person, place, account, and site is made up, and sites end in .example. Nothing here opens a real page or can hold a password, a code, or an account number.

const ClaimModel = (() => {
  // The four checks, in the order a careful reader runs them
  const CHECKS = [
    { id: "source", name: "Who is behind it?", how: "Leave the post. Look up the account or the site somewhere else." },
    { id: "first", name: "Where did it start?", how: "Find the first place it was said, and read the whole thing there." },
    { id: "picture", name: "Where has this picture been?", how: "Search for the picture itself, and look at it closely." },
    { id: "others", name: "What do others say?", how: "See whether places with a name to lose are saying the same." },
  ];
  const VERDICTS = [
    { id: "holds", name: "Holds up", share: true },
    { id: "twisted", name: "Real thing, wrong story", share: false },
    { id: "made", name: "Made up", share: false },
    { id: "unknown", name: "Can't tell yet", share: false },
  ];

  // Each post: who posted it, what it says, a picture in words, what each check finds, which checks settle it, the verdict, and why.
  const POSTS = [
    { id: "flood", from: "Neighbors of Maple Street", when: "12 minutes ago", says: "Maple Street RIGHT NOW!! The river is over the bridge. Stay home and share so everyone sees this!", picture: "Photo: a street under brown water, with cars in it up to their doors.",
      finds: { source: "A neighborhood group anyone can join and post in. This post is from a member who joined yesterday.", first: "The group post is the earliest copy with these words. It names no photographer.",
        picture: "The same photo appears on a news site six years ago, from a storm in another country. The shop signs in it aren't in English.", others: "The town's own page and the local paper say the river is high and the bridge is open. Neither shows flooding on Maple Street." },
      settles: ["picture", "others"], verdict: "twisted", why: "The photo is real and old, from somewhere else. A real picture with a new caption is the most common fake there is, because nothing in the picture looks wrong." },
    { id: "quote", from: "Town Watch Daily", when: "2 hours ago", says: "Mayor Okafor at last night's meeting: \"We will close every library.\" Unbelievable. Remember this at the next election.", picture: "Photo: the mayor at a microphone.",
      finds: { source: "An account that posts about town politics every day and always takes the same side. It has been around for three years.", first: "The town's record of the meeting has the full sentence: \"We will close every library on the holiday Monday and open again Tuesday.\"",
        picture: "The photo is from the town's own page for last night's meeting.", others: "The local paper's report of the meeting doesn't mention libraries closing." },
      settles: ["first"], verdict: "twisted", why: "The words were said, and the rest of the sentence was cut off. Going back to where it was first said, and reading the whole of it, is the only check that shows this." },
    { id: "shots", from: "Pat (your neighbor)", when: "1 hour ago", says: "FREE flu shots this Saturday at Riverside Clinic, 9 to 1, no appointment!!! Tell everyone!!!", picture: "",
      finds: { source: "Pat is a real neighbor, passing on something seen elsewhere. That tells you Pat believes it, not that it's right.", first: "Riverside Clinic's own site, reached from the address you saved and not from the post, lists the same day and hours.",
        picture: "There is no picture.", others: "The local paper's events page lists it too." },
      settles: ["first", "others"], verdict: "holds", why: "Lots of exclamation marks don't make a thing false. The clinic itself says it, on its own site, and a second place agrees. This one is fine to pass on." },
    { id: "chart", from: "Safe Streets Now", when: "yesterday", says: "Bike thefts EXPLODE in one year. Look at this chart. When will the town act?", picture: "chart",
      finds: { source: "A group that campaigns for more street cameras. It wants you to feel the town is unsafe.", first: "The town's yearly report gives the numbers: 492 bike thefts last year and 503 this year. That is 11 more, about 2 in every 100. The chart's scale starts at 480, not at 0.",
        picture: "The chart was made by the group. The numbers on it match the town's report.", others: "The local paper reported the same figures as \"little changed\"." },
      settles: ["first"], verdict: "twisted", why: "The numbers are real. The chart's scale was cut so that a rise of 11 looks as if thefts nearly doubled. Read the numbers on the scale before you trust the shape." },
    { id: "pickle", from: "Shared by a classmate", when: "3 hours ago", says: "\"Town to replace school buses with catapults, says transport office.\" From dailypickle.example. Is this for real??", picture: "Photo: a yellow bus beside a wooden catapult.",
      finds: { source: "The Daily Pickle's own About page says: \"Everything here is made up, for laughs.\"", first: "The story was first posted on the Daily Pickle. No town office is quoted by name.",
        picture: "Two photos joined together. The bus photo is from a bus maker's catalog.", others: "Nobody else reports it." },
      settles: ["source"], verdict: "made", why: "It's a joke from a site that says so. A joke stops being one when it's passed along without the name of the place it came from. The site's own About page settles it in ten seconds." },
    { id: "shark", from: "WeatherWatch_Real", when: "25 minutes ago", says: "A SHARK on Route 9 after the storm!!! You won't see this on the news.", picture: "Photo: a shark's fin in water on a road, beside a road sign.",
      finds: { source: "The account was made this week. It has no earlier posts, and the name it copies belongs to nobody.", first: "This post is the earliest copy.",
        picture: "No earlier copy of the picture exists anywhere. Up close, the letters on the road sign aren't words, and the car beside the fin has no reflection in the water.", others: "The road agency's page says Route 9 is open and dry. No news outlet has it." },
      settles: ["picture", "others"], verdict: "made", why: "A brand-new account, a picture with no past and details that don't hold together, and nobody with a name to lose saying the same. \"You won't see this on the news\" is a reason to doubt a post, not to believe it." },
    { id: "cure", from: "Health Secrets (Sponsored)", when: "today", says: "Doctors don't want you to know: one spoon of cinnamon at bedtime cures a cold overnight. Tap to order before stocks run out.", picture: "Photo: a spoon of brown powder.",
      finds: { source: "The link goes to a shop that sells cinnamon capsules. The post is a paid ad, marked \"Sponsored\" in small letters.", first: "The shop's page gives no study and no doctor's name.",
        picture: "A stock photo, used by dozens of other sites.", others: "No health agency lists a cure for the common cold. Consumer protection agencies warn about ads that promise a quick cure." },
      settles: ["source", "others"], verdict: "made", why: "The one saying it is the one selling it, and no health body agrees. A secret cure that \"doctors don't want you to know\" is an ad's oldest line." },
    { id: "water", from: "Forwarded many times", when: "40 minutes ago", says: "My cousin's friend works at the water plant and says the tap water isn't safe tonight. Don't drink it. Pass this on to everyone you know.", picture: "",
      finds: { source: "No name, and nobody to ask. \"A cousin's friend\" can't be looked up.", first: "No first copy can be found. The message has been forwarded too many times to trace.",
        picture: "There is no picture.", others: "The water company's own page has no notice. Its phone line has a recorded message that doesn't mention a problem. The local paper has nothing yet." },
      settles: ["others"], verdict: "unknown", why: "Nothing supports it, and nothing rules it out for certain either. So don't pass it on. Check the water company's own page or phone line, which is where a real warning would be, and look again in an hour." },
  ];
  const byId = Object.fromEntries(POSTS.map((post) => [post.id, post]));
  const verdictName = (id) => VERDICTS.find((v) => v.id === id).name;
  const checkName = (id) => CHECKS.find((c) => c.id === id).name;

  // What the reader hears after a verdict. ran is the list of checks they ran before judging.
  function judge(post, given, ran) {
    const right = given === post.verdict, hit = post.settles.some((id) => ran.includes(id));
    const settled = post.settles.map(checkName).join(post.settles.length > 1 ? " or " : "");
    const lines = [right ? `Right: ${verdictName(post.verdict).toLowerCase()}.` : `Not quite. This one is "${verdictName(post.verdict)}".`, post.why];
    if (!hit) lines.push(`The check that settles it: ${settled}`);
    lines.push(post.verdict === "holds" ? "Fine to share." : "Don't share it.");
    return { right, hit, lines };
  }
  // The chart post's two bars, as heights out of 100, on the cut scale the post used and on an honest one that starts at 0
  const bars = (from) => [492, 503].map((n) => Math.round(((n - from) / (510 - from)) * 100));
  // How a run stands: marks is { postId: true or false }
  const score = (marks) => ({ done: POSTS.filter((p) => p.id in marks).length, right: POSTS.filter((p) => marks[p.id] === true).length, of: POSTS.length });

  return { CHECKS, VERDICTS, POSTS, byId, verdictName, checkName, judge, bars, score };
})();
globalThis.ClaimModel = ClaimModel;
