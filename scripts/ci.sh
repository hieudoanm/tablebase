#!/usr/bin/env bash
# ci.sh — local reproduction of .github/workflows/ci.yaml
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== fmt =="
cargo fmt --check

echo "== clippy =="
cargo clippy --workspace --all-targets -- -D warnings

echo "== test =="
cargo test --workspace

echo "== zed extension =="
make -C packages/extensions/editors/zed lint
make -C packages/extensions/editors/zed build

echo "== vscode extension =="
pnpm -C packages/extensions/editors/vscode install --frozen-lockfile
pnpm -C packages/extensions/editors/vscode typecheck
pnpm -C packages/extensions/editors/vscode lint
pnpm -C packages/extensions/editors/vscode build

echo "== jetbrains extension =="
make -C packages/extensions/editors/jetbrains test

echo "== landing =="
pnpm install --frozen-lockfile
pnpm -C packages/landing typecheck
pnpm -C packages/landing lint
pnpm -C packages/landing test
pnpm -C packages/landing build

echo "ci.sh: all checks passed"
