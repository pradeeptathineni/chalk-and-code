// Who gets in? Which sign-in protections stop which attacks. No drawing in here.
//
// What the model leaves out: real attacks combine these and try many people at once, and an account's recovery
// route can be weaker than its sign-in. A passkey is tied to the site it was made for, so a look-alike site
// is handed nothing.

(() => {
  const ATTACKS = [
    { id: "guess", name: "Guesses common passwords" },
    { id: "leak", name: "Uses a password leaked elsewhere" },
    { id: "fake", name: "Builds a fake sign-in page" },
    { id: "number", name: "Takes over your phone number" },
  ];
  const GUARDS = [
    { id: "password", name: "Password only" },
    { id: "text", name: "Texted code" },
    { id: "app", name: "Code from an app" },
    { id: "passkey", name: "Passkey" },
  ];

  // `habit` is the password: "reused" and short, or "unique" and long
  function attempt(attack, guard, habit) {
    const out = (gets, why) => ({ gets, why });
    if (guard === "passkey") {
      if (attack === "fake") return out(false, "The passkey belongs to the real site. The fake page is offered nothing it can use.");
      return out(false, "There is no password or code to guess, leak, or redirect. The secret half stays on your device.");
    }
    if (attack === "fake") return out(true, guard === "password" ? "You typed the password into their page. Now they have it." : "You typed the password and then the code into their page. They passed both to the real site at once.");
    if (attack === "number") {
      if (guard === "password") return out(false, "Your number has nothing to do with this account's sign-in.");
      if (guard === "app") return out(false, "The code comes from the app on your phone, not from your number.");
      if (habit === "unique") return out(false, "They now get your texts, but they still lack your password.");
      return out(true, "They know your reused password, and the texted code now comes to them.");
    }
    if (habit === "unique") return out(false, attack === "guess" ? "A long password made for this site is not on any list of common ones." : "What leaked elsewhere does not open this account.");
    if (guard === "password") return out(true, attack === "guess" ? "A short, popular password is among the first guesses." : "The same password was on the other site, so it opens this one too.");
    return out(false, "They have the password, but not the code.");
  }

  globalThis.SignInModel = { ATTACKS, GUARDS, attempt };
})();
