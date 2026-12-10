const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { webcrypto } = require("node:crypto");
const { Script, createContext } = require("node:vm");
const ts = require("typescript");

const source = readFileSync("src/features/password/generator.ts", "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;
const context = createContext({ exports: {}, crypto: webcrypto, Uint32Array });
new Script(javascript, { filename: "generator.js" }).runInContext(context);
const { generatePassword, chars } = context.exports;

test("password generation handles no selected groups", () => {
  assert.equal(
    generatePassword(20, {
      upper: false,
      lower: false,
      numbers: false,
      symbols: false,
    }),
    null,
  );
});

test("password includes each selected group and only permitted characters", () => {
  const options = { upper: true, lower: true, numbers: true, symbols: true };
  for (const length of [8, 20, 64]) {
    const result = generatePassword(length, options);
    assert.equal(result.password.length, length);
    for (const group of Object.values(chars)) {
      assert.ok(
        [...result.password].some((character) => group.includes(character)),
      );
    }
    assert.ok(
      [...result.password].every((character) =>
        Object.values(chars).some((group) => group.includes(character)),
      ),
    );
    assert.equal(
      result.entropy,
      length * Math.log2(Object.values(chars).join("").length),
    );
  }
});

test("password respects a single selected group", () => {
  const result = generatePassword(32, {
    upper: false,
    lower: false,
    numbers: true,
    symbols: false,
  });
  assert.match(result.password, /^\d{32}$/);
});
