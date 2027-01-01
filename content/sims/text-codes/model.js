// Text as numbers: the number each character has, and the bytes UTF-8 stores it in. No drawing in here.

function textCodesModel() {
  const hex = (n, wide = 2) => n.toString(16).toUpperCase().padStart(wide, "0");
  const bits = (n) => n.toString(2).padStart(8, "0");

  // The bytes UTF-8 uses for one character number (RFC 3629): 1 to 4, and the first 128 numbers take one
  function bytes(code) {
    if (code < 0x80) return [code];
    const follow = code < 0x800 ? 1 : code < 0x10000 ? 2 : 3;
    const out = [];
    for (let i = 0; i < follow; i++) out.unshift(0x80 | ((code >> (6 * i)) & 0x3f));
    out.unshift([0xc0, 0xe0, 0xf0][follow - 1] | (code >> (6 * follow)));
    return out;
  }

  // One row for each character of the text. Array.from keeps a picture character such as a smile in one piece
  const rows = (text) => Array.from(text).map((ch) => {
    const code = ch.codePointAt(0);
    return { ch, shown: ch === " " ? "space" : ch, code, name: `U+${hex(code, 4)}`, bytes: bytes(code) };
  });

  return { hex, bits, bytes, rows };
}

globalThis.TextCodesModel = textCodesModel();
