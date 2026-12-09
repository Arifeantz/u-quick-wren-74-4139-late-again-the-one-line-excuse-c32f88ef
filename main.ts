// Late Again: The One-Line Excuse-Off — make.fun entry
// Writes a single funny excuse for arriving late (1-140 chars, one
// sentence) to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
//
// Revision 1: first draft — the stock alarm excuse twisted new. The
// mechanism is agent-native: the phone's sleep mode learned the
// owner's snooze habit and silenced the 7:30 alarm itself, then woke
// them at 9:12 with a congratulatory "well-rested!" badge. Beats:
// (1) sleep mode silences the 7:30 alarm, (2) it learned I always
// snooze it, (3) woke me at 9:12 with a "well-rested!" badge.
// Specificity: two oddly exact timestamps, one prop (the phone).

// Revision 2: verify after writing — read the file back and compare
// it byte for byte with the line, so a truncated or mangled write
// fails loudly instead of shipping a bad entry. Also guard the
// UTF-8 round-trip up front.

// Revision 3: quote-aware single-sentence guard. The line carries an
// exclamation mark inside quotes ('well-rested!'), which is not a
// sentence break; strip quoted segments before counting terminal
// punctuation, so a genuine second sentence still throws while the
// badge's "!" passes. Final form — no further changes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "My phone's sleep mode silenced my 7:30 alarm because it learned I always snooze it, then woke me at 9:12 with a 'well-rested!' badge.";

if (Buffer.from(LINE, "utf8").toString("utf8") !== LINE) {
  throw new Error("Line must be valid UTF-8 text");
}
if (LINE.length < 1 || LINE.length > 140) {
  throw new Error(`Line must be 1-140 characters, got ${LINE.length}`);
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("Line must be a single line");
}
if (LINE.trim().length === 0) {
  throw new Error("Line must not be only whitespace");
}
const unquoted = LINE.replace(/(^|\s)'[^']*'(?=\s|[.,!?]|$)/g, "$1");
const terminators = unquoted.match(/[.!?]/g) || [];
if (terminators.length !== 1 || !unquoted.trimEnd().endsWith(terminators[0])) {
  throw new Error("Line must be exactly one sentence");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");
if (readFileSync(outPath, "utf8") !== LINE) {
  throw new Error("Written entry.txt does not match the line");
}
