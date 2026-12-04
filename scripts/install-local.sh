#!/bin/sh
# Build tablebase from source and install to ~/.local/bin.
set -eu

cd "$(dirname "$0")/.."
cargo build --release -p tablebase-cli
mkdir -p "$HOME/.local/bin"
cp target/release/tablebase "$HOME/.local/bin/tablebase"
echo "installed tablebase → $HOME/.local/bin/tablebase"
echo "ensure $HOME/.local/bin is on your PATH"
