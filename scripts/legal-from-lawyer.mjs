// Turns a lawyer's clean legal text (one line per paragraph, `##` chapters, `###` articles, `- ` bullets) into the
// Markdown dialect the site renders (src/app/(legal)/LegalDocument.tsx): blocks separated by blank lines,
// `#` = chapter heading, `##` = article heading, `* ` bullets.
//
//   node scripts/legal-from-lawyer.mjs "<lawyer.md>" <out.md>
//
// It changes FORMATTING ONLY. It then proves it: the visible text of the output (markers stripped, blank lines
// ignored) must equal the visible text of the input, line for line, or the script exits non-zero and writes nothing.
// Published text must be the approved text byte for byte (LegalDocument.tsx header), so never edit the output by hand.

import { readFileSync, writeFileSync } from "node:fs";

const [, , inPath, outPath] = process.argv;
if (!inPath || !outPath) {
  console.error('usage: node scripts/legal-from-lawyer.mjs "<lawyer.md>" <out.md>');
  process.exit(1);
}

const lines = readFileSync(inPath, "utf8").replace(/\r\n/g, "\n").split("\n").filter((l) => l.trim() !== "");

const visible = (line) => line.replace(/^#{1,3}\s+/, "").replace(/^[-*]\s+/, "").trim();

const blocks = [];
let bullets = [];
const flush = () => {
  if (bullets.length) {
    blocks.push(bullets.join("\n"));
    bullets = [];
  }
};

lines.forEach((line, index) => {
  if (/^[-*]\s+/.test(line)) {
    bullets.push("* " + line.replace(/^[-*]\s+/, ""));
    return;
  }
  flush();
  if (index === 0 && /^#\s+/.test(line)) blocks.push(line);                  // document title
  else if (/^##\s+/.test(line)) blocks.push("# " + line.replace(/^##\s+/, "")); // chapter
  else if (/^###\s+/.test(line)) blocks.push("## " + line.replace(/^###\s+/, "")); // article
  else blocks.push(line);
});
flush();

const out = blocks.join("\n\n") + "\n";

const before = lines.map(visible);
const after = out.split("\n").filter((l) => l.trim() !== "").map(visible);
if (before.length !== after.length || before.some((text, i) => text !== after[i])) {
  console.error("the visible text changed: refusing to write");
  process.exit(2);
}
writeFileSync(outPath, out);
console.log(`ok: ${before.length} lines of visible text unchanged; wrote ${outPath}`);
