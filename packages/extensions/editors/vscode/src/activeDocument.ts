/** Resolve the "current" CSV/SQLite file: the focused text editor when it
 * matches, otherwise the resource backing the focused custom editor. */

import * as vscode from 'vscode';
import { activeCsvDocument } from './csvEditor';
import { activeSqliteDocument } from './sqliteEditor';

const CSV_RE = /\.(csv|tsv)$/i;
const SQLITE_RE = /\.(sqlite|sqlite3|db|db3|sdb)$/i;

export type TableKind = 'csv' | 'sqlite';

export function activeTableDocument(
  kind: 'csv'
): vscode.TextDocument | undefined;
export function activeTableDocument(kind: 'sqlite'): vscode.Uri | undefined;
export function activeTableDocument(
  kind: TableKind
): vscode.TextDocument | vscode.Uri | undefined {
  const doc = vscode.window.activeTextEditor?.document;
  if (doc) {
    const re = kind === 'csv' ? CSV_RE : SQLITE_RE;
    if (re.test(doc.fileName)) {
      return doc;
    }
  }
  return kind === 'csv' ? activeCsvDocument() : activeSqliteDocument();
}

/** Uri form of the active table document — for commands that only need a
 * path (e.g. SQLite commands; binary files have no TextDocument). */
export function activeTableUri(kind: TableKind): vscode.Uri | undefined {
  const doc =
    kind === 'csv' ? activeTableDocument('csv') : activeTableDocument('sqlite');
  if (!doc) {
    return undefined;
  }
  return doc instanceof vscode.Uri ? doc : vscode.Uri.file(doc.fileName);
}
