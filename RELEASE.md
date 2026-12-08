# tablebase releases

Every push to `master` publishes a rolling `latest` release with prebuilt
binaries for all supported platforms plus the editor extensions.

## Install

```bash
curl -fsSL https://raw.githubusercontent.com/hieudoanm/tablebase/master/scripts/install.sh | sh
```

Or download a binary directly from the
[latest release](https://github.com/hieudoanm/tablebase/releases/latest):

| Asset | Platform |
| --- | --- |
| `cli-tablebase-x86_64-unknown-linux-gnu` | Linux x86_64 |
| `cli-tablebase-aarch64-unknown-linux-gnu` | Linux ARM64 |
| `cli-tablebase-aarch64-apple-darwin` | macOS Apple Silicon |
| `cli-tablebase-x86_64-apple-darwin` | macOS Intel |
| `cli-tablebase-x86_64-pc-windows-msvc.exe` | Windows x86_64 |
| `cli-tablebase-aarch64-pc-windows-msvc.exe` | Windows ARM64 |

## Build from source

```bash
git clone https://github.com/hieudoanm/tablebase
cd tablebase
cargo build --release -p tablebase-cli
```

Requires a stable Rust toolchain — no other dependencies.
