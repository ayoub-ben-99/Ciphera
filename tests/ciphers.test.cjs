const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { webcrypto, pbkdf2Sync } = require("node:crypto");
const { Script, createContext } = require("node:vm");
const ts = require("typescript");

// Compile the browser registry in memory so the tests work on Node 20 without
// a separate build step or TypeScript runtime dependency.
const source = readFileSync("src/features/ciphers/ciphers.ts", "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const context = createContext({
  exports: {}, TextEncoder, TextDecoder, Uint8Array,
  crypto: webcrypto,
  btoa: (value) => Buffer.from(value, "latin1").toString("base64"),
  atob: (value) => Buffer.from(value, "base64").toString("latin1"),
});
new Script(javascript, { filename: "ciphers.js" }).runInContext(context);
const registry = new Map(context.exports.ciphers.map((cipher) => [cipher.id, cipher]));
const cipher = (id) => {
  const value = registry.get(id);
  assert.ok(value, `Missing cipher: ${id}`);
  return value;
};

for (const [id, key] of [["atbash", ""], ["caesar", "3"], ["vigenere", "KEY"], ["railfence", "3"]]) {
  test(`${id} encrypts and decrypts mixed text`, async () => {
    const text = "Hello, Ciphera! العربية 🔐";
    const encrypted = await cipher(id).encrypt(text, key);
    assert.equal(await cipher(id).decrypt(encrypted, key), text);
  });
}

test("Caesar supports zero shift and preserves non-ASCII characters", async () => {
  const text = "Hello العربية 🔐";
  assert.equal(await cipher("caesar").encrypt(text, "0"), text);
});

test("one-time pad round-trips Unicode and rejects malformed input", async () => {
  const otp = cipher("otp");
  const encrypted = await otp.encrypt("أهلاً 🔐", "");
  assert.equal(await otp.decrypt(encrypted, ""), "أهلاً 🔐");
  await assert.rejects(otp.decrypt("abcd:00", ""));
  await assert.rejects(otp.decrypt("zz:aa", ""));
});

test("AES-GCM round-trips, randomizes output, and rejects wrong passphrases", async () => {
  const aes = cipher("aes");
  const first = await aes.encrypt("Secret العربية 🔐", "correct passphrase");
  const second = await aes.encrypt("Secret العربية 🔐", "correct passphrase");
  assert.notEqual(first, second);
  assert.equal(await aes.decrypt(first, "correct passphrase"), "Secret العربية 🔐");
  await assert.rejects(aes.decrypt(first, "wrong passphrase"));
  await assert.rejects(aes.encrypt("text", ""));
});

test("SHA-256 produces the standard digest and has no decrypt operation", async () => {
  const sha = cipher("sha256");
  assert.equal(await sha.encrypt("abc", ""), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(sha.decrypt, undefined);
});

test("PBKDF2 output contains a random salt and a verifiable SHA-256 hash", async () => {
  const pbkdf = cipher("pbkdf2");
  const first = await pbkdf.encrypt("test password", "");
  const second = await pbkdf.encrypt("test password", "");
  const [name, iterations, salt, hash] = first.split("$");
  assert.equal(name, "pbkdf2");
  assert.equal(iterations, "600000");
  assert.match(salt, /^[a-f0-9]{32}$/);
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.equal(hash, pbkdf2Sync("test password", Buffer.from(salt, "hex"), 600000, 32, "sha256").toString("hex"));
  assert.notEqual(first, second);
  assert.equal(pbkdf.decrypt, undefined);
});
