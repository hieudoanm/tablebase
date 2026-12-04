/** Spawn the `tablebase` CLI and collect its output. */

import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import * as vscode from 'vscode';

const BIN = process.platform === 'win32' ? 'tablebase.exe' : 'tablebase';

/** Well-known install locations, checked when `tablebase` isn't on the
 * extension host's PATH (GUI-launched VS Code gets a minimal PATH on macOS). */
function fallbackPaths(): string[] {
  const home = homedir();
  const candidates = [
    join(home, '.local', 'bin', BIN),
    join(home, '.cargo', 'bin', BIN),
  ];
  if (process.platform === 'win32') {
    const local = process.env.LOCALAPPDATA ?? join(home, 'AppData', 'Local');
    candidates.push(join(local, 'Programs', 'tablebase', BIN));
  } else {
    candidates.push('/opt/homebrew/bin/tablebase', '/usr/local/bin/tablebase');
  }
  return candidates;
}

export function cliPath(): string {
  const configured = vscode.workspace
    .getConfiguration('tablebase')
    .get<string>('cliPath');
  if (configured && configured !== 'tablebase') {
    return configured;
  }
  for (const candidate of fallbackPaths()) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return 'tablebase';
}

export function runTablebase(
  args: string[],
  output: vscode.OutputChannel
): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const bin = cliPath();
    output.appendLine(`$ ${bin} ${args.join(' ')}`);
    execFile(bin, args, { maxBuffer: 32 * 1024 * 1024 }, (error, stdout, stderr) => {
      output.append(stdout);
      output.append(stderr);
      if (error && (error as NodeJS.ErrnoException).code === 'ENOENT') {
        output.appendLine(
          'tablebase: CLI not found — install it (scripts/install-local.sh) ' +
            'or set "tablebase.cliPath" in settings.'
        );
      }
      const code =
        error && typeof error.code === 'number' ? error.code : error ? 1 : 0;
      resolve({ code, stdout, stderr });
    });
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
