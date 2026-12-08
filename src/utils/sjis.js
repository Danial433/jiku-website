/*
  Shift-JIS (code page 932) helpers for the Lucky Star BOX recreations.

  The original accessories are HSP 3 programs that store and slice text as
  Shift-JIS bytes (strlen / strmid count bytes: 1 for ASCII and half-width
  katakana, 2 for everything else). To reproduce their line breaks exactly,
  including a double-byte character split across two lines, text is converted
  to bytes, sliced, and decoded again the way Windows does.

  Browsers can decode Shift-JIS (TextDecoder) but not encode it, so the encode
  map is built once by decoding every double-byte code. No table is shipped.
*/

let encodeMap = null;

function buildEncodeMap() {
  const map = new Map();
  const decoder = new TextDecoder("shift_jis");
  const pair = new Uint8Array(2);
  for (let lead = 0x81; lead <= 0xfc; lead++) {
    if (lead > 0x9f && lead < 0xe0) continue;
    for (let trail = 0x40; trail <= 0xfc; trail++) {
      if (trail === 0x7f) continue;
      pair[0] = lead;
      pair[1] = trail;
      const ch = decoder.decode(pair);
      // First code wins, as in Windows' best-fit table (NEC row 13 first).
      if (ch.length === 1 && ch !== "�" && !map.has(ch)) map.set(ch, [lead, trail]);
    }
  }
  return map;
}

// Text -> Shift-JIS bytes. Characters Shift-JIS can't hold become "?",
// as a Windows ANSI edit box would turn them.
export function toSjis(text) {
  const bytes = [];
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code >= 0xff61 && code <= 0xff9f) {
      bytes.push(code - 0xff61 + 0xa1); // half-width katakana: one byte
    } else {
      encodeMap ??= buildEncodeMap();
      const pair = encodeMap.get(ch);
      if (pair) bytes.push(pair[0], pair[1]);
      else bytes.push(0x3f);
    }
  }
  return Uint8Array.from(bytes);
}

// Shift-JIS bytes -> text. A lead byte cut off at the end draws nothing in
// GDI, so the decoder's replacement character is dropped.
export function fromSjis(bytes) {
  return new TextDecoder("shift_jis").decode(bytes).replace(/�/g, "");
}

// HSP strmid(text, start, length) on Shift-JIS bytes.
export function sjisMid(bytes, start, length) {
  return fromSjis(bytes.slice(start, start + length));
}
