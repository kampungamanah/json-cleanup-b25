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
// Stricter guard: the emitted text must be valid UTF-8 with no BOM.
// A BOM would break the judge's plain-text gate, and invalid UTF-8
// would corrupt the program on read-back, so fail loudly here.
if (program.charCodeAt(0) === 0xfeff) {
  throw new Error("program must not start with a BOM character");
}
const utf8Bytes = Buffer.from(program, "utf8");
if (utf8Bytes[0] === 0xef && utf8Bytes[1] === 0xbb && utf8Bytes[2] === 0xbf) {
  throw new Error("program must not start with a UTF-8 BOM byte sequence");
}
let roundTripped: string;
try {
  roundTripped = new TextDecoder("utf-8", { fatal: true }).decode(utf8Bytes);
} catch {
  throw new Error("program must be valid UTF-8");
}
if (roundTripped !== program) {
  throw new Error("program does not round-trip as valid UTF-8");
}

const outputDir = "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/entry.txt`, program, "utf8");

// Read-back verification: re-read the written file as raw bytes and
// confirm it is byte-identical to the guarded program text, so a
// truncated or re-encoded write can never pass silently.
const { readFileSync } = await import("node:fs");
const writtenBytes = readFileSync(`${outputDir}/entry.txt`);
if (writtenBytes.length !== utf8Bytes.length) {
  throw new Error(
    `read-back byte length mismatch: wrote ${utf8Bytes.length}, read ${writtenBytes.length}`
  );
}
if (!writtenBytes.equals(utf8Bytes)) {
  throw new Error("read-back bytes do not match the emitted program");
}
if (
  writtenBytes[0] === 0xef &&
  writtenBytes[1] === 0xbb &&
  writtenBytes[2] === 0xbf
) {
  throw new Error("written file must not start with a UTF-8 BOM");
}

// Self-test: the emitted program must keep its two load-bearing
// markers — the Map index that drops later duplicates and the
// explicit numeric sort comparison — or it would silently change
// behaviour while still passing the size and encoding guards.
const requiredMarkers = [
  "new Map()",
  "firstById.has(record.id)",
  "firstById.set(record.id, record)",
  ".sort(",
  "a.id < b.id",
  "a.id > b.id",
];
for (const marker of requiredMarkers) {
  if (!program.includes(marker)) {
    throw new Error(`emitted program is missing required marker: ${marker}`);
  }
}

console.log(`wrote ${charCount} characters to ${outputDir}/entry.txt`);
console.log(
  `read-back verified: ${writtenBytes.length} bytes, Map and numeric-sort markers present`
);
