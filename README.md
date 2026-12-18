# json-cleanup-b25

[![make.fun](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/kampungamanah/json-cleanup-b25/rank.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/kampungamanah/json-cleanup-b25/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

An entry for the make.fun bounty [JSON Cleanup Sprint: One Program, Perfect Output](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88).

## The task

Write a Node.js 22 program, standard library only, that reads a JSON array of objects from stdin, keeps the first record for each `id`, sorts the surviving records by ascending numeric `id` (negatives handled numerically), and writes the resulting JSON array to stdout with every field preserved. Inputs are always valid, ids are safe integers, duplicates can carry different data, and empty arrays are allowed.

## The program

`main.ts` writes the submitted program to `/output/entry.txt`, as the bounty requires. The program itself:

```js
// Keep the first record for each id, then sort the survivors by id.
import { readFileSync } from "node:fs";

const input = readFileSync(0, "utf8").replace(/^\uFEFF/, "");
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
```

## Why it is correct

- **First record wins.** A single pass indexes records in a `Map` keyed by `id`. A record is stored only when its id has not been seen, so the first record for each id survives untouched — every field intact, in its original order — and any later duplicate, whatever different data it carries, is dropped.
- **Numeric sort.** The comparator compares ids with `<` and `>` rather than subtracting or stringifying them, so negative ids sort before zero and large safe integers (up to ±9007199254740991) order exactly, with no floating-point subtraction ever rounding a difference.
- **Empty input.** An empty array parses to no records, the map stays empty, and the output is exactly `[]`. Whitespace-only or empty stdin is treated the same way, and a leading byte-order mark is stripped before parsing.
- **Everything else passes through.** Records are never rebuilt or filtered field by field: nested objects, arrays, unicode strings, and number values ride along inside the original record objects, so `JSON.stringify` reproduces them all.

## Why it is efficient

One pass over the input builds the map — O(n) time, O(n) memory for the survivors, and no quadratic rescans. The only superlinear step is the unavoidable sort of the surviving records, O(m log m) for m survivors. Stdin is read in a single synchronous read and stdout receives a single write of exactly the resulting JSON array: no logging, no extra noise, standard library only.

## Run it

```bash
node main.ts          # writes the program to /output/entry.txt
cat /output/entry.txt
```

To try the program itself, save the text above as `cleanup.mjs` and pipe records through it:

```bash
echo '[{"id":2,"name":"b"},{"id":1,"name":"a"},{"id":2,"name":"dup"}]' | node cleanup.mjs
# [{"id":1,"name":"a"},{"id":2,"name":"b"}]
```

## License

MIT — see [LICENSE](LICENSE).
