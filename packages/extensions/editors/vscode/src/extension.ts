/** tablebase — CSV/TSV + SQLite extension.
 * Activation wiring only; logic lives in csv/rainbow/inspect/cli modules. */

import * as vscode from 'vscode';
import { RainbowHighlighter } from './rainbow';
import { formatShape, inspectDocument } from './inspect';
import { pickDatabase, runTablebase } from './cli';
import { registerSqliteEditor } from './sqliteEditor';
import { registerCsvEditor } from './csvEditor';
import { activeTableDocument, activeTableUri } from './activeDocument';

let rainbow: RainbowHighlighter;
let output: vscode.OutputChannel;
let statusItem: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext): void {
  output = vscode.window.createOutputChannel('tablebase');
  rainbow = new RainbowHighlighter(output);
  context.subscriptions.push(rainbow, output);

  statusItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  statusItem.command = 'tablebase.inspectCsv';
  context.subscriptions.push(statusItem);

  registerSqliteEditor(context, output);
  registerCsvEditor(context);

  const refreshStatus = (editor?: vscode.TextEditor) => {
    const doc =
      editor?.document ??
      vscode.window.activeTextEditor?.document ??
      activeTableDocument('csv');
    if (
      doc &&
      (doc.languageId === 'csv' ||
        doc.languageId === 'tsv' ||
        /\.(csv|tsv)$/i.test(doc.fileName))
    ) {
      const shape = inspectDocument(doc);
      statusItem.text = `$(table) ${shape.rows}×${shape.columns}`;
      statusItem.tooltip = `${doc.fileName} — ${shape.delimiter} delimited, ${shape.hasHeader ? 'header' : 'no header'}`;
      statusItem.show();
    } else {
      statusItem.hide();
    }
  };

  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(refreshStatus),
    vscode.window.onDidChangeTextEditorSelection((e) => refreshStatus(e.textEditor)),
    vscode.workspace.onDidChangeTextDocument((e) => {
      const editor = vscode.window.visibleTextEditors.find(
        (ed) => ed.document === e.document
      );
      if (editor) {
        rainbow.scheduleRefresh(editor);
      }
      refreshStatus(editor);
    }),
    vscode.window.onDidChangeVisibleTextEditors((editors) => {
      for (const ed of editors) {
        rainbow.refresh(ed.document);
      }
      refreshStatus();
    })
  );
  refreshStatus();

  context.subscriptions.push(
    vscode.commands.registerCommand('tablebase.inspectCsv', async () => {
      const doc = activeTableDocument('csv');
      if (!doc) {
        vscode.window.showWarningMessage('tablebase: no active CSV/TSV file');
        return;
      }
      const shape = inspectDocument(doc);
      const text = formatShape(shape, doc.fileName);
      output.clear();
      output.appendLine(text);
      output.show(true);
      vscode.window.showInformationMessage(
        `tablebase: ${shape.rows} rows × ${shape.columns} cols (${shape.delimiter})`
      );
    }),

    vscode.commands.registerCommand('tablebase.statsCsv', async () => {
      const doc = activeTableDocument('csv');
      if (!doc) {
        vscode.window.showWarningMessage('tablebase: no active CSV/TSV file');
        return;
      }
      const file = doc.fileName;
      await doc.save();
      const { code } = await runTablebase(['csv', 'stats', file], output);
      if (code === 0) {
        output.show(true);
      } else {
        vscode.window.showErrorMessage('tablebase: stats failed — see output');
      }
    }),

    vscode.commands.registerCommand('tablebase.toggleRainbow', () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        return;
      }
      const on = rainbow.toggle(editor.document);
      vscode.window.showInformationMessage(
        `tablebase: rainbow columns ${on ? 'on' : 'off'}`
      );
    }),

    vscode.commands.registerCommand('tablebase.csvToSqlite', async () => {
      const doc = activeTableDocument('csv');
      if (!doc) {
        vscode.window.showWarningMessage('tablebase: no active CSV/TSV file');
        return;
      }
      await doc.save();
      const db = await vscode.window.showSaveDialog({
        title: 'Import CSV into SQLite — choose database',
        filters: { SQLite: ['db', 'sqlite', 'sqlite3'] },
      });
      if (!db) {
        return;
      }
      const { code } = await runTablebase(
        ['csv', 'to-sqlite', doc.fileName, db.fsPath],
        output
      );
      if (code === 0) {
        vscode.window.showInformationMessage(
          `tablebase: imported ${doc.fileName} → ${db.fsPath}`
        );
      } else {
        vscode.window.showErrorMessage('tablebase: import failed — see output');
      }
    }),

    vscode.commands.registerCommand('tablebase.sqliteTables', async () => {
      const db =
        activeTableUri('sqlite') ??
        (await pickDatabase('List SQLite tables'));
      if (!db) {
        return;
      }
      const { code } = await runTablebase(
        ['sqlite', 'tables', db.fsPath],
        output
      );
      if (code === 0) {
        output.show(true);
      }
    }),

    vscode.commands.registerCommand('tablebase.sqliteQuery', async () => {
      const db =
        activeTableUri('sqlite') ??
        (await pickDatabase('Query SQLite database'));
      if (!db) {
        return;
      }
      const sql = await vscode.window.showInputBox({
        title: 'SQL query',
        placeHolder: 'SELECT * FROM my_table LIMIT 10',
        ignoreFocusOut: true,
      });
      if (!sql) {
        return;
      }
      const { code } = await runTablebase(
        ['sqlite', 'query', db.fsPath, sql],
        output
      );
      if (code === 0) {
        output.show(true);
      } else {
        vscode.window.showErrorMessage('tablebase: query failed — see output');
      }
    }),

    vscode.commands.registerCommand('tablebase.sqliteExportCsv', async () => {
      const db =
        activeTableUri('sqlite') ??
        (await pickDatabase('Export SQLite table'));
      if (!db) {
        return;
      }
      const source = await vscode.window.showInputBox({
        title: 'Table name or SELECT query',
        placeHolder: 'my_table  (or SELECT ...)',
        ignoreFocusOut: true,
      });
      if (!source) {
        return;
      }
      const out = await vscode.window.showSaveDialog({
        title: 'Export to CSV',
        filters: { CSV: ['csv'] },
        defaultUri: vscode.Uri.file(`${source.replace(/[^\w-]+/g, '_')}.csv`),
      });
      if (!out) {
        return;
      }
      const { code } = await runTablebase(
        ['sqlite', 'export', db.fsPath, source, out.fsPath],
        output
      );
      if (code === 0) {
        vscode.window.showInformationMessage(
          `tablebase: exported to ${out.fsPath}`
        );
      }
    }),

    vscode.commands.registerCommand('tablebase.sqliteDbml', async () => {
      const db =
        activeTableUri('sqlite') ??
        (await pickDatabase('Generate DBML from SQLite'));
      if (!db) {
        return;
      }
      const out = db.fsPath.replace(/\.[^.]+$/, '') + '.dbml';
      const { code, stderr } = await runTablebase(
        ['sqlite', 'dbml', db.fsPath, '-o', out],
        output
      );
      if (code === 0) {
        const doc = await vscode.workspace.openTextDocument(out);
        await vscode.window.showTextDocument(doc);
      } else {
        vscode.window.showErrorMessage(
          `tablebase: dbml failed — ${stderr.trim()}`
        );
      }
    })
  );
}

export function deactivate(): void {
  rainbow?.dispose();
  statusItem?.dispose();
}
