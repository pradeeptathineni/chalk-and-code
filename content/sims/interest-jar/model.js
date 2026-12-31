// interest-jar/model.js - Money that earns a percent each year: simple interest on the starting amount only, or
// compound interest on everything that is there. Amounts are whole cents, rounded once a year as a statement would.
// No drawing in here, so every number can be tested in Node (tools/tests/interest-jar-model.test.mjs).

function interestJarModel() {
  const START = { amount: 500, rate: 10, years: 5 };

  // One entry for each year from 0: what is there at its end and what was earned during it, in cents
  function grow(amount, rate, years, compound) {
    const start = Math.round(amount * 100);
    const list = [{ year: 0, earned: 0, total: start, onStart: 0, onInterest: 0 }];
    for (let year = 1; year <= years; year++) {
      const before = list[year - 1];
      const earned = Math.round(((compound ? before.total : start) * rate) / 100);
      const onStart = before.onStart + Math.round((start * rate) / 100);
      const total = before.total + earned;
      list.push({ year, earned, total, onStart, onInterest: total - start - onStart });
    }
    return list;
  }

  // Cents as money: 66550 is "USD 665.50", and a whole number of dollars has no point
  function money(cents) {
    const dollars = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const rest = cents % 100;
    return `USD ${dollars}${rest ? `.${String(rest).padStart(2, "0")}` : ""}`;
  }

  // The first year the amount is at least twice what it started as, or 0 if it never is within the limit
  function doubles(amount, rate, compound, limit = 200) {
    const found = grow(amount, rate, limit, compound).find((y) => y.total >= amount * 200);
    return found ? found.year : 0;
  }

  return { START, grow, money, doubles };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.InterestJar = interestJarModel();
