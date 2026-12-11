#!/bin/sh
# Build tablebase from source and install to ~/.local/bin,
# then install the VS Code extension if `code` is available.
set -eu

cd "$(dirname "$0")/.."

cargo build --release -p tablebase-cli
mkdir -p "$HOME/.local/bin"
cp target/release/tablebase "$HOME/.local/bin/tablebase"
echo "installed tablebase → $HOME/.local/bin/tablebase"
echo "ensure $HOME/.local/bin is on your PATH"

if command -v code >/dev/null 2>&1; then
  echo "building VS Code extension…"
  rm -rf packages/extensions/editors/vscode/dist packages/extensions/editors/vscode/build
  (cd packages/extensions/editors/vscode && pnpm install --frozen-lockfile && pnpm package)
  # Remove any previously installed copy, then install the fresh vsix.
  code --uninstall-extension hieudoanm.tablebase-vscode >/dev/null 2>&1 || true
  code --install-extension packages/extensions/editors/vscode/build/extension-vscode-tablebase.vsix
  echo "installed tablebase-vscode extension"
else
  echo "note: 'code' not found — skipping VS Code extension install"
fi
