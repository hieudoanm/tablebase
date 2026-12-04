/** Spawn the `tablebase` CLI and collect its output. */

import { execFile } from 'node:child_process';
import * as vscode from 'vscode';

export function cliPath(): string {
  return vscode.workspace
    .getConfiguration('tablebase')
    .get<string>('cliPath', 'tablebase');
}

export function runTablebase(
  args: string[],
  output: vscode.OutputChannel
): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    output.appendLine(`$ ${cliPath()} ${args.join(' ')}`);
    execFile(
      cliPath(),
      args,
      { maxBuffer: 32 * 1024 * 1024 },
      (error, stdout, stderr) => {
        output.append(stdout);
        output.append(stderr);
        const code =
          error && typeof error.code === 'number' ? error.code : error ? 1 : 0;
        resolve({ code, stdout, stderr });
      }
    );
  });
}

/** Ask the user for a file path (open dialog filtered to databases). */
export async function pickDatabase(
  title: string
): Promise<vscode.Uri | undefined> {
  const uris = await vscode.window.showOpenDialog({
    title,
    canSelectMany: false,
    filters: { SQLite: ['db', 'sqlite', 'sqlite3', 'db3'] },
  });
  return uris?.[0];
}
