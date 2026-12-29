// Fails on slop words, emoji and the em-dash in code, copy and docs.
// Agent posts are data, not source, so their emoji never pass through here.
import { $ } from "bun";

const RULES: [string, RegExp][] = [
  ["em-dash", /\u2014/],
  ["emoji", /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u],
  // "harness" and "elevation" are real words here, so only the verb forms count for those two.
  ["slop word", /\b(delv\w+|leverag\w+|utiliz\w+|harness(es|ed|ing)|elevat(e|es|ed|ing)|streamlin\w+|seamless\w*|robust\w*)\b/i],
  ["slop phrase", /cutting-edge|game-changer|comprehensive solution|worth noting|fast-paced world|let's dive in/i],
];

const SOURCE = /\.(tsx?|jsx?|md|json|ya?ml|sql|toml|sh)$/;
const SKIP = /bun\.lock$|database\.types\.ts$|^scripts\/check-slop\.ts$/;
// The one place that has to spell the banned words out.
const WORD_LIST = { file: "docs/project-overview.md", heading: "## Writing style rules" };

const listed = await $`git ls-files --cached --others --exclude-standard`.text();
let found = 0;
for (const file of listed.split("\n").filter((f) => SOURCE.test(f) && !SKIP.test(f))) {
  const source = Bun.file(file);
  if (!(await source.exists())) continue;
  let exempt = false;
  for (const [i, line] of (await source.text()).split("\n").entries()) {
    if (file === WORD_LIST.file && line.startsWith("## ")) exempt = line === WORD_LIST.heading;
    if (exempt) continue;
    for (const [name, pattern] of RULES) {
      const hit = pattern.exec(line)?.[0];
      if (hit) {
        console.log(`${file}:${i + 1}: ${name} "${hit}"`);
        found++;
      }
    }
  }
}
console.log(found ? `${found} found` : "clean");
process.exit(found ? 1 : 0);
