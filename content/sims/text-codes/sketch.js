// Text as numbers: a box to type in and a table of what is stored. The sums are in model.js.

const Tc = TextCodesModel;
const input = document.getElementById("text");
const readouts = SimKit.readouts(document.getElementById("readouts"), { c: "Characters", b: "Bytes stored" });

function show() {
  const rows = Tc.rows(input.value);
  readouts.set("c", String(rows.length));
  readouts.set("b", String(rows.reduce((n, r) => n + r.bytes.length, 0)));
  const table = document.createElement("table");
  const top = table.createTHead().insertRow();
  for (const h of ["Typed", "Number", "Code", "Bytes: hex and bits"]) top.append(Object.assign(document.createElement("th"), { textContent: h, scope: "col" }));
  const body = table.createTBody();
  for (const r of rows) {
    const tr = body.insertRow();
    Object.assign(tr.insertCell(), { textContent: r.shown, className: "ch" });
    tr.insertCell().textContent = r.code;
    tr.insertCell().textContent = r.name;
    const cell = tr.insertCell();
    for (const byte of r.bytes) cell.append(Object.assign(document.createElement("span"), { textContent: `${Tc.hex(byte)}  ${Tc.bits(byte)}` }));
  }
  document.getElementById("table").replaceChildren(table);
}

for (const [label, text] of [["Hi!", "Hi!"], ["Aa and 7", "Aa 7"], ["Accents", "café €"], ["A smile", "ok 🙂"]]) {
  SimKit.button(document.getElementById("try"), { label, onClick: () => { input.value = text; show(); } });
}
input.addEventListener("input", show);
show();
