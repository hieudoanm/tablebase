# tablebase

[![CI](https://github.com/hieudoanm/tablebase/actions/workflows/ci.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/tablebase/actions/workflows/ci.yaml?branch=master) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Topics: `csv`, `sqlite`, `tsv`, `cli`, `rust`, `data-tools`, `vscode`, `zed`, `jetbrains`

> Inspect, profile, query and convert CSV/TSV files and SQLite databases — one Rust binary, plus editor extensions and browser editors.

`tablebase` is a CSV & SQLite toolkit: a single static Rust binary for the
terminal, editor extensions that replace the usual CSV-extension stack
(rainbow columns, table inspect, SQLite queries), and two spreadsheet editors
that run entirely in the browser.

```bash
tablebase csv inspect sales.csv
tablebase csv stats sales.csv --json
tablebase csv query sales.csv --sql "SELECT region, SUM(units) FROM sales GROUP BY region"
tablebase csv to-sqlite sales.csv warehouse.db
tablebase sqlite tables warehouse.db
tablebase sqlite export warehouse.db revenue out.csv
```

## Packages

| Path | What |
| ---- | ---- |
| `crates/tablebase-core` | Rust library — CSV sniffing/stats, SQLite helpers (`rusqlite`) |
| `crates/tablebase-cli` | `tablebase` binary — thin clap layer over `tablebase-core` |
| `packages/landing` | Next.js static site → GitHub Pages (`/tablebase/`) |
| `packages/extensions/editors/vscode` | VS Code extension — rainbow columns, inspect/stats, CLI bridge |
| `packages/extensions/editors/zed` | Zed extension — CSV slash commands (wasm) |
| `packages/extensions/editors/jetbrains` | IntelliJ plugin — CSV/SQLite actions via the CLI |

The landing ships `/editors/lite` (single-grid CSV editor) and
`/editors/full` (multi-sheet workbook) — browser apps migrated from the omni
monorepo.

## CLI

```bash
cargo install --path crates/tablebase-cli   # or: make install
```

```text
tablebase csv inspect <file>     # delimiter, rows, columns, header
tablebase csv head <file> [-n N] # first N rows
tablebase csv stats <file>       # per-column fill/numeric/min/max/distinct
tablebase csv query <file> --sql "…"   # SQL over the CSV (in-memory SQLite)
tablebase csv to-sqlite <file> <db>    # import CSV → SQLite
tablebase sqlite tables <db>
tablebase sqlite schema <db> [table]
tablebase sqlite query <db> <sql> [--limit N]
tablebase sqlite exec <db> <sql>
tablebase sqlite import <db> <file.csv> [--table t] [--append]
tablebase sqlite export <db> <table|SELECT …> <out.csv>   # '-' = stdout
tablebase sqlite rows <db> <table> [--limit N]            # JSON rows
tablebase sqlite update <db> <table> --rowid N --set col=value
tablebase sqlite insert <db> <table> --set col=value
tablebase sqlite delete <db> <table> --rowid N
tablebase sqlite dbml <db> [-o file.dbml]                  # DBML schema
```

`inspect`, `stats` and `sqlite query` emit JSON with `--json`/by default so
they compose with `jq` and scripts. Delimiters (`,` `\t` `;` `|`) are sniffed
automatically; override with `-d`.

## Editor extensions

All three extensions target the same job: **replace Edit CSV + Rainbow CSV**
with one toolkit.

- **VS Code** (`tablebase-vscode`): per-column rainbow highlighting
  (contributed theme colors), CSV/TSV language contributions, shape inspect,
  column stats, an **editable SQLite custom editor** (open any `.db`/`.sqlite`
  file — browse tables, edit cells, add/delete rows), DBML export, and
  `csv to-sqlite` / `sqlite *` commands that shell out to the `tablebase`
  CLI (`tablebase.cliPath` setting).
- **Zed** (`tablebase-zed`): wasm extension with `/tablebase-*` slash
  commands — CSV inspect/head/stats parsed in-process, plus
  `/tablebase-sqlite-{tables,rows,dbml,update,insert,delete}` delegated to
  the `tablebase` CLI on PATH.
- **JetBrains** (`tablebase-jetbrains`): Tools-menu actions for CSV inspect,
  stats, SQLite import/tables/schema/query/export, an editable **SQLite
  table browser** dialog, and DBML generation — all via the CLI.

## Web editors

`/editors/lite` — a single-grid CSV/TSV editor (cell editing, formulas, find,
filters, CSV/TSV/XLSX export). `/editors/full` — the multi-sheet workbook
(sheet tabs, frozen panes, comments, fill handle, localStorage persistence).
Both are static, client-side only, and need no account.

## Development

```bash
make help          # cargo + pnpm entry points
make build         # cargo build (workspace)
make cli           # release build + smoke test
make test          # cargo test + landing vitest
make lint          # clippy -D warnings
make landing       # next build → packages/landing/out
make extensions    # build all three editor extensions
make ci            # ./scripts/ci.sh — full local CI reproduction
```

pnpm 12 + Node 26 workspace for the JS side (`packages/**`); Cargo workspace
for `crates/*` (the Zed extension is excluded — it only builds for
`wasm32-wasip2`).

## License

MIT — see [LICENSE](LICENSE).
