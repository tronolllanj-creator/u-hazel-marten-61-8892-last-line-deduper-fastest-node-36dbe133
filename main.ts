import fs from "node:fs";
// program is top-level only
const name = fs.readdirSync("/input")[0];
const data = fs.readFileSync("/input" + "/" + name);
const buf = new Uint8Array(data.buffer, data.byteOffset, data.length);
const n = buf.length;
let cap = 1024;
while (3 * cap < n) cap <<= 1;
const shift = 32 - Math.log2(cap);
const mask = cap - 1;
const table = new Int32Array(cap);
let end = n;
let write = n;
while (end > 0) {
  let i = end - 2;
  let h = 0x811c9dc5;
  while (i >= 0 && buf[i] !== 10) {
    h = Math.imul(h ^ buf[i], 0x01000193);
    i -= 1;
  }
  const start = i + 1;
  const len = end - 1 - start;
  h ^= Math.imul(len, 0x9e3779b1);
  h ^= h >>> 16;
  h = Math.imul(h, 0x21f0aaad);
  h ^= h >>> 15;
  let idx = h >>> shift;
  while (true) {
    const e = table[idx];
    if (e === 0) {
      write -= len + 1;
      table[idx] = write + 1;
      for (let j = len; j >= 0; j--) {
        buf[write + j] = buf[start + j];
      }
      break;
    } else {
      const s = e - 1;
      if (buf[s + len] === 10) {
        let eq = true;
        for (let j = 0; j < len; j++) {
          if (buf[s + j] !== buf[start + j]) {
            eq = false;
            break;
          }
        }
        if (eq === true) break;
      }
    }
    idx = (idx + 1) & mask;
  }
  end = start;
}
fs.writeFileSync("/output" + "/" + name.replace(/\.[^.\/]+$/, ".out"), buf.subarray(write));
