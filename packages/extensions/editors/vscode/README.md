# tablebase-vscode

VS Code extension for the tablebase CSV/SQLite toolkit — a Rainbow CSV /
Edit CSV replacement.

## Features

- **Rainbow columns** — per-column background tints on CSV/TSV files
  (`tablebase.rainbow.enabled`, toggle via *Tablebase: Toggle Rainbow
  Columns*). Colors are contributed theme keys (`tablebase.rainbow.0–11`),
  themeable like any other color.
- **Inspect** — *Tablebase: Inspect CSV/TSV* shows delimiter, row/column
  counts, header guess and column names; a status-bar item shows `rows×cols`.
- **Stats** — *Tablebase: CSV Column Stats* runs `tablebase csv stats`.
- **SQLite** — *Import CSV into SQLite*, *List SQLite Tables*,
  *Query SQLite Database*, *Export SQLite to CSV* — all via the `tablebase`
  CLI (`tablebase.cliPath` setting, default `tablebase` on PATH).

## Develop

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm build
pnpm package   # → build/extension-vscode-tablebase.vsix
```
