# 00 — Overview

Product vision and scope for `tablebase`.

`tablebase` is a CSV and SQLite toolkit in a single Rust binary. It exists to
replace the pile of one-off scripts people write to answer simple questions
about tabular data:

- "What does this CSV actually look like?" → `tablebase csv inspect`
- "Give me per-column stats" → `tablebase csv stats`
- "Run a quick GROUP BY without importing anything" → `tablebase csv query`
- "Load this CSV into my database" → `tablebase sqlite import` /
  `tablebase csv to-sqlite`
- "Dump this table back out" → `tablebase sqlite export`

Design goals:

- **Zero configuration.** No config file, no project scaffolding — point the
  binary at a file.
- **Zero runtime dependencies.** One static binary; SQLite is compiled in.
- **Scriptable.** Deterministic output, `--json` where it matters, non-zero
  exit codes on failure — safe in Makefiles, CI jobs and pipelines.
- **Local-first.** Everything runs on your machine; nothing is uploaded.

Non-goals (for now): a query REPL, a GUI, streaming multi-GB files, and
non-SQLite database drivers.
