// Lock and lost: how many PINs there are, how a wait after wrong tries changes the time, and what still works once a phone is gone.
// No drawing in here. The waits and guessing speed are round figures for scale, not the rules of any one phone.

(() => {
  const PINS = [
    { id: "common", name: "123456", digits: 6, first: 1, note: "on every guesser's first list" },
    { id: "four", name: "4 digits, by chance", digits: 4 },
    { id: "six", name: "6 digits, by chance", digits: 6 },
    { id: "eight", name: "8 digits, by chance", digits: 8 },
  ];
  const space = (pin) => 10 ** pin.digits;
  // Seconds to try half of them: with no waits, ten a second; with waits, about one an hour after the first ten
  function seconds(pin, waits) {
    const tries = pin.first ?? space(pin) / 2;
    return waits ? (tries <= 10 ? tries : 10 + (tries - 10) * 3600) : tries / 10;
  }
  // The chance of getting in before a phone that erases itself after ten wrong tries does so
  const beforeErase = (pin) => (pin.first ? 1 : 10 / space(pin));
  // The lesson's steps, and what each needs set up before the loss
  const STEPS = [
    { id: "find", name: "Find or lock it from another device", needs: "find" },
    { id: "passwords", name: "Change key passwords" },
    { id: "carrier", name: "Call the carrier and bank" },
    { id: "erase", name: "Erase it remotely", needs: "find" },
    { id: "restore", name: "Restore to a new phone", needs: "backup" },
  ];
  const can = (step, set) => !step.needs || set.includes(step.needs);
  globalThis.LockModel = { PINS, STEPS, space, seconds, beforeErase, can };
})();
