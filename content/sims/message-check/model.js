// Stop or tap?: made-up messages and calls, what pushes on you in each, and where each choice leads.
// No drawing in here. Reading web addresses belongs to Link check; this is about the choice.

(() => {
  const LEVERS = ["Hurry or fear", "A reward", "Wants a secret", "Picks the route", "Authority", "Kindness", "Keep it quiet"];
  const CHOICES = [
    { id: "go", name: "Do what it asks" },
    { id: "reply", name: "Reply and ask" },
    { id: "check", name: "Check another way" },
    { id: "ignore", name: "Delete it" },
  ];
  const ITEMS = [
    { id: "bank", from: "Text: your bank", says: ["Your account closes in 2 hours.", "Tap to confirm your password."], real: false, levers: [0, 2, 3], loses: "your password", way: "Open the bank's own app." },
    { id: "coins", from: "Game chat: a player", says: ["Free coins today only!", "Log in on my page to get them."], real: false, levers: [0, 1, 2, 3], loses: "your game account", way: "Look in the game's own shop." },
    { id: "it", from: "Call: “IT support”", says: ["I'm from IT. There is a problem.", "Read me your sign-in code."], real: false, levers: [2, 4], loses: "your account", way: "Hang up. Call the help desk yourself." },
    { id: "voice", from: "Call: sounds like family", says: ["I'm in trouble, send money now.", "Please don't tell anyone."], real: false, levers: [0, 6], loses: "the money", way: "Hang up. Call them on the number you had." },
    { id: "door", from: "At the door: a stranger", says: ["My hands are full.", "Can you hold the door for me?"], real: false, levers: [5], loses: "who gets into the building", way: "Fetch someone who can check." },
    { id: "coach", from: "Text: your coach's number", says: ["Practice moved to 4 pm.", "See you there."], real: true, levers: [], loses: "practice", way: "Ask a teammate or the team page." },
    { id: "library", from: "Email: the library", says: ["A book is due Friday.", "Renew it at the desk or online."], real: true, levers: [], loses: "a late fee", way: "Open the library site you know." },
  ];
  // What happens: { bad, text }
  function outcome(item, choice) {
    const { real, loses } = item;
    if (choice === "check") return { bad: false, text: real ? "It was real. Checking took a few minutes, and you got it done." : "It was fake. Nothing lost, and now you can report it." };
    if (choice === "go") return real ? { bad: false, text: "It was real, so this time it worked. You couldn't have known that from the message." } : { bad: true, text: `It was fake. You just gave away ${loses}.` };
    if (choice === "reply") return real ? { bad: false, text: "It was real. The answer came from the same sender, so it proved nothing." } : { bad: true, text: "Your reply reached the trickster. Now they know you answer, and they push harder." };
    return real ? { bad: true, text: `It was real. Deleting it cost you: ${loses}.` } : { bad: false, text: "It was fake, so nothing happened. Others may still fall for it: report it too." };
  }
  // The order that helps once something was already typed or paid
  const AFTER = ["Tell someone you trust", "Change the password from the real app", "Call the bank if money is involved", "Report it"];
  globalThis.MessageModel = { LEVERS, CHOICES, ITEMS, AFTER, outcome };
})();
