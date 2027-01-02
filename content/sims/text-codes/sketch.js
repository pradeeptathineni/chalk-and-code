// Text as numbers: a box to type in and a table of what is stored. The sums are in model.js.

const Tc = TextCodesModel;
const input = document.getElementById("text");
const readouts = SimKit.readouts(document.getElementById("readouts"), { c: "Characters", b: "Bytes stored" });

let flipped = null; // the bytes after the learner has changed some bits

function show(changed) {
  if (changed !== true) flipped = null;
  const rows = Tc.rows(input.value);
  readouts.set("c", String(rows.length));
  readouts.set("b", String(rows.reduce((n, r) => n + r.bytes.length, 0)));
  const table = document.createElement("table");
  const top = table.createTHead().insertRow();
  for (const h of ["Typed", "Number", "Code", "Bytes: hex and bits"]) top.append(Object.assign(document.createElement("th"), { textContent: h, scope: "col" }));
  const body = table.createTBody();
  let place = 0; // which stored byte comes next
  for (const r of rows) {
    const tr = body.insertRow();
    Object.assign(tr.insertCell(), { textContent: r.shown, className: "ch" });
    tr.insertCell().textContent = r.code;
    tr.insertCell().textContent = r.name;
    const cell = tr.insertCell();
    for (const first of r.bytes) {
      const at = place++;
      const byte = flipped ? flipped[at] : first;
      const line = Object.assign(document.createElement("span"), { textContent: `${Tc.hex(byte)}`, className: "byte" });
      Tc.bits(byte).split("").forEach((bit, i) => {
        const button = Object.assign(document.createElement("button"), { type: "button", textContent: bit, className: "bit" });
        button.setAttribute("aria-label", `Byte ${at + 1}, bit ${i + 1}: ${bit}. Flip it`);
        if (flipped && ((flipped[at] ^ first) >> (7 - i)) & 1) button.setAttribute("aria-pressed", "true");
        button.addEventListener("click", () => {
          flipped = flipped || Tc.rows(input.value).flatMap((row) => row.bytes);
          flipped[at] ^= 1 << (7 - i);
          show(true);
          document.querySelector(`#table button[aria-label^="Byte ${at + 1}, bit ${i + 1}:"]`).focus();
        });
        line.append(button);
      });
      cell.append(line);
    }
  }
  document.getElementById("table").replaceChildren(table);
  const now = flipped && new TextDecoder().decode(new Uint8Array(flipped));
  document.getElementById("read").textContent = !flipped ? "Tap any bit to flip it, and see what the bytes say then."
    : now === input.value ? "The bits are back as they were."
    : `The stored bytes now read: ${now}${now.includes("\uFFFD") ? ". The mark \uFFFD means those bytes no longer make a character." : ""}`;
}

for (const [label, text] of [["Hi!", "Hi!"], ["Aa and 7", "Aa 7"], ["Accents", "café €"], ["A smile", "ok 🙂"]]) {
  SimKit.button(document.getElementById("try"), { label, onClick: () => { input.value = text; show(); } });
}
input.addEventListener("input", () => show());
show();
