import type { ReactNode } from "react";
import styles from "./legal.module.css";

// Renders a dated, lawyer-approved policy archive (e.g.
// /confidentialitate/2026-10-01) from the Markdown file the lawyer delivered,
// so the published text is the approved text byte for byte — nothing is
// retyped into JSX. Handles exactly the Markdown those files use: `#`/`##`
// headings, paragraphs (trailing double-space = line break), `* `/`- ` lists,
// pipe tables (with or without leading pipes: the launch edition writes each
// row as its own paragraph, `a | b` with a `--- | ---` separator row), *italic*,
// backslash escapes and &lt;/&gt;/&amp;. **Bold** markers render as bold, as in the older archives (Andra, 2026-11-25: the formatting of
// /confidentialitate/2026-10-01 is correct), unless the page passes `plainEmphasis`: the launch-edition Privacy and Cookie pages do ("don't make any
// text bold except for the headings"): the words stay, the emphasis goes. Table headings are bold by the stylesheet either way.
//
// HTML comments are dropped: in the lawyer's files they are internal notes
// marked "de eliminat înainte de publicare". A final version has none.
//
// The Terms archives (termeni-si-conditii/2026-09-*) keep their own renderer;
// they are published and approved as they are.

function decode(text: string): string {
  return text
    .replace(/\\([.+\-#*()[\]_!])/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|https:\/\/[^\s)]+[^\s).,;])/g;

function renderInline(text: string, plain = false): ReactNode[] {
  return decode(text)
    .split(INLINE)
    .filter((part) => part !== "")
    .map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return plain ? part.slice(2, -2) : <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("https://")) {
        return (
          <a key={index} href={part} target="_blank" rel="noopener noreferrer">
            {part}
          </a>
        );
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <em key={index}>{part.slice(1, -1)}</em>;
      }
      return part;
    });
}

function tableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

// Launch-edition tables: a header paragraph `a | b | c`, a separator paragraph `--- | --- | ---`, then one paragraph per row with the same number of
// cells. Returns the table's blocks (header, rows) and how many source blocks it used, or null when `blocks[start]` does not begin a table.
const SEPARATOR = /^:?-{3,}:?(\s*\|\s*:?-{3,}:?)+$/;

function readTable(blocks: string[], start: number): { header: string; rows: string[]; used: number } | null {
  const header = blocks[start];
  const separator = blocks[start + 1];
  if (!header || !separator || header.includes("\n") || separator.includes("\n")) return null;
  if (!SEPARATOR.test(separator.trim()) || /^#{1,2} /.test(header)) return null;
  const columns = tableCells(header).length;
  if (columns < 2 || tableCells(separator).length !== columns) return null;
  const rows: string[] = [];
  for (let i = start + 2; i < blocks.length; i += 1) {
    const row = blocks[i];
    if (row.includes("\n") || /^#{1,2} /.test(row) || !row.includes("|") || tableCells(row).length !== columns) break;
    rows.push(row);
  }
  return { header, rows, used: 2 + rows.length };
}

function renderTable(table: { header: string; rows: string[] }, index: number, plain: boolean): ReactNode {
  const columns = tableCells(table.header).length;
  return (
    <div key={index} className={styles.tableWrap}>
      <table style={{ tableLayout: "fixed", minWidth: columns <= 3 ? "100%" : "76rem" }}>
        <thead>
          <tr>
            {tableCells(table.header).map((cell, i) => (
              <th key={i} style={{ whiteSpace: "normal" }}>{renderInline(cell, plain)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r}>
              {tableCells(row).map((cell, i) => (
                <td key={i}>{renderInline(cell, plain)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderBlocks(blocks: string[], plain: boolean): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; ) {
    const table = readTable(blocks, i);
    if (table) {
      out.push(renderTable(table, i, plain));
      i += table.used;
    } else {
      out.push(renderBlock(blocks[i], i, plain));
      i += 1;
    }
  }
  return out;
}

function renderBlock(block: string, index: number, plain: boolean): ReactNode {
  const heading = /^(#{1,2}) (.+)$/.exec(block);
  if (heading) {
    return heading[1] === "#" ? (
      <h2 key={index}>{renderInline(heading[2], plain)}</h2>
    ) : (
      <h3 key={index}>{renderInline(heading[2], plain)}</h3>
    );
  }

  const lines = block.split("\n");

  if (lines.every((line) => line.trim().startsWith("|"))) {
    const [head, , ...rows] = lines; // second line is the | --- | separator
    return (
      <div key={index} className={styles.tableWrap}>
        <table style={{ tableLayout: "fixed", width: "88rem" }}>
          <thead>
            <tr>
              {tableCells(head).map((cell, i) => (
                <th key={i}>{renderInline(cell, plain)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {tableCells(row).map((cell, i) => (
                  <td key={i}>{renderInline(cell, plain)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (lines.every((line) => /^[*-] /.test(line))) {
    return (
      <ul key={index}>
        {lines.map((line, i) => (
          <li key={i}>{renderInline(line.slice(2), plain)}</li>
        ))}
      </ul>
    );
  }

  return (
    <p key={index} style={{ whiteSpace: "pre-line" }}>
      {renderInline(block.replace(/ {2,}\n/g, "\n").replace(/ +$/, ""), plain)}
    </p>
  );
}

/**
 * `markdown` is the policy file's contents. Each page reads its own file with a
 * literal path (as the Terms archives do): a path built from a prop here makes
 * the bundler trace — and deploy — the whole project.
 */
export default function LegalDocument({
  markdown,
  download,
  plainEmphasis = false,
}: {
  markdown: string;
  /** Render **bold** markers as plain words (the launch-edition policies). Default: bold, as the older archives. */
  plainEmphasis?: boolean;
  /** Optional "download a copy" link, shown under the date (e.g. a PDF). */
  download?: { href: string; label: string };
}) {
  const plain = plainEmphasis;
  const source = markdown.replace(/<!--[\s\S]*?-->/g, "").trim();
  const [title, updated, ...blocks] = source.split(/\n\s*\n/);

  return (
    <main className={styles.main}>
      <h1 className={styles.h1}>{renderInline(title.replace(/^# /, ""), plain)}</h1>
      <p className={styles.updated}>{renderInline(updated, plain)}</p>
      {download && (
        <p className={styles.download}>
          <a href={download.href} download>
            {download.label}
          </a>
        </p>
      )}
      <div className={styles.body}>{renderBlocks(blocks, plain)}</div>
    </main>
  );
}
