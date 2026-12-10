export const chars = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}",
};
export type Group = keyof typeof chars;
export const groups: Group[] = ["upper", "lower", "numbers", "symbols"];
function randomIndex(max: number) {
  const limit = Math.floor(0x100000000 / max) * max;
  const a = new Uint32Array(1);
  do {
    crypto.getRandomValues(a);
  } while (a[0] >= limit);
  return a[0] % max;
}

export function generatePassword(
  length: number,
  options: Record<Group, boolean>,
) {
  const selected = groups.filter((id) => options[id]);
  if (!selected.length) return null;
  const pool = selected.map((id) => chars[id]).join("");
  const result = selected.map((id) => chars[id][randomIndex(chars[id].length)]);
  while (result.length < length) result.push(pool[randomIndex(pool.length)]);
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return {
    password: result.join(""),
    entropy: length * Math.log2(pool.length),
  };
}
