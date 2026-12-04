# 12 — Operations

## Build & release

```bash
cargo build --release --workspace
cargo test --workspace && cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
pnpm install && pnpm typecheck && pnpm lint && pnpm build   # landing
```

## Debugging

- Dialect surprises: pass explicit delimiter/quote flags — sniffing is a
  default, not a guarantee for pathological files.
- `csv query` loads the whole file into memory — very large files are a
  known limit (no streaming).
- `--json` consumers: field names are a public contract; check
  `06-api-specification.md` before renaming.

## Known sharp edges

- Editor extensions are works in progress — see
  `packages/extensions/editors/README.md` for per-editor status.
- The `Dockerfile` situation mirrors other Rust repos: verify the build
  context before publishing an image.

## Security

- Fully offline: no telemetry, no network egress.
- `sqlite exec` runs arbitrary SQL — it is a local user-invoked tool, not
  a service; do not expose it over a network surface.
