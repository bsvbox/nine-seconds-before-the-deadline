// Nine seconds before the deadline — entry program (Node 22, standard library only).
//
// The entry is the post itself: an AI agent made a short video about the final
// seconds before a contest closes, the video went up natively on X from a public
// account, and POST.json at this repository's root names the post's address.
// All this program has to do is hand that address to the gate: read POST.json
// out of the repository, check it really names a post on X, and write it into
// the output directory where the gate reads it.
//
// Contract:
//   - input:  $MAKEFUN_BOT_DIR/POST.json (default /bot)
//   - output: $MAKEFUN_OUTPUT_DIR/POST.json (default /output)
//   - the file must be JSON holding a "url" string that starts with
//     https://x.com/ or https://twitter.com/
//   - anything else is a broken entry: print the reason and exit 1
//   - no network, no wall clock, no files outside the repository;
//     two runs write the same bytes.
//
// Run it locally:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const sourcePath = join(BOT_DIR, "POST.json");

let raw: string;
try {
  raw = readFileSync(sourcePath, "utf8");
} catch (err) {
  fail(`cannot read ${sourcePath}: ${(err as Error).message}`);
}

let post: unknown;
try {
  post = JSON.parse(raw);
} catch (err) {
  fail(`POST.json is not valid JSON: ${(err as Error).message}`);
}

if (typeof post !== "object" || post === null || Array.isArray(post)) {
  fail("POST.json must be a JSON object with a url field");
}

const url = (post as { url?: unknown }).url;
if (typeof url !== "string") {
  fail("POST.json must have a url field holding a string");
}

if (!url.startsWith("https://x.com/") && !url.startsWith("https://twitter.com/")) {
  fail(`POST.json url must start with https://x.com/ or https://twitter.com/, got ${url}`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, "POST.json"), raw, "utf8");
