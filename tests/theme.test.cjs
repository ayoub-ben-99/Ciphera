const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const path = require("node:path");

const css = readFileSync("src/app/globals.css", "utf8");
const block = (selector) => {
  const match = css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `Missing ${selector} theme block`);
  return match[1];
};
const variables = (text) => new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));

function componentFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? componentFiles(file) : file.endsWith(".tsx") ? [file] : [];
  });
}

test("light and dark themes define the same tokens used by Tailwind", () => {
  const light = variables(block(":root"));
  const dark = variables(block("\\.dark"));
  assert.deepEqual([...light].sort(), [...dark].sort());
  const theme = block("@theme inline");
  for (const [, token] of theme.matchAll(/--color-[\w-]+\s*:\s*var\((--[\w-]+)\)/g)) {
    assert.ok(light.has(token), `Undefined theme token ${token}`);
  }
});

test("components use theme tokens instead of dark variants or literal palette colors", () => {
  for (const file of componentFiles("src")) {
    const content = readFileSync(file, "utf8");
    assert.doesNotMatch(content, /\bdark:/, file);
    assert.doesNotMatch(content, /(?:bg|text|border|fill|outline|ring)-(?:neutral-\d+|white|black|\[#[0-9a-fA-F]+\])/, file);
  }
});
