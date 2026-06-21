import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const expected = {
  total: 449,
  groups: { enter: 210, exit: 127, loop: 112 }
};

const fail = (message) => {
  console.error(`Public audit failed: ${message}`);
  process.exit(1);
};

const forbidden = [
  String.fromCharCode(21098, 26144),
  "jian" + "ying",
  "Jian" + "ying",
  "Cap" + "Cut",
  "byte" + "img",
  "Byte" + "Dance",
  "dou" + "yin",
  "/" + "Users" + "/",
  "Desk" + "top" + "/",
  "jy" + "_",
  "gif" + "-previews"
];

const walk = (dir) => {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "out", ".git"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
};

const effectsText = fs.readFileSync(path.join(root, "src/effects.ts"), "utf8");
const entries = [...effectsText.matchAll(/\{\s*id:\s*"([^"]+)".*?name:\s*"([^"]+)".*?group:\s*"([^"]+)"/gs)].map((match) => ({
  id: match[1],
  name: match[2],
  group: match[3]
}));

if (entries.length !== expected.total) fail(`expected ${expected.total} effects, found ${entries.length}`);
if (new Set(entries.map((entry) => entry.id)).size !== expected.total) fail("effect IDs are not unique");

for (const [group, count] of Object.entries(expected.groups)) {
  const actual = entries.filter((entry) => entry.group === group).length;
  if (actual !== count) fail(`${group} should be ${count}, found ${actual}`);
}

for (const entry of entries) {
  if (!/^(enter|exit|loop)_\d{3}$/.test(entry.id)) fail(`bad public ID: ${entry.id}`);
}

const snippetsDir = path.join(root, "snippets");
const snippets = fs.readdirSync(snippetsDir).filter((name) => name.endsWith(".tsx.txt"));
if (snippets.length !== expected.total) fail(`expected ${expected.total} snippets, found ${snippets.length}`);

for (const file of walk(root)) {
  const rel = path.relative(root, file);
  if (rel === path.join("tools", "verify-public.mjs")) continue;
  if (/\.(gif|mp4|mov|webm|zip)$/i.test(file)) fail(`generated or archive file should not be public: ${rel}`);
  const text = fs.readFileSync(file, "utf8");
  for (const token of forbidden) {
    if (text.toLowerCase().includes(token.toLowerCase())) fail(`forbidden token in ${rel}`);
  }
  const longNumber = text.match(/\b\d{15,}\b/);
  if (longNumber) fail(`private-looking long numeric ID in ${rel}`);
}

console.log("Public audit passed.");
console.log(`Effects: ${entries.length}. Enter ${expected.groups.enter}, exit ${expected.groups.exit}, loop ${expected.groups.loop}.`);
