# AGENTS.md — tablebase

CSV & SQLite toolkit: a Rust CLI (`tablebase`), three editor extensions
(VS Code / Zed / JetBrains), a Next.js landing with browser spreadsheet
editors, and a shared Rust core.

## Structure

- `crates/tablebase-core` — library: CSV dialect sniffing, inspect, column
  stats; SQLite open/query/import helpers (`rusqlite`, bundled)
- `crates/tablebase-cli` — thin `tablebase` binary (clap derive); business
  logic stays in `tablebase-core`
- `packages/landing` — Next.js 16 static export → GitHub Pages
  (`basePath: "/tablebase"`); routes: `/`, `/downloads`, `/editors`,
  `/editors/lite`, `/editors/full`
- `packages/extensions/editors/vscode` — TS extension (esbuild bundle,
  `tablebase` CLI via `child_process`)
- `packages/extensions/editors/zed` — Rust `cdylib` for `wasm32-wasip2`,
  slash commands only (no CLI subprocess, no rusqlite — wasm can't bundle
  SQLite)
- `packages/extensions/editors/jetbrains` — Kotlin IntelliJ plugin shelling
  out to the `tablebase` CLI

## Commands

```bash
cargo build --workspace
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p tablebase-cli -- csv inspect file.csv
cargo run -p tablebase-cli -- sqlite query db.sqlite "SELECT 1"

pnpm install
pnpm typecheck && pnpm lint && pnpm test && pnpm build   # turbo, all packages
make ci          # scripts/ci.sh — everything above + extensions + landing
```

## Conventions

- Rust 2024 edition; `cargo fmt` + `clippy -D warnings` must stay clean.
- `tablebase-cli` stays thin — parsing/SQLite logic lives in
  `tablebase-core` so the Zed wasm build and tests can share it (Zed uses
  its own small CSV parser because `rusqlite` doesn't compile to wasm).
- Landing: `output: "export"` stays; `basePath` is `/tablebase` in
  production. DaisyUI themes are `tablebase-light`/`tablebase-dark`.
- The `/editors/*` spreadsheet code lives under
  `src/{components,hooks,lib}/editors/csv/` — ported from omni; keep the
  atoms/molecules/organisms split.
- Editor extensions must not embed the CLI — they invoke `tablebase` on
  PATH (configurable) or parse CSV in-process (Zed).
- Conventional Commits (commitlint); git hooks via husky + lint-staged.

## Validation

- `cargo test --workspace` + clippy `-D warnings` + `cargo fmt --check`
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` per package
- `make -C packages/extensions/editors/zed lint && make -C .../zed build`
  (wasm32-wasip2)
- `cd packages/extensions/editors/jetbrains && ./gradlew test koverVerify`
- Landing `pnpm build` produces `out/` with `/editors*` routes
