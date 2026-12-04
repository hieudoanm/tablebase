# tablebase-zed

Zed extension for tablebase — CSV/TSV slash commands, compiled to
`wasm32-wasip2`.

- `/tablebase-inspect <file.csv>` — delimiter, rows, columns, header
- `/tablebase-head <file.csv> [n]` — first n rows as CSV
- `/tablebase-stats <file.csv>` — per-column fill/numeric/min/max/distinct

Results return as slash-command text (Zed's API has no worktree write or
command-palette surface). Parsing is in-process via the `csv` crate —
`rusqlite`/`tablebase-core` deliberately not used (SQLite doesn't compile
to wasm).

## Develop

```bash
make build     # cargo build --release --target wasm32-wasip2
make package   # → download/extension-zed-tablebase.tar.gz
make lint      # clippy -D warnings
```
