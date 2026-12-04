import * as vscode from 'vscode';
import { sniffDelimiter, splitLine, looksLikeHeader } from './csv';

const MAX_SCAN_LINES = 10_000;

export interface CsvShape {
  rows: number;
  columns: number;
  delimiter: string;
  hasHeader: boolean;
  headers: string[];
}

export function inspectDocument(doc: vscode.TextDocument): CsvShape {
  const sample: string[] = [];
  const limit = Math.min(doc.lineCount, MAX_SCAN_LINES);
  for (let i = 0; i < limit; i++) {
    sample.push(doc.lineAt(i).text);
  }
  const delim = sniffDelimiter(sample);
  let columns = 0;
  let nonEmpty = 0;
  let firstFields: string[] = [];
  for (let i = 0; i < limit; i++) {
    const text = sample[i];
    if (text.trim() === '') {
      continue;
    }
    const parsed = splitLine(text, delim);
    if (i === 0 || firstFields.length === 0) {
      firstFields = parsed.fields;
    }
    columns = Math.max(columns, parsed.fields.length);
    nonEmpty++;
  }
  const hasHeader = firstFields.length > 0 && looksLikeHeader(firstFields);
  return {
    rows: Math.max(0, nonEmpty - (hasHeader ? 1 : 0)),
    columns,
    delimiter: delim === '\t' ? 'TAB' : delim,
    hasHeader,
    headers: hasHeader ? firstFields : [],
  };
}

export function formatShape(shape: CsvShape, fileName: string): string {
  const lines = [
    `${fileName}`,
    `  delimiter : ${shape.delimiter}`,
    `  rows      : ${shape.rows}`,
    `  columns   : ${shape.columns}`,
    `  header    : ${shape.hasHeader ? 'yes' : 'no'}`,
  ];
  if (shape.headers.length > 0) {
    lines.push('  columns   :');
    shape.headers.forEach((h, i) => lines.push(`    [${i}] ${h}`));
  }
  return lines.join('\n');
}
