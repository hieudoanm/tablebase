# tablebase-cli — Agent Guide

Binary crate: clap parsing, file existence checks, output formatting,
exit codes. All real work happens in `tablebase-core` — keep it that way.

## Conventions

- clap derive; subcommand enums live in `csv_cmd.rs` / `sqlite_cmd.rs`.
- `DelimiterArg` (`-d/--delimiter`) is the shared override flag.
- JSON output uses `serde_json::to_string_pretty`; tables print aligned
  columns. Don't add colorized output — scripts consume this.

## Validation

```bash
cargo build -p tablebase-cli
cargo run -p tablebase-cli -- csv inspect file.csv
cargo clippy -p tablebase-cli --all-targets -- -D warnings
```
