# tablebase-jetbrains — Agent Guide

Kotlin IntelliJ plugin; all work delegates to the `tablebase` CLI via
`ProcessBuilder` off the EDT. Modeled on markers-jetbrains.

## Layout

- `TablebaseCli.kt` — pure argument builders + file-type checks (IDE-free,
  unit-tested)
- `actions/TablebaseActions.kt` — notifications + `runCli` + the seven
  actions; IDE-bound, excluded from the coverage gate
- `TablebaseSettings*.kt` — CLI path persisted to `tablebase.xml`
- `plugin.xml` — id `io.github.hieudoanm.tablebase.idea`

## Conventions

- Requires the `tablebase` CLI on PATH (or configured path); the plugin
  embeds nothing.
- Keep new pure logic in `TablebaseCli.kt` (or another IDE-free class) so
  `koverVerify` stays above 80%.
- Gradle wrapper is committed; don't bump platform/Kotlin versions without
  checking the other repos' plugins.

## Validation

`./gradlew test koverVerify` must pass before packaging.
