# tablebase-zed — Agent Guide

Zed extension: `cdylib` built for `wasm32-wasip2` only. Excluded from the
root Cargo workspace — do not add to `members`.

## Conventions

- `extension.toml` `[slash_commands.*]` entries must match the `match` arms
  in `src/lib.rs`.
- Keep `Cargo.lock` committed — Zed builds from source.
- No `rusqlite`/`tablebase-core` deps — they don't compile to wasm; the CSV
  parser in `lib.rs` intentionally mirrors `tablebase-core`'s sniffing.
- `/tablebase-sqlite-*` commands spawn the `tablebase` CLI via
  `zed::process::Command` (API ≥ 0.7) — the CLI must be on PATH; there is no
  configurable path setting.
- Release asset name is fixed: `extension-zed-tablebase.tar.gz`.

## Validation

`make lint` + `make build` (wasm32-wasip2) must pass.
