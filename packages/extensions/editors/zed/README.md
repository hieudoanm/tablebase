# tablebase-zed

Zed extension for tablebase — CSV/TSV slash commands, compiled to
`wasm32-wasip2`.

- `/tablebase-inspect <file.csv>` — delimiter, rows, columns, header
- `/tablebase-head <file.csv> [n]` — first n rows as CSV
- `/tablebase-stats <file.csv>` — per-column fill/numeric/min/max/distinct
- `/tablebase-sqlite-tables <file.db>` — tables + row counts
- `/tablebase-sqlite-rows <file.db> <table> [limit]` — rows as JSON
- `/tablebase-sqlite-dbml <file.db>` — DBML schema text
- `/tablebase-sqlite-update <file.db> <table> <rowid> <col> <value>`
- `/tablebase-sqlite-insert <file.db> <table> [col=value ...]`
- `/tablebase-sqlite-delete <file.db> <table> <rowid>`

CSV parsing is in-process via the `csv` crate; the `tablebase-sqlite-*`
commands delegate to the `tablebase` CLI on PATH (`zed_extension_api`'s
`process::Command`, added in API 0.7) — install the CLI first.

## Develop

```bash
make build     # cargo build --release --target wasm32-wasip2
make package   # → download/extension-zed-tablebase.tar.gz
make lint      # clippy -D warnings
```
