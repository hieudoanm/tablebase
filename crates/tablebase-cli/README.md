# tablebase-cli

The `tablebase` binary — thin clap layer over `tablebase-core`.

```text
tablebase csv inspect|head|stats|query|to-sqlite <file> [opts]
tablebase sqlite tables|schema|query|exec|import|export <db> [args]
```

Errors print as `tablebase: <message>` on stderr, exit code 1.
