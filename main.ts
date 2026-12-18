// json-cleanup-b25 — entry for the make.fun bounty
// "JSON Cleanup Sprint: One Program, Perfect Output".
//
// The bounty is judged on one text: the source code of a Node.js 22
// program that reads a JSON array of objects from stdin, keeps the
// first record for each id, sorts the survivors by ascending numeric
// id, and writes the resulting JSON array to stdout with every field
// preserved. This program writes that source code to
// /output/entry.txt.
//
// The submitted program, in short:
//   * readFileSync(0, "utf8") takes all of stdin in one read;
//   * a Map indexes records by id in a single pass, so the first
//     record for an id wins and later duplicates are dropped;
//   * the survivors are sorted with an explicit numeric comparison,
//     so negatives and large safe integers order numerically;
//   * JSON.stringify writes exactly the resulting array, nothing else.

import { mkdirSync, writeFileSync } from "node:fs";

const program = `// Keep the first record for each id, then sort the survivors by id.
import { readFileSync } from "node:fs";

const input = readFileSync(0, "utf8").replace(/^\\uFEFF/, "");
const records = input.trim() ? JSON.parse(input) : [];

// One pass: the first record seen for an id wins, so later
// duplicates are dropped and every field of the first survives.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) {
    firstById.set(record.id, record);
  }
}

// Compare ids numerically (not as strings), so negatives and
// large safe integers land in the right order.
const sorted = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0
);

process.stdout.write(JSON.stringify(sorted));
`;

// The bounty gate accepts UTF-8 text of 1 to 1000 characters that is
// not only white space. Guard both limits here so a future edit can
// never silently break the entry: fail loudly instead of writing an
// invalid file.
const charCount = [...program].length;
if (charCount < 1 || charCount > 1000) {
  throw new Error(`program must be 1-1000 characters, got ${charCount}`);
}
if (program.trim().length === 0) {
  throw new Error("program must not be only white space");
}

const outputDir = "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/entry.txt`, program, "utf8");
console.log(`wrote ${charCount} characters to ${outputDir}/entry.txt`);
