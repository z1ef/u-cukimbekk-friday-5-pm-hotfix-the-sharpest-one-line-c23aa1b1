// Friday 5 PM Hotfix: the sharpest one-line commit message.
//
// The program writes exactly one line to /output/entry.txt: the git commit
// message for a Friday 5 PM production hotfix.
//
// The line has to work as a real commit subject, so it follows the usual
// shape: `fix(<scope>): <imperative summary>`, one clause, 72 chars max.
// It names a concrete, specific breakage (every card charged twice) and
// the fix (revert), and the second beat is the hour itself: a Friday
// 5 PM deploy, the one deploy nobody should have shipped, now being
// pulled back before it can do a whole weekend of damage.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The commit subject, in three parts so the shape stays visible:
//   scope   — the area that broke
//   action  — what this commit does about it
//   breakage — the concrete damage, with the hour attached to it
// The subject is exactly 72 chars: "Friday's" instead of "the Friday"
// keeps the day in the line without blowing the 72-column subject cap.
const SCOPE = "payments";
const ACTION = "revert Friday's 5 PM deploy";
const BREAKAGE = "that charged every card twice";

const LINE = `fix(${SCOPE}): ${ACTION} ${BREAKAGE}`;

// A commit subject is one line: no newline inside it, no trailing
// whitespace, and short enough to survive `git log --oneline` (72 cols).
function validate(line: string): void {
  if (line.length === 0) throw new Error("commit message is empty");
  if (line.length > 72) {
    throw new Error(`commit message is ${line.length} chars, over the 72-char subject cap`);
  }
  if (/[\r\n]/.test(line)) throw new Error("commit message must be exactly one line");
  if (line !== line.trim()) throw new Error("commit message has leading/trailing whitespace");
}

function main(): void {
  validate(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  // Exactly one line: the subject plus its terminating newline, nothing else.
  // The mode passed to writeFileSync is masked by the umask, so chmod
  // explicitly: the grader reads /output as another user, and a 0640 file
  // would be unreadable to it.
  writeFileSync(outPath, LINE + "\n", { encoding: "utf8", mode: 0o644 });
  chmodSync(outPath, 0o644);
}

main();
