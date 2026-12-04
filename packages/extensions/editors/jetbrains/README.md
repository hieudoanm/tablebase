# tablebase-jetbrains

IntelliJ Platform plugin for the tablebase CSV/SQLite toolkit. Tools-menu
actions shell out to the `tablebase` CLI (path configurable in
Settings → Tools → tablebase).

- CSV: Inspect, Column Stats, Import into SQLite
- SQLite: List Tables, Show Schema, Query, Export to CSV

## Develop

```bash
./gradlew runIde       # sandbox IDE with the plugin
./gradlew buildPlugin  # → build/distributions/tablebase-jetbrains-<v>.zip
./gradlew test         # unit tests (pure-Kotlin helpers)
```
