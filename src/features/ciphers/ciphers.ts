export type Kind = "historical" | "modern" | "hash";
export interface Cipher {
  id: string;
  name: string;
  kind: Kind;
  keyDefault?: string;
  encrypt: (text: string, key: string) => Promise<string>;
  decrypt?: (text: string, key: string) => Promise<string>;
}
const enc = new TextEncoder(),
  dec = new TextDecoder("utf-8", { fatal: true });
const mod = (n: number, m: number) => ((n % m) + m) % m;
const shift = (text: string, fn: (i: number, c: number) => number) =>
  [...text]
    .map((ch, i) => {
      const c = ch.charCodeAt(0);
      return c < 32 || c >= 127
        ? ch
        : String.fromCharCode(32 + mod(fn(i, c - 32), 95));
    })
    .join("");
const hex = (b: Uint8Array) =>
  Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const unhex = (s: string) => {
  if (!/^(?:[0-9a-fA-F]{2})*$/.test(s)) throw Error("صيغة Hex غير صالحة");
  return Uint8Array.from(s.match(/../g) || [], (x) => parseInt(x, 16));
};
const b64 = (b: Uint8Array) => {
  let s = "";
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s);
};
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const railCount = (k: string) =>
  Math.min(10, Math.max(2, Math.floor(Number(k)) || 3));
function order(len: number, rails: number) {
  let r = 0,
    d = 1;
  const p: number[] = [];
  for (let i = 0; i < len; i++) {
    p.push(r);
    if (r === 0) d = 1;
    else if (r === rails - 1) d = -1;
    r += d;
  }
  return [...p.keys()].sort((a, b) => p[a] - p[b] || a - b);
}
const iterations = 600000;
async function aesKey(pass: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey(
    "raw",
    enc.encode(pass),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export const ciphers: Cipher[] = [
  {
    id: "atbash",
    name: "Atbash",
    kind: "historical",
    encrypt: async (t) => shift(t, (_, c) => 94 - c),
    decrypt: async (t) => shift(t, (_, c) => 94 - c),
  },
  {
    id: "caesar",
    name: "Caesar",
    kind: "historical",
    keyDefault: "3",
    encrypt: async (t, k) =>
      shift(
        t,
        (_, c) =>
          c +
          (Number.isFinite(Number(k)) && k.trim() ? Math.floor(Number(k)) : 3),
      ),
    decrypt: async (t, k) =>
      shift(
        t,
        (_, c) =>
          c -
          (Number.isFinite(Number(k)) && k.trim() ? Math.floor(Number(k)) : 3),
      ),
  },
  {
    id: "vigenere",
    name: "Vigenère",
    kind: "historical",
    keyDefault: "KEY",
    encrypt: async (t, k) => {
      const key = [...(k || "KEY")].map((c) => mod(c.charCodeAt(0) - 32, 95));
      return shift(t, (i, c) => c + key[i % key.length]);
    },
    decrypt: async (t, k) => {
      const key = [...(k || "KEY")].map((c) => mod(c.charCodeAt(0) - 32, 95));
      return shift(t, (i, c) => c - key[i % key.length]);
    },
  },
  {
    id: "railfence",
    name: "Rail Fence",
    kind: "historical",
    keyDefault: "3",
    encrypt: async (t, k) => {
      const a = [...t];
      return order(a.length, railCount(k))
        .map((i) => a[i])
        .join("");
    },
    decrypt: async (t, k) => {
      const a = [...t],
        out: string[] = new Array(a.length);
      order(a.length, railCount(k)).forEach((i, p) => (out[i] = a[p]));
      return out.join("");
    },
  },
  {
    id: "otp",
    name: "One-Time Pad",
    kind: "historical",
    encrypt: async (t) => {
      const data = enc.encode(t),
        pad = crypto.getRandomValues(new Uint8Array(data.length));
      return `${hex(data.map((b, i) => b ^ pad[i]))}:${hex(pad)}`;
    },
    decrypt: async (t) => {
      const parts = t.split(":");
      if (parts.length !== 2)
        throw Error("الصيغة المطلوبة: النص المشفر:المفتاح");
      const c = unhex(parts[0]),
        k = unhex(parts[1]);
      if (c.length !== k.length)
        throw Error("يجب أن يتساوى طول المفتاح والنص المشفر");
      return dec.decode(c.map((b, i) => b ^ k[i]));
    },
  },
  {
    id: "aes",
    name: "AES-256-GCM",
    kind: "modern",
    keyDefault: "",
    encrypt: async (t, k) => {
      if (!k) throw Error("أدخل عبارة المرور");
      const salt = crypto.getRandomValues(new Uint8Array(16)),
        iv = crypto.getRandomValues(new Uint8Array(12)),
        key = await aesKey(k, salt),
        ct = new Uint8Array(
          await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            key,
            enc.encode(t),
          ),
        ),
        out = new Uint8Array(28 + ct.length);
      out.set(salt);
      out.set(iv, 16);
      out.set(ct, 28);
      return b64(out);
    },
    decrypt: async (t, k) => {
      if (!k) throw Error("أدخل عبارة المرور");
      const raw = unb64(t);
      if (raw.length < 44) throw Error("النص المشفر غير صالح");
      const key = await aesKey(k, raw.slice(0, 16));
      return dec.decode(
        await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: raw.slice(16, 28) },
          key,
          raw.slice(28),
        ),
      );
    },
  },
  {
    id: "sha256",
    name: "SHA-256",
    kind: "hash",
    encrypt: async (t) =>
      hex(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(t)))),
  },
  {
    id: "pbkdf2",
    name: "PBKDF2-SHA256",
    kind: "hash",
    encrypt: async (t) => {
      const salt = crypto.getRandomValues(new Uint8Array(16)),
        base = await crypto.subtle.importKey(
          "raw",
          enc.encode(t),
          "PBKDF2",
          false,
          ["deriveBits"],
        ),
        bits = await crypto.subtle.deriveBits(
          { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
          base,
          256,
        );
      return `pbkdf2$${iterations}$${hex(salt)}$${hex(new Uint8Array(bits))}`;
    },
  },
];
