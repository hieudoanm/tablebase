/**
 * Minimal CSV/TSV line parsing shared by the inspect command and the
 * rainbow-column highlighter. Quote-aware: `"a,b",c` splits into two fields.
 */

export interface DelimitedLine {
  /** Field start offsets (UTF-16 code units, VS Code range coordinates). */
  starts: number[];
  /** Field end offsets (exclusive). */
  ends: number[];
  fields: string[];
}

const DELIMITERS = [',', '\t', ';', '|'];

/** Score a delimiter on one line: more fields = better, consistent with the
 * other candidate lines handled by the caller. */
function scoreDelimiter(line: string, delim: string): number {
  let fields = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === delim && !inQuotes) {
      fields++;
    }
  }
  return fields + 1;
}

/** Pick the delimiter that produces the most fields across the sample. */
export function sniffDelimiter(lines: string[]): string {
  let best = ',';
  let bestScore = 0;
  for (const d of DELIMITERS) {
    const score = lines.reduce((acc, l) => acc + scoreDelimiter(l, d), 0);
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }
  return best;
}

/** Split one line into fields, tracking each field's character span. */
export function splitLine(line: string, delim: string): DelimitedLine {
  const starts: number[] = [];
  const ends: number[] = [];
  const fields: string[] = [];
  let field = '';
  let inQuotes = false;
  let fieldStart = 0;

  const push = (end: number) => {
    starts.push(fieldStart);
    ends.push(end);
    fields.push(field);
    field = '';
  };

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      push(i);
      fieldStart = i + 1;
    } else {
      field += ch;
    }
  }
  push(line.length);
  return { starts, ends, fields };
}

/** Heuristic: first row is a header when every non-empty cell is non-numeric. */
export function looksLikeHeader(fields: string[]): boolean {
  const cells = fields.filter((f) => f.trim() !== '');
  return (
    cells.length > 0 && cells.every((c) => Number.isNaN(Number(c.trim())))
  );
}
