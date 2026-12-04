# tablebase editor extensions

Editor integrations for the tablebase CSV/SQLite toolkit — together they
replace the typical "Edit CSV + Rainbow CSV" extension stack.

| Dir | Editor | Approach |
| --- | ------ | -------- |
| `vscode/` | VS Code | TS extension: rainbow column highlights, CSV inspect/stats, `tablebase` CLI commands |
| `zed/`    | Zed      | Rust `cdylib` → `wasm32-wasip2`; `/tablebase-*` slash commands, in-process CSV parsing |
| `jetbrains/` | JetBrains | Kotlin plugin; Tools-menu actions shelling out to the `tablebase` CLI |

See each subdirectory's README/AGENTS.md for build commands.
